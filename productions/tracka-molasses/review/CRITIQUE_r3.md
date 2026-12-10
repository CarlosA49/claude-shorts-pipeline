VERDICT: PASS

# Critique r3 (targeted recheck): tracka-molasses

Reviewer: independent critic, 2026-12-09.

- **Export:** `out/tracka-molasses/final.mp4`, rendered 2026-12-09 19:35. 1080x1920, 30 fps, 1904 frames, 63.47 s, h264 + AAC 48 kHz stereo, BT.709.
- **Mode:** FINISH. Blockers only; other issues are listed, not required.
- **Change under review:** `src/videos/molasses/story.ts:54`, shot 16 `waveFront` is now `-2 + 0.6 * (f - 741)`. Only chunk f600-899 was re-rendered.
- **Order of work:** `INITIAL_JUDGMENT_r3.md` was written before I read the QA, the platform report or any producer notes. Reading them did not change it.

**Summary.**
- B3r is fixed. The fleeing orange onlooker is whole in every frame of shot 16 (f741-f802), and the slab never cuts into it.
- There is no new blocker in f600-899. The chunk seams are clean.
- Everything outside f600-899 is pixel-identical to r2, and the audio is unchanged.
- No blockers remain.

## Status of open findings

| id | r2 severity | r3 status | evidence |
|---|---|---|---|
| B3r: orange card cut by the slab, 00:26.57-26.73 (f797-f802) | blocker | **FIXED** | I viewed every frame f741-f802 at full resolution, with crops around the card (`kit_r3/extra/c_741_772.jpg`, `c_773_802.jpg`; 1:1 crops f794-f802 in `z_794_802.jpg`). Head, coat and both legs are present in every frame. There is no diagonal slice, sliver or legs-only frame. The card's right edge reaches at most x 1049 of 1080, so the frame edge does not crop it either. **Measured:** the orange-coat pixel area goes from 18837 to 6941 (ratio 1.00 to 0.37). The face area goes from 12759 to 5280 (1.00 to 0.41). The planned shrink (`cast.ts:308`, scale 0.60 to 0.38) predicts an area ratio of 1.00 to 0.40. Both follow it smoothly, within 0.04, with no drop in any frame (`kit_r3/extra/area.py`). In r2 this area collapsed to near zero at f798-f802. The yellow onlooker on the left is also whole in every frame (`l_780_802.jpg`). |
| B1, B2 | blocker | Still fixed | f0-f599 is pixel-identical to r2: 6 fps sheets 000-003 have mean abs diff 0.000. |
| M1, M3, M4, m1-m17 | major/minor | Unchanged | Out of scope under FINISH. They stand as listed in `CRITIQUE.md` and `CRITIQUE_r2.md`. |
| M2: static wave | major (not required) | **Shot 16 changed; see m18** | Shot 15 still closes in. Shot 16 now holds the slab at a fixed distance. |

## Findings (this round)

| id | timestamp | severity | evidence | audience impact | recommended correction | responsible role | verification |
|---|---|---|---|---|---|---|---|
| m18 | 00:24.70-00:26.73 (f741-f802), shot 16 | minor | This is the expected side effect of the fix. The slab now moves at the camera's rate, so it keeps a constant size in frame. In r2 its top edge rose toward the sky through the shot: compare `kit_r2/extra/everyframe_0720.jpg` rows 3-6 with `kit_r3/extra/s_736_759.jpg`, `s_760_783.jpg` and `s_784_807.jpg`. Motion still reads in three ways: the background roofs slide past, the two onlookers flee to the sides and shrink, and the close-in plays just before, in shot 15. | It is a little less threatening in shot 16 than in r2, but it is not a defect or a contradiction. Most viewers will not notice. | None under FINISH. If ever revisited, use the r2 alternative: HUD_D[16] about 3.2, a flee cap x ≤ 0.80, and a slab rate of 0.7. | animator | n/a |

No other new issues.

## Cuts, seams, regressions, audio

**Cut f740/741 (shot 15 to 16):**
- It is a clean hard cut at a planned boundary (`story.ts:20`).
- The frame difference is 25.2, against neighbours of 3.1 and 3.1.
- The caption "into" carries over the cut, as in r2.

**Cut f802/803 (shot 16 to the speed dial):**
- It is a clean hard cut at a planned boundary. The frame difference is 36.9.
- The caption changes from "molasses" to "estimated" at f802, one frame before the cut. This comes from the word timing and is unchanged from r2.
- Frame f802 is a complete frame of shot 16.

**Seam f599/600:**
- It is continuous inside shot 12 (the dock slide). The frame difference is 6.36, against neighbours of 6.2-6.5.
- The visuals match (`kit_r3/extra/seams.jpg`).

**Seam f899/900:**
- It is continuous inside shot 18. The frame difference is 1.95, against neighbours of 1.9-2.0.
- The visuals match (`seams.jpg`).

**Regression scan of f600-899:**
- I compared the 6 fps sheets of the same tool against r2, cell by cell.
  - f600-705 is identical (mean diff 0.0).
  - f710-735 differs by 0.2-0.3 mean (of 255), and f805-895 by 0.4-0.6 mean. That is encoder rate-control noise next to the changed frames, with no visible content change.
  - Only the shot-16 cells differ materially (2.4 rising to 26.2), which is the intended change.
- The full-resolution frame-difference scan of f590-f910 has a median of 3.95. Every spike falls on a planned cut (626, 652, 687, 741, 803, 866) or on the planned tank-burst action inside shot 14 (666 and 672: the flaps open and the camera zooms out; `kit_r3/extra/k_662_677.jpg`). Those frames are also identical to r2.
- The review kit detects 17 cuts against 18 in r2. The missing one is the real cut at 26.77 s (f803), which falls below the detector threshold now that f802 is a darker, more similar frame. The cut itself is still present (frame difference 36.9).

**Outside f600-899:**
- The 6 fps sheets 000-003 and 006-012 are pixel-identical to r2 (mean 0.000, max 0).
- Chunk files `part_00000`/`00300` date from 19:11/19:14, the r2 render. `part_00900`-`01800` date from 2026-12-06/07.

**Audio unchanged:**
- The decoded export audio correlates with `productions/tracka-molasses/audio/mix.wav` (2026-12-06) at 0.99999, lag 0. The per-second level difference is at most 0.01 dB.
- The kit_r3 loudness timeline is identical to kit_r2 (t, M and S: 634 points each, max diff 0.0).
- QA, read after the initial judgment: -14.1 LUFS, true peak -2.5 dBFS, LRA 3.5 LU (the same as r2), 0 unplanned pops, no black, white or frozen frames.
- Platform check: pass, no hard fails. The warning "captions not located" is informational.

## Rubric scores (changed items only; review aids, not predictions of views or retention)
- **frame_integrity:** FAIL changes to **PASS**. There are no glitch frames: B3r is fixed, and there are no black, white or frozen frames.
- **story_logic:** stays 3. The figure no longer breaks. M1 still limits the hook payoff.
- **visual_storytelling:** stays 3. Shot 16 loses its close-in (m18), but shot 15 keeps it.
- **Other items:** as in r2.
  - specs, loudness, audio_integrity, caption_sync and safe_area all PASS.
  - The editorial mean is about 3.3, under the 3.6 acceptance line. Under the user's FINISH direction the verdict turns on blockers only, and none remain.

## What I inspected
- **Metadata and review kit:**
  - Export metadata from ffprobe.
  - `.venv\Scripts\python.exe -I tools/review_kit.py out/tracka-molasses/final.mp4 productions/tracka-molasses/review/kit_r3`: 13 sheets at 6 fps, the hook strip, the loudness timeline, the cuts and the stills.
- **Full-resolution frames:** every frame f590-f910 was extracted.
  - **Viewed every frame:** f736-f807 (`s_*.jpg`) and the card crops f741-f802 (`c_*.jpg`).
  - **1:1 crops:** f794-f802 on the right (`z_794_802.jpg`) and f780-f802 on the left (`l_780_802.jpg`).
  - **Pairs:** the seam pairs f598-601 and f898-901, plus the shot-14 burst f662-677.
- **Measurements and comparisons:**
  - Per-frame card-area measurements f741-f802.
  - The frame-difference scan f590-f910.
  - Pixel diffs of the 6 fps sheets, r3 against r2.
  - Audio cross-correlation against `mix.wav` and the loudness-timeline comparison.
- **Read after the initial judgment:** `out/tracka-molasses/qa/report.md`, `out/tracka-molasses/platform/platform.json` and `productions/tracka-molasses/PICTURE_NOTES.md`.
- **Code read:** `story.ts:45-60, 130-140, 188-198` and `cast.ts:300-315`.

## What I could not do
- **Hearing:** I cannot hear audio. Its integrity was established by numerical identity with the r2/r1 mix and the loudness timeline.
- **Transcript:** the kit did not write `transcript.json` (as in r2). The audio is identical, so the r1 word timings still apply.
- **Earlier frames:** no full-resolution r2 frames survive (the export is overwritten on each render). The r2 comparison for f600-899 rests on the 6 fps sheets from the same tool and on the r2 every-frame thumbnails.
- **Late frames:** f911-f1903 were not re-viewed frame by frame. They are pixel-identical to r2 at 6 fps and come from unchanged chunk files.
- **Phone viewing:** phone-size viewing was approximated with 200-270 px thumbnails.
