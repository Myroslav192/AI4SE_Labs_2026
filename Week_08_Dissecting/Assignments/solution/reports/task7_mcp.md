# Task 7 — Local STDIO MCP word counter

Updated on 29 November 2026 after reading [Task 7](../../Task_7/Task_7.md). **Implementation, earlier local MCP protocol checks, and the required native Codex tool invocation passed.** The configured tool was available and used successfully in the current Codex session. Separate IDE UI inspection, extension restart, and configuration-file provenance were not verified. No unsupported-feature fallback is claimed.

## Implementation and prerequisites

[server.mjs](../mcp/server.mjs) exposes exactly one tool, `count_words`, through the official MCP SDK's `McpServer` and `StdioServerTransport`. Required string input is validated by Zod without coercion. The handler counts matches of `/\S+/gu`: nonempty groups separated by JavaScript whitespace. It returns readable text and structured `{ "count": N }`; empty or whitespace-only input returns zero. Its annotations advertise read-only, nondestructive, idempotent, closed-world behavior. The tool handler performs no file access, subprocess execution, network calls, or credential lookup. Loading Node modules at startup is separate from tool behavior.

| Inspected component | Actual version / result |
| --- | --- |
| Selected Node runtime | `20.20.2`, verified at `/home/myroslav/.nvm/versions/node/v20.20.2/bin/node`. |
| npm | `10.8.2`; verified CLI path `/home/myroslav/.nvm/versions/node/v20.20.2/lib/node_modules/npm/bin/npm-cli.js`. |
| Alternative bundled WSL Node | `24.22.1` at `/home/myroslav/.vscode-server/bin/661626d0e72f97806550790a98fb87116c9db825/node`; inspected, not selected. |
| Python | `python3` was not found on PATH; not required. |
| Official MCP SDK | `@modelcontextprotocol/sdk` **`1.32.2`**, requiring Node >=18. |
| Schema library | `zod` **`4.6.7`**. |
| Installed Codex tooling | Extension package `26.1120.50957`; bundled CLI reports `0.171.0-alpha.13.2`. These are package/CLI observations, not live IDE discovery. |

Project-local installation succeeded with `npm install --ignore-scripts --no-audit --no-fund --omit=optional --cache /tmp/lab08-npm-cache --fetch-retries=0 --fetch-timeout=20000` from `solution/mcp/` (95 packages added). [package.json](../mcp/package.json) pins direct dependencies; [package-lock.json](../mcp/package-lock.json) records the resolved dependency graph and integrity values. `node_modules/` is ignored by the local [.gitignore](../mcp/.gitignore). No system software or global runtime configuration was installed or changed.

The exact installed SDK package's README, `dist/esm/server/mcp.d.ts` API comments, shipped server example, and STDIO client/server sources were used to verify its v1 API. Its README identifies v1 as the maintenance line supporting protocol `2025-11-25`, while v2 uses separate packages. This implementation uses only the pinned v1 APIs. The attempted online `v1.32.2` GitHub documentation URLs returned 404 and the npm website version page returned 403; version-matched package documentation was available locally, and npm registry metadata and installation succeeded. General context: [official v1 SDK repository](https://github.com/modelcontextprotocol/typescript-sdk/tree/v1.x).

## Actual protocol checks

[protocol-test.mjs](../mcp/protocol-test.mjs) is a standalone MCP SDK client, not a Codex-native tool call. The [captured evidence](../evidence/task7_protocol_test.md) preserves the actual failed and successful test output, with client/server actors labelled. The successful run used absolute runtime and server paths, server cwd `/tmp`, and an empty PATH.

| Check | Directly observed outcome |
| --- | --- |
| Initialize/connect | Negotiated MCP `2025-11-25`; server `lab08_word_count`, version `1.0.0`. |
| Tool catalogue | Exactly `count_words`, with required string `text` and the four intended annotations. |
| Required sentence | `Week eight MCP tool works.` → count **5**. |
| Empty / whitespace only | Both → **0**. |
| Tabs, LF and CRLF | Four groups → **4**. |
| Unicode whitespace | NBSP and em-space separated three groups → **3**. |
| Punctuation / repeated spaces | `one,two` → **1**; padded `a b` → **2**. |
| Invalid inputs | Number, boolean, null, array, object, and missing `text` rejected by server validation with `isError: true` and no count. |
| Recovery | A later valid call returned **2**. |
| Cleanup / output channels | Client closed; server acknowledged stdin EOF on stderr; its PID no longer existed. Zero transport/client errors; no non-protocol stdout observed. |

The initial default-sandbox run exited 1 with a closed connection. A separate minimal Node subprocess diagnostic reported `EPERM`. The same protocol script passed with exit 0 after permitted execution outside that subprocess restriction. Similarly, initial npm metadata access failed with DNS `EAI_AGAIN`; permitted network access resolved it. These were local execution/network restrictions, not evidence of missing MCP support. No live MCP configuration was changed to resolve them.

## Native Codex verification — completed

Codex invoked `mcp__lab08_word_count__count_words` from configured server `lab08_word_count` exactly once during the native verification, using the native MCP interface exposed through `functions.exec` as `tools.mcp__lab08_word_count__count_words`. The exact arguments were:

```json
{"text":"Week eight MCP tool works."}
```

The complete returned object was:

```json
{"content":[{"type":"text","text":"Word count: 5"}],"structuredContent":{"count":5}}
```

The actual tool result confirms count **5**. The [native request/result evidence](../evidence/task7_codex_tool_call.md) preserves the dispatched identifier, arguments, complete returned object, and capture limits. No `isError` field was present. JSON-RPC request ID, raw transport messages, protocol/server version, server PID, server-side timestamp, and exact call timestamp were not exposed by this native response; they are unavailable for this capture.

This is directly observed native Codex use in the current session, separate from the earlier standalone MCP SDK client tests. No protocol-test client was rerun, no server function was imported, and no shell command or mental count supplied the native result. No configuration was changed during this verification. Tool availability establishes current-session discovery; a separate IDE server-list check, extension restart, and fresh-session loading test were not observed.

## Earlier setup and proposed registration

Reproducible installation and test commands are in [the setup README](../mcp/README.md). Verified absolute paths are used so the extension need not discover `node`, `npm`, or `npx` on PATH.

During the earlier implementation, the relevant user configuration `/home/myroslav/.codex/config.toml` existed; a targeted header-only inspection found no `mcp_servers.*` tables or target server header. A targeted trust inspection found the Git root `/home/myroslav/projects/SEwAI/Labs` marked `trusted`. `CODEX_HOME` had no override. Project config files at the Git root, `Week_08`, and `Assignments` were absent at that time. No unrelated configuration values or secrets were printed. This was a narrow text inspection, not an exhaustive TOML parse or proof of effective IDE configuration; managed policies and plugin-provided servers were not audited. These historical observations do not describe the current registration source, which was not reinspected during native verification.

The earlier proposed live project config path was:

```text
/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/.codex/config.toml
```

It was **not created during the earlier implementation**. The [saved proposal](../config/lab08_word_count.mcp.toml) contains only this minimal block:

```toml
[mcp_servers.lab08_word_count]
command = "/home/myroslav/.nvm/versions/node/v20.20.2/bin/node"
args = ["/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/solution/mcp/server.mjs"]
```

Project-scoped MCP configuration is documented for trusted projects in the [official Codex MCP guide](https://learn.chatgpt.com/docs/extend/mcp?surface=ide). The [configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference) documents the STDIO `command` and `args` fields. No environment variables, API keys, OAuth, extra tools, or permission overrides are required by this server. The read-only hint is tool metadata, not a separate execution sandbox.

## Earlier manual setup instructions — historical

The following instructions were prepared before the native tool became available. They are retained for setup reference, not as a current pending-verification checklist or a claim that these UI actions were observed. The native call in step 5 has now been completed and captured above; the mechanism by which the server was registered was not independently inspected.

1. Open `/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments` in the VS Code **WSL** window with Codex active. Keep this folder selected so the proposed project config is in scope. Confirm the workspace is trusted; the on-disk trust entry above does not replace observing the current UI.
2. In Explorer, create `.codex/` under `Assignments` if absent, then create or open `.codex/config.toml` at the exact path above. Add the three-line block once. If the file now exists, preserve its existing content; update an existing `lab08_word_count` table rather than duplicating it. Leave the user config, model settings, developer instructions, profiles, prompts, and skill unchanged.
3. In Codex's gear menu, open **MCP servers** and select **Restart extension**, as described by the [official IDE instructions](https://learn.chatgpt.com/docs/extend/mcp?surface=ide). If the installed UI differs, use VS Code's Command Palette → **Developer: Reload Window**, then start a new Codex conversation in this workspace. The live UI labels have not been independently inspected here.
4. Check the MCP server list for enabled `lab08_word_count` and availability of `count_words`. A config entry alone is not proof of a connection or tool discovery. If discovery fails, inspect the Codex output for this server, verify WSL paths and installed dependencies, and confirm project trust. Report the concrete error before changing anything else; do not infer that Codex lacks MCP support.
5. Send the following request to Codex and preserve the actual native tool invocation and response. If the tool is unavailable, report that result rather than substituting the standalone protocol script. A visible native tool result with count 5 supplies the required assistant-use evidence; a prose answer of “5” by itself is insufficient. This invocation is now recorded in the native evidence linked above.

```text
Use the MCP tool count_words from server lab08_word_count with exactly this argument:
{"text":"Week eight MCP tool works."}
Make the actual native tool call, show the returned count, and confirm whether it is 5. Do not compute a substitute answer or run the standalone protocol test. If the tool is unavailable, report that explicitly.
```

Earlier implementation checks passed: Node syntax checks for both scripts, manifest/lock consistency, local documentation links, and whitespace checks. At that stage, `git status --short -- .` reported the workspace as untracked, so all nine then-new deliverable files were reviewed directly in addition to `git diff --check -- .`. Preservation hashes matched all 31 pre-existing workspace/live-setting files in the captured baseline. The existing submission prompt matched its live original by `cmp`. Both protocol-log sections extracted from the evidence passed `cmp` and matching SHA-256 checks against the unchanged temporary originals. The proposed TOML block was reviewed as text; effective Codex loading was untested at that stage. These historical checks are distinct from the native verification above.

The native verification now completes Task 7's required assistant-use demonstration. Earlier protocol evidence and original assignment files were preserved. No configuration changes, extension reload, subagents, Tasks 8–10, commits, or pushes were performed during this verification.
