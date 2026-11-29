# Task 8 — Repository instruction demonstration

Completed on 29 November 2026 against [the original assignment](../../Task_8/Task_8.md). The existing rule and demonstration document were preserved.

The rule is in [AGENTS.md, “Task 8 — Demonstration documents”](../../AGENTS.md#task-8--demonstration-documents). It requires every new Markdown document under `solution/demos/` to start with a level-one heading and to use `Document type: demonstration` as the first paragraph after that heading. This is a repository instruction supplied to the assistant, not a shell execution-policy rule or an independently enforced permission boundary.

The [actual test request and assistant response](../evidence/task8_rule_conversation.md) were copied from directly visible messages in this conversation, with their wording and original languages preserved and their source identified. The request asked for a short English document about the already verified `count_words` tool and required compliance with repository instructions. It did not restate the required heading or first-paragraph wording.

Direct inspection confirms that [word_count_demo.md](../demos/word_count_demo.md) starts with `# Word Count MCP Tool Demonstration`, followed by the required first paragraph. The demonstration therefore followed the instruction stored in AGENTS.md in this test. It describes earlier verified tool behavior; no MCP call was repeated to produce the demonstration or this report.

One successful test supports compliance in this observed interaction. It does not guarantee future compliance or prove loading in a fresh assistant session. No new session was started. The original rule, demonstration, and earlier evidence remain unchanged.
