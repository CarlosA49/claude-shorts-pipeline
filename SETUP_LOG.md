# Setup log: Youtube shorts workspace

Date: 2026-12-04. This is what was installed and fixed, and what's still open.

## 1. Skills installed

| Skill | Source | Real location | Shortcut Claude Code reads |
|---|---|---|---|
| `reverse-video` | github.com/kelano86/reverse-video | `D:\ClaudeSkills\reverse-video` | `%USERPROFILE%\.claude\skills\reverse-video` (junction) |
| `cartoon-3d-short` | github.com/mromidev/claude-animated-shorts | `D:\ClaudeSkills\cartoon-3d-short` | `%USERPROFILE%\.claude\skills\cartoon-3d-short` (junction) |

The README of claude-animated-shorts names the skill folder `cartoon-3d-short`, so it's installed under that name.

I read both repos before installing. The only network calls in their code are model downloads (Hugging Face, opencv_zoo) and yt-dlp video fetching.

A junction is a folder shortcut: it takes no space on C:, and the files live on D:.

## 2. reverse-video setup

- Your existing tools were already enough: git, uv, ffmpeg, Node and Python 3.12.
- I created a Python 3.12 environment at `D:\ClaudeSkills\reverse-video\.venv` and installed its packages with CPU-only torch, as the README says.
- All four models are downloaded, and the health check (`scripts/doctor.py`) passes:

| Model | Location |
|---|---|
| Whisper medium | `%USERPROFILE%\.cache\huggingface\hub` (you already had it from Nov 19) |
| AST audio tagger | `D:\huggingface-hub\models--MIT--ast-finetuned-audioset-10-10-0.4593` |
| CLAP | `D:\huggingface-hub\models--laion--larger_clap_general` |
| Demucs | `D:\huggingface-hub\models--adefossez--HTDemucs` |
| YuNet face model | `D:\reverse-video-cache` |

Each D: model folder has a junction at its usual place in `%USERPROFILE%\.cache\...`.

**Problem: the first CLAP download failed.** C: ran out of space partway, and the health check wrongly reported the model as "ok".
- Fix: I deleted the partial file and downloaded again straight to D:, with `HF_HUB_DISABLE_XET=1` (the xet downloader had crashed with "memory allocation failed").

## 3. cartoon-3d-short setup (Remotion project in this folder)

What I created in `Youtube shorts\`:

| Path | Contents |
|---|---|
| `package.json`, `tsconfig.json`, `.gitignore` | Project files |
| `src/index.ts`, `src/Root.tsx` | Register the `BridgeShort` composition (1080x1920, 30 fps) |
| `src/videos/bridge/` | The full source of the example short "The Bridge That Fell for a Song" |
| `scripts/` | Helpers: `bridge-stills.mjs`, `sbs_sheet.py`, `short_qa.py`, `bridge_shots.py`, `bridge_merge.py` |
| `audio/` | Sound synthesis and mixing scripts: timeline, sfx, music, instruments, dsp, mix |
| `.venv/` | Python 3.12 with numpy, scipy, pillow, for the audio and helper scripts |
| `public/bridge/kenney/` | 26 Kenney CC0 models plus `Textures/colormap.png` |
| `SCRIPT_example.md` | The example script from the skill |

The Kenney models come from the packs you downloaded: Nature Kit and Fantasy Town Kit. City Kit Suburban isn't used.

The npm cache for this project is `D:\npm-cache`.

I set the user environment variable `REMOTION_TMP=D:/remotion-tmp`. Every Remotion render copies `public/` to a temp folder, so this keeps those copies off C:.

**Problem: with the newest packages, every frame rendered as a blank sky colour.**
- Cause: three.js 0.187 threw shader errors (VALIDATE_STATUS) and lost the WebGL context.
- Fix: I pinned the versions the skill's notes say it was built on. TypeScript 7 broke that Remotion version's bundler, so TypeScript is pinned to 5.8.3.

| Package | Version |
|---|---|
| remotion and @remotion/* | 4.0.290 |
| three | 0.175.0 |
| @react-three/fiber | 9.1.2 |
| @react-three/postprocessing | 3.0.4 |
| postprocessing | 6.37.2 |
| typescript | 5.8.3 |

**Result:** stills from five shots render correctly: soldiers, bridge, town, the playground swing and the river.

`npx tsc` reports a few TS2322 errors in `Bridge.tsx`. They come from the original template and don't affect rendering.

## 4. Moved from C: to D:

My first install went to C:, which is what the READMEs say by default. You asked for D:, so I moved everything:
- both skills, including the Python environment
- the AST, CLAP and Demucs models
- the face model

C: went from about 450 MB free to about 1.2 GB. I also deleted the temporary repo clones from C:.

## 5. Still open (needs you)

1. **Delete `D:\kenney-extract`** (about 15 MB of unpacked zips). A safety check stopped me from deleting it.
2. **Clear the uv package cache** (`%USERPROFILE%\AppData\Local\uv\cache`, 12.4 GB). It still has C: copies of the reverse-video packages. Cleaning it failed because another program was using it, probably an MCP server.
   - Close other Claude sessions, then run `uv cache clean`.
   - Optionally, set `UV_CACHE_DIR` to a folder on D: for future downloads.
3. **Optional: move the old Hugging Face cache** (`%USERPROFILE%\.cache\huggingface`, about 37 GB, including Whisper) to D:. This is the biggest space win on C:. Ask Claude to do it.
4. **Clean the Remotion temp folder now and then.** `D:\remotion-tmp` grows by about 1.3 GB per render bundle. When nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders.

## 6. Next sessions

See `CONTEXT.md` for the working rules and the step-by-step plan for making a short.
