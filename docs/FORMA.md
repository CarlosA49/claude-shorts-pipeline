# Forma evaluation and how we use it (2026-12-05)

**Verdict: PASS as a modelling tool for static meshes; NOT a Blender replacement.** Forma now builds props, set pieces and the rigid body parts of blocky characters. Blender stays for rigs, animation baking, face decals and image textures, lights, cameras, Eevee shots and the final glTF export. three.js in Remotion stays the renderer and the ElevenLabs MCP stays the audio source. Roblox Studio is not used.

## Verification and production use (re-checked 2026-12-05, about 21:00)
| Check | Result |
|---|---|
| Pinned install | `D:/tools/forma-0.4.5/package.json` pins `forma-3d` `0.4.5`; `forma.mjs --version` prints `forma 0.4.5`. `tools/forma_build.py` refuses any other version. |
| CLI in the pipeline | roblox3d `forma` stage (`tools/forma_build.py`), strict watertight checks on. Track B report: `out/trackb-proto1/forma_build.json`. |
| MCP | Registered in the project `.mcp.json` (only `forma`, no other servers touched). The server runs in Claude Code and a live `eval` call (scene, strict) returned OK, with watertight checks and genus. |
| Loads through three.js + Remotion | Test level: `FormaEval` routes F1/F2 (see Tests below). Production level: the Track B attic GLB is imported into `scene.py` and travels in `public/trackb-proto1/scene.glb` to the `TrackB30` render. |
| **Production assets that use Forma** | **Track B `productions/trackb-proto1/forma/attic.forma`**: the attic floor with the hatch opening cut by a boolean, a plank rim, two cardboard boxes, a trunk, and old books (11 parts, 6 instances). It replaces the kit's solid `attic_floor` slab, which hid the attic. Visible through the open hatch in s62 and s65. |
| Not Forma, and why | Track A: no modelled geometry (procedural three.js, Kenney CC0 models, 2D cards). Track B characters, the Book rig, face decals, textured props (signs, slips, covers), the animated hatch panel and padlock, lights and cameras stay in Blender (rigs, textures, animation: see Gaps). Existing kit sets and props are reused, not re-modelled. |

Before this re-check, Forma was installed and tested but **no production asset used it**. The attic is the first production use.

## What Forma is
- GitHub `wrong-nebula/forma`, GPL-3.0-or-later, release **v0.4.5** (2026-12-04). It is a headless polyhedral (watertight mesh) modelling engine with a small declarative language (Forma-Pipe), a CLI, an MCP server (4 tools: `eval`, `inspect`, `tx`, `export`) and a CPU-only preview renderer.
- Its README calls it a replacement for "headless Blender's 3D mesh modeling, boolean, and studio-preview workflow". Its own `ROADMAP.md` puts **character rigging, skinning, shape keys, animation retargeting, map baking** and a **headless PBR/EEVEE-style renderer** outside the core, as future separate companion apps.
- License note: we run Forma as a tool and do not distribute it or link it into our code. The GLBs we generate are our own scripts' output. (This is not legal advice.)

## Install (pinned, on D:)
- `D:/tools/forma-0.4.5/` holds a local npm install of `forma-3d@0.4.5` (exact pin in its `package.json`, installed with `--cache D:/npm-cache --ignore-scripts`). `node_modules/.bin/forma-3d --version` prints `forma 0.4.5 (WASM)`.
- Why WASM: the v0.4.5 release has Linux binaries only, and Rust/Cargo is not installed here. The setup guide says to ask before installing a toolchain. The WASM CLI runs everything we need. Per its docs, a native build would add filesystem `load()` and native `forma inspect`; we use neither.
- **CLI (used):** `tools/forma_build.py` runs `node D:/tools/forma-0.4.5/node_modules/forma-3d/bin/forma.mjs eval --scene --strict --critique --out X.glb --render X.png file.forma` and checks that the version equals the pin.
- **MCP (verified; registered in the project `.mcp.json` since 2026-12-05):**
  - A stdio test of `forma-3d mcp` answered `initialize` (serverInfo forma-mcp 0.4.5), `tools/list` (4 tools) and `tools/call eval`.
  - To add it to Claude Code, use command `node`, args `["D:/tools/forma-0.4.5/node_modules/forma-3d/bin/forma.mjs", "mcp"]`. This needs the user's approval, because it edits client config. The CLI covers the pipeline.

## Tests (evidence in `productions/forma-eval/`, `out/forma-eval/`, `public/forma-eval/`)
The test assets are copies of kit items with the kit's exact dimensions:
- **Props:** chair and table (`props.py`), plus a boolean-cut hardback book and a cereal box.
- **Set:** the hallway from `env.hallway`, with instanced frames and pictures, a door and a metal knob.
- **Character:** the blocky character "Tom" from `rig.build_character` (11 rigid parts, groups mirroring the bones).

The sources are `productions/forma-eval/forma/*.forma`, built by `tools/forma_build.py`. Each test scene was rendered three ways through the same three.js composition (`FormaEval`, `src/videos/formaeval/FormaEval.tsx`, 6 s, two shots):

| Route | Meshes | Rig / motion | Result |
|---|---|---|---|
| `kit` | Blender kit | Blender kit (bake) | Reference |
| `forma` (F2, **adopted**) | Forma GLBs imported into Blender (`blender/forma_bridge.py`) | Blender kit (bake), face decals from Blender | PSNR against kit 29.1-32.0 dB on 4 stills; same motion; QA clean |
| `pure` (F1, possible later) | Forma GLBs loaded directly in three.js | Pivots re-set in code from the kit JOINTS table; a procedural stand-in walk/point; face decals as three.js planes | Works; QA clean; the motion is a stand-in, not the kit clips |

Side-by-side: `out/forma-eval/ab_sheet.jpg`. Videos: `out/forma-eval/{kit,forma,pure}.mp4`.

| Check | Result |
|---|---|
| Materials | PASS with one conversion. Base colour, metallic, roughness, alpha, emissive and transmission export as glTF PBR. Forma reads `color=` as **sRGB** and writes linear values; our kit passes **linear** values to Principled, so convert kit colours with `s = 1.055*c^(1/2.4) - 0.055` (as in the test files). No `KHR_materials_specular`: in route F2, Blender adds it back on export. **No image textures at all**: only colour and an LSCM `unwrap()`. |
| Scale / axes | PASS. Metres; Z-up in scripts like Blender; the GLB is Y-up with the same (x, z, -y) mapping as Blender's exporter. Imported into Blender, the coordinates match the kit exactly. |
| Object separation | PASS. One glTF node per named part. `group("a/b/c")` gives a node hierarchy and `inst()` shares one mesh. Identical meshes are deduplicated automatically (for example `Tom_armR` reuses `Tom_armL`'s mesh with a node translation). Names starting with `_` stay local. Pitfall: do not give a group the same name as a part (`cereal` group plus `cereal` mesh gives two nodes with one name). |
| Pivots | Group nodes carry **no transform**, and every vertex is in world space. Bones need joint pivots: F2 swaps Forma meshes into the kit's part objects, so it keeps the kit pivots; F1 re-pivots in code. |
| Animation compatibility | Forma exports **no animation, armature, skin or morph targets**. F2 gives the same bake, the same keyStart offset and the same face-scale switch as today, all verified. |
| Visual quality | Equal to the kit after one workaround. `bevel(all, w, segs>1)` on boxes falls back to a 1-segment chamfer (warning in the log). `bevel(all, w/2) \| subsurf(levels=2, crease=true)` gives the kit's rounded 3-segment look and keeps exact extents. Cylinder rim bevels support `segs`. The watertight check passed on every part (`WT=ok NM=0`). |
| Performance | Engine 95-290 ms per scene file (about 1.3-1.5 s wall time with Node start-up), against 2-4 s for a Blender build. GLB sizes 62-112 KB. Render cost unchanged: 180 frames took 42 s (kit), 42 s (forma) and 47 s (pure). |
| Pipeline | `short_qa.py`: no black, white, frozen or pop frames on all three routes; per-shot luma and saturation match within 0.01. |

## Coverage: what Forma can and cannot take over
| Need | Forma | Covered by |
|---|---|---|
| Props, furniture, set walls/floors/doors, booleans, instancing | YES | Forma (`<prod>/forma/*.forma`) |
| Rigid body parts of blocky characters | YES | Forma meshes, swapped into the kit rig (F2) |
| Armature / bones / pivots | NO (roadmap: companion app, no date) | Blender kit `rig.py` (F2); or three.js code (F1, pivots verified) |
| Skinning (weights) | NO | Not needed today (blocky figures are rigid parts). If a soft/bendy character is ever needed: Blender. |
| Clips, layering, travel, baking, cameras with lens animation | NO | Blender kit `clips.py` / `timeline.py` + `camera.json` |
| Facial animation (decals switched by scale; possible mouth decals) | NO (no image textures, no shape keys) | Blender decal planes (F2) or three.js planes (F1, verified) |
| Image-textured surfaces (book covers, signs, calendar, stamps, wood floor) | NO | Blender `props.decal()` / textured materials |
| Lights, world | NO | Blender `env.lighting()` / `env.lamp()` → glTF → three.js |
| Eevee-only shots (soft contact AO, volumetrics, compositor) | NO (CPU studio preview only) | Blender Eevee per shot (unchanged) |

**So Forma does NOT fully replace Blender.** Rigs, animation, facial decals, textures, lights, cameras and Eevee remain Blender's job (or, for rigs and decals, optionally three.js code).

## Recommended solutions for the gaps
1. **Rigs and animation (now):** keep the Blender kit. Model the parts in Forma and call `swap_character_meshes(arm, glb)`. This is verified to give identical motion.
2. **Rigs and animation without Blender (optional experiment):** port `clips.py` + `timeline.py` (about 625 lines) and the camera bake to TypeScript. Pivots, decals and procedural motion are already proven in the F1 route. Run it as a `workflow-improver` experiment against the PoC baseline before adopting it. It removes Blender only for blocky rigid characters.
3. **Faces and textured props:** keep `rig.build_character` decals and `props.decal()` in Blender, or add three.js planes in the composition (F1 pattern). Forma has no texture support on its roadmap.
4. **Eevee shots:** unchanged (`scene.py --render`). Forma's renderer is a preview only.
5. **Rounded boxes:** use `bevel(all, w/2) | subsurf(levels=2, crease=true)`. **Colours:** convert linear to sRGB. **Names:** keep group names distinct from part names.

## How to use it in a production (roblox3d preset)
1. Put Forma-Pipe files in `productions/<slug>/forma/*.forma`, in the kit's world coordinates (for character parts, the kit's character space at the origin).
2. The `forma` stage (before `scene`) runs `tools/forma_build.py`. It writes `<prod>/forma/out/<name>.glb`, `.png` (4-view preview) and `.log`, plus the report `{out}/forma_build.json`. With no `forma/` folder it is a no-op. The strict watertight check stays on; never pass `--no-strict`.
3. In `scene.py`, call `from forma_bridge import import_glb, swap_character_meshes` (`blender/forma_bridge.py`), with `import_glb(path, offset=...)` for sets and props and `swap_character_meshes(...)` for characters. Everything else in `scene.py` stays the same.
4. The `scene` stage hashes `<prod>/forma/out/*.glb`, so editing a `.forma` file re-runs the scene export. After editing `blender/forma_bridge.py`, run `--force scene`, because it is not hashed; this keeps existing productions' caches intact.

Existing Blender kit assets are **not** being re-modelled: the A/B shows no visual gain, so we reuse them. New props and set pieces go to Forma first. Anything that needs an image texture goes to Blender.
