VERDICT: REVISE

# CRITIQUE: poc-roblox ("Shoe Size"), export `out/poc-roblox/r30/final.mp4`

Reviewer: final critic, profile **roblox (Track B)**, 2026-12-04. I did not make this video. Initial judgment (written before reading any producer material): `review/INITIAL_JUDGMENT.md`.
Timestamps are mm:ss.ff with ff in hundredths of a second. Frame numbers (fNNN) are 0-based at 30 fps.

## Why REVISE
1. **Blocker B1:** f306 (00:10.20), the first frame of the hallway shot, renders the set without the character. This happens in the three.js route only; Eevee renders him. Profile item 16 makes glitch frames a blocker, and rubric `frame_integrity` fails.
2. **Seven majors.** The profile rule "three or more majors: revise" applies independently.
3. **Rubric acceptance not met:** editorial mean 2.7 (gate 3.6), three editorial items under 3, style fidelity 2 (gate 3), technical not all-pass.

This is a 12.5 s workflow proof of concept, and I judged it as one. Structure items that only exist at full length (narrator name and age, rule-of-three tour, countdown device, parent catchphrase flip, beat fractions, long-range plant/payoff) are **not counted**. Every finding below is length-independent unless marked. As a pipeline test the PoC shows something real: a coherent, safe, on-formula micro-story with synced captions and SFX, resumable rendering, and two distinct library voices. As a Track B short it is not ready.

## Rubric scores (`workflow/rubric.json` v1.0.0)
Scores are review aids, not predictions of views or retention.

### Technical (objective)
| Item | Result | Evidence |
|---|---|---|
| specs | PASS | ffprobe: h264 High, 1080x1920, 30/1, 375 frames, 12.500 s; AAC LC 48 kHz stereo, 12.500 s. Preset roblox3d: 30 fps, duration 10-170 s. |
| loudness | **FAIL as written** (ruling pending) | ebur128: I = -17.2 LUFS, LRA 3.9 LU, TP -6.0 dBFS. The rubric window is -16.5..-13.5 (0.7 LU outside), and the profile's ~-14 target is 3.2 LU away. It is inside the preset's -18.5..-16.0 and the track refs' -17.0..-17.8. See M7. |
| frame_integrity | **FAIL** | f306 shows an empty hallway (character absent; red-pixel area 0.00% vs 2.54% at f307). This is an unplanned pop at the cut. No black, white or frozen frames; no identical-frame runs ≥3 (framemd5). |
| audio_integrity | PASS with notes | No clipping (peak -6.0 dBFS). Digital zero (≤-120 dB per 10 ms) for 0.05-0.13 s at 04.55, 06.62 and 11.56, all at segment joins. There is no music bed, so the voice-vs-music test is N/A. Two boings overlap the key line (m2). |
| caption_sync | PASS | Against `voice/words.json` with the 0.065 s lead rule, the onsets I re-derived from frames match: grow f78, then f253, who f140, dog f279, hallway f325. Independent acoustic checks at clean onsets are all ≤2 frames: so 3.50/3.50, every 0.90/~0.94, who 4.67/~4.70, I 6.70/~6.74, then 8.43/~8.40. |
| safe_area | PASS (minor note) | Caption centre ~68% (about 1305 px). The planted prop (shoes) sits in the bottom-20% overlay zone in shots 2-3 (m6). |

### Editorial (1-5, anchored)
| Item | Score | Justification against the anchor |
|---|---|---|
| hook | 3 | "Clear premise by 2 s, mild curiosity": the rule is stated at 0.03-3.41 s, and the full rule only lands at 3.4 s. The picture does not help: frame 0 is an empty kitchen with the kid cut off at the left edge, there is no dutch swing, and the rule is not shown while spoken (M3). |
| promise_payoff | 3 | "Payoff answers the hook plainly": lie leads to shoe growth (twice), which leads to being stuck in the hallway (the shoes reach wall to wall from about 11.3 s, with a wall-bump thud at 11.63). There is no extra twist or callback. |
| story_logic | 3 | "Followable with minor gaps", at the low end. The second lie is ambiguous when heard (M5). Mom and the dog are never shown. A plate with two cookies contradicts "the last cookie". |
| pacing | **2** | 4 cuts in 12.5 s (19/min against 105-150). Shots are 3.50/3.20/2.20/1.30/2.30 s against a median of 0.23-0.52 s and a max of 2.62 s. Speech runs 3.1-3.2 words/s against 3.7-4.3. The track's measured pacing is not matched (M2, M6). |
| originality | 3 | "Original but generic": a Pinocchio-style lie-growth transposed to shoes. It does not copy any reference premise, line or character. |
| visual_storytelling | **2** | Below "picture illustrates the line". The rule (0-3.4 s), mom, the "last" cookie and the dog are not illustrated. The grown shoes read as a red cushion. Only the growth beats and the hallway wedge illustrate the narration (M3, M4, M5). |
| character_acting | 3 | "Readable poses, limited expression." The decal swaps and swing walk are readable and the rig is consistent. But the "worried" decal reads as angry (m4), the pointing arm hides the face on the lie (m3), and the arms vanish against the hallway walls (m5). |
| voice_delivery | **2** | Does not fit the profile's rate. 3.1-3.2 words/s, 7-8 ASR gaps over 0.25 s (4-5 acoustic pauses ≥0.25 s), speech fills 65-70% of runtime against ≥93%, mean ASR word probability 0.91 against ≥0.95. Plus: a distinct library mom voice ("Lena", `[suspicious]`) differentiates the quote. I could not judge emotion (no hearing). |
| sound_design | 3 | "Supports the picture." Footsteps, two boings, waddle thumps and a wall thud all sit within ≤70 ms of the action. There is no bed (the refs keep one 12-13 dB under the voice for 93-100% of the time), and the boings sit on the key line (m1, m2). |
| caption_readability | 3 | "Readable, style differs": placement, size, case, one word per card and timing match the guide. The white fill sits at 1.12-1.27:1 against the cream floor and yellow shirt for the first 6.67 s (M1). |

Editorial mean **2.7**. Below 3: pacing, visual_storytelling, voice_delivery.

### Style fidelity (vs `research/track-b/STYLE_GUIDE.md`): **2**
- **Hits:** "In my world, [rule]" hook. First word at 0.03 s and a caption in frame 0. One-word lower-case white bold captions with a soft shadow at ~68%. Blocky avatar with decal face and accessory hair. No Roblox UI, nameplates or chat. Hard cuts only. No CTA, end card or music sting. Story-dependent palette.
- **Misses:** no dutch-tilt swing in the first 0.1 s (refs 8/8). Cut rate about 6x below the track. Two shots over the "Don't hold a shot longer than about 3 s" rule. Rate, pauses and speech share below the voice profile. No continuous bed. Flat untextured primitives with no bloom, depth of field or particles. More SFX than the refs, which mostly speak their sound words (deviation, not a defect).
- The surface markers are present, but the editing rhythm and visual richness that define the track are not. That is "clearly below the reference style" rather than "recognizably in style with several deviations".
- I treated the 3.5 s shot as major rather than a "never" blocker because the rule is self-qualified ("about 3 s") and the overrun is 0.5 s.

### Domain (roblox)
| Item | Score | Note |
|---|---|---|
| Terminology and mechanics accurate/current | N/A | The video makes no Roblox terms or claims, so there is nothing to verify and nothing wrong. Excluded from scoring. |
| Character behaviour reads Roblox-native | 3 | R6-like blocks, classic swing walk, decal face swaps and a block-hair accessory, consistent across all five shots. The T-pose rest matches the refs' "arms out" stance. The custom inflating shoes are fine for the genre. |
| Scene authenticity | 2 | Flat untextured primitives. A flat grey ceiling plane fills the top ~30% of shot 1, so the frame reads unfinished. The kitchen is sparse (fridge, counter, window), with no plastic or wood materials and no bloom or depth of field. The track's sets are rich and per-beat colour-scripted. No UI, which is consistent with the track. |
| Camera work typical of the track | 2 | Locked wide for 3.5 s with the subject entering from the edge, then slow pushes. One snap zoom (f249-253). No dutch swing. Not disorienting, but far from the track's snap-zoom and push language. |
| Humor and audience fit | 3 | A safe, kid-appropriate moral (lying has consequences). The joke is clear but under-visualised. No unsafe content, real persons, personal data or Robux bait. |

## Findings
Roles: story-writer, animator, audio-director, producer.

| id | time | sev | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| B1 | 00:10.20 (f306) | **blocker** | `review/kit/sheet_010.jpg` (00:10.20 tile). Full frame: scratch f306.png. Red-pixel area 0.00% at f306 vs 2.54% at f307; frame diff 66.5. Route-compare clip `out/poc-roblox/cmp/clip_280_374/side_by_side.mp4` index 26: **Eevee (left) has the kid, three.js (right) does not.** PSNR dips to 26.0 at f306 vs 32.0 at f307, but `timing_ok: true`. | The hallway shot opens on an empty set and the kid pops in one frame later. That reads as a flicker or late pop-in on the punchline shot. Because it is three.js-specific, any cut that moves a character will probably repeat it. | Make the character's shot-5 transform/visibility evaluate on the cut frame in the three.js composition (likely a one-frame lag sampling a stepped/constant key at a cut; check the GLB clip sample time vs `frame/fps`, and key the teleport one frame earlier). Re-render. Extend `short_qa.py` with a subject-presence check on the first and last frame of every shot (cut frames are currently excluded from pop detection). Make `route_compare.py` compare masked subject regions, not whole-frame PSNR/motion only. | animator (render fix); producer (QA gate) | Extract f305-f308 and confirm the character is present at f306. Re-run route_compare and confirm f306 PSNR is in line with neighbours. The new QA check passes on all 5 shot starts. |
| M1 | 00:00.00-00:06.67 | major | f000/f087 (white on cream floor (254,240,215) = **1.13:1**), f105/f145 (white on yellow shirt = **1.12-1.27:1**). 22 of 36 captions, the whole hook included. Kit sheets 000-006. | On a phone in daylight the hook captions ("in my world every time you lie...") are faint. Only the thin soft shadow carries them. Sound-off viewers may miss the premise. | Keep the guide style but strengthen the dark outline/shadow to the refs' "soft dark outline" (about 3-5 px, opacity ≥0.8). And/or frame so the caption band falls on mid/dark tones (trousers, counter, floor shadow), or darken/tint the floor. | animator | Contrast at the glyph edge ≥3:1 on the sampled frames. Read the hook captions on a 360 px-wide downscale. |
| M2 | whole (cuts 03.50, 06.70, 08.90, 10.20) | major | `review/kit/cuts.json` = [3.5, 6.7, 8.9, 10.2]. Shot lengths 3.50/3.20/2.20/1.30/2.30 s. Guide: 105-150 cuts/min, median shot 0.23-0.52 s, max 2.62 s, 6-17 cuts in the first 5 s, "don't hold longer than about 3 s". | It feels slow and static next to the track. The first 3.5 s is one locked wide, the riskiest place to lose a Shorts viewer. | Re-plan for about 20-28 shots in 12.5 s, cut on word starts (target 80-88% within 0.12 s). Add inserts: shoe close-up on "shoes grow", the cookie plate on "last cookie", mom (or her hand or shadow) on "Mom asked", the dog on "dog", a door too narrow on "hallway". Add snap zooms on the lie words. | animator (shot plan); story-writer (insert list) | cuts.json count ≥20. Max shot ≤2.6 s. Share of cuts within 0.12 s of a words.json start ≥80%. |
| M3 | 00:00.00-00:03.41 | major | `review/kit/hook_strip.jpg`, f000: empty kitchen, kid cut off at the left edge, top ~30% a flat grey plane, bottom ~40% empty floor. No dutch swing (refs: tilt-to-level in 4-7 frames). The rule (02.03-03.41) plays over a static wide with no shoe change. | Frame 0 poses no visual question, and the premise is only heard. | Open on a tilted close-up of the kid (or his shoes) that levels inside 0.1 s. On "your shoes grow a size" show a quick one-size shoe pop with a small sound (this also plants the payoff). Fill the 9:16 frame and lose the empty ceiling and floor. | animator | Hook strip: subject readable at f0, tilt-to-level by f3, shoe change visible by about 03.40. |
| M4 | 00:08.30-00:12.50 | major | f267, f305, f357, f374: the grown shoes are a featureless red pill. In the hallway the kid looks as if he is kneeling in a red cushion (legs sunk). The caption sits on the shoes 08.43-10.17 (f253-f305). | The core gag object does not read as *shoes*. Viewers see "a red cushion", which weakens both the rule and the punchline. | Keep a shoe silhouette when scaled (toe cap, white sole stripe, laces or velcro, a visible gap between the shoes). Frame the growth so the shoes sit above or below the caption band. In the hallway, show the toe caps squashing against both walls on the thud (11.63). | animator | Stills at 08.90, 10.17 and 12.40. Cold-viewer test ("what is the red thing?"). No caption glyph overlapping the shoe region on growth frames. |
| M5 | 00:03.88-00:10.09 | major | Script (`narration.txt`): `I said, "Not me." Then, "It was the dog."`. The quotes are inaudible. ASR hears it as narration: small "**but** it was the dog" (p 0.48), medium "**Then** it was the dog" (p 0.81). Mom and the dog are never on screen. A plate with **two cookies** stays visible 03.50-06.67 (f105, f145) and a cookie lies on the floor 00.00-03.47 while the question is about "the last cookie". | The punch needs the audience to know he lied twice. As heard, "then it was the dog" can mean the dog really did it, so why did the shoes grow? The visual contradiction is small but makes the cookie prop work against the line. | Rewrite the line so it is unambiguous aloud, e.g. "I said, 'Not me.' Then I said, 'It was the dog.'" or "...Then I blamed the dog." Show mom (an insert, or off-screen with her shadow). Show the empty plate or crumbs. Show the dog (an innocent look) on "dog". Give the kid a nervous face during mom's line, not the stern one. | story-writer (line); animator (inserts, props) | Fresh ASR transcribes the second lie with quoting words. Stills show an empty plate, mom and the dog. |
| M6 | whole | major | Two transcripts (`review/kit/transcript.json` small; scratch medium): 36 words over 11.2-11.3 s = **3.1-3.2 words/s** (profile 3.7-4.3). 7-8 gaps over 0.25 s (profile ≤5/min, i.e. ≤1 in 12.5 s); acoustic pauses of about 0.34 s after "cookie?" and 0.35 s after "me.". Word-time share 65-70% (profile ≥93%). Mean ASR p 0.91 (profile ≥0.95). "Who" p 0.06-0.22. | The delivery is more relaxed than the track's rapid, nearly gapless read. It adds to the slow feel in M2. | Tighten the joins to 0.15-0.22 s (`voice/tighten.py`). Regenerate or speed the narrator to about 1.1-1.15x if the cached takes cannot reach 3.7 words/s. Re-check with `tools/voice_metrics.py` and ASR (≥0.95, no word under 0.6). No new generation was made in this review. | audio-director | voice_metrics: rate 3.7-4.3, pauses within tolerance, speech ≥90% of runtime. ASR mean ≥0.95. |
| M7 | whole | major (gate) | ebur128 I -17.2 LUFS / TP -6.0 / LRA 3.9. Rubric `loudness` -16.5..-13.5. Profile "about -14 LUFS, >3 LU off = major". Preset -18.5..-16.0. Track refs -17.0..-17.8. | YouTube does not raise quiet uploads, so this plays about 3 dB under most Shorts. That is the same as the reference channel, so the practical impact is small. | Producer to rule which standard governs Track B and amend the rubric or the profile. If the rubric stands, raise about +3 dB with true-peak limiting to ≤-1 dBTP (6 dB of headroom exists). If the track standard is ruled in, this finding closes with no audio change. | producer (ruling); audio-director | Written ruling in workflow/. ebur128 re-measure inside the ruled window. |
| m1 | 00:04.55, 00:06.62, 00:11.56 | minor (major at full length) | Scratch env.png. Digital zero for 50-130 ms at the n1→m1 and m1→n2 joins and before the thud. No bed anywhere. | Holes of absolute silence between lines can sound spliced on headphones. The track keeps a bed under the voice throughout. | Add a low bed or room tone under the whole piece, about 12-13 dB under the voice. Crossfade the segment joins. | audio-director | Envelope minimum between words above about -60 dBFS. Bed level 12-13 dB under the voice. |
| m2 | 00:08.33-00:10.20 | minor | Bass-heavy, low-voicing energy under "Then, it was the dog" (voicing 0.2-0.5 vs 0.6-0.9 in clean speech). Cues: boing 1 at 8.33, boing 2 at 9.80. ASR disagrees on "but/Then" exactly here. | It partly masks the very line whose meaning is already fragile (M5). | Duck the boings 6+ dB under the words, or move their bodies into the gaps (8.05-8.40, 9.70-10.15) and keep only short tails under speech. | audio-director | Per-event SFX-vs-voice level ≤-6 dB during words. ASR p ≥0.9 on "then/it". |
| m3 | 00:09.03-00:10.03 | minor | f275: the pointing arm is aimed straight at the lens and covers the face. The blamed dog is not in shot. | The smirk on the lie is lost, and the point has no target. | Point screen-right toward a visible or off-screen dog and keep the face clear. | animator | Still at 09.20 with the face fully visible. |
| m4 | 00:04.73-00:06.67, 00:08.43, 00:10.03-12.50 | minor | f145, f253, f357: the "worried" decal (per POC_REPORT) has inward-down brows and an "o" mouth, which reads as **angry/suspicious**. | The kid seems cross rather than guilty. During mom's line he looks as if he is the one asking. | Use a worried decal (brows raised in the middle, sweat drop) for guilt beats. | animator | Stills: a cold viewer labels the expression "worried/guilty". |
| m5 | 00:10.23-00:12.50 | minor | f357, `scratch f352crop.png`: the yellow shirt goes olive and the cream arms nearly vanish against the cream walls. | The final pose and punch silhouette are murky. | Add a key or rim light on the character, or shift the wall colour away from skin tone. | animator | Luma/chroma separation between arms and wall. Still check. |
| m6 | 00:03.50-00:08.30 | minor | f105, f201: the shoes sit at about 81-100% of frame height (bottom-20% overlay zone) before they grow. | The prop that the whole story depends on is under the title/description overlay until 08.3 s. | Frame shots 2-3 so the feet sit above 80% height. | animator | Shoe bbox bottom <1536 px on shots 2-3. |
| m7 | container | minor | ffprobe: yuvj420p, color_range=pc, bt470bg, primaries/transfer untagged. | Possible level or colour shift after platform transcode. | Encode yuv420p (limited) with BT.709 tags. | producer | ffprobe tags. |
| m8 | docs | minor | `audio/cues.md` says TP -3.0 dBFS; measured -6.0. | It can mislead the next mix decision. | Regenerate cues.md from the final mix. | audio-director | cues.md matches ebur128. |

Totals: **1 blocker, 7 major, 8 minor.**

## Change of opinion after reading producer material
I read `review/TECH_REPORT.md`, `POC_REPORT.md`, `out/poc-roblox/r30/qa/report.md`, `narration.txt`, `production.json`, `shots_30.json`, `voice/segments.json`, `voice/ledger.json`, `voice/words.json`, `audio/cues.md`, `presets/roblox3d.json` and the route-compare clip. There is no `BRIEF.md` for this production.
- **B1 strengthened, not weakened.** The validator marked frame_integrity PASS because QA excludes cut frames from pop detection. The POC report says frame 306 is "the only motion spike (the cut) ... in both" routes. I checked the comparison clip: at f306 **Eevee has the character and three.js does not**. So the defect is three.js-specific, and it sits in the route the PoC recommends as the default. I disagree with the TECH_REPORT on this item.
- **"Who is speaking" softened.** Mom has her own library voice ("Lena"), so the audio differentiates the quote and the low ASR score on "Who" is explained by the voice switch. The visual part stays (mom never shown, kid's angry-reading face), folded into M5 and m4.
- **M5 confirmed.** The script shows the second lie only exists as quotation marks on paper.
- **Caption sync dropped as a concern.** I had a possible "grow" lag (m4 in the initial judgment). words.json gives grow = 2.643 s, and the caption at f78 (2.60 s) obeys the 0.065 s lead rule. My acoustic onset (about 2.52 s) differs by about 3 frames, which is within the combined uncertainty of my proxy and the aligner. Removed.
- **M4 corrected.** In my initial judgment I wrote that the shoes never touch the hallway walls. That is wrong for 11.3-12.5 s: the shoes span about the floor width at their depth, and the cues confirm an intended wall-bump thud at 11.63. The finding now covers shoe readability and caption overlap only.
- **The snap zoom (f249-253) is planned.** Agreed; my motion data shows the lift and zoom at 8.33-8.47 s in sync with boing 1.
- **D2 (SFX may crowd the voice) is confirmed by measurement** for the boings over the key line (m2). The thud at 11.63 comes after the last word and masks nothing.
- **Loudness unchanged.** The validator also raised the rubric-vs-track conflict. I keep it as a gate-level major pending a ruling.

## What would matter more at full length (132-168 s)
- **More important at full length:** M2 and M6 compound over 150 s; m1 (no bed) becomes major; the flat set look (scene authenticity 2) is far more exposed.
- **Will become required** (not counted here): narrator name/age by about 15 s, a 3-6 item world-rule tour, a countdown or numeric device mirrored on screen, 2-4 planted props returned late, per-beat colour scripting, a parent catchphrase flip, and a one-line closing sting.
- **Fixed at the pipeline level, so it carries over:** B1, since a renderer bug that drops a character for one frame at cuts would repeat at every cut that moves a character.

## What I inspected
- **Domain and style inputs:** `docs/critic/roblox-brief.md`, `docs/critic/roblox-profile.md`, `research/track-b/STYLE_GUIDE.md`, `research/track-b/VOICE_PROFILE.md`, `research/track-b/breakdowns/ae_MKfVpmz0.md`, `research/track-b/breakdowns/geNLSuMu2lc.md`, `workflow/rubric.json`.
- **Evidence kit** (`.venv\Scripts\python.exe -I tools/review_kit.py out/poc-roblox/r30/final.mp4 productions/poc-roblox/review/kit --fps-sheet 30`):
  - `review/kit/sheet_000.jpg` … `sheet_012.jpg` cover **every frame f0-f374**; all 13 viewed.
  - `hook_strip.jpg` (f0-f89), `loudness.png`/`.json`, `cuts.json`, `stills/`.
  - The kit's transcript step crashed (PyAV `metadata_errors` incompatibility in the reverse-video venv). I re-ran faster-whisper small (written to `review/kit/transcript.json`) and medium (scratch), decoding audio via ffmpeg to numpy.
- **Full-resolution frames:** f000, f045, f087, f104, f105, f145, f200, f201, f228, f240, f251, f252, f253, f255, f262, f266, f267, f270, f275, f300, f305, f306, f307, f345, f352 (crop), f357, f374.
- **Measurements:**
  - Per-frame red-shoe area and frame difference for f0-f374.
  - framemd5 identical-run scan.
  - WCAG contrast at 7 caption positions.
- **Audio (listening proxies):**
  - ebur128 (I/LRA/TP) and astats.
  - A 10 ms envelope with <200 Hz and 300-3400 Hz bands against word spans and cuts.
  - Per-20 ms voicing/F0/centroid at 0.86-1.20, 2.36-2.70, 3.46-3.62, 8.24-9.12, 9.74-10.60 and 11.56-11.90 s.
  - Gap levels.
- **Route comparison:** `out/poc-roblox/cmp/clip_280_374/side_by_side.mp4` clip frames 25-27 (export f305-f307) and `report.json`.
- **After the initial judgment:** the producer files listed above.
- Scratch analysis files are in my session scratchpad, not in the project.

## What I could not inspect
- **The audio itself.** I cannot hear. Timbre, emotional fit, the `[excited]`/`[suspicious]` delivery, pronunciation quality, the actual sound of the boings and thud (including whether anything sounds like recognisable copyrighted audio), and subjective masking are all inferred from loudness, voicing, ASR confidence and timing. SFX provenance is taken from `audio/cues.md` (ElevenLabs-generated or local synth) and was not independently verified.
- **Exact SFX-vs-voice level per event.** Measured on the mix only; I did not open `audio/stems/`.
- **The 60 fps deliverable** (`out/poc-roblox/r60/`, which predates the hallway relight) and the full Eevee render. Only three frames of the comparison clip.
- **Title, description or publish metadata.** None was supplied, so description-level compliance (sponsorship, credits) was not checked. Nothing in-frame needs a credit or disclosure.
- **Platform behaviour:** how YouTube transcodes yuvj420p/BT.601-tagged input, and any retention or audience data.
- **Brand and Terms pages.** The brief marks the Roblox Terms and Brand pages as UNVERIFIED. The video shows no Roblox logo, UI or third-party experience assets, so no conclusion depends on them.
