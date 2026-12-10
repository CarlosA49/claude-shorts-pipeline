# PoC report: "Shoe Size" (blocky-avatar route), 2026-12-04

Route under test: Blender (characters, rig, clips, sets, cameras) → GLB + camera.json → three.js inside Remotion,
with Eevee as an optional per-shot renderer; voice and SFX from the ElevenLabs MCP (cached, nothing regenerated).
Deliverable: `out/poc-roblox/r30/final.mp4` (1080x1920, 30 fps, 375 frames, 12.5 s, AAC 48 kHz, -17.2 LUFS).
Labels: **VERIFIED** = run and checked; **INFERRED** = reasoned, not measured.

## 1. Result
- Pipeline `produce.py poc-roblox` completes every stage; **QA passes** (VERIFIED). The only frame-diff spikes are
  frames 251-252, the planned snap zoom in shot 3 (cam keys 1.60→1.75 s into the shot = frames 249-253), listed in
  `allowed_pops`.
- QA fixes applied from the handoff: shrug ramp 0.18→0.25 s; second shoe_grow 10.09→9.82 s; worried face
  10.1→9.85 s; boing 2 10.07→9.80 s; heads no longer receive shadows (terminator line gone, checked at full size).
- Added after review: hallway relit (`blender/kit/env.py`): lamp 250 W at y-1.5 → 100 W at y-0.6, wall albedo
  0.98/0.86/0.55 → 0.80/0.69/0.47. Shot 5 clipped pixels 23-24% → 9-14% (Eevee frames 310/340/370), shot 5 luma
  mean 0.776 → 0.641. The remaining bright areas are the sunlit tops of the open-topped corridor.

## 2. Render speed (this laptop: AMD Radeon iGPU + RTX 2050 4 GB)
| Run | Frames | Time | Per frame | Notes |
|---|---|---|---|---|
| three.js render stage, 30 fps | 375 | 87.4 s / 108.1 s | 0.23-0.29 s | two runs; spread is system noise (second run straight after Eevee) |
| three.js render stage, 60 fps | 750 | 173.2 s | 0.231 s | linear in frame count |
| three.js full pipeline, 60 fps (fresh state) | 750 | 222.1 s | | scene 15 s, audio 6 s, bundle 11 s, render 173 s, mux 2 s, qa 13 s |
| Eevee 30 fps, 16 samples (incl. ~17 s build) | 375 | 522.9 s | 1.35 s | |
| Eevee 60 fps, 16 samples (incl. build) | 750 | 853.9 s | 1.12 s | shader compile amortised over more frames |

three.js is **about 5x faster** per frame than Eevee here, needs no PNG sequence on disk (Eevee 30 fps = 606 MB), and
is frame-exact for chunked resume.

## 3. GPU and RAM
- DXGI adapters (VERIFIED): 0x00012f41 = AMD Radeon(TM) Graphics (iGPU); 0x000182db = NVIDIA GeForce RTX 2050.
- three.js/Chrome renders run on the **AMD iGPU** (26-35% 3D-engine mean); NVIDIA stays at ~13% (background).
  No per-app GPU preference is set for chrome.exe. Eevee runs on the **RTX 2050** (68-73% mean, 100% peak, 1.5 GB VRAM).
- INFERRED: the iGPU never exceeds ~35%, so three.js renders are probably CPU/encode-bound and switching Chrome to the
  RTX 2050 may gain little. Unmeasured until the user sets chrome.exe to High performance (it also changes everyday Chrome).
- RAM: the system-wide baseline is too noisy to report a per-run figure (peaks from +21 MB to +2.2 GB).

## 4. Correctness checks
- 60 fps vs 30 fps: frame 2n (60) vs frame n (30) PSNR 50.3-53.4 dB at 4 sample points; held frames at 60 fps are
  contiguous low-motion spans (50 odd / 50 even), not duplicated frames. Both rates sample one 60 fps bake.
- three.js vs Eevee, captions off (`tools/route_compare.py`, frames 280-374 across the shot 4→5 cut):
  motion-curve correlation 0.999 and the cut at frame 306 in both, PSNR mean 28.1 dB. **Correction: this first
  comparison missed a real difference.** At f306 the three.js render showed the hallway without the character
  (PSNR dip 26.0 vs 31-32 dB on the following frames, which I did not check). The final critic caught it (B1). Cause: Blender's glTF
  export puts scene frame 1 at t = 1/60 s, camera.json and Eevee at t = 0, so three.js characters lagged the
  camera by one bake frame (half a frame at 30 fps, a full frame at 60 fps). Fixed in `PocRoblox.tsx` (mixer time
  offset by the first key time), and `tools/route_compare.py` now fails any frame >= 3 dB below its neighbours.
  After the fix (`out/poc-roblox/cmp/clip_280_374_fixed/`): no PSNR dips, the cut at 306 in both, motion corr 0.9998,
  PSNR mean 28.8 dB. The remaining gap is shading: Eevee soft contact shadows and AO, harder edges in three.js.
- Resume vs clean (three.js): run killed (process tree) 3 s after chunk 1, re-run resumed, reused chunk 1 and
  rendered chunks 2-3; all 375 frames identical to the clean render (PSNR at the tool cap, 99 dB); final audio
  correlation 1.0; no orphan headless Chrome left.

## 5. Recommendation
**Default renderer: three.js in Remotion.** Same motion and framing as Eevee, ~5x faster, resumable chunks,
no frame sequences on disk. Use Eevee per shot only where soft contact shadows/AO, volumetrics or compositor effects
are worth ~1.1-1.4 s per frame (e.g. a hero close-up). Render those frames outside `public/` and copy only the frames
the shot needs before bundling: Remotion copies all of `public/` into every bundle.

## 6. Known issues
- Hallway walls still bright at the top (sun into the open corridor). A ceiling would remove it but hide the sky.
- `out/poc-roblox/r60/` predates the hallway fix (kept as the benchmark artefact; re-render if a 60 fps deliverable is wanted).
- three.js shadows are harder than Eevee's; consider a contact-shadow blob or SSAO pass if the critic flags it.

## 7. Manual steps that remain
- Optional: Windows Settings → System → Display → Graphics → chrome.exe → High performance, then re-benchmark.
- Voice generation and take selection go through the ElevenLabs MCP (an agent stage); everything else is `produce.py`.
- ElevenLabs credits: 24,962 of 40,000 remaining (checked 2026-12-04, no generation this session).

## 8. Tools added this session
- `produce.py --var KEY=VALUE` (variant runs, e.g. 60 fps, without editing the manifest).
- `tools/route_compare.py` (both routes, captions off, side-by-side clip with audio, PSNR and timing check).
- `PocRoblox` inputProps `captions: false`.

## 9. Critic review and final render (2026-12-04)
- technical-validator: PASS-TECH (`review/TECH_REPORT.md`). final-critic (roblox profile): **REVISE**
  (`review/CRITIQUE.md`): 1 blocker, 7 major, 8 minor; editorial mean 2.7 against a 3.6 gate.
- Fixed and verified in the single final render (`out/poc-roblox/r30/final.mp4`; the previous one is kept as `final_pre_critic.mp4`):
  - **B1** character missing on the hallway cut frame (three.js only): fixed, f306 checked at full size, route check clean.
  - **M1** caption contrast: 4 px dark outline plus a soft shadow.
  - **m7** colour: `yuv420p`, limited range, BT.709 primaries/transfer/matrix (`--color-space=bt709 --image-format=png`
    plus lossless `h264_metadata` tagging; see `docs/COLOUR_PIPELINE.md`; JPEG frames with bt709 would mis-tag BT.601 data).
    Cost: render stage 119.8 s, against 87-108 s with JPEG frames (about 0.32 s/frame).
  - **m8** cues.md now reports the stereo file as written: -17.2 LUFS, -6.0 dBTP (`mix.wav` byte-identical).
- Final export, verified: h264 High 1080x1920 30 fps 375 frames; AAC 48 kHz stereo; full decode without errors;
  QA pass (-17.2 LUFS, no silences, black/white/frozen none, pops only the planned 251-252).
- **M7 loudness**: the HANDOFF section 3 decision (Track B mix standard -17 LUFS, TP <= -3, from the measured references
  at -17 to -18) governs the PoC; the rubric's generic -16.5..-13.5 window conflicts. Needs a per-track loudness entry in
  `workflow/rubric.json` (user/producer call).
- Not fixed in the PoC (carried to the full Track B prototype): M2 cut rate (19 vs 105-150/min), M3 hook framing,
  M4 shoe silhouette and caption placement, M5 ambiguous "Then, it was the dog" line plus showing mom and the dog
  (needs a new ElevenLabs line), M6 narration pace 3.1 wps vs 3.7-4.3 (re-voice or tighten), m1 no bed and digital-zero
  joins, m2 boing under the line, m3 point direction, m4 "worried" decal reads angry, m5 hallway shirt colour,
  m6 shoes in the bottom-20% zone. These are script, shot-plan and voice changes, so they belong in a new production.
- Tool follow-ups: `tools/review_kit.py` transcript step crashes (PyAV in the reverse-video venv; decode with ffmpeg
  instead); `scripts/short_qa.py` could check that a subject is present on each shot's first frame.
- `out/poc-roblox/r60/` predates the B1 fix: at 60 fps the lag was a full frame. Re-render before using it.

## 10. Platform QA and corrected 60 fps (2026-12-05)
- Captions moved from 67.9% to 60% of frame height. At 61% the measured caption box (outline and shadow) was y 1124-1260, 12 px past the bottom of Google's vertical ad-safe area (1248).
- 30 fps final `out/poc-roblox/r30/final.mp4`: QA pass (unchanged audio, -17.2 LUFS, -6.0 dBTP, pops 251-252 allowed). `tools/platform_check.py` with a captions-off copy: 1080x1920, 9:16, MP4, H.264 High, yuv420p, tv-range BT.709, 30 fps, AAC 48 kHz stereo, 12.5 s (YouTube Shorts <= 180 s, TikTok >= 3 s). Caption box (294, 1106)-(824, 1241) is inside the organic zone, the YouTube ad template and the approximate TikTok template. The previous (67.9%) export is kept in `out/poc-roblox/r30-cap679/`.
- Visual check on the zone sheets: faces are clear of the overlays; the shoes sit in the bottom 20% (critic m6), the caption overlaps the shoes in shot 4 (M4), the head touches the top safe line in shot 3. Editorial, for the Track B prototype.
- 60 fps (`out/poc-roblox/r60v2/`, with the key-offset and hallway fixes): render 114.1 s for 750 frames, QA pass with no pops, platform pass at 60 fps. Route compare vs Eevee 60, frames 560-680, captions off: cut at 612 in both routes, motion corr 1.00, no PSNR dips, PSNR 30.4 dB mean (shading only). Earlier `out/poc-roblox/r60` predates both fixes.
