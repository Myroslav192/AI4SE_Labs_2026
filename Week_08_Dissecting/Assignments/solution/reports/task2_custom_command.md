# Task 2 — Custom command and execution evidence

Updated on 29 November 2026. **Status: live prompt saved, screenshot available, submission copy byte-verified, and successful invocation reported by the user.** IDE menu discovery and the live UI execution were not personally observed by the assistant.

The submission artifact is [lab08-check.md](../config/prompts/lab08-check.md). The user reports manually creating and saving the live prompt at `/home/myroslav/.codex/prompts/lab08-check.md`. Read-only inspection confirmed that the live file exists and is byte-identical to the submission copy (`cmp`; both 1,014 bytes). Both SHA-256 values are `a386c48185efb7d80ff3b17bb7c49d30b1c478b9ced59797e1b8ce45f0f1dc1e`. Neither file was changed.

Evidence: [editing the live command](../evidence/task2-command-edit.png). The screenshot shows the live prompt breadcrumb, filename, metadata, `$FILE`, and read-only summarization instructions. It was copied unchanged from `/mnt/c/Users/Myroslav/AppData/Local/Temp/codex-clipboard-bef7fe72-3d61-4074-a86f-2890d228a4a0.png`. A byte comparison with `cmp` passed; both SHA-256 values are `9a873b93873125e7f399abe240bb38fb532a533d5a35631df15ce406e74981fd`.

## User-reported execution result

The user reports invoking exactly:

```text
/prompts:lab08-check FILE="/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/Task_2/Task_2.md"
```

According to the user, the returned Slovak response correctly summarized the assignment's goal, required evidence, and uncertainties, and explained that `/init` was illustrative. This is a user-reported result, not a fabricated verbatim transcript or proof that the assistant observed the IDE menu, argument expansion, or live execution. No discovery or execution screenshot is supplied or claimed.

The prompt asks for read-only access to one supplied assignment and a concise Slovak chat response. Its wording is an instruction, not an independently enforced permission boundary. The existing Week 08 `developer_instructions` setting was verified and preserved. Keep that setting and the live command until lab completion.

The editing screenshot and reported run address the requested command evidence. Independent IDE discovery/expansion verification remains unperformed; a fresh-session AGENTS.md loading check is separate from this reported command run.
