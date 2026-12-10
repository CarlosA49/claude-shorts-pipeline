# Local render notes: golf-ball-dents

## Step 3 Voice (done 2026-12-04)
- ElevenLabs `eleven_v4`, voice "Clark - The Trusted Narrator & Storyteller" (q6K6eJHlET6X3ASlVWD9). Flow: https://elevenlabs.io/app/flows/IRIUzPPZwxCDrKnE7tag
- Take B chosen (fewer long pauses). Raw 77.0 s -> pauses over 0.30 s cut to 0.22 s (`voice/tighten.py`, -5.7 s) -> `atempo=1.1152` -> `voice/voice.wav`, 64.6 s, 48 kHz mono (0.6 s tail pad).
- Word timings: `voice/words.json` ([{w,s,e}]), faster-whisper medium aligned to the script with `voice/align.py`: 212/212 words matched.

## Sentence = shot timing (frames at 30 fps)
| Shot | s | frames |
|---|---|---|
| 1 | 0.00-4.66 | 0-140 |
| 2 | 4.84-9.34 | 145-280 |
| 3 | 9.64-13.88 | 289-416 |
| 4 | 14.08-18.00 | 422-540 |
| 5 | 18.20-22.46 | 546-674 |
| 6 | 22.64-26.04 | 679-781 |
| 7 | 26.16-30.14 | 785-904 |
| 8 | 30.24-34.48 | 907-1034 |
| 9 | 34.80-36.72 | 1044-1102 |
| 10 | 36.94-41.50 | 1108-1245 |
| 11 | 41.72-45.88 | 1252-1376 |
| 12 | 46.06-50.66 | 1382-1520 |
| 13 | 50.86-53.96 | 1526-1619 |
| 14 | 53.96-57.88 | 1619-1736 |
| 15 | 58.12-63.88 | 1744-1916 |
Total picture: 1938 frames (64.6 s).

## Steps 4-6 Picture (2026-12-04)
- Code: `src/videos/golf/` (copy of bridge), composition `GolfShort` (1938 f) in `src/Root.tsx`.
- world.ts: dune links terrain (flat play areas), inlet + sea (bridge water shader), mown fairway/greens, bunkers, marram grass,
  stone clubhouse + terrace steps, bench, table + silver cup, unlit painted boards ("300" chalkboards, scoreboards 3/2/1, "180" sign), pins + club pennant, balls.
- Fixes after the first stills: shot 10 changed from a dolly (a far look point pushed the lens onto the actors) to a zoom; shots 11/12 cut
  behind the hitter (back-view card) after impact to follow the ball; shot 14 ball path shortened to 1.5 m so each ball stays in frame ~1.8 s;
  shot 12c zoom 7.5 deg on the far green; shot 2 fov 54; flags unlit.
- Stills: `COMP=GolfShort node scripts/bridge-stills.mjs out/golf/x_ <frames> 0.5`.

## Step 8 Sound
- `audio/golf_audio.py` (project venv; reuses audio/dsp, instruments, sfx_gen). Original score in G (skipping theme A/B, fife chase,
  tuba walk, dead stop on the gust, tension pad + timpani, snare rolls into each swing, "wah-wah" brass on the splash, rising brass
  on the golfer's drive, brass theme on the win, music-box slow motion, light reprise + button at 63.45 s).
- SFX: hammer taps (BLOWS1/15), flash whoosh, putt click/roll/cup drop, chase patter, fairway thuds/rolls, polish squeaks, gust,
  swing whooshes + thwacks, ball whistles, distant splash, applause, slow-mo air, stone steps; beds: links breeze + birds, sea + wind, flags, morning birds.
- Mix: voice unchanged; music per shot -9..-11 LU vs voice after a -3 dB speech duck; SFX naive -6 dB. Master -15.4 LUFS, -1.2 dBTP, 64.600 s.

## Steps 9-11 Final render + QA (2026-12-04)
- `npx remotion render src/index.ts GolfShort out/golf/video.mp4 --codec h264 --crf 16 --scale 1.3333`, then muxed with
  `audio/mix.wav` (`-map 0:v:0 -map 1:a:0`, AAC 320k) -> `out/golf/golf_final.mp4` (1440x2560, 30 fps, 1938 frames, 64.600 s, 81 MB).
- QA (`scripts/short_qa.py`, shots in `out/golf/shots.json`): -15.4 LUFS, LRA 4.9, peak -1.1 dBFS; no black frames, unplanned white frames, freezes or silences.
  Flagged "pops" are all planned: in-shot cuts 356, 500, 735, 1281, 1410, 1490, 1835; camera kicks 360, 1278, 1559-1562.
- Known weak spots (open for fixes): shot 13 sad champion off-screen, cup overhead sits behind the hair (reads like a hat);
  shot 15 champion looks standing rather than sitting, brief overlap as the golfer strolls past. Sound checked by measurement only, not by ear.
- Open: voice change offered (would mean new word timings, sound and some cuts redone). `D:/remotion-tmp` bundle folders can be cleaned.
