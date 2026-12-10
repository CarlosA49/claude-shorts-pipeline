# Claude Shorts Pipeline

An agent-driven workflow for making **55–70 second vertical YouTube Shorts**: true-story cartoon explainers where flat 2D characters act inside a colourful 3D world. A team of Claude Code agents writes the script, directs the voice, builds the picture, mixes the sound, renders, checks the result, and critiques it. One resumable Python command runs the mechanical stages.

Everything renders locally: **three.js inside Remotion** for the picture, **Blender** (headless) for the blocky-avatar characters and sets, and synthesized SFX and music in Python. The only paid service is the **ElevenLabs** narration, called through its MCP connector.

> Built and tested on Windows 11 (Ryzen 5 / RTX 2050). Some docs and tools still contain Windows paths (`D:\...`). Change them to match your machine.

---

## How it works

```
 idea ──► script ──► voice ──► picture ──► audio ──► bundle ──► render ──► mux ──► qa ──► platform ──► critique
          (agent)   (agent)    (agent)     (cmd)     (cmd)     (chunks)   (cmd)   (cmd)    (cmd)       (agent)
```

1. **Production manifest.** Each short lives in `productions/<slug>/production.json`. The manifest names a **preset** (`presets/*.json`), which lists the stages, their order, default variables and the commands to run.
2. **`produce.py`** walks the stages. It runs `cmd` stages itself, renders in resumable `chunks`, caches every finished stage, and **stops at an `agent` stage**, so that Claude can do the creative work there. Run the same command again and it picks up where it stopped.
3. **Agents** (`.claude/agents/`) own the stages. Each file sets its model and effort.

   | Agent | Job |
   |---|---|
   | `story-writer` | Hook, sourced true story, narration, storyboard |
   | `audio-director` | ElevenLabs narration, word timings, SFX, music, mix |
   | `animator` | Characters, staging, cameras, captions (three.js / Blender) |
   | `producer` | Bundling, chunked render, mux, export |
   | `technical-validator` | Specs, loudness, black/frozen frames, caption sync |
   | `final-critic` | Independent PASS / REVISE review of the exported video |
   | `architect` | Escalation after two failed fix attempts |
   | `reference-analyst` | Breaks down reference videos into a style guide |
   | `workflow-improver` | Proposes and tests one workflow change against a baseline |
   | `utility-clerk` | Cheap text chores |

4. **Quality gates.** Before a full render you check preview stills. `scripts/short_qa.py` and `tools/platform_check.py` check the export (duration, resolution, loudness, Shorts UI overlay zones). The `final-critic`, which is never the agent that made the video, then returns a verdict with timestamps. Fixes have a fixed budget, and the stopping rules are in the `produce-short` skill.
5. **Learning loop.** `workflow/` holds the rubric, lessons learned, an ElevenLabs character budget and ledger, and experiment records. Workflow changes are tried against a recorded baseline (`baselines/golf/`) before they are adopted.

### Presets

| Preset | Look | Extra stages |
|---|---|---|
| `cartoon3d` | Flat "bean-head" ink-outlined cards in a painted 3D world (house style, "Track A") | – |
| `roblox3d` | Blocky avatars built and animated in Blender, rendered in three.js ("Track B") | `voice_assemble`, `forma` (static meshes), `scene` (Blender → GLB + camera.json) |

---

## Repository layout

| Path | What |
|---|---|
| `produce.py`, `pipeline/` | Stage runner, caching, chunked render, checks |
| `presets/` | Stage lists per style |
| `productions/<slug>/` | Per-short sources: `SCRIPT.md`, `narration.txt`, `STORYBOARD.md`, `shots.json`, audio script, critique notes, `PUBLISH.md` (title and description) |
| `src/videos/<name>/` | Remotion + three.js scene for each short (`story.ts` shots and cameras, `build.ts` world, `cast.ts` characters) |
| `src/Root.tsx` | Registers every composition |
| `blender/` | Headless kit for blocky characters, rigs, clips, sets; `make_textures.py` draws faces and props |
| `audio/` | DSP, synthesized instruments, SFX generator, music, mix |
| `scripts/`, `tools/` | Stills, QA, platform check, caption-zone stills, voice tools, evidence fetcher |
| `.claude/agents/`, `.claude/skills/` | Agent definitions; `produce-short`, `critique-short`, `elevenlabs-voice` skills |
| `skills/shorts-producer/` | Interactive one-question-at-a-time script producer (install into `~/.claude/skills/`) |
| `workflow/`, `baselines/` | Rubric, lessons, budget, experiments, regression baseline |
| `docs/` | Handoff notes, model routing, dependencies, Blender-style workflow |
| `public/` | Runtime 3D assets (Kenney CC0 models, generated GLBs) |

**Not included:** rendered videos, audio, review stills, and the reference-video research (`research/`, `evidence/`). That research studied other creators' videos, so it stays private. Run the `reference-analyst` agent to build your own.

---

## Requirements

- **Node.js 20+** and **Google Chrome**. Remotion renders through Chrome with `--gl=angle`. Its downloaded headless shell may fail WebGL.
- **Python 3.12** with `numpy`, `scipy` and `Pillow`.
- **ffmpeg / ffprobe** on `PATH`.
- **Claude Code**, for the agents and skills.
- **ElevenLabs MCP connector**, for narration. It uses your own account; no key is stored in this repo.
- Optional: **Blender 5.3** (for `roblox3d`), **Forma** (static meshes), and the [`reverse-video`](https://github.com/kelano86/reverse-video) skill (reference teardowns).

> ⚠️ **Keep the pinned versions.** Use remotion/@remotion/* 4.0.290, three 0.175.0, @react-three/fiber 9.1.2, @react-three/postprocessing 3.0.4, postprocessing 6.37.2 and typescript 5.8.3. Newer three.js renders blank frames, and TypeScript 7 breaks the bundler. Don't run `npm update`.

## Setup

```bash
git clone https://github.com/CarlosA49/claude-shorts-pipeline
cd claude-shorts-pipeline
npm ci
python -m venv .venv
.venv/Scripts/pip install numpy scipy pillow        # macOS/Linux: .venv/bin/pip
npx tsc --noEmit                                    # should print nothing
```

Copy `skills/shorts-producer` to `~/.claude/skills/` if you want the interactive producer.

---

## Usage

### A. Let Claude run it (recommended)

Open the folder in Claude Code and say:

```
make a short about <topic>          # or: /produce-short
resume <slug>
```

The `produce-short` skill scaffolds the production, sends each stage to the right agent, runs `produce.py` between stages, and stops at the critic's verdict.

To script a short first, without rendering it, type `shorts producer`. It asks one question at a time (length → topic → narration → style → shot prompts → titles) and writes to `productions/<slug>/`. Type `RENDER` at the end to hand it to the pipeline.

### B. Drive the pipeline yourself

```bash
python -I produce.py --new my-short --preset cartoon3d   # scaffold
python -I produce.py my-short --dry-run                  # what would run
python -I produce.py my-short                            # run until the next agent stage or failure
python -I produce.py my-short --status                   # stage states, timings, errors
python -I produce.py my-short --only qa                  # run one stage
python -I produce.py my-short --from render --force render
python -I produce.py my-short --var rerender=120-260     # re-render only chunks touching these frames
```

Useful one-offs:

```bash
npm run studio                                                   # live preview
COMP=GolfShort node scripts/bridge-stills.mjs out/golf/x_ 100,400 0.5   # test stills
python -I scripts/short_qa.py out/<slug>/final.mp4 out/<slug>/qa out/<slug>/shots.json
python -I tools/platform_check.py out/<slug>/final.mp4 --fps 30 --out out/<slug>/platform
```

Final 2K export: `npx remotion render src/index.ts <Comp> out/<slug>/video.mp4 --codec h264 --crf 16 --scale 1.3333`, then mux the mix in with ffmpeg (`-map 0:v:0 -map 1:a:0`), because Remotion writes a silent audio track.

### Making a new short by hand

1. Pick one surprising **true** story with a visible cause and effect, and put the sources at the top of `SCRIPT.md`.
2. Write about **3.7 words per second**, 55–70 s. The beats: hook → setting → escalation → snap → explanation through an everyday analogy → consequence → callback twist.
3. Make the voice (`voice.wav` and `words.json` with word timings).
4. Copy `src/videos/bridge/` to `src/videos/<name>/`, register the copy in `src/Root.tsx`, and edit `story.ts` and the world and cast files.
5. Lock the picture timing, then generate SFX and music with `audio/`, ducked under the voice.
6. Check stills, render, run QA and the platform check, and then the critic.

---

## Tips learned the hard way

- **Always look at a still before you trust a render.** A flat sky-blue frame (`#cfe3f2`) means the 3D canvas failed.
- A dolly toward a far look point drives the lens into the actors. Use `zoom` for long holds.
- Billboard cards always face the camera. To show a character from behind, cut and switch the card to `back: true`.
- Objects that cross the frame fast need a short path near the lens, or they appear for only a few frames.

---

## Credits

- Built from the template of the **`cartoon-3d-short`** skill by **Mr omi** (MIT). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Kenney** 3D models (CC0): https://kenney.nl
- Reference teardowns: [`reverse-video`](https://github.com/kelano86/reverse-video) by FreshStack (MIT), used as an external tool and not included here.

## Contributors

- [**CarlosA49**](https://github.com/CarlosA49): creator and director
- **Claude** (Anthropic, via Claude Code): co-author of the pipeline, agents, tools and documentation

## License

[MIT](LICENSE). Stories, characters and voices made with this pipeline should be original. Do not publish other creators' frames or content.
