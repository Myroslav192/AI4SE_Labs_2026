# Task 3 — Scoped repository instructions

Created [AGENTS.md](../../AGENTS.md) on 29 November 2026 for `Week_08/Assignments` and descendants. The actual Git root is `/home/myroslav/projects/SEwAI/Labs`; this workspace is its `Week_08/Assignments` subdirectory. No repository-root or global instructions were changed. One local file suffices because the submission folders share conventions.

The user's explicit prompt initiated creation; `/init` was not executed. The file covers the lab layout, Slovak explanations, English submissions, output locations, evidence integrity, credential exclusion, and honest verification status.

The earlier creation report records reading Task 3 and the [official discovery documentation](https://learn.chatgpt.com/docs/agent-configuration/agents-md), finding no pre-existing applicable instruction files, and reviewing the new file. Codex supports an ordinary request to create the file; a special creation command is not required. The existing local file was inspected again in this chat and required no correction.

The fresh-chat check on 29 November is recorded in [task3_startup_check.md](../evidence/task3_startup_check.md). Before any tools, the assistant reported that neither this AGENTS.md content nor its source/loading information was explicitly visible in startup context. Separate conversation instructions were visible, including the language rule, but were not attributed to this file. The file was subsequently read on demand. **Automatic startup loading was not demonstrated.**

The environment context named Week_08 as the initial working directory, while the requested workspace was Assignments. A startup in the parent would not include this descendant through the documented discovery walk; this is an explanation consistent with the observations, not proof of the IDE's internal state. No new assistant session was launched. The instruction file, Task 1–2 evidence, base config, and live custom command were preserved.

## Later CLI evidence

The user subsequently reports launching the bundled CLI `0.171.0-alpha.13.2` with `--profile lab08-study` from Assignments. Its `/status` listed `Agents.md: AGENTS.md`. The assistant inspected the genuine [cropped status screenshot](../evidence/task4-profile-status.png), which visibly confirms that directory and AGENTS.md entry; the [Task 4 report](task4_profile.md) records the user-reported command and screenshot provenance. This is CLI-reported instruction-file evidence for that separate user-run session. It does not establish IDE startup injection or prove adherence to every instruction, and it does not revise the earlier unconfirmed IDE observation.
