# Task 9 — Retained configuration submission

Inspected on 29 November 2026 against [Task 9](../../Task_9/Task_9.md) and the [assignment README](../../readme.md). All four requested live files are present. Their current contents were inspected and saved under `solution/config/task9/`; live configuration, prior submission copies, screenshots, transcripts, the repository rule, and the demonstration were preserved.

## Source files and submitted copies

| Original file | Submitted copy | Purpose and retained content |
| --- | --- | --- |
| `/home/myroslav/.codex/config.toml` | [user/config.toml](../config/task9/user/config.toml) | Base user configuration: the Week 08 Slovak/English `developer_instructions`, model `gpt-6.1-sol`, reasoning effort `high`, and the Labs project trust entry. |
| `/home/myroslav/.codex/lab08-study.config.toml` | [profiles/lab08-study.config.toml](../config/task9/profiles/lab08-study.config.toml) | Named profile: model `gpt-6.1-sol`, reasoning effort `medium`, and the later TUI state retained in full. |
| `/home/myroslav/.codex/prompts/lab08-check.md` | [prompts/lab08-check.md](../config/task9/prompts/lab08-check.md) | Custom prompt: description, `FILE` argument hint, `$FILE` substitution, and read-only assignment-summary instructions. |
| `/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/.codex/config.toml` | [project/config.toml](../config/task9/project/config.toml) | Project MCP registration: `[mcp_servers.lab08_word_count]`, the absolute Node executable, and the absolute `solution/mcp/server.mjs` argument. |

These are redaction-reviewed submission copies. No credentials or other sensitive values were found in the four inspected files, so no redaction placeholders were necessary. Their configuration structure and every non-sensitive setting were retained byte-for-byte, including whitespace. Authentication files, credential stores, and unrelated personal files were not opened. No secret-bearing original or configuration was placed in the submission.

## Comparison with existing screenshots and copies

The four existing screenshots below were directly viewed during this task. Each also passed `cmp` and matching SHA-256 comparison with its available original source identified in the earlier Task 1, 2, and 4 reports. No screenshot was edited or replaced.

| Existing evidence | Direct comparison with retained configuration |
| --- | --- |
| [Task 1 instruction screenshot](../evidence/task1-instruction.png) | The displayed Week 08 instruction, model `gpt-6.1-sol`, reasoning `high`, and Labs trust entry match the current base file. No setting discrepancy was observed. |
| [Task 2 command-edit screenshot](../evidence/task2-command-edit.png) | The visible metadata, `FILE` hint, `$FILE`, read-only restrictions, Slovak output instruction, and three requested summary items match the live prompt. The earlier [canonical submission prompt](../config/prompts/lab08-check.md) also remains byte-identical to the live prompt. |
| [Task 4 profile-edit screenshot](../evidence/task4-profile-edit.png) | The screenshot shows the original two settings: model `gpt-6.1-sol` and reasoning `medium`. Both remain unchanged. The live file now additionally contains the TUI tables shown below; the new Task 9 copy preserves them. |
| [Task 4 CLI status screenshot](../evidence/task4-profile-status.png) | The historical status visibly shows GPT-6.1-Sol with reasoning `medium`, summaries `auto`, the Assignments directory, and `AGENTS.md`. The model/reasoning values agree with the retained profile. The screenshot does not show its launch command or profile name; the explicit named-profile launch remains user-reported, as documented in [Task 4](task4_profile.md). `summaries auto` is a runtime observation, not an explicit key in these saved files. |

Later automatically added TUI settings in the live profile are preserved exactly:

```toml
[tui]
screen_reader_detection_done = true

[tui.model_availability_nux]
"gpt-6.1-sol" = 1
```

The keys indicate interface state: completion of screen-reader detection and a per-model availability/onboarding marker. This interpretation follows their names; the exact writer and addition time were not independently captured. These settings are absent from the earlier profile-edit screenshot and the earlier [minimal profile copy](../config/profiles/lab08-study.config.toml). The current profile is 147 bytes versus that copy's 56 bytes. The live file was not reset to match the earlier screenshot. Base reasoning `high` and profile reasoning `medium` are an intentional difference between the two saved configurations, consistent with their screenshots.

The live project MCP file is 184 bytes; the earlier [registration proposal](../config/lab08_word_count.mcp.toml) is 185 bytes. Their content matches after trimming: the proposal has a final newline, whereas the live file does not. This is a byte-level difference without a setting difference. The new Task 9 copy preserves the live file's exact bytes. There is no supplied MCP-registration screenshot to compare; the earlier proposal is not treated as a screenshot or proof of loading.

## Retention checks and evidence limits

| Component | Directly inspected retention evidence | Verification limit |
| --- | --- | --- |
| Custom prompt | Live `lab08-check.md` exists with the expected metadata and instructions; both submission copies match it. | The earlier invocation is user-reported in [Task 2](task2_custom_command.md). No new prompt execution or IDE discovery check was performed. |
| Named profile | Live `lab08-study.config.toml` retains model, reasoning, and TUI settings. | Historical CLI status supports the model/reasoning result; profile-name selection is user-reported. IDE named-profile selection remains unverified. |
| Repository skill | [check-lab-evidence/SKILL.md](../../.agents/skills/check-lab-evidence/SKILL.md) retains its front matter and read-only evidence-review instructions. [Task 5's actual invocation and response](../evidence/task5_skill_test.md) remain available. | Presence and the historical explicit test do not prove automatic activation or IDE selector discovery. The skill was inspected as a retained artifact, not invoked to complete this assignment. |
| Task 8 repository rule | [AGENTS.md](../../AGENTS.md) retains its demonstration-document rule. The unchanged [demonstration](../demos/word_count_demo.md) satisfies it; [the actual conversation](../evidence/task8_rule_conversation.md) and [Task 8 report](task8_rule.md) document that test. | This is an observed repository-instruction test, not a shell execution-policy rule or a guarantee of future compliance. |
| MCP registration | The project configuration retains `lab08_word_count` with the executable and server argument matching the earlier proposal. | The [earlier native tool-call evidence](../evidence/task7_codex_tool_call.md) records the successful call separately. No MCP call or protocol test was repeated. On-disk registration alone does not establish fresh-session loading. |

No new assistant session, extension reload, installation, commit, or Task 10 work was performed. Effective configuration loading in a fresh session and live IDE selection/discovery were not reverified. These are verification limits, not missing configuration artifacts or blockers to this file submission.

## File checks

All four source/copy pairs passed `cmp` and matching `sha256sum` checks:

| Submitted copy | Bytes | SHA-256 (also matches its original) |
| --- | --- | --- |
| `user/config.toml` | 237 | `5b1f11ef12f450a7b595fd4d834f4758fea9e448433e7d1a609a7968dc30647e` |
| `profiles/lab08-study.config.toml` | 147 | `f45186339040f226516eef9b39c28653767900b91803a33af059a5789616a08f` |
| `prompts/lab08-check.md` | 1,014 | `a386c48185efb7d80ff3b17bb7c49d30b1c478b9ced59797e1b8ce45f0f1dc1e` |
| `project/config.toml` | 184 | `07b5c7537a8e687369b1f1fd66dfe8cb7a9fb060c68dec1d924ce613ea33ba4e` |

The new files were reviewed directly because the workspace is untracked. Local links, demonstration formatting, preservation hashes for the 35 pre-existing files captured before writing, `git status --short -- .`, and `git diff --check -- .` were checked. The TOML copies were reviewed as text and compared with their originals; no configuration reload was used as validation. No blocking issue remains for Tasks 8 and 9 documentation and configuration submission.
