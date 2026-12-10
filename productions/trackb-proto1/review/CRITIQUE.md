VERDICT: REVISE

# CRITIQUE: trackb-proto1 "The Late Book", export `out/trackb-proto1/final.mp4`

Reviewer: independent final critic, profile **roblox (Track B)**. Review started 2026-12-05, interrupted by the API usage limit, finished 2026-12-06. I did not make this video. Blind first-pass notes, written before I read any producer material: `review/INITIAL_JUDGMENT.md`.
Timestamps are mm:ss.ff, where ff is hundredths of a second. Frame numbers (fNNNN) are 0-based at 30 fps.

## Why REVISE
- **No blockers.** Nothing found would stop publication on safety, rights, broken frames or missing audio.
- **Four majors.** The profile rule "three or more majors: revise" applies:
  - **M1:** the RULE #2 note is missing from the sting setup.
  - **M2:** the finger-grab turning point is not staged.
  - **M3:** the cut density is about a third of the track's.
  - **M4:** SFX sit on top of the final punch word ("twenty-six") and the hook words.
- **Rubric gates pass narrowly.** Technical all pass, editorial minimum 3, editorial mean 3.6 (exactly the gate), style fidelity 3. So the REVISE comes from the findings, not the scores.
- **Most fixes are targeted.** M1 is a re-export of one prop. M4 is a remix. m1 is a one-character caption fix. M2 is a restage of one shot. M3 is the only expensive item and needs a producer decision.
- **Likely path to PASS.** Fix M1, M2, M4 and m1. Then either improve M3 or have the producer formally accept it as a documented deviation. That should leave at most one major, which would pass on re-review.

## This round's picture changes: verified
| Change | Result | Evidence |
|---|---|---|
| s62: the giant steps down through the hatch, with the attic interior visible | **Done.** The hatch panel swings, the giant descends feet first (01:19.17-01:19.80), and boxes and a teal trunk are visible in the opening behind it (01:20.47-01:20.97). In s62 the giant now reads clearly at full hallway width. | `kit/frames/f2384.png`, `f2426.png`, `kit/strip_s62s65_7766-8363.jpg` |
| s63/s64: finer dust | **Partly done.** s63 now has fine specks and cobwebs (f2441). s64 still has 2-3 large white hexagon blobs crossing "DUE 26", and red ink hexagons cover "YEARS" for about 5 frames (f2459-f2465). See m6. | `kit/frames/f2441.png`, `f2459.png` |
| s65 restaged: Mom's hands up, Theo knocked onto the floor, the giant towering between them | **Partly done.** Mom's hands are up and she has the pale face. Theo sits on the floor with the scared face. The giant is now visible between them, which is clearly better than the previous staging (producer `stills_sheet_b.jpg` tile 65). It still does not tower: its top is level with Mom's head, and Mom's raised hand covers its eyes and "VOLC". See m4. | `kit/frames/f2486.png` |
| Theo's "scared" decal redrawn (it used to be a grin) | **Done.** Raised inner brows, wide eyes, open mouth. It reads as scared or shocked at 00:48.33-00:49.00, 00:50.33 and 01:17.50. | `kit/frames/f2326.png`, `f1508_crop.png` |

## PoC critique carry-over (`productions/poc-roblox/review/CRITIQUE.md`)
| PoC finding | Status in this export |
|---|---|
| M1 caption contrast | **Fixed.** A heavy dark outline carries the white words even on cream and pale-green backgrounds (f0680, f0770 crop). |
| M2 pacing | **Partly fixed.** The cut rate went from 19 to about 44 cuts per minute, max shot 2.64 s, 6 cuts in the first 5 s, 93% of cuts on a word start. It is still about a third of the track's 108-152 cuts per minute (M3 below). |
| M3 hook | **Fixed.** Frame 0 is a tilted close-up of the book that levels by about f3. The LATE stamp and legs are on screen by 0.2 s, a caption is in frame 0, and the line asks a specific question. |
| M4 (shoe readability) | Not applicable to this story. Its lesson ("the gag object must read") does carry over: see M2 and m5. |
| M5 attribution and visuals | **Fixed.** Every quote is introduced with "I said" or "Mom said", Mom has her own voice, and Mom is on screen for her first two lines. The exception is the missing RULE #2 prop (M1), which is a new contradiction between picture and line. |
| M6 voice rate | **Fixed.** 3.91 words/s, first word at 0.00 s, and ASR on the separated voice stem averages 0.951. |
| m2 SFX under key lines | **Regressed against the plan** (M4). BRIEF and STORYBOARD promised no SFX under the hook, Mom's lines or the final line. The cue sheet places un-ducked stamps at 00:00.00, 00:01.27 and 01:21.90, plus sign thocks under both "Rule" lines. |
| m4 expressions | **Fixed.** Guilt beats use raised inner brows and a sweat drop, and angry brows appear only on the book. |
| m6 key props above the 80% line | **Fixed** for key props. The F homework sheet at the bottom of the hook is decorative. |

## Rubric scores (`workflow/rubric.json` v1.0.0)
Scores are review aids, not predictions of views or retention.

### Technical (objective; loudness is not mine to score)
| Item | Result | Evidence |
|---|---|---|
| specs | PASS | ffprobe: h264 High, yuv420p, BT.709 tags, 1080x1920, 30/1, 2509 frames, 83.633 s. AAC 48 kHz stereo, 83.633 s. Preset window 60-100 s. |
| loudness | PASS (per QA, not re-litigated) | `out/trackb-proto1/qa/report.md`: -17.2 LUFS, peak -2.5 dBFS. My sample-peak check gives -2.50 dBFS with 0 samples at or above 0.99. |
| frame_integrity | PASS | blackdetect found no black frames. My longest fully static run on `nocap.mp4` is 10 frames (01:15.83, 01:17.17, the tilt start and end), under 12. The white flashes at 00:42.90 and 01:21.90 are planned. My dense strips of 01:14.17-01:23.63 show no glitch frames. |
| audio_integrity | PASS with note | No silences, dropouts or clipping. Voice versus the non-voice layer (Demucs): median 10.9 dB during speech. Exception: "twenty-six" sits 5.3 dB **under** the SFX stem (M4). |
| caption_sync | PASS | 98% of the 324 words in `voice/words.json` have a caption onset within 2 frames of (start - 0.065 s). The outliers are matching artefacts on repeated "thump" words and frame 0. Against my ASR: median onset -27 ms, 86% within 100 ms. |
| safe_area | PASS (known warnings only) | Caption band 57.5-62.9% of height (centre 60.2%). `platform_cap/platform.json` has no hard fails. The ad-safe warnings (caption width to x 925; DAY N titles at y 245-344) are already queued and not re-reported. |

### Editorial (1-5, anchored)
| Item | Score | Justification against the anchor |
|---|---|---|
| hook | 4 | Close to "first frame and line create a specific question the video answers". "In my world, a library book that's late grows legs" lands by 2.3 s over a book that already has legs and a LATE stamp. "So what does a book do after ten days?" (2.5-3.4 s) is answered by the day-10 chase. Not 5: the explicit question arrives after 2 s, and frame 0 is busy, with the stamp covering the title at 0.2-0.7 s. |
| promise_payoff | 4 | The payoff answers the hook (day ten, it comes for you) and adds a callback twist: Mom's own 26-years-late book flips her "we always give things back" catchphrase. Execution costs the 5: the RULE #2 line has no picture (M1), and the hatch beat reads abstractly (m5). |
| story_logic | 4 | Nearly every beat causes the next: due, "tomorrow" said ten times, legs, hiding, escalation, chase, Mom, sorry, return, never again, Mom pales, attic. Loose details are in m10 (the address step is moot, "never late since" comes before "that night", and the giant has the same title and slip as Theo's book). |
| pacing | 3 | "Mostly matches the measured pacing" at its low edge. These match: speech 3.91 words/s, 14 words in the first 3 s, 6 cuts in the first 5 s, 93% of cuts on word starts, max shot 2.64 s. These miss: about 44 cuts per minute against 108-152, median shot 1.33 s against 0.23-0.52 s, 31% of shots under 1 s against 82-90% (M3). |
| originality | 4 | An original premise with a fresh angle: an overdue library book that hunts you, plus the strict parent's own overdue book. Only format traits are reused, and no reference story, line or character is copied. Not 5, because "object with a rule plus a family flip" is the track template. |
| visual_storytelling | 3 | "The picture illustrates the line", with some extras: the LATE stamp, the footprint on the F homework, the cake with an empty party chair, calendar X marks, Mom's pale face. Three key lines are not shown: rule two (M1), the finger grab (M2) and the hatch creak (m5). |
| character_acting | 4 | Clear decal acting that reads at phone size: worried, sweat drop, tears, scared, the furious book, Mom pale. Silhouettes are mostly clear. Limits: stiff arms-out poses, one interpenetration (m8), the floating hair spikes (m7), and Theo's face off-frame in the hand beat. |
| voice_delivery | 3 | Fits the profile's rate and continuity: 3.91 words/s, about 99% voiced, stem ASR 0.951, and a distinct Mom voice. Short dramatic pauses before the sting are fine. Not higher: both of Mom's "Rule" words are drawn out and about 6-10 dB hotter than the narration, and ASR fails on them (m2). The narrator's 1.45x atempo was never checked by ear. I cannot judge emotion. |
| sound_design | 3 | "Supports the picture": the thumps, stamps, white-flash hits, giant step and slot clang all land on their actions. Not higher: the stamp hit masks "twenty-six" and stamps sit under hook words (M4). The non-voice layer is only about 8 dB under the voice in the hook and the ending (refs 12-13 dB). About 95 SFX cues against the refs' 1-3 is a big stylistic departure (m3). |
| caption_readability | 4 | Matches the guide: one lower-case word, white bold with a dark outline, 5.6% height, timing within 2 frames. The 60% placement is the task spec (refs 67.9%). There is one misspelling, "twentysix" (m1), and the caption sits over calendar digits in a couple of shots. |

Editorial mean **3.6** (gate 3.6). None is below 3.

### Style fidelity (vs `research/track-b/STYLE_GUIDE.md`): **3**
- **Hits:**
  - "In my world, [rule]" hook with the first word at 0.00 s, a caption in frame 0, and a dutch tilt that levels within about 3 frames.
  - The rule explained with a list (days 1/4/7/10).
  - Narrator name and age at 10.7 s.
  - Parent catchphrase planted and flipped.
  - A countdown device mirrored on screen (DAY overlays, calendar).
  - Props planted and paid off (rule sign, due slip, LATE stamp).
  - Warm resolution, then a sting. No CTA or end card.
  - One-word captions. Hard cuts, plus white flashes only.
  - Blocky avatars with decal faces and hair accessories. No Roblox UI.
  - Per-beat colour script (red furious book, indigo night, cold hallway).
- **Deviations:**
  - Cut density about a third of the track's (M3).
  - 83.6 s against 132-168 s (documented in BRIEF).
  - Captions at 60% against 67.9% (task spec).
  - Flat untextured materials, with no bloom or depth of field (three.js route, documented).
  - Dense SFX where the refs speak their sound words.
  - The non-voice bed is louder than the refs in the hook and the ending.
- That is "recognisably in the track's style with several deviations".

### Domain (roblox)
| Item | Score | Note |
|---|---|---|
| Terminology and mechanics accurate/current | N/A | No Roblox terms, experiences, Robux or claims, so there is nothing to verify and nothing wrong. |
| Character behaviour reads Roblox-native | 4 | R6-like blocks, swing walk, decal face swaps, accessory hair, consistent rigs. The custom book actor fits the track's "custom non-avatar actor" convention. Gaps: detached hair spikes (m7) and one body interpenetration (m8). |
| Scene authenticity | 3 | Recognisable toy-like plastic sets with per-beat lighting looks. But materials are flat and untextured (the refs use knit, denim and wood textures with bloom and depth of field), and some sets are sparse, for example the lunchbox on an empty floor. No UI, which matches the track. |
| Camera work typical of the track | 3 | Dutch-tilt hook, snap zooms, pushes and handheld moves, cut on words. But far fewer cuts than the track, no depth of field, and a few static or abstract inserts (the door at 00:36.93, the hatch close-up at 01:18.13). |
| Humor and audience fit | 4 | Kid-safe and gently spooky, with a moral that is not preachy and a twist on the strict parent. No unsafe content, real persons, personal data or Robux bait. |

## Findings
Roles: story-writer, animator, audio-director, producer.

| id | time (frames) | sev | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| M1 | 01:14.37-01:15.80 (f2231-f2273), s58 `rule_signs` | **MAJOR** | `kit/frames/f2250.png`, `kit/strip_s60s62_7410-7766.jpg`: only "RULE #1 WE GIVE THINGS BACK" shows, and the lower two thirds of the frame is blank wall while Mom says "Rule number two, nobody opens the attic". STORYBOARD row 55 specifies a pinned note "RULE #2 NOBODY OPENS THE ATTIC" under the sign. `scene.py` L791-797 aims the camera at the midpoint between sign1 and `h["note"]`, so the note is built but not rendered. `audio/cues.md` even has a "RULE TWO sign thock" at 74.41. The producers' own `stills_sheet_b.jpg` tile 58 shows the same gap, so it was missed in their review. | The setup line of the sting has no on-screen text, and the picture literally says "RULE #1" over "rule number two". The 1.4 s of blank wall is dead picture right before the twist. Sound-off viewers lose the attic rule. | Find why the note decal is missing in three.js. Check its visibility and export flags, alpha or backface on the decal material, and its world position against `hallway_ext` (the code comment says the decal is rotated and its bbox is unreliable). Re-export and re-render s58. Optionally keep the note in frame at the start of the s59 tilt. | animator | A still at f2250 shows both the sign and a legible RULE #2 note above the caption band. The s59 first frames still show the note or the hatch. |
| M2 | 00:58.30-01:01.60 (f1749-f1847), s47 `hand_out` + s48 `finger_page` | **MAJOR** | `kit/frames/f1830.png`, `kit/strip_hand_5830-6167.jpg`: the book's page-arm sticks out screen-left, away from Theo's hand, which is a large flat block at the right edge about 300 px away. No contact is ever shown. STORYBOARD row 46 planned "ECU a page hooks Theo's finger". PICTURE_NOTES says the grab "reads"; I disagree on the evidence. | This is the emotional turning point that ends the chase, and it is told, not shown. On a phone the viewer sees a book with a stub and a blurry block. | Restage s48 as planned: an extreme close-up with Theo's finger in frame at mid-height, and the page curling around it with contact held at least 0.5 s. Keep Theo's hand out of the camera's near plane in s47, or show his face. The "paper snap" SFX at 60.49 should land on the contact frame. | animator | A still at about 01:00.80 shows the page wrapped around the finger. A cold viewer can say "the book holds his finger". |
| M3 | whole video | **MAJOR** (style; producer decision) | My consolidated cut list: about 61 cuts, 44 per minute, median shot 1.33 s, 31% under 1 s, max 2.64 s (00:15.83-00:18.47). `kit/cuts.json` (scene > 0.3) has 48 cuts (34 per minute) against the held-out refs' 52-68 per minute on the same proxy. STYLE_GUIDE: 108-152 cuts per minute, median 0.23-0.52 s, 82-90% under 1 s. BRIEF lists this as a deliberate cost deviation. | Next to the track the video feels calmer and less energetic, with holds of 2.0-2.6 s at 00:10.63, 00:15.83, 00:19.33, 00:32.70, 00:39.87 and 01:10.47. Beats are not lost because the speech is continuous. | A cheap route needs no new Blender animation. Add punch-in jump cuts inside the long shots on word starts, either as lens keys in `camera.json` or as 2D crop changes in the composition. Target at least 90 cuts per minute and a median of 0.7 s or less. Start with the six holds above. Otherwise the producer records a formal acceptance of the deviation in `workflow/`. | animator (shot plan); producer (accept or fix) | A cut count from frame differences of at least 90 per minute and a median shot of 0.7 s or less. Or a written acceptance. |
| M4 | 01:21.87-01:22.37 (f2456-f2471); also 00:00.00-00:01.80, 01:18.23-01:19.17 | **MAJOR** | Producer stems `audio/stem_voice.wav` vs `stem_sfx.wav`: on "twenty-six" (words.json 81.873-82.369) voice is -27.4 dB and SFX -22.1 dB, so the voice is **5.3 dB under** the SFX. Cause: "DUE 26 stamp hit" (-7 LU) and "WHITE FLASH thud" (-8 LU, 0.9 s), both un-ducked at 81.90, 27 ms after the word onset. Hook: "In" has voice only 4.7 dB over SFX (LATE stamp at 0.00, un-ducked) and "late" 5.0 dB (slip stamp at 1.27, un-ducked). "hatch creaked": 2.5 dB, and ASR on the voice stem hears "creeped" (p 0.32). STORYBOARD frame rules and the BRIEF m2 row: "No SFX under the hook, the three Mom lines or the final line". | The punch number of the final line lands under a louder bang. The caption, the stamp graphic and ASR still carry "26", so the information survives, but the punchline is delivered by the SFX, not the voice. The hook words compete with stamps for the first 2 s. | Move the DUE 26 stamp and its flash to the gap before "and" (about 81.71-81.76) or after "late." (83.03), as STORYBOARD row 61 intends. If it stays on the word, duck it at least 12 dB under the voice. Duck the 0.00 and 1.27 stamps at least 6 dB, or shorten them so their bodies sit between words. Keep the creak under "hatch creaked" at least 6 dB down. | audio-director (animator if the flash frame moves) | On the stems, SFX at least 6 dB under the voice over "In", "late", "creaked" and "twenty-six". ASR on the mix has p ≥ 0.9 on "twenty-six" and recognises "creaked". |
| m1 | 01:21.83-01:22.40 (f2455-f2471) | minor | `kit/frames/f2459.png`: the caption reads "twentysix". words.json has "twenty-six", so the caption renderer strips internal hyphens. | A visible misspelling on the final punch line. The meaning is intact. (The profile lists wrong text as a blocker. I rate it minor because it is a missing hyphen, not wrong content.) | Keep internal hyphens in the composition's caption text normalisation, or show "26". Check for other hyphenated words. | animator (composition) | The frame at 01:22.00 shows "twenty-six" or "26". |
| m2 | 00:20.04, 00:53.74, 01:14.36 | minor (UNVERIFIED by ear) | All three of Mom's segment-initial words fail ASR, on the mix and on the separated stem: "Rule" p 0.033 / 0.002 and "Is" p 0.13. In the clean voice stem "Rule" is a held, drawn-out vowel of about 0.5 s (`stemv_74`), at -13.8 and -9.8 dB RMS against roughly -20 dB for narration words. SFX are 28-33 dB lower there, so this is the voice, not masking. | Mom's catchphrase word may sound like a wail or moan rather than "Rule", on both the setup and the sting lines. | Listen to m1 and m3. If "Rule" sounds odd, regenerate those Mom segments (or the other take), trim the held vowel, and level Mom to about 3 dB over the narration at most. | audio-director | A listening note. ASR p ≥ 0.6 on both "Rule"s. Mom's word levels within about 4 dB of the narration median. |
| m3 | 00:00.00-00:10.30, 01:00.00-01:23.63 | minor | Demucs voice minus everything else during speech: 7.9 dB (0-10 s), 8.0 (60-70 s), 8.2 (70-80 s), against 11-16 dB elsewhere and the refs' 12.3-13.3 dB. Music-box melody at 400-700 Hz sits in the vowel band (`bspec_0`). The cue sheet has about 95 SFX events, where the refs have 1-3 per video and speak their sound words. | Denser and busier than the track in the hook and the ending, the two places where clarity matters most. Intelligibility holds (stem ASR 0.951). | Pull music and SFX down 3-5 dB in 0-10.3 s and 60-83.6 s, or thin the hook SFX (keep stamp, legs pop and flash). Consider dropping the SFX that double the spoken "thump" words (33.50-34.08, 51.02-51.60), where voice and SFX are within 0.3-3.9 dB. | audio-director | Non-voice layer 11-13 dB under the voice in every 10 s section. |
| m4 | 01:22.43-01:23.63 (f2473-f2508), s65 `giant_looms` | minor | `kit/frames/f2486.png`: the giant's top is level with Mom's head (it does not tower). Mom's raised hand covers its eyes and "VOLC". Its mouth sits at y about 1070, at the top of the caption band. Theo's shoe soles reach y about 1570, which brushes the bottom 20%. PICTURE_NOTES lists the corridor-width cause. | The last image sells the joke less than s62/s63 do. Viewers who loop see a cluttered final frame. | Lower the camera and push the giant forward, or move Mom and Theo nearer the lens and to the frame edges, so the giant's top reaches about 15% of height and its face is clear of hands and the caption band. Or end on a variant of the s63 close-up. | animator | Final-frame still: the giant's face is fully visible above the 56% line, and its top is above Mom's head by at least 15% of frame height. |
| m5 | 01:15.80-01:19.17 (f2274-f2374), s59 `tilt_to_hatch` + s61 `hatch_lock` | minor | `kit/frames/f2366.png`: on "the hatch creaked" the picture is a gold block falling off a dark hasp on a flat grey plane, with no hatch outline, chain or dust. In the s59 tilt-up the hatch reads as a plain ceiling panel. The kit built a hinged hatch with a padlock and chain (PICTURE_NOTES), but it does not read at this framing. | The attic, the key location of the sting, is not identifiable until it opens at 01:19.17. The creak shot reads as an abstract object. | Frame s61 wider: the hatch edge, the chain and the padlock dropping, with dust falling. Give the hatch a visible frame or trim on the ceiling in s56/s59 (planted at "hatch visible on ceiling at top y 10%"). | animator | A still at 01:18.60 shows a recognisable ceiling hatch with a padlock. |
| m6 | 01:21.77-01:22.43 (f2453-f2472); 01:07.50-01:07.83 (f2025-f2035) | minor | f2459: 2-3 large white hexagon "dust" blobs cross the stamp, and red ink hexagons cover "YEARS" for about 5 frames. f2035: the slot "dust wave" is a row of five growing beige hexagons in a straight line. | The particles read as geometric shapes, not dust or ink, and briefly hide the key stamp text. | Smaller, randomised and semi-transparent dust particles. Keep the ink splash clear of "YEARS AGO" after the impact frame. Randomise the slot puff positions. | animator | Stills at f2462 and f2030: stamp text unobstructed and no regular hexagon rows. |
| m7 | every Theo close-up, e.g. 00:11.00 (f0330), 00:50.33 (f1508) | minor | The outer two hair spikes float detached from the hair band (`kit/frames/f0330.png`). | Reads as a broken model in close-up. Roblox-style accessory hair is a connected mesh. | Attach the outer spikes to the band (or move them inward) in `rig.py` `spiky`. | animator | Close-up still: all spikes touch the band. |
| m8 | 01:17.50-01:18.13 (f2325-f2343), s60 `look_up` | minor | `kit/frames/f2326.png`: Theo's shoulder is inside Mom's torso, and Mom's sleeve passes through Theo's chest. | A visible clipping artefact in a held reaction shot. | Separate the two by about 0.15 m, or use the `hug_arm` pose with collision-safe arm angles. | animator | f2326 has no interpenetration. |
| m9 | several inserts | minor | (a) 00:03.43-00:04.30 (f103-128): calendar half off-frame left, "10 DAYS" over the header, caption over the digits (`f0110.png`). (b) 00:13.07-00:13.73: lunchbox tiny on an empty floor. (c) 00:31.67-00:32.70: the cereal box has no label and reads as a red box. (d) 00:36.93-00:38.80: door close-up nearly static for 1.8 s, with no lock turning visible on "I locked". (e) 00:49.27-00:50.97: in the chase the book sits at Theo's hand and reads as carried (`f1508_crop.png`). (f) 00:21.87-00:23.70: Mom's pointing hand is a large yellow blob filling the bottom third (`f0680.png`). | Small comprehension losses on fast inserts. Each is about 1 s. | (a) Centre the calendar, keep the 10 circle above the caption band. (b, c) Frame tighter and add a label ("CEREAL", a sandwich spilling). (d) Show the lock turning. (e) Put clear distance between Theo and the book. (f) Keep the finger smaller or pointing into frame. | animator | Stills at the listed times. |
| m10 | 00:06.30, 01:09.24-01:10.47, 01:21.00 | minor | (a) "Day four, it learns your address" does nothing in this story, because the book lives in Theo's house. (b) "I have never been late since. That night, I promised Mom, never again" is in a backwards order. (c) The 26-year-old giant has the same "BIG VOLCANOES" cover and the same MAR 3-11 slip as Theo's book (f2441, f2459). | Small logic snags. (c) can make some viewers think Theo's returned book came back, rather than "this is Mom's". The narration ("26 years late") and Mom going pale do disambiguate. | (a) "Day four, it learns where you hide." (b) Swap to "That night, I promised Mom: never again. I haven't been late since." (or cut "since"). (c) Give the giant an older title or an aged slip with a year or Mom's name, if the same-title gag is not intended. | story-writer (lines); animator (props) | Script diff. Stills of the giant's cover and slip. |

Totals: **0 blockers, 4 majors, 10 minors.**

## Change of opinion after reading producer material
Read after `INITIAL_JUDGMENT.md`: `BRIEF.md`, `SCRIPT.md`, `STORYBOARD.md`, `PICTURE_NOTES.md`, `voice/VOICE.md`, `out/trackb-proto1/qa/report.md`, `out/trackb-proto1/platform_cap/platform.json`, `audio/cues.md`, `audio/trackb_audio.py` (header), `scene.py` (s58 lines), the producer stems `audio/stem_{voice,sfx,music}.wav`, `voice/words.json`, `review/stills_sheet_b.jpg`, and the PoC `CRITIQUE.md`. There is **no `review/TECH_REPORT.md`** for this production, so the technical items rest on `qa/report.md`, `platform.json` and my own checks.
- **M1 strengthened.** I first had it as a picture/line mismatch. The STORYBOARD, `scene.py` and the cue sheet (a "RULE TWO sign thock") show the note was built and expected, so this is a render or export defect. The producers' own stills show the same gap.
- **M2 kept despite the producer note** that the page grab "reads". My frames show no contact, with the page pointing away from the hand.
- **M3 kept as major, flagged as a producer decision.** BRIEF documents it as a cost deviation, and it improved a lot over the PoC. It is still the largest measured gap to the track.
- **M4 is new.** Blind, I saw a non-voice peak at 81.9 s but had not classified it. The cue sheet and stems show un-ducked stamps on "twenty-six" and the hook words, against the plan. Raised to major because the plan explicitly carried the PoC m2 fix and this is the final punch word.
- **m2 reframed.** Blind, I suspected SFX masking on "Rule". The stems show the voice alone carries the drawn-out, hot "Rule", so it is a delivery or generation question for a listening check, not masking.
- **m1 cause found.** words.json has "twenty-six", so the composition strips hyphens.
- **Pause count dropped.** My ASR-based "about 13 pauses over 0.25 s per minute" was an artefact of ASR word ends. VOICE.md (words.json) finds none over 0.25 s, and my spectrogram shows only about 0.35-0.4 s dramatic beats around "two," and "attic.". Not a finding.
- **The hatch finding (m5) stays minor.** The opening at 01:19.17 is clear, so comprehension is not lost.
- **Not counted as findings, because they are documented decisions:** 83.6 s duration, captions at 60%, no depth of field or bloom on the three.js route. The ad-safe platform warnings are known and queued (per the coordinator), so not re-reported.

## What I inspected
- **Domain and style inputs:**
  - `docs/critic/roblox-brief.md`, `docs/critic/roblox-profile.md`, `workflow/rubric.json`
  - `research/track-b/STYLE_GUIDE.md`, `research/track-b/VOICE_PROFILE.md`
  - breakdowns `research/track-b/breakdowns/324_TrLWnaY.md` and `geNLSuMu2lc.md`
- **Evidence kit:** `.venv\Scripts\python.exe -I tools/review_kit.py out/trackb-proto1/final.mp4 productions/trackb-proto1/review/kit`
  - All 17 sheets (`kit/sheet_000.jpg`-`sheet_016.jpg`) were viewed: 6 fps, all 502 sampled frames covering 0-83.63 s.
  - `kit/hook_strip.jpg`: every frame f0-f89.
  - `kit/loudness.png`/`.json` and `kit/cuts.json`.
  - The kit's transcript step crashed (PyAV `metadata_errors` keyword in the reverse-video venv). I re-transcribed with faster-whisper medium, decoding through ffmpeg to numpy, into `kit/transcript.json`.
- **Dense strips (every 3rd or 4th frame):**
  - `kit/strip_s60s62_7410-7766.jpg` (f2225-2330)
  - `kit/strip_s62s65_7766-8363.jpg` (f2330-2508)
  - `kit/strip_chase_4927-5300.jpg` (f1478-1590)
  - `kit/strip_hand_5830-6167.jpg` (f1749-1850)
- **Full-resolution frames** extracted to `kit/frames/` (49 files). Opened one by one: f0006, f0110, f0330, f0680, f0770_capband, f1508_crop, f1830, f2035_band, f2230, f2250, f2326, f2366, f2384, f2426, f2441, f2459, f2486. The rest (f0000-f2508 at the hook, s58-s65 and the inserts) I checked through the dense strips and sheets rather than individually.
- **Measurements (scratch scripts, not in the project):**
  - Per-frame differences on `nocap.mp4` (cuts, static runs).
  - Caption masks from final minus nocap (geometry, onset timing against ASR and against words.json).
  - blackdetect and ffprobe.
  - Sample peaks.
- **Audio (listening proxies):**
  - Demucs htdemucs two-stem separation of the final mix, giving voice minus non-voice per 400 ms window and per word (broadband and 300-3400 Hz).
  - faster-whisper medium on the mix and on the separated voice stem.
  - Spectrograms of 18.5-23, 73.5-83.6 and 0-11 s.
  - After the initial judgment, per-word levels on the producer stems.

## What I could not inspect
- **The audio itself.** I cannot hear. Timbre, emotion, the sound of Mom's "Rule", any 1.45x atempo artefacts on the narrator, how the SFX sound and the subjective masking are all inferred from ASR confidence, stem levels and spectrograms. Music and SFX provenance comes from the `trackb_audio.py` header ("every sound is synthesised with the project's audio/ dsp, instruments and sfx_gen"); I did not verify the synthesis code further.
- **True-peak and integrated loudness re-measurement.** Not mine, and not re-run. Sample peak only.
- **The 60 fps deliverable (`TrackB60`), Eevee renders and the GLB scene.** I did not open the scene to confirm why the RULE #2 note is missing (M1's root cause is a hypothesis for the animator).
- **Every frame at full frame rate across the whole video.** Sheets are at 6 fps. The changed section, the hook, the chase and the hand beat were checked at 7.5-10 fps or at single full frames.
- **Title, description and publish metadata.** None supplied, so description-level compliance was not checked. Nothing in frame needs a credit or disclosure: no Roblox logo, UI, experience names or third-party assets. The brief marks Roblox's Terms and Brand pages as UNVERIFIED, and no conclusion here depends on them.
- **Platform behaviour, retention or audience data.**
