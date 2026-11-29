# Task 4 — Named profile and CLI verification

Prepared and updated on 29 November 2026 after reading [the original assignment](../../Task_4/Task_4.md). **Status: live profile present, editing screenshot available, and user-performed CLI selection corroborated by a status screenshot. IDE named-profile selection remains unverified.**

## Observed setup and supported mechanism

The WSL extension registry and installed package identify `openai.chatgpt 26.1120.50957`. Its bundled executable resolves through `command -v codex` to `/home/myroslav/.vscode-server/extensions/openai.chatgpt-26.1120.50957/bin/linux-x86_64/codex`; `codex --version` reports `codex-cli 0.171.0-alpha.13.2`, matching its bundled package metadata. These are disk/CLI checks, not observation of the running IDE's extension host.

The shell has no CODEX_HOME override, so the documented default is `/home/myroslav/.codex`. Read-only inspection of selected base-config fields found `gpt-6.1-sol` and reasoning effort `high`. The local `models_cache.json` entry for that model includes `medium`; this supports the choice but is not a fresh account-access or inference test.

The [current advanced configuration documentation](https://learn.chatgpt.com/docs/config-file/config-advanced#profiles) specifies a separate `$CODEX_HOME/<name>.config.toml` with top-level keys and CLI selection via `--profile`. This backend's `codex --help` independently describes exactly that file overlay. Legacy `[profiles.lab08-study]` tables and the old base-config `profile` selector are unsupported in Codex 0.134.0 and later. Higher-priority project settings or explicit CLI overrides can supersede profile values.

The [submission copy](../config/profiles/lab08-study.config.toml) contains only:

```toml
model = "gpt-6.1-sol"
model_reasoning_effort = "medium"
```

The [configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference) supports both keys. The model stays the same; only reasoning effort differs from the inspected base settings. During initial preparation no live profile was present. Later read-only inspection confirmed the live file exists and has the same two model/reasoning values. It also contains additional `tui` settings, so it is not byte-identical to the minimal submission copy (147 versus 56 bytes). Neither file was changed by this update.

## User-performed CLI verification

The user reports launching exactly:

```bash
"/home/myroslav/.vscode-server/extensions/openai.chatgpt-26.1120.50957/bin/linux-x86_64/codex" --profile lab08-study
```

The user reports CLI version `0.171.0-alpha.13.2` and these `/status` values:

- Model: `GPT-6.1-Sol (reasoning medium, summaries auto)`
- Directory: `~/projects/SEwAI/Labs/Week_08/Assignments`
- Agents.md: `AGENTS.md`

The assistant inspected the genuine [profile-edit screenshot](../evidence/task4-profile-edit.png): it shows the live profile path and both model/reasoning properties. The genuine [cropped CLI status screenshot](../evidence/task4-profile-status.png) visibly corroborates the version, model/reasoning/summary values, working directory, and AGENTS.md entry. It does not show the launch command or profile name, so the explicit `--profile lab08-study` invocation remains attributed to the user. This documents CLI verification, not IDE profile selection or proof that every AGENTS.md instruction was followed.

Both screenshots were copied unchanged and passed `cmp` against their supplied originals:

| Evidence | Original source | SHA-256 |
| --- | --- | --- |
| Profile edit | `/mnt/c/Users/Myroslav/AppData/Local/Temp/codex-clipboard-f806fadb-39b7-4e2f-a274-30a71dcd1b75.png` | `f95f5ce26d73298cc2121f31d0513737d4b703b2fb2e3bb4f63806bbf5c554a8` |
| Cropped status | `/mnt/c/Users/Myroslav/Desktop/8/task4-profile-status.png` | `4a53258229f6305bb49f17ce120e8bd17e0b0950f8f2ca617457d01876e8eb34` |

Only the supplied cropped status image was used; no uncropped account-details screenshot was substituted.

## IDE limitation and assignment alternative

Configuration profiles save general settings. Permission presets govern tool access and approvals (`default_permissions` / `[permissions.<name>]`); they are a separate mechanism. Model/reasoning controls change individual values and do not demonstrate selection of a saved named profile.

The [official IDE settings page](https://learn.chatgpt.com/docs/ide/settings) documents Codex Settings and Open config.toml, but does not establish an IDE named-profile dropdown. Installed extension commands/settings inspected here expose no such selector. The live UI was not inspected, so absence across every IDE surface is not proven. For this setup, named-profile selection is established only for the CLI. Editing a file in VS Code does not activate it in the extension.

Assignment alternative: I use Codex in VS Code through WSL. A supported IDE selector for named configuration profiles was not established. Available alternatives are a CLI configuration profile and individual model/reasoning controls. The CLI alternative has now been exercised by the user, and the editing screenshot is supplied.

## Retention and remaining limitation

Retain the existing live `lab08-study.config.toml` through Task 9; recreating it is unnecessary. Keep the base config, language instruction, authentication, permissions, and live custom command unchanged. The supplied screenshots support editing the profile and the CLI status. They do not establish IDE profile selection or future retention through Task 9.

During preparation, the assistant ran only help/version inspection and file/content checks, not another assistant session. The CLI help/version commands exited successfully while warning that PATH aliases could not be created on the read-only filesystem. The subsequent runtime check was performed by the user as recorded above. The base config, AGENTS.md, earlier evidence, live profile, and custom command were preserved. This update covers Tasks 3–5 only.

Initial preparation checks passed: exact two-key submission profile content, relative links, `bash -n` on the manual command block without executing it, and `git diff --check -- .`. The live profile was absent at that earlier check and is present at the later check above. Submission profile SHA-256: `0999de1aea183f316f35776547cf77ad0d39586192d8bcc56baf898470079447`.
