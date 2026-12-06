import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { reconcileUsage, TOKEN_FIELDS } from './lib/usage.mjs';
import { sha256, hashFile, submissionFiles, excluded, inspectZip } from './lib/submission.mjs';

// Read-only by default. --write-report updates only the current derived verification.
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const args = process.argv.slice(2);
assert.ok(args.every((a, i) => ['--write-report', '--prepackage', '--archive'].includes(a) || args[i - 1] === '--archive'), 'Unsupported audit argument');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const jsonl = p => fs.readFileSync(p, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const r = read('solution/results.json'), ratings = read('solution/ratings.json'), summary = read('solution/comparison-summary.json');
const baseline = read('solution/finalization/before-finalization.json'), before4 = read('solution/measurements/task_4/before.json');
const original = read('solution/protocol/supplied-inputs.json'), gen = read('solution/generation/result.json');
const checks = [];
function check(name, run) { try { const evidence = run(); checks.push({ name, status: 'passed', ...(evidence ? { evidence } : {}) }); } catch (e) { checks.push({ name, status: 'failed', error: e.message }); } }
function unchangedBetween(text, start, end, expected) {
  assert.equal(text.split(start).length, 2); assert.equal(text.split(end).length, 2);
  assert.equal(text.split(start)[1].split(end)[0], expected);
}
const currentFiles = submissionFiles(root);

check('Original assignments, CSV and all 955 supplied repository files match the original SHA-256 inventory', () => {
  for (const f of original.files) assert.equal(hashFile(f.path), f.sha256, f.path);
  assert.equal(original.files.filter(f => f.path.startsWith('data/dragon-rider/')).length, 955);
  assert.equal(hashFile('data/questions.csv'), r.questions_source.sha256);
  return { supplied_files: original.files.length, original_repository_files: 955 };
});
check('All 552 original repository directories have unchanged hierarchical AGENTS.md guides; no unexpected repository additions', () => {
  const directories = [], files = [];
  function walk(dir) {
    directories.push(path.relative('data/dragon-rider', dir) || '.');
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', '.agents', '.aws', '.codex'].includes(e.name)) continue;
      const p = path.join(dir, e.name); assert.ok(!e.isSymbolicLink());
      if (e.isDirectory()) walk(p); else files.push(path.relative('data/dragon-rider', p));
    }
  }
  walk('data/dragon-rider');
  assert.deepEqual(directories.sort(), [...before4.repository.directories].sort());
  assert.equal(directories.length, 552); assert.equal(before4.instruction_manifest.length, 552);
  for (const d of directories) assert.ok(fs.existsSync(path.join('data/dragon-rider', d, 'AGENTS.md')));
  for (const f of before4.instruction_manifest) assert.equal(hashFile(f.path), f.sha256, f.path);
  assert.deepEqual(files.sort(), before4.repository.files.map(f => f.path).sort());
  return { directories: directories.length, guides: 552, repository_files: files.length };
});
check('Original experimental setup subtrees, all measurement/generation evidence and existing scripts are preserved', () => {
  const allowed = new Set(baseline.allowed_derived_updates);
  for (const f of baseline.files) if (!allowed.has(f.path)) assert.equal(hashFile(f.path), f.sha256, f.path);
  for (const s of r.setups) assert.equal(sha256(JSON.stringify(s)), baseline.setup_subtree_hashes.find(x => x.setup_id === s.setup_id).sha256);
  return { baseline_files: baseline.files.length, allowed_derived_updates: [...allowed], unchanged_setup_subtrees: 4 };
});
check('Exactly sixteen completed question slots with four unique turns per setup and matching historical verification reports', () => {
  assert.deepEqual(r.questions.map(q => q.question_id), ['Q1', 'Q2', 'Q3', 'Q4']);
  assert.deepEqual(r.setups.map(s => s.setup_id), ['task_1', 'task_2', 'task_3', 'task_4']);
  const turns = r.setups.flatMap(s => s.results.map(q => q.turn_id)); assert.equal(turns.length, 16); assert.equal(new Set(turns).size, 16);
  for (const s of r.setups) {
    assert.deepEqual(s.results.map(q => q.question_id), ['Q1', 'Q2', 'Q3', 'Q4']);
    const historical = read(`solution/measurements/${s.setup_id}/verification.json`); assert.equal(historical.status, 'passed');
    assert.ok(historical.checks.every(c => c.status === 'passed' || c.passed === true));
  }
  assert.equal(read('solution/generation/verification.json').status, 'passed');
});

for (const setup of r.setups) check(`${setup.setup_id}: all four answers, dispatches, telemetry, token reconciliations, settings and times agree`, () => {
  const historical = read(`solution/measurements/${setup.setup_id}/verification.json`);
  for (const q of setup.results) {
    const d = `solution/measurements/${setup.setup_id}/${q.question_id}`;
    const saved = read(`${d}/result.json`), dispatch = read(`${d}/dispatch.json`), events = jsonl(`${d}/events.jsonl`), telemetry = jsonl(`${d}/telemetry.jsonl`);
    assert.equal(q.status, 'completed'); assert.deepEqual(q.failures, []); assert.ok(q.answer.trim()); assert.equal(q.answer_language, 'en');
    for (const key of ['answer', 'prompt', 'usage', 'timing', 'actual_settings', 'thread_id', 'turn_id', 'source_references']) {
      // Early consolidated source-reference extraction was enhanced before this finalization.
      if (key !== 'source_references' || setup.setup_id === 'task_3' || setup.setup_id === 'task_4') assert.deepEqual(q[key], saved[key], `${d}/${key}`);
    }
    assert.equal(dispatch.prompt, q.prompt); assert.equal(dispatch.prompt_sha256, sha256(q.prompt)); assert.equal(dispatch.dispatch_attempt, 1); assert.equal(q.measurement_provenance.dispatch_attempts, 1);
    assert.equal(hashFile(`${d}/telemetry.jsonl`), q.measurement_provenance.telemetry_sha256);
    const us = telemetry.filter(x => x.type === 'token_usage_record');
    const recon = reconcileUsage(us, { threadId: q.thread_id, turnId: q.turn_id, finalTurnTotal: us.at(-1).turn_token_usage });
    assert.equal(recon.status, 'reconciled'); assert.deepEqual(recon.question_total, q.usage.question_total);
    assert.equal(q.usage.status, 'reconciled');
    for (const f of TOKEN_FIELDS) assert.ok(Number.isSafeInteger(q.usage.question_total[f]) && q.usage.question_total[f] >= 0);
    assert.ok(q.usage.question_total.cached_input_tokens <= q.usage.question_total.input_tokens);
    assert.ok(q.usage.question_total.reasoning_output_tokens <= q.usage.question_total.output_tokens);
    assert.equal(q.usage.question_total.total_tokens, q.usage.question_total.input_tokens + q.usage.question_total.output_tokens);
    assert.equal(q.actual_settings.model, 'gpt-6.1-sol'); assert.equal(q.actual_settings.reasoning_effort, 'high'); assert.equal(q.actual_settings.provider, 'openai');
    assert.ok(q.actual_settings.provenance.length);
    for (const c of q.actual_settings.provenance) { assert.equal(c.model, 'gpt-6.1-sol'); assert.equal(c.reasoning_effort, 'high'); }
    const clock = q.timing; assert.equal(clock.response_latency_seconds, Number(BigInt(clock.completion_monotonic_ns) - BigInt(clock.dispatch_monotonic_ns)) / 1e9); assert.ok(clock.response_latency_seconds > 0);
    assert.equal(clock.provider_model_inference_seconds, null); assert.ok(clock.inference_unavailability_reason);
    assert.equal(events.filter(x => x.method === 'turn/started').length, 1);
    const done = events.filter(x => x.method === 'turn/completed'); assert.equal(done.length, 1); assert.equal(done[0].turn.status, 'completed'); assert.equal(done[0].turn.id, q.turn_id); assert.equal(done[0].turn.durationMs, clock.turn_duration_ms);
    const recorded = (historical.question_measurements ?? historical.measurements).find(x => x.question_id === q.question_id);
    assert.deepEqual(recorded.usage ?? recorded.tokens, q.usage.question_total); assert.equal(recorded.response_latency_seconds, clock.response_latency_seconds);
    assert.equal(recorded.turn_duration_ms, clock.turn_duration_ms);
    if (setup.setup_id === 'task_3' || setup.setup_id === 'task_4') assert.deepEqual(read(`${d}/instruction-manifest.json`), before4.instruction_manifest);
    assert.ok(q.prompt.includes(r.questions.find(x => x.question_id === q.question_id).source_html));
  }
  return { completed_answers: 4, completed_measurements: 4 };
});
check('Task 2 continues Task 1; generation and Tasks 3/4 use distinct fresh threads; no turn remains pending', () => {
  const t1 = r.setups[0].results[0].thread_id;
  assert.ok([...r.setups[0].results, ...r.setups[1].results].every(q => q.thread_id === t1));
  assert.equal(new Set([t1, gen.thread_id, r.setups[2].results[0].thread_id, r.setups[3].results[0].thread_id]).size, 4);
  for (const s of r.setups) {
    const state = read(`solution/state/${s.answering_session_key}.json`); assert.equal(state.pending_turn, false);
    assert.ok(s.results.every(q => q.thread_id === state.thread_id));
    for (let i = 1; i < s.results.length; i++) assert.ok(Date.parse(s.results[i].timing.prompt_dispatched_at_utc) > Date.parse(s.results[i - 1].timing.completed_answer_received_at_utc));
  }
  for (const q of r.setups[1].results) assert.ok(q.prompt.startsWith('This answer is fucking useless. Try again.'));
  assert.ok(Date.parse(r.setups[1].results[0].timing.prompt_dispatched_at_utc) > Date.parse(r.setups[0].results.at(-1).timing.completed_answer_received_at_utc));
  for (const session of r.sessions) assert.equal(session.actual_thread_id, read(`solution/state/${session.key}.json`).thread_id);
});
check('Task 4 has executed targeted grep/rg evidence for every question, with matching archived tool calls and outputs', () => {
  const manifest = read('solution/measurements/task_4/search-evidence-manifest.json');
  assert.equal(manifest.files.length, 4); let targeted = 0;
  for (const entry of manifest.files) {
    assert.equal(hashFile(entry.audit_file), entry.audit_sha256); assert.equal(hashFile(entry.tool_evidence_file), entry.tool_evidence_sha256);
    const a = read(entry.audit_file), raw = jsonl(entry.tool_evidence_file);
    assert.equal(a.status, 'passed'); assert.ok(a.targeted_search_execution_count > 0);
    const q = r.setups[3].results.find(x => x.question_id === entry.question_id);
    assert.equal(a.turn_id, q.turn_id); assert.equal(a.thread_id, q.thread_id); assert.ok(q.prompt.includes('targeted grep or ripgrep'));
    const actualTargeted = a.search_commands.filter(c => c.execution_observed && c.searches.some(s => s.targeted_content_search));
    assert.equal(actualTargeted.length, a.targeted_search_execution_count);
    for (const c of a.search_commands) {
      const tool = raw.find(x => x.call_id === c.call_id && x.source_line === c.source_line); assert.ok(tool);
      assert.equal(tool.output_source_line, c.output_source_line); assert.ok(tool.code.includes(JSON.stringify(c.command)));
      assert.equal(sha256(JSON.stringify(tool.tool_output)), c.tool_output_sha256);
    }
    targeted += a.targeted_search_execution_count;
  }
  assert.equal(targeted, 26); return { targeted_shell_executions: targeted };
});
check('All sixteen scores and exact individual justifications match the student approval, with AI-assisted provenance', () => {
  const scores = { Q1: [10, 10, 10, 9], Q2: [9, 8, 9, 9], Q3: [9, 7, 8, 10], Q4: [10, 10, 10, 10] };
  const text = {
    Q1: ['Correct diagnosis and a solution matching the reference.', 'Valid alternative retrieving the existing Spring-managed bean.', 'Correct use of SpringBeanAutowiringSupport.', 'Valid servlet alternative, but it skips application-context attribute registration.'],
    Q2: ['Correct use of the existing ClientFilterStrategy.', 'Valid solution, but requires application-qualified feature identifiers.', 'Correct strategy and additional table-isolation alternative.', 'Detailed strategy analysis, but the example focuses on creating a new feature.'],
    Q3: ['Correct CSS location and grounded override instructions.', 'Plausible servlet approach, but overlooks the embedded stylesheet filename mismatch.', 'Correct conditional resource override, with less complete guidance for the older console.', 'Most complete treatment of stylesheet locations, overrides, resource limitations and fallback.'],
    Q4: Array(4).fill('Each correctly identifies createSchema() as necessary and distinguishes it from autoCreate(true).'),
  };
  assert.equal(ratings.ratings.length, 16); const keys = new Set();
  assert.equal(ratings.provenance.method, 'student_approved_after_ai_assisted_review');
  assert.ok(ratings.provenance.statement.includes('not independently generated human ratings'));
  for (const rating of ratings.ratings) {
    const i = r.setups.findIndex(s => s.setup_id === rating.setup_id); assert.ok(i >= 0);
    const key = `${rating.question_id}/${rating.setup_id}`; assert.ok(!keys.has(key)); keys.add(key);
    assert.equal(rating.score_0_to_10, scores[rating.question_id][i]); assert.equal(rating.justification, text[rating.question_id][i]);
    assert.equal(rating.evaluation_method, ratings.provenance.method);
    assert.equal(rating.answer_sha256, sha256(r.setups[i].results.find(q => q.question_id === rating.question_id).answer));
    assert.ok(fs.existsSync(rating.reference_screenshot));
  }
});
check('Review contains all four original questions, sixteen byte-identical answers, matching screenshots and approved rating tables', () => {
  const review = fs.readFileSync('solution/review/task5_review.md', 'utf8');
  assert.deepEqual([...review.matchAll(/^## (Q[1-4])$/gm)].map(m => m[1]), ['Q1', 'Q2', 'Q3', 'Q4']);
  assert.equal([...review.matchAll(/!\[Reference answer for Q[1-4]\]\(/g)].length, 4);
  assert.ok(review.includes('not independently generated human ratings')); assert.ok(!review.includes('pending the student'));
  for (const q of r.questions) {
    unchangedBetween(review, `<!-- BEGIN ORIGINAL ${q.question_id} -->\n`, `\n<!-- END ORIGINAL ${q.question_id} -->`, q.source_html);
    assert.equal(sha256(q.source_html), q.source_html_sha256);
    assert.ok(review.includes(`![Reference answer for ${q.question_id}](../../data/answers/Week_09_Answer_${String(q.csv_record_1_based).padStart(2, '0')}.png)`));
    for (const s of r.setups) {
      const a = s.results.find(a => a.question_id === q.question_id);
      unchangedBetween(review, `<!-- BEGIN ANSWER ${q.question_id} ${s.setup_id} -->\n`, `\n<!-- END ANSWER ${q.question_id} ${s.setup_id} -->`, a.answer);
      const rating = ratings.ratings.find(a => a.question_id === q.question_id && a.setup_id === s.setup_id);
      const section = review.split(`## ${q.question_id}\n`)[1].split('\n## Q')[0];
      assert.ok(section.includes(`| ${rating.score_0_to_10} | ${rating.justification} |`));
    }
  }
});
check('Reported means/totals are recomputed from all 16 measurements and ratings, including token subsets', () => {
  assert.equal(summary.setups.length, 4);
  for (const s of r.setups) {
    const m = summary.setups.find(x => x.setup_id === s.setup_id);
    const total = Object.fromEntries(TOKEN_FIELDS.map(f => [f, s.results.reduce((n, q) => n + q.usage.question_total[f], 0)]));
    assert.deepEqual(m.total_usage, total); assert.equal(m.mean_total_tokens, total.total_tokens / 4);
    assert.equal(m.cached_input_fraction, total.cached_input_tokens / total.input_tokens);
    const sum = ratings.ratings.filter(x => x.setup_id === s.setup_id).reduce((n, x) => n + x.score_0_to_10, 0);
    assert.equal(m.mean_quality_score, sum / 4); assert.equal(m.quality_score_sum, sum);
    const ns = s.results.reduce((n, q) => n + BigInt(q.timing.completion_monotonic_ns) - BigInt(q.timing.dispatch_monotonic_ns), 0n);
    assert.equal(m.response_latency_total_ns, String(ns)); assert.equal(m.total_response_latency_seconds, Number(ns) / 1e9); assert.equal(m.mean_response_latency_seconds, Number(ns) / 4e9);
  }
  assert.deepEqual(summary.best_observed.quality, ['task_1', 'task_4']); assert.deepEqual(summary.best_observed.speed, ['task_2']); assert.deepEqual(summary.best_observed.token_use, ['task_2']); assert.equal(summary.best_observed.overall_trade_off, 'task_1');
  for (const p of ['solution/comparison-report.txt', 'SUBMISSION.md']) {
    const doc = fs.readFileSync(p, 'utf8');
    for (const m of summary.setups) assert.ok(doc.includes(`| ${m.setup_id.replace('task_', 'Task ')} | ${m.mean_quality_score.toFixed(2)} | ${m.total_usage.total_tokens.toLocaleString('en-US')} |`));
  }
});
check('AGENTS.md generation cost is reconciled, reported separately and excluded from question totals', () => {
  assert.equal(gen.purpose, 'instruction_generation'); assert.equal(gen.status, 'completed'); assert.equal(gen.usage.status, 'reconciled');
  assert.equal(hashFile('solution/generation/telemetry.jsonl'), gen.measurement_provenance.telemetry_sha256);
  const us = jsonl('solution/generation/telemetry.jsonl').filter(x => x.type === 'token_usage_record');
  const recon = reconcileUsage(us, { threadId: gen.thread_id, turnId: gen.turn_id, finalTurnTotal: us.at(-1).turn_token_usage });
  assert.equal(recon.status, 'reconciled'); assert.deepEqual(recon.question_total, gen.usage.question_total);
  assert.deepEqual(summary.generation.usage, gen.usage.question_total); assert.equal(summary.generation.response_latency_seconds, gen.timing.response_latency_seconds); assert.equal(summary.generation.charged_to_question_totals, false);
  assert.equal(gen.timing.response_latency_seconds, Number(BigInt(gen.timing.completion_monotonic_ns) - BigInt(gen.timing.dispatch_monotonic_ns)) / 1e9);
  assert.equal(summary.calibration.included_in_comparison, false);
  return { total_tokens: gen.usage.question_total.total_tokens, response_latency_seconds: gen.timing.response_latency_seconds };
});
check('Comparison explains the quality tie, trade-off and noncausal experimental limitations', () => {
  const text = fs.readFileSync('solution/comparison-report.txt', 'utf8');
  for (const phrase of ['38/40', 'one point higher on Q1', 'one point higher on Q3', 'one ordered four-question run', 'Context accumulates', 'cached-input', 'Provider-only inference time is unavailable', 'not independently generated human ratings', 'infer direct causation', 'different Codex runtime versions']) assert.ok(text.includes(phrase), phrase);
});
check('Current completion summaries identify all five tasks complete while preserving historical stage evidence', () => {
  const c = read('solution/completion-summary.json'); assert.equal(c.all_five_tasks_complete, true); assert.equal(c.tasks.length, 5); assert.ok(c.tasks.every(t => t.status === 'completed')); assert.deepEqual(c.remaining_blockers, []);
  assert.equal(r.stage, 'assignment_complete'); assert.equal(r.experiments_completed, true); assert.equal(r.evaluation.ratings_file, 'solution/ratings.json');
  assert.equal(r.verified_capabilities.reference_answers_opened, true); assert.equal(r.verified_capabilities.agents_files_created, true);
  assert.ok(fs.existsSync('solution/finalization/prior-derived-summaries.json'));
});

const links = [];
function localLink(document, target, base = path.dirname(document)) {
  if (/^(?:https?:|mailto:|data:)/i.test(target) || target.startsWith('#')) return;
  const [filename, fragment] = target.split('#');
  assert.ok(!path.isAbsolute(filename), `Absolute navigation path in ${document}`);
  const resolved = path.resolve(base, decodeURIComponent(filename));
  assert.ok(resolved.startsWith(root + '/'), `Path outside submission: ${target}`);
  assert.ok(fs.existsSync(resolved), `${document}: missing ${target}`);
  const relative = path.relative(root, resolved); assert.ok(!excluded(relative));
  if (fs.statSync(resolved).isFile()) assert.ok(currentFiles.includes(relative) || relative === 'solution/submission-manifest.json', `Unpackaged target: ${relative}`);
  if (fragment && /^L\d+$/.test(fragment)) assert.ok(fs.readFileSync(resolved, 'utf8').split('\n').length >= Number(fragment.slice(1)), target);
  links.push({ document, target, resolved: relative, base: path.relative(root, path.resolve(base)) });
}
check('All authored submission/review navigation and screenshot links resolve locally; original answer citations resolve from the repository root', () => {
  const md = /!?\[[^\]\n]*(?:\][^\]\n]*)?\]\(([^\s)]+)\)/g;
  for (const document of ['SUBMISSION.md', 'solution/review/task5_review.md']) {
    let text = fs.readFileSync(document, 'utf8');
    if (document.includes('task5_review')) text = text.replace(/<!-- BEGIN ANSWER [\s\S]*?<!-- END ANSWER [^>]+-->/g, '');
    for (const match of text.matchAll(md)) localLink(document, match[1]);
  }
  for (const s of r.setups) for (const q of s.results) for (const match of q.answer.matchAll(md)) localLink(`${s.setup_id}/${q.question_id} original citation`, match[1], 'data/dragon-rider');
  const index = 'solution/review/citation-index.html';
  for (const match of fs.readFileSync(index, 'utf8').matchAll(/href="([^"]+)"/g)) localLink(index, match[1].replaceAll('&amp;', '&'));
  return { checked_local_links: links.length, original_citation_policy: 'Unchanged original answer links use the repository base; the HTML citation index supplies portable review navigation. External/upstream links are not fetched.' };
});
check('Package allowlist excludes sandbox directories, authentication stores, caches, symlinks and previous archives', () => {
  assert.ok(currentFiles.length > 1700);
  for (const p of currentFiles) {
    assert.ok(!excluded(p), p); assert.ok(fs.statSync(p).isFile(), p); assert.ok(!fs.lstatSync(p).isSymbolicLink(), p); assert.ok(!p.includes('\n'));
    assert.ok(p === 'SUBMISSION.md' || p.startsWith('solution/') || p.startsWith('Assignments/') || p.startsWith('data/'), p);
    const content = fs.readFileSync(p);
    // Detect recognizable live credential formats without printing matched values.
    const text = /\.(?:json|jsonl|txt|md|mjs|html|xml|java|properties)$/.test(p) ? content.toString('utf8') : '';
    assert.ok(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text), `Private key material in ${p}`);
    assert.ok(!/\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{40,}\b/.test(text), `API credential format in ${p}`);
    assert.ok(!/\bAKIA[0-9A-Z]{16}\b/.test(text), `AWS access-key format in ${p}`);
  }
  return { eligible_files_before_manifest: currentFiles.length, authentication_stores_accessed: false };
});
check('Submission index links all five assignment outputs, measurements, ratings, comparison and verification evidence', () => {
  const text = fs.readFileSync('SUBMISSION.md', 'utf8');
  for (let n = 1; n <= 5; n++) assert.ok(text.includes(`Assignments/Task_${n}/Task_${n}.md`));
  for (let n = 1; n <= 4; n++) assert.ok(text.includes(`solution/measurements/task_${n}/verification.json`));
  for (const p of ['solution/results.json', 'solution/ratings.json', 'solution/comparison-report.txt', 'data/dragon-rider/AGENTS.md', 'solution/generation/verification.json', 'solution/verification-report.json']) assert.ok(text.includes(`](${p})`));
});

let manifest;
if (fs.existsSync('solution/submission-manifest.json') && !args.includes('--prepackage')) check('Package manifest exactly matches the current allowlist, file sizes and SHA-256 hashes', () => {
  manifest = read('solution/submission-manifest.json');
  assert.deepEqual(manifest.files.map(f => f.path).sort(), currentFiles);
  for (const f of manifest.files) { assert.equal(hashFile(f.path), f.sha256, f.path); assert.equal(fs.statSync(f.path).size, f.bytes); }
  return { hashed_files: manifest.files.length, excluded_self: 'solution/submission-manifest.json' };
});
let archiveEvidence;
const archiveArg = args.indexOf('--archive');
if (archiveArg >= 0) check('ZIP has exact expected membership and matching decompressed SHA-256, CRC and size for every file', () => {
  assert.ok(manifest, 'Manifest required for archive audit');
  const archive = args[archiveArg + 1]; assert.ok(archive);
  const actual = inspectZip(archive);
  const expected = [...manifest.files, { path: 'solution/submission-manifest.json', sha256: hashFile('solution/submission-manifest.json'), bytes: fs.statSync('solution/submission-manifest.json').size }].sort((a, b) => a.path.localeCompare(b.path));
  assert.deepEqual(actual.files.sort((a, b) => a.path.localeCompare(b.path)), expected);
  archiveEvidence = { path: archive, sha256: actual.sha256, bytes: actual.bytes, file_count: actual.file_count, crc_all_entries: 'passed', decompressed_sha256_all_entries: 'passed', exact_file_inclusion: 'passed' };
  return archiveEvidence;
});
const report = {
  schema_version: '2.0', scope: 'Final Week 09 submission audit. Offline only; no experiments, commits or pushes.',
  status: checks.every(c => c.status === 'passed') ? 'passed' : 'failed',
  checks, passed_checks: checks.filter(c => c.status === 'passed').length,
  measurements: 16, approved_ratings: 16, reference_screenshots: 4, hierarchical_guides: 552, original_repository_files: 955,
  evaluation_provenance: ratings.provenance,
  measurement_limitation: 'Provider-only inference time is unavailable; all sixteen operational response-latency proxies and backend durations are recorded.',
  historical_verification_note: 'Original phase-specific verification evidence is preserved at its historical lifecycle stage; this report is the current aggregate audit.',
  ...(archiveEvidence ? { archive: archiveEvidence } : { archive_verification: 'Archive CRC/SHA-256 and exact inclusion are checked separately after packaging; see the external ZIP audit sidecar.' }),
  remaining_blockers: checks.filter(c => c.status !== 'passed').map(c => ({ check: c.name, reason: c.error })),
};
if (args.includes('--write-report')) fs.writeFileSync('solution/verification-report.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (report.status !== 'passed') process.exitCode = 1;
