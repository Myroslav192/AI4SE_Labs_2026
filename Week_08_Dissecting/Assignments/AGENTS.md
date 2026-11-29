# Week 08 lab guidance

Scope: this `Week_08/Assignments` directory and its descendants only. The Git root is `/home/myroslav/projects/SEwAI/Labs`; these conventions do not govern other weeks.

- This lab examines coding-assistant configuration and capabilities. `readme.md` introduces the lab; `Task_1/` through `Task_9/` and `Task_10_Bonus/` contain original assignment Markdown. Read the relevant assignment before working and preserve original assignment files.
- Explain work to the user in Slovak. Write submission reports and other submission prose in English.
- Keep deliverables under `solution/`: reports in `solution/reports/`, genuine screenshots and captured transcripts in `solution/evidence/`, and submission configuration/prompt copies in `solution/config/`. The reusable prompt copy is `solution/config/prompts/lab08-check.md`.
- Preserve genuine screenshots and transcripts unchanged. Never fabricate evidence or reconstruct a verbatim transcript from a summary. If credentials appear, preserve the original outside submission materials and make a clearly labelled redacted submission copy; do not include credentials or unredacted secret-bearing configuration in deliverables.
- Distinguish directly observed checks, user-reported results, and pending manual checks. File creation does not prove fresh-session loading, IDE discovery, or execution.
- Keep the existing Week 08 `developer_instructions` setting and live `/home/myroslav/.codex/prompts/lab08-check.md` through lab completion. Do not change global configuration or the live prompt without explicit authorization.
- No build or test manifest is present in this workspace. Review content and relative links; use `git status --short -- .` and `git diff --check -- .`. Git diff omits untracked files, so review those explicitly. For the existing prompt, `cmp -- /home/myroslav/.codex/prompts/lab08-check.md solution/config/prompts/lab08-check.md` checks byte equality from this directory. Compare copied evidence with its available original using `cmp` and `sha256sum`.

## Task 8 — Demonstration documents

For every new Markdown document created under `solution/demos/`:
- Start with a level-one heading.
- Make `Document type: demonstration` the first paragraph after that heading.

This formatting rule applies only to `solution/demos/`.
