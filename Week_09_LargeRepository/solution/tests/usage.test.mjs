import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileUsage } from '../lib/usage.mjs';

const tokens = (input, cached, output) => ({ input_tokens: input, cached_input_tokens: cached,
  cache_write_input_tokens: 0, output_tokens: output, reasoning_output_tokens: 1,
  total_tokens: input + output });
const record = (id, usage, turn = 'turn') => ({ thread_id: 'thread', turn_id: turn,
  response_id: id, usage });

test('sum distinct model responses inside one question, without double-counting cache or duplicate events', () => {
  const records = [record('a', tokens(100, 80, 10)), record('a', tokens(100, 80, 10)),
    record('b', tokens(200, 150, 20)), record('other', tokens(999, 0, 9), 'other-turn')];
  const final = { ...tokens(300, 230, 30), reasoning_output_tokens: 2 };
  const result = reconcileUsage(records, { threadId: 'thread', turnId: 'turn', finalTurnTotal: final });
  assert.equal(result.status, 'reconciled');
  assert.equal(result.per_response.length, 2);
  assert.deepEqual(result.question_total, final);
  assert.equal(result.question_total.total_tokens, 330);
});

test('a missing response or a conflicting duplicate is not reported as successful', () => {
  const result = reconcileUsage([record('a', tokens(100, 80, 10)), record('a', tokens(101, 80, 10))],
    { threadId: 'thread', turnId: 'turn', finalTurnTotal: tokens(300, 230, 30) });
  assert.equal(result.status, 'incomplete');
  assert.equal(result.reconciliation.input_tokens, 'mismatch');
  assert.match(result.issues.join('\n'), /Conflicting duplicate/);
});

test('unavailable values remain null, including absent final totals', () => {
  const result = reconcileUsage([record('a', null)],
    { threadId: 'thread', turnId: 'turn', finalTurnTotal: null });
  assert.equal(result.status, 'incomplete');
  assert.equal(result.question_total.input_tokens, null);
  assert.equal(result.final_turn_total, null);
});
