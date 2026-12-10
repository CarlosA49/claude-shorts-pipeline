# Project context: Youtube shorts

This file is for Claude sessions working in this folder. For the full history, see `SETUP_LOG.md`.

## What this project is

A workspace for making vertical YouTube Shorts with three Claude Code skills:
- **`cartoon-3d-short`** makes 55-70 s animated story shorts: flat 2D characters in a colourful 3D world, rendered locally with three.js inside Remotion. The project in this folder is built from its template.
- **`shorts-producer`** is an interactive producer that asks one question at a time. It covers length, true-story topic ideas, a narration checked by `scripts/check_narration.py`, a style sheet, a reference-image prompt, one Flow/Veo prompt per shot, then titles and a description. It writes to `productions/<slug>/`. Typing RENDER at the end passes the script to `cartoon-3d-short`.
- **`reverse-video`** tears down any video (link or file) into a style bible: cuts, pacing, captions, colour, music, sound effects. It writes the results to `teardowns/<slug>/` in the current folder. Its `work/` subfolder holds someone else's video, so never publish it.

## DONE (2026-12-09): Track A batch of 5 shorts

All 5 (lead, emus, glider, pump, molasses) passed the final critic and are in `out/FINAL/`. Details and open majors: `docs/HANDOFF_TRACKA_BATCH.md`. Nothing committed yet.

## START HERE: session handoff (2026-12-05)

Read `docs/HANDOFF.md` first. It covers the goal, decisions, verified results versus assumptions, blockers and the exact next steps. The route for blocky-avatar ("Roblox-style") shorts is in `docs/ROBLOX_STYLE_WORKFLOW.md`.
- **Preferred route (user's decision):**
  - **Blender** for characters, rigs, clips, sets and cameras (`blender/kit/`, baked at 60 fps).
  - **three.js inside Remotion** as the renderer (GLB + camera.json). Eevee is optional per shot.
  - **The user's existing ElevenLabs MCP** for narration, character voices (with word timestamps) and SFX. Do not set up any other voice provider.
  - **Roblox Studio and its MCP are not used in this project** (user decision, 2026-12-04): no Studio fallback. Blender for assets and animation, three.js in Remotion for rendering, Eevee only for shots that need it, ElevenLabs MCP for audio. `docs/ROBLOX_STUDIO_SETUP.md` and `tools/roblox*` are an archived record only.
- **APPROVED BY THE USER (2026-12-06): both videos are the final versions. No further revisions** (Track B punch-in cuts and critic minors are closed). YouTube metadata: `productions/<slug>/PUBLISH.md`. See HANDOFF section 0h.
- **Status (2026-12-06, 03:30): BOTH PROTOTYPES FINISHED** (final critic PASS each; QA, platform and caption checks pass).
  - Track A: `out/FINAL/TrackA_The-Bounty-That-Bred-Rats_FINAL.mp4`
  - Track B: `out/FINAL/TrackB_The-Late-Book_FINAL.mp4`
  - Earlier exports are in `out/<slug>/earlier_versions/`. `out/<slug>/final.mp4` is the pipeline working copy, overwritten by every render.
  - No ElevenLabs calls: audio cached. All work through the approval is committed (2026-12-06). Default renderer: three.js.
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
- **Efficient workflow (since 2026-12-06; audit and evidence in HANDOFF section 0g):**
  1. Before any full render, run a preview gate: three.js stills of the changed shots plus chunk-boundary stills.
  2. For shot-local fixes, render with `produce.py <slug> --var rerender=A-B,...`. Kept chunks are verified by one still each. Render in full after global edits (captions, grade, lighting).
  3. For the caption zone, run `tools/caption_zone_stills.py`. No captions-off renders.
  4. After any mix change, run `tools/word_clearance.py` (report only).
  5. The critic does one full independent review per track, then targeted rechecks (the findings plus the changed frame ranges). Never run two Opus critics at once.
  6. Give agents focused prompts: one track, file:line pointers, pasted excerpts of the findings.
  7. Keep tool output concise (tail/grep, offset/limit reads).
- Tools: `produce.py --var KEY=VALUE` for variant runs; `tools/route_compare.py` (three.js vs Eevee, captions off); `tools/platform_check.py` (platform specs, duration, overlay zones; also the roblox3d `platform` stage).
- Commit only when the user asks.

## Agent-team workflow (since 2026-12-04)

- **Entry point:** `.venv\Scripts\python.exe -I produce.py <slug>`, plus `--status`, `--dry-run`, `--from`, `--only`, `--force`, `--out`, and `--new <slug> --preset <p>`. Re-running the same command resumes a run.
- **Orchestration skill:** `produce-short`. It covers the full reviewed production for the `stickman` (Track A), `roblox` (Track B) and `cartoon3d` presets.
- **Agents:** `.claude/agents/` (model and effort in each file's frontmatter). Verified routing is in `docs/MODEL_ROUTING.md`.
- **Evidence store:** `tools/evidence.py`, writing to `evidence/store/<video-id>/` (gitignored media).
- **Research:** `research/track-a/` (Ricks Clips) and `research/track-b/` (SloppyJoe). Keep the two tracks separate.
- **Rubric, lessons, experiments, rollback:** `workflow/` (see `workflow/README.md`; the improvement loop is Harness²-inspired, not Harness² itself).
- **Baseline:** `baselines/golf/` plus the git tag `baseline-pre-foundation`.
- **Setup and limits:** `docs/DEPENDENCIES.md`, `docs/INTEGRATIONS.md`.
- **Forma (modelling only):** `docs/FORMA.md`; sources in `<prod>/forma/*.forma`, built to `<prod>/forma/out/`, imported by `blender/forma_bridge.py`.
- **Blocky-avatar route:** preset `presets/roblox3d.json`, kit `blender/kit/`, compositions `PocRoblox30` and `PocRoblox60` (`src/videos/pocroblox/`), Blender 5.3 at `C:/Program Files/Blender Foundation/Blender 5.3/blender.exe`, benchmark wrapper `tools/resource_monitor.py`.

## Rules

- **Install on D:, never C:.** C: has about 1 GB free. If a README defaults to the home folder, install on D: and make a junction instead.
  - Skills: `D:\ClaudeSkills\<name>`, junctioned to `%USERPROFILE%\.claude\skills\<name>`.
  - Hugging Face models: `D:\huggingface-hub\<models--x--y>`, junctioned into `%USERPROFILE%\.cache\huggingface\hub`.
  - npm: `npm install --cache D:/npm-cache`.
  - Remotion temp: `REMOTION_TMP=D:/remotion-tmp` (already set as a user environment variable).
  - Model downloads: set `HF_HUB_DISABLE_XET=1`.
- **Keep the package versions pinned:** remotion and @remotion/* 4.0.290, three 0.175.0, @react-three/fiber 9.1.2, @react-three/postprocessing 3.0.4, postprocessing 6.37.2, typescript 5.8.3.
  - Newer three.js renders blank frames. TypeScript 7 breaks the bundler.
  - Never run `npm update` or upgrade these packages without rendering a test still afterwards.
- **Python:** use `.venv\Scripts\python.exe -I` in this folder for `audio/` and `scripts/`. reverse-video uses its own environment at `D:\ClaudeSkills\reverse-video\.venv`.
- **Look at stills before claiming a render works.** A blank sky-colour frame (#cfe3f2) means the 3D canvas failed.
- **Story, characters and voice are always original.** The skill's reference frames are for studying the look only. Never publish them or copy their content.

## Key paths

| Path | What |
|---|---|
| `src/Root.tsx` | Registers compositions: `BridgeShort`, `GolfShort` |
| `src/videos/bridge/` | Example short, and the template to copy for new shorts |
| `src/videos/golf/` | Second short, "Why Golf Balls Are Covered in Holes" (seaside links, swings, back-view cards, ball flights) |
| `productions/<slug>/` | shorts-producer output per short: SCRIPT, narration, PROMPTS, PUBLISH, RENDER_NOTES, `voice/`, `audio/` |
| `public/bridge/kenney/` | Kenney CC0 3D models plus `Textures/colormap.png` |
| `scripts/bridge-stills.mjs` | Renders test stills (`COMP=<Comp>` picks the composition, default `BridgeShort`). Expects Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe` |
| `audio/` | Sound effects, music and mix scripts (bridge timeline; other shorts import `dsp`, `instruments`, `sfx_gen` from here) |
| `out/` | Renders (gitignored) |
| `SCRIPT_example.md` | Example script format |

## Common commands

Run from the project folder.

- Test stills:
  ```
  COMP=<Comp> node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5
  ```
- Sound for a short: `.venv\Scripts\python.exe -I productions/<slug>/audio/<name>_audio.py` (golf: `golf_audio.py`) writes mix.wav, stems and cues.md.
- QA: `.venv\Scripts\python.exe -I scripts/short_qa.py out/<name>/final.mp4 out/<name>/qa out/<name>/shots.json`.
- Final 2K render:
  ```
  npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1.3333
  ```
  Then mux in the sound with `-map 0:v:0 -map 1:a:0`, because Remotion writes a silent audio track.
- Preview: `npm run studio`.
- Check reverse-video:
  ```
  %USERPROFILE%\.claude\skills\reverse-video\.venv\Scripts\python.exe -I %USERPROFILE%\.claude\skills\reverse-video\scripts\doctor.py
  ```

## Plan for upcoming sessions

**Scripting a new short (any route).** Load `shorts-producer` and follow its steps. Its output is either prompts for AI video tools, or (with RENDER) the input for the local render below.

**Making a new short.** Load the `cartoon-3d-short` skill and follow its `SKILL.md`. In order:
1. **Topic and facts.** One surprising true story with a visible cause and effect. Put the sources at the top of `SCRIPT.md`.
2. **Script.** About 3.7 words per second, 55-70 s. Beats: hook, setting, escalation, snap, "Luckily… / Unluckily…", the explanation through an everyday analogy, the consequence, and a callback twist.
3. **Voice.** Make `voice.wav` and `words.json` (word timings). Fix the timings by hand. Golf route: ElevenLabs MCP (`eleven_v4`, voice "Clark"), pauses tightened with `voice/tighten.py`, timings from faster-whisper via `voice/align.py` (reverse-video venv).
4. **Shot plan.** Copy `src/videos/bridge/` to `src/videos/<name>/`, register the new composition in `src/Root.tsx`, and edit `story.ts` (shots, cameras, crossfades, depth of field).
5. **World and characters.** Edit `build.ts`, `paint.ts`, `lights.ts`, `toon.ts` and `cast.ts` for the new story.
6. **Sound.** Lock the picture timing first. Then use `audio/` to generate the sound effects and an original score, ducked under the voice. Standard mix: music +3 dB, SFX -6 dB, voice unchanged.
7. **Look checks.** Render stills and compare them side by side with `references/frames` using `scripts/sbs_sheet.py`.
8. **Final render** in 2K (1440x2560), plus QA with `scripts/short_qa.py`.

Skill defaults: no captions or labels in the video, English only, one steady voice tone.

**Camera lessons from the golf short.** A dolly toward a far look point moves the lens metres forward (onto the actors): use `zoom` for holds that look far away. Billboard cards always face the lens, so to follow a ball from behind the hitter, cut and switch the card to `back: true`. Things that cross the frame fast need a short path near the lens, or they show for only a few frames.

**Finished shorts.**
- Bridge: `out/bridge/` (2026-10-31).
- Golf: `out/golf/golf_final.mp4` (2026-12-04, 64.6 s, 2K, -15.4 LUFS, QA clean; the regression baseline). A BT.709 re-render with the fixed preset is in `out/golf-colour/final.mp4`. Known weak spots: shot 13 (champion off-screen, cup reads like a hat), shot 15 (champion looks standing; brief overlap).

**Studying a reference video.** Run `reverse <link>` (or several links from one creator), then use the teardown's `style.json` to guide a new short.

**Open housekeeping.** Offer these when relevant:
- `D:\kenney-extract` still needs deleting (the user's job; a safety check blocked it).
- The uv cache on C: (12.4 GB) needs `uv cache clean` while no uv process is running. Consider setting `UV_CACHE_DIR` to a D: folder.
- Offer to move the old Hugging Face cache (`%USERPROFILE%\.cache\huggingface`, about 37 GB) to D:.
- Clean `D:\remotion-tmp` bundle folders when nothing is rendering.
