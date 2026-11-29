# Task 5 — Reusable evidence-review skill

Created on 29 November 2026 after reading [Task 5](../../Task_5/Task_5.md), the [current official skill guidance](https://learn.chatgpt.com/docs/build-skills), and the available skill-creator instructions.

Location: [.agents/skills/check-lab-evidence/SKILL.md](../../.agents/skills/check-lab-evidence/SKILL.md). Codex documents repository skill discovery in `.agents/skills` from the working directory up to the Git root, so this location scopes the skill to Assignments and its descendants rather than all lab weeks. This is documented placement, not an observed discovery result.

The instruction-only skill compares a caller-supplied assignment with specified evidence paths. It reports supported, missing, and unverified requirements, separates existence from substantive evidence and user reports from inspected observations, and states inspection limitations. It keeps the review read-only, does not perform the assignment or execute evidence commands, and avoids invented results and disclosure of sensitive values. The body contains no machine paths or Week 08 answers.

Only SKILL.md was created in the skill folder. Its front matter contains `name` and `description`; no optional scripts, assets, metadata, supporting directories, or invocation-policy overrides were added. Normal automatic matching remains enabled by default.

Validation: the attempted command `python3 /home/myroslav/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/check-lab-evidence` exited 127 with `python3: command not found`. The bundled validator therefore did not run. Node-based checks passed for the restricted YAML syntax used here (a plain scalar name and JSON-compatible quoted description), required nonempty scalar fields, the matching folder name, lowercase hyphenated naming (18 characters), description limits, absence of unfinished placeholders and machine/lab-specific content, and the single-file structure. This was not a full YAML-parser validation. Manual content review checked the caller-supplied inputs, read-only scope, evidence classifications, uncertainties, and sensitive-value handling.

## Completed explicit invocation

The user supplied an explicit `$check-lab-evidence` invocation in the Assignments workspace. The assistant read the actual skill file and assignment, inspected the four requested materials including both screenshots, and returned a Slovak table of supported and unverified requirements. It separated screenshot observations from user-reported CLI actions, CLI verification from IDE selection, and current evidence from retention through Task 9. The review remained read-only. The [actual invocation and response](../evidence/task5_skill_test.md) are preserved in their original language; this is an observed successful explicit review, not merely a prepared prompt.

The user reports that the earlier IDE selector showed no matching skill while the open folder was `Week_08`, and that they subsequently opened `Assignments` and supplied this successful review. These UI actions were not independently observed. The sequence does not independently establish a causal explanation for the earlier selector result. IDE selector discovery, automatic activation without an explicit request, and fresh-session loading remain unverified. No fresh assistant session was launched for this skill test.

Earlier prepared example prompt (not the actual invocation; retained for reference):

```text
$check-lab-evidence
Compare the assignment Task_4/Task_4.md with these supplied materials:
- solution/config/profiles/lab08-study.config.toml
- solution/evidence/task4-profile-edit.png
- solution/evidence/task4-profile-status.png
- solution/reports/task4_profile.md

Review only these materials without executing commands, editing files, or performing the assignment. Reply in Slovak with a concise table of requirements, supported/missing/unverified status, supporting paths and observations, and necessary follow-up. Treat user-reported CLI actions separately from screenshot observations. Distinguish CLI profile verification from IDE profile selection, and current evidence from future retention through Task 9. State any unavailable image-inspection capability or other uncertainty; do not expose sensitive values.
```

Historical preparation checks: relative-link checks and `git diff --check -- .` passed. Since the workspace was untracked in the parent repository, the new skill and reports were reviewed directly. Preservation hashes confirmed the base config, live profile, live custom command, original assignments, AGENTS.md, and earlier evidence were unchanged. The earlier Task 3 observation text was preserved exactly, with the later CLI evidence appended separately. Both copied screenshots passed byte comparisons with their originals. At that preparation stage Tasks 6–10 had not begun; no subagents, MCP servers, commits, or pushes had been used. These historical checks are not claimed as freshly repeated by the skill test.
