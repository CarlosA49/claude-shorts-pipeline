VERDICT: PASS

# Critique, round 2: tracka-proto1 "The Bounty That Bred Rats" (out/tracka-proto1/final.mp4)

Independent critic, profile stickman (Track A). Round-2 final review, 2026-12-06. Timestamps are mm:ss.ff (.ff = hundredths of a second). Frame numbers are 0-based at 30 fps. The round-1 critique is kept as `CRITIQUE_round1.md`. My pre-reading notes for this round are in `INITIAL_JUDGMENT.md`. Evidence images are in `review/kit_round2/` and `review/kit_round2/evidence/`.

## Summary
All four round-1 majors are fixed in the export, checked on frames and on the audio:
- F1: the litter is visible.
- F2: the rat's face is now clear of the caption.
- F3: no bare panels in the hook.
- F4: the stamp thud lands on the impact frame.

The F5 bed hole is filled. F13 is partly fixed: a rat now leaves the cage, but it starts the shot outside the cage (new MINOR R2-1).

A whole-export frame diff against round 1 shows changes only in the intended spans. An audio diff shows changes only at the stamp and the bed fill. So the fixes caused no regressions in timing, captions or other shots. Technical checks pass:
- 1080x1920, 30 fps, 59.17 s.
- -14.1 LUFS, true peak -2.4 dBFS, LRA 2.7 LU.
- All 200 detected caption swaps are within 67 ms of words.json.
- All seven crossfades are clean.

What remains is minor: mostly the round-1 minors the producer chose to skip, plus two small side effects of the fixes.

- **Blockers: none.**
- **Majors: none.**
- Minors: 2 new (R2-1, R2-2), 1 newly listed (R2-3), and 9 carried over from round 1 (F6-F12, F14, F15).
- Rubric acceptance is met: no blockers, technical all pass, every editorial item 3 or higher, editorial mean 3.7 (needs 3.6 or more), style fidelity 4 (needs 3 or more).

## Rubric scores (workflow/rubric.json; review aids, not predictions of views or retention)

### Editorial (1-5)
| Item | Score | Anchored justification |
|---|---|---|
| hook | 3 | The voice starts at 00:00.00 with a caption on f0 ("in"). Frame 0 is an odd image: a deadpan official, a long tail held up beside a rat that stares at the lens, and tails on the counter. But the first 2.2 s of speech are date and place, and "rat tail" lands at about 00:03.7-00:04.2. So the premise is only partly clear by 2 s. The shot is unchanged from round 1 (F8). |
| promise_payoff | 4 | "They wanted fewer rats, and they paid people to make more." answers the hook with an ironic reversal. A snap zoom onto the rat at the same counter (00:57.40-00:59.13) calls back to frame 0. Not a 5, because the frame-0 "tailless rat" plant still does not read on its own. |
| story_logic | 4 | Each beat causes the next: sewers, plague fear, paid crews, the rats keep coming, open bounty with tail proof, tailless rats, the incentive, farms, cancellation. One loose detail remains: a "TAILS TODAY" board during the paid-per-rat crew phase (F9). |
| pacing | 4 | 23 detected cuts plus camera-linked set changes, about one new set-up every 2-2.5 s. 3.58 words/s overall. No static span: the minimum frame-to-frame motion is above the frozen threshold everywhere, and the end hold is about 0.75 s. Acoustic pauses run a little above the profile (F11). |
| originality | 3 | The cast, script and sets are original, and no reference content is copied. The anecdote is a well-known perverse-incentive story, told from the standard catcher's-eye angle. |
| visual_storytelling | 4 | Raised from 3 in round 1. The explanation now has its pictures: the litter on the mound on "more rats" (00:37.0-00:37.6) and a rat that leaves the cage on "free". The extra gags add information beyond the lines: the tally board, the "OPEN TO ALL" poster, the spyglass POV, the scissors, the tail-coin, the CANCELLED slam, the tail jar. Still weak: the dead rat sits in the UI column (F6) and the tailless macro relies on the caption (F7). |
| character_acting | 4 | Readable at thumbnail size: sweat drops, ring-eyed shock, the green plague flood, a deadpan catcher, a grin on "let go", the inspector's squint, the purple flood (f1624-1630). The bodies mostly stand and pose little. |
| voice_delivery | 3 | Rate fits the profile (3.58 words/s; range 3.3-3.8). The transcript matches the script. The voice stem has 14 acoustic pauses of 0.25 s or more (14/min against a profile of 0-8/min). The longest is 0.42 s and none is over 0.5 s. The voice is unchanged from round 1. Emphasis and emotion: UNVERIFIED (not heard). |
| sound_design | 4 | Raised from 3. The stamp thud now hits f793 exactly (stem onset 26.430 s). The bed is continuous: the old 0.22 s digital hole is now about -44 dB of bed. These cues hit their events: the green-flood pop, the snip (40.30), CANCELLED (53.19), the drain pop. The SFX-free stretches under the hook, the "dead rat pays once" line and the final line are deliberate (BRIEF). Remaining slips: the purple pop leads its flood by 93 ms (F14), and the sewer plunge is silent (F15). How well the sounds sharpen the jokes: UNVERIFIED by ear. |
| caption_readability | 4 | Heavy rounded sans, white with a black outline, lowercase, one word, instant swap. All 200 detected swaps fall within -100/+67 ms of words.json (median 47 ms early). Deviations from the guide: centre y 60.3% instead of 70.5% (a production instruction in BRIEF), and a lead of about 1.4 frames instead of about 4 (F12). |

Editorial mean: **3.7** (rubric minimum 3.6: met). Every item is 3 or higher (met).

### Style fidelity
| Item | Score | Justification |
|---|---|---|
| style_fidelity | 4 | It follows these rules: voice at 0.0 s and a caption on f0; no intro, outro, CTA or logo; flat ink-outlined round-headed characters in lit 3D sets; a camera that is always moving; a set-piece every 2-4 s; dissolves at location changes; diegetic prop text only; it ends on the last word with a held deadpan; -14.1 LUFS and true peak -2.4 dBFS, matching the references. Deviations: caption y and lead (F12), pauses (F11), and a date-first hook rather than the "He + act" or "If you" templates (F8). |

### Domain (stickman profile)
| Item | Score | Justification |
|---|---|---|
| Pose readability and silhouettes | 4 | Thin limbs stay clear of the torsos in key poses (catcher arms akimbo f1290, hand raise f112). The silhouettes read at 160 px. |
| Staging | 3 | Improved: F2 and F3 are fixed. Still open: the key prop in the right button column (F6), the cropped faces in the reaction two-shot (F14), the caption on the board edge (F9), and two pass-throughs (F10). |
| Motion continuity | 3 | Costume, prop and head size hold across all four sets. Three continuity pops remain: the released rat starts outside its cage (R2-1, new), the hat pass-through, and the sign skim (F10). |
| Expressive acting | 4 | See character_acting. |
| Comedic timing | 4 | The final "more" (58.26) is followed by a deadpan hold of about 0.75 s. The colour floods land on their words. The litter now pops across "more rats" one rat at a time (f1108-f1122). |
| Clarity of visual storytelling | 4 | See visual_storytelling. Raised from 3 because F1 and F13 now show the mechanism. |

### Technical (objective; QA and the technical-validator own these, listed for completeness)
| Item | Status | Evidence |
|---|---|---|
| specs | PASS | ffprobe: h264 1080x1920, 30/1 fps, 1775 frames, 59.167 s; AAC 48 kHz stereo, 59.166 s. Inside the 55-70 s window. |
| loudness | PASS | ebur128 on the export: I -14.1 LUFS, LRA 2.7 LU, true peak -2.4 dBFS. |
| frame_integrity | PASS | `out/tracka-proto1/qa/report.md`: no black, white, frozen or pop frames. My own motion scan: no span under 0.3 mean diff of 20 frames or more. All seven crossfades are clean frame by frame (`evidence/crossfades.jpg`: f150-160, 368-378, 576-586, 1064-1074, 1305-1315, 1471-1481, 1558-1568), with no blank or sky-only frames. |
| audio_integrity | PASS | No 10 ms window of the mix is below -50 dB except the first 70 ms and the last 50 ms. The 33.84-34.11 s span is now -43 to -45 dB (round 1: -77 to -81 dB). No clipping. In speech the voice stem sits a median 14.8 dB above the music stem. |
| caption_sync | PASS | 200 of 200 detected swaps are within 67 ms of the words.json onsets (median -47 ms, p10 -62, p90 -34) (`evidence/capsync_words.txt`). Acoustic spot check: "free" has its /f/ at about 41.72-41.76 s, the caption appears at f1251-1252 (41.70-41.73), and words.json says 41.78. |
| safe_area | FLAG (minor) | Captions sit inside the safe band at y 60.3%. The dead rat (key prop) at 00:32.53-00:35.50 sits at x 0.78-0.95, y 0.62-0.85, in the right button column and partly below 80% (F6, not fixed). |

## Findings (round 2)
Severity: no BLOCKER and no MAJOR. Everything listed is MINOR. None of them stops publication. They are polish for this video or lessons for the next one.

| id | time (mm:ss.ff) / frames | severity | evidence (frame/file) | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| R2-1 (new, from the F13 fix) | 00:41.30-00:41.57 / f1239-f1247 | MINOR | `evidence/cage.jpg` (f1232-1270 every 2nd frame) and `evidence/cage_full.jpg` (f1239-1247). The producer's own `round2/F13_rat_leaves_cage.jpg` shows the same thing. The rat opens the shot outside the cage, in front-left below the cage-floor line (f1239-f1244). It then jumps up and back into the doorway behind the door bars (f1245-f1246) and runs out right at cage-floor height (f1247-f1250) before dropping to the straw (f1252-f1262). It is never seen inside the cage. | For about 0.2 s the "released" rat is already free, then it pops backward into the door. It reads as a small hop or teleport rather than a release. The meaning ("a rat runs off from an open cage") still reads. | Start the rat inside the cage, visible through the grid at about y 0.70-0.76 (behind the bars). Open the door on "the rat" (41.47-41.71). Let it cross the threshold on "free" (words.json 41.78) and drop to the ground on its way out. | animator | Every-frame strip f1239-f1266: rat behind the bars until about f1250, crossing the threshold f1252-f1256, no backward jump. |
| R2-2 (new, residual of the F3 fix) | 00:04.57-00:04.67 / f137-f140 | MINOR | `evidence/crane.jpg` and the round-1 comparison `evidence/crane_r1.jpg`. The navy panel and the purple awning are gone. The tan sign back and the flat red/cream awning read as props. But the lens still grazes the awning: a striped band with a hard straight lower edge crosses the upper-middle of the frame for about 4 frames, and the blank sign back floats over the queue's heads at f137-f143. | A short "camera inside the set" flash in the first 5 s. It is much milder than round 1 and does not look like a render error. | Optional. Start the rise about 6 frames earlier or shorten the awning's depth so the lens clears it. Or keep it as it is. | animator | Every-frame strip f130-f150: no band with a hard clipped edge. |
| R2-3 (newly listed) | 00:08.33-00:09.50 / f250-f285; 00:37.83-00:38.70 / f1135-f1161 | MINOR | kit `sheet_001.jpg`, `sheet_007.jpg`. The rats on the sewer "highway" are about 20-35 px wide at 1080 and sit in a far line at the left. The rats inside the raised cage row are dark, behind mesh, and about 20-30 px. | At phone size these read as specks. The lines ("gave rats a hidden highway", "every one of them has a tail to sell") lean on the caption. | Bring the lead rats to 80 px or more, nearer the lens, or add a rack-focus to one rat. Light the cage interiors and show tails hanging through the mesh. | animator | Shot midpoints at a 200 px thumbnail: rats countable without the caption. |
| F6 (carried) | 00:32.53-00:35.50 / f976-f1065 | MINOR | `evidence/safe2.jpg` (f1005, f1035, f1054). The dead rat hangs at x 0.78-0.95, y 0.62-0.85: inside the right button column and partly below 80%. The coin pop over it is still absent. | The like and comment buttons can cover the "pays once" prop. | As in round 1: move the rat to x 0.55-0.75, y 0.66-0.78 and add the single coin pop. | animator | Platform-zone overlay on f1000-f1060. |
| F7 (carried) | 00:29.93-00:32.50 / f898-f975 | MINOR | `evidence/notail.jpg` (f930-968). The spyglass rats walk through the caption band. The macro crops the head and puts a post across the body. The pink stump is readable in close-up but could pass for a body part. | The turn ("no tails") still leans partly on the caption. | Show a whole rat in profile with the stump clear, at y 0.30-0.50. | animator | f950 at a 200 px thumbnail. |
| F8 (carried) | 00:00.00-00:04.70 / f0-f141 | MINOR | `evidence/hook.jpg` (f0, f1, f30, f60, f69, f72). Unchanged. The rat faces the lens (no visible missing tail), its head sits under the caption on f0-f30, and the "1 CENT PER TAIL" sign is out of frame. | The first 2 s are weaker than the track's hook templates. | As in round 1 (re-stage the rat three-quarter rear and put the sign in frame). The optional line change needs a new voice take. | animator; story-writer (optional) | Hook strip at thumbnail size: "tail bounty" readable by 2 s. |
| F9 (carried) | 00:17.80-00:19.20 / f534-f576 | MINOR | `evidence/board.jpg` (f540, f552, f562). "TAILS TODAY" during the paid-per-rat crew phase. The captions "over / twenty / thousand" sit on the board's lower rule, so two text layers touch. | Slightly pre-empts the tail-proof rule change, and the board looks busy. | Relabel the board "RATS TODAY". Lift the board 8-10% so the caption clears it. | animator (prop text) | Still f560. |
| F10 (carried) | 00:25.97-00:26.30 / f779-f788; 00:46.17-00:46.50 / f1385-f1395 | MINOR | `evidence/dive.jpg` (f776-790) and kit `sheet_009.jpg`. The dolly still passes through a crowd member's hat (7 frames of blurred yellow). The stamp block covers the official's face for f789-f801 (`evidence/stamp.jpg`). The crane still skims the RATS sign post. | Two short jarring flashes and a hidden face. | As in round 1. | animator | Strips f770-f805 and f1380-f1400. |
| F11 (carried) | whole voice track | MINOR | stem_voice energy gaps at -40 dB: 14 of 0.25 s or more (longest 0.42 s at 51.68), 3 of 0.4 s or more. The profile allows 0-8/min and none over 0.5 s. | A slightly stop-start read compared with the reference's continuous run. Comprehension is not affected. | Next production: tighten the acoustic gaps to about 0.2 s, measured on the waveform. | audio-director | Energy-gap count on the stem. |
| F12 (carried, deliberate) | whole video | MINOR | Caption centre y 60.3%; glyph height about 5.0% of frame (white fill, measured at f10, f60, f1250). Lead about 47 ms. The guide says 70.5%, 4.2-4.4% and about 133 ms. BRIEF sets 61% on purpose. | Minor style drift only. | Keep 61% if it is the house choice. Consider a 4-frame lead next time. | producer (decision) | Caption-swap detection against words.json. |
| F14 (carried; skipped by producer) | 00:54.13-00:55.90 / f1624-f1677 | MINOR | `evidence/worse.jpg` (f1626-1676), `evidence/purple.jpg` (f1619-1630). The camera drifts right during the reaction to "worse". The official's purple face goes half out of frame left, and the inspector's face reaches the right edge. The steam puff renders as a stack of white discs that reads as plates or coins. The purple pop (SFX 54.04) leads the flood and the cut (f1624, 54.13) by 93 ms. | The consequence beat's reaction is cropped and has one unclear element. | Hold the camera so both heads stay in frame, use a cloud-shaped puff, and move the pop to 54.13. | animator; audio-director | Stills f1640 and f1668; SFX-stem onset. |
| F15 (carried) | 00:07.17-00:07.77 / f215-f233; 00:10.00-00:10.50 / f300-f315 | MINOR | Audio unchanged in this span (audio diff). The visible plunge through the grate has only low-level cues. The official's shocked face is at the top edge at f300-f315 (kit `sheet_002.jpg`). | Small sync and staging slips. | As in round 1. | audio-director; animator | Stem onset; still f300. |

## Round-1 findings: status in the round-2 export
| id | round-1 severity | status | evidence for the status |
|---|---|---|---|
| F1 straw pile / litter | MAJOR | **fixed** | `evidence/straw.jpg` vs `evidence/straw_r1.jpg`, and every frame f1105-f1124 in `evidence/straw_ef.jpg`. The grey/orange dome is replaced by a pale straw disc. Six rats about 180-220 px wide appear one after another from f1108 to f1122 at y 0.27-0.42, clear of the caption band, on "more rats" (words.json "more" 36.91). The farm wide shot (f1398-f1415) shows the same disc. Small note: it reads as a flat nest more than a mound. |
| F2 caged rat under caption | MAJOR | **fixed** | `evidence/caged.jpg` vs `evidence/caged_r1.jpg`: eyes at y about 0.47, face 0.43-0.55, caption on the belly for f1426-f1470. |
| F3 hook crane bare panels | MAJOR | **fixed** (residual R2-2, minor) | `evidence/crane.jpg` vs `evidence/crane_r1.jpg` (f98-f158 every 3rd frame). No unoutlined navy or purple surface crosses the frame. |
| F4 stamp thud early | MAJOR | **fixed** | stem_sfx onset 26.430 s; visual impact (lowest stamp, splats) f793 = 26.433 s (`evidence/stamp.jpg`). Export audio = mix.wav at 0 ms lag. The audio diff confirms the old 26.28 thud is gone. |
| F5 0.22 s bed hole | MINOR | **fixed** | Mix 10 ms RMS at 33.85-34.05: -43 to -45 dB (round 1: -56 to -81 dB). The music stem is continuous (about -44 dB) through 33.5-34.15. It is still the quietest point of the mix (momentary about -38 LUFS), but it is no longer digital silence. |
| F6 dead rat in UI column | MINOR | not fixed (skipped) | `evidence/safe2.jpg` f1005-f1054. |
| F7 ambiguous tailless macro | MINOR | not fixed (skipped) | `evidence/notail.jpg`. Frame diff shows no change in f898-f975. |
| F8 hook first 2 s | MINOR | not fixed (skipped) | `evidence/hook.jpg`; f0-f94 identical to round 1. |
| F9 "TAILS TODAY" board / caption on board | MINOR | not fixed (skipped) | `evidence/board.jpg`. |
| F10 hat pass-through, sign skim, stamp over face | MINOR | not fixed (skipped) | Frame diff: f779-f805 unchanged apart from encoder noise; f1385-f1395 unchanged. |
| F11 acoustic pauses | MINOR | not fixed (voice unchanged) | 14 gaps of 0.25 s or more at -40 dB, longest 0.42 s. |
| F12 caption y and lead | MINOR | not fixed (deliberate) | y 60.3%, lead 47 ms. |
| F13 rat does not leave cage | MINOR | **partly fixed** | A rat now leaves the cage and runs off on "free" (f1247-f1262), but it starts outside the cage (R2-1). |
| F14 cropped two-shot, disc-stack puff, early pop | MINOR | not fixed (skipped on purpose; PICTURE_NOTES) | `evidence/worse.jpg`; pop at 54.04 vs flood at 54.13. |
| F15 silent plunge, face at top edge | MINOR | not fixed (skipped) | No audio change near 6-8 s; frames unchanged. |

## Change of opinion after reading the producer files
I read these only after writing `INITIAL_JUDGMENT.md`: `CRITIQUE_round1.md`, `PICTURE_NOTES.md` ("Round 2 fixes"), `review/round2/F13_rat_leaves_cage.jpg`, `BRIEF.md`, `SCRIPT.md` (sources and claim table), `voice/words.json`, `out/tracka-proto1/qa/report.md`. No `TECH_REPORT.md` exists for this production; I used `qa/report.md` instead.
- **SFX gaps dropped as a finding.** My initial item 4 (no SFX in 0-5 s, 33.5-39.5 s, 55.5 s to the end) matches the BRIEF rule "no SFX under the three key lines". It is a design choice, not a defect. The only unsounded spans left are 28.3-33.5 s and 49.3-52.9 s, which is a valid choice. As a result, sound_design moved from 3 to 4.
- **Caption sync.** Whisper alone gave an apparent +27 ms median with 150-200 ms outliers. Against words.json all 200 swaps are within 67 ms, and an acoustic spot check ("free") agrees with words.json. The whisper outliers are whisper timing error.
- **Caption y 60-61%.** This is a BRIEF instruction, so it stays a deliberate MINOR style deviation (F12).
- **F13 / R2-1.** PICTURE_NOTES says the rat "leaps out of the cage in frame". The producer's own evidence frame shows the rat outside the cage on "the", the same as I measured. R2-1 stands as MINOR.
- **Audio changes.** PICTURE_NOTES says the picture pass made "no ... audio changes". F4 and F5 were nevertheless changed in the mix: the audio diff and stems show it, and the coordinator's message says so. I verified both in the export itself.
- **Scores.** character_acting 3 -> 4: on a second look at the reaction frames, the face swaps and colour floods carry more expression than "limited". voice_delivery 4 -> 3: the voice-profile tolerance (0-8 pauses/min) makes the 14/min excess a real gap, not a quirk. Staging 4 -> 3: F6, F9, F10 and F14 are all still open. The editorial mean is 3.7 either way.
- **Facts.** Every narrated claim matches the SCRIPT claim table and its three sources (20,114 on 12 June, or 20,112 on 21 June in source 1, so "over twenty thousand" with no date holds). The caveats are respected: no plague-causation claim, and "reported" for the farms. I did not re-fetch the source URLs (UNVERIFIED for drift).
- Verdict unchanged: PASS.

## What I inspected
- **Export.** `out/tracka-proto1/final.mp4`: ffprobe; ebur128.
- **Round-1 comparison.** `out/tracka-proto1/final_round1.mp4`, used for a frame-by-frame diff of all 1775 frames and a 10 ms audio diff.
- **Kit.** `review/kit_round2/`, built with `tools/review_kit.py`:
  - contact sheets `sheet_000`-`sheet_011` (the whole video at 6 fps, 355 samples), all viewed;
  - `hook_strip.jpg` (every frame f0-f89);
  - `loudness.png` and `loudness.json`;
  - `cuts.json` (23 cuts);
  - `stills/`.
  - The kit's transcript step failed (PyAV `metadata_errors` TypeError). I made `transcript.json` with faster-whisper small on raw 16 kHz PCM: 212 words, matching the script.
- **Every-frame or dense strips** (in `kit_round2/evidence/`):
  - f0-f72 (hook);
  - f98-f160 every 3rd frame, both rounds (crane);
  - f1064-f1136 every 4th frame, both rounds, plus every frame f1105-f1124 (litter);
  - f1232-f1270 every 2nd frame, both rounds, plus f1239-f1247 large (cage);
  - f1422-f1476, both rounds (caged rat);
  - f786-f801 every frame (stamp);
  - f218-f236 and f776-f790 (dive and hat);
  - f930-f968 (no-tail reveal);
  - f540-f562 (board);
  - f1619-f1630 every frame and f1626-f1676 (purple flood and reaction);
  - f1700-f1774 (ending);
  - all seven crossfades, every frame;
  - safe-zone frames at 38 points across the video, with 12/56/66/80% height guides and the x 0.85 button column.
- **My own scans.**
  - Motion per frame, with the caption band masked: static spans.
  - Caption-band swap detection (white fill plus outline mask): 200 swaps, compared with words.json and with whisper.
  - Caption centre y and glyph height.
- **Audio.** I treated these as listening proxies:
  - export vs mix.wav cross-correlation (0 ms lag, r = 0.99999);
  - stem envelopes: SFX onsets (50), music level and dips, voice pauses at -40 and -45 dB, voice-over-music ratio;
  - 10 ms mix RMS at 33.5-34.3 s, both rounds.
- **Producer and context files** (after the initial judgment): those listed in the section above, plus the critic brief and profile, `workflow/rubric.json`, the Track A STYLE_GUIDE and VOICE_PROFILE, and breakdowns 7xS87iActkU and i4hYq1oSXTg.

## What I could not do
- **I cannot hear audio.** Timbre, emphasis, emotion, pronunciation beyond the transcript, what the SFX sound like, and the music's character are UNVERIFIED. My proxies: the loudness timeline, word timings (whisper and words.json), stem energy gaps, onset detection, and round-to-round audio diffs.
- I did not watch at real-time speed. Motion was judged from strips, which cover every frame only in the ranges listed. The rest was seen at 6 fps, with a diff against round 1 to show which spans changed.
- I did not view the export under real YouTube or TikTok overlays on a phone. UI zones are approximated by height and column guides.
- I did not re-fetch the SCRIPT.md source URLs. The facts were checked against SCRIPT.md's claim table and my own knowledge of Vann's account.
- Font identity was not verified.
- I did not inspect the captions-off render (`out/tracka-proto1/nocap.mp4`).
