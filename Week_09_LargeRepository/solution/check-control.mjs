import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { CodexClient } from './lib/client.mjs';

// Metadata-only: resume the collector's own archived calibration thread and
// archive it again. This file never calls turn/start or sends a user message.
const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, 'calibration/result.json');
const calibration = JSON.parse(fs.readFileSync(file, 'utf8'));
assert.equal(calibration.purpose, 'non_experimental_calibration');
assert.equal(calibration.status, 'completed');
assert.notEqual(calibration.thread_id, process.env.CODEX_THREAD_ID);
const client = new CodexClient();
const report = { scope: 'Metadata-only control check of the owned calibration thread',
  status: 'pending', model_turns_dispatched: 0, methods: [], thread_id: calibration.thread_id };
try {
  await client.initialize(); report.methods.push('initialize');
  // Archived threads must be explicitly unarchived before resume in this build.
  await client.request('thread/unarchive', { threadId: calibration.thread_id });
  report.methods.push('thread/unarchive');
  const resumed = await client.request('thread/resume', {
    threadId: calibration.thread_id, excludeTurns: true,
    model: calibration.actual_settings.model,
    config: { model_reasoning_effort: calibration.actual_settings.reasoning_effort },
    sandbox: 'read-only', approvalPolicy: 'never',
  });
  report.methods.push('thread/resume');
  assert.equal(resumed.thread.id, calibration.thread_id);
  assert.equal(resumed.thread.sessionId, calibration.session_id);
  assert.equal(resumed.model, calibration.actual_settings.model);
  assert.equal(resumed.reasoningEffort, calibration.actual_settings.reasoning_effort);
  report.resumed_thread_id = resumed.thread.id;
  report.resumed_session_id = resumed.thread.sessionId;
  report.model = resumed.model;
  report.reasoning_effort = resumed.reasoningEffort;
  report.status = 'passed';
} catch (error) {
  report.status = 'failed'; report.error = error.message; process.exitCode = 1;
} finally {
  try {
    await client.request('thread/archive', { threadId: calibration.thread_id });
    report.methods.push('thread/archive'); report.archived_after_check = true;
  } catch (error) {
    report.archived_after_check = false; report.cleanup_error = error.message;
    report.status = 'failed'; process.exitCode = 1;
  }
  await client.close();
  fs.writeFileSync(path.join(here, 'protocol/control-check.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
}
