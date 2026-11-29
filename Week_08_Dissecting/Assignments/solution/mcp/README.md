# Local word-count MCP server

This STDIO server exposes exactly one tool: `count_words(text: string)`. A word is a nonempty whitespace-separated group, using JavaScript `\s`/`\S` semantics. Punctuation does not split groups. Empty or whitespace-only strings return zero. Zod rejects non-string or missing `text` without coercion.

The result contains both `Word count: N` and structured JSON `{ "count": N }`. The tool is advertised with `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`. Its handler only computes from its argument; it performs no file access, command execution, network calls, or credential lookup. Node necessarily reads the server and dependency modules at startup.

The server uses the official MCP TypeScript SDK's **v1 API**, from pinned package `@modelcontextprotocol/sdk@1.32.2`, with `zod@4.6.7`. It is plain JavaScript ES modules, so no TypeScript build is needed. Node >=18 is required by this SDK; this workspace was tested with Node `20.20.2` and npm `10.8.2`. The installed package's version-matched README, API declaration comments, examples, and STDIO transport implementation were inspected. The v2 `@modelcontextprotocol/server` and `@modelcontextprotocol/client` APIs are not used.

## Setup and protocol check

Dependencies are already installed locally in `node_modules/`, which is ignored by Git. Submit `package.json` and the generated `package-lock.json`; use the lock file to reproduce the install. On this WSL machine:

```bash
cd /home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/solution/mcp
/home/myroslav/.nvm/versions/node/v20.20.2/bin/node /home/myroslav/.nvm/versions/node/v20.20.2/lib/node_modules/npm/bin/npm-cli.js ci --ignore-scripts --no-audit --no-fund --omit=optional --cache /tmp/lab08-npm-cache
/home/myroslav/.nvm/versions/node/v20.20.2/bin/node /home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/solution/mcp/protocol-test.mjs
```

Installation needs access to npm or an already populated package cache. Normal tool execution after installation is entirely local. No API key or external service is needed. Do not install system packages or change runtime defaults. If paths change on another machine, update the absolute paths in the proposed configuration.

`protocol-test.mjs` is an MCP SDK client that starts the server, initializes it, lists its tools, checks counts and rejected types, and closes the connection. It deliberately starts the server from `/tmp` with an empty PATH. Its human-readable output is client-side test output, not server stdout. [Actual captured checks](../evidence/task7_protocol_test.md) passed after narrowly permitting local subprocess execution; the default agent sandbox initially blocked Node subprocesses with `EPERM`.

## Server launch and registration

An MCP host should launch this executable and argument directly:

```bash
/home/myroslav/.nvm/versions/node/v20.20.2/bin/node /home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/solution/mcp/server.mjs
```

The server waits for protocol messages on stdin. Stdout belongs exclusively to the SDK's MCP transport; diagnostics go to stderr. Closing stdin closes the server. Register the direct Node command, rather than an `npm start` wrapper that can add stdout banners.

The [proposed TOML snippet](../config/lab08_word_count.mcp.toml) is a saved setup proposal, not proof of live registration. The [Task 7 report](../reports/task7_mcp.md) retains the earlier setup instructions and records the completed native verification. **Codex discovered and invoked the configured tool successfully in the current session**, returning count 5; see the [actual native request/result](../evidence/task7_codex_tool_call.md). Registration provenance and separate IDE UI/restart checks were not inspected. The earlier standalone SDK-client checks remain separate evidence.
