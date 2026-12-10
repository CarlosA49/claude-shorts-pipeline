# Initial judgment: poc-roblox ("Shoe Size"), export out/poc-roblox/r30/final.mp4

Written 2026-12-04 by the final critic (profile: roblox / Track B) BEFORE reading TECH_REPORT.md, POC_REPORT.md, qa/report.md, narration.txt, words.json, BRIEF or any producer note. Sources used up to this point: docs/critic/roblox-brief.md, docs/critic/roblox-profile.md, research/track-b/STYLE_GUIDE.md, research/track-b/VOICE_PROFILE.md, breakdowns ae_MKfVpmz0.md and geNLSuMu2lc.md, workflow/rubric.json, and my own evidence from the export.

**Leaning: REVISE.** One blocker (a frame-integrity glitch) and several majors. The workflow clearly produces a coherent, safe, on-formula micro-story, so as a pipeline proof of concept it shows something real. As a Track B short it is not ready.

## How I listened
I cannot hear audio. In its place I used: ebur128 integrated/true-peak/LRA; a 10 ms RMS envelope with <200 Hz and 300-3400 Hz bands plotted against word spans and cuts (scratch env.png); per-20 ms voicing, F0 and spectral centroid in ambiguous windows, to tell voice from effects; and two independent faster-whisper transcripts (small and medium) with word times and probabilities. The kit's built-in transcript step crashed (PyAV/faster-whisper `metadata_errors` incompatibility in the reverse-video venv). I re-ran it by decoding through ffmpeg to numpy and wrote the result to kit/transcript.json (small model).

## What the video is (as seen and measured)
- 12.50 s, 1080x1920, 30 fps, 375 frames, h264 High (yuvj420p, full range, BT.601 tag), AAC LC 48 kHz stereo; A/V both 12.500 s.
- 5 shots, 4 cuts (3.50, 6.70, 8.90, 10.20 s). Shot lengths 3.50 / 3.20 / 2.20 / 1.30 / 2.30 s.
  1. Static wide kitchen (0.00-3.47). A blocky avatar (yellow shirt, blue trousers, red shoes, block hair, decal smile) walks in from the left edge and turns to camera. The top ~30% of the frame is a flat grey ceiling plane and the bottom ~40% is empty cream floor. A tiny cookie lies on the floor.
  2. Slow push-in, medium shot (3.50-6.67). The face swaps to stern brows and an "o" mouth at 4.73 s, during "Who ate the last cookie?". A plate with **two** cookies stays visible on the counter.
  3. Frontal full shot in a T-pose (6.70-8.87). Arms up and a smile on "not me" (7.43 s). The shoes inflate from 8.30 s; the body is lifted 8.33-8.47 s and the shoes widen 8.50-8.87 s.
  4. Low angle (8.90-10.17). The kid points straight at the lens on "the dog" (9.03-10.0 s), hiding his face. The shoes grow again from 9.87 s.
  5. Hallway push-in (10.20-12.50). The kid stands on/in a large red pill shape between cream walls. The last word ends at 11.28 s, a low boom plays at 11.62 s with a shoe squash, and the caption goes off at 11.90 s.
- Transcript (both models agree except one word): "In my world, every time you lie, your shoes grow a size. So when mom asked, 'Who ate the last cookie?' I said, 'Not me.' [but | Then] it was the dog. Now I live in the hallway." The on-screen caption reads "then". 36 words.

## Findings so far (provisional)
| id | time | sev | finding (evidence) |
|---|---|---|---|
| B1 | 00:10.20 (f306) | blocker | **One-frame empty set at the hallway cut.** In f306 the hallway has no character (red-pixel area 0.00%, frame diff 66.5); he appears in f307. This is an unplanned pop/glitch frame (profile 16 "glitch frames" = blocker; rubric technical frame_integrity fails). |
| M1 | 00:00.00-00:06.67 | major | **Caption contrast.** White fill against the cream floor is 1.13:1 and against the yellow shirt 1.12-1.27:1 (WCAG ratio, sampled f000/f087/f105/f145). That covers 22 of 36 captions, the whole hook included. Only a thin soft shadow separates the text. |
| M2 | whole | major | **Pacing far from the track.** 19 cuts/min against 105-150. Median shot about 2.3 s against 0.23-0.52 s. Two shots run past the guide's "don't hold longer than about 3 s" (3.50 s and 3.20 s; the guide's measured max is 2.62 s). One cut in the first 5 s against 6-17. A 12.5 s piece in this style would carry about 20-30 cuts. |
| M3 | 00:00.00-00:03.47 | major | **Hook picture.** Frame 0 shows an empty kitchen with the subject cut off at the left edge. There is no dutch-tilt swing (5/5 current refs plus 3/3 held-out have one). The rule "your shoes grow a size" (2.04-3.18 s) is spoken over a static wide with no shoe change, so the picture does not plant the premise. |
| M4 | 00:08.30-00:12.50 | major | **The core gag does not read as shoes.** Once grown, the shoes become a smooth red pill/cushion, and in the hallway the kid looks as if he is kneeling in a red cushion. The caption sits on the shoes for 8.43-10.17 s. The shoes do not touch the hallway walls, so the picture never shows *why* he lives in the hallway. |
| M5 | 00:03.83-00:09.80 | major | **Story clarity.** Mom and the dog never appear. During mom's question the kid wears the stern face, so it reads as if he is asking. "The last cookie" is contradicted by a plate with two cookies (3.5-6.7 s) and a cookie on the floor (0-3.5 s). "[but/Then] it was the dog" can be heard as narration that the dog really did it, which makes the second lie ambiguous; the two ASR models disagree on that word (p 0.48 / 0.81). |
| M6 | whole | major | **Voice proxies off the profile.** 3.2 words/s against 3.7-4.3. 7-8 pauses over 0.25 s (about 35/min against ≤5/min), the longest 0.42-0.50 s against the "never over 0.4 s" rule. Speech fills 65-70% of the runtime against ≥93%. Mean ASR word probability is 0.91 against ≥0.95. "Who" (4.70 s) scores p 0.06 / 0.22, so a viewer may mishear the start of the key question. |
| M7 | whole | major | **Loudness against the rubric gate.** -17.2 LUFS integrated, true peak -6.0 dBFS, LRA 3.9 LU. That is outside the rubric window of -16.5..-13.5 LUFS, and 3.2 LU under the profile's ~-14 target (profile: >3 LU = major). It does sit inside the track's measured -17.0..-17.8. The rubric and the track guide conflict here, and the producer must decide which governs. |
| m1 | 00:04.55, 00:06.62, 00:11.56 | minor | No continuous bed. The level drops to digital zero (≤-120 dB per 10 ms) for 0.05-0.13 s three times. The references keep a bed 12-13 dB under the voice for 93-100% of the time. This would be major at full length. |
| m2 | 00:09.03-00:10.03 | minor | The pointing arm is aimed at the lens and covers the kid's face, so the smirk on the lie is hidden. The blamed dog is not in the picture. |
| m3 | 00:10.23-00:12.50 | minor | Hallway lighting turns the yellow shirt olive, and the cream arms nearly vanish against the cream walls (weak figure-ground). |
| m4 | 00:02.60 | minor | Possible caption lag on "grow": the acoustic onset is about 2.50-2.56 s and the caption appears at 2.60 s (1.5-3 frames). Re-check against words.json. The clean-onset checks (so 3.50 vs 3.50; who 4.67 vs ~4.70; I 6.70 vs ~6.74; every 0.90 vs ~0.94; then 8.43 vs ~8.40) are all within 2 frames. |
| m5 | container | minor | yuvj420p, full range, BT.601 matrix, primaries/transfer untagged. Platforms usually cope, but the colour may shift. |

## What works
- The "In my world, [conditional absurd rule]" hook formula with the first word at 0.00 s and a caption in frame 0 (matches the guide).
- Captions are one word each, lower case, white bold sans with a soft shadow, centred at about 68% height and about 5% of frame height. Timing is within 2 frames at every clean onset I could measure.
- The blocky avatar with a decal face and block hair reads as Roblox-style. The walk is the classic swing and the face swaps are readable. The rig is consistent across all shots. No Roblox UI, logo or third-party assets. Hard cuts only. No CTA or end card.
- Three SFX are in sync with the action: the growth-1 onset at 8.30 s against motion at 8.30-8.33 s; growth 2 at about 9.80 s against visual 9.87 s (+70 ms); the boom at 11.62 s against the shoe squash at 11.60-11.67 s. No clipping.
- Content is safe and kid-appropriate (a lying-has-consequences moral). It makes no Roblox claims, so there is nothing to verify or get wrong.

## Provisional scores (rubric 1-5)
Editorial: hook 3, promise_payoff 3, story_logic 3, pacing 2, originality 3 (a Pinocchio-style lie-growth transposed to shoes), visual_storytelling 2, character_acting 3, voice_delivery 2, sound_design 3, caption_readability 3. Mean 2.7 (gate 3.6; three items under the min of 3). Style fidelity 2. Technical: frame_integrity FAIL, loudness FAIL (rubric window), the rest pass or are pending a check against words.json and the preset.

## Length context
At 12.5 s the following do not apply and are not counted: narrator name/age by 15 s, a rule-of-three world tour, a countdown device, a parent catchphrase flip, beat-timing fractions, and plant/payoff across minutes. They would all be required at full length (132-168 s). The cut rate, speaking rate, pauses, caption contrast, hook picture and frame integrity are length-independent and are counted.
