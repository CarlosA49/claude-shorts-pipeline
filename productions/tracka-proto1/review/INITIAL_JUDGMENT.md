# Initial judgment, round 2: tracka-proto1 "The Bounty That Bred Rats"

Reviewer: independent critic, profile stickman (Track A). Written 2026-12-06, BEFORE reading any producer file for round 2 (BRIEF.md, SCRIPT.md, STORYBOARD.md, shots.json, PICTURE_NOTES.md, qa/report.md, review/round2/*) and before opening the round-1 critique (now `CRITIQUE_round1.md`).

## What I knew before looking
The coordinator's task message lists the round-2 fixes: F1 straw mound with six baby rats (f1095-1130), F2 caged rat re-framed (f1425-1473), F3 hook crane re-routed (f117-135), F4 stamp thud moved to 26.43 s (f793), F5 bed gap at 33.90-34.10 filled, F13 the rat leaves the cage on "free". The message also gives the caption band (56-66 % height). That is the only producer information I had.

## What I inspected (my own evidence)
- `out/tracka-proto1/final.mp4`: h264 1080x1920, 30 fps, 1775 frames, 59.17 s, AAC 48 kHz stereo (ffprobe). ebur128: -14.1 LUFS, LRA 2.7 LU, true peak -2.4 dBFS.
- Kit `review/kit_round2/`, made by `tools/review_kit.py`: sheet_000-011 (whole video at 6 fps), hook_strip (every frame 0-3 s), loudness.png/json, cuts.json (23 cuts), stills/. The kit's transcript step failed (a PyAV `metadata_errors` TypeError), so I made `transcript.json` myself: faster-whisper small, run on raw 16 kHz PCM. It gives 212 words.
- Full-frame-rate strips (stored in `kit_round2/evidence/`): hook f0-72; crane f98-160 in both rounds; straw f1064-1136 in both rounds plus every frame f1105-1124; cage f1232-1270 in both rounds plus f1239-1247; caged rat f1422-1476 in both rounds; stamp f786-801; board f540-562; reaction f1626-1676; end f1700-1774; no-tail reveal f930-968; safe-zone frames across the whole video (safe1-3).
- Frame diff, round 1 vs round 2 (135x240 grey). Changed spans: f95-158, f1076-1130, f1239-1259, f1398-1415 (farm wide, same mound), f1425-1479, f1486-1562 (small, max 6.7). Everything else is identical to within encoder noise, so the edit did not shift timing.
- Audio diff, round 1 vs round 2 (10 ms RMS). Changes only at 26.27-26.57 s (stamp) and 32.9-34.7 s (bed fill).
- `audio/mix.wav` matches the export audio at 0 ms lag (correlation 0.99999), so I could use the stems as listening proxies. Stem envelopes: SFX onsets, music level, voice pauses.
- Caption timing: I detected caption swaps from the white-fill-plus-black-outline mask in the caption band (200 swaps). I compared them with whisper word starts (`evidence/capsync.txt`).

I cannot hear audio. For sound I used loudness curves, stem envelopes, onset detection and word timings.

## Fix check (from the picture and the sound only)
| Round-1 item | What I see | Initial status |
|---|---|---|
| F3 hook crane | The navy blocks and the purple-lit awning underside are gone. The sign back is now a plain tan board and the awning underside is flat red/white with ink lines (f116-140). A residual: at f137-140 the lens grazes the awning, which shows a hard straight slice edge for about 4 frames. | fixed (residual minor) |
| F1 straw mound | The blue-grey dome is replaced by a pale straw disc. Six rats appear on it over f1108-1122, on "more rats". It reads as a nest, though it looks like a flat mat more than a mound. The farm wide shot (f1398-1415) shows the same disc. | fixed |
| F2 caged rat | Rat eyes are at y about 0.47 and the caption sits on its belly (f1426-1470). | fixed |
| F4 stamp thud | The SFX stem onset is at 26.430 s. The visual impact (lowest stamp, red splatter) is f793 = 26.433 s. | fixed |
| F5 bed gap | Round 1 was at -77 to -81 dB in 33.90-34.05. Round 2 has a continuous bed at about -44 dB, still the quietest point of the mix (momentary about -38 LUFS), but there is no hole. | fixed |
| F13 rat leaves cage | The rat is present now (round 1 had an empty cage). But it starts the shot outside the cage, in front-left (f1239-1244), then hops up into the doorway (f1245-1246) and runs off right (f1247-1262). So it crosses the door on "the rat" (about 41.5 s), and on "free" (41.68 s) it is already running. It reads as "a rat scurries past an open cage". | partly fixed (minor) |

## Whole-short findings (initial)
No blockers. I have not found a major yet.

Minor items:
1. Hook (0.0-4.5 s). Frame 0 is a good visual oddity: an official dangles a long tail beside a rat staring at the lens, with tails on the counter. A caption is on f0 and the voice starts at 0.0. But the first 2.2 s of speech are date and place ("In 1902, the French government in Hanoi"). The bounty idea is only spoken at 2.3-4.5 s. The camera is nearly still for 2.3 s, which the guide allows if the hero acts.
2. 17.9-19.2 s (f537-575): the caption sits on the lower rule of the "TAILS TODAY" board, so two text layers touch. The numbers stay readable.
3. 54.2-55.9 s (f1626-1677): the camera drifts right during the official's purple-face reaction to "worse", and his face goes half out of frame left. The white disc stack that rises between the two men (f1650-1677) has no clear meaning.
4. SFX coverage. The SFX stem is silent for 0-5.0 s (the coin landing in the palm at 2.87 s is the first impact of the video, and the crane has no whoosh), 28.3-39.5 s (spyglass, tailless rat, release, nest pops, tail-coin), 49.3-52.9 s and 55.5-59.2 s (jar, final snap zoom). The music stem may carry hits that I cannot identify.
5. Voice pauses. There are 14 pauses of 0.25 s or more in the voice stem (14 per minute), against 0-8 per minute in the references. The longest is 0.42 s and none is over 0.5 s. Rate is 3.58 words/s, inside 3.3-3.8.
6. Caption style against the guide: centre y 60.3 % (guide 70.5 %), white-fill glyph height about 5.0 % of the frame (guide 4.2-4.4 %). Swaps land about at the word (median +27 ms vs whisper starts, p10 -73, p90 +120 ms), not about 133 ms early. Readability is good: one lowercase word, white with black outline.
7. 25.97-26.30 s (f779-788): the camera pushes into a catcher's hat, which fills the screen as a blur for 7 frames before the hard cut to the stamp. It reads as a clip-through.
8. Phone-size legibility: the rats are tiny in the sewer run (8.3-9.5 s) and in the cage row (37.8-38.7 s).
9. 26.30-26.80 s: the stamp block hides the official's face for most of the stamp beat.

## Initial scores (rubric 1-5)
hook 3, promise/payoff 4, story logic 4, pacing 4, originality 3 (a well-known "perverse incentive" anecdote, told with fresh visuals), visual storytelling 4, character acting 3, voice delivery 4 (measured only; emphasis UNVERIFIED), sound design 3, caption readability 4. Editorial mean 3.6. Style fidelity 4.
Stickman domain: pose readability 3, staging 4, motion continuity 3, expressive acting 3, comedic timing 4, clarity of visual storytelling 4.

Initial leaning: PASS. No blocker. The five round-1 fixes I could measure are fixed. F13 is partly fixed and is a minor.
