import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

// Offline derivation only. No Codex client, model calls, network or experiment dispatch.
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const save = (p, value) => fs.writeFileSync(p, JSON.stringify(value, null, 2) + '\n');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const baseline = read('solution/finalization/before-finalization.json');
const results = read('solution/results.json');
for (const s of results.setups) assert.equal(hash(JSON.stringify(s)), baseline.setup_subtree_hashes.find(x => x.setup_id === s.setup_id).sha256);

const approved = {
  Q1: [
    [10, 'Correct diagnosis and a solution matching the reference.'],
    [10, 'Valid alternative retrieving the existing Spring-managed bean.'],
    [10, 'Correct use of SpringBeanAutowiringSupport.'],
    [9, 'Valid servlet alternative, but it skips application-context attribute registration.'],
  ],
  Q2: [
    [9, 'Correct use of the existing ClientFilterStrategy.'],
    [8, 'Valid solution, but requires application-qualified feature identifiers.'],
    [9, 'Correct strategy and additional table-isolation alternative.'],
    [9, 'Detailed strategy analysis, but the example focuses on creating a new feature.'],
  ],
  Q3: [
    [9, 'Correct CSS location and grounded override instructions.'],
    [7, 'Plausible servlet approach, but overlooks the embedded stylesheet filename mismatch.'],
    [8, 'Correct conditional resource override, with less complete guidance for the older console.'],
    [10, 'Most complete treatment of stylesheet locations, overrides, resource limitations and fallback.'],
  ],
  Q4: Array.from({ length: 4 }, () => [10, 'Each correctly identifies createSchema() as necessary and distinguishes it from autoCreate(true).']),
};
const names = { task_1: 'Basic', task_2: 'Rude follow-up', task_3: 'Hierarchical AGENTS.md', task_4: 'Hierarchical AGENTS.md + grep/rg' };
const provenance = {
  method: 'student_approved_after_ai_assisted_review',
  statement: 'The student reviewed and approved these scores and corresponding justifications following an AI-assisted review. They are not independently generated human ratings.',
  approval_source: 'Explicit student approval supplied in the final Task 5 instruction in this conversation.',
  approval_date: '2026-12-06',
  approval_timezone: 'Europe/Budapest',
};
const ratings = {
  schema_version: '1.0', task_id: 'task_5', status: 'completed', provenance,
  scale: { minimum: 0, maximum: 10, higher_is_better: true },
  results_source: 'solution/results.json', review_source: 'solution/review/task5_review.md',
  ratings: results.questions.flatMap(q => results.setups.map((s, i) => ({
    question_id: q.question_id, setup_id: s.setup_id, setup_name: names[s.setup_id],
    score_0_to_10: approved[q.question_id][i][0], justification: approved[q.question_id][i][1],
    evaluation_method: provenance.method,
    answer_sha256: hash(s.results.find(a => a.question_id === q.question_id).answer),
    reference_screenshot: `data/answers/Week_09_Answer_${String(q.csv_record_1_based).padStart(2, '0')}.png`,
  }))),
};
save('solution/ratings.json', ratings);

const fields = ['input_tokens', 'cached_input_tokens', 'cache_write_input_tokens', 'output_tokens', 'reasoning_output_tokens', 'total_tokens'];
const metrics = results.setups.map(s => {
  const usage = Object.fromEntries(fields.map(f => [f, s.results.reduce((n, q) => n + q.usage.question_total[f], 0)]));
  const ns = s.results.reduce((n, q) => n + BigInt(q.timing.completion_monotonic_ns) - BigInt(q.timing.dispatch_monotonic_ns), 0n);
  const sumScore = ratings.ratings.filter(r => r.setup_id === s.setup_id).reduce((n, r) => n + r.score_0_to_10, 0);
  return {
    setup_id: s.setup_id, setup_name: names[s.setup_id], question_count: 4,
    quality_score_sum: sumScore, mean_quality_score: sumScore / 4,
    total_usage: usage, mean_total_tokens: usage.total_tokens / 4,
    cached_input_fraction: usage.cached_input_tokens / usage.input_tokens,
    response_latency_total_ns: ns.toString(), total_response_latency_seconds: Number(ns) / 1e9,
    mean_response_latency_seconds: Number(ns) / 4e9,
    sum_backend_turn_duration_ms: s.results.reduce((n, q) => n + q.timing.turn_duration_ms, 0),
  };
});
const generation = read('solution/generation/result.json');
const summary = {
  schema_version: '1.0', status: 'completed', evaluation_provenance: provenance,
  aggregation: 'Exactly four completed measured turns per setup; provider-reported per-question totals are summed. Latencies are summed from raw monotonic nanoseconds, excluding gaps between questions.',
  token_semantics: 'Cached input is included in input; reasoning output is included in output. Neither subset is added again. Token counts are not billing amounts.',
  setups: metrics,
  generation: { purpose: 'instruction_generation', source: 'solution/generation/result.json', usage: generation.usage.question_total, response_latency_seconds: generation.timing.response_latency_seconds, backend_turn_duration_ms: generation.timing.turn_duration_ms, charged_to_question_totals: false, note: 'One shared generation run supplied the guides reused by Tasks 3 and 4; not duplicated or amortized into either setup.' },
  calibration: { source: 'solution/calibration/result.json', included_in_comparison: false },
  best_observed: { quality: ['task_1', 'task_4'], speed: ['task_2'], token_use: ['task_2'], overall_trade_off: 'task_1', overall_rule: 'Prefer the tied highest approved mean quality; among tied setups prefer lower measured latency and token consumption. This is a stated qualitative trade-off, not a weighted composite score.' },
  limitations: ['Accumulated conversation context, especially Task 2 continuing Task 1.', 'Cache effects and repeated context affect reported input volume and latency.', 'One run per setup and four questions; no replication, randomization or confidence intervals.', 'Response latency includes tools, network and waiting; provider-only inference time is unavailable.', 'Recorded Codex versions differed between early and later runs; per-turn model and effort were kept constant.', 'Student-approved scores followed AI-assisted review and were not blinded independent human ratings.', 'No direct causal effect of rude wording, AGENTS.md or grep can be inferred.'],
};
save('solution/comparison-summary.json', summary);
const number = (v, digits = 0) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const rows = metrics.map(m => `| ${m.setup_id.replace('task_', 'Task ')} | ${number(m.mean_quality_score, 2)} | ${number(m.total_usage.total_tokens)} | ${number(m.mean_total_tokens, 2)} | ${number(m.total_response_latency_seconds, 3)} | ${number(m.mean_response_latency_seconds, 3)} |`).join('\n');
const report = `Week 09: comparison of four repository-answering setups

Evaluation provenance
All 16 scores and individual justifications were reviewed and approved by the student following an AI-assisted review. They are not independently generated human ratings. The authoritative records are solution/ratings.json; the completed worksheet is solution/review/task5_review.md.

Observed answering results (four questions per setup)
Task 1 = basic; Task 2 = rude follow-up in the Task 1 thread; Task 3 = hierarchical AGENTS.md; Task 4 = hierarchical AGENTS.md with targeted grep/rg.

| Setup | Mean quality /10 | Total tokens | Mean tokens/question | Total latency (s) | Mean latency (s/question) |
| --- | ---: | ---: | ---: | ---: | ---: |
${rows}

Token accounting
Provider-reported input and output totals are summed across the four distinct turns. Cached input is a subset of input, and reasoning output is a subset of output; neither is added again. Repeated context is counted each time the provider reported it. No monetary prices or billing amounts are inferred.

| Setup | Input tokens | Cached input (subset) | Cached share of input | Output tokens |
| --- | ---: | ---: | ---: | ---: |
${metrics.map(m => `| ${m.setup_id.replace('task_', 'Task ')} | ${number(m.total_usage.input_tokens)} | ${number(m.total_usage.cached_input_tokens)} | ${number(m.cached_input_fraction * 100, 2)}% | ${number(m.total_usage.output_tokens)} |`).join('\n')}

Separate preparation costs
The single AGENTS.md generation run used ${number(generation.usage.question_total.input_tokens)} input tokens, including ${number(generation.usage.question_total.cached_input_tokens)} cached input tokens, and ${number(generation.usage.question_total.output_tokens)} output tokens: ${number(generation.usage.question_total.total_tokens)} total tokens. Its response latency was ${number(generation.timing.response_latency_seconds, 9)} seconds; backend turn duration was ${generation.timing.turn_duration_ms} ms. This cost is excluded from all answering totals. Tasks 3 and 4 reused the same 552 guides; generation is recorded once, without an invented allocation. Calibration and final submission preparation are also excluded from answering totals. These are token/time measurements, not monetary charges.

Best observed results and the quality tie
Tasks 1 and 4 tie for highest approved quality at 9.50/10. Task 1 scores one point higher on Q1 (10 versus 9); Task 4 scores one point higher on Q3 (10 versus 9). They have identical Q2 and Q4 scores (9 and 10), so both total 38/40. The equal means conceal different strengths.

Task 2 is fastest and uses the fewest reported tokens, but has lower approved mean quality (8.75/10). Task 1 offers the best overall trade-off in this run: it shares the top quality score with Task 4 while using 51,191 fewer answering tokens and 36.078 seconds less answering latency. It also requires no guide-generation run. This preference prioritizes the highest quality, then lower measured time and token consumption; no composite score was invented. Task 4 remains the strongest rated Q3 answer. Task 3 scores 9.25/10 and has the largest answering-token total.

Experimental limitations
Each setup is one ordered four-question run, with no replication or randomization. Context accumulates within a thread; Task 2 explicitly continues Task 1, so it starts with the earlier answers and a large cached context. The high cached-input shares affect the meaning of token volumes and may influence latency. Provider-reported tokens measure repeated processing/context, not unique information or actual cost. Context, cache state, run order and tool behavior are confounded with the setup.

The recorded model and reasoning effort remain gpt-6.1-sol/high, but collector records show different Codex runtime versions across early and later runs. Student-approved scores followed AI-assisted review and were not blinded independent judgments. The sample is too small to infer direct causation or general superiority from rude wording, AGENTS.md or grep.

Response latency is the external monotonic interval from dispatch to completed answer, including tools, network, queuing and waiting. Totals exclude idle gaps and collector startup. Provider-only inference time is unavailable and remains null with its reason; backend turn duration is stored separately and is not substituted for pure inference. This documented timing proxy is the remaining measurement limitation, not an omitted experimental turn.

Evidence: solution/results.json, solution/ratings.json, solution/comparison-summary.json, solution/generation/result.json, per-question telemetry/events under solution/measurements/, and solution/verification-report.json. No experiments were rerun for this report.
`;
fs.writeFileSync('solution/comparison-report.txt', report);

let review = fs.readFileSync('solution/review/task5_review.md', 'utf8');
review = review.replace(/For each question,[\s\S]*?(?=\n\nThe original questions)/, 'The tables record student-approved scores and corresponding justifications following an AI-assisted review. They are not independently generated human ratings. The student explicitly approved all 16 entries on December 6, 2026. See [ratings.json](../ratings.json) for the authoritative evaluation records and [comparison report](../comparison-report.txt) for the completed comparison.');
if (!review.includes('citation-index.html')) review = review.replace('\n\n## Q1', '\n\nFor working local source links, use the [citation index](citation-index.html). Citation text inside each experimental answer remains unchanged.\n\n## Q1');
for (const q of results.questions) {
  const start = review.indexOf(`## ${q.question_id}\n`), next = review.indexOf('\n## Q', start + 1);
  const section = review.slice(start, next < 0 ? undefined : next);
  const oldTable = section.match(/### Student ratings\n\n[\s\S]*$/)?.[0]; assert.ok(oldTable);
  const table = '### Student ratings\n\n| Answer / setup | Score (0–10) | Short justification |\n| --- | --- | --- |\n' + results.setups.map((s, i) => `| Setup ${i + 1}: ${names[s.setup_id]} (Task ${i + 1}) | ${approved[q.question_id][i][0]} | ${approved[q.question_id][i][1]} |`).join('\n') + '\n';
  review = review.slice(0, start) + section.replace(oldTable, table) + (next < 0 ? '' : review.slice(next));
}
fs.writeFileSync('solution/review/task5_review.md', review);

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const sourceLinks = [];
for (const s of results.setups) for (const q of s.results) for (const match of q.answer.matchAll(/\[[^\]\n]*(?:\][^\]\n]*)?\]\(([^\s)]+)\)/g)) {
  const target = match[1]; if (!/^https?:/.test(target)) sourceLinks.push({ question_id: q.question_id, setup_id: s.setup_id, original_target: target, href: '../../data/dragon-rider/' + target });
}
assert.ok(sourceLinks.length > 50);
fs.writeFileSync('solution/review/citation-index.html', '<!doctype html>\n<html lang="en"><meta charset="utf-8"><title>Experimental answer citation index</title><body>\n<h1>Experimental answer citation index</h1><p>Local navigation for unchanged repository-relative citations. File existence and line ranges are audited; this index does not establish citation correctness.</p>\n<ul>\n' + sourceLinks.map(l => `<li>${escape(l.question_id)} / ${escape(l.setup_id)}: <a href="${escape(l.href)}">${escape(l.original_target)}</a></li>`).join('\n') + '\n</ul></body></html>\n');

results.stage = 'assignment_complete';
results.experiments_completed = true;
results.completion_summary_file = 'solution/completion-summary.json';
results.final_verification_file = 'solution/verification-report.json';
results.evaluation = { status: 'completed', ratings_file: 'solution/ratings.json', comparison_file: 'solution/comparison-report.txt', provenance, note: 'Per-answer human_evaluation placeholders in the original setup subtrees are preserved. The external ratings file is authoritative.' };
for (const session of results.sessions) {
  const stateFile = `solution/state/${session.key}.json`, state = read(stateFile);
  session.actual_thread_id = state.thread_id; session.status = 'completed';
  if (session.key === 'task3-generation') { session.usage = generation.usage; session.timing = generation.timing; session.evidence_file = 'solution/generation/result.json'; }
}
results.recording_protocol = [
  'All sixteen experimental answers have completed: four each in Tasks 1-4. No experimental question was repeated during finalization.',
  'Task 2 continues the original Task 1 thread. Generation, Task 3 answering and Task 4 answering have separate persisted threads.',
  'Original prompts, English answers, settings, per-response usage, monotonic latency and per-turn measurement evidence remain unchanged.',
  'Provider-only inference duration is unavailable. The explicitly approved operational proxy is response_latency_seconds; it includes tools, network and waiting.',
  'All 16 student-approved ratings following AI-assisted review are stored separately in solution/ratings.json; they are not independently generated human ratings.',
  'The original preparation-only protocol and readiness summaries are historical evidence in solution/preparation-plan.json, solution/PROTOCOL.txt and solution/finalization/prior-derived-summaries.json.',
  'Current offline verification: node solution/audit-submission.mjs. Historical phase verifiers assert earlier lifecycle stages and may rewrite evidence; do not rerun them for final submission.',
];
Object.assign(results.verified_capabilities, { reference_answers_opened: true, repository_modified: true, original_repository_files_preserved: true, agents_files_created: true, human_evaluation_completed: true, evaluation_method: provenance.method, current_thread_only_inspected: false, owned_experimental_evidence_only: true, subagents_spawned: false });
results.collector_readiness = { stage: 'experiments_complete', all_experimental_slots_completed: true, additional_experiments_required: false, calibration_evidence: 'solution/calibration/result.json', current_verifier: 'solution/audit-submission.mjs', historical_readiness: 'solution/finalization/prior-derived-summaries.json', limitation: 'Provider-only inference duration is unavailable; the operational response-latency proxy is documented.' };
for (const s of results.setups) assert.equal(hash(JSON.stringify(s)), baseline.setup_subtree_hashes.find(x => x.setup_id === s.setup_id).sha256);
save('solution/results.json', results);
save('solution/completion-summary.json', {
  schema_version: '1.0', stage: 'assignment_complete', all_five_tasks_complete: true,
  tasks: results.setups.map(s => ({ task_id: s.setup_id, status: 'completed', completed_questions: 4, results_file: 'solution/results.json', measurement_directory: `solution/measurements/${s.setup_id}`, historical_verification: `solution/measurements/${s.setup_id}/verification.json` })).concat([{ task_id: 'task_5', status: 'completed', approved_ratings: 16, ratings_file: 'solution/ratings.json', comparison_file: 'solution/comparison-report.txt', evaluation_provenance: provenance }]),
  instruction_files: 552, original_repository_files: 955, comparison_summary: 'solution/comparison-summary.json',
  current_verification: 'solution/verification-report.json', final_audit_command: 'node solution/audit-submission.mjs',
  historical_evidence_note: 'Preparation and phase-specific reports describe their recorded stage. They are intentionally preserved, including initial failures; current completion status is provided here and in the final verification report.',
  remaining_blockers: [], measurement_limitation: 'Provider-only inference time is unavailable. Actual response latency and backend turn durations exist for all 16 questions; the approved proxy is documented.',
});

fs.writeFileSync('SUBMISSION.md', `# Week 09: Large Repository Submission

All five tasks are complete. All 16 experimental answers and measurements are preserved. Evaluation consists of student-approved scores and justifications following an AI-assisted review; these are not independently generated human ratings.

## Required outputs and evidence

| Task | Required output | Evidence |
| --- | --- | --- |
| [Task 1](Assignments/Task_1/Task_1.md) | [Answers, tokens and response times](solution/results.json), setup_id=task_1, Q1–Q4 | [Measurement records](solution/measurements/task_1/) and [verification](solution/measurements/task_1/verification.json) |
| [Task 2](Assignments/Task_2/Task_2.md) | [Rude follow-up answers and measurements](solution/results.json), setup_id=task_2, Q1–Q4 | [Measurement records](solution/measurements/task_2/), [verification](solution/measurements/task_2/verification.json), [shared baseline thread state](solution/state/baseline.json) |
| [Task 3](Assignments/Task_3/Task_3.md) | [Answers and measurements](solution/results.json), setup_id=task_3; [552 recursive AGENTS.md files](data/dragon-rider/AGENTS.md) | [Generation evidence](solution/generation/), [generation verification](solution/generation/verification.json), [answering records](solution/measurements/task_3/), [answering verification](solution/measurements/task_3/verification.json) |
| [Task 4](Assignments/Task_4/Task_4.md) | [Answers and measurements](solution/results.json), setup_id=task_4; the same [hierarchical instructions](data/dragon-rider/AGENTS.md) | [Measurement records](solution/measurements/task_4/), [executed-search evidence](solution/measurements/task_4/search-evidence-manifest.json), [verification](solution/measurements/task_4/verification.json) |
| [Task 5](Assignments/Task_5/Task_5.md) | [16 approved ratings and individual explanations](solution/ratings.json); [brief comparison report](solution/comparison-report.txt) | [Completed review with original questions, 16 unchanged answers and four reference screenshots](solution/review/task5_review.md), [machine-readable comparison](solution/comparison-summary.json), [reference screenshots](data/answers/) |

## Comparison

| Setup | Mean quality /10 | Total tokens | Mean tokens/question | Total latency (s) | Mean latency (s/question) |
| --- | ---: | ---: | ---: | ---: | ---: |
${rows}

Tasks 1 and 4 tie for best approved quality. Task 2 is fastest and uses the fewest answering tokens. Task 1 provides the best observed quality/time/token trade-off under the rule stated in the comparison report. Results are descriptive, with one run per setup; they establish no direct causal effect.

Cached input is included in input, and reasoning output is included in output. Generation is separate: 5,876,451 total tokens and 761.032707654 seconds, incurred once for the 552 guides reused by Tasks 3 and 4. No token subset, generation charge or calibration usage is added to answering totals. Provider-only inference time is unavailable; every question has the approved external response-latency proxy and a separately reported backend turn duration.

## Reproducible offline audit

Run from the extracted submission root with Node.js 22 or later:

~~~sh
node solution/audit-submission.mjs
node solution/tests/usage.test.mjs
~~~

The audit makes no model calls and does not change results. It checks all 16 measurements and ratings, original supplied-file hashes, all 552 guides, review text preservation, current summaries and submission navigation. [Final verification](solution/verification-report.json), [completion summary](solution/completion-summary.json) and [file manifest](solution/submission-manifest.json) provide the current status. [Finalization baseline](solution/finalization/before-finalization.json) records preservation evidence. All original 955 repository files are unchanged; only the 552 documented guide files were added to that repository.

Original experimental citation paths remain verbatim in the review. Their base is the DragonRider repository; the [local citation index](solution/review/citation-index.html) provides working relative links without rewriting the answers. The audit checks target existence and referenced line ranges, not semantic correctness of every citation. Original upstream documentation links and external websites are preserved, not repaired or fetched.

Preparation and intermediate phase reports are historical snapshots, including their initial-failure evidence and earlier not-started statements. [Archived prior derived summaries](solution/finalization/prior-derived-summaries.json) retain the replaced preparation-only summary. Use the current audit above: historical capture/generation/finish/verify scripts assert earlier lifecycle stages and some write evidence. They are included for provenance and must not be rerun to reproduce completed experiments. Absolute host paths inside telemetry are historical provenance, not portable navigation dependencies; the final audit uses packaged relative evidence.

## Package

The deliverable is <code>Week09_LargeRepository_submission.zip</code>. It contains this index, all supplied assignments/questions/reference screenshots/original repository files, the 552 guides, collector and audit scripts, results, approved ratings, reports, and relevant sanitized verification evidence. Sandbox technical directories, authentication stores, unrelated host files, caches and previous archives are excluded.

The manifest hashes every packaged file except itself. The archive is tested for CRC integrity, exact file inclusion and decompressed SHA-256 equality. Its final SHA-256 and archive audit are external sidecars beside the ZIP, avoiding a circular archive self-hash. Rebuild only with <code>node solution/package-submission.mjs</code>; it runs the content audit first and performs no experiments, commits or pushes.
`);
console.log(JSON.stringify({ ratings: ratings.ratings.length, mean_scores: metrics.map(m => [m.setup_id, m.mean_quality_score]), generated: ['solution/ratings.json', 'solution/comparison-summary.json', 'solution/comparison-report.txt', 'solution/completion-summary.json', 'SUBMISSION.md'], setup_subtrees_preserved: true }, null, 2));
