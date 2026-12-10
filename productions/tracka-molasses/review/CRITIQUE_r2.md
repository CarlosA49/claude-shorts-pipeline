VERDICT: REVISE

# Critique r2 (targeted recheck): tracka-molasses

Reviewer: independent critic, 2026-12-09. Export: `out/tracka-molasses/final.mp4`, rendered 2026-12-09 19:18. It is 1080x1920, 30 fps, 1904 frames, 63.47 s, h264 + AAC 48 kHz stereo. Mode: FINISH, do not polish. Only blockers are required; majors and minors are listed. The initial judgment for this round (`INITIAL_JUDGMENT_r2.md`) was written before I read the QA and platform reports. Reading them did not change it.

**Summary.**
- B1 (tank colour) and B2 (calendar year) are fixed.
- B3 is fixed in its r1 window (24.70-26.50 s), but the M2 change brought back the same defect a few frames later. At 00:26.57-00:26.73 (f797-f802), the fleeing orange onlooker is cut away by the advancing slab: a diagonal slice, then a sliver, then legs only.
- That is a glitch-frame blocker under the profile's rule and under my own r1 check for B3 ("no stick-only frames"). It also looks like the figure is swallowed, which the producers meant to avoid.
- It is a one-line, one-chunk fix (re-render f600-899).

## Status of the r1 findings

| id | r1 severity | r2 status | evidence |
|---|---|---|---|
| B1 tank mauve, 00:00-15.70 and 20.20-20.80 | blocker | **FIXED** | Median wall hue per shot, every frame: shot 1 (f0-38) 17-19 deg; shot 2 (f39-87) 29-30; shot 3 (f88-143) 19-20; shot 4 (f144-210) 20 on the wall (the sky enters the sample from f198); shot 5 (f211-239) 20; shot 6 (f240-279) 32-34; shot 9 (f408-474) 20; shot 10 (f475-519) 14; dock (f606-625) 13-14. Requested samples: 0.00 s #795a4c, hue 20; 3.50 s #846253, 20; 6.00 s #856453, 20; 15.00 s #7f5f4f, 20; 20.60 s #652615, 13; f1900 #552e28, 10. r1 had 324-340. Files: `kit_r2/extra/b1_six.jpg`, `sbs_0_1900.jpg`, `r1r2_sheet001.jpg` (r1 above, r2 below). |
| B2 calendar "1919" at 00:07.03-08.00 | blocker | **FIXED** | It reads "1915" at a steady size in every frame f211-f239 (crops at 7.03, 7.07, 7.47, 7.87 and 7.97 s in `kit_r2/extra/cal_crops.jpg`). No "1919" appears on screen before the gauge caption at 14.73 s. |
| B3 sliced orange card at 00:24.70-26.60 | blocker | **FIXED in the r1 window; a new residual at 26.57-26.73, see B3r** | The card is frontal and whole in f741-f796 (`everyframe_0720.jpg`, `everyframe_0792.jpg`). |
| M2 static wave at 00:22.90-30.45 | major | **Partly improved; still a major (not required)** | Shot 15 (f687-740): the slab grows in frame and the three onlookers spread outward. Shot 16 (f741-802): the two onlookers flee to the sides. Shot 18 (f866-914, "faster than anyone could run") is unchanged: one standing figure against a dark wall. |
| M1, M3, M4, m1-m16 | major/minor | Unchanged (not re-rendered or out of scope) | M4 and the audio minors cannot change: the audio is identical to r1. |

## Findings (this round)

| id | timestamp | severity | evidence | audience impact | recommended correction | responsible role | verification |
|---|---|---|---|---|---|---|---|
| B3r | 00:26.57-00:26.73 (f797-f802), the end of shot 16, before the cut at f803 | **blocker** | The orange onlooker (nb(7), the r1 B3 card) flees right (`cast.ts:308`, x goes 0.5 to 0.92). By frame: f797 the head is sliced on a diagonal; f798 head gone, curved body sliver; f799 a body triangle plus legs; f800-801 legs only; f802 a dot. Files: `kit_r2/extra/b3_crop.jpg` (right-edge crops at full resolution) and `b3_exit.jpg`. The cause is geometric. In shot 16 the slab front advances 0.7 m/frame (`story.ts:54`) and the camera 0.6 m/frame (`story.ts:138`), so the z gap closes from 9 m to about 3 m. Meanwhile the flee pushes the 5 m card plane (`story.ts:194`, HUD_D[16]=5) sideways into the front face. My estimate puts the card centre at z 37.1 against a slab front at 37.2 at f797. QA's whole-frame pop detector cannot catch this (a small area that changes gradually), so "0 unplanned pops" is consistent with it. | At the climax the eye follows the one moving figure, and it is wiped away top-down in about 1/6 s, leaving bare leg sticks for 3 frames. It reads as a render glitch or as the figure being swallowed by the molasses. The producers explicitly did not want to show the swallowing, given 21 deaths. It is the same defect class as r1 B3. | Keep the card in front of the slab front for the whole shot. **Preferred, the safest one-line change:** `story.ts:54`, `case 16: return -2 + 0.6 * (f - 741);`. This matches the camera rate, so the gap stays at 9 m; the close-in still plays in shot 15 and the flee still plays in shot 16. **Alternative, which keeps the close-in in 16:** set HUD_D[16] to about 3.2 (`story.ts:194`) AND cap the flee at x ≤ 0.80 (`cast.ts:308`, for example `0.5 + 0.30 * u`). By my estimate this leaves about 0.6 m clearance at f802. Re-render only chunk f600-899 (`--var rerender=600-899`). | animator | Every frame f741-f802 with a right-edge crop: the orange card is whole (head, body, both legs) in every frame. Then scan every frame of f687-f914: no partial-card frames. Check one still at f899/f900 for the seam. |
| m17 | 00:00-15.80, 00:08.00-09.30, 00:15.83 | minor | The tank is brown in every early shot now, but its value and saturation jump between shots. The hook and setup shots are a light greyish tan (S 0.38, V 0.5, #795a4c-#856453). Shot 6 has a mustard-yellow lit band (hue 33, S up to 0.78; `kit_r2/extra/s6_s10.jpg`). Shot 10 is bright orange (S 0.79). The end callback wall is dark red-brown (#552e28). | The frame-0 vs f1900 callback is the same hue family but not the same wall. The shot-6 band reads as yellow paint. Not a contradiction. | None now. If ever revisited, darken the street-light tank toward #5c3529. | animator | n/a |

No other new issues in f0-f910:
- Every frame f0-f935 was viewed (13 sheets, 72 frames each). Frame-difference spikes all fall on planned cuts (`story.ts:20`) or planned insert pop-ins (f298 seam card). The 4-frame roll settle at f0-4 is in the shot-1 camera design.
- No broken geometry apart from B3r.
- Captions over the shot 15-16 figures cover only legs and stay legible (`s16_caps.jpg`, `s15_end.jpg`).
- The caption words fall at the same times as in r1 (`r1r2_sheet001.jpg`).

## Seam, regressions, audio
- **Seam f899/900:** continuous inside shot 18. The frame difference is 1.6, the same as its neighbours (1.5-1.6). The visuals match (`everyframe_0864.jpg`).
- **f900-1903 regression scan:**
  - The 6 fps contact sheets `kit_r2/sheet_006-012.jpg` are pixel-identical to r1 `kit/sheet_006-012.jpg` (mean abs diff 0.00, p99 0). The chunk files `part_00900`-`part_01800` keep their 2026-12-06/07 timestamps.
  - The frame-difference spikes in this range all sit on planned cuts or events: 915, 978, 1029, the 1074 splat, the 1090 dissolve, 1130, 1181, 1232, 1267, 1328, 1374, 1448, 1528, 1563, 1615, 1649, 1762, the shot-36 slab at 1776/1789, and 1874.
  - Nothing new. The r1 majors and minors in this range stand as listed.
- **Audio unchanged:**
  - The decoded export audio correlates at 0.99999 (lag 0) with `productions/tracka-molasses/audio/mix.wav` (2026-12-06). The per-second level difference is 0.01 dB or less.
  - The kit_r2 loudness timeline is identical to r1 `kit/loudness.json` (M and S, max diff 0.0 LU).
  - QA: -14.1 LUFS, true peak -2.5 dBFS, LRA 3.5 LU, the same as r1.

## Rubric scores (changed items only; review aids, not predictions of views or retention)
- **Technical.**
  - specs PASS.
  - loudness PASS.
  - audio_integrity PASS.
  - caption_sync PASS (unchanged).
  - safe_area PASS.
  - frame_integrity: FAIL on B3r (glitch frames f797-f802). Otherwise no black, white or frozen frames.
- **Editorial items.**
  - hook stays 3. The colour now matches the line, but the act is still not shown (M1).
  - story_logic stays 3. B1 and B2 are fixed, but the figure breaks (B3r).
  - visual_storytelling goes from 2 to 3. The premise visual now matches the narration and the wave partly reads. M3 (ship) is still weak.
  - motion continuity (domain) goes from 2 to 3. The colour jump at 15.83 is now a warm-light change on the "freezing spell broke" line, which is motivated.
  - The other items are as in r1.
  - The editorial mean is about 3.3, under the 3.6 acceptance line. Under the user's FINISH direction the verdict turns on blockers only.

## What I inspected
- **Export metadata:** ffprobe streams. The QA report `out/tracka-molasses/qa/report.md` and `produce_run_r2.log` were read only after `INITIAL_JUDGMENT_r2.md`.
- **My evidence kit:** `.venv\Scripts\python.exe -I tools/review_kit.py out/tracka-molasses/final.mp4 productions/tracka-molasses/review/kit_r2`. It produced 13 sheets at 6 fps, the hook strip, the loudness timeline and the cuts. The transcript step failed (PyAV `metadata_errors` TypeError). The audio is identical, so the r1 transcript and word timing still apply.
- **Every-frame sheets** f0-f935 (`kit_r2/extra/everyframe_0000-0864.jpg`).
- **Full-resolution frames:**
  - f0, f105, f180, f450, f618, f1900 (B1).
  - f211, f212, f224, f236, f239 (B2).
  - f732-f806, every frame (B3: 24.40-26.87 s).
  - f40, f260, f495 (colour).
- **Per-frame hue sampling** over wall regions for shots 1-6, 9, 10 and 12.
- **Frame-difference spike scan** over all 1904 frames.
- **Pixel diff** of the r1 and r2 6 fps sheets.
- **Audio** cross-correlation and level comparison against `mix.wav`, plus the loudness-timeline comparison.
- **Code read for root cause:** `src/videos/molasses/story.ts` (cuts, waveFront, CAMS 15-18, HUD_D) and `cast.ts:296-316`.

## What I could not do
- **Hearing:** I cannot hear audio. Its integrity was established by numerical identity with the r1 mix, not by listening.
- **Phone viewing:** phone-size viewing was approximated with 135-360 px thumbnails.
- **Late frames:** f936-f1903 were not re-viewed frame by frame. I relied on their pixel identity with the r1 export reviewed on 2026-12-07 and on the frame-difference scan.
- **Slab lip:** my clearance figures for the alternative fix are estimates from the code's camera and card formulas. The exact lip geometry in `sets.ts` and `build.ts` was not modelled, so verify with the every-frame strip.
