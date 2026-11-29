# Task 10 Bonus — My workflow with LLM tools

*First-person draft for my review, based on the workflow I supplied for [the bonus assignment](../../Task_10_Bonus/Bonus_Task_10.md).*

I use a separate ChatGPT conversation to clarify assignments, plan my next steps, prepare English prompts for the coding agent, and review its responses and screenshots. I transfer the prompts to Codex in VS Code connected to WSL Ubuntu, then bring its responses or artifacts back to ChatGPT for review. Codex explains its work in Slovak and writes submission materials in English.

I personally perform manual configuration edits, capture screenshots, and make decisions when needed. Validation depends on the task: it may involve reviewing files and requirements, running relevant tests, checking screenshots, or observing actual tool results. I do not use every validation technique for every assignment. Findings can lead to another implementation or correction cycle. I submit the reviewed deliverables to my GitHub fork.

```mermaid
flowchart TD
    A["Assignment and requirements"] --> B["Separate ChatGPT conversation<br/>Clarify, plan and prepare English prompts"]
    B --> C["Me: transfer prompts to Codex"]
    C --> D["Codex in VS Code<br/>Connected to WSL Ubuntu"]
    C --> M["Me: manual configuration edits<br/>and screenshots when needed"]
    M -->|Configuration edits| D
    M -->|Screenshots| R["Me: bring results back to ChatGPT"]
    D -->|Responses and artifacts| R
    R --> V["Task-dependent validation<br/>and ChatGPT review"]
    V --> Q{"My decision: corrections needed?"}
    Q -->|Yes: clarify or revise| B
    Q -->|No: ready to submit| G["Me: submit reviewed deliverables<br/>to my GitHub fork"]
```

*Figure 1. My workflow, including prompt and result handoffs, manual actions, task-dependent validation, and the correction loop. The manual branch is used when needed; validation options are alternatives selected for the task.*

During this lab, I explored custom prompts, a skill, a named profile, and a local MCP tool. These are lab experiments, distinct from my established workflow above. I explicitly tested native subagent delegation in Task 6; I do not describe it as a routine part of my earlier workflow.

Figure check: the Mermaid source was reviewed. No local Mermaid renderer was found on PATH or in the checked workspace/global Node package locations, so local rendering and visual inspection were not performed.
