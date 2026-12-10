# Colour range and BT.709 tagging (investigation 2026-12-04)

## Finding
Every export so far (Bridge, Golf, PoC) is `yuvj420p`, **full range**, matrix tag `bt470bg` (BT.601), primaries and
transfer untagged. That comes from Remotion's default JPEG frames; the pipeline's join and mux only copy the stream.
The matrix tag is *correct for the data* (decoded as tagged, the Golf export matches a lossless PNG still of the same
frame at 43.5 dB), but full range plus missing primaries/transfer is fragile: some players and platform transcodes
treat untagged or full-range video as limited range and crush or wash out levels.

## What was tested (Golf frames 600-629 at 2K, rendered to `out/colour-test/golf/`; baseline untouched)
Truth = `npx remotion still --image-format png` of frame 615 (lossless RGB from Chrome).

| Encode | Decoded as | PSNR vs truth | Mean RGB (truth 145.0/194.6/169.1) |
|---|---|---|---|
| Baseline `golf_final.mp4` (default flags) | tagged (601, full) | 43.52 dB | 144.3/193.7/168.5 |
| Same flags, re-rendered now | tagged (601, full) | 43.61 dB | 144.3/193.7/168.5 |
| `--color-space=bt709` (JPEG frames) | tagged (709, limited) | **31.07 dB** | 139.9/186.9/167.5 (shift) |
| `--color-space=bt709` (JPEG frames) | 601, limited | 41.83 dB | data is really BT.601 |
| `--color-space=bt709 --image-format=png` | tagged (709, limited) | **42.41 dB** | 144.1/193.1/168.2 |

**Remotion 4.0.290 with `--color-space=bt709` and the default JPEG frames converts the range but keeps BT.601-matrix
pixels while tagging them BT.709**, which gives a visible colour shift in any player that honours tags. With
`--image-format=png` the conversion uses the real BT.709 matrix.

Lossless tagging: `ffmpeg -c copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0`
adds BT.709 primaries/transfer/matrix and the limited-range flag; decoded frames are bit-identical before and after
(same MD5). Only use it on data that is already limited-range BT.709, because it changes labels, not pixels.

## Applied
- `presets/roblox3d.json` (2026-12-04) and `presets/cartoon3d.json` (2026-12-05, user approval): render chunks add
  `--color-space=bt709 --image-format=png`; the join adds the `h264_metadata` filter (the mux already copies video).
  See `_doc_color` in each preset.

## Validation (2026-12-05)
- Golf regression with the fixed cartoon3d preset, rendered into `out/golf-colour/` (baseline and `out/golf/` untouched,
  sha256 6c53d168...900fd unchanged): PSNR against `baselines/golf/media/golf_final.mp4` min 39.1 dB, mean 39.6 dB
  (gate 35); audio correlation 1.0; QA -15.4 LUFS, no black/white/frozen frames. Output tags: yuv420p, tv range,
  BT.709 primaries/transfer/matrix. Render time 1292 s for 1938 frames at 2K (PNG frames).
- PoC (roblox3d) 30 and 60 fps exports: tv range, BT.709 tags, QA pass (`out/poc-roblox/r30`, `out/poc-roblox/r60v2`).
- Existing finished exports made before the fix are not wrong (their tag matches their data); re-render only if a
  platform shows a level problem.
