# Initial judgment: trackb-proto1 "The Late Book" (blind, before reading producer material)

Written 2026-12-05 by the independent critic. At this point I had read only `docs/critic/roblox-brief.md`, `docs/critic/roblox-profile.md`, `workflow/rubric.json`, `research/track-b/STYLE_GUIDE.md`, `research/track-b/VOICE_PROFILE.md` and the breakdowns `324_TrLWnaY.md` and `geNLSuMu2lc.md`. I had NOT read SCRIPT, BRIEF, STORYBOARD, PICTURE_NOTES, VOICE.md, TECH_REPORT, qa/report.md or the PoC critique.

I cannot hear audio. Listening proxies used: faster-whisper medium word timings on the final mix (`kit/transcript.json`), Demucs voice/non-voice separation of the final mix (voice-minus-bed per 400 ms window), the loudness timeline (`kit/loudness.png`), sample peaks, and spectrograms of the loud passages.

## Evidence I produced
- `kit/` from `tools/review_kit.py` (17 contact sheets at 6 fps covering all 83.63 s, every frame of 0-3 s in `hook_strip.jpg`, loudness, 48 scene-cut stills). The kit's own transcript step crashed (PyAV `metadata_errors` keyword error), so I transcribed separately into `kit/transcript.json`.
- Dense strips: `kit/strip_s60s62_7410-7766.jpg` (f2225-2330, every 3rd frame), `kit/strip_s62s65_7766-8363.jpg` (f2330-2508, every 3rd frame), `kit/strip_chase_4927-5300.jpg`, `kit/strip_hand_5830-6167.jpg`.
- Full-resolution frames in `kit/frames/` (f0000-f2508 at the key moments).
- Own measurements: frame differences on `nocap.mp4` for cuts; caption masks from final minus nocap for caption geometry and caption-onset timing.

## Measured
- 1080x1920, 30 fps, 2509 frames, 83.63 s, h264 High, BT.709 tags, AAC 48 kHz stereo. No black frames (blackdetect), no frozen run of 12 frames or more, sample peak -2.50 dBFS with 0 samples at 0.99 or above.
- Speech: first word 0.00 s, last word ends 82.88 s, 324 ASR words, 3.91 words/s. 14 words in the first 3 s. Pauses over 0.25 s: about 13 per minute by ASR word ends (these overstate gaps). Longest pauses: 0.60 s after "two," (75.36 s) and 0.52 s after "attic." (77.10 s).
- Cuts (my consolidated count): about 61 cuts, 44 per minute, median shot 1.33 s, 31% of shots under 1 s, longest 2.64 s (15.83-18.47). 93% of cuts fall within 0.12 s of a word start. Reference (STYLE_GUIDE): 108-152 cuts per minute, median shot 0.23-0.52 s, 82-90% under 1 s.
- Captions: one word per card, lower case, white bold rounded sans with a dark outline. Centre at 60.2% of frame height (band 57.5-62.9%), height 5.6%. On screen 99.6% of the time. Onset minus ASR word start: median -27 ms, 77% within 67 ms, 86% within 100 ms (ASR timing itself is good to about +/-50-100 ms).
- Voice versus non-voice (Demucs): median margin 10.9 dB during speech. Mom's "Rule" is 9.2 dB (20.04 s) and 11.1 dB (74.50 s) above the median word level and both times sits at the limiter ceiling. ASR word probability for "Rule" is 0.018 and 0.006: the word is not recognised either time. Non-voice peaks (likely SFX) at 33.5, 42.8, 48.0, 51.0-51.3, 79.3 and 81.9 s line up with the thumps, the white flash, the scream, the giant's step and the stamp.

## Blind verdict: REVISE (leaning), no blockers found

What works:
- The hook is on formula and specific. The narration says "In my world, a library book that's late grows legs" by 2.3 s. There is a caption in frame 0, and a dutch tilt levels within about 3 frames. The first frame already shows the payoff image: a book with legs, a LATE stamp and a footprint on an F homework sheet.
- The structure follows the guide: a day-by-day rule list (1/4/7/10), "I'm Theo, I'm 10" at 10.7 s, and Mom's catchphrase "Rule number one, we always give things back" planted at 20 s. Mom's own 26-years-late book flips that catchphrase in the sting. A countdown device runs through it (DAY overlays, calendar X marks), with props planted and paid off (rule sign, due-date slip, LATE stamp).
- The faces read well: worried Theo with sweat drop and tears, the angry book, and Mom's pale-face gag at 1:13. Theo's new scared face (77.5 s) reads as scared, not a grin.
- No Roblox UI, no logo, original story. The voice runs continuously at the profile rate. Caption sync is good.

Initial findings (to be re-checked after reading the producer material):
1. MAJOR: 74.37-75.80 (f2231-2273). Mom says "rule number two" over a shot of the RULE #1 sign. The lower two thirds of the frame is a blank wall, and rule two never appears on screen. This sets up the sting.
2. MAJOR: pacing and style drift. About 44 cuts per minute against 108-152 in the references, and the median shot is about 3-4 times longer.
3. MAJOR (borderline): 60.27-61.60. On "it grabbed my finger with one page", the page points away from Theo's hand, which is an out-of-focus block at the frame edge. No contact is ever shown, so the emotional turning point is not staged.
4. MINOR/MAJOR: 75.80-79.17. The attic hatch is never set up (the tilt-up shows a plain ceiling), and the "the hatch creaked" shot (78.13-79.17) is a gold block falling on a grey plane, which does not read as a hatch.
5. MINOR: 82.43-83.63, the restaged final shot. Mom has her hands up and Theo is on the floor, as asked. But the giant book is no taller than Mom, and her raised hand hides its eyes and part of the title, so it does not tower.
6. MINOR: caption "twentysix" (81.83-82.40) is misspelled.
7. MINOR: Mom's "Rule" lines are about 9-11 dB hotter than the rest and ASR cannot recognise the word. This needs a listening check.
8. MINOR: Theo's outer hair spikes float detached from the head in every close-up (e.g. f0330).
9. MINOR: Mom and Theo interpenetrate at 77.50-78.13 (f2326).
10. MINOR: weak props and inserts. The calendar is half off-frame with the caption over its digits (3.43-4.30). The lunchbox at 13.07-13.73 and the cereal box at 31.67-32.70 do not read. The door close-up at 36.97-38.80 is static for 1.8 s and no lock is shown. In the chase (49.27-50.97) the book sits at Theo's hand and reads as carried.
11. MINOR: story details. "Day four, it learns your address" does nothing, because the book already lives in the house. "I have never been late since. That night, I promised Mom" is in a slightly backwards order. The 26-year-old book has the same title and the same MAR 3-11 slip as Theo's, which may make viewers think Theo's book came back.
