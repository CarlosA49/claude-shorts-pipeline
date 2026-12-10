# Design: reusable agent-team workflow for vertical shorts

Date: 2026-12-04. Approved scope: five sub-projects (1 Foundation, 2 Reference research, 3 Track A prototype, 4 Track B prototype, 5 Improvement loop). The user authorized autonomous execution between routine stages. This spec covers sub-project 1 in detail and fixes the interfaces the others rely on.

## Goals
- One documented entry point (`produce.py`) with presets, explicit stage contracts, checkpoints, caching, resumable runs and logs.
- A team of focused agents with verified model and effort routing, plus one orchestration skill (`produce-short`).
- One evidence store shared by reverse-video, claude-video and rea-video.
- An independent final critic (Opus 5.5 xhigh) with domain profiles, and bounded revision loops.
- A Harness²-inspired workflow-improvement loop with baselines, a held-out task gate, versioning and rollback.
- Preserve existing videos, pinned dependencies and installed skills. The golf short is the regression baseline.

## Non-goals
- No change to the pinned Remotion and three.js versions.
- No training or model-weight changes. "Improvement" means harness changes only.
- No Roblox approximation by default. Track B production waits for Studio.

## Architecture
```
produce.py ──> pipeline/core.py (Production: preset + manifest -> stages)
                 ├─ kinds: cmd | chunks (resumable render) | agent (verify outputs, name the owner)
                 ├─ state: runs/<slug>/state.json; events.jsonl; logs/<stage>.log
                 └─ pipeline/checks.py: exists | json | media | qa_report | critic_pass | regression
presets/{cartoon3d,stickman,roblox}.json     stage list, owners, defaults, acceptance
productions/<slug>/production.json            preset + vars + stage overrides + appended stages
tools/evidence.py      evidence/store/<id>/ (fetch, measure, watch, rea, strips) + evidence/index.json (locked)
tools/compare_videos.py, review_kit.py, voice_metrics.py, agent_runs.py, workflow.py
.claude/agents/*.md    10 agents with model + effort frontmatter
.claude/skills/        produce-short (orchestration), elevenlabs-voice, critique-short
workflow/              rubric.json, lessons.md, experiments/, baselines/, registry.json, budget.json, ledger.jsonl, model_usage.jsonl
research/track-a|b/    inventory, SAMPLE, breakdowns/, STYLE_GUIDE, VOICE_PROFILE, style.json, PRODUCTION_METHODS
docs/                  method, templates, MODEL_ROUTING, DEPENDENCIES, INTEGRATIONS, ROBLOX_STUDIO_SETUP, critic/
```

## Stage contract
Each stage declares `inputs` (hashed), `outputs`, `accept` checks, `owner` and `recover`. A stage is skipped only if it was done, its input hash is unchanged and its outputs exist. A stage interrupted while "running" is re-run. Chunked renders keep finished chunks when their inputs are unchanged. Agent stages never fake work: if their outputs are missing, the run stops and names the responsible agent.

## Data flow
Reference evidence → style and voice profiles (research/) → script and storyboard → voice (ElevenLabs MCP, budgeted, cached by text hash) → picture → sound → bundle → chunked render → mux → QA → technical validator → independent critic → targeted revisions (≤3 cycles; stop after 2 cycles without improvement) → final approval.

## Error handling
- Failure: the state records the error and log path, and the preset's `recover` hint is printed.
- Owner fails twice: escalation file, then the architect agent (Opus high).
- External blockers (Studio sign-in, credits) are reported while independent stages continue.

## Testing and validation
- Regression: golf through `produce.py --out out/golf-regress`. Acceptance: identical audio-mix hash, frame count 1938, PSNR ≥ 35 dB at 40 sampled frames, audio correlation ≥ 0.999, QA thresholds and the allowed planned pops.
- Resume: a self-test production is interrupted mid-render and resumed. It must keep finished chunks and produce the same output.
- Model routing: test agents plus transcript verification (docs/MODEL_ROUTING.md).
- Workflow tool: promotion refuses a worse metric or a held-out task equal to the experiment task; rollback restores the files.

## Decisions taken autonomously
- JSON presets (no new Python packages in the pinned venv).
- Analysis tools are cloned on D: at recorded commits rather than installed as plugins on C:.
- Rendering uses system Chrome with `--gl=angle` (lesson L1).
- rea-video runs in tools-only mode. Its production-method calls are hypotheses that the analyst verifies against frames.
