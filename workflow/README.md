# Workflow improvement (Harness²-inspired)

**This is not the Harness² software.** Harness² (google-research/harness2 @ 6868817, Apache-2.0) cannot run natively here:
- It is POSIX-only. `harness2/core/schedule.py` imports `fcntl`, and on this Windows machine the offline demo fails with `ModuleNotFoundError: No module named 'fcntl'`. Docker Desktop's engine is stopped.
- Its executors are OpenCode and Codex (`harness2/substrate/{opencode,codex}.py`), and its improver and judge models are set up for Vertex AI. It has no Claude Code executor.
- An adapter would mean writing a new `Substrate` (the `materialise`/`execute`/`read_trajectory` protocol in `substrate/base.py`) that drives `claude -p`, inside Linux, plus model endpoints for its improver and judge. That is a separate project with a benchmark-shaped task format that doesn't match "make a video". It's recorded as possible future work.

What we use instead: Harness²'s *ideas*, applied to our own harness (agent files, skills, prompts, scripts, presets, orchestration):

| Harness² concept | Our implementation |
|---|---|
| Harness components (prompt, guardrails, memory, tool guidance, subagents, skills, scripts, plugins) | `.claude/agents/*.md`, `.claude/skills/*`, `presets/*.json`, `tools/*.py`, `pipeline/*`, `workflow/lessons.md` |
| Propose | `workflow-improver` writes `experiments/<id>/proposal.md`: **one** change, a hypothesis and a metric (`tools/workflow.py exp-new`) |
| Probe | Run the same task (same production and stage) on branch `exp/<id>`; collect the same metrics as the baseline |
| Compose | Compare the behavior against the baseline and decide adopt or reject (`exp-result`, which refuses to adopt a worse metric) |
| Harnessing-level recursion (persistent improvement harness) | `workflow/lessons.md` (validated lessons only) plus `registry.json` (promoted changes, versioned as `wf-vN` git tags) |
| No ground truth | Metrics come from objective checks (QA, timing, loudness, regression) and the **independent** critic's findings, never the producer's self-scores |

## Rules
- Video revisions (fixing the current video) and workflow revisions (changing how we make videos) are logged separately: `productions/<slug>/review/` vs `workflow/experiments/`.
- One variable per experiment.
- Promotion needs (a) adopt on the experiment task and (b) no regression on a **held-out** task: a different production or stage, with its own baseline. `tools/workflow.py promote` enforces both.
- Every promotion is a commit plus a `wf-vN` tag; `tools/workflow.py rollback wf-vK` restores the files.
- Budgets (`budget.json`, `ledger.jsonl`): ElevenLabs characters are recorded per request. Monetary costs aren't invented; there's no billing data.
- Model usage: `tools/agent_runs.py` appends each finished agent's actual model, effort and tokens to `model_usage.jsonl`.
- Escalation: a problem that's still unresolved after the owner's two attempts goes to `escalations/<date>-<topic>.md`, then to the `architect` agent (Opus high). `max` effort is only used if that is documented as insufficient.
