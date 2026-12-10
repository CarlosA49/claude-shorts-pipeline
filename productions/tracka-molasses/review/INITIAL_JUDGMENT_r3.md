# Initial judgment r3 (targeted recheck): tracka-molasses

I wrote this before reading the r3 QA or platform reports or any producer notes. Export: `out/tracka-molasses/final.mp4` (2026-12-09 19:35; 1080x1920, 30 fps, 1904 frames, 63.47 s).

**Provisional verdict: PASS.** B3r looks fixed. I found no new blocker in f600-899, and nothing outside that range changed.

- **B3r (f741-f802):** I viewed every frame at full resolution, with crops around the card.
  - The orange onlooker is whole in every frame: head, coat and both legs, and the slab never cuts into it. It ends at x 960-1045 of 1080, so it stays inside the frame edge.
  - Measured orange-coat and face pixel areas follow the planned shrink (scale 0.60 to 0.38, area ratio 1.00 to 0.40) to within a few percent, with no drop.
  - The yellow onlooker on the left is also whole in every frame.
- **Shot 16 look:** the slab now keeps pace with the camera, so it no longer looms in this shot. The close-in still plays in shot 15, and the flee still reads. This is a small loss against r2's M2 improvement, but not a defect.
- **Cuts:** f740/741 and f802/803 are clean hard cuts at planned boundaries. The caption word changes at f802, one frame before the cut, as in r2.
- **f600-899 regressions:**
  - The 6 fps sheets for f600-705 are pixel-identical to r2.
  - f710-735 and f805-895 differ only by encoder noise (mean 0.3-0.6 of 255).
  - Frame-difference spikes fall only on planned cuts (626, 652, 687, 741, 803, 866) and on the planned tank-burst action (666, 672).
- **Chunk seams:** f599/600 and f899/900 are continuous; their frame differences equal their neighbours'.
- **Outside f600-899:** the 6 fps sheets 000-003 and 006-012 are pixel-identical to r2.
- **Audio:** unchanged. The loudness timeline is identical to r2, and the export correlates with `audio/mix.wav` at 0.99999 at lag 0.
