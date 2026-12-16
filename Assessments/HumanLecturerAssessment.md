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

# Week 05 Designing
- Awarded: 5b out of 5b
- Commentary: Breakdown below

## Task 1
- Awarded: 1.5b
- Commentary: nicely detailed exploration, the concrete implementation aspect, e.g. potentially concrete modules, Google authentication are a nice touch; nice that the requirements are first processed in a structured way; I appreciate the explicity of human-made decision on final architecture

## Task 2
- Awarded: 1.5b
- Commentary: nicely detailed and concrete revisions of the ADR; safeguards and policies are a nice addition; the final decision section should also feature explicit concrete reasoning about the choice (some information can be found in the comparison table); I appreciate that first versions have status 'Proposad' - personally, I would use this status even in the final one - until team/owner/customer is consulted

## Task 3
- Awarded: 2b
- Commentary: I like the skill creation record, particularly the explicit reusable lessons learned table is very nice; good that the skill at least helped frame the workflow; same amount interactions required from the user may or may not be good - some tasks are oriented towards human-in-the-loop (e.g. discussion), others more towards autonomy; however the fact that it did not enable you to use simple prompts is concerning - this is exactly what a skill should do, enable to say less and achieve more - may be that the skill was not as good for your particular environment, or that your specific task/environment configuration did not provide space for skill-based improvement; one structural idea about your skill I have is trying numbered lists instead of bulled point - it may or may not make a difference for you; or generally try refining the skill; the one remark I'd like to highlight is that I hope you do not completely shun the idea of custom skills (or customization of your harness in general) because of this experience; the habit of storing completed (complex) tasks/sessions as skills and reusing them can help you create your own personal toolbox you can rely on

# Week 06 Implementation
- Awarded: 5.5b out of 5b
- Commentary: Breakdown below

## Task 1
- Awarded: 0.5b
- Commentary: CLI commands are the most reasonable option here, so nice; cool that you inspected the repository at this high level

## Task 2
- Awarded: 0.75b
- Commentary: AST-aware chunking with size-based fallback is a great option here; I would object about no overlap decision - decision can mitigate context-based information loss for border lines (you partially remedy this by including headers); for the records with min/mean/median/max in table I would point out my favorite visualisation for this kind of data - violin plots; also great that you include also non-code files; there is a tradeoff when using whitelist of extensions - you might lose important files in a different repository, however, this also partially works as a safeguard - you know exactly what files you are processing and can set safety measurements accordingly

## Task 3
- Awarded: 1.75b
- Commentary: great that you employ an embedder model; note that in general you do not want an embedder specialized for your instance of the problem ("not specialized for this repository's code"), rather for your problem in general (source code); npz is nice for vector storage, but a vector database would have been more interesting; nice that you include validation and statistics of your decisions

## Task 4
- Awarded: 0.5b
- Commentary: cosine for vector similarity is the default, but usually also the best, so nice; great about the artifact validation; also the performed evaluation

## Task 5
- Awarded: 1b
- Commentary: great that your setup worked for all cases; cool that your approach features a validation loop

## Bonus 1
- Awarded: 1b
- Commentary: you are absolutely right about deterministic dependency identification being more accurate for this case, while RAG can be applied when this fails or as an addition e.g. to enforce repository-level consistency; also about the dynamic retrieved context size; overall, the pipeline is nicely detailed even about small steps

# Week 08 Dissecting
- Awarded: 6b out of 5b
- Commentary: your reports are structured beyond common human readability - but very good for machine reading; task 10 - you could also prepare your prompts in Codex directly, and even spawn subagent to perform task with that prompt, but I'm assuming that this is motivated by saving the tokens you have for Codex

## Task 1 - System prompt
- Awarded: 0.5b

## Task 2 - Slash command
- Awarded: 0.5b

## Task 3 - AGENTS.md
- Awarded: 0.5b

## Task 4 - Profile / mode
- Awarded: 0.5b

## Task 5 - Skill
- Awarded: 0.5b

## Task 6 - Subagents
- Awarded: 0.5b

## Task 7 - MCP tools
- Awarded: 0.5b

## Task 8 - Rules
- Awarded: 0.5b

## Task 9 - Stored configuration
- Awarded: 1b

## Task 10 - Bonus: typical LLM workflow
- Awarded: 1b
