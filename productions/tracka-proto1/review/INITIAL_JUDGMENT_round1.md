# Initial judgment: tracka-proto1 "The Bounty That Bred Rats" (written before reading any producer file)

Reviewer: independent critic, profile stickman (Track A). Written 2026-12-05.

## Read before this note
- docs/critic/stickman-brief.md, docs/critic/stickman-profile.md, workflow/rubric.json
- research/track-a/STYLE_GUIDE.md, VOICE_PROFILE.md, breakdowns 7xS87iActkU.md and i4hYq1oSXTg.md
- The export out/tracka-proto1/final.mp4 (ffprobe: 1080x1920, 30 fps, 1775 frames, 59.167 s, h264 + AAC 48 kHz stereo, BT.709)

NOT read yet: SCRIPT.md, BRIEF.md, STORYBOARD.md, PICTURE_NOTES.md, shots.json, qa/report.md, any TECH_REPORT. The only producer-side text I had was the caller's task message (title, duration, loudness, check list).

## My evidence
- Reused review/kit (built 20:36 from the same final.mp4, last modified 11:11): sheet_000-011 (6 fps, whole video), hook_strip.jpg (every frame 0-3 s), loudness.png/json, cuts.json (22 cuts), stills/.
- The kit's transcript step had failed (PyAV `metadata_errors` error). I made review/kit/transcript.json myself: faster-whisper small, from a 16 kHz mono WAV extracted with ffmpeg, 212 words.
- My own frame work (scratchpad): full-res frames at about 45 points; every-frame strips f112-f147, f770-f817, f930-f977, f1070-f1141, f1225-f1272; a crop of the rat-cage shot (f1430-f1475); frame-difference scan of all 1775 frames (static spans, jumps); caption-band change detection compared with transcript word starts; caption centre-y measurement.
- Audio: I cannot hear. Proxies: ebur128 (-14.1 LUFS I, LRA 2.7 LU, TP -2.4 dBFS), 20/50 ms RMS envelope, silencedetect, gap levels between transcript words, low-band and high-band onset detection, whisper word confidence.

## First impression (as a viewer)
A clear, well-told version of the 1902 Hanoi rat-bounty story. The characters are on-model for the track: round heads, ink outlines, costume torsos, thin limbs, lit 3D sets. The camera keeps moving, with a new set-piece about every 2.4 s, and one-word captions in the track's font. The ending lands: "They wanted fewer rats, and they paid people to make more." plays over a rat staring into the lens at the same counter as the opening frame. The ending is good and loops back to the start.

## Main problems spotted, before producer context
1. 36.50-37.67 (f1095-f1130), "makes more rats": the explanation's key line shows a tiny rat on straw, then a large flat grey-and-orange half-dome that fills the lower frame. Nothing on screen shows "more rats". Provisional MAJOR.
2. 47.50-49.10 (f1425-f1473): the caged rat's eyes sit under the caption ("rats / just / for / their / tails") for the whole shot. A face is under the caption band. Provisional MAJOR.
3. 3.90-4.50 (f117-f135): while the camera cranes up, a flat, unoutlined navy rectangle and a purple sunburst plane slide through the upper-middle of the frame over the crowd. In the first 5 s this looks like a render error. Similar camera-through-geometry moments: 26.07-26.27 (7 frames inside a blurred hat between two cuts) and 46.17-46.50 (sign post and board fill the frame). Provisional MAJOR for 3.9-4.5, MINOR for the others.
4. 33.88-34.10: the whole mix drops to digital silence (about -80 dB) for about 0.22 s, then snaps back within 20 ms. It could be a deliberate stop. Provisional MINOR until I know the intent.
5. 32.50-35.50: the dead rat ("A dead rat pays once") hangs at x 0.78-1.0, y 0.66-0.92, inside the right button column and the bottom UI zone. Provisional MINOR.
6. 31.47-32.50: the "no tails" close-up crops off the rat's head. The pink stump can read as a nose, so the twist relies on the caption. Provisional MINOR.
7. 17.8-19.2: a "TAILS TODAY 20,000+" counter appears during the professional-crew phase. The narration only later introduces "just bring us the tail as proof" as the new rule, which muddles why the tail rule mattered. Provisional MINOR.
8. Hook: the voice opens with a date ("In 1902, the French government in Hanoi ..."). The odd act ("paid one cent for every rat tail") lands at 2.3-4.2 s. The frame-0 image (an off-screen hand holding up a tail as tall as the official) is odd but hard to parse. Provisional MINOR (hook 3/5).
9. Style deviations: caption centre y is 60.4% (the reference is 70.5%). Captions appear with the word (median +0.03 s after the whisper onset) instead of about 0.13 s before it. There are 22 pauses of 0.25 s or more in 58 s (the voice profile allows 0-8 per minute), the longest 0.50 s. Provisional MINOR each.
10. Small staging items: the stamp covers the official's face (26.30-26.80); "set the rat free" shows an empty cage (41.3-42.2); an ambiguous white disc stack (55.2-55.9); the official's face at the top edge (10.0-10.5); both faces cropped in the 54.1-55.9 two-shot.

## What works
Voice from 0.0 s and a caption on frame 0. Rate 3.63 words/s (212 words / 58.4 s). Loudness and true peak match the reference profile. No frozen spans except the deliberate 0.8 s end hold. No black frames; the spyglass mask is deliberate. A/V lengths match. Caption text matched the transcript wherever I sampled. Clear expression changes: sweat drops, a green plague face, a shocked face, a purple embarrassed face, a deadpan catcher. A planted prop pays off: rat at the counter at frame 0 and again in the last shot. No intro, outro or CTA.

## Factual (from my own knowledge only; sources not yet read)
Hanoi 1902 under French rule, new sewers in the French quarter, plague fear, hired rat catchers, single-day kills above 20,000, a 1-cent bounty on tails, tailless rats, rat farms, the bounty ended: all consistent with the commonly cited account (Michael G. Vann's research). I saw no factual error. To be checked against SCRIPT.md sources.

## Provisional verdict
REVISE: three provisional majors (items 1-3) and no blockers. Fixes are local: re-stage three shots, plus optional caption and staging tweaks. Provisional editorial mean about 3.5, just under the rubric's 3.6 acceptance line.
