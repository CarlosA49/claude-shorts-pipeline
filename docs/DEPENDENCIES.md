# Dependency and tool report (2026-12-04)

Host: Windows 11 Home 10.0.26200, Ryzen 5 7535HS, 23 GB RAM, RTX 2050 + Radeon iGPU. Disks: C: 14 GB free (do not install there), D: about 58 GB free.

## Already available
| Tool | Version / location | Used for |
|---|---|---|
| Node.js + Remotion 4.0.290, three 0.175.0 (pinned) | project `node_modules` | house renderer (cartoon3d), 2D stickman renderer (Remotion/React/SVG, no new packages) |
| Google Chrome | `C:/Program Files/Google/Chrome` | Remotion rendering with `--gl=angle`. Remotion's downloaded headless shell fails WebGL shader validation on this machine, so do not use it for 3D. |
| ffmpeg / ffprobe | winget | everything media |
| yt-dlp 2026.10.26 | reverse-video venv (`-m yt_dlp`), with `--js-runtimes node` | evidence downloads (Deno is not installed; node works). `yt-dlp-ejs` was added to the reverse-video venv on 2026-12-04 to solve YouTube's "n challenge". Without it some formats are missing. |
| Python 3.12 project venv | `.venv` (numpy, scipy, Pillow) | pipeline, audio, QA, tools |
| reverse-video skill + venv | `D:\ClaudeSkills\reverse-video` (faster-whisper, torch CPU, Demucs, AST/CLAP) | measure, transcripts, stems, listening |
| claude-video "watch" | `D:\ClaudeSkills\claude-video` @ 03ceb42 (MIT) | timestamped frames (local engine) |
| rea-video | `D:\ClaudeSkills\rea-video` @ edc5a28 (Apache-2.0), venv with `[ocr]` | shot-by-shot breakdown, VIDEO.md (tools-only mode) |
| Harness² | `D:\ClaudeSkills\harness2` @ 6868817 (Apache-2.0), venv | **blocked on Windows** (see INTEGRATIONS.md) |
| ElevenLabs MCP (claude.ai connector) | starter plan, 25,478 of 40,000 characters left this month (resets around 2026-12-26) | voices, narration |
| Roblox Studio + StudioMCP | `%LOCALAPPDATA%\Roblox\Versions\version-7f4fdf0456f844a4` (0.749) | **not used**: route retired by the user on 2026-12-04, no fallback |
| OBS Studio | `D:\Program Files\obs-studio` | not needed |
| Rojo + Studio plugin | `%LOCALAPPDATA%\Programs\Rojo` | not used (Studio route retired) |
| Blender 5.3 | `C:\Program Files\Blender Foundation\Blender 5.3` | Track B characters, rigs, clips, sets and cameras (`blender/kit/`, headless `blender -b`); Eevee for individual shots |
| Forma 0.4.5 (`forma-3d` npm, WASM CLI + MCP), GPL-3.0-or-later | `D:	oolsorma-0.4.5` (local npm install, exact pin; no Windows release binary and no Rust toolchain, so not the native build) | static meshes for Track B and other roblox3d productions: props, set pieces, rigid character parts (`tools/forma_build.py`, `blender/forma_bridge.py`, `docs/FORMA.md`). Not used for rigs, animation, textures or rendering. |
| Docker Desktop | installed, engine stopped | possible Linux host for the Harness² demo (optional) |

## Required now
Nothing beyond the above for Foundation, research and Track A.

## Optional
- A Gemini API key would add claude-video's Gemini engine and rea-video's VLM shot judgments. Not used, to keep evidence local and free: shot judgments come from our own agents viewing the frames.
- WhisperX for claude-video: skipped, because faster-whisper from reverse-video covers transcripts.
- Docker Desktop running, to try the Harness² demo in a Linux container.
- Blender MCP add-on: not needed, because the kit runs headless (`blender -b`). If live-session control is ever wanted, update it with `uvx mcp-for-blender install-addon`.

## Blocked by manual setup
- None. (The Roblox Studio setup from earlier on 2026-12-04 is retired and not used.)

## Bot check fallback
YouTube sometimes answers "Sign in to confirm you're not a bot". `evidence.py fetch --cookies-from-browser edge` (or env `EVIDENCE_COOKIES_BROWSER`) retries with your browser session, read locally. You authorized this on 2026-12-04. That browser must be closed, because Chromium locks its cookie database. No cookie file is written, and cookie files are gitignored.

## Housekeeping notes
- Test download left in `D:\yt-test` (38 MB); a safety check blocked my cleanup. Delete it manually.
- The uv cache for these installs is `D:/uv-cache` (set via `UV_CACHE_DIR`).
