# External integrations: versions, licenses, status (2026-12-04)

| Repo | Commit (date) | License | How integrated | Status |
|---|---|---|---|---|
| bradautomates/claude-video ("watch" skill v0.3.2) | 03ceb42 (2026-09-25) | MIT | Cloned to `D:\ClaudeSkills\claude-video`. `tools/evidence.py watch` runs `skills/watch/scripts/watch.py` with `--engine local --no-whisper` on the cached `video.mp4`. | **Working.** Tested on ae_MKfVpmz0: 100 scene-aware frames at 720 px with timestamps in 16 s. No Gemini key, so the engine is local. Transcripts come from reverse-video's faster-whisper, not WhisperX, which is untested on Windows. |
| JuneYaooo/rea-video | edc5a28 (2026-12-04) | Apache-2.0 (in `pyproject.toml` and `LICENSE`) | Cloned to `D:\ClaudeSkills\rea-video` with a Python 3.12 venv and `.[ocr]`. `tools/evidence.py rea` runs `rea-video --lang en decompose --no-vlm --no-stems --ocr-lang en`. | **Working.** The first run (with its own stems) failed under parallel load with "OpenBLAS … Memory allocation still failed". With thread caps and `--no-stems` it produced `VIDEO.md`, `breakdown.json`, `report.html` and a storyboard for ae_MKfVpmz0: 172 shots, verdict "AI video 57% / 3D 40%", confidence 0.53. No VLM key, so its production-method calls are measured hypotheses that our analysts check against the frames. |
| google-research/harness2 | 6868817 (2026-11-01) | Apache-2.0 | Cloned to `D:\ClaudeSkills\harness2` and installed with no extras. | **Not operational here.** The offline demo fails on Windows with `ModuleNotFoundError: fcntl` (`harness2/core/schedule.py:311`). It's POSIX-only and its executors are OpenCode and Codex, not Claude Code. We use a clearly labelled Harness²-inspired loop instead (`workflow/README.md`). Possible later: run the demo in a Linux container (Docker Desktop is installed but stopped), or write a Claude Code `Substrate` adapter (separate project). |
| reverse-video (existing skill) | installed copy at `D:\ClaudeSkills\reverse-video` | see its LICENSE | `tools/evidence.py fetch/measure/strips` call its scripts. The store folder uses its work-folder layout. | **Working.** measure took 844 s on a 160 s video under load (Whisper and Demucs on CPU). |

## One evidence store
`evidence/store/<video-id>/` holds every tool's output for a video, and `evidence/index.json` records which steps are cached and the tool versions. A step is skipped when its output exists, so no tool downloads or processes the same video twice. Media, frames, transcripts and on-screen text are gitignored because they are third-party material; only metadata, measurements and our own notes are committed.

## ElevenLabs MCP (claude.ai connector)
Tools found by discovery: `account_get_usage`, `creative_list_voices`, `creative_design_voice`, `creative_save_designed_voice`, `creative_generate_speech`, `creative_create_flow`, `creative_get_flow_run_status`, `creative_get_model_guide`, `creative_get_model_schema`, `creative_transcribe_audio`, plus the pronunciation-dictionary tools on the agent side.
- Authentication works (account read: starter tier).
- Balance: 25,478 characters left of 40,000.
- The procedure is in `.claude/skills/elevenlabs-voice/SKILL.md`. Usage is recorded in `workflow/ledger.jsonl`.
- No voice cloning of creators. Library or designed voices only.

## Forma (wrong-nebula/forma v0.4.5, GPL-3.0-or-later), added 2026-12-05
- Installed as `forma-3d@0.4.5` (exact) in `D:	oolsorma-0.4.5` with `npm install --cache D:/npm-cache --ignore-scripts`. Nothing on C:, no global install, no shell profile or client config changes.
- **CLI: integrated.** `tools/forma_build.py` (roblox3d `forma` stage) checks the version against the pin and builds with `--scene --strict --critique`.
- **MCP: verified, not registered.** A stdio test of `forma-3d mcp` answered initialize / tools/list (4 tools: eval, inspect, tx, export) / tools/call eval. Registering it in a client edits client config, so ask the user first; snippet in `docs/FORMA.md`.
- Scope and gaps: `docs/FORMA.md` (static meshes only; Blender keeps rigs, animation, decals/textures, lights, cameras, Eevee).

## Roblox Studio MCP: NOT USED
The user retired this route on 2026-12-04, with no fallback. Do not call `Roblox_Studio` tools for this project. Blocky-avatar shorts use Blender (assets, animation) -> three.js in Remotion (render), Eevee for individual shots, and the ElevenLabs MCP for audio (`docs/ROBLOX_STYLE_WORKFLOW.md`). The `Roblox_Studio` server entry was removed from Claude Code's user config on 2026-12-05 at the user's request (backup: `%USERPROFILE%\.claude.json.bak-20261204-before-roblox-removal`); no other server was changed. Archived notes: `ROBLOX_STUDIO_SETUP.md`.
