VERDICT: PASS

# CRITIQUE r2 (targeted recheck): tracka-pump, "He Got the Handle Removed From One Pump" (Track A, profile stickman)

Reviewer: independent critic, 2026-12-09. Mode: FINISH, blockers only. Majors and minors are listed but not required.
Export rechecked: `out/tracka-pump/final.mp4`, written 2026-12-07 12:58. ffprobe: 1080x1920, 30/1 fps, 1841 frames, 61.366 s, h264 + AAC 48 kHz, BT.709.
r1 review: `review/CRITIQUE.md` (its only blocker was B1).

**Result:** B1 is resolved in both the narration and the picture, and I found no new blocker. The verdict is PASS.

**Listening proxies.** I cannot hear audio. In place of listening I used:
- a faster-whisper small.en transcript of the export audio for 26-47 s and 43-52 s, with word times (`review/r2/tx_*.json`);
- a sample-level diff of `voice/voice.wav` against `voice/pre_seg3/voice.wav`;
- 50 ms RMS windows around both splice points;
- high-frequency step checks for clicks;
- the kit loudness timeline;
- an envelope match between the export and `audio/mix.wav`;
- SFX-stem onsets;
- caption-change detection against `voice/words.json`.

---

## 1. B1 recheck (narration + captions, 28-45 s): RESOLVED

**Transcript of the export, 28.7-44.2 s:**
> "On September 7th, Snow took his findings to the local board, and the next day, the handle came off. Soon after, new cases became very few. To be fair, the outbreak was already fading, and Snow said so himself, but his map later made the case, and the water was traced to leaking waste."

- No "showed his map" claim and no "map" between 28 and 40 s. "Map" first appears at 40.70 s, in "his map later made the case".
- "7th" is only how the transcriber writes the number. The caption card reads "seventh".

**Historical accuracy.** Snow's own account, as quoted in the script's source 1 (Wikipedia, "1854 Broad Street cholera outbreak"):
> "I had an interview with the Board of Guardians of St James's parish, on the evening of Thursday, the 7th September, and represented the above circumstances to them. In consequence of what I said, the handle of the pump was removed on the following day."

The new sentences match it:
- **"took his findings to the local board"** matches "represented the above circumstances" to the parish Board of Guardians. It is an accurate simplification.
- **"the next day the handle came off"** matches 8 September.
- **"his map later made the case"** is correct. The dot map was published after the handle came off (Snow 1855; Brody et al., *Lancet* 2000).
- **"the water was traced to leaking waste"** is unchanged in meaning (the cesspool finding).

I did not re-fetch the sources this session. The quote is the one I re-fetched and recorded in r1.

**Caption sync.** Caption-band change detection over the whole video found 211 changes for 218 words:
- median offset -46 ms, p10 -61 ms, p90 -33 ms; none outside ±0.2 s;
- 28.3-44.6 s: 52 changes, offsets -65 to +51 ms;
- all 54 seg3 words have a caption change within 0.2 s of their `words.json` onset.

In the every-frame sheets I read the cards in order: on / september / seventh / snow / took / his / findings / to / the / local / board / and / the / next / day / the / handle / came / off / soon ... but / his / map / later / made / the / case / and / the / water / was / traced / to / leaking / waste / snow. They match the new words, and no old word ("showed") remains.

**Words outside seg3** in `words.json` are identical to the pre-fix file. 218 words.

## 2. Picture f850-f1335, every frame: CLEAN

Evidence: `review/r2/ef_00.jpg`-`ef_09.jpg` (every frame, 160 px wide), `review/r2/handle.jpg` (f986-f1020 at 300 px).

**Shot 13 (f860-f955): no dot map anywhere.**
- The camera holds on a SEPT 7 calendar card (f860-f876), then tilts down (f870-f879) to the board room.
- The back wall is plain striped wallpaper over wood panelling. The Doctor holds a paper (his findings).
- B1's picture half is fixed.
- The Doctor in the foreground is still soft against a sharp board (r1 m8, unchanged, minor).

**Shot 14 (f956-f1020): the handle beat reads with the narration, but is still weak when muted.**
- f962-f968: a SEPT card flips from 7 to 8, which sells "the next day" well.
- f989: the yellow neighbour's thin arm yanks the dark rod from upright behind her head down across her body. This is a one-frame snap from f988 to f989.
- f990-f999: she raises it.
- f1000-f1012: she holds it up.
- f1013-f1020: she lowers it to horizontal at her side.

Compared with r1 there is now a visible hand on the rod and a clear before/after. The rod is still thin, and the pump body and empty socket are not shown next to it. Muted, the beat reads as "a woman lifts a stick". This is M3, still major, not a blocker (see below).

**Pops and geometry.** I computed per-frame luma differences over the whole video, with the caption band masked. Every spike sits on a shots.json cut or a planned effect:
- the 2-3 tilt;
- the 141-143 calendar flip;
- the 767-772 snap zoom;
- the 1452-1457 whip;
- the 1693 inner cut.

Other results:
- No near-identical consecutive frames.
- No broken geometry in f850-f1335.
- The purple diagonal sweeping across the wall in shot 15 (f1045-f1100) is the designed dusk shadow and was present in r1.

**Boundaries.**
- f859/860 sits inside the 856-864 dissolve. It is clean, and the caption "on" appears at f859, 1.4 frames before the word.
- f1327/1328 sits inside the 1326-1334 dissolve. Clean.
- The cut at f955/956 and the cut at f1020/1021 are clean.

**Audio joins at 28.68 s and 44.22 s: CLEAN.**
- **Scope of the splice.** `voice.wav` differs from `pre_seg3/voice.wav` only from 28.679 to 44.158 s, and its length is identical.
- **No clicks.** Both splice edges sit in digital silence: at most -84 dBFS in 50 ms windows, peak |x| 9e-5 within ±5 ms. A click is therefore not possible there.
- **Levels.** Seg3 RMS is -21.39 dB against -21.25 dB for the old take (a 0.14 dB difference). The neighbours are seg2 -23.05 dB and seg4 -20.28 dB.
- **Loudness.** Short-term loudness is flat across both joins (`kit_r2/loudness.png`). The export integrates to -14.1 LUFS, peak -2.5 dBFS.
- **No doubled words.** The transcript runs "...drunk from it. | On September..." and "...leaking waste. | Snow checked...". The gaps are natural, about 0.36 s and 0.6 s.
- **Rate.** The time fit is about +1% (raw take 18.08 s against 17.92 s), which I judge inaudible.
- **The largest sample step in 27-46 s** (0.83 at 28.87 s) is the sibilant "S" in "September" in the voice stem. It is the same order as the voice-stem p99.99 everywhere (0.68) and the whole-file maximum (0.85 at 2.70 s), so it is not a click.
- **Export against mix.wav:** envelope correlation 0.999999, lag 0 ms.

## 3. Regression scan of the rest

**Not only f860-f1327 was re-rendered.** `out/tracka-pump/produce_run3.log` shows that chunks f0-f1499 were all re-rendered. Chunks 0-299 and 300-599 were flagged "chunk-changed". Only f1500-f1840 was kept.

**What changed.** I diffed the r1 and r2 contact sheets tile by tile (`kit/` against `kit_r2/`, 390 tiles). Outside 28.7-44.2 s, the only changes are at 0-1.8, 4.3-5.7, 11.8-14.8 and 27.0-28.2 s (`review/r2/cmp_r1r2.jpg`). In every one of them the tall blue "lamp post" has been removed from the street set. That post was the r1 M1 "reads as a street lamp" note. Nothing else changed, and I saw no holes or artefacts where it was.

**Scan.** I viewed:
- `kit_r2` sheets 000-012 (6 fps, the whole video);
- the `kit_r2` hook strip (every frame, f0-f89);
- `review/r2/scanA.jpg` and `scanB.jpg` (one frame every 0.5 s outside the recheck range).

Results:
- No regressions.
- r1 M2 (cards edge-on at f83-f91) and the other r1 items are unchanged.
- **Chunk seams** f299/300, f599/600, f899/900, f1199/1200 and f1499/1500 show no frame-difference spike. f1499/1500 is the seam to the kept chunk, in the middle of shot 20, and I checked it every frame (`review/r2/seam1500.jpg`).

**Tech.** The QA re-run (2026-12-09) reports:
- 0 pops, no black, white or frozen frames;
- no silences or dropouts;
- -14.1 LUFS.

`platform/platform.json` passes. Its only warning is "captions not located", which concerns the tool's caption detection, not the video.

## Findings (r2)

There are no blockers.

| id | time (mm:ss.ff) | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| B1 | 00:28.68-00:31.87 | ~~blocker~~ RESOLVED | `r2/tx_26_47.json`; `r2/ef_00`-`ef_02` (f860-f955) | n/a | none | n/a | Done: transcript, caption cards and every frame checked (sections 1 and 2) |
| M1 | 00:00.00-00:01.97 | major (listed) | `kit_r2/hook_strip.jpg` | The handle is still a thin rod by a neighbour's head. The lamp-post misread is gone, since the post was removed. | Optional, as in r1 | animator | Still check |
| M2 | 00:02.77-00:03.03 | major (listed) | `kit_r2/hook_strip.jpg` f83-f91 | Unchanged from r1 | Optional, as in r1 | animator | Strip check |
| M3 | 00:32.97-00:34.00 (f989-f1020); SFX 00:33.50 | major (listed) | `r2/handle.jpg`; `audio/cues.md`; SFX onset at 33.50 | **Picture:** improved. A hand lifts the rod and the 7-to-8 card sells "next day". Still a thin rod, with no pump or socket beside it. **Audio:** the "handle clank off" was moved to 33.50 s (f1005), but the restaged picture's detach is f989 (32.97 s). The clank now lands +530 ms late, during the hold. The music timpani at 32.95 s does hit the detach. | Optional: move the clank to 32.97 s (a remix from cached audio) | audio-director | Clank onset within ±50 ms of f989 |
| M4 | 00:49.57 | ~~major~~ FIXED | `r2/tick.jpg` | The tick pops at f1487 (49.57) and the cue is at 49.57 | none | n/a | Done |
| M5 | 00:06.00-00:10.10 | major (listed) | `r2/scanA.jpg` | Unchanged from r1 | Optional, as in r1 | animator | n/a |
| n1 | 00:32.93-00:32.97 (f988-f989) | minor | `r2/handle.jpg` | The rod snaps from upright to low in one frame. It reads as a jerk, and QA did not flag it. | None | animator | n/a |
| n2 | 00:58.00-00:59.30 (shot 24, f1735-f1779) | minor | `r2/scanB.jpg` f1740-f1770 | The tall blue post, removed everywhere else, still stands at the left edge in the kept chunk f1500-f1840. This is a continuity mismatch few viewers will notice. | None under FINISH | animator | n/a |
| n3 | 00:31.76 | minor | `audio/cues.md`; cut at f956 (31.87) | The gavel tap now lands 3 frames before the cut (it was on the cut in r1). No gavel is visible. | None | audio-director | n/a |
| n4 | 00:31.87-00:32.03 (f956-f961) | minor | `r2/ef_02.jpg` | A lone black dot (the calendar nail) shows on the wall before the 7 card slides in. | None | animator | n/a |
| n5 | 00:40.47-00:42.10 (shot 17) | minor | `r2/ef_07.jpg` | The board still sits before the wall map on "his map later made the case". With "later" spoken, this is acceptable (r1 allowed it). | None | n/a | n/a |
| n6 | n/a | minor (doc) | `productions/tracka-pump/shots.json` | `_planned_doc` says "handle lifted off (f989-1008, kick f991)", but the `planned` entry [963, 967] is the calendar flip. No entry covers f989. QA passes anyway. | Correct the doc string | producer | n/a |

The seg2 line "Then he marked every death on a map" still comes before the 7 September sentence in story order. With "later" now spoken in seg3, the story no longer claims that the map was shown to the board. I keep r1's judgement ("Then" does not date it), and this needs no action.

## Rubric (`workflow/rubric.json`; scores aid review, not predictions of views or retention)

**Technical:** all PASS.
- specs: as in the header;
- loudness: -14.1 LUFS, -2.5 dBTP;
- frame integrity: 0 pops, 0 frozen frames;
- audio integrity: clean splices, no dropouts;
- caption sync: all words within ±0.2 s, median -46 ms;
- safe area: platform pass.

**Editorial:**

| item | score | change from r1 and why |
|---|---|---|
| hook | 3 | No change. The first-frame image still does not show the act (M1). |
| promise_payoff | 4 | No change. |
| story_logic | 4 | No change. The beat order is the same. The factual error that held up r1 (B1) is gone. |
| pacing | 4 | No change. Seg3 runs at 3.47 words/s inside the same span. |
| originality | 3 | No change. |
| visual_storytelling | 3 | No change. The SEPT 7-to-8 flip and the hand on the rod help, but the hook, the death toll and the handle beats still do not read when muted. |
| character_acting | 3 | No change. |
| voice_delivery | 4 | No change. I cannot judge timbre continuity by ear (UNVERIFIED). Level and rate match within 0.14 dB and about 1%. |
| sound_design | 3 | No change. M4 is fixed, but the moved clank now misses the restaged handle (M3). |
| caption_readability | 4 | No change. |

- **Editorial mean:** 35 / 10 = **3.5**. That is 0.1 under the rubric's 3.6 line, as in r1. Under the user's FINISH direction ("fix only publication blockers") I treat this as advisory, and the verdict rests on blockers, as in r1.
- **Style fidelity:** 3, unchanged.

## What I inspected

**Before reading any producer material,** I ran `tools/review_kit.py` into `review/kit_r2/` with `--no-transcript`:
- 13 sheets at 6 fps;
- the hook strip;
- `loudness.png`/`loudness.json`;
- `cuts.json` (17 cuts);
- 18 stills.

**My own evidence** (copied to `review/r2/`):
- every frame f850-f1335 (`ef_00`-`ef_09`);
- f986-f1020 at 300 px (`handle.jpg`);
- f1483-f1492 (`tick.jpg`);
- f1494-f1505 (`seam1500.jpg`);
- 2 fps scans of f0-f840 and f1335-f1840 (`scanA.jpg`, `scanB.jpg`);
- r1 against r2 tiles (`cmp_r1r2.jpg`);
- faster-whisper transcripts for 26-47 s and 43-52 s.

**Measurements** (scratch scripts):
- whole-video frame differences;
- seam checks at f299, f599, f899, f1199, f1499, f859 and f1327;
- the r1/r2 contact-sheet tile diff;
- caption-change detection against `words.json`;
- the voice splice diff and splice-edge levels;
- per-segment RMS;
- high-frequency steps in the export and in each stem;
- the export/mix envelope;
- SFX-stem onsets for 30-35.5 s.

**Producer material read:**
- `voice/segments.json`, `voice/splice_seg3.py`, `voice/ledger.json`, `narration.txt`;
- `shots.json`, `audio/cues.md`;
- `out/tracka-pump/produce_run3.log`, `chunks/parts.txt`;
- `qa/report.md` (2026-12-09), `platform/platform.json`.

There is no `review/TECH_REPORT.md`. I did not re-read BRIEF or PICTURE_NOTES, which r1 covered and which have not changed since 2026-12-06.

**What I could not verify:**
- Anything that needs hearing: whether the re-voiced segment matches the surrounding takes in timbre and emphasis, and SFX identity. I used level, rate, transcript and splice-edge measurements instead.
- On-device viewing.
- A source re-fetch this session. I relied on the r1 quote of Snow 1855 via source 1.
