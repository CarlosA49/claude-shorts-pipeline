---
name: produce-short
description: Run the complete reviewed production of a vertical short with the agent team - research check, script, storyboard, voice (ElevenLabs MCP), picture, sound, render, technical QA, independent specialist critique, bounded revisions - for a chosen preset (cartoon3d = Track A stickman style and the house style, roblox3d = Track B). Use for "make a short", "produce a stickman/roblox video", "run the pipeline", "resume <slug>".
---

# produce-short (coordinator playbook)

You are the coordinator (main session: Opus 5.5, medium effort). You assign work, run stages, evaluate, route fixes, and stop at the stopping rules. Entry point for everything mechanical: `.venv\Scripts\python.exe -I produce.py <slug>`.

## 0. Start or resume
- New: `produce.py --new <slug> --preset <cartoon3d|roblox3d>` (Track A stickman shorts use `cartoon3d`), fill `vars` in `productions/<slug>/production.json`.
- Resume: `produce.py <slug> --status`, then `produce.py <slug>`; it skips cached stages, resumes chunked renders, and stops at the first stage that fails or waits for an agent.
- Read `workflow/lessons.md` and `workflow/budget.json` first. Check ElevenLabs balance with `account_get_usage` and record it (`tools/workflow.py budget-record 0 --what "balance check" --remaining N`).

## 1. Preconditions per preset
- Track research exists: `research/track-<a|b>/STYLE_GUIDE.md`, `VOICE_PROFILE.md`, `style.json`. If not, dispatch `reference-analyst` for that track first.
- roblox (preset `roblox3d`): Blender 5.3 present (`blender/kit/`); render with three.js in Remotion, Eevee only for shots that need it. Roblox Studio and its MCP are not used (user decision, 2026-12-04).

## 2. Dispatch table (agent files in `.claude/agents/`)
| Stage | Agent | Model/effort | Output contract |
|---|---|---|---|
| script, storyboard | story-writer | sonnet/medium | BRIEF.md, SCRIPT.md, narration.txt, STORYBOARD.md |
| voice | audio-director (+ you run MCP) | sonnet/medium | voice/requests.json -> takes -> voice.wav, words.json, AUDITION.md |
| picture | animator | sonnet/medium (high for hard animation) | src/videos/<dir>/ (+ Blender scene.py for roblox3d), shots.json, stills |
| audio | audio-director | sonnet/medium | audio/<slug>_audio.py -> mix.wav |
| bundle/render/mux | producer (or run produce.py yourself) | sonnet/medium | out/<slug>/final.mp4 |
| qa | technical-validator | sonnet/medium | review/TECH_REPORT.md PASS-TECH/FAIL-TECH |
| critique | final-critic (profile stickman or roblox) | opus/xhigh | review/INITIAL_JUDGMENT.md, CRITIQUE.md VERDICT |
| unresolved failure x2 | architect | opus/high | escalation note + fix |
| formatting/log summaries | utility-clerk | haiku/low | as asked |

If an agent name is not loadable in this session (files are read at session start), spawn `general-purpose` with the file's `model` and `effort` passed explicitly and tell it to read and follow `.claude/agents/<name>.md`. Max three concurrent production workers; give each exclusive file ownership (see each agent's "You own").

## 3. Voice through ElevenLabs MCP
Follow `.claude/skills/elevenlabs-voice/SKILL.md` (estimate -> audition -> approve -> generate only changed segments -> ledger).

## 4. Review loop (video revisions)
1. technical-validator must return PASS-TECH (fix and re-run failed stages first).
2. Build the critic's domain brief if missing (`docs/critic/<profile>-brief.md`, source-backed).
3. Run final-critic via `.claude/skills/critique-short/SKILL.md`. The critic is never an agent that produced this video.
4. VERDICT REVISE: route each finding to its responsible role, fix only those, re-run affected stages via produce.py (`--force <stage>`), then re-review changed sections plus a regression scan.
5. Stop rules (workflow/rubric.json loop_rules): max 3 revision cycles; stop after 2 consecutive cycles without meaningful improvement; keep the best passing export (`out/<slug>/best/`); if none passes, keep the best candidate and report failures.
6. Log each cycle to `productions/<slug>/review/CYCLES.md` (cycle, findings fixed, new findings, scores, render time).

## 5. Workflow improvement (separate loop)
Only after a finished prototype and with evidence of a recurring failure: dispatch `workflow-improver` (Harness2-inspired; `workflow/README.md`). One variable per experiment, compared against a recorded baseline on the same task; promotion requires a held-out task (`tools/workflow.py promote`). Never mix with video revisions.

## 6. Finish
- `tools/agent_runs.py` to log model usage; record render times from `runs/<slug>/state.json`; ElevenLabs characters from the ledger.
- Deliver: final.mp4, review/CRITIQUE.md, CYCLES.md, editable sources, render settings (preset + production.json).
