VERDICT: PASS

# Re-review r2: tracka-emus (Track A, stickman profile)

Reviewer: final-critic (same independent profile as CRITIQUE.md). Date 2026-12-07. Export: `out/tracka-emus/final.mp4` (written 2026-12-06 23:10): 1080x1920, 30 fps, 1970 frames, 65.67 s, h264 yuv420p + AAC 48 kHz stereo. Direction: blockers only (FINISH, do not polish). Timestamps are mm:ss.hh with the 30 fps frame numbers in brackets.

## Result
Both blockers are fixed and I found no regression. Visual changes are limited to the four stated ranges; the wheat shot changed further than stated, through about f275, and is clean. The audio is the new mix and its SFX now land on their pictures. One major from round 1 remains: M1, the fences beat. It is not required under this direction.

## Blockers from CRITIQUE.md: status
| id | round-1 finding | r2 evidence | status |
|---|---|---|---|
| B1 | 00:47.30-00:48.80 [f1419-1464]: "9,860 ROUNDS" clipped to ",860 ROUNDS" | `kit_r2/mos_report.jpg` (f1430, f1445, f1460, f1464): the full "9,860 ROUNDS" sits inside the paper with clear margins once inked (f1430 is the designed left-to-right ink reveal); `kit_r2/strip_chunk_boundaries.jpg` row 4 (f1415-1422): reveal starts smoothly | FIXED |
| B2 | 00:42.50-00:44.10 [f1275-1323]: calendar pages NOV 9/10/11 after the 13 NOV card | `kit_r2/crop_wheat250_cal1300.jpg`, `kit_r2/crop_cal_f1290.jpg`, `kit_r2/mos_calendar.jpg`: pages read "NOV 1932 27", "DEC 1932 3", "DEC 1932 10"; all lie within the second phase (13 Nov-10 Dec), and the last page is the recall date the narration gives next | FIXED |

## Majors from CRITIQUE.md: status (not required)
| id | status | evidence |
|---|---|---|
| M1 fences, 00:12.20-00:14.23 | UNCHANGED, still major | Range not re-rendered; tile comparison shows identical frames |
| M2 gun jam, 00:27.23-00:29.47 | IMPROVED, now minor | `kit_r2/mos_jam.jpg`: a yellow "?" pops above the gunner at f835 (27.83 s, on "jammed") and holds to f884; the face changes to narrowed eyes at f845. The reaction now reads. The gun is still a knee-high prop at his feet and the jam spark is small |
| M3 SFX timing | FIXED (three small leftovers, minor m14) | New `audio/cues.md` and onsets on the new `audio/stem_sfx.wav`. Checked against the picture: emu feet 10.85 (emus 10.83), wheat 12.20, fence 13.00, truck in 16.80, crate 20.20, scatter 23.20, jam 27.35 with clunk onset 27.90 (+70 ms after the "?" at 27.83), truck 29.50, calendar 31.90 and 39.60, tally 32.80/33.40, truck away 36.70, desk 37.90, truck out 40.50, time-lapse 42.50/43.20 and 55.90, report 45.30/46.60, bullets 48.85, "?" blip 50.60, telegram 51.60/52.90, poster 53.80, PAID 54.80, coins 55.00, queue tick 60.30: all on their pictures. The old exposed blip at 47.55 is gone (export RMS -38.6 dB there vs -20.3 dB at 50.60). The music stem has no gap at 50.0-51.6 any more (silencedetect -60 dB/0.5 s finds only the 65.08-65.67 tail) |

## Regression scan (what I re-inspected)
- **Whole picture, compared with round 1.**
  - Re-ran `tools/review_kit.py` into `review/kit_r2/` (sheets at 6 fps, hook strip, loudness, cuts).
  - Compared all 394 sheet tiles with round-1 `review/kit/` tile by tile. The only tiles that differ are 8.17-9.17 s (the wheat shot, f245-275; this extends past the stated f242-260 but stays inside shot 5, f242-281), 27.67-29.00 (jam), 42.67-43.50 (calendar) and 47.50-48.67 (report). Everything else is identical.
- **Every frame.** Pop/freeze scan of all 1970 frames: 0 pop candidates, 0 frozen runs of 12+ frames, no black frames; the largest diffs are the 34 cuts.
- **Boundary frames** (diff profile plus strips): f242, f261, f282, f828, f885, f1275, f1324, f1419, f1465. All continuous: `kit_r2/strip_f242-265_wheat.jpg` (smooth sway, no step), `kit_r2/strip_f266-284.jpg` (clean cut to the price board at f282), `kit_r2/strip_chunk_boundaries.jpg` (f824-831, f1270-1277 dissolve, f1320-1327, f1415-1422).
- **Captions.** Caption-band change detection over all frames: 213 changes for 213 words. The one card the detector missed (f124 "lost") is on screen (`kit_r2/strip_capband_f118-129.jpg`). Cards in the changed ranges read correctly ("thousand/rounds/that", "almost/a/month", "jammed/after"). Sync is unchanged from round 1: onsets 1.4 f before the words.json word starts.
- **Audio, whole programme.**
  - Export: ebur128 -14.1 LUFS, LRA 2.6 LU, TP -2.5 dBFS; silencedetect -45 dB/0.25 s finds none.
  - The export audio matches the new `audio/mix.wav` (0-sample lag, residual -46.8 dB, which is AAC noise).
  - Stems: voice -13.2 LUFS (unchanged), music -30.6 LUFS (about 17 LU under the voice), SFX -39.4 LUFS.
  - The key-line windows (0.00-4.85, 61.07-65.67 s) are still free of SFX: no SFX onset in either window; the moved bullet clink sits at 58.30.

## Rubric (changes from CRITIQUE.md only)
- Technical: all PASS (specs, loudness, frame integrity, audio integrity, caption sync, safe area with the same m8 caveat).
- Editorial:
  - story_logic stays 4: B2 fixed, and the fences and line-up gaps remain.
  - sound_design rises from 2 to 3: the SFX now support the picture, but there are no comedic sound accents beyond the planned hits.
  - character_acting stays 3: the jam reaction improved, but most figures still stand static.
  - The other scores are unchanged: hook 4, promise_payoff 4, pacing 4, originality 3, visual_storytelling 3, voice_delivery 3, caption_readability 4.
  - Mean 3.50, minimum 3.
- Style fidelity: unchanged at 3.
- Domain: unchanged except expressive acting, which is now nearer 3 than 2-3 (the jam reaction is present).
- Note: the rubric's `min_mean_editorial` is 3.6, and this export scores 3.50. Under the blockers-only direction this is advisory and not a gate. The cheapest lift would be M1 (fences), which is not required.

## Remaining findings (not required)
| id | timestamp | severity | evidence | note | role |
|---|---|---|---|---|---|
| M1 | 00:12.20-00:14.23 [f366-427] | major | round-1 `kit/strip_12.4-14.5_fences.jpg` | "Flattening fences" still not visible; empty field for about 0.8 s | animator |
| M2 | 00:27.23-00:29.47 [f817-884] | minor (was major) | `kit_r2/mos_jam.jpg` | Reaction now present; gun still small at the gunner's feet | animator |
| m14 | 00:11.10, 00:12.55, 00:56.40 | minor | `audio/cues.md` | Three short paper cues (petition paper wave 0.19 s, desk paper slap 0.11 s, form shuffle 0.14 s, -20/-21 LU, no onset visible above the beds) still play over the emu shots and the farm time-lapse. I left them out of the round-1 M3 table: my omission, not a regression | audio-director |
| m1-m13 | as in CRITIQUE.md | minor | CRITIQUE.md | Unchanged (m11, the music gap, is now resolved) | various |

## What I could not inspect
I cannot hear the audio. Timbre, emphasis and how the new pad over 50.0-51.6 s sounds are UNVERIFIED; my proxies were stem levels and onsets, export-vs-mix residual, loudness and silence maps. I did not open platform_check output, and I did not test a real-device overlay.
