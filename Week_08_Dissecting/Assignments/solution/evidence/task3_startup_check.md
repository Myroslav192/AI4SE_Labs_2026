# Task 3 — Actual fresh-chat startup check

Checked on 29 November 2026 in the user's Codex VS Code / WSL workflow. This is an observation record written during the check, not a verbatim transcript or a screenshot.

## Before any file read or tool call

The assistant explicitly stated that the workspace AGENTS.md contents and their source/loading information were not present in its visible startup context. It could see separate conversation instructions about Slovak explanations and English submissions, but could not attribute them to AGENTS.md. Automatic loading was therefore not confirmed.

The supplied environment context identified the initial working directory as `/home/myroslav/projects/SEwAI/Labs/Week_08`. The user requested work in `/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments`. These are different directories; the request alone does not establish that the extension initialized the session in Assignments.

## Content read on demand

After the startup statement, shell inspection read `/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/AGENTS.md` together with the original Task 3 assignment and existing report. This is tool-mediated reading during the conversation, not evidence of startup injection.

Two instructions actually read from that file were:

- Explain to the user in Slovak and write submission prose in English.
- Preserve genuine evidence and distinguish observed checks, user-reported results, and pending manual checks; never fabricate evidence.

The file applies only to Assignments and descendants. No defect requiring an edit was found. It was retained unchanged; SHA-256: `4b0ba0fa3795a631390db47f3b25182d0db4f9efff5b7cafb60314e2c40b716c`.

Existence checks found no AGENTS.md or AGENTS.override.md in the default Codex home, Labs Git root, or Week_08 directory, and no Assignments/AGENTS.override.md. The shell's CODEX_HOME was unset. These checks describe files on disk, not a startup-source audit.

## Result and interpretation

**The requested check was performed; automatic loading of Assignments/AGENTS.md was not demonstrated in this chat.** Its contents became available through the explicit read. The separately supplied language instruction cannot prove that the file loaded.

The [official discovery documentation](https://learn.chatgpt.com/docs/agent-configuration/agents-md) describes a startup walk from the project root to the working directory. A startup in Week_08 would not include its Assignments descendant through that walk. This is a plausible explanation for the visible result, not a verified diagnosis of the IDE's internal initialization.

Optional future verification: open Assignments itself as the WSL workspace and start a fresh Codex chat. Before tools, ask whether this exact AGENTS.md path and its contents are explicitly visible in startup context. Record an unobservable source as unconfirmed. No further assistant session was launched during this check.

Final preservation checks matched the initial hashes for AGENTS.md, the Task 1–2 reports/screenshots, the submission prompt, the base config, and the live prompt. Both existing screenshots also matched their available original clipboard files with `cmp`. The live prompt matched its submission copy. Relative links in the updated Task 3 report resolved, and `git diff --check -- .` passed; the workspace is untracked in the parent repository, so the changed/new files were also reviewed directly.

## Later, separate user-performed CLI check

The user later reported launching the bundled CLI `0.171.0-alpha.13.2` with `--profile lab08-study`. Its `/status` reported the Assignments directory and `Agents.md: AGENTS.md`. The assistant visually inspected the genuine [cropped status image](task4-profile-status.png), which corroborates those fields. The command itself is user-reported, not visible in that image. See the [Task 4 report](../reports/task4_profile.md) for the exact command and image checksums. This adds CLI-reported AGENTS.md evidence for a separate session; the earlier IDE startup observation above remains unchanged and unconfirmed.
