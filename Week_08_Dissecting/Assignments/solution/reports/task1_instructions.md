# Task 1 — Instruction customization

The assistant used is Codex in Visual Studio Code through WSL. For [Task 1](../../Task_1/Task_1.md), the user reports opening `/home/myroslav/.codex/config.toml` through Codex Settings and adding this top-level setting:

```toml
developer_instructions = "For Week 08 lab work, explain in Slovak and write submission materials in English."
```

Its purpose is persistent guidance for Week 08 work: explain to the user in Slovak and write submission materials in English. Storing this instruction in the assistant's configuration implements the assignment's practical instruction-customization intent by setting the desired language behavior beyond an individual request.

Inspection on 29 November 2026 confirmed that the [instruction-edit screenshot](../evidence/task1-instruction.png) shows the configuration path and highlights this exact setting. The [retained Task 9 user configuration](../config/task9/user/config.toml) contains the same setting and matches the current live file byte-for-byte. The configuration edit itself is user-reported; these checks inspected the screenshot and saved configuration, not the user's live IDE interaction. No fresh-session loading test was performed for this report.

This mechanism adds developer-level instructions. The built-in system prompt was not replaced. The setting and original screenshot remain unchanged.
