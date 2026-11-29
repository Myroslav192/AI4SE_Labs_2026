# Task 5 — Actual skill test excerpts

Recorded on 29 November 2026 from the available conversation. The excerpts below preserve their original language. This is a selected record, not a full session export. It does not reconstruct earlier UI interaction or hidden reasoning.

## Context and observed outcome — summary, not verbatim

The user reports that the earlier IDE selector showed no matching skill while the open folder was `Week_08`, and that they subsequently opened `Assignments` and supplied this successful review. Those UI actions were not independently observed here. Their sequence does not independently establish why the earlier selector had no match.

In the visible test, the assistant read the actual `.agents/skills/check-lab-evidence/SKILL.md`, `Task_4/Task_4.md`, the supplied configuration and report, and inspected both supplied screenshots with `view_image`. The read-only review returned requirement statuses and distinguished visible CLI settings from the user-reported named-profile invocation, unverified IDE selection, and future retention. No test-time edits, installations, or additional assistant sessions appear in the available test record. This demonstrates an explicitly requested skill review; it does not independently prove selector discovery, automatic activation, or fresh-session loading.

## User — actual invocation, verbatim

````text
[$check-lab-evidence](/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/.agents/skills/check-lab-evidence/SKILL.md)&#x20;

$check-lab-evidence



Read and use the actual skill instructions. Compare Task_4/Task_4.md with:

- solution/config/profiles/lab08-study.config.toml
- solution/evidence/task4-profile-edit.png
- solution/evidence/task4-profile-status.png
- solution/reports/task4_profile.md

Review these materials only. You may use read-only file-inspection tools or commands and image inspection. Do not edit files, install anything, launch another assistant session, or perform the assignment's configuration steps.



Reply in Slovak with:

- the skill path used;
- a concise table of requirements, supporting evidence, supported/missing/unverified status, and observations;
- necessary follow-up, if any.

Distinguish observed screenshot contents from user-reported actions, CLI profile verification from IDE profile selection, and current evidence from future retention through Task 9.



State unavailable inspection capabilities and other uncertainties. Do not invent evidence or expose sensitive values.
````

The user also supplied the skill body in a separate `<skill>` message. That message is not duplicated here; the visible file-read result confirmed the actual skill instructions. The invocation above is the actual available request, rather than the earlier prepared example prompt in the Task 5 report.

## Assistant — visible pre-review message, verbatim

```text
Použijem skill `check-lab-evidence`: prečítam jeho skutočný súbor, zadanie a štyri uvedené podklady. Kontrola bude iba na čítanie; pri screenshotoch oddelím viditeľný obsah od tvrdení v reporte.
```

## Assistant — actual review response, verbatim

````markdown
Použitý skill: [check-lab-evidence/SKILL.md](/home/myroslav/projects/SEwAI/Labs/Week_08/Assignments/.agents/skills/check-lab-evidence/SKILL.md). Prečítal som jeho skutočný súbor, zadanie a všetky štyri určené podklady. Kontrola bola iba na čítanie.

Cesty v tabuľke sú relatívne k `solution/`.

| Požiadavka / kontrolovaný aspekt | Stav | Podporný dôkaz a pozorovanie | Potrebné doplnenie |
|---|---|---|---|
| Vytvorenie nového profilu alebo alternatívy | **supported** | `config/profiles/lab08-study.config.toml` obsahuje model a úroveň uvažovania. `evidence/task4-profile-edit.png` zobrazuje rovnomenný súbor pod `.codex` s rovnakými hodnotami. | Aktuálna existencia živého súboru nebola samostatne kontrolovaná. |
| Screenshot úpravy vlastností profilu | **supported** | `evidence/task4-profile-edit.png` ukazuje súbor otvorený v editore s označenými vlastnosťami modelu a uvažovania. | Statický záber nedokazuje uloženie ani načítanie konfigurácie. |
| CLI overenie — doplnkový dôkaz | **supported** pre zobrazené nastavenia; **unverified** pre výber pomenovaného profilu | `evidence/task4-profile-status.png` zobrazuje Codex, model GPT-6.1-Sol, reasoning `medium`, summaries `auto`, pracovný adresár a položku `AGENTS.md`. Príkaz spustenia ani názov profilu nevidno. Spustenie s `--profile lab08-study` je používateľom hlásená akcia zaznamenaná v reporte. | Ak treba doložiť explicitný výber profilu, doplniť autentický záznam spustenia spolu so stavom. |
| Výber profilu v IDE | **unverified** | Žiadny dodaný obrázok nezobrazuje výber pomenovaného profilu v IDE. Otvorený konfiguračný súbor taký výber nedokazuje. | Potrebné iba pri tvrdení, že profil bol vybraný v IDE. |
| Alternatívny krátky text pri nepodporovanej funkcii | **supported** pre obsah textu; **unverified** pre technické zdôvodnenie | `reports/task4_profile.md` obsahuje krátky odsek identifikujúci Codex vo VS Code/WSL, neistotu o IDE selektore a alternatívy. Tvrdenia o dokumentácii a inštalácii neboli v tomto rozsahu nezávisle overené. | Absenciu IDE funkcie nemožno z dodaných screenshotov potvrdiť. |
| Zachovanie profilu do konca zadania / cez Task 9 | **unverified** | Report uvádza pokyn profil zachovať. Súčasné podklady nedokazujú budúce zachovanie. | Profil zachovať a pri dokončení Task 9 skontrolovať jeho prítomnosť. |

Obrázky sa dali priamo prezrieť; pri kontrole nenastalo obmedzenie čítania ani zobrazovania. Živé CLI, IDE, externá dokumentácia a originály screenshotov boli mimo povoleného rozsahu. Reportované kontroly `cmp`, hashov a živého profilu preto nie sú nezávisle potvrdené touto kontrolou.

Hlavný požadovaný výstup — screenshot editácie profilu — je doložený. Nevyhnutné zostáva zachovanie profilu cez Task 9; ďalšie dôkazy sú potrebné len na potvrdenie konkrétneho CLI alebo IDE výberu. Žiadny z určených súborov nechýba.
````
