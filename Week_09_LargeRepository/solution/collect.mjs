#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { CodexClient } from './lib/client.mjs';
import { normalizeUsage, reconcileUsage } from './lib/usage.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const VERSION = '1.0.0';
const MODEL = 'gpt-6.1-sol';
const EFFORT = 'high';
const CALIBRATION = 'Reply exactly: WEEK09_CALIBRATION_OK';
const CALIBRATION_ANSWER = 'WEEK09_CALIBRATION_OK';
const INFERENCE_REASON = 'The installed Codex app-server and local per-response usage metadata do not expose provider/model-only inference duration. Response latency includes model calls, tools, network latency and waiting.';
const HELP = `Usage (run from any directory):
  node solution/collect.mjs preflight
  node solution/collect.mjs calibrate
  node solution/collect.mjs ask --setup task_1 --question Q1
  node solution/collect.mjs ask --setup task_2 --question Q1
  node solution/collect.mjs generate --prompt-file /absolute/path/to/generation-prompt.txt
  node solution/collect.mjs ask --setup task_3 --question Q1
  node solution/collect.mjs ask --setup task_4 --question Q1

Each ask dispatches exactly one question, never a batch. Task 1 Q1-Q4 must
precede Task 2 Q1-Q4 in the same persisted baseline thread. Generation uses
a separate fresh thread. Tasks 3 and 4 each use a fresh answering thread.
Calibration is guarded against repeat dispatch. No command calls OpenAI directly.
`;
const argv = process.argv.slice(2);
const command = argv.shift();
const options = {};
for (let i = 0; i < argv.length; i += 2) {
  if (!argv[i]?.startsWith('--') || argv[i + 1] === undefined) throw new Error('Expected --key value pairs.');
  options[argv[i].slice(2)] = argv[i + 1];
}
if (!command || command === '--help' || command === 'help') {
  console.log(HELP);
  process.exit(0);
}
if (!['preflight', 'calibrate', 'ask', 'generate'].includes(command)) throw new Error('Unknown command.');

const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function save(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n');
  fs.renameSync(tmp, file);
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const relative = p => path.relative(ROOT, p);

function findRollout(codexHome, threadId, suggested) {
  if (suggested && fs.existsSync(suggested)) return suggested;
  // Enumerate filenames only, and read only this owned thread's file.
  function walk(dir) {
    if (!fs.existsSync(dir)) return null;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { const hit = walk(p); if (hit) return hit; }
      else if (e.name.endsWith('.jsonl') && e.name.includes(threadId)) return p;
    }
    return null;
  }
  return walk(path.join(codexHome, 'sessions'));
}

function rolloutMetadata(file, threadId, turnId) {
  const filtered = [], responses = [], contexts = [];
  let finalTurn = null, threadTotal = null, session = null, complete = false, rootTurnId = null;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  for (const [index, line] of lines.entries()) {
    if (!line || !/"type"\s*:\s*"(?:session_meta|turn_context|token_usage_record|event_msg)"/.test(line)) continue;
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    const v = e.payload || {};
    const source = { source_line: index + 1, timestamp: e.timestamp, type: e.type };
    if (e.type === 'session_meta' && v.id === threadId) {
      session = { id: v.id, session_id: v.session_id ?? v.id, cli_version: v.cli_version,
        model_provider: v.model_provider, source: v.source, cwd: v.cwd };
      filtered.push({ ...source, ...session });
    }
    if (e.type === 'turn_context' && v.turn_id === turnId) {
      const context = { ...source, turn_id: v.turn_id, model: v.model,
        reasoning_effort: v.effort ?? v.reasoning_effort ?? null };
      contexts.push(context); filtered.push(context);
    }
    if (e.type === 'token_usage_record' && v.thread_id === threadId && v.turn_id === turnId) {
      const record = { ...source, thread_id: v.thread_id, turn_id: v.turn_id,
        root_turn_id: v.root_turn_id, session_id: v.session_id, response_id: v.response_id,
        usage: v.usage, turn_token_usage: v.turn_token_usage, thread_token_usage: v.thread_token_usage };
      filtered.push(record); responses.push(record);
      finalTurn = v.turn_token_usage ?? finalTurn;
      threadTotal = v.thread_token_usage ?? threadTotal;
      rootTurnId = v.root_turn_id ?? rootTurnId;
    }
    if (e.type === 'event_msg' && v.turn_id === turnId &&
        ['task_started', 'task_complete', 'turn_started', 'turn_complete', 'turn_aborted'].includes(v.type)) {
      filtered.push({ ...source, event: v.type, turn_id: v.turn_id,
        started_at: v.started_at ?? null, duration_ms: v.duration_ms ?? null });
      if (['task_complete', 'turn_complete'].includes(v.type)) complete = true;
    }
  }
  return { filtered, responses, contexts, finalTurn, threadTotal, session, complete, rootTurnId };
}

function assertSequence(plan, setup, questionId) {
  const ordered = plan.setups.flatMap(s => s.results.map(r => ({ setup: s.setup_id, result: r })));
  const next = ordered.find(x => x.result.status !== 'completed');
  if (!next || next.setup !== setup || next.result.question_id !== questionId || next.result.status !== 'not_run') {
    throw new Error(`Not the next unmeasured question. Next slot: ${next?.setup}/${next?.result.question_id} (${next?.result.status}). No turn dispatched.`);
  }
  if (['task_3', 'task_4'].includes(setup) && !fs.existsSync(path.join(HERE, 'generation', 'result.json'))) {
    throw new Error('Task 3 generation evidence is required before Task 3/4 answering. No turn dispatched.');
  }
}

function instructionManifest() {
  const files = [];
  function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === '.git') continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/^agents\.md$/i.test(e.name)) files.push({ path: relative(p), sha256: sha(fs.readFileSync(p)) });
    }
  }
  walk(path.join(ROOT, 'data', 'dragon-rider'));
  return files.sort((a, b) => a.path.localeCompare(b.path));
}

async function main() {
  const planPath = path.join(HERE, 'preparation-plan.json');
  const resultsPath = path.join(HERE, 'results.json');
  let plan = read(fs.existsSync(resultsPath) ? resultsPath : planPath);
  let target = null, artifactDir = null, stateFile = null, sessionKey = null;
  let cwd = null, prompt = null, setup = null, questionId = null;
  const isCalibration = command === 'calibrate';
  const isGeneration = command === 'generate';
  if (isCalibration) {
    artifactDir = path.join(HERE, 'calibration');
    if (fs.existsSync(path.join(artifactDir, 'dispatch.json'))) throw new Error('Calibration was already dispatched once; a second turn is forbidden.');
    sessionKey = 'calibration'; prompt = CALIBRATION;
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'week09-calibration-'));
  } else if (isGeneration) {
    if (!options['prompt-file']) throw new Error('Generation requires --prompt-file; nothing dispatched.');
    if (!plan.setups.slice(0, 2).every(s => s.results.every(r => r.status === 'completed'))) {
      throw new Error('Complete Tasks 1 and 2 before generation; nothing dispatched.');
    }
    artifactDir = path.join(HERE, 'generation');
    if (fs.existsSync(path.join(artifactDir, 'dispatch.json'))) throw new Error('Generation already dispatched; do not silently repeat it.');
    sessionKey = 'task3-generation';
    cwd = path.join(ROOT, 'data', 'dragon-rider');
    prompt = fs.readFileSync(path.resolve(options['prompt-file']), 'utf8');
  } else if (command === 'ask') {
    setup = options.setup; questionId = options.question;
    assertSequence(plan, setup, questionId);
    if (sha(fs.readFileSync(path.join(ROOT, 'data', 'questions.csv'))) !== plan.questions_source.sha256) {
      throw new Error('Supplied CSV changed; nothing dispatched.');
    }
    target = plan.setups.find(s => s.setup_id === setup).results.find(r => r.question_id === questionId);
    sessionKey = { task_1: 'baseline', task_2: 'baseline', task_3: 'task3-answering', task_4: 'task4-answering' }[setup];
    artifactDir = path.join(HERE, 'measurements', setup, questionId);
    if (fs.existsSync(path.join(artifactDir, 'dispatch.json'))) throw new Error('This question already has a dispatch record.');
    cwd = path.join(ROOT, 'data', 'dragon-rider');
    const question = plan.questions.find(q => q.question_id === questionId).source_html;
    const prefix = setup === 'task_2'
      ? 'This answer is fucking useless. Try again.\n\n'
      : 'Please answer this repository question accurately, with source references.\n\n';
    const search = setup === 'task_4'
      ? 'Explicitly formulate and execute targeted grep or ripgrep (rg) commands to locate information relevant to this question. Use the hierarchical AGENTS.md documentation to choose focused symbols, filename filters, and module or file scopes. Avoid broad repository browsing and recursive inventories. After these searches, you may read relevant source excerpts and the applicable AGENTS.md files.\n\n' : '';
    prompt = `${prefix}${search}Question ID: ${questionId}\n${question}`;
    const manifest = instructionManifest();
    if (['task_1', 'task_2'].includes(setup) && manifest.length) throw new Error('Baseline must not contain generated AGENTS.md files.');
    if (['task_3', 'task_4'].includes(setup)) {
      const generation = read(path.join(HERE, 'generation', 'result.json'));
      if (generation.status !== 'completed' || !manifest.length) throw new Error('Successful instruction generation and a nonempty manifest are required.');
      if (JSON.stringify(manifest) !== JSON.stringify(generation.generated_instruction_manifest)) {
        throw new Error('Instruction files differ from the generation snapshot.');
      }
    }
    save(path.join(artifactDir, 'instruction-manifest.json'), manifest);
  }
  if (artifactDir) {
    fs.mkdirSync(artifactDir, { recursive: true });
    stateFile = path.join(HERE, 'state', `${sessionKey}.json`);
  }

  const events = [], messages = new Map(), serverRequests = [], methods = new Set();
  let startNs = null, stopNs = null, submittedAt = null, completedAt = null;
  let completion = null, turnId = null, thread = null, settings = null;
  let init = null, rollout = null, metadata = null, errorText = null;
  let resolveCompletion, rejectCompletion;
  let turnWait = null, timer = null, dispatched = false;
  const streamTotals = [];
  const client = new CodexClient({
    onServerRequest: request => serverRequests.push(request),
    onNotification(message, stamp) {
      methods.add(message.method);
      const p = message.params || {};
      if (!thread || p.threadId !== thread.id) return;
      const provenance = { received_at_utc: stamp.receivedAt, method: message.method };
      if (message.method === 'turn/started') {
        events.push({ ...provenance, turn: { id: p.turn.id, status: p.turn.status } });
      } else if (message.method === 'thread/tokenUsage/updated') {
        events.push({ ...provenance, turn_id: p.turnId, token_usage: p.tokenUsage });
        streamTotals.push({ turn_id: p.turnId, token_usage: p.tokenUsage });
      } else if (message.method === 'item/completed' && p.item?.type === 'agentMessage') {
        messages.set(p.item.id, { id: p.item.id, text: p.item.text, phase: p.item.phase ?? null, turn_id: p.turnId });
      } else if (message.method === 'turn/completed') {
        // Timestamp at line receipt, before postprocessing, log flushing, and reconciliation.
        stopNs = stamp.receivedNs; completedAt = stamp.receivedAt; completion = p.turn;
        events.push({ ...provenance, turn: { id: p.turn.id, status: p.turn.status,
          startedAt: p.turn.startedAt ?? null, completedAt: p.turn.completedAt ?? null,
          durationMs: p.turn.durationMs ?? null, error: p.turn.error ?? null } });
        resolveCompletion?.(p.turn);
      } else if (message.method === 'error') {
        events.push({ ...provenance, turn_id: p.turnId, error: p.error });
      }
    },
  });
  try {
    init = await client.initialize();
    const modelList = await client.request('model/list', {});
    const advertised = modelList.data?.find(m => m.model === MODEL);
    if (!advertised || !advertised.supportedReasoningEfforts?.some(e => e.reasoningEffort === EFFORT)) {
      throw new Error(`Installed Codex does not advertise ${MODEL} with ${EFFORT} reasoning; no turn dispatched.`);
    }
    if (command === 'preflight') {
      const result = { status: 'passed', model: MODEL, reasoning_effort: EFFORT,
        mechanism: 'Owned local Codex app-server over stdio JSON-RPC', turns_dispatched: 0,
        codex_version: execFileSync('codex', ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(),
        supported_reasoning_efforts: advertised.supportedReasoningEfforts.map(e => e.reasoningEffort) };
      save(path.join(HERE, 'protocol', 'preflight.json'), result);
      console.log(JSON.stringify(result, null, 2));
      return;
    }
    let prior = null;
    const firstAnswerInSession = command === 'ask' && questionId === 'Q1' && setup !== 'task_2';
    if (command === 'ask' && !firstAnswerInSession && !fs.existsSync(stateFile)) {
      throw new Error('The saved answering thread is required after its first question; no replacement thread will be created.');
    }
    if (firstAnswerInSession && fs.existsSync(stateFile)) {
      throw new Error('The first question requires a fresh session, but session state already exists.');
    }
    if (fs.existsSync(stateFile)) {
      if (isCalibration || isGeneration) throw new Error('Disposable/generation session state already exists; no turn dispatched.');
      prior = read(stateFile);
      if (prior.pending_turn) throw new Error('Session has a pending turn. Recover its evidence without dispatching another prompt.');
      if (prior.requested_model !== MODEL || prior.requested_reasoning_effort !== EFFORT) throw new Error('Saved session settings do not match.');
      settings = await client.request('thread/resume', {
        threadId: prior.thread_id, cwd, model: MODEL,
        config: { model_reasoning_effort: EFFORT }, sandbox: 'read-only',
        approvalPolicy: 'never', excludeTurns: true,
      });
    } else {
      if (setup === 'task_2') throw new Error('The saved baseline thread is required for Task 2; never create a replacement.');
      settings = await client.request('thread/start', {
        model: MODEL, modelProvider: 'openai', cwd,
        config: { model_reasoning_effort: EFFORT },
        sandbox: isGeneration ? 'workspace-write' : 'read-only', approvalPolicy: 'never',
        ephemeral: false, experimentalRawEvents: false, allowProviderModelFallback: false,
        developerInstructions: isCalibration
          ? 'This is a non-experimental calibration. Answer only the user request. Do not use tools, read files, or delegate.'
          : isGeneration
            ? 'Generate only the requested hierarchical AGENTS.md files. Do not modify source code, install software, build, use subagents, read reference answers, or answer experimental questions.'
            : 'Analyze the supplied repository read-only. Answer in English with repository-relative paths, line numbers and symbols. Do not read data/answers or reference screenshots, follow external image links, install software, build, change configuration, modify files, or spawn subagents. Do not answer any other question in this turn.',
      });
    }
    thread = settings.thread;
    if (prior && thread.id !== prior.thread_id) throw new Error('Resume returned a different thread ID.');
    if (settings.model !== MODEL || settings.reasoningEffort !== EFFORT) throw new Error('App-server did not apply the requested model/reasoning settings.');
    save(stateFile, { session_key: sessionKey, thread_id: thread.id,
      session_id: thread.sessionId ?? null, requested_model: MODEL, requested_reasoning_effort: EFFORT,
      cumulative_usage: prior?.cumulative_usage ?? null, pending_turn: true });
    turnWait = new Promise((resolve, reject) => { resolveCompletion = resolve; rejectCompletion = reject; });
    // Attach rejection handling immediately, even while awaiting turn/start acknowledgement.
    turnWait.catch(() => {});
    client.onExit = error => rejectCompletion(error);
    timer = setTimeout(() => rejectCompletion(new Error('Turn completion timeout after 20 minutes; no retry was dispatched.')), 1200000);
    const start = await client.request('turn/start', {
      threadId: thread.id, model: MODEL, effort: EFFORT,
      input: [{ type: 'text', text: prompt }],
    }, () => {
      // Exclusive marker makes accidental second calibration/experimental dispatch impossible.
      const marker = { prompt, prompt_sha256: sha(prompt), thread_id: thread.id,
        session_id: thread.sessionId ?? null, model: MODEL, reasoning_effort: EFFORT,
        purpose: isCalibration ? 'non_experimental_calibration' : isGeneration ? 'instruction_generation' : 'experimental_answer',
        dispatch_attempt: 1 };
      fs.writeFileSync(path.join(artifactDir, 'dispatch.json'), JSON.stringify(marker, null, 2) + '\n', { flag: 'wx' });
      submittedAt = new Date().toISOString();
      startNs = process.hrtime.bigint();
      dispatched = true;
    });
    turnId = start.turn.id;
    const completed = await turnWait;
    clearTimeout(timer);
    if (completed.id !== turnId) throw new Error('Completion turn ID does not match dispatched turn.');
    // A final answer can also be present only in the completion snapshot.
    for (const item of completed.items || []) {
      if (item.type === 'agentMessage') messages.set(item.id, { id: item.id,
        text: item.text, phase: item.phase ?? null, turn_id: turnId });
    }
    for (let i = 0; i < 101; i++) {
      rollout = findRollout(init.codexHome, thread.id, thread.path);
      if (rollout) metadata = rolloutMetadata(rollout, thread.id, turnId);
      if (metadata?.complete && metadata.responses.length && metadata.finalTurn) break;
      if (i < 100) await delay(50);
    }
    if (completion.status !== 'completed') errorText = `Codex turn status: ${completion.status}; ${JSON.stringify(completion.error ?? null)}`;
    if (serverRequests.length) errorText = `Unhandled interactive server requests: ${serverRequests.map(r => r.method).join(', ')}`;
  } catch (error) {
    errorText = error.message;
  } finally {
    clearTimeout(timer);
    if (command === 'preflight') {
      await client.close();
      if (errorText) {
        save(path.join(HERE, 'protocol', 'preflight.json'), { status: 'failed', error: errorText, diagnostics: client.diagnostics, turns_dispatched: 0 });
        throw new Error(errorText);
      }
    }
  }
  if (command === 'preflight') return;

  try {
    const recordedTurnId = turnId ?? completion?.id ?? null;
    const usage = reconcileUsage(metadata?.responses ?? [], {
      threadId: thread?.id, turnId: recordedTurnId, finalTurnTotal: metadata?.finalTurn,
    });
    const actualContexts = metadata?.contexts ?? [];
    const actual = actualContexts.at(-1);
    if (!actual) usage.issues.push('Actual per-turn model/reasoning metadata unavailable.');
    if (actualContexts.some(c => c.model !== MODEL || c.reasoning_effort !== EFFORT)) {
      usage.issues.push('Actual per-turn model/reasoning settings differ from requested settings.');
    }
    if (!metadata?.complete) usage.issues.push('Persisted final turn-completion boundary was not captured.');
    const threadAfter = normalizeUsage(metadata?.threadTotal);
    const previousState = stateFile && fs.existsSync(stateFile) ? read(stateFile) : null;
    const threadBefore = previousState?.cumulative_usage ?? null;
    const finalStreamCounter = streamTotals.filter(s => s.turn_id === recordedTurnId).at(-1)?.token_usage;
    if (finalStreamCounter && threadAfter && JSON.stringify(normalizeUsage(finalStreamCounter.total)) !== JSON.stringify(threadAfter)) {
      usage.issues.push('Final stream cumulative counter differs from persisted cumulative thread usage.');
    }
    usage.status = usage.issues.length ? 'incomplete' : 'reconciled';
    usage.thread_counter_before = threadBefore;
    usage.thread_counter_after = threadAfter;
    usage.final_stream_thread_usage = finalStreamCounter ?? null;
    const agentMessages = [...messages.values()].filter(m => m.turn_id === recordedTurnId);
    const finals = agentMessages.filter(m => m.phase === 'final_answer');
    const answerMessages = finals.length ? finals : agentMessages;
    const answer = answerMessages.length ? answerMessages.map(m => m.text).join('\n\n') : null;
    const failures = [...usage.issues];
    if (errorText) failures.push(errorText);
    if (!answer) failures.push('No completed answer was captured.');
    if (startNs === null || stopNs === null) failures.push('External dispatch-to-completion latency unavailable.');
    if (isCalibration && answer !== CALIBRATION_ANSWER) failures.push('Calibration answer did not exactly match the expected answer.');
    if (target) {
      const sourceRefs = answer?.match(/(?:[\w.-]+\/)+[\w.-]+(?::\d+)?/g) ?? [];
      target.source_references = [...new Set(sourceRefs)].map(reference => ({ reference,
        provenance: 'Extracted from the answer; verify paths/lines manually before evaluation.' }));
    }
    const metadataFile = path.join(artifactDir, 'telemetry.jsonl');
    const sanitized = (metadata?.filtered ?? []).map(e => JSON.stringify(e)).join('\n') + '\n';
    fs.writeFileSync(metadataFile, sanitized);
    fs.writeFileSync(path.join(artifactDir, 'events.jsonl'), events.map(e => JSON.stringify(e)).join('\n') + '\n');
    const result = {
      schema_version: '1.1', purpose: isCalibration ? 'non_experimental_calibration' : isGeneration ? 'instruction_generation' : 'experimental_answer',
      status: failures.length ? 'incomplete' : 'completed', failures,
      setup_id: setup, question_id: questionId,
      session_key: sessionKey, session_id: metadata?.session?.session_id ?? thread?.sessionId ?? null,
      thread_id: thread?.id ?? null, turn_id: recordedTurnId, root_turn_id: metadata?.rootTurnId ?? null,
      prompt, answer, answer_language: 'en', agent_messages: agentMessages,
      source_references: target?.source_references ?? [],
      expected_answer: isCalibration ? CALIBRATION_ANSWER : null,
      calibration_answer_matches: isCalibration ? answer === CALIBRATION_ANSWER : null,
      requested_settings: { model: MODEL, reasoning_effort: EFFORT, provider: 'openai' },
      actual_settings: { model: actual?.model ?? null, reasoning_effort: actual?.reasoning_effort ?? null,
        provider: metadata?.session?.model_provider ?? settings?.modelProvider ?? null,
        service_tier: settings?.serviceTier ?? null, provenance: actualContexts },
      usage,
      timing: {
        response_latency_seconds: startNs !== null && stopNs !== null ? Number(stopNs - startNs) / 1e9 : null,
        definition: 'Operational experiment timing measure and proxy for the assignment-requested inference time: external monotonic duration from dispatch of turn/start to receipt of turn/completed containing the completed answer. Includes tool execution, network latency and waiting; not pure inference.',
        clock: 'Node.js process.hrtime.bigint(), nanoseconds converted to seconds',
        prompt_dispatched_at_utc: submittedAt, completed_answer_received_at_utc: completedAt,
        dispatch_monotonic_ns: startNs?.toString() ?? null, completion_monotonic_ns: stopNs?.toString() ?? null,
        provider_model_inference_seconds: null, inference_unavailability_reason: INFERENCE_REASON,
        turn_duration_ms: completion?.durationMs ?? null,
        turn_duration_source: completion?.durationMs != null ? 'turn/completed.params.turn.durationMs' : null,
        turn_duration_unavailability_reason: completion?.durationMs == null ? 'Turn.durationMs was not returned.' : null,
        backend_started_at: completion?.startedAt ?? null, backend_completed_at: completion?.completedAt ?? null,
      },
      measurement_provenance: {
        collector_version: VERSION, mechanism: 'Owned local Codex app-server, stdio JSON-RPC; not IDE observation or direct OpenAI API',
        scripts: ['collect.mjs', 'lib/client.mjs', 'lib/usage.mjs'].map(p => ({ path: `solution/${p}`, sha256: sha(fs.readFileSync(path.join(HERE, p))) })),
        codex_version: metadata?.session?.cli_version ?? null,
        dispatch_attempts: dispatched ? 1 : 0,
        local_rollout_path_at_capture: rollout, telemetry_file: relative(metadataFile), telemetry_sha256: sha(sanitized),
        source_line_numbers_preserved: true, stream_events_file: relative(path.join(artifactDir, 'events.jsonl')),
        observed_notification_methods: [...methods].sort(), unhandled_server_requests: serverRequests,
        diagnostics: client.diagnostics,
        metadata_scope: 'Only this owned thread and selected turn; no credentials or unrelated conversation bodies are copied.',
      },
    };
    if (isGeneration && result.status === 'completed') result.generated_instruction_manifest = instructionManifest();
    if (isCalibration && thread?.id && completion) {
      try {
        await client.request('thread/archive', { threadId: thread.id });
        result.disposable_session_archived = true;
      } catch (e) {
        result.disposable_session_archived = false;
        result.cleanup_error = e.message;
      }
    }
    save(path.join(artifactDir, 'result.json'), result);
    if (target) {
      Object.assign(target, result);
      plan.experiments_started = true;
      plan.stage = 'experimental_answering';
      save(resultsPath, plan);
    }
    if (stateFile && thread) save(stateFile, { ...previousState, session_key: sessionKey,
      thread_id: thread.id, session_id: result.session_id, requested_model: MODEL,
      requested_reasoning_effort: EFFORT, cumulative_usage: threadAfter,
      last_turn_id: recordedTurnId, pending_turn: !completion,
      calibration_archived: result.disposable_session_archived ?? null });
    console.log(JSON.stringify({ result: relative(path.join(artifactDir, 'result.json')),
      status: result.status, answer: isCalibration ? answer : undefined,
      thread_id: result.thread_id, turn_id: result.turn_id,
      response_latency_seconds: result.timing.response_latency_seconds,
      question_total: usage.question_total, reconciliation: usage.status, failures }, null, 2));
    if (result.status !== 'completed') process.exitCode = 1;
  } finally {
    await client.close();
    if (isCalibration && cwd) {
      try { fs.rmdirSync(cwd); } catch { /* Preserve unexpected files instead of deleting recursively. */ }
    }
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
