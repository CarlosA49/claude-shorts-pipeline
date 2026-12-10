VERDICT: PASS
(Updated 2026-12-07 by re-review r2: B1 and B2 fixed, no regressions; see CRITIQUE_r2.md. The body below is the round-1 record, which was REVISE.)

# Independent final critique: tracka-emus, "The Army That Lost to Emus" (Track A, stickman profile)

Reviewer: final-critic (independent; I did not make this video). Date 2026-12-06. Export reviewed: `out/tracka-emus/final.mp4` (1080x1920, 30 fps, 1970 frames, 65.67 s, h264 yuv420p BT.709, AAC 48 kHz stereo).
User direction applied (2026-12-06): FINISH, do not polish. Blockers decide the verdict; majors and minors are listed but not required.
Timestamp convention: mm:ss.hh (hundredths of a second), with the 30 fps frame numbers in brackets.

## Verdict in one paragraph
The story is clear, the facts in the narration match the cited sources, the captions are error-free and in sync, and the export is technically clean (no black, frozen or pop frames; -14.1 LUFS, TP -2.5 dBFS). It fails on **two on-screen number props**. The REPORT page clips the key statistic "9,860 ROUNDS" to ",860 ROUNDS". The time-lapse calendar pages for the second campaign read NOV 9, 10 and 11, after the 13 NOV card and outside the period the narration describes. Both are prop-text fixes in two shots (re-render shots 25 and 26 only). Three majors are listed but not required under the FINISH direction: the fences beat, the gun-jam beat and the SFX cue timing. The SFX fix is audio-only and cheap.

## Blockers (each one alone => REVISE)
- **B1, 00:47.30-00:48.80 [f1419-1464]: the REPORT page line "9,860 ROUNDS" overflows the paper.** The leading "9" is cut by the left edge and the final "S" by the right edge for the whole hold, so the line reads ",860 ROUNDS". It is the number the payoff depends on ("nearly ten thousand rounds", "ten bullets per bird"). Evidence: `review/kit/frames/f_48.00.jpg`, `review/kit/strip_47.2-49.0_report.jpg`, sheet_009 (47.33-48.67). Cause: `src/videos/emus/cards.ts:202` draws line 2 at size 92 inside a 680 px clip (`cards.ts:200`).
- **B2, 00:42.50-00:44.10 [f1275-1323]: the time-lapse calendar pages read "NOV 1932" 9, 10, 11,** repeating, right after the "13" card, under "went back out for a second attempt, and stayed almost a month". The dates run backwards and name days when the troops had been withdrawn (the sources give the second phase as 13 Nov-10 Dec). These are on-screen numbers that contradict the narration and the card just before them. Evidence: `review/kit/frames/f_43.50.jpg`, `review/kit/strip_42.3-44.4_10fps.jpg`. Cause: `src/videos/emus/cast.ts:443` (`calendar(p, String(9 + i), ...)`), with "NOV 1932" hard-coded at `cards.ts:186`.

## Rubric scores (`workflow/rubric.json` v1.0.0). Review aids, not predictions of views or retention.

### Technical (objective)
| item | result | evidence |
|---|---|---|
| specs | PASS | ffprobe: 1080x1920, 30/1, 65.67 s (preset window 55-70 s), h264 + AAC |
| loudness | PASS | ebur128 on the export: -14.1 LUFS, LRA 2.6 LU, TP -2.5 dBFS (rubric -16.5..-13.5, TP <= -1.0; preset -16.5..-14.0) |
| frame_integrity | PASS | own every-frame scan at 135x240: 0 pop candidates, 0 frozen runs of 12+ frames, no black frames; the largest diffs are the 34 cuts. QA spikes (calendar flips, tally roll, "?" pop, final blink) match designed effects I saw on the sheets |
| audio_integrity | PASS | silencedetect -45 dB/0.25 s: none in the export; TP -2.5; voice stem -13.2 LUFS vs music stem -30.6 LUFS (about 17 LU), SFX stem -38.7 LUFS |
| caption_sync | PASS | 214 caption changes detected for 213 spoken words; against `voice/words.json` the onsets are a median 0.048 s (1.4 f) before the word start, and 100% are within 2 frames (`review/kit/caption_sync.json`) |
| safe_area | PASS, caveat | captions centred at about y 60.5% (band 56-66%); top 12% clear. Caveat: the ten-bullet row puts the cartridge bodies at 80-86% of frame height (00:48.83-00:50.50, 01:01.10-01:03.47); the numbers 1-10 and the tips stay above 80% (minor m8) |

### Editorial (anchored)
| item | score | justification against the anchors |
|---|---|---|
| hook | 4 | Frame 0 shows soldiers, two machine guns, a calm emu and a flock, with "australia" captioned on f0; the first line ("...to fight twenty thousand emus, and lost.") poses a specific question the video answers. Not a 5: the guns stand unmanned, pointed at empty ground, and the opening is a static lineup |
| promise_payoff | 4 | The ending answers "lost" (withdrawn twice, ten bullets per bird, bounties did better) and calls back to TALL from frame 0 and to the ten bullets. Not a 5: the last image (the emu staring) carries no visual punch of its own |
| story_logic | 4 | Every beat causes the next: farmers to petition, army, jam, truck, withdrawal, complaints, return, report, recall, bounty. Minus: the "wouldn't line up" and "fences" beats do not show their cause, and B2 scrambles the second-campaign dates |
| pacing | 4 | 34 shots in 65.7 s (one per about 1.9 s; guide: new set-piece every 2-4 s), cuts on word starts, no static span over 3 s. Voice 3.31 w/s, at the floor of 3.3-3.8; 12.9 pauses per minute of 0.25 s or more (target 0-8) |
| originality | 3 | Original characters, script and sets, but the Emu War is a heavily covered internet history topic; the "ten bullets vs paperwork" contrast is a mild fresh angle |
| visual_storytelling | 3 | Number props add information beyond the line and make it watchable muted (12 board, NOV 7 to 8, ROUNDS 0 to 2,500, 8 to 13, 986, numbered bullets, 57,000+). But three physical beats do not read (fences M1, jam M2, line-up m1) and two props are wrong (B1, B2) |
| character_acting | 3 | Readable silhouettes, limited expression. Most figures stand still with face swaps; salutes are a raised stick; the gunner keeps a blank face through the jam. Minister colour floods (green 00:16.17, purple 00:38.67) land on their words |
| voice_delivery | 3 | Fits the profile's rate (3.31 w/s) with no pause of 0.5 s or more (max 0.44 s, voice stem). Pauses of 0.25 s or more are above target (12.9/min) and the F0 spread is 10.3 st (target 11-13). Emphasis is UNVERIFIED (I cannot listen) |
| sound_design | 2 | The planned hits land (ARMY stamp 16.08, flock burst 23.30, jam 27.35, purple blip 38.66, PAID 54.80, coins 55.00) and the music sits about 17 LU under the voice. But about 20 event cues are hard-coded to an earlier timeline and land 1.5-3 s before their picture (M3), e.g. a truck engine over an empty field and a question blip over the report page |
| caption_readability | 4 | One lower-case word per card, instant swap, white fill with black outline, all 214 cards match the narration, synced within 2 frames. Not a 5: centre at y 60.5% instead of 70.5%, cap height about 5% instead of 4.2-4.4%, and onsets 1.4 f early instead of about 4 f |

Editorial mean 3.40 (the acceptance bar is 3.6); minimum 2 (sound_design; the bar is 3).

### Style fidelity (`research/track-a/STYLE_GUIDE.md`)
**3, recognisably in the track's style with several deviations.** It follows the guide on: the character recipe (round heads, bean costume torsos, thin ink limbs, face swaps), saturated complementary blocks, one lit set per beat, a frame-0 caption and voice from 0.0 s, the "[Institution] sent..." hook family, no intro, outro, CTA or logo, an ending 0.7 s after the last word on a deadpan held image, and -14 LUFS. It deviates on: caption height (60.5% vs 70.5%), sets much plainer than the references (flat yellow planes, box tents, no volumetrics), a gently drifting camera rather than the flying one, more pauses than the voice profile, and a cut rate of about 30/min (34 shots; above the measured 2.3-23.3; the guide treats cut rate as unstable).

### Domain: stickman profile
| item | score | note |
|---|---|---|
| Pose readability and silhouettes | 3 | Clean silhouettes, constant line weight; poses mostly neutral standing; the gun is not in anyone's hands |
| Staging | 3 | One idea per frame on most cards; the key props for fences and line-up sit in the caption band; depth-sort and float slips (m6) |
| Motion continuity | 4 | No direction flips; the emu overtakes the truck left to right in the truck's direction (00:29.83-00:30.67); head sizes and costumes stay constant |
| Expressive acting | 3 | Face swaps on the word (sweat at 00:06.5, shock at 00:09.8-00:10.7, yelling farmers, smug major); no reaction at the jam |
| Comedic timing | 3 | Floods and stamps hit their words; the "ten bullets" count pops 1-10 on "ten bullets per bird"; the final "paperwork" image holds 1 s but has no visual gag |
| Clarity of visual storytelling | 3 | Strong number props; weak physical beats (M1, M2, m1) |

## Findings
| id | timestamp | severity | evidence (frame/file) | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| B1 | 00:47.30-00:48.80 [f1419-1464] | blocker | `kit/frames/f_48.00.jpg`, `kit/strip_47.2-49.0_report.jpg`; `src/videos/emus/cards.ts:200-202` | The key statistic reads ",860 ROUNDS" under narration saying "nearly ten thousand rounds": it looks broken, and muted viewers may read 860 | Make line 2 fit the 680 px clip: size about 72 instead of 92 at `cards.ts:202`, or two lines ("9,860" / "ROUNDS"); keep "986 EMUS" as is. Re-render shot 26 only (`produce.py tracka-emus --var rerender=...` for f1328-1464) | animator | Still at f1440 and f1460: "9,860 ROUNDS" fully inside the paper with a margin of at least 20 px; chunk-boundary still at f1465 |
| B2 | 00:42.50-00:44.10 [f1275-1323] | blocker | `kit/frames/f_43.50.jpg`, `kit/strip_42.3-44.4_10fps.jpg`; `src/videos/emus/cast.ts:443`, `cards.ts:186` | Right after "13 NOV", the pages show NOV 9/10/11 while "stayed almost a month" is spoken: time visibly runs backwards, to dates when the troops were withdrawn | Give `calendar()` a month argument and show dates inside 13 Nov-10 Dec (e.g. NOV 20, NOV 27, DEC 4), or blank number-less pages. Re-render shot 25 only (f1275-1327) | animator | Stills at f1290, f1300, f1315: every visible page is dated between 13 Nov and 10 Dec 1932; chunk-boundary stills f1274/f1328 |
| M1 | 00:12.20-00:14.23 [f366-427]; empty hold 00:13.47-00:14.23 [f404-427] | major | `kit/strip_12.4-14.5_fences.jpg`, `kit/frames/f_13.10.jpg`, `f_13.80.jpg` | "Flattening fences" is not shown: the half-fallen fence is a few dark dashes inside the caption band, then the shot holds an empty field for about 0.8 s | Put a fence (posts and wire) above or below the 56-66% band and topple it as the emus pass on "flattening" (00:13.03), then hold 0.3-0.5 s on the flattened fence before the cut | animator | Strip f380-427 at 10 fps: the fence reads at 200 px wide and is not under the caption |
| M2 | 00:27.23-00:29.47 [f817-884]; jam effect f828-835 | major | `kit/frames/f_27.80.jpg`, `f_28.50.jpg`, sheet_005 | The snap beat ("a gun jammed") does not read muted or at phone size: knee-high gun at the gunner's feet, a tiny spark, a small part flying over his chest, a blank face held 2.2 s | Larger gun in the gunner's hands or at shoulder height, a puff on "jammed" (word at 27.48 s), and a face swap to shock or annoyance within 3-6 frames plus a sweat drop; keep the "12" board | animator | Strip f817-884 at 10 fps: thumbnail test at 200 px shows the jam and the reaction |
| M3 | 00:08.10-00:57.60, about 20 cues (list below) | major | `productions/tracka-emus/audio/cues.md`; onsets measured on `audio/stem_sfx.wav`; times hard-coded in `audio/emus_audio.py` `build_sfx()` (from line 343) | Sounds play over the wrong picture, 1.5-3 s early: typewriter over the truck chase, truck engine over an empty field, page flips with no calendar, question blip over the report. They sit about 19-23 LU under the voice, so this reads as sloppy rather than broken; the exposed ones fall in word gaps (47.55 blip at -22 dBFS) | Re-time the event list to the final shot starts (PICTURE_NOTES cut list / shots.json) and word times, re-run `emus_audio.py`, re-mux. Audio only, no picture render | audio-director | Onset detection on the new stem_sfx: each event within ±100 ms of its visual (shot first frame or prop frame); then run `tools/word_clearance.py` and QA loudness |
| m1 | 00:21.60-00:23.20 [f648-696] | minor | `kit/strip_21.5-23.25_lineup.jpg`, `kit/frames/f_22.30.jpg` | "Wouldn't line up" does not read: the emus stand in a loose row on the horizon and the chalk line is behind the caption. The next top-down split shot carries the idea | Optional: line of soldiers or a chalk line in the clear zone, emus wandering across it | animator | Still f670 |
| m2 | 00:00.00-00:01.93 [f0-58] | minor | `kit/frames/f_0.00.jpg`, `kit/hook_strip.jpg` | Hook reads, but the soldiers stand beside unmanned guns pointed at empty ground; the left soldier is cropped by the frame edge; a ground line slices under their feet | Optional: crew behind the guns, guns angled at TALL | animator | Still f0 |
| m3 | whole voice | minor | voice stem gap scan: 14 pauses of 0.25 s or more (12.9/min), 3 of 0.4 s or more, max 0.44 s at 00:43.79; `voice/VOICE.md` 3.31 w/s; `voice/metrics.json` F0 spread 10.3 st | Slightly more halting and flatter than the profile (0-8 pauses/min, 11-13 st); likely not noticed by viewers | Not required; tighten the gap cap in `voice/assemble.json` if the voice is ever re-assembled | audio-director | voice_metrics on the stem |
| m4 | all captions | minor | `kit/caption_cards_*.jpg`, `kit/frames/*` | Caption centre at about y 60.5% (guide 70.5%), cap height about 5% (guide 4.2-4.4%); readable and safe. A deliberate choice per BRIEF | None required | producer | n/a |
| m5 | 00:45.27-00:48.80 [f1358-1464] | minor | sheet_009, `kit/caption_cards_1.jpg` | White captions on the cream REPORT paper rely on the outline only; still readable | Optional: move the paper up 100 px or darken the paper behind the band | animator | Still f1400 |
| m6 | 00:17.60 [f528]; 01:01.80 [f1854]; 00:58.17-01:01.07 [f1745-1832]; 01:03.50-01:05.67 [f1905-1969] | minor | `kit/frames/f_17.60.jpg`, `f_61.80.jpg`, `f_59.50.jpg`, `f_65.60.jpg` | Card characters are drawn over nearer hut geometry (right soldier; emu leg over the hut side); green farmer and minister float with no floor under them; a glowing orb on the hut face (f528, f1303, f1854) | Optional: sort cards by depth or move them clear of the huts; give the minister a counter | animator | Stills at the listed frames |
| m7 | 00:42.50-00:44.23 [f1275-1327] | minor | `kit/frames/f_43.50.jpg` | The camp soldier is cut by the bottom frame edge, inside the bottom 20% UI zone | Optional: raise him 200 px | animator | Still f1300 |
| m8 | 00:48.83-00:50.50 [f1465-1515]; 01:01.10-01:03.47 [f1833-1904] | minor | `kit/frames/f_50.20.jpg`, `f_61.80.jpg` | Cartridge bodies at 80-86% of height sit under the Shorts title overlay; the numbers 1-10 and tips stay visible | Optional: raise the bullet row about 120 px | animator | Still f1500 with a 20% overlay mask |
| m9 | 00:09.33-00:10.80 [f280-324] | minor, UNVERIFIED | sheet_001/002, `kit/frames/f_10.70.jpg` | The wheat board shows specific shilling prices (5/- falling to about 1/3) that are not in the SCRIPT sources table; the digits are always mid-roll (double-exposed) | Source the figures or drop the digits and keep the falling arrow | story-writer | Sources table entry or a still showing no digits |
| m10 | 00:00.00 onward (all gunners) | minor | `kit/frames/f_0.00.jpg`, `f_27.80.jpg` | Pith helmets on 1932 Australian gunners; the script specified slouch hats. An illustrative period slip | None required | animator | n/a |
| m11 | 00:50.01-00:51.60 | minor, UNVERIFIED | silencedetect on `audio/stem_music.wav` (-60 dB, 1 s) | The music stops for 1.6 s under "by his own count" (minister "?"). Probably a designed stop, but cues.md does not list it; I cannot hear whether it sounds like a dropout | Confirm intent; if unintended, fill | audio-director | Listen pass |
| m12 | 01:03.50-01:05.67 | minor | sheet_012/013 | TALL standing alive next to a PAID bounty form can read as bounties paid without birds; the sources do not say that. SCRIPT frames the line as a joke | Optional: keep, or show a pile of forms instead | story-writer | n/a |

M3 cue list (cue time from cues.md, confirmed by onsets in stem_sfx where marked *; then the picture at that time, and the picture the cue belongs to):

| cue s | event | picture at that time | matching picture |
|---|---|---|---|
| 8.10* | emu feet, running | wheat stalks | emus 10.83 |
| 9.35* | emu feet, flattening wheat | price board | 12.2 |
| 9.95 | fence creak and fall | price board | 13.0 |
| 13.70 | truck engine arrives | empty field | 16.8 |
| 17.95* | crate thud | soldier lineup | crate 20.2 |
| 20.05* | emu feet scatter | guns | split 23.2 |
| 28.05* | truck bounce thud | jammed-gun shot | truck 29.5 |
| 29.45* | calendar page flip | truck | 31.9 |
| 30.25 | tally typewriter | truck | tally 32.8 |
| 31.00* | rounds tally ticks | truck | tally 32.8 |
| 32.80 | truck drives away | ROUNDS board | 36.7 |
| 36.00* | desk papers shuffle | soldier in field | 37.9 |
| 37.20* | calendar flip | truck leaving | 39.6 |
| 38.80 | truck engine out | farmers complaining | 40.5 |
| 40.60 / 41.30* | time-lapse whooshes | truck | 42.5 |
| 42.60* | report typewriter | camp time-lapse | 45.3 |
| 46.40* | bullet clinks | report | 48.8 |
| 47.55* | question blip | report | "?" 50.6 |
| 48.90* / 50.20* | telegram ticks | bullets / minister | 51.6 |
| 50.60* | poster paste | minister | 53.8 |
| 53.90* | time-lapse whoosh | poster | 55.9 |
| 57.60* | bullet clink | farm time-lapse | 61.1 |

Cues that do match: 16.08 ARMY stamp, 21.65/24.50/34.90 emu calls, 23.30 flock burst, 27.35 gun jam, 38.66 purple blip, 54.80 PAID stamp, 55.00 coins. The offset pattern fits cues written against the 59.4 s storyboard rather than the 65.27 s voice (INFERRED).

## Verdict logic
- Blockers: 2 (B1, B2), so REVISE regardless of scores.
- Under the profile's own rule ("three or more majors: revise") and the rubric's acceptance (each editorial at least 3, mean at least 3.6), this export would still not reach acceptance after the blocker fix: sound_design is 2 and the mean is 3.40. Under the user's FINISH direction those majors are listed, not required. The cheapest lift is M3 (audio-only re-time: sound_design to 3 or more, mean to about 3.5).
- Minimum to PASS on re-review: B1 and B2 fixed (two shot-local re-renders), with no regression at the chunk boundaries.

## Change of opinion after reading the producer material
I read `review/INITIAL_JUDGMENT.md` first, then PICTURE_NOTES.md, BRIEF.md, out/tracka-emus/qa/report.md, audio/cues.md, voice/VOICE.md, voice/metrics.json and voice/words.json, and measured audio/stem_*.wav. There was no TECH_REPORT.md.
1. **Blockers unchanged.** Neither the notes nor the QA mention the calendar pages or the report overflow. PICTURE_NOTES lists other weak spots only.
2. **Caption timing: downgraded from minor to no finding.** My first reading (captions about on the word, from whisper times) was a whisper-boundary artefact. Against words.json the onsets are 1.4 f early and all within 2 frames.
3. **Voice pauses: numbers corrected, still minor.** Whisper overstated the gaps (15 over 0.4 s, max 0.64 s). On the voice stem: 14 pauses of 0.25 s or more, 3 of 0.4 s or more, max 0.44 s, none of 0.5 s or more.
4. **Bed level: minor withdrawn.** The music stem is about 17 LU under the voice, inside the guide's 15-20 dB.
5. **New major M3 (SFX timing)** from cues.md plus stem_sfx onsets. I could not see this before because I had no stems.
6. **New minor m11** (music stop at 50.0-51.6 s).
7. **M1 confirmed.** PICTURE_NOTES says the "fence half fallen in shot 8": I found the fallen pieces, but they are a few dashes inside the caption band. BRIEF says "key props kept out of the 56-66% band", which the fallen fence (00:13.10) and the chalk line (00:22.30) contradict. BRIEF says frame 0 shows soldiers "aiming two guns", which the picture does not show (PICTURE_NOTES admits "guns on crew are not drawn in hands").

## What I inspected
- Docs: `docs/critic/stickman-brief.md`, `docs/critic/stickman-profile.md`, `research/track-a/STYLE_GUIDE.md`, `research/track-a/VOICE_PROFILE.md`, breakdowns `research/track-a/breakdowns/7xS87iActkU.md` and `i4hYq1oSXTg.md`, `workflow/rubric.json`, `presets/cartoon3d.json` (format and loudness), `productions/tracka-emus/SCRIPT.md` (sources and claims table), `narration.txt`.
- Evidence kit `productions/tracka-emus/review/kit/` (built by me):
  - `sheet_000..013.jpg`: the whole video at 6 fps, all 394 frames viewed.
  - `hook_strip.jpg`: every frame of 0-3 s.
  - Full-size frames: `frames/f_{0.00,1.00,1.90,9.40,10.70,12.30,13.10,13.80,17.60,22.30,27.80,28.50,43.00,43.50,48.00,50.20,59.50,61.80,64.80,65.60}.jpg`.
  - Dense strips: `strip_12.4-14.5_fences.jpg`, `strip_21.5-23.25_lineup.jpg`, `strip_42.3-44.4_10fps.jpg`, `strip_47.2-49.0_report.jpg`.
  - Captions: `caption_cards_0/1.jpg` (every caption card, f0-f1938) and `caption_sync.json`.
  - Audio and cuts: `loudness.png/json`, `cuts.json`, and `transcript.json` (faster-whisper small.en; the kit's own transcript step failed on a PyAV `metadata_errors` TypeError).
- Measurements:
  - ffprobe; ffmpeg ebur128 and silencedetect on the export.
  - Every-frame pop, freeze and luma scan of all 1970 frames.
  - Caption-band change detection on all 1970 frames.
  - On the stems: ebur128 for voice, music and SFX; voice pause scan; SFX onset scan; music silencedetect.
- Code pointers read only to route fixes: `src/videos/emus/cards.ts:180-203`, `src/videos/emus/cast.ts:401-450`, `productions/tracka-emus/audio/emus_audio.py` (`build_sfx`).

## What I could not inspect
- **I cannot hear audio.** Timbre, emphasis, pronunciation, punchline delivery, music character and whether the 50.0-51.6 s music stop sounds deliberate are UNVERIFIED. Proxies used: the loudness timeline, whisper and words.json word times, stem levels and onsets, and silence maps.
- The sources were not re-fetched. I checked the narration against SCRIPT.md's claims table and my own knowledge of the standard account (2 Lewis guns, 10,000 rounds, jam after about 12 birds, 2,500 rounds by 8 Nov, return 13 Nov, 986 kills / 9,860 rounds, recall 10 Dec, 57,034 bounties in six months of 1934).
- Real-device YouTube overlay rendering; `platform_check.py` output was not opened.
- The wheat-sway step at f242-246 was excluded per the brief (being re-rendered).
