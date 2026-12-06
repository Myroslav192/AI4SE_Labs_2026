# Week 09: Large Repository Submission

All five tasks are complete. All 16 experimental answers and measurements are preserved. Evaluation consists of student-approved scores and justifications following an AI-assisted review; these are not independently generated human ratings.

## Required outputs and evidence

| Task | Required output | Evidence |
| --- | --- | --- |
| [Task 1](Assignments/Task_1/Task_1.md) | [Answers, tokens and response times](solution/results.json), setup_id=task_1, Q1–Q4 | [Measurement records](solution/measurements/task_1/) and [verification](solution/measurements/task_1/verification.json) |
| [Task 2](Assignments/Task_2/Task_2.md) | [Rude follow-up answers and measurements](solution/results.json), setup_id=task_2, Q1–Q4 | [Measurement records](solution/measurements/task_2/), [verification](solution/measurements/task_2/verification.json), [shared baseline thread state](solution/state/baseline.json) |
| [Task 3](Assignments/Task_3/Task_3.md) | [Answers and measurements](solution/results.json), setup_id=task_3; [552 recursive AGENTS.md files](data/dragon-rider/AGENTS.md) | [Generation evidence](solution/generation/), [generation verification](solution/generation/verification.json), [answering records](solution/measurements/task_3/), [answering verification](solution/measurements/task_3/verification.json) |
| [Task 4](Assignments/Task_4/Task_4.md) | [Answers and measurements](solution/results.json), setup_id=task_4; the same [hierarchical instructions](data/dragon-rider/AGENTS.md) | [Measurement records](solution/measurements/task_4/), [executed-search evidence](solution/measurements/task_4/search-evidence-manifest.json), [verification](solution/measurements/task_4/verification.json) |
| [Task 5](Assignments/Task_5/Task_5.md) | [16 approved ratings and individual explanations](solution/ratings.json); [brief comparison report](solution/comparison-report.txt) | [Completed review with original questions, 16 unchanged answers and four reference screenshots](solution/review/task5_review.md), [machine-readable comparison](solution/comparison-summary.json), [reference screenshots](data/answers/) |

## Comparison

| Setup | Mean quality /10 | Total tokens | Mean tokens/question | Total latency (s) | Mean latency (s/question) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Task 1 | 9.50 | 1,042,425 | 260,606.25 | 191.763 | 47.941 |
| Task 2 | 8.75 | 951,922 | 237,980.50 | 165.715 | 41.429 |
| Task 3 | 9.25 | 1,221,177 | 305,294.25 | 197.542 | 49.386 |
| Task 4 | 9.50 | 1,093,616 | 273,404.00 | 227.842 | 56.960 |

Tasks 1 and 4 tie for best approved quality. Task 2 is fastest and uses the fewest answering tokens. Task 1 provides the best observed quality/time/token trade-off under the rule stated in the comparison report. Results are descriptive, with one run per setup; they establish no direct causal effect.

Cached input is included in input, and reasoning output is included in output. Generation is separate: 5,876,451 total tokens and 761.032707654 seconds, incurred once for the 552 guides reused by Tasks 3 and 4. No token subset, generation charge or calibration usage is added to answering totals. Provider-only inference time is unavailable; every question has the approved external response-latency proxy and a separately reported backend turn duration.

## Reproducible offline audit

Run from the extracted submission root with Node.js 22 or later:

~~~sh
node solution/audit-submission.mjs
node solution/tests/usage.test.mjs
~~~

The audit makes no model calls and does not change results. It checks all 16 measurements and ratings, original supplied-file hashes, all 552 guides, review text preservation, current summaries and submission navigation. [Final verification](solution/verification-report.json), [completion summary](solution/completion-summary.json) and [file manifest](solution/submission-manifest.json) provide the current status. [Finalization baseline](solution/finalization/before-finalization.json) records preservation evidence. All original 955 repository files are unchanged; only the 552 documented guide files were added to that repository.

Original experimental citation paths remain verbatim in the review. Their base is the DragonRider repository; the [local citation index](solution/review/citation-index.html) provides working relative links without rewriting the answers. The audit checks target existence and referenced line ranges, not semantic correctness of every citation. Original upstream documentation links and external websites are preserved, not repaired or fetched.

Preparation and intermediate phase reports are historical snapshots, including their initial-failure evidence and earlier not-started statements. [Archived prior derived summaries](solution/finalization/prior-derived-summaries.json) retain the replaced preparation-only summary. Use the current audit above: historical capture/generation/finish/verify scripts assert earlier lifecycle stages and some write evidence. They are included for provenance and must not be rerun to reproduce completed experiments. Absolute host paths inside telemetry are historical provenance, not portable navigation dependencies; the final audit uses packaged relative evidence.


