import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { reconcileUsage } from './lib/usage.mjs';

// Offline verification only: this script cannot start Codex or a model turn.
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const read = p => JSON.parse(fs.readFileSync(path.join(here, p), 'utf8'));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const checks = [];
function check(name, run) {
  try { run(); checks.push({ check: name, status: 'passed' }); }
  catch (error) { checks.push({ check: name, status: 'failed', error: error.message }); }
}
const plan = read('preparation-plan.json');
const result = read('calibration/result.json');
const marker = read('calibration/dispatch.json');
const events = fs.readFileSync(path.join(here, 'calibration/events.jsonl'), 'utf8')
  .trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
const telemetry = fs.readFileSync(path.join(here, 'calibration/telemetry.jsonl'), 'utf8');
const metadata = telemetry.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
check('Exactly one calibration dispatch and one completed calibration turn', () => {
  assert.equal(marker.dispatch_attempt, 1);
  assert.equal(result.measurement_provenance.dispatch_attempts, 1);
  assert.equal(events.filter(e => e.method === 'turn/started').length, 1);
  assert.equal(events.filter(e => e.method === 'turn/completed').length, 1);
  assert.equal(new Set(metadata.filter(e => e.turn_id).map(e => e.turn_id)).size, 1);
  assert.equal(result.purpose, 'non_experimental_calibration');
});
check('Exact calibration prompt and answer, with actual model and reasoning metadata', () => {
  assert.equal(marker.prompt, 'Reply exactly: WEEK09_CALIBRATION_OK');
  assert.equal(result.prompt, marker.prompt);
  assert.equal(result.answer, 'WEEK09_CALIBRATION_OK');
  assert.equal(result.actual_settings.model, 'gpt-6.1-sol');
  assert.equal(result.actual_settings.reasoning_effort, 'high');
  assert.ok(result.actual_settings.provenance.length);
  assert.equal(result.status, 'completed');
});
check('Per-response token sums independently reconcile against final per-turn totals', () => {
  const records = metadata.filter(e => e.type === 'token_usage_record');
  assert.ok(records.length);
  const comparison = reconcileUsage(records, { threadId: result.thread_id,
    turnId: result.turn_id, finalTurnTotal: records.at(-1).turn_token_usage });
  assert.equal(comparison.status, 'reconciled');
  assert.deepEqual(comparison.question_total, result.usage.question_total);
  assert.equal(result.usage.status, 'reconciled');
  assert.ok(result.usage.question_total.cached_input_tokens <= result.usage.question_total.input_tokens);
});
check('Latency exactly matches external monotonic timestamps; pure inference remains unavailable', () => {
  const t = result.timing;
  assert.equal(t.response_latency_seconds,
    Number(BigInt(t.completion_monotonic_ns) - BigInt(t.dispatch_monotonic_ns)) / 1e9);
  assert.ok(t.response_latency_seconds > 0);
  assert.equal(t.provider_model_inference_seconds, null);
  assert.ok(t.inference_unavailability_reason);
  const completed = events.find(e => e.method === 'turn/completed');
  assert.equal(t.turn_duration_ms, completed.turn.durationMs);
});
check('Sanitized telemetry and calibrated collector source hashes match preserved evidence', () => {
  assert.equal(sha(telemetry), result.measurement_provenance.telemetry_sha256);
  for (const script of result.measurement_provenance.scripts) {
    const snapshot = path.join(here, 'calibration/collector-source', path.relative('solution', script.path));
    assert.equal(sha(fs.readFileSync(snapshot)), script.sha256);
  }
});
check('All sixteen experimental answers remain unstarted and separate from calibration', () => {
  assert.equal(plan.experiments_started, false);
  assert.equal(plan.setups.length, 4);
  assert.equal(plan.questions.length, 4);
  const records = plan.setups.flatMap(s => s.results);
  assert.equal(records.length, 16);
  assert.ok(records.every(r => r.status === 'not_run' && r.answer === null));
  assert.equal(fs.existsSync(path.join(here, 'results.json')), false);
  assert.equal(fs.existsSync(path.join(here, 'measurements')), false);
});
check('Metadata-only resumption preserved the calibration thread and dispatched no extra model turn', () => {
  const control = read('protocol/control-check.json');
  assert.equal(control.status, 'passed');
  assert.equal(control.model_turns_dispatched, 0);
  assert.equal(control.thread_id, result.thread_id);
  assert.equal(control.resumed_thread_id, result.thread_id);
  assert.equal(control.resumed_session_id, result.session_id);
  assert.equal(control.archived_after_check, true);
  assert.equal(control.methods.includes('turn/start'), false);
});
check('Supplied inputs match their recorded SHA-256 manifest; no agent files were created', () => {
  const manifest = read('protocol/supplied-inputs.json');
  for (const entry of manifest.files) assert.equal(sha(fs.readFileSync(path.join(root, entry.path))), entry.sha256, entry.path);
  assert.equal(sha(fs.readFileSync(path.join(root, 'data/questions.csv'))), plan.questions_source.sha256);
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      assert.equal(/^agents\.md$/i.test(entry.name), false, path.join(dir, entry.name));
      if (entry.isDirectory()) walk(path.join(dir, entry.name));
    }
  }
  walk(path.join(root, 'data/dragon-rider'));
});
const report = { scope: 'Preparation and one calibration only; no model calls from verification',
  status: checks.every(c => c.status === 'passed') ? 'passed' : 'failed', checks };
fs.writeFileSync(path.join(here, 'verification-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (report.status !== 'passed') process.exitCode = 1;
