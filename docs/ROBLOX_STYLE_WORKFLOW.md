# Blocky-avatar ("Roblox-style") shorts: Blender + three.js + Remotion + ElevenLabs MCP

Status as of 2026-12-04, end of session. This is the user's preferred route (their decision on 2026-12-04). Roblox Studio and its MCP are not used, not even as a fallback (user decision, 2026-12-04); `ROBLOX_STUDIO_SETUP.md` is an archived record. All characters, sets and stories are original. We use only the generic look of "blocky toy avatars": no Roblox assets, logos or UI.

## Pipeline (preset `presets/roblox3d.json`, entry `produce.py <slug>`)
| Stage | Kind | What runs | Output |
|---|---|---|---|
| script | agent | story-writer: SCRIPT.md, narration.txt, `voice/segments.json` (one line per speaker) | |
| voice | agent | audio-director: ElevenLabs MCP `creative_generate_speech` per uncached segment, then `voice/fetch_takes.py` stores the take and the MCP `words` timestamps in the sha1 cache | `voice/takes/<key>.mp3` and `.words.json` |
| voice_assemble | cmd | `voice/assemble.py`: tempo per voice, trim, gaps; re-times the MCP word timestamps | `voice/voice.wav`, `voice/words.json` |
| forma | cmd | `tools/forma_build.py`: every `<prod>/forma/*.forma` with the pinned Forma CLI (v0.4.5, strict watertight); no-op without a `forma/` folder (added 2026-12-05, `docs/FORMA.md`) | `<prod>/forma/out/<name>.glb` + `.png` + `.log`, `{out}/forma_build.json` |
| scene | cmd | `blender -b --factory-startup --python <prod>/scene.py -- --save --export`, then copy words.json to public | `public/<dir>/scene.glb`, `camera.json`, `words.json`, `<prod>/scene.blend`, `shots_30/60.json` |
| audio | cmd | `<prod>/audio/<name>_audio.py`: voice + SFX, SFX -6 dB, gain to -17 LUFS, oversampled limiter at -3 dBFS | `audio/mix.wav`, stems, cues.md |
| bundle / render / mux / qa / critique | as cartoon3d | chunked Remotion render (chunks kept and blank-checked on resume), mux, `scripts/short_qa.py`, final critic | `out/.../final.mp4` |

## Forma for modelling (since 2026-12-05; details and evidence in `docs/FORMA.md`)
- New props, set pieces and the rigid body parts of characters are written in Forma-Pipe (`<prod>/forma/*.forma`, kit coordinates, colours converted linear -> sRGB, rounded boxes via `bevel(all, w/2) | subsurf(levels=2, crease=true)`).
- `scene.py` imports them with `blender/forma_bridge.py`: `import_glb(path, offset=...)` for sets and props, `swap_character_meshes(arm, glb)` to put Forma meshes into the kit rig's part objects (kit bones, pivots, clips, face decals unchanged).
- Blender stays responsible for rigs, clips and baking, face decals and image textures, lights, cameras, Eevee shots and the glTF export. Forma has no animation, armature, skin, morph targets, textures, lights or cameras. VERIFIED A/B (`FormaEval`): Forma meshes in the kit rig render like the kit (PSNR 29-32 dB, identical motion, QA clean, same render time).
- Existing kit assets are reused, not re-modelled.

## Reusable kit (`blender/kit/`)
- `rig.py`: blocky figure. One armature with fixed bones (Root, Hips, Torso, Head, ArmL/R, LegL/R, ShoeL/R) and rigid parts parented to bones. Decal faces are planes switched by scale. 1 stud = 0.3 m.
- `clips.py`: frame-rate-independent clips (idle, walk, waddle, look_around, shrug, point, startle, shoe_grow). Rotation channels are (swing, side, yaw).
- `timeline.py`: layers clips (with weights and fades), travel waypoints, face switches and a camera shot list. Everything is baked per frame at 60 fps. Hard cuts are one bake frame apart.
- `env.py`: kitchen and hallway sets (Principled BSDF only), sun plus world light, hallway point lamp.
- `blender/make_textures.py`: original face decals (PIL), saved to `blender/assets/`.

## Renderer choice per shot (PoC)
All five PoC shots use **three.js** (`SHOT_ROUTE` in `src/videos/pocroblox/PocRoblox.tsx`). The Blender route stays available per shot.
- VERIFIED: motion, timing and framing are identical in both routes. Side-by-side: `out/poc-roblox/compare.png`, Eevee on top, three.js below.
- VERIFIED: after converting units, colour and lighting match closely. Eevee adds soft contact shading. three.js shows a faint shadow-terminator line on the head bevel; a fix is pending, see below.
- three.js is frame-exact (`AnimationMixer.setTime(frame/fps)` plus the camera.json sample), so chunked rendering and resume work like the golf short. It needs no PNG sequences on disk.
- Use **Blender (Eevee)** for a shot only when it needs what three.js lacks here: soft contact shadows/AO, Eevee volumetrics, compositor effects or Blender-only shaders. Render it with `scene.py --render FPS OUTDIR` into `public/<dir>/blender<fps>/fNNNNN.png` and set that shot to "blender".

## Blender -> glTF -> three.js transfer
VERIFIED to transfer: meshes with applied bevels; Principled base colour, roughness and metallic; image textures including alpha decals (exported as BLEND); bone-parented rigid parts; baked armature animation (32 channels); object scale animation (face swap); camera position and rotation animation; point lights (after unit conversion).

VERIFIED to need handling, all handled in code:
- **Camera lens/FOV animation** is not exported, because glTF has no FOV animation without KHR_animation_pointer. `scene.py` writes `camera.json` (per bake frame: position, quaternion and vertical FOV, already Y-up).
- **Light units.** glTF stores lux and candela (Blender W x 683). three.js shades in Blender's scene-linear units, so the intensity is divided by 683. The sun is replaced by one whose shadow frustum follows the shot.
- **World lighting and background** are not exported. `camera.json` carries the world colour and strength. three.js uses AmbientLight(colour, pi x strength) and background = colour x strength.
- **Colour management.** Blender uses the "Standard" view transform and three.js uses NoToneMapping with sRGB output.
- **Eevee soft contact shadows and AO** do not transfer. This is a visible but small difference.
- **Shadow-terminator line** on curved bevels in three.js. Fixed: meshes whose name contains `head` (and face decals) do not receive shadows.

## Renderer benchmark (PoC, 2026-12-04; details in `productions/poc-roblox/POC_REPORT.md`)
- three.js render 0.23 s/frame (30 and 60 fps alike) on the AMD iGPU; Eevee (16 samples) 1.1-1.35 s/frame on the RTX 2050.
- Timing matches across routes once the glTF key offset is applied: Blender exports scene frame 1 at t = 1/fps, camera.json and Eevee at t = 0, so `PocRoblox.tsx` offsets `mixer.setTime` by the first key time (without it, characters lag the camera one bake frame and miss cut frames). Check with `tools/route_compare.py` (captions off): it fails per-frame PSNR dips and mismatched hard spikes; the remaining difference is shading (PSNR ~28 dB).
- Colour: the roblox3d preset renders PNG frames with `--color-space=bt709` and tags BT.709 losslessly (`docs/COLOUR_PIPELINE.md`).
- Resume of an interrupted three.js render is pixel-identical to a clean render.
- Default: three.js. For an Eevee shot, render its frames outside `public/` and copy in only that shot's frames before bundling, because Remotion copies all of `public/` into every bundle (606 MB for a full 30 fps Eevee sequence).
- Compare routes with `inputProps { route: "three" | "blender", captions: false }`.

NOT TESTED: shape keys/morph targets, constraints and drivers (bake them before export), unapplied modifiers, particles, Grease Pencil, compositor glare/bloom, camera DOF, Eevee volumetrics.

## Captions
One lower-case word per card, centred at y 60% (moved up from the measured 67.9% on 2026-12-05 so the caption box, outline and shadow included, stays inside the YouTube vertical ad-safe area, y 288-1248 px, and the TikTok template's 660 px bottom margin), Arial Black, white with an 8-direction black outline plus a soft shadow, shown 0.065 s ahead of the voice (Track B measurements).

## Platform QA (final QA step)
1. The `platform` stage runs `tools/platform_check.py` on every export: MP4, H.264, yuv420p, 1080x1920, 9:16, the composition frame rate and AAC are hard checks, plus duration (YouTube Shorts up to 180 s, TikTok at least 3 s, and the preset window). It writes `platform/zones_shot*.jpg`, one frame per shot with the zones drawn.
2. For the final export, also render a captions-off copy (same flags, `--props '{"captions":false}'`) and run `platform_check.py final.mp4 --captions-off nocap.mp4 ...`. It locates the caption pixels exactly. The organic zone (top 12%, bottom 20%, right button column) is a hard gate; the YouTube ad template and the approximate TikTok template are warnings.
3. Faces and key props are checked by eye on the zone sheets (agent or human). Timings come from the ElevenLabs MCP word timestamps, so no alignment step is needed. The fallback is faster-whisper (`productions/golf-ball-dents/voice/align.py` pattern) if a take has no words.

## Lip sync
Not used. The PoC narrator is voice-over and Mom is off-screen. Add it only for visibly speaking characters (mouth decals switched by scale from word or phoneme timing).
