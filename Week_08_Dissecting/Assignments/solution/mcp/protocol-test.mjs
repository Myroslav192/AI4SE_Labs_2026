import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// This is a standalone protocol client, not a Codex-native tool invocation.
const errors = [];
const record = (actor, message) => console.log(`${actor}: ${JSON.stringify(message)}`);

class RecordingTransport extends StdioClientTransport {
  async start() {
    await super.start();
    const receive = this.onmessage;
    this.onmessage = (message) => {
      record('SERVER -> CLIENT', message);
      receive?.(message);
    };
    const reportError = this.onerror;
    this.onerror = (error) => {
      errors.push(error.message);
      reportError?.(error);
    };
  }

  async send(message) {
    record('CLIENT -> SERVER', message);
    await super.send(message);
  }
}

const serverPath = fileURLToPath(new URL('./server.mjs', import.meta.url));
const sdk = JSON.parse(readFileSync(new URL('./node_modules/@modelcontextprotocol/sdk/package.json', import.meta.url)));
const zod = JSON.parse(readFileSync(new URL('./node_modules/zod/package.json', import.meta.url)));
record('ENVIRONMENT', {
  node: process.version,
  runtime: process.execPath,
  sdk: sdk.version,
  zod: zod.version,
  server: serverPath,
});

const transport = new RecordingTransport({
  command: process.execPath,
  args: [serverPath],
  cwd: '/tmp', // Verify that server startup does not depend on the project cwd.
  env: { PATH: '' }, // Both executable paths are absolute; no PATH lookup is needed.
  stderr: 'pipe',
});
let diagnostics = '';
transport.stderr.on('data', (chunk) => { diagnostics += chunk.toString(); });
const client = new Client({ name: 'lab08-protocol-test', version: '1.0.0' });
client.onerror = (error) => errors.push(error.message);
let clientClosed = false;
client.onclose = () => { clientClosed = true; };
let serverPid;

try {
  await client.connect(transport, { timeout: 10000 });
  serverPid = transport.pid;
  assert.ok(serverPid);
  assert.deepEqual(client.getServerVersion(), { name: 'lab08_word_count', version: '1.0.0' });
  console.log('PASS initialize/connect over STDIO');

  const catalogue = await client.listTools();
  assert.deepEqual(catalogue.tools.map((tool) => tool.name), ['count_words']);
  assert.equal(catalogue.nextCursor, undefined);
  const tool = catalogue.tools[0];
  assert.equal(tool.inputSchema.properties.text.type, 'string');
  assert.deepEqual(tool.inputSchema.required, ['text']);
  assert.deepEqual(tool.annotations, {
    readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false,
  });
  console.log('PASS tools/list: exactly count_words, required string input, read-only annotations');

  const validCases = [
    ['required sentence', 'Week eight MCP tool works.', 5],
    ['empty', '', 0],
    ['whitespace only', ' \t\n\r ', 0],
    ['tabs and newlines', 'alpha\tbeta\n gamma\r\ndelta', 4],
    ['Unicode whitespace', 'one\u00a0two\u2003three', 3],
    ['punctuation stays within a group', 'one,two', 1],
    ['leading, repeated, trailing spaces', '  a  b  ', 2],
  ];
  for (const [label, text, expected] of validCases) {
    const result = await client.callTool({ name: 'count_words', arguments: { text } });
    assert.notEqual(result.isError, true);
    assert.deepEqual(result.structuredContent, { count: expected });
    assert.deepEqual(result.content, [{ type: 'text', text: `Word count: ${expected}` }]);
    console.log(`PASS ${label}: count ${expected}`);
  }

  const invalidCases = [
    ['number', { text: 42 }],
    ['boolean', { text: true }],
    ['null', { text: null }],
    ['array', { text: ['one', 'two'] }],
    ['object', { text: { value: 'one' } }],
    ['missing text', {}],
  ];
  for (const [label, args] of invalidCases) {
    const result = await client.callTool({ name: 'count_words', arguments: args });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /Input validation error/);
    assert.equal(result.structuredContent, undefined);
    console.log(`PASS rejected ${label} on server (isError: true, no count)`);
  }

  const recovered = await client.callTool({ name: 'count_words', arguments: { text: 'still works' } });
  assert.deepEqual(recovered.structuredContent, { count: 2 });
  console.log('PASS server remains usable after invalid input');
} finally {
  await client.close();
  assert.equal(clientClosed, true);
  assert.equal(transport.pid, null);
  if (serverPid) {
    assert.throws(() => process.kill(serverPid, 0), { code: 'ESRCH' });
    assert.equal(diagnostics, 'lab08_word_count: stdin closed; server stopped.\n');
    console.log('PASS client closed; server acknowledged EOF on stderr and its PID no longer exists');
  }
  record('SERVER STDERR', diagnostics);
  assert.deepEqual(errors, []);
  console.log('PASS zero transport/client errors (no non-protocol stdout observed)');
}

console.log('ALL PROTOCOL CHECKS PASSED; Codex-native invocation remains pending.');
