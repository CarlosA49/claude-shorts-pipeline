# Session handoff, 2026-12-06 (session 4: BOTH VIDEOS APPROVED BY THE USER AS FINAL; see section 0h)

Read this first, then `CONTEXT.md`, `docs/ROBLOX_STYLE_WORKFLOW.md` and `docs/superpowers/specs/2026-12-04-agent-team-video-workflow-design.md`.
Labels: **VERIFIED** means run and checked this session. **INFERRED** means a reasoned guess. **PENDING** means not done.

## 0h. USER APPROVAL (2026-12-06): both videos are the approved finals
The user reviewed both videos and approved them as the final versions: **no further revisions**. Do not re-render, re-mix or "fix" these files; the open options (Track B punch-in cuts, critic minors) are **closed**.
- Track A: `d:\SystemStorage\UserData\Desktop\Claude\Youtube shorts\out\FINAL\TrackA_The-Bounty-That-Bred-Rats_FINAL.mp4` (1080x1920, 59.2 s)
- Track B: `d:\SystemStorage\UserData\Desktop\Claude\Youtube shorts\out\FINAL\TrackB_The-Late-Book_FINAL.mp4` (1080x1920, 83.6 s)
- Earlier versions (not final): `out/tracka-proto1/earlier_versions/`, `out/trackb-proto1/earlier_versions/`.
- YouTube titles, descriptions and captions: `productions/tracka-proto1/PUBLISH.md`, `productions/trackb-proto1/PUBLISH.md`.
- `out/` is gitignored: the finals live only on disk. Back them up outside the repo.
- The reusable workflow (produce.py pipeline, presets, Blender kit, agents, tools, the efficient-workflow rules in 0g) and both productions' sources are committed. For the next video: `produce.py --new <slug> --preset <cartoon3d|roblox3d>`, then follow the 0g workflow.

## 0g. Token and time audit, and the revised workflow (2026-12-06, about 02:30)
**Sources (measured):** every Claude Code transcript for this project (5 main sessions and 22 subagent logs; per-message `usage` and timestamps). Aggregation script: `%USERPROFILE%\AppData\Local\Temp\claude\s\939343036940\scratchpad\audit.py` (scratch copy; the method is described here). Also the pipeline run logs `runs/<slug>/events.jsonl` (per-stage seconds).
**Estimates:** labelled ESTIMATE. "Weight" is a relative cost index, not a bill: input 1, cache write 1.25, cache read 0.1, output 5 per token. It is for comparing parts of the work, not for pricing.

**Where the tokens went (all sessions, 12-04 01:31 to 12-06 02:20)**
| Who | Runs | Cache reads | Output | Weight share |
|---|---|---|---|---|
| Main session (orchestration, debugging, tool output) | 5 sessions | 229 M | 0.95 M | **47%** |
| Animator (picture build and fixes) | 5 | 78 M | 0.87 M | **24%** |
| Reference research (general-purpose, Tracks A and B) | 7 | 70 M | 0.30 M | 15% |
| Final critic (Opus) | 5 | 43 M | 0.37 M | **12%** |
| Story-writer, audio-director, technical-validator | 5 | 3.4 M | 0.15 M | 2% |

- Cache reads dominate. Each turn re-reads the whole context, so cost grows with session length times the number of tool calls (session e5aab7ae: 406 turns, 89 M cache reads).
- Tool output itself was small: shell output 50-350k characters per session.
- Text file reads were modest, but images dominate the `Read` volume: 33 in a main session, 74-90 per research agent, 28-43 per critic.
- Repeated reads: the Track A animator read `toon.ts` 16 times (161k characters). Every critic run re-read the style guide, voice profile and breakdowns (150-210k characters each). Animators re-read the full CRITIQUE.md twice (43-63k characters).

**Where the time went**
- **Wall clock:** about 49 h from first to last session. Main-session active time 12.2 h. Idle gaps over 5 min add up to about 27 h: overnight, waiting on renders and agents, and the **rate-limit stop at about 23:00-01:20 (2.3 h), when two Opus critics were running at once**.
- **Pipeline machine time (events.jsonl):** Track A 1.62 h (4 full renders: 18, 24, 30 and 18 min). Track B 0.84 h (2 renders: 24 and 15 min; one scene export, 7 min).
- **Off-pipeline:** three captions-off renders (Track A 2 x 22 min, Track B about 15 min); animator scene exports (Track B 74 min during the build and 28 min in round 2); stills (Track A 16 + 11 min).
- **Tool repair this session:** about 50 min of shell time in `short_qa`/`platform_check` (MemoryError, pop list truncated at 40, caption box blown up by render differences).

**Necessary vs avoidable (ESTIMATE, from the logs above)**
| Item | Time | Necessary? |
|---|---|---|
| First correct full render per track, plus one fix round each | about 70 min machine | necessary |
| Track A renders 1-2 (blank frames from the shared-canvas bug, found only after full renders) | about 42 min | avoidable with a 3-frame-per-shot three.js preview gate |
| Full re-renders after shot-local fixes (Track A round 2: F1-F3 touched 3 of 6 chunks) | about 50% of each fix render | avoidable with selective chunk re-render (now built) |
| Captions-off renders used only to locate the caption box | about 60 min plus 8-10 min compare per run | avoidable with caption stills (now built and validated) |
| QA/platform tool repairs | about 50 min | one-off; the tools were unverified before this session |
| Rate-limit stall | 2.3 h | avoidable: never run two Opus critics together near the limit |
| Repeated full critic reviews | about 2 M weight and 30 min active each | partly avoidable: targeted rechecks |

**Why "passed" work kept needing fixes (evidence)**
1. **The gates only measured what they could measure.** QA passes black, frozen, pops and loudness; the critic then found semantic faults QA cannot see. Examples: the Track A straw and litter invisible (F1), the RULE #2 note missing (M1), the finger grab missing (M2).
2. **Tool defects hid faults, so earlier passes were partial.** `short_qa` gated only the first 40 pops. No dropout check existed (Track A bed silence F5). `platform_check` could not run on Track B (OOM). Its caption box came out wrong on Track A.
3. **Plan vs build was never cross-checked.** `COST.md` planned the final stamp *after* "late."; the code put it on the flash, on "twenty-six" (critic M4). The storyboard's finger grab was not built (M2).
4. **Previews are not the final.** Eevee/Blender previews and fresh-tab stills do not prove the chunked three.js render. The Track A frame depends on the render tab's start frame (f300 chunk boundary), and the round-2 critic passed it.
5. **Every fix meant a full re-render,** which invalidated the hand-checked `allowed_pops` list and repeated the frame-by-frame inspection.

**The critic, assessed separately**
- **Cost:** 5 runs, 12% of weight, 1.9 h active (3 h wall each in session 4 because of the rate limit). A round-2 review cost about as much as round 1 (2.05 M vs 1.77 M weight), because it re-reads the whole brief corpus and about 40 images.
- **Unique catches (no tool could flag them):**
  - PoC B1 (cut-frame character).
  - Track A F1 (straw invisible), F2 (caged rat's eyes under the caption), F3 (navy panel / purple plane).
  - Track B M1 (note missing), M2 (grab missing), m4 (giant not taller), m8 (arm through torso).
  - That is about 8 of the 15 majors and blockers.
- **Now automated (no longer need the critic):** M4 masking (`word_clearance`), F5 dropouts (`DROPOUTS`), loudness, caption zones, F4-type sync (partly: cue frames vs planned frames).
- **Missed by the critic:** the Track A caption hard-zone fail and the render-order nondeterminism (both found by tools).
- **Removing it** would ship missing story beats and staging errors: a real quality loss. **Kept, unchanged in strictness.** New policy: **one full independent review per track, then targeted rechecks.** A recheck gets the findings list, the changed frame ranges and the new export, re-reads no research corpus, and runs on one track at a time. Expected: about 0.5 M weight and 10-15 min per recheck vs about 2 M and 30 min (ESTIMATE). Tradeoff: a recheck does not look for new problems outside the changed ranges. The whole-video tool QA (pops, platform, caption stills, word clearance) still covers them.

**Bottlenecks and changes (built = in the repo now)**
| Bottleneck | Change | Expected saving | Quality tradeoff |
|---|---|---|---|
| Full re-render after shot-local fixes (15-30 min) | **Built:** `--var rerender=A-B,...` keeps chunks outside the ranges only after a fresh still of each kept chunk's middle frame matches (`pipeline/core.py reusable_chunks`, `cmd_still` in both presets). Self-test: kept chunks matched (mean 1.6 levels); the overlapping chunk was re-rendered. About 11 s per check. | 50-80% of fix renders | Risk: an undeclared change at an unsampled frame. Rule: global edits (captions, grade, lighting) and any nondeterminism mean a full render; the check rejects mismatches. |
| Captions-off render for the zone test (15-22 min plus compare) | **Built:** `tools/caption_zone_stills.py`, captions on/off stills of the widest words plus title frames. Validated: reproduced the Track A hard fail (x 105-974 vs 106-973 from the full method) in 96 s, and names the word. | about 25-30 min per round | Only the widest words and the listed title frames are sampled; both compositions auto-fit width. |
| Masking found by ear, one critic round late | **Built:** `tools/word_clearance.py` (voiced frames, 200 Hz high-pass) plus an automatic `word_floor` music dip in the Track B mix. Calibrated: Track A (critic-passed audio) 0 fails; Track B 14 fails before, 0 after. | one critic round trip | Report-only, not a gate, until it has been checked against a critic verdict. |
| Full critic rounds | One full review, then targeted rechecks (above); never two Opus agents together near the limit | about 1.5 M weight and 15-20 min per round; avoids 2 h stalls | Rechecks are narrower (see above) |
| Blank or broken frames found only after full renders | Preview gate before any full render: one three.js still per changed shot at final settings, plus stills at every chunk/tab boundary compared with the previous final | about 20-40 min per avoided bad render | none |
| Agent context re-reads | Focused prompts: file:line pointers and pasted finding excerpts, not "read CRITIQUE.md"; one track per agent; Read with offset/limit | about 20-30% of agent tokens (ESTIMATE) | none |
| Long main-session context | Concise tool output (tail/grep), no whole-file reads, hand off to the docs and start fresh after milestones | the largest share (47%); about 20-30% (ESTIMATE) | none |
| Plan vs build drift | Before render, check the build against the STORYBOARD/COST plan for each finding area (the animator lists each planned beat and the frame that shows it) | prevents M2/M4-type findings | small agent time |

**Revised workflow (in force from 2026-12-06)**
1. Picture fix → three.js stills of the changed shots plus chunk-boundary stills (preview gate).
2. Render: `produce.py <slug> --var rerender=<changed ranges>` for shot-local fixes. A full render for global edits.
3. Audio: run `tools/word_clearance.py <prod>/audio <words>` after any mix change (report).
4. QA (`short_qa`, whole video) → `platform_check` on the final (specs, duration, sheets) plus `caption_zone_stills.py` for the caption zone. No captions-off render.
5. Critic: a targeted recheck (findings plus changed ranges) after the first full review; a new full review only if the story or edit changes broadly.
6. Agents: one track each, focused prompts. Heavy jobs (renders, scene exports, Opus critics) are not run two at a time when they would compete or hit limits.

**What remains, and realistic completion (ESTIMATE; assumes no rate-limit stall, no new blocking fault, and M3 accepted as is)**
- **Track B:**
  - Round-3 render running (audio, bundle, render, mux, qa, platform; about 25 min). Full render needed: captions changed on every frame and the scene was re-exported.
  - Then re-inspect the new pops against the 21:30 list (about 20 min), caption stills (2 min), and a targeted critic recheck of M1, M2, M4, m1, m4, m6 and m8 (about 15 min).
  - m4 remains partial: a real fix needs Mom kneeling (a storyboard change).
  - **About 1-1.5 h** if the recheck passes; +1 h per further fix round. M3 punch-in cuts, if you choose them: +1.5-2 h.
- **Track A:**
  - Determinism fix in progress (animator).
  - Then one full render (18 min; full is required because the fix may change all chunks, plus the caption fit), QA, caption stills, a boundary determinism check (about 10 min), and a targeted critic recheck (about 15 min).
  - **About 1.5-2 h** after the animator finishes.

- **USER DIRECTION (2026-12-06, about 02:30): FINISH, do not polish.**
  - Goal: clear storytelling, basic movement, readable captions, clean audio.
  - Simplify complicated staging or effects if needed.
  - No new tools, features, benchmarks or optional polish.
  - Fix only publication blockers.
  - Run the essential technical and platform checks (QA, platform, caption stills).
  - Then ONE focused final critic per track, with blockers only. Minors are listed, not fixed.
- **Final export locations (promised to the user, 2026-12-06):** approved finals are COPIED from `out/<slug>/final.mp4` after the final critic check to:
  - `out/FINAL/TrackA_The-Bounty-That-Bred-Rats_FINAL.mp4`
  - `out/FINAL/TrackB_The-Late-Book_FINAL.mp4`
  - Earlier exports go to `out/tracka-proto1/earlier_versions/` (`TrackA_round1_2026-12-05_1111.mp4`, `TrackA_round2_2026-12-05_2215.mp4`) and `out/trackb-proto1/earlier_versions/` (`TrackB_round2_2026-12-05_2130.mp4`). Do not mix them.
**Milestone 03:30 (2026-12-06): BOTH PROTOTYPES FINISHED.**
- **Track A FINAL: critic PASS** (`productions/tracka-proto1/review/CRITIQUE_final.md`).
  - 0 blockers. Picture changes vs round 2 only in the intended spans; audio bit-identical to round 2 (-14.1 LUFS).
  - Shot 5 fixed.
  - Minors listed only: R2-1..3, stamp and steam on twos, F6, F14, F9, F10.
  - **Copied to `out/FINAL/TrackA_The-Bounty-That-Bred-Rats_FINAL.mp4`** (1080x1920, 59.17 s; byte-identical to `out/tracka-proto1/final.mp4`, 02:53 render).
- Track B final: `out/FINAL/TrackB_The-Late-Book_FINAL.mp4` (1080x1920, 83.63 s).
- Earlier exports: `out/tracka-proto1/earlier_versions/`, `out/trackb-proto1/earlier_versions/`.
- **Open, user decisions only (not blockers):**
  - Track B punch-in cuts for SloppyJoe-like pacing (about 1.5-2 h).
  - Optional minors from both final critiques.
- Not committed (commit only when the user asks).
**Milestone 03:15 (2026-12-06):**
- **Track B FINAL: critic PASS** (`productions/trackb-proto1/review/CRITIQUE_final.md`): 0 blockers, 0 majors; editorial mean 3.7, style fidelity 3.
  - M1 and M4 are fixed; M2 and m4 improved.
  - Pacing: the picture changes about every 1.05 s vs about every 0.4 s on the reference channel. Noticeable to regular viewers, but no comprehension cost; accepted for this release.
  - Minors n1-n8 are listed only.
  - **Copied to `out/FINAL/TrackB_The-Late-Book_FINAL.mp4`** (byte-identical to `out/trackb-proto1/final.mp4`, 02:33 render).
- **Track A round 3 (render 02:53, 1160 s):** QA PASS, platform PASS, caption stills PASS (union 162-918 px, no hard fail). Boundary frames f299/f300 match (wood; `out/tracka-proto1/det/boundary_final.jpg`).
  - ONE focused final critic running → `productions/tracka-proto1/review/CRITIQUE_final.md`.
**Milestone 02:45 (2026-12-06):**
- **Track B round 3 (render 02:33):**
  - QA PASS: 3 new pops inspected and allowed (1817 paper band; 2454/2455 slip push-in), `out/trackb-proto1/pops3/strip.jpg`.
  - Platform PASS.
  - Caption stills PASS: union (158, 303, 927, 1229); YouTube ad-safe warnings only.
  - ONE focused final critic running (blockers, recheck, style-conformance table) → `productions/trackb-proto1/review/CRITIQUE_final.md`.
- **Track A:** full render running (about 3 min per chunk, 6 chunks).
- **Style check (measured):**
  - Track A: hook at 0.00 s, 3.61 words/s, 26.4 cuts/min (guide 2.3-23), -14.1 LUFS: on-guide.
  - Track B: hook "In my world" at 0.00 s, 3.90 words/s, -17.2 LUFS: on-guide.
  - **Track B cut rate 45.9/min vs guide 108-152: the one real deviation.** It is in the build (the BRIEF's documented choice), not caused by the efficiency changes.
  - Captions in both tracks at about y 60% (guides 68-70.5%), moved up for YouTube ad-safe placement (an earlier decision).
  - The efficiency changes do not alter picture or pacing. Audio: the word floor dips the music only under masked words.
**Milestone 02:35 (2026-12-06):**
- **Track B round-2 picture fixes done** (animator; `PICTURE_NOTES.md` "Round 2 fixes", evidence `review/round2/`).
  - M1: the note was spun about the world origin by `env.hallway_ext` overwriting the baked rotation. Fixed with `roll=-4`.
  - M2: s48 extreme close-up, page wraps the hand at f1817-1848.
  - m6 and m8 fixed.
  - m4 partial: the giant is only about 8% above Mom; a real fix needs Mom kneeling (a storyboard change).
  - Scene re-exported at 02:14.
  - Round-3 render (audio, bundle, render, mux, qa, platform) started 02:23, log `out/trackb-proto1/run_round3.txt`.
- **Track A determinism fixed** (animator; `PICTURE_NOTES.md` "Round 3 fixes").
  - Causes were "first draw wins" caches. `world.ts` `shotSun` cached the sun from the first frame asked: shot 5 switches light at f289, so a tab starting at f300 cached the office light, which gave the purple shade.
  - `cast.ts` card pool keys were quantized, but cards were drawn from raw values.
  - `build.ts` leaf variant depended on build order.
  - Repro after the fix: f204 0 px differ; f300 fresh tab vs continuous mean 3.7 (h264 noise); f1478 0 px.
  - Shot 5 keeps the continuous (wood) look.
  - Full render queued to start after the Track B run (no GPU contention). The previous export is kept as `final_round2.mp4`.

## 0f. Session 4 (2026-12-05, from about 20:45): state reconciled, Forma integrated into Track B, both tracks resumed
Clock note: session logs are UTC; local time is UTC+8. The previous session (log `e5aab7ae…`) ran on after section 0e and ended when the user typed "stop" at 20:44.
- **Reconciled from the previous log and the files (VERIFIED):**
  - Track A: the picture agent fixed the blank and frozen frames. Cause: one shared ThreeCanvas lost its WebGL context after each crossfade; each shot now has its own canvas. Its unverified `world.ts`/`cast.ts` edits were reverted to the snapshot, and it added a handheld drift. `out/tracka-proto1/final.mp4` (11:11) is newer than every source edit (10:07) and the bundle (10:41). QA: 0 black, white, frozen or unplanned-pop frames; -14.1 LUFS, -2.4 dBFS. The platform stage passed; the caption-zone test still needs the captions-off copy.
  - Track A captions-off render (`nocap.mp4`) and final critic were started at 20:35. The critic was stopped after building `review/kit/` and wrote no CRITIQUE. The render was orphaned and exited without output. Both restarted this session.
  - Track B: the agent edited `scene.py` (20:43) and `blender/kit/env.py` (20:34: only `hatch(origin, size=1.34)`; line endings unchanged). It was stopped before exporting, so `public/trackb-proto1/scene.glb` (10:31) and `out/trackb-proto1/final.mp4` (11:09) are STALE for s62-s65. `prev2/sheet2.jpg` predates its last `scene.py` save by 16 s.
- **Track B s62-s65 validated and fixed (preview stills `out/trackb-proto1/prev3`…`prev7`):**
  - s62 (giant steps down): giant 2.3 m tall (scale 3.2, centred at y 0.97 in the 1.34 m hatch), hatch panel swings to -2.9 rad, low wide 16 mm camera. Reads as planned: the giant fills the hatch, then stands in the hall.
  - s63/s64: finer dust (0.012-0.05 m flecks) is visible but no longer chunky.
  - s65 (giant looms): Mom and Theo hid the giant: two adults at +-0.5 m fill the 1.39 m hall wall to wall. Fixed:
    - The pair stands 1.2 m in front of the giant, with a low camera (z 0.7) aimed up, 24 mm, pulling back.
    - Theo is seated on the floor (local `theo_floor` clip).
    - Mom raises her hands to her cheeks (local `mom_hands_up`). The kit `cover_face` swings camera-facing arms outward (bone data checked), so it is not used here; the kit file is unchanged.
    - The giant towers over both, with the cover and "DUE 26" slip readable.
  - Decal fault: `face_T_scared.png` was a D-shaped grin (read as laughing in all 13 shots that use it). `make_textures.py` now draws a tall open mouth with upper teeth and worried brows. Only that PNG changed; all PoC decals are byte-identical (backup `out/trackb-proto1/assets_bak_s65/`).
- **Forma, verified this session:**
  - pinned `forma-3d@0.4.5`, CLI prints `forma 0.4.5`;
  - project `.mcp.json` server running; live MCP `eval` (strict, scene) OK.
  - **Before this session no production asset used Forma** (only the `forma-eval` test).
  - Now Track B uses `productions/trackb-proto1/forma/attic.forma` → `forma/out/attic.glb`: 11 parts, 6 instances, watertight, 31 ms.
    - Contents: the attic floor with the hatch opening cut by a boolean (genus 1), a plank rim, two taped cardboard boxes, a banded trunk with a domed lid, and three old books.
    - `scene.py` removes the kit's solid `attic_floor` slab, which hid the attic, and imports the GLB with `forma_bridge.import_glb(offset=ORG["HALL"])`.
    - It is visible through the open hatch in s62/s65 (`prev7/sheet.jpg`).
- **Running now:**
  - Track B `produce.py trackb-proto1 --only voice_assemble --only forma --only scene` (scene export). Then: check that voice and audio md5 are unchanged, then bundle, render, QA (inspect each pop), platform, critic.
  - Track A `nocap.mp4` render, then the platform caption-zone test.
  - Track A final critic (stickman profile).
- **Milestone 21:14:** Track B scene re-exported (`produce.py --only voice_assemble,forma,scene`, 415 s). VERIFIED in `public/trackb-proto1/scene.glb`: all Forma attic nodes are present, and the embedded `face_T_scared` equals the redrawn PNG (mean diff 0.0). The voice files are md5-identical after voice_assemble. Full Track B run started (audio, bundle, render, mux, qa, platform).
- **Milestone 21:31 (Track B render):** render 903 s, then mux; `mix.wav` md5 unchanged (eaccd9ca…). QA findings:
  - **Tool fault:** `short_qa.py` printed and gated only the first 40 pops, so frames after 1325 were never checked. Fixed (full list plus count).
  - Full list: 73 pops with the caption band masked.
  - Flash return frames (1288, 2458) are now planned in `short_qa.py`.
  - The `mask_band` [0.56, 0.66] is written by the `scene.py` writer and added identically to `shots_30/60.json`. The `scene.py` edit makes the next run re-export the scene; only the shot tables change.
  - The remaining 71 frames were each inspected on frame strips and difference images, all on this render: planned snap zooms, pushes and whips, gestures, decal swaps and the hatch swing; no broken frames. They are listed exactly in `production.json` `allowed_pops`, with a per-cluster table in `PICTURE_NOTES.md` ("QA pops"). Re-inspect after any re-render.
  - The official QA re-run failed on memory (551 MB allocation while the captions-off render ran); to be re-run.
- **Track A critic: REVISE** (`productions/tracka-proto1/review/CRITIQUE.md`; no blockers, 4 majors).
  - F1: straw pile and litter not visible, f1095-1130.
  - F2: caged rat's eyes under the caption, f1425-1473.
  - F3: navy panel and purple plane in the hook crane, f117-135.
  - F4: stamp thud 150 ms early.
  - Audio fixes applied: thud moved to 26.43 s (impact f793 verified on frames). F5: the section-5 pad was extended, because the bed dropped to digital silence at 33.90-34.10.
  - Picture fixes F1-F3 (plus F13/F14 if cheap) sent to the animator agent.
- **QA tool, new dropout check:** a `DROPOUTS` line in `short_qa.py` (whole mix under -70 dB for at least 0.1 s, ignoring the first and last 0.5 s) and a gate in `pipeline/checks.py`.
  - Tested: Golf and Track B clean; Track A flagged at 33.90-34.10 (fixed in audio).
  - The PoC final has three 0.10-0.14 s dropouts (4.54, 6.62, 11.53 s). Known minor; the finished PoC was not re-cut.
- Track A captions-off copy `out/tracka-proto1/nocap.mp4` rendered (1341 s); its platform caption-zone run is in progress. Track B captions-off render running.
- **Milestone 22:17:**
  - **Track A round 2:** animator fixes F1, F2, F3, F13 (`story.ts`, `sets.ts`, `cast.ts`; evidence `review/round2/`), plus audio F4/F5. Run: audio, bundle, render (1056 s), mux. QA clean: 0 pops, `DROPOUTS none`, -14.1 LUFS. The round-1 export is kept as `final_round1.mp4`. Round-2 critic running; round-2 captions-off render running.
  - **Track B:** official QA PASSES (masked, exact allowed frames). Final critic (roblox profile) running.
- **Platform tool fixes (`tools/platform_check.py`; backup `out/platform_check.bak.py`):**
  - Fault 1: it loaded both videos at full size into RAM (14.5 GB for Track B, a MemoryError). It now streams frame pairs.
  - Fault 2: the caption box was a union of every differing pixel over all frames. Render-to-render edge shimmer on Track A's ink lines grew it to (0, 391, 1079, 1919) and caused a false hard fail. It now uses a two-pass band: rows that are caption rows in at least 2% of the caption frames, then columns inside that band. Frames that differ outside the band are reported as warnings.
  - Validated on the PoC: box (261, 1106, 824, 1239), all zones pass, the same as the verified result.
- **Track B platform: PASS, no hard fails** (`out/trackb-proto1/platform_cap/platform.json`, captions-off copy `nocap.mp4`).
  - Specs, duration and the organic zone pass.
  - Caption box (152, 1105, 925, 1239): inside the organic and TikTok zones; outside Google's ad-safe x 888 (WARN: widest word).
  - The 235 sampled frames that differ outside the band all lie in the "DAY N" title spans. `captions:false` also hides the titles (TrackB.tsx line 170), so this is explained.
  - Title box y 245-344: organic and TikTok OK; 43 px above Google's ad-safe top of 288 (WARN).
  - Planned for the next Track B render: `OVERLAY_Y_PCT` 15 to about 18, and auto-fit long caption words to a 696 px width.
- Cached audio md5 before this run: Track B `voice.wav` 5cd04f54…, `words.json` 65e00559…, `audio/mix.wav` eaccd9ca…. No ElevenLabs calls this session.
- **Milestone 2026-12-06 (after a rate-limit pause and a session restart):**
  - **Track A round-2 critic: PASS** (minors R2-1 to R2-3). But the platform check found two genuine faults the critic missed:
    1. **Hard fail:** the caption "government" spans x 106-973 (f46, f706), into the organic right button column (x > 960, y 860-1700). FIXED in `RatBounty.tsx`: auto-fit font size so a word stays inside x 150..930 (0.66 em per character); the regex keeps hyphens. Not yet rendered.
    2. **Render-order nondeterminism:** the picture depends on the frame a render tab starts at. At f300-320 (shot 5), the chunked `final.mp4` (a chunk starts at f300) shows a purple foreground; the continuous `nocap.mp4` shows wood: a visible pop at f299→300. The same in round 1. Rat positions at f204-218 and the tail heap at f1478-1514 also differ. Suspects: module-level caches shared by the per-shot canvases (`paint.ts` `ctex`, `build.ts` `mats`/`vegGeo`, `cast.ts` `live`), or rng state carried across calls. Sent to the animator (repro: fresh-tab vs earlier-start renders of the same frames).
  - **Track B critic: REVISE** (`productions/trackb-proto1/review/CRITIQUE.md`).
    - M1: RULE #2 note decal not rendered in s58.
    - M2: s48 finger grab not shown.
    - M3: cut density about 44/min vs the track's 108-152/min. **USER DECISION:** accept the BRIEF's documented deviation, or add punch-in cuts.
    - M4: SFX masking.
    - Minors m1-m10.
    - Animator agent on M1, M2, m4 (giant height, Mom's hand), m6 (s64 dust hexagons, ink over "YEARS"), m7, then one scene export.
  - **Track B audio M4 FIXED (`audio/trackb_audio.py`; backup `out/trackb-proto1/trackb_audio_pre_m4.py`):**
    - New SFX duck class `h` (-12 dB under words) for the hits that land on words: the hook stamps, the padlock rattle on "hatch", the creak, and the DUE 26 stamp, flash thud and air crack on "twenty-six". The flash thud is low-passed at 160 Hz. Hits stay on the picture flash frames.
    - Measurement showed the main masker was the MUSIC, not the SFX: on "twenty-six" the music was 0.8 dB under the voice (timpani at FL2). The FL2 timpani went 1.0→0.5, the "stepped" timpani 0.9→0.6, and the s62 pad 0.9→0.6. The last two music-box notes under "hatch creaked" went to 0.35.
    - "attic." and "creaked." are 15-25 dB quieter than the words around them, so the music gets a local -9 dB dip there and under "In my world". `DUCK_DB` -3→-5.
    - Result: every flagged word now has at least 10 dB of clearance from both music and SFX (measured above 200 Hz): "twenty-six" music 20.5 / SFX 18.8, "creaked" 13.7 / 12.7, "hatch" 17.6 / 13.3, "In" 10.6 / 13.9.
    - Mix -17.1 LUFS, -2.5 dBTP, so no clipping (m8). `mix.wav` changed, so the next produce run re-muxes.
  - **Track B m1 FIXED:** the caption regex in `TrackB.tsx` keeps hyphens ("twenty-six").
  - **Next:**
    1. When the animators finish, run `produce.py trackb-proto1` (scene if needed, audio, bundle, render, mux, qa).
    2. Re-inspect every pop: `allowed_pops` is only valid for the 21:30 cut.
    3. Then the captions-off render, platform and critic re-review.
    4. Track A: produce re-render, QA, captions-off render, platform (must pass the hard zone and show no frames differing outside the band), then a critic check of the changed frames.

## 0. Update, session 2 (2026-12-04, later): section 7 steps 1-7 DONE; PoC critic verdict REVISE, blocker fixed
Full numbers: `productions/poc-roblox/POC_REPORT.md`. Everything below is VERIFIED unless marked.
- **Step 1 QA fixes applied** (all five), plus a hallway relight in `blender/kit/env.py` (lamp 250 W at y-1.5 → 100 W at y-0.6, wall albedo darker; shot 5 clipping 23% → 9-14%). `produce.py poc-roblox` passes QA; `allowed_pops` [251, 252] confirmed as the snap zoom. Pre-fix export kept as `out/poc-roblox/r30/final_pre_hallfix.mp4`.
- **Step 2** QA sheets and full-size stills checked (terminator line gone, shrug smooth, boing 2 at 9.8 s).
- **Step 3 60 fps**: render 173 s for 750 frames (0.231 s/frame, linear vs 30 fps 0.23-0.29 s); QA pass; frame 2n@60 = frame n@30 at 50-53 dB. Run with the new `produce.py --var` flag (state in `runs/poc-roblox@r60`). `out/poc-roblox/r60` predates the hallway fix.
- **Step 4 Eevee**: 30 fps 522.9 s (1.35 s/frame), 60 fps 853.9 s (1.12 s/frame), on the RTX 2050. Captions-off comparison (`tools/route_compare.py`, frames 280-374): the first pass missed a three.js-only bug (character absent on cut frame 306; glTF keys start at t=1/60 so characters lagged the camera one bake frame). Fixed in `PocRoblox.tsx` (mixer offset by first key time); after the fix no PSNR dips, cut at 306 in both, motion corr 0.9998, PSNR ~28.8 dB = shading only. The tool now fails frames >= 3 dB below their neighbours and gates timing on hard spikes (>= 6x). Eevee PNGs moved out of `public/` to `out/poc-roblox/blender30|60` (Remotion copies all of public into every bundle).
- **Step 5 resume**: killed after chunk 1, resumed: 375/375 frames identical to the clean render, audio corr 1.0, no orphan Chrome.
- **Step 6 GPU**: DXGI maps 0x00012f41 = AMD Radeon iGPU (Chrome/ANGLE renders here, ≤35% load), 0x000182db = RTX 2050 (Eevee). No chrome.exe GPU preference set; switching is the user's call (INFERRED small gain: render not GPU-bound).
- **Recommendation**: three.js default renderer (~5x faster, frame-exact resume); Eevee per shot only for soft contact shading/volumetrics.
- **Step 7**: report `productions/poc-roblox/POC_REPORT.md` (section 9 = critic). technical-validator PASS-TECH; final-critic **REVISE** (1 blocker, 7 major, 8 minor; `productions/poc-roblox/review/CRITIQUE.md`). One final render fixed B1 (cut-frame character), M1 (caption outline), m7 (colour: yuv420p limited BT.709 via `--color-space=bt709 --image-format=png` + lossless h264_metadata tags; JPEG+bt709 mis-tags BT.601 data, see `docs/COLOUR_PIPELINE.md`) and m8 (cues.md true peak). Verified: tags, full decode, QA pass, f306, captions, audio -17.2 LUFS / -6.0 dBTP. Previous exports kept: `final_pre_hallfix.mp4`, `final_pre_critic.mp4`.
- **Open from the critic** (script/shot/voice work, for the full Track B prototype): M2 cut rate, M3 hook, M4 shoe silhouette, M5 ambiguous dog line (new ElevenLabs line), M6 narration pace, m1-m6. **M7 loudness**: rubric window -16.5..-13.5 conflicts with the Track B standard (-17, section 3); add a per-track entry to `workflow/rubric.json` (user call).
- **Colour, Golf/cartoon3d**: fix applied on 2026-12-05, see section 0b.
- **Roblox Studio retired** (user, 2026-12-04): not used, no fallback; docs, agents, skill and memory updated; `ROBLOX_STUDIO_SETUP.md` and `tools/roblox*` archived, not deleted. The `Roblox_Studio` MCP entry was removed from the user config on 2026-12-05 (backup `%USERPROFILE%\.claude.json.bak-20261204-before-roblox-removal`); the other 28 servers are unchanged.
- **Loudness** (2026-12-05): Track B has its own target, -17 LUFS +/- 1 LU, true peak <= -2 dBTP (`workflow/rubric.json` technical.loudness.track_b, with the justification). The roblox3d preset gates -18.0..-16.0 and max_peak -2.0. Loudness is technical only; both critic profiles no longer score it.
- **Platform QA** (2026-12-05): `tools/platform_check.py` checks MP4/H.264/yuv420p/1080x1920/9:16/fps/AAC, duration against YouTube Shorts (<= 3 min, official) and TikTok (3 s-60 min, third-party), and the caption box against the organic overlay zone (hard), Google's vertical ad safe area and an approximate TikTok in-feed template (warnings). PoC captions moved from 67.9% to 60% (61% measured 12 px past the YouTube line) to clear all three.
- ElevenLabs: 24,962 / 40,000 credits remaining (account_get_usage); nothing generated this session.
## 0e. Resumed after a session restart (2026-12-05, about 11:40)
- Verified after the restart:
  - Voice caches unchanged: `voice.wav`, `words.json` and `segments.json` for both tracks are md5-identical to `out/checkpoints/2026-12-05-pre-forma/`. Takes on disk: 5 mp3 (Track A), 7 mp3 (Track B).
  - The snapshot still holds 211 files.
  - The Track B audio mix (`productions/trackb-proto1/audio/mix.wav`, written by `trackb_audio.py` with synthesised SFX and score, no ElevenLabs) measured -17.1 LUFS, -2.5 dBTP, 83.633 s.
- Track B render state:
  - `produce.py trackb-proto1 --from bundle` finished render (1432 s) and mux before the restart: `out/trackb-proto1/final.mp4`.
  - The qa stage FAILED on 40 "pops". With the caption band masked, the 40 remaining pops were all inspected (frames around each cluster). They are intentional fast pushes and whips (f24-26, 40, 104-109, 267-271, 1322-1325, 1405-1409), gestures (605, 665, 1204-1206, 1234-1237, 1259-1260), decal swaps (1306-1308, 1596) and the frame after the flash (1288). No blank or broken frames.
  - These go into `shots_30.json` as `mask_band` and `inner_cuts` after the next export, because `scene.py` rewrites that file.
- Track B in progress: the picture agent is restaging s62/s65 (giant hidden by Mom and Theo; storyboard rows 58/61) and refining the s63/s64 dust, then one scene export. Next: re-render, QA, platform, critic.
- Track A in progress: the picture agent is verifying its unconfirmed edits against the snapshot, finishing the cut-frame and static-hold fixes, then render and QA. Platform and critic follow.
- Forma MCP registered in the project: new `.mcp.json` with only `forma` (`node D:/tools/forma-0.4.5/node_modules/forma-3d/bin/forma.mjs mcp`). There was no project MCP file before; user-level servers are untouched. Claude Code asks to approve it on the next start.
- `C:\out` (stray Track B preview jpgs) is deliberately left untouched (user, 2026-12-05).

## 0d. Forma evaluated (2026-12-05, about 10:10): PASS for static meshes, NOT a Blender replacement; both tracks RESUMED
Full report: `docs/FORMA.md`.
- Install: `forma-3d@0.4.5` (exact pin, WASM CLI + MCP) in `D:/tools/forma-0.4.5`. No Windows binary and no Rust, so the npm build was used. CLI integrated; MCP verified over stdio but **not registered** in any client (that needs the user's OK).
- Tests (`productions/forma-eval/`, composition `FormaEval`, evidence `out/forma-eval/ab_sheet.jpg`, `{kit,forma,pure}.mp4`):
  - Kit props (chair, table, plus a boolean book and a cereal box), the hallway set and the blocky character "Tom" were rebuilt in Forma at the kit's exact dimensions.
  - Route F2 (Forma meshes swapped into the kit rig in Blender, then glTF, then three.js) renders like the kit: PSNR 29-32 dB, identical motion, QA clean, the same 42 s per 180 frames.
  - Route F1 (Forma GLB straight into three.js, pivots and decals in code) works too, with stand-in motion only.
- Gaps (Forma has none of these; its roadmap lists them only as future companion apps):
  - armature, skinning, shape keys, animation;
  - image textures (so no face decals or textured props);
  - lights, cameras;
  - any production renderer (so no Eevee).
  - Covered by: the Blender kit (rig, clips, bake, decals, textures, lights, cameras, Eevee), or optionally three.js code for rigid rigs and decals (F1, a later `workflow-improver` experiment).
- Quirks: colours are sRGB in Forma and linear in the kit (convert). Rounded boxes need `bevel(all, w/2) | subsurf(levels=2, crease=true)`. Group nodes carry no pivots. Keep group names distinct from part names.
- Pipeline changes (uncommitted):
  - `tools/forma_build.py`, plus a new `forma` stage before `scene` in `presets/roblox3d.json`. It is a no-op without `<prod>/forma/`; `scene` now also hashes `<prod>/forma/out/*.glb`.
  - `blender/forma_bridge.py` (`import_glb`, `swap_character_meshes`). It sits outside `blender/kit/` so existing scene hashes did not change.
  - `src/videos/formaeval/FormaEval.tsx` is registered in `src/Root.tsx` (test only).
  - Docs: `docs/FORMA.md`, `ROBLOX_STYLE_WORKFLOW.md`, `DEPENDENCIES.md`, `INTEGRATIONS.md`.
- Policy: reuse existing kit assets (no re-modelling; the A/B shows no gain). New props and set pieces go to Forma first. Anything textured, rigged or animated, plus lights, cameras and Eevee, stays in Blender. Audio: ElevenLabs MCP, cached; no Roblox Studio.
- Resume:
  - **Track A** has no Blender or modelling work (procedural three.js + Kenney CC0 + 2D cards), so Forma does not apply. The picture agent resumes the section 0c Track A NEXT list unchanged.
  - **Track B** resumes the section 0c Track B NEXT list. Any new or replacement prop needed for the cut-frame fixes is written in `productions/trackb-proto1/forma/` and imported with `forma_bridge`. Existing kit sets, characters, books and decals are reused.

## 0c. PAUSED for the Forma test (2026-12-05, about 09:45) — both tracks stopped at safe checkpoints
Both picture agents were stopped and their leftover preview jobs (Track B cut-frame stills, Track A test render f780-905) were killed; no Blender, Remotion or Chrome job is running. Nothing was deleted. Full file snapshot of both tracks (code, kit, decals, productions incl. voice caches, public assets, tools): `out/checkpoints/2026-12-05-pre-forma/` (211 files, gitignored). Nothing new is committed since checkpoint `55ec9a4`; everything below is uncommitted work on disk.

### Track A — "The Bounty That Bred Rats" (`productions/tracka-proto1`, preset cartoon3d, composition `RatBounty` 1080x1920, 1775 frames)
- DONE: script + sources (`SCRIPT.md`, `BRIEF.md`, `STORYBOARD.md`, `COST.md`); voice (Miles `wL5XZMjDi4k4GNoG3ZFW`, `voice/voice.wav` 58.68 s, `voice/words.json`, takes cached in `voice/takes/` + `takes/cand/`, `voice/AUDITION.md`, `voice/VOICE.md`); picture code `src/videos/ratbounty/` (27 shots, `shots.json` with `xfade`, `inner_cuts`, `mask_band`); audio `audio/ratbounty_audio.py` -> `audio/mix.wav` + stems + `cues.md` (-14.1 LUFS, -2.5 dBTP, 1775 frames exact); first full render `out/tracka-proto1/final.mp4` (render 1078 s).
- STOPPING POINT: QA FAILED on picture (`out/tracka-proto1/qa/report.md`): blank/subject-less frames at f299, f532-535(+), f599, f898-899, f1199; fully static holds f475-529 (shot 9), 553-576, 798-810, 844-857, 878-891, 1165-1192. The animator was fixing these and had edited `world.ts`, `cast.ts` (09:29) and `RatBounty.tsx` (09:34) — **these edits are partial and UNVERIFIED**; its test renders are in `out/tracka-proto1/fix1..fix3`, `dbg1..2`, `seq1..3`. Root cause not yet confirmed.
- NEXT: diagnose/finish the cut-frame fix (check stills f298-301, 530-555, 598-601, 897-901, 1198-1201), add motion to the holds, re-run `produce.py tracka-proto1` (audio/bundle cached as applicable), then QA, platform (needs a captions-off render for the caption-zone test), final critic (stickman profile).
- Known editorial weak spots: `PICTURE_NOTES.md` (flat spyglass vignette, small distant crowd, faces near the 50% line in shots 1/10/22, caption over the 20,000+ sign).

### Track B — "The Late Book" (`productions/trackb-proto1`, preset roblox3d, compositions `TrackB30`/`TrackB60`, 2509 frames at 30 fps)
- DONE: script/brief/storyboard/cost; voice (Omar + Lena, `voice/voice.wav` 82.98 s, `voice/words.json`, takes cached, `voice/VOICE.md`; tempo 1.45 not yet checked by ear); Blender scene `scene.py` (65 shots) + `scene.blend`, exported 09:32 to `public/trackb-proto1/scene.glb` + `camera.json` + `words.json`; `shots_30.json`/`shots_60.json`; kit extensions `blender/kit/book.py`, `fx.py`, `props.py` and changes to `rig.py`, `clips.py`, `env.py`, `timeline.py`; 37 new decals/textures in `blender/assets/` via `blender/make_textures.py`; composition `src/videos/trackb/TrackB.tsx`; stills helper `scripts/trackb-stills.mjs`; review sheets `productions/trackb-proto1/review/stills_sheet_a.jpg`, `_b.jpg`.
- STOPPING POINT: rendering cut-frame stills (195 written in `out/trackb-proto1/final/`, list in `out/trackb-proto1/cuts.txt`); framing log `out/trackb-proto1/check.txt` flags some faces/props outside the planned bands (e.g. shot 65 Theo face at 21%, a note prop spanning y349-2002). NOT DONE: PoC-unchanged check after the kit edits, cut-frame review, `PICTURE_NOTES.md`, audio script `audio/trackb_audio.py`, render, QA, platform, critic.
- NEXT: finish the cut-frame review (Track A showed blank cut frames, check every cut -1/0/+1), confirm `produce.py poc-roblox --dry-run` is unaffected by the kit changes, write PICTURE_NOTES, then audio-director, `produce.py trackb-proto1`, QA, platform, critic (roblox profile).

### Shared
- ElevenLabs: 18,897 / 40,000 credits; all narration cached; no generation needed to resume.
- New/changed tools this session (uncommitted): `tools/el_takes.py`, `tools/voice_assemble.py`, `scripts/short_qa.py` (`mask_band`, `inner_cuts`), `presets/cartoon3d.json` (+`platform` stage).
- After the Forma test: resumed per section 0d (Forma passed for static meshes only).

## 0b. Update, session 3 (2026-12-05): technical fixes VERIFIED and committed as a checkpoint; editorial work and prototypes UNFINISHED
TECHNICAL (all VERIFIED):
- **cartoon3d colour fix applied** (same flags as roblox3d). Golf regression into `out/golf-colour/`: PSNR vs baseline min 39.1 / mean 39.6 dB (gate 35), audio corr 1.0, QA pass, tv-range BT.709 tags. Baseline and `out/golf/golf_final.mp4` sha256 unchanged; Golf production audio identical to before. Golf platform check: specs pass at its 2K design size (1440x2560, 9:16), 64.6 s; no captions (skill default). Zone sheet: characters sit in the bottom 20% in shots 10-14 (framing note for future cartoon3d shorts, not re-edited).
- **PoC 30 fps final** (`out/poc-roblox/r30/final.mp4`, captions at 60%): QA pass (-17.2 LUFS, -6.0 dBTP, pops only the allowed 251-252), platform pass: 1080x1920, 9:16, MP4, H.264, yuv420p, 30 fps, AAC 48 kHz stereo, 12.5 s; caption box y 1106-1241 inside the organic zone, Google's vertical ad-safe area and the approximate TikTok template (captions-off copy `verify/nocap.mp4`). Previous export kept as `out/poc-roblox/r30-cap679/final.mp4`.
- **PoC 60 fps, corrected** (`out/poc-roblox/r60v2/`, includes the key-offset and hallway fixes): render 114 s for 750 frames, QA pass with no pops, platform pass at 60 fps. Route compare vs Eevee 60, frames 560-680 captions off (`out/poc-roblox/cmp/clip60v2/`): cut at 612 in both, motion corr 1.00, no PSNR dips, PSNR mean 30.4 dB (shading only). Eevee frames were copied into `public/` only for that bundle and removed afterwards.
- **Pipeline**: roblox3d has a `platform` stage after `qa` (`tools/platform_check.py`, `--size` for 2K exports). The caption-zone test needs a captions-off render at final QA (`docs/ROBLOX_STYLE_WORKFLOW.md`, Platform QA). The detector now ignores scattered codec-noise rows.
- **Loudness** per track and **Roblox_Studio MCP entry removal**: see section 0.

UNFINISHED (not started unless noted):
- **PoC editorial findings** (critic REVISE): M2 cut rate, M3 hook, M4 shoe silhouette / caption over shoes, M5 ambiguous dog line, M6 pace, m1-m6 (bed and joins, worried decal, shirt colour in hallway, shoes in bottom 20%). These are carried into the Track B prototype rather than re-cut in the 12.5 s PoC.
- **Track B prototype** `productions/trackb-proto1/` ("The Late Book", original fiction): script, brief, storyboard (61 shots, mean 1.36 s), voice segments (7: Omar narrator, Lena as Mom) and COST.md written. Voice generated (see below). Then: Blender assets (bedroom and library sets, Book rig, 11 humanoid + 11 book clips, decals), scene, render, QA, platform, critic.
- **Track A prototype** `productions/tracka-proto1/` ("The Bounty That Bred Rats", 1902 Hanoi rat-tail bounty, 3 sources in SCRIPT.md): script, brief, storyboard (26 shots), 5 voice segments (narrator voice not chosen yet), COST.md. Voice generated (see below); SFX all local. Then: cartoon3d build (`src/videos/<name>/`), audio, render, QA, critic.
- Tool follow-ups: `tools/review_kit.py` PyAV crash; a subject-present check in `scripts/short_qa.py`.
- **Voice DONE for both prototypes** (user approved the cost, 2026-12-05): spent 6,065 credits (Track A auditions 528 + narration 2,266; Track B 3,380); **18,897 / 40,000 remaining**. Track A narrator Miles (`wL5XZMjDi4k4GNoG3ZFW`, audition in `productions/tracka-proto1/voice/AUDITION.md`): 58.7 s, 3.61 w/s. Track B Omar + Lena: 83.0 s, 3.90 w/s (tempo 1.45; listen before final, fallback 1.38). Both: no pause over 0.25 s, transcribe-back clean. New tools: `tools/el_takes.py` (store and pick MCP takes in the sha1 cache), `tools/voice_assemble.py` (gap trim + tempo + re-timed MCP words). Records: `voice/VOICE.md` in each production.
- **Track A status (2026-12-05 09:20)**: picture built (27 shots, 1775 frames, `productions/tracka-proto1/PICTURE_NOTES.md`); audio done (`audio/ratbounty_audio.py`, mix -14.1 LUFS / -2.5 dBTP, local SFX + original score); first full render `out/tracka-proto1/final.mp4` FAILED QA on picture: blank/subject-less frames at f299, f532-535+, f599, f898-899, f1199 and fully static holds (shot 9 f475-529 and 5 shorter). Sent back to the animator; then re-render with `produce.py tracka-proto1`. QA tool change: `scripts/short_qa.py` accepts `mask_band` (caption rows excluded from motion/pop/frozen; opt-in, Golf unchanged) and treats `inner_cuts` as planned cuts.
- **Track B status**: picture agent interrupted twice (usage limit, then process restart); resumed. scene.py, kit extensions (book.py, fx.py, props.py), decals and TrackB30/60 exist; stills/notes pending.
- **Picture IN PROGRESS** (animator agents, 2026-12-05): Track B `scene.py` + `src/videos/trackb/` (TrackB30/60); Track A `src/videos/ratbounty/` (RatBounty, 1080x1920 with captions). Then: audio scripts, render, QA, platform (now also a cartoon3d stage), critic.

## 1. Goal
Turn this folder into a reusable, agent-team video workflow for original vertical Shorts with two reference tracks:
- **Track A**: Ricks Clips, stickman explainers.
- **Track B**: SloppyJoe, blocky-avatar ("Roblox-style") stories.

Each track gets one finished, validated prototype. Constraints from the user's brief:
- Model routing as specified.
- Bounded review loops with an independent Opus xhigh critic.
- A Harness²-inspired improvement loop.
- No voice cloning, original content only, install on D: only, pinned package versions.

**Latest user preference (2026-12-04), which overrides earlier plans:** make blocky-avatar shorts with **Blender** (characters, rigs, clips, sets, cameras) plus **three.js inside Remotion** (main renderer). Eevee renders are an optional per-shot route. Use **the user's existing ElevenLabs MCP connection** for narration, character voices and SFX. Use no other voice provider. Use existing sound assets where the MCP doesn't fit. **Roblox Studio and its MCP are not used in this project** (user decision, 2026-12-04), not even as a fallback; the old audit is archived in `docs/ROBLOX_STUDIO_SETUP.md`.

## 2. State when stopped
- Nothing is running. The research agents have finished and their findings are saved (section 5). There are no background shell tasks. The Roblox playtest is stopped and the place is saved.
- 42 files are modified or untracked and **not committed** (last commit `98a3e31`). Commit only when the user asks.
- Current task: the 10-15 s proof of concept `productions/poc-roblox` ("Shoe Size", original). The 30 fps pipeline ran through every stage; **qa failed** on heuristics. Fixes are identified but **not applied** (section 7, step 1).

## 3. Decisions
- Track B renderer: Blender for authoring, three.js in Remotion for rendering, all five PoC shots on three.js. Reasons are in `docs/ROBLOX_STYLE_WORKFLOW.md`.
- One source of motion: clips baked per frame at 60 fps in Blender, exported as GLB plus camera.json. 30 and 60 fps renders sample the same keys.
- Voices (library voices, not cloned), model eleven_v4:
  - narrator "Omar", `kc6hJOK1QW8vVAVhpSh6`
  - mom "Lena", `roYauZ4bOLAKvVZTPLre`
  - eleven_v4 has no speed setting, so the narrator is sped up locally with atempo 1.10 in `voice/assemble.py`.
- Caption timing comes from the ElevenLabs MCP word timestamps (VERIFIED: `creative_get_flow_run_status` returns a `words` array per take). faster-whisper alignment is only the fallback.
- SFX: ElevenLabs `sfx` node (`eleven_text_to_sound_v2`) for character sounds; footsteps and thumps synthesized locally with `audio/sfx_gen.py`.
- Mix standard for this track: -17 LUFS integrated, true peak at or below -3 dBFS, SFX -6 dB under the voice.
- Track A (stickman): use the existing three.js + Remotion cartoon3d setup for the current look; Remotion 2D parallax only for the early-October flat look (research recommendation, INFERRED, medium confidence). No production started.

## 4. Completed and VERIFIED this session
**Foundation (earlier in the session)**
- git repo; baseline tag `baseline-pre-foundation`.
- `produce.py` with checkpoints, resume and chunk blank-checks.
- Golf regression PASS: PSNR min 47.8 dB, audio_corr 1.0.
- Interrupted-run resume PASS (`_selftest`).
- Model routing verified (`docs/MODEL_ROUTING.md`).
- Evidence store (`tools/evidence.py`).
- Workflow gates (`tools/workflow.py`) and rubric (`workflow/rubric.json`).

**Roblox Studio audit (ARCHIVED: the route is retired, do not use Studio or its MCP)**
- `Lighting.Technology` doesn't matter: the properties that supersede it, LightingStyle and PrioritizeLightingQuality, are writable.
- Frame-stepped capture recovered 120/120 frames (`tools/roblox/FrameStepper.lua`, `tools/roblox_assemble.py`).
- Resolution is the limit: the viewport is 688 px tall. Portrait or virtual display options are documented; none were applied.
- Details: `docs/ROBLOX_STUDIO_SETUP.md`, `tools/roblox_display.ps1`.

**PoC `poc-roblox`**
- Voice: 3 segments generated once and cached in `productions/poc-roblox/voice/takes/`. `voice.wav` is 11.54 s with 36 timed words (`words.json`).
- Blender kit and scene: build plus GLB export about 17-21 s. Eevee 1080x1920 at 16 samples takes about 1.1-1.3 s per frame.
- three.js route: stills match Eevee in motion and framing (`out/poc-roblox/compare.png`).
- Audio: `productions/poc-roblox/audio/mix.wav` at -17.1 LUFS, true peak -3.0 dBFS, 14 cues (`cues.md`). SFX sources are in `audio/sfx/SOURCES.md`.
- Pipeline run at 30 fps (`out/poc-roblox/r30/final.mp4`, 1080x1920, 375 frames, 12.5 s, AAC 48 kHz). Stage times:

| Stage | Time |
|---|---|
| voice_assemble | 1.4 s |
| scene | 16.6 s |
| audio | 7.2 s |
| bundle | 15.5 s |
| render (3 chunks of 150 frames, about 0.27 s per frame including Chrome start-up per chunk) | 99.5 s |
| mux | 2.0 s |
| qa | 7.1 s (failed) |
| whole run | 151 s |

- Resources during that run (`out/poc-roblox/bench.json`):
  - NVIDIA utilisation: mean 12.6%, peak 19%, no extra VRAM measured.
  - A different GPU adapter (LUID 0x00012f41) averaged 26% on the 3D engine.
  - INFERRED: Chrome/ANGLE renders on the AMD Radeon iGPU, not the RTX 2050.
  - The RAM delta (peak +403 MB) is unreliable: the system-wide baseline is noisy.
- QA findings, reviewed:
  - Silence 9.76-10.07 s is the natural pause after "dog"; fill it by moving boing 2.
  - Pops at frames 251-252 are the planned snap zoom in shot 3.
  - Pops at frames 226-228 are the 0.18 s shrug, too fast.
  - Loudness, black, white and frozen checks pass.

## 5. Research findings (saved; reference channels kept separate from our own assumptions)
**Track A: `research/track-a/`** (STYLE_GUIDE, VOICE_PROFILE, PRODUCTION_METHODS, SAMPLE, style.json, 7 breakdowns)
- Two formats:
  - Format 1: 33 videos, about 60 s narrated stories with round-headed, thin-limbed characters.
  - Format 2: 17 videos, about 12 s, third-party webcomic art over gameplay. **Do not use.**
- MEASURED:
  - Voice at 0 s, 201-231 wpm, almost no pauses.
  - Captions: one word, y 70.5%, 0.13-0.15 s ahead of the voice.
  - About -14 LUFS, bed 15-20 dB under the voice.
  - Cut rate varies by video (2.3-23.3 cuts/min).
- UNKNOWN: voice provenance and music versus ambience (no audio was listened to); the exact date of the look change in October.

**Track B: `research/track-b/`** (same set of files)
- MEASURED:
  - 132-168 s; hook "In my world, <rule>".
  - 108-152 cuts/min, 78-88% of cuts on a word start.
  - Captions: one lower-case word, y 67.9%, 0.06-0.07 s ahead of the voice.
  - Voice about 4.0 words/s, -17 to -18 LUFS, bed 12-13 dB under the voice.
- Held-out check: 3 of 3 rules held, apart from a looser narrator rule.
- INFERRED (medium): authored 3D scenes captured in real time from an engine. AI video is unlikely (rea-video's guess was checked against frames).
- UNKNOWN: the actual tool, how meshes are made, the voice source.
- v2jG2m8ipRQ is inaccessible.

Our PoC borrows only measured *format* traits (rule hook, one-word captions, pacing targets). It does not copy story, characters, art or voice.

## 6. Active configuration
- Preset `presets/roblox3d.json`; production `productions/poc-roblox/production.json`:
  - comp `PocRoblox30`, out `out/poc-roblox/r30`, frames 375
  - script, voice and critique stages skipped
  - `allowed_pops` `[]` (to update)
- Compositions `PocRoblox30` and `PocRoblox60` in `src/Root.tsx`; source `src/videos/pocroblox/PocRoblox.tsx`.
- Public assets: `public/poc-roblox/{scene.glb,camera.json,words.json}`.
- Blender 5.3 at `C:/Program Files/Blender Foundation/Blender 5.3/blender.exe`. Engine BLENDER_EEVEE; OptiX/CUDA see the RTX 2050.
- Pinned packages unchanged: remotion 4.0.290, three 0.175.0 and the rest.
- ElevenLabs:
  - Before this PoC: 25,478 characters (credits) remaining.
  - Spent: speech 380 + SFX 136, about 516.
  - Estimated remaining about 24,962 (INFERRED; re-check with `account_get_usage`).
  - Flow `H1us0RR1Ffzi32pyQ0pk`.
  - Each speech call makes 2 takes and each SFX call makes 4 variations (server defaults).
- Tools added: `tools/resource_monitor.py` (benchmark wrapper), `tools/roblox_*` (secondary).

## 7. Exact next steps (in order; do not redo completed stages, `produce.py` resumes)
1. Apply the identified QA fixes, then re-run `.venv\Scripts\python.exe -I produce.py poc-roblox`:
   - `blender/kit/clips.py` `shrug`: ramp 0.18 s to 0.25 s, for both `ease(t / 0.18)` and the fade-out.
   - `productions/poc-roblox/scene.py` `KID_LAYERS`: second `shoe_grow` start 10.09 to 9.82. `KID_FACES` worried switch 10.1 to 9.85.
   - `productions/poc-roblox/audio/poc_audio.py`: boing 2 at 10.07 to 9.80.
   - `src/videos/pocroblox/PocRoblox.tsx`: `receiveShadow = false` for meshes whose name contains `head` (removes the terminator line).
   - `production.json`: `allowed_pops` `[251, 252]`, after confirming the frames are still the snap zoom.
2. Look at the QA contact sheets and a few stills before claiming success.
3. 60 fps benchmark: copy production.json to a 60 fps variant (comp `PocRoblox60`, frames 750, `comp_fps` 60, `shots_json` `{prod}/shots_60.json`, out `out/poc-roblox/r60`). The simplest way is `produce.py poc-roblox --out ...` after changing the vars. Run it under `tools/resource_monitor.py` and compare with 30 fps.
4. Blender route benchmark: `blender -b --factory-startup --python productions/poc-roblox/scene.py -- --render 30 public/poc-roblox/blender30` (then 60). Time it, and compare quality with `--route blender` via inputProps.
5. Resume check on the three.js route: start the render, kill it after chunk 1, re-run, and compare with the clean render using `tools/compare_videos.py` (expect identical or PSNR at least 40 dB).
6. GPU: confirm which adapter Chrome uses (chrome://gpu in the same Chrome, or Windows Graphics settings set to "High performance" for chrome.exe, which is a user step). Re-benchmark if switched.
7. Write the PoC report (render time, GPU/RAM, visual issues, manual steps). Then run the technical-validator and final-critic (roblox profile) agents on `final.mp4`.
8. Then the Track B prototype (full length) and the Track A prototype, following `produce-short`, both with critic loops and the workflow-improvement validation.

## 8. Blockers and items for the user (none blocks steps 1-5)
- Optional: let Chrome use the RTX 2050 (Windows Settings, System, Display, Graphics, add chrome.exe, set High performance). Effect unmeasured.
- Resolved 2026-12-04: the user retired the Roblox Studio route (no fallback). Studio and its MCP are not used.
- Delete `D:\yt-test` manually (a safety check blocked it).
- Decide when to commit the 42 changed files.
- Security: no cookies or credentials are in the repo. `.gitignore` excludes cookies, .env, keys, media and evidence media. Never write MCP server API keys into project files.
