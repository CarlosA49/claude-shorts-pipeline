# Validated lessons (persistent; read by every agent before working)

Only lessons backed by evidence go here, with the evidence. A candidate lesson becomes validated after it helped on a second task.

## Validated
- L1 (renderer, 2026-12-04): For three.js scenes, render with system Chrome and `--gl=angle`. Remotion's downloaded headless shell fails WebGL shader validation on this machine, and frames time out after 33 s. Evidence: `runs/golf-ball-dents@golf-regress/logs/render_00000-00299.log`, attempt 1 (111 shader errors) vs attempt 2 (0). Also matches `scripts/bridge-stills.mjs`.
- L2 (camera, golf short 2026-12-04, carried over from CONTEXT.md): use zoom, not dolly, for far look-points; a billboard card needs `back: true` when filmed from behind; fast-crossing objects need short paths near the lens.

## Candidates (need a second task)
- C2 / L3 (renderer, 2026-12-04): under heavy machine load, the GPU can lose its WebGL context mid-render ("Web page caused context loss and was blocked", frame 1614 of the golf regression). Remedy: retry the chunk (`chunks.retries`, default 1). Finished chunks are kept on resume. Evidence: `runs/golf-ball-dents@golf-regress/logs/render_01500-01799.log`.
  - Root cause, tested: parallel tabs (concurrency 4) at 2K on an RTX 2050 under load. The same frames 1600-1760 render cleanly at concurrency 1. Remedy: retry with `retry_vars: {concurrency: 1}`.
  - Worse variant: a chunk can also render "successfully" (exit 0) as blank white frames after shader validation errors (chunk 900-1199). Remedy: `blank_fraction` content check on every chunk, including kept chunks on resume. QA caught it first: frozen span 902-1199 and white frames.
- C1: Inventory pages of very prolific creators (about 8 per day) cover only about a week. Sample older videos separately for date variety.

## L4 Roblox capture is frame-stepped, not real-time (validated 2026-12-04)
(Archived: the Roblox Studio route was retired on 2026-12-04 and is not used.) MCP `video_capture` drops about 80% of frames in real time. Stepping the scene per frame with a binary frame stamp, then rebuilding with `tools/roblox_assemble.py`, recovered 120/120 frames. All motion must come from the timeline function (`TimePosition` for animations, not physics or tweens). Evidence: docs/ROBLOX_STUDIO_SETUP.md "Capture pipeline".
