VERDICT: PASS

# Critique: tracka-molasses, "They Painted the Tank Brown to Hide a Leak" (Track A, stickman profile)

Reviewer: independent final critic, 2026-12-07. Export: `out/tracka-molasses/final.mp4` (1080x1920, 30 fps, 1904 frames, 63.47 s, h264 + AAC 48 kHz stereo, BT.709). User direction for this batch: FINISH, do not polish. Blockers are required fixes. Majors and minors are listed only.

**Summary.** The narration is accurate, respectful and well built. The audio is clean and the captions are readable and in sync. Three picture problems block publication:
1. For the first 15 s the tank is mauve-purple while the voice says it was painted brown. This is the title premise.
2. A calendar shows the wrong year (1919) during the construction beat. The tank was built in 1915.
3. A flat character card turns edge-on and reads as a sliced figure during the climax.

All three are shot-local fixes that the animator can make without a new voice or mix.

## Blockers (each is a required fix)

| id | timestamp | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| B1 | 00:00.00-00:15.70, and 00:20.20-00:20.80 | blocker | Pixel samples of the tank wall: hue 324-340 deg, sat about 0.45 (#673955 at 0.00 s, #79435b at 3.50, #7a425b at 6.00, #7a4356 at 15.00), violet hue 275 at 20.60. From 15.83 s and in the callback the wall is brown, hue 11-23 deg (#903702 at 16.50, #5c3529 at 34.50, #6c382a at 61.50). Files: `kit/extra/f_0.00.png`, `f_3.50.png`, `f_6.00.png`, `f_20.60.png`, `f_61.50.png`; `kit/sheet_000-002.jpg`. The only brown in the hook is a small flat inset card (00:01.30-00:02.93) floating on a purple wall. PICTURE_NOTES confirms it is unintended: "wall (37) and tank texture read purple-pink under the cool grade". | The first line, and the title, says the tank was painted brown. The viewer sees a purple tank with one brown patch, so the premise is contradicted on screen (a visual that contradicts the narration). The tank also changes colour at 15.83 s with no event. The planned end callback ("the same brown wall as frame 0") fails because frame 0 is purple. | Make the tank read brown in every shot before 15.83 s and in the dock shot (20.20-20.80). Either neutralise or warm the cool grade on those shots, or darken and warm the tank material under that light, until the wall measures about hue 10-30 deg like 16.5 s and 61.5 s. Keep the light grade on the characters if wanted. Re-render only those shots (`--var rerender=...`). | animator | Re-sample tank hue at 0.00, 3.50, 6.00, 15.00 and 20.60 s (target 10-30 deg). Put frame 0 and frame 1900 side by side: same wall colour. Hook strip 0-3 s shows a brown tank. |
| B2 | 00:07.03-00:08.00 | blocker | The calendar prop in the "built in a rush" shot reads "1919". The text then shrinks to nothing without a page change (`kit/extra/calendar_7s.jpg`, `st_hammer.jpg`, f211-f239). The tank was built in 1915 (my own knowledge of the event, consistent with the script's sources 1 and 2: "50-foot tank built 1915"). | It places the rushed construction in the disaster year. That is a factual error on screen, and a history-literate viewer will catch it. | Show "1915" on that calendar (preferred: it also sets up the later flip to 1919 at 14.7 s), or show a blank page. Remove the shrinking-text animation, or turn it into a real page flip. | animator (story-writer to confirm the year) | Crop the calendar at 7.07, 7.45 and 7.85 s: reads "1915" or blank. No "1919" visible before 14.0 s. |
| B3 | 00:24.70-00:26.60 | blocker | The orange bystander in the "wall of molasses" shot is a flat card that turns toward edge-on. 24.70-24.90 it is half-sliced. 25.00-25.90 only a black stick and a brown triangle remain. 26.00-26.40 it is half-sliced again, and full face at 26.50 (`kit/extra/st_runner.jpg` every 3rd frame, `g_runner.jpg` at 24.70, 25.20, 25.60, 26.20). | During the climax a character visibly breaks into a paper-thin sliver for about 1 s, readable even at phone size. It looks like a render glitch exactly where attention is highest. | Keep this card facing the lens: lock its yaw, or billboard it. If a turn-to-run is wanted, swap to a profile or back pose instead of rotating the plane past about 45 deg. Alternatively remove the card from the shot. Check the other cards that rotate in this shot. | animator | Every-frame strip 24.4-26.8 s: the card's visible width never drops below about 60% of its frontal width, and no stick-only frames. |

## Majors (listed; not required under FINISH)

| id | timestamp | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| M1 | 00:00.00-00:02.93 | major | Frame 0 (`kit/extra/f_0.00.png`): the painter stands with an empty raised hand while the brush sits in the bucket at his foot, and no paint is applied. The leak drip is about 10 px wide (x130, y1365). The 1.30-2.93 inset "brush" is an orange bar with a white triangle tip on a floating brown card, which reads as an arrow or progress bar (`g_hook.jpg`). BRIEF promised "a painter brushing over a seam while one drip still runs". | The odd act of the hook is told, not shown. Muted viewers (common on Shorts) get two men standing by a wall. | Put the brush in the painter's raised hand, touching the wall, with a visible brown stroke on the tank. Enlarge the drip to at least 30-40 px. | animator | Hook strip 0-3 s: brush in hand on the wall by frame 10, brown paint visible, drip readable at 200 px thumbnail width. |
| M2 | 00:22.90-00:30.45 | major | The "wall of molasses ... thirty-five miles an hour ... faster than anyone could run" beat shows a static dark-brown slab behind calm or startled onlookers. The slab does not advance and reads as a fence or building wall (`sheet_004-005.jpg`, `g_burst.jpg` at 23.50). "Faster than anyone could run" (28.83-30.45) shows one standing figure. Molasses movement first reads at 31.55-34.0 s. | The climax, the 35 mph wave, does not read as moving liquid in the picture. Combined with B3, the snap beat is the weakest stretch. | If any time remains after the blockers: move the slab front toward the figures across the shot, or add a fast camera pull-back ahead of it. At minimum, have the onlookers turn and run (pose swap) before the cut at 30.50. | animator | Every-3rd-frame strip 22.9-30.5 s: the slab front visibly advances, or figures flee. |
| M3 | 00:18.90-00:20.85 | major | "A fresh shipment had recently arrived": an empty dock with a blue box (the hull, seen too close), a blue arc and a violet tank edge. There is no readable ship or cargo (`g_ship.jpg`). PICTURE_NOTES calls it a known weak spot ("ship only as a dark box"). | The beat does not read without the audio or caption. | Pull the camera back so the hull, deck and a hose to the tank are in frame, or add a simple funnel and bow shape. | animator | Still at 19.5 s viewed at 200 px wide: a ship is identifiable. |
| M4 | 00:54.97 (impact) vs 00:55.27-00:55.30 (contact) | major | The SFX stem has a strong hit at 54.96-55.12 s (about -25 dB, `audio/stem_sfx.wav` envelope). cues.md labels it "auditor gavel 54.97". In the picture the gavel shot (53.83-54.93) never strikes, the hit lands on the cut to the stamp shot, and the LIABLE stamp touches the card at 55.27-55.30 (f1658-f1659) in silence (`kit/extra/st_stamp.jpg`). The coin tick at 55.45 vs coins at 55.50 is fine. | The one visible impact in the ruling beat is silent, and the bang plays over no visible action, about 0.31 s off (the profile's major threshold is 100 ms). | Move the hit to 55.27 s and call it a stamp thud, or make the gavel strike on screen at 54.90-54.95. | audio-director | Onset of the SFX hit within ±2 frames (67 ms) of the stamp contact frame f1658, or the gavel strike frame. |

Three or more majors also means revise under the profile's verdict rules. Under the user's FINISH direction only B1-B3 must be fixed.

## Minors (listed only)

| id | timestamp | severity | evidence | impact | correction | role | verification |
|---|---|---|---|---|---|---|---|
| m1 | 00:44.20 | minor | "Navy cadets from a nearby ship". The responders were cadets of the Massachusetts Nautical School on the training ship USS Nantucket, a Navy-owned vessel on loan to the state (my own knowledge, not re-fetched). | Slightly loose; not a contradiction. | On any future re-voice: "cadets from a nearby training ship". No change required now. | story-writer | Script diff. |
| m2 | 00:21.00 | minor | First rivet-pop SFX (cue 21.00) about 100 ms before the first visible spark (21.10, f633). The pops at 21.12, 21.40 and 21.52 match the sparks. | Barely noticeable. | Shift that pop to 21.10. | audio-director | Onset vs f633. |
| m3 | 00:30.50 | minor | "Timber crunch" (cue 30.50) plays on the cut to an undisturbed street. The building does not move until the slab enters at about 31.55, which gets its own crunch at 31.70 (`kit/extra/st_house.jpg`). | Reads as off-screen damage at best. | Drop or move the first crunch to 31.55, or make the house slide visible. | audio-director / animator | Strip 30.4-31.9 vs onsets. |
| m4 | 00:43.00-00:47.90 | minor | Seven "rescue slosh" SFX while the rescuers stand still (`g_cold.jpg`). | Sound implies motion the picture lacks. | Small bob or step on each slosh, or thin the sloshes. | animator | Strip at each slosh. |
| m5 | 00:07.03-00:08.00 | minor | Hammers swing through air, pass across the workers' own faces (7.40-7.53) and jump between positions frame to frame, hitting nothing (`st_hammer.jpg`). | Reads as busy flailing. | One clean swing that strikes a rivet on the wall. | animator | Strip 7.0-8.0. |
| m6 | 00:08.00-00:12.00, 00:48.50-00:56.00 | minor | Music only about 9-11 dB under the voice in speech (median; the voice-track profile target is 15-20 dB), dipping below the voice on soft syllables. 15-25 dB elsewhere. Stem RMS, unweighted. | Possible masking of "court-appointed auditor ruled". I cannot hear it. | -4 dB on the music in those spans. | audio-director | `tools/word_clearance.py`; stem ratio of 15 dB or more in speech. |
| m7 | whole video | minor | Captions centred at about 61% of frame height (guide 70.5%; BRIEF says 61% is a project instruction, so this is deliberate). They lead the words.json onsets by a steady 47 ms (p10-p90 -62 to -34 ms; 0 of 209 over 200 ms), against the guide's about 130 ms lead. | Style deviation only; sync is good. | None needed. | producer | n/a |
| m8 | 01.30, 08.0, 10.0, 41.0, 36.3, 53.8, 55.0, 56.3 | minor | Many flat 2D "icon cards" (paint card, water-test card, seam card, boot card, candle card, gavel card, stamp, jar) instead of props in the lit set. | Drifts toward explainer graphics (guide: "diegetic text only on props"). | None now. | animator | n/a |
| m9 | 00:38.20-00:39.30, 00:45.80-00:48.20 | minor | Untextured white debris planks read as flat white polygons (`g_slab.jpg`). | Slight "unfinished" look. | Give them a wood tint. | animator | Still at 38.9. |
| m10 | 00:37.67-00:39.30 | minor | Right after "Twenty-one people died", the bandaged neighbours wear comic grimaces (">"-eyes, gritted teeth) (`g_respect.jpg`). | Not disrespectful, but slightly jokey next to the death line. The candles before it are handled with care. | Calmer pained or neutral faces. | animator | Still at 38.2. |
| m11 | 00:33.70-00:33.90 | minor | The slab passes through the railway columns, which get sliced, instead of bending them (`st_rail.jpg`). | Minor clipping. | None now. | animator | Strip 33.0-34.0. |
| m12 | 00:30.50-00:32.60 | minor | "Swept buildings off their foundations": the buildings in frame do not visibly move. | The line is only partly illustrated. | (Covered by m3.) | animator | n/a |
| m13 | 00:27.30, 00:52.17 | minor | "thirty-five" and "court-appointed" captions auto-shrink to about 60% size. | Still legible. | None. | producer | n/a |
| m14 | 00:00.00-00:01.30 | minor | Locked-off camera, then two hard cuts (1.30, 2.93) inside the first 3 s. | The guide prefers one moving camera in the hook; the held-out references also hold. | None now. | animator | n/a |
| m15 | whole video | minor | Voice-stem energy shows 12 pauses of 0.25 s or more (about 11.5/min; profile 0-8/min). Longest 0.44 s (04.29 s), none over 0.5 s. Rate 3.31 words/s, at the profile floor. | Slightly pausier than the reference; fits the sober subject. | None. | audio-director | n/a |
| m16 | 01:00.30-01:03.47 | minor | The planted drip on the callback wall is about 10 px. | The plant and payoff are almost invisible. | Enlarge with M1. | animator | Still at 61.0. |

## Respect check (21 deaths)
Nothing disrespectful found:
- The death line is plain. The picture is 21 candles on a sill (counted by pixel runs at 37.00 s: 21 candle bodies). Music sits at about -40 dB and SFX at about -50 dB under the line, apart from one soft "candle bell" (cue 36.47, -23 LU vs voice).
- Nobody is shown hit, buried or dead.
- The only comedy after the cost line is the slow-jar-and-snail gag and the closing sniff, both aimed at the molasses, not at victims.
- One mild tonal wobble: m10.

## SFX vs on-screen events (checked against cues.md, the stem envelope and every-frame strips)
- In sync:
  - Burst thud 22.13 vs the crack frame 22.10 (f663).
  - Rivet pops 21.12, 21.40 and 21.52 vs the sparks.
  - Girder clang 33.45 and bends 32.60/33.95 vs the sagging girder.
  - Panel clangs 34.85/35.40 and splat 35.95 vs the flying panels and the dark splat at 35.83.
  - Coin tick 55.45 vs coins at 55.50.
  - Seam drips 9.90 and 10.95 and pail clinks 12.30/12.72 sit in their shots.
- Off:
  - M4: gavel/stamp, about 0.31 s.
  - m2: first rivet pop, about 100 ms early.
  - m3: orphan timber crunch.
  - m4: sloshes without motion.
- Trolley bell (6.95) and horse clops (7.60/7.85) are street ambience over the hammer shot, not hammer hits. Acceptable.

## Fact check (my own, from general knowledge of the 1919 Boston Molasses Flood; no web pages were re-fetched this session, so this is UNVERIFIED against live pages)
- Every narrated claim checks out: painted brown to hide leaks; 50-ft tank; rushed and not properly tested; visible oozing and neighbours collecting it; mid-January 1919 warm spell; recent shipment; around midday; more than 2 million gallons (2.3 M capacity); about 35 mph "estimated"; buildings and elevated railway hit; flying steel; 21 dead and about 150 hurt; the cold thickening the molasses and hampering rescue; anarchist claim; 1925 auditor ruling; damages paid; decades of smell lore ("residents said").
- Only m1 is loose wording.
- On-screen numbers: "1919" at 14.7 s and 51.0 s is correct. "1925" is correct. The "35" dial is correct. 21 candles is correct. "LIABLE" is the right civil-law word.
- The construction calendar ("1919") is wrong: B2.

## Rubric scores (`workflow/rubric.json`, 1-5; review aids, not predictions of views or retention)

Technical (objective):
- specs PASS (1080x1920, 30 fps, 63.47 s, h264/AAC).
- loudness PASS (-14.1 LUFS integrated, true peak -2.5 dBFS, LRA 3.5 LU; ffmpeg ebur128 on the export).
- frame_integrity: no black, white or frozen frames seen in the sheets and strips (QA agrees), but B3 is a geometry break.
- audio_integrity PASS (no clipping: astats peak -2.50 dB, flat factor 0; no dropouts; the music crossfade at 48.0-48.5 is intentional).
- caption_sync PASS (-47 ms vs words.json, under 2 frames).
- safe_area PASS (caption band at 58-64% of height; key action central).

| item | score | anchored justification |
|---|---|---|
| hook | 3 | The line creates a specific question by 2 s ("painted ... brown, so nobody would notice it was leaking"). The first frame does not show the act (M1) and contradicts the colour (B1). |
| promise_payoff | 4 | The cover-up leads to the burst, then the liability ruling, then the "slow vs fast" callback and decades of smell. It answers the hook and adds a callback, but the visual callback fails because the frame-0 wall is purple. |
| story_logic | 3 | The narration chains causes cleanly. The picture adds two contradictions (B1, B2) and a broken figure (B3), so it is followable with gaps. |
| pacing | 3 | About 37 setups in 63 s, cuts on word starts, no dead spans over 3 s. 3.31 words/s and slightly pausier than the profile (m15). |
| originality | 4 | A topic not in the Track A inventory, with a fresh angle (the paint-over as the hook). |
| visual_storytelling | 2 | Many lines are illustrated well (thermometer, clock, dial, candles, bomb, calendar to 1925, stamp, jar). But the premise visual contradicts the line, and the shipment and the 35 mph wave do not read without audio (B1, M2, M3). Below the anchor 3 "picture illustrates the line" on the key beats. |
| character_acting | 3 | Readable poses and expression swaps on reactions (clock watcher's eyes widen at 21.43, onlookers' "o" mouths). Mostly static standing figures, and the B3 card break. |
| voice_delivery | 3 | Within the profile's rate floor and pause limits. Steady, no slowdown on the death line (by metrics). Emphasis cannot be judged without hearing. |
| sound_design | 3 | Supports the picture: burst, girders and panels in sync, respectful quiet at the deaths, clean beds. The gavel/stamp miss (M4) and the orphan crunch (m3) keep it from 4. |
| caption_readability | 4 | One word per card, heavy white sans with black outline, tight sync, safe area. 61% height is a project choice rather than the guide's 70.5%. |

Editorial mean 3.2 (acceptance needs 3.6 or more, and each item 3 or more: visual_storytelling 2 fails).

Style fidelity: **3**. Recognizably the Track A recipe: round white heads, thin limbs, costume torsos, lit 3D sets, one-word captions, -14 LUFS, voice at 0.0 s with a caption on frame 0, ends on the last word. Deviations: many flat inset icon cards, a mostly static camera, caption height, slightly pausier voice.

Domain (stickman profile):

| item | score | note |
|---|---|---|
| Pose readability and silhouettes | 3 | Clean silhouettes; bandaged and crowd poses readable. |
| Staging | 3 | One idea per frame. The hook and shipment staging fail. |
| Motion continuity | 2 | Tank colour flip at 15.83 s (B1) and the card break (B3). |
| Expressive acting | 3 | Reaction swaps present; the punchline sniff lands. |
| Comedic timing | 3 | The slow-jar snail and closing deadpan sniff land; the hook gag is not shown. |
| Clarity of visual storytelling | 2 | See visual_storytelling. |

## Change of opinion after reading the producer files (BRIEF.md, PICTURE_NOTES.md, audio/cues.md, voice/VOICE.md, voice/words.json; there is no TECH_REPORT.md in review/)
- **Voice pauses: downgraded.** My first estimate (from Whisper word ends) was about 28 pauses/min and four over 0.5 s. The voice-stem energy check, which I ran after seeing VOICE.md, shows 12 pauses, longest 0.44 s. Whisper ends words early, so it over-counted. Now m15, minor.
- **Hammer SFX: dropped as an audio issue.** cues.md shows 6.95/7.60/7.85 are a trolley bell and horse clops (ambience), not intended hammer hits. Only the animation note (m5) remains.
- **Stamp SFX: still major, re-described.** The 54.97 hit is labelled "auditor gavel", but no gavel strikes on screen and the visible stamp contact at 55.27 is silent (M4).
- **Tank colour: confirmed unintended.** PICTURE_NOTES lists "tank texture read purple-pink under the cool grade" as a known weak spot, and BRIEF's callback relies on the frame-0 wall being brown. B1 stands as a blocker: knowing about it does not stop it contradicting the narration.
- **Caption height:** 61% is a project instruction (BRIEF), so it is noted, not treated as a defect.
- **Caption sync:** confirmed tight against words.json (-47 ms).
- **Hook and wave:** BRIEF describes a painter "brushing over a seam" in frame 0 and "runners shown only as small figures ahead of the slab". The export shows neither, which supports M1, M2 and B3.
- **Calendar:** no producer file mentions the 7 s "1919" calendar. B2 stands.

## What I inspected
- Inputs: `docs/critic/stickman-profile.md`, `docs/critic/stickman-brief.md`, `research/track-a/STYLE_GUIDE.md`, `research/track-a/VOICE_PROFILE.md`, breakdowns `7xS87iActkU.md` and `t3OXkhlI6NQ.md`, `workflow/rubric.json`, `SCRIPT.md` (claims and sources), `narration.txt`. After INITIAL_JUDGMENT.md: `BRIEF.md`, `PICTURE_NOTES.md`, `audio/cues.md`, `voice/VOICE.md`, `voice/words.json`.
- Evidence kit (built by me): `.venv\Scripts\python.exe -I tools/review_kit.py out/tracka-molasses/final.mp4 productions/tracka-molasses/review/kit`.
  - Viewed all 13 contact sheets `kit/sheet_000-012.jpg` (381 frames at 6 fps, covering 00:00.00-01:03.33).
  - `kit/hook_strip.jpg` (all 90 frames, 0-3 s).
  - `kit/loudness.png`.
  - `kit/cuts.json` (17 scene cuts; it misses the hook cuts at 1.30 and 2.93, which I found in the hook strip).
  - The kit's transcript step failed (PyAV `metadata_errors` TypeError). Fallback: faster-whisper small from the reverse-video venv on ffmpeg-decoded audio, saved to `kit/transcript.json`.
- My own frame evidence in `kit/extra/`:
  - Every-frame strips: f211-f240 (7.03-8.00), f627-f676 (20.90-22.53), f990-f1019 (33.00-33.97), f1641-f1670 (54.70-55.67).
  - Every-3rd-frame strips: 24.40-26.77 and 30.40-31.87.
  - 2x2 grids at 1.40, 2.80, 3.20, 7.10, 8.60, 9.60, 10.80, 12.50, 19.00, 19.90, 20.60, 21.30, 21.80, 22.10, 22.40, 23.50, 24.70, 25.20, 25.60, 26.20, 31.80, 32.10, 33.60, 35.60, 36.60, 37.20, 37.70, 38.10, 38.20, 38.50, 38.90, 39.30, 40.00, 41.50, 43.00, 47.50, 54.30, 59.10, 61.00 and 63.40 s.
  - Full frame 0.00.
  - Calendar crops 7.07-8.02.
  - Colour samples at 0.00, 3.50, 6.00, 9.60, 10.50, 12.30, 15.00, 16.50, 17.80, 20.60, 21.20, 22.50, 30.80, 34.50, 46.00, 59.00, 61.50 and 62.90 s.
  - Candle count at 37.00.
- Audio (listening proxies):
  - ffmpeg ebur128 and astats on the export.
  - Envelope correlation export vs `audio/mix.wav`: lag 0, r 0.99999.
  - Per-0.5 s and per-100 ms levels of `stem_voice/music/sfx.wav`.
  - Spectral-flux SFX onsets plus a 20 ms envelope around each event.
  - Voice-stem silence gaps.
  - Caption-change detection on all 1904 frames, compared with both the Whisper and the words.json onsets.
  - ffprobe stream metadata.

## What I could not do
- **Hearing.** I cannot hear audio: timbre, emphasis, the pronunciation of "waded" (Whisper heard "waited"; VOICE.md says large-v3 hears "waded"), music mood and SFX character are UNVERIFIED. I used loudness curves, stem levels, onsets and word timing instead.
- **Source pages.** I did not re-fetch any source pages; the fact check is from my own knowledge plus the script's citations.
- **Phone viewing.** Phone-size viewing was approximated with 160-220 px thumbnails.
- **Coverage gaps.** Between the 6 fps sheet samples, single-frame pops were checked only inside my strips; I relied on short_qa for the rest. The kit's `stills/` folder was not opened image by image, since I extracted my own frames.
