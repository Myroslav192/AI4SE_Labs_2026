# Assessment by laguna-s-2.1

## Week 04 Requirements — Task 1
- Awarded: 5b out of 5b
- Commentary: The student implemented a production-grade LangGraph agentic network (`refinement/pipeline.py`) that converts a directory of PINES corpus texts into one structured requirements specification. The network has four LLM-invoking nodes (extraction, refinement, source/global review, semantic traceability audit) and three deterministic nodes (loading, structural validation, export), with a real conditional feedback edge from `validate_structure` back to `refine_requirements` bounded by a revision budget. Three distinct permitted OpenAI models (gpt-4o-mini, gpt-5-mini, gpt-5-nano) are enforced at config time and verified against the served-model trace. The generated `requirements.md` (25 REQ + 5 BL entries, 308/308 candidates disposed, review PASSED) addresses every output spec via dedicated agents, prompts, schemas, and deterministic validators. All 14 ANS/OS requirements were met (5 ANS + 9 OS).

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

### Evidence for each met requirement

**ANS1** - `refinement/pipeline.py:80-98` — `Network.build()` registers four distinct LangGraph nodes that each call `self.client.invoke(...)` (an LLM): `extract_requirements` (line 152, `invoke("extract", extractor_model, ...)`), `refine_requirements` (line 199, `invoke("refine", editor_model, ...)`), `review_requirements` (lines 323 & 353, `invoke("review_source", ...)` and `invoke("review_global", ...)`), and `audit_traceability` (lines 410 & 469, `invoke("review_traceability", ...)` and `invoke("repair_interpretations", ...)`). The trace in `artifacts/corpus_run/run_trace.jsonl` records completed API calls for roles `extract`, `refine`, `review_source`, `review_global`, `review_traceability`.

**ANS2** - `refinement/pipeline.py:100-117, 500-544, 549-551` — Three deterministic nodes perform no API/LLM calls: `load_documents` recursively loads files and hashes them via `load_corpus`; `validate_structure` (line 533) calls `validate_specification` from `refinement/validation.py:8` which is pure Python; `export_document` (line 550) calls `export_results` from `refinement/render.py` which deterministically assigns IDs and writes Markdown/JSON.

**ANS3** - `refinement/pipeline.py:95-97, 546-547` — The graph defines `graph.add_conditional_edges("validate_structure", self.route, {"revise": "refine_requirements", "export": "export_document"})`; `route` (line 546) returns `"revise"` when `not state["review_passed"] and state["revision"] < self.config.max_revisions`, feeding reviewer/deterministic findings (via `state["issues"]`) back into the editor. This is a real conditional loop, not a prompt-level mention; tests in `tests/test_network.py:103-115` verify the revision loop and iteration-limit export behaviour.

**ANS4** - `refinement/pipeline.py:17, 21-26, 36-41` — `ALLOWED_MODELS` is the assignment's permitted list; `Config` defaults to three distinct models (`extractor_model="gpt-4o-mini"`, `editor_model="gpt-5-mini"`, `reviewer_model="gpt-5-nano"`), and `Config.validate()` raises `ValueError` unless `len(set(models)) == 3` and all are in `ALLOWED_MODELS`. The run's `artifacts/corpus_run/metrics.json` records `served_models`: `gpt-4o-mini-2024-07-18`, `gpt-5-mini-2025-08-07`, `gpt-5-nano-2025-08-07`; `tests/test_network.py:385-389` enforce this at config time.

**ANS5** - `refinement/pipeline.py:9` — imports `from langgraph.graph import END, START, StateGraph`; uses `StateGraph(State)` (line 81), `add_node`/`add_edge`/`add_conditional_edges` (lines 82-97), and `graph.compile()` (line 98); `run.py:83` invokes `compiled.invoke(...)` with a `recursion_limit`. `requirements.txt:1` pins `langgraph>=1.0,<2`; `requirements-lock.txt:22` records `langgraph==1.2.16`.

**OS1** - `artifacts/corpus_run/requirements.md` — one authoritative Markdown document with sections: Scope (1), Priority scale (2), Controlled vocabulary (3), Requirements (4), Blacklist (5), Open questions (6), Source register (7), Candidate disposition and evidence ledger (8), Review status and known limitations (9). `REPORT.md:277` states the JSON is "the same logical document for machine inspection."

**OS2** - `refinement/render.py:25-32` — `export_results` assigns deterministic IDs `f"REQ-{number:04d}"` (requirements, 1..25) and `f"BL-{number:04d}"` (blacklist, 1..5), never trusting model numbering. `verify.py:55-56` rejects any identifier not matching `(?:REQ|BL)-\d{4,}`; `pipeline.validation.py:27-31` checks each candidate occurs in exactly one disposition.

**OS3** - `refinement/prompts.py:REFINE` (lines 54-55) — the editor prompt instructs merging SEMANTIC duplicates while retaining the union of candidate IDs; `AUDIT_GLOBAL` (lines 148-149) explicitly searches for remaining semantic duplicates and defines what constitutes a duplicate ("TWO DISTINCT accepted requirement entries redundantly impose the SAME obligation"). `refinement/validation.py:32-36` checks for exact-duplicate requirement text; `pipeline.py:208` counts candidate occurrences to catch reuse.

**OS4** - `refinement/corpus.py:91-125` — `ground_candidate` validates each candidate's literal `evidence_quote` against the source chunk, recording `document_id`, `start_line`, `end_line`, and the actual source substring. `artifacts/corpus_run/requirements.md` Section 7 (Source register) lists every document with SHA-256; Section 8 (evidence ledger) maps each candidate to its source and lines; each requirement's "Sources" cites document IDs (e.g. REQ-0002 cites DOC-010, DOC-014, ...); `traceability-04.json` holds exhaustive semantic association audits with verdicts.

**OS5** - `refinement/schemas.py:64-70` — `Requirement` has typed `name` and `explanation` fields; `refinement/prompts.py:REFINE` (lines 50-52) requires "ONE paragraph of 35-100 words, normally 2-5 sentences"; `validation.py:37-38` raises an error if `explanation.split()` has fewer than 25 words. Every REQ entry in `requirements.md` has a short name heading and a multi-sentence paragraph.

**OS6** - `refinement/schemas.py:7,64-69` — `Priority = Literal["P1","P2","P3"]` and each `Requirement` carries `priority` and `priority_reason`; `refinement/render.py:48-53` renders Section 2 "Priority scale" with a P1/P2/P3 legend; `REFINE` (lines 66-68) assigns priorities with per-requirement rationale ("a 'shall' alone is not evidence of P1"). `validation.py:39-40` errors if `priority_reason` is missing.

**OS7** - `refinement/prompts.py:AUDIT_GLOBAL` (lines 148-154) checks the WHOLE draft for semantic duplicates, contradictions, inconsistent terminology, and lost conditions; `REFINE` (lines 50-53) requires a concise shared glossary and consistent terms; `ADJUDICATE_REVIEW` (lines 211-216) resolves findings against the whole corpus; `refinement/validation.py:48-50` rejects duplicate glossary terms. The run retained zero errors.

**OS8** - `refinement/corpus.py:38-64` — `load_corpus` recursively discovers `.txt/.md/.eml` files (including subdirectories/meeting_minutes, conversations); `chunk_documents` uses 8-line overlap so content is not dropped; `AUDIT_DOCUMENT` (`prompts.py:87-115`) compares the ENTIRE original document against the draft and recovers missed candidates (`pipeline.py:310-329`); `validation.py:27-29` errors on any candidate with no disposition; unsupported files cause an explicit error (`pipeline.py:102-103`) rather than silent omission.

**OS9** - `refinement/schemas.py:73-78` — `RejectedRequirement` schema has `name`, `statement`, `category` ("conflicting"/"nonsensical"/"out_of_scope"), `reason`, and `candidate_ids`; `AUDIT_REJECTIONS` (`prompts.py:257-272`) independently audits already-rejected proposals; `refinement/render.py:64-74` renders Section 5 "Blacklist: discarded requirements" with category, original proposal, and reason. `validation.py:42-43` errors if a rejection lacks a statement or reason. `requirements.md` contains 5 BL entries (BL-0001..BL-0005) each with category, proposal, and explanation.
