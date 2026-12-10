# INITIAL JUDGMENT: tracka-lead (Track A, profile stickman)

Written 2026-12-06 BEFORE reading TECH_REPORT, BRIEF, PICTURE_NOTES, STORYBOARD, cue sheets or any producer note. Inputs read so far: stickman brief and profile, Track A STYLE_GUIDE and VOICE_PROFILE, breakdowns 7xS87iActkU and i4hYq1oSXTg, rubric, SCRIPT.md (sources) and narration.txt (as the claim list), and my own evidence from `out/tracka-lead/final.mp4`.

I cannot hear audio. Listening proxies: faster-whisper word timings (my transcript, `kit/transcript.json`), ebur128 and astats on the export, a 50 ms RMS envelope, and the kit loudness timeline.

## Provisional verdict: REVISE (1 blocker)

## Blocker
**B1. 00:32.97-00:37.03: the ice-core picture shows the opposite of the narrated fact.** The narration says "the newer layers held far more than the old ones". The picture has already set up grey as the code for lead: the grey-filling vial at 8.3-9.7 s, the grey specks from 9.8 s, the grey sample bottle at the ocean surface against a white bottle at depth (30.5-32.9 s), and later the grey blood-tube level that drops. But the ice core puts its grey bands at the OLD end:
- In the Greenland rig (33.4-34.4 s) the vertical core is pale at the top (the newest ice) and darker grey toward the bottom (the oldest).
- The horizontal pan (34.47-37.03 s) shows pale bands while the caption reads "newer" (34.6 s) and dark grey bands while it reads "old" and "ones" (36.2-36.8 s).

So any viewer who reads the colour code learns "older ice had more lead", which is backwards. The pale, low-contrast barcode frame is also hard to recognise as an ice core at all. This is a factual error in the picture on an evidence beat. Evidence: `review/kit/sheet_006.jpg` and `sheet_007.jpg`, plus my own full-resolution crops at 33.4, 34.3, 34.6, 35.5, 36.2 and 36.8 s.

## Majors
- **M1. 00:42.00-00:43.13: the antagonist ghosts out on "pushed back hard".** The suit character turns semi-transparent under a grey veil for about 1.1 s: the chair outline shows through his torso and the top of the frame goes grey. It reads as a faulty fade or opacity glitch, and it weakens the "hard" pushback beat. Evidence: a 10 fps strip from 41.6 to 43.4 s and a full-resolution crop at 42.6 s. At 43.2-45.3 s the suit in the two-shot is also washed out by lamp bloom, though still readable.

## Minors (listed, not required)
- m1 0:00.00-0:03.80: the "LEAD" label on the hook dial is white on cream and is cropped by the right frame edge until about 2 s. The needle-past-LEAD gag depends on the caption.
- m2 0:03.30-0:03.83: the rock's two eyes sit next to the caption, so it reads "o o instead". The hero is half out of frame on the left.
- m3 0:12.10-0:13.80: the feather/flour analogy does not land in the picture. The feather is a tiny white speck, the flour puff appears on the flour-bag pan, and that pan drops. The analogy's point is that flour on the feather makes the feather read heavy, and the picture does not show that.
- m4 0:29.30-0:34.40: the scientist reappears in an orange outfit and cap on the ship and in Greenland. Only the narration's "he" ties him to the white-coated scientist.
- m5 Whole video: captions sit at y 60.7% (style guide: 70.5%) and appear about on the word onset (median +0.01 s against whisper; the guide asks for about 4 frames early). Readable and in sync; this is a style deviation only.
- m6 Proper nouns are lowercase in the captions ("earth", "greenland", "america"), and 4.55 is captioned as four cards ("four / point / five / five").
- m7 0:48.33: for 1-2 frames the BANNED stamp reads "ANNE" (clipped at the card edge). From 48.5 to 49.4 s the caption sits on top of the stamp text.
- m8 0:19.07-0:22.90: the same globe composition is held for 3.8 s with only a slow drift until the banner appears at 22.0 s.
- m9 Audio: the bed is very low. Between sentences the 50 ms envelope falls 25-30 dB below the speech median for 0.2-0.4 s (11.8, 18.8, 24.2, 25.8, 36.7, 45.0 and 52.5 s), so the gaps may play as dead air. Whisper also finds 6 inter-word gaps of 0.5 s or more (the longest is about 0.8 s at 50.1-50.9 s), against the profile's "none over 0.5 s". Whisper end times are imprecise, so this is UNVERIFIED by ear.
- m10 0:56.50-0:58.40: the payoff image is the rock in front of a pale city window. It does not show cleaner air (the street at 55.5 s does have a blue sky, unlike the dusky sky at 38.6-50.9 s).
- m11 Acting: there are few notice-react-act beats and almost no comic reaction compared with the references (no boss flood or steam gag). The deadpan rock carries most of the humour.

## Checks that passed (my own measurements)
- 1080x1920, 30 fps, h264 + AAC 48 kHz, 58.40 s, A/V lengths equal. Rec.709 tags.
- -14.1 LUFS integrated, true peak -2.5 dBFS, LRA 2.3 LU, sample peak -2.48 dBFS, no clipping.
- Frame scan of all 1752 frames: no single-frame spikes, no frozen runs of 12 frames or more, luma 104-215, no black frames.
- Voice starts at 0.00 s and a caption is on frame 0. No intro, outro or CTA. The last word ends at about 57.7 s, followed by a 0.7 s hold.
- 3.81 words/s over the speech span (profile 3.3-3.8).
- Narration facts are all correct against my knowledge and the SCRIPT sources: Canyon Diablo meteorite lead, an early clean room, redistilled reagents, 4.55 Gyr (modern 4.54 +/- 0.05, consistent), surface ocean against deep, Greenland ice rising, tetraethyl lead, industry funding pressure, the US ban for road use on 1 Jan 1996, falling blood lead.
- Planted prop paid off (the rock is on frame 0 and in the last shot).
- Transcript matches narration.txt word for word (218 whisper tokens against 220 words; "four point five five" was recognised as "4 .55").

## Provisional scores (rubric 1-5)
hook 4, promise_payoff 4, story_logic 4, pacing 4, originality 3, visual_storytelling 3, character_acting 3, voice_delivery 3, sound_design 3, caption_readability 4 (editorial mean 3.5); style_fidelity 3.
