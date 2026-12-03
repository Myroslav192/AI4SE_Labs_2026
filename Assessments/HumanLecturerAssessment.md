# Assessment by human lecturer

# Week 03 Prompting
- Awarded: 5b out of 5b
- Commentary: Breakdown below

## Task 1
- Awarded: 1b
- Commentary: apart from structuring prompts, look up techniques like CoT, ToT, think tags, few-shot

## Task 2
- Awarded: 1b
- Commentary: visualisations and interpretation (including critical data analysis) nice; violin plot of inference times would have been also nice

## Task 3
- Awarded: 1b
- Commentary: F1 (and its variations) are excelent for classification/retrieval tasks

## Task 4
- Awarded: 2b
- Commentary: tests done properly (not much to do when the data is identical); tests of inference times might be more interesting in this case; consider whether parametrical tests are first before opting for non-parametrical tests in most scenarios

# Week 04 Requirements
- Awarded: 5b out of 5b
- Commentary: Breakdown below

## Task 1
- Awarded: 5b
- Commentary: great that you have tests; great structuring into several files, my personal recommendation is also a separate folder with a separate script for each node; very detailed and thorough report; the loop bounded/enabled by budget is definitely a very interesting idea; the partial JSON and other artifacts (I generally prefer steps of any pipeline to communicate via I/O files, so great) are perfect for detailed auditing - a great basis even for deployment in EU enviroments (AI Act would also need a very transparent LLM such as Mistral and of course some other auditing mechanism); more so when I check the output document - evidence ledger, open issues for review, vocabulary, preface about document's origin; substring checking of evidence_quote is a great defense again hallucinated output (or 'bullshit', as stated in 'ChatGPT is bullshit'); reviewing (adjudicating) findings is nice touch; parallel auditing by sources is nice; defense against prompt injection is a great touch; the semantic regression test suite is interesting - keeping test artifacts to prevent later bugs is great practice; this was a rather interesting specimen :)
- Breakdown:

| SPEC | IS_MET | POINTS | COMMENTARY |
|---|---|---|---|
| ANS1. At least 3 agentic (LLM-invoking) nodes | Yes | 0.4 | |
| ANS2. At least 1 deterministic (non-AI) node | Yes | 0.4 | |
| ANS3. At least 1 feedback loop | Yes | 0.4 | |
| ANS4. At least 3 different LLM models | Yes | 0.4 | |
| ANS5. Implemented in Python's LangGraph framework | Yes | 0.4 | |
| OS1. Single structured document | Yes | 0.33 | |
| OS2. Unique identification of each requirement | Yes | 0.33 | |
| OS3. No (semantically) duplicate requirements | Yes | 0.33 | |
| OS4. Tracing - for each requirement, from which input documents was it derived? | Yes | 0.33 | |
| OS5. Each requirement should have a short descriptive name and a paragraph-long explanation | Yes | 0.33 | |
| OS6. Each requirement should have assigned its priority; priority scale should be explained in the document | Yes | 0.33 | |
| OS7. Consistency across requirements - consistent language and vocabulary, no semantically contradictive/conflicting requirements | Yes | 0.33 | |
| OS8. Completeness - Make sure not to ignore requirements from the input documents | Yes | 0.33 | |
| OS9. Blacklist - if an identified requirement is discarded because it is confiting, or nonsensical, it should also be recorded in separate section with explanation why it was discarded | Yes | 0.33 | |
