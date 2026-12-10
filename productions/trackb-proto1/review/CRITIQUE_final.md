VERDICT: PASS

# CRITIQUE (final check): trackb-proto1 "The Late Book", `out/trackb-proto1/final.mp4` (rendered 2026-12-06 02:33, 83.63 s, 30 fps)
Independent critic, roblox profile. Timestamps are mm:ss.ff; frames (fNNNN) are 0-based at 30 fps. Technical checks (short_qa, platform_check, caption-zone stills) passed before this review and are not repeated. My blind notes, written before I read any producer material for this round: `review/INITIAL_JUDGMENT_final.md`.
I cannot hear audio. In place of listening I used: a Demucs htdemucs voice/non-voice split of the export, per-word level differences against `voice/words.json` times, faster-whisper medium ASR on the mix and on the voice stem, and the kit loudness timeline.

## 1. Verdict: PASS, no publication blockers
| Blocker test | Result | Evidence |
|---|---|---|
| Story clear and unbroken | Yes. Rule, list, name/age, catchphrase, escalation, chase, apology, return, sting and 26-years twist all play in order | sheets 000-016 |
| Every beat present | Yes. The RULE #2 setup now has its prop, and the grab beat now shows contact | f2250, f1825 |
| Captions readable | Yes. All 324 words have a one-word card, and the outline holds even on the barcode and calendar digits | f2462, `band_stack.png` |
| Audio not obscuring key words | Yes. ASR on the **mix** returns every scripted word (mean p 0.948). Only "a" at 01:19.58 comes back as "the" (p 0.52), under the giant-step boom | scratch `asr.json` |
| No broken or glitchy frames | None found in 502 sampled frames, the full-rate hook (f0-f89) or the 10 fps grab strip | `kit_final/` |
| Not off-style in a way that changes what the video is | No. It reads clearly as a Track B "In my world" blocky-avatar story. The deviations (pace, SFX density, flat materials) change its energy, not its identity | section 3 |
Rubric (scores are review aids, not view predictions). Technical: all PASS (per QA).
- Editorial: hook 4, promise_payoff 4, story_logic 4, pacing 3, originality 4, visual_storytelling 4 (up from 3: M1 fixed, M2 improved), character_acting 4, voice_delivery 3, sound_design 3, caption_readability 4. Mean **3.7**, none below 3.
- Style fidelity: 3.
- Domain: terminology N/A (no Roblox claims), behaviour 4, scenes 3, camera 3, audience fit 4.
- All acceptance gates pass. 0 blockers, 0 majors (M3 pacing is a documented producer deviation, see section 3).

## 2. Recheck of the previous findings (`review/CRITIQUE.md`)
| id | Status | Evidence | Still blocks? |
|---|---|---|---|
| M1 RULE #2 note (s58, 01:14.37-01:15.77, f2231-2273) | **Fixed.** Yellow note "RULE #2 / NOBODY OPENS THE ATTIC" sits under the RULE #1 sign, legible, above the caption band, and is still visible in the s59 tilt start | `kit_final/frames/f2250.png`, sheet_014/015 | No |
| M2 finger grab (s48, 01:00.27-01:01.57, f1808-1847) | **Improved.** The page reaches Theo's hand at about f1815 and a cream band wraps it to the end of the shot (about 1.0 s of contact), and the s47 wide sets it up. The book is still edge-on and the shot is a tangle of large blocks, so it reads as "something papery grabs his hand" rather than "the book holds his finger" | f1815, f1825, `strip_grab_5820-6200.jpg` | No (n1) |
| M4a "twenty-six" (01:21.87-01:22.37) | **Fixed for intelligibility.** Voice is now +4.8 dB over non-voice (was -5.3 dB), and the mix ASR reads "26" at p 0.93. It is still just under the 6 dB target, but the stamp graphic and caption back it up | Demucs per-word, ASR | No |
| M4b hook stamps (00:00.00-00:01.60) | **Fixed.** "late" is +10.1 dB (was +5.0). "In" is +4.4 dB, but the bed under it is quiet (-32.9 dB) because the voice onset is soft. ASR gets every hook word | same | No |
| M4c "hatch creaked" (01:18.23-01:19.00) | **Fixed.** +14.4 / +10.4 dB (was +2.5), and ASR now hears "creaked" (it heard "creeped" before) | same | No |
| m1 hyphen caption | **Fixed.** The card reads "twenty-six" (f2458-f2470) | f2458, f2462 | No |
| m4 s65 giant vs Mom (01:22.67-01:23.63, f2480-2508) | **Improved.** The giant's top is about 7% of frame height above Mom's head, and the title and "DUE 26" slip are readable. Mom's hands now cover her own face. The giant's face is partly behind Theo's head and Mom's sleeve | f2490, f2508 | No (n6) |
| m6 s64 dust and ink (f2453-2472) | **Fixed in s64.** Fine specks, 7 small ink drops below the slip, and "YEARS AGO" is clear. The slot-puff hexagon row at 01:07.33-01:07.83 is unchanged (not asked) | f2462, sheet_013 | No |
| m8 s60 clipping (01:17.50-01:18.13, f2325-2343) | **Improved.** The torsos are apart. A small light-blue patch of Theo's arm still pokes through the top of Mom's sleeve | `frames/crop_s60.png` | No (n6) |
Still open from the first review and not rechecked as asked: m2 (Mom's hot, drawn-out "Rule": n2), m5 (hatch shot: n4), m7 (hair spikes: n5), m9, m10 (n3, n8).

## 3. Style conformance (STYLE_GUIDE: story formula, pacing, captions, audio, do/don't; VOICE_PROFILE)
| Area | Guide target | What the video does | Match? | Material? |
|---|---|---|---|---|
| Visuals | Blocky avatars, decal faces that swap, accessory hair, custom non-avatar actor, authored sets with a per-beat colour script, bloom/DoF/textures, no Roblox UI | Single-block limbs, yellow heads, decal swaps (worried, sweat, tears, scared, pale Mom), spiky blue hair, light-blue/dark-blue narrator, a custom legged book. Colour script: warm kitchen, indigo night 00:43.0-00:48.2, red furious book 00:09.0-00:10.6, white flashes. No UI. But materials are flat and untextured, with no bloom or DoF | MATCH, plus a DEVIATION on surfaces | Low. A cleaner, flatter look on the same format (documented three.js route) |
| Animation / movement | Face-swap acting, close-ups, prop motion, default blocky swing walk, arms out | Same. Swing walks (00:26.7, 01:09.2), arms-out poses, stomp, flap, climb into the slot (01:03.5). Stiff in places, and a few abstract inserts (01:00.3, 01:18.2) | MATCH | Low |
| Hook | "In my world, [rule]" in the first 4 s, caption in frame 1, dutch tilt levelling within about 0.1 s | "In my world, a library book that's late grows legs" over 00:00.00-00:02.30, "in" card in f0, tilt levels by about f3, question at 00:02.5 | MATCH | None |
| Escalation | Rule list of 3-6, name/age by about 15 s, countdown mirrored on screen, problem at 14-33%, climax at 56-66% | Day 1/4/7/10 list (00:04.3-00:10.6); "I'm Theo. I'm ten" at 00:10.7; DAY overlays plus calendar; hiding from 00:26.7 (32%); chase at 00:48.2 (58%) | MATCH | None |
| Twist / ending | Warm resolution, then a one-sentence sting in the last 5-8%; parent catchphrase flipped; no CTA or end card | Warm return and "never again" (01:01.7-01:12.8), then the sting runs 01:12.8-01:23.6 (13%, several sentences) and flips Mom's own rule with a 26-years-late book. No CTA | MATCH, with a longer sting (DEVIATION) | Low. The twist lands, and the longer sting is the payoff |
| Voice | 3.7-4.4 words/s, first word at 0.00 s, at most 5.4 pauses over 0.25 s per minute, steady energy, no drawn-out words, single voice | 3.90 words/s, 0.00 s, no pauses over 0.25 s, ASR 0.948 on the mix. Mom is a separate voice whose "Rule" lines run +8 to +12 dB over the narration median, with "Rule" drawn out (ASR p 0.02 / 0.004) | MATCH, with a DEVIATION on Mom | Low. Attribution is clearer, but the 01:14.4-01:16.3 line jumps out (n2) |
| Captions | One word, white bold lower case, soft dark outline, about 5.5% height, y 68%, lead 0.063-0.073 s | One word, white bold lower case, heavy outline, about 5.6% height, lead 0.065 s. y is about 60%, moved on purpose to stay ad-safe | MATCH (placement deviation is deliberate) | None |
| Sound / music | -17.0 to -17.8 LUFS; bed 12.3-13.3 dB under the voice; SFX nearly none (sound words spoken); no end music sting | -17.2 LUFS. Bed median 11.0 dB under the voice over words, but only 8.3 dB at 0-10 s and 7.1 dB at 60-70 s. About 95 SFX cues as well as the spoken "thump"/"clang", and a closing drone swell at 01:22.58 | DEVIATION | Moderate texture change (busier, more cartoon SFX). Key words stay intelligible |
| Pacing | 108-152 cuts/min, median shot 0.23-0.52 s, no shot over about 2.6 s, 78-88% of cuts on words, 6-17 cuts in the first 5 s | 45.9 hard cuts/min, median 1.33 s, max 2.64 s, 93% of cuts on words, 6 cuts in the first 5 s. Snap pushes and white flashes take visual events to about 57/min (my frame-difference proxy) | DEVIATION | **Yes for feel, no for clarity** (below) |
**Pacing at normal speed.** I cannot play the video in real time. My proxies:
- The full-rate hook strip and a 10 fps strip around the grab.
- 6 fps sheets of the whole video.
- A per-frame motion measure with the caption band masked.

What they show:
- Caption cards change about 4 times a second, and the narration never stops, so nothing feels dead.
- The picture changes about every 1.05 s (cuts plus pushes), against about every 0.4 s on the track.
- Visible motion in 57% of frames.
- Near-static holds where only the captions change: 00:15.83-00:18.43 (2.6 s), 01:10.47-01:12.73 (2.3 s), 00:36.93-00:38.77 (1.8 s) and 00:09.07-00:10.60 (1.5 s).
- 10-20 s is the flattest stretch (7 cuts, motion in 20% of frames).

Judgement:
- The slower rate does materially change the feel. A viewer used to the channel will notice the calmer "storybook" rhythm within the first 15 s.
- It does not change what the video is, and it costs no comprehension.
- BRIEF records it as a deliberate cost deviation. It is the largest style gap and the first thing to raise in a future episode (punch-in jump cuts on word starts inside those four holds). It is not a publication blocker.

## 4. Minor findings (all NON-BLOCKING; list only, do not fix for this release)
| id | Time (frames) | Evidence | Audience impact | Correction (future) | Role | Verify |
|---|---|---|---|---|---|---|
| n1 | 01:00.27-01:01.57 (f1808-1847) | Book edge-on, the grab is a mass of cream and yellow blocks (f1825) | The turning point reads abstractly. The narration and caption carry it | Angle from the book's front so its face shows as the page wraps the finger | animator | Still at 01:00.80 shows face plus finger |
| n2 | 00:19.99-00:21.80, 01:14.36-01:16.70 | Demucs: Mom's words +7 to +12 dB over the narration median; ASR "Rule" p 0.02 / 0.004; kit loudness momentary about -8.5 LUFS at 01:14-01:16 | Mom's lines jump in level, and "Rule" may sound like a held wail (UNVERIFIED by ear) | Trim Mom's segments 4-6 dB and shorten the held vowel | audio-director | Mom within about 4 dB of narration; ASR p ≥ 0.6 |
| n3 | 01:21.83-01:22.40 (f2455-2471); 00:03.43-00:04.30; 00:25.00-00:26.60 | Card over the slip barcode (f2462); cards over calendar digits; calendar half off-frame (`band_stack.png`) | Busy backgrounds behind captions; still legible | Raise the slip or barcode out of the band, and centre the calendar | animator | Band crops show plain backgrounds |
| n4 | 01:18.13-01:19.13 (f2344-2374) | The padlock falls off a hasp on a flat grey plane (f2366) | The attic hatch is not identifiable until it opens at 01:19.17 | Frame wider: hatch edge, chain, falling dust | animator | Still at 01:18.60 |
| n5 | Theo close-ups, e.g. 00:11.00, 01:01.67 (f0330, f1848) | Outer hair spikes float detached from the band | Looks like a broken accessory in close-up | Attach the spikes in `rig.py` `spiky` | animator | Close-up still |
| n6 | 01:22.67-01:23.63 (f2480-2508); 01:17.50-01:18.13 | Giant's face partly behind Theo and Mom's sleeve; s60 arm pokes through the sleeve (`crop_s60.png`) | Last frame slightly cluttered; tiny clip | Restage (Mom kneeling, per PICTURE_NOTES); offset the arm | animator | Final-frame still |
| n7 | 00:00-00:10, 01:00-01:10, 01:19.39, 01:22.58 | Bed only 7-8 dB under the voice in these sections; giant boom turns "a" into "the" in ASR (p 0.52); closing drone swell; about 95 SFX cues against the refs' 1-3 | Busier than the track; one small word masked | Pull the bed down 3-4 dB in those sections; thin the doubled "thump" SFX; drop the end swell | audio-director | Bed ≥ 11 dB under the voice per 10 s |
| n8 | 00:06.30; 01:09.24-01:10.47; 01:21.00 | Script: "learns your address" is moot; "never late since" comes before "that night"; the giant has the same title and slip as Theo's book | Small logic snags. The "26 years" line disambiguates | Line edits or an aged slip in a future cut | story-writer | Script diff |

## What I inspected
- `docs/critic/roblox-profile.md`, `review/CRITIQUE.md`, and STYLE_GUIDE sections Story formula, Pacing, Captions and typography, Audio, Do/don't. VOICE_PROFILE.md in full. After the blind notes: `audio/cues.md` (header and key cues) and PICTURE_NOTES "Round 2 fixes".
- `tools/review_kit.py` into `review/kit_final/`: all 17 sheets (502 frames at 6 fps, 00:00-01:23.63), `hook_strip.jpg` (f0-f89 at full rate), `loudness.png`. The kit's transcript step crashed (PyAV `metadata_errors`), so I re-ran ASR myself.
- Full frames in `kit_final/frames/`: f0000, f0006, f0020, f0038, f1790-f1848 (6), f2235, f2250, f2268, f2326, f2335, f2343, f2366, f2455-f2470 (5), f2480, f2490, f2500, f2508; caption-band crops f0110, f0765, f1785, f2165; `crop_s60.png`; `strip_grab_5820-6200.jpg` (00:58.2-01:02.0 at 10 fps).
- Scratch (not in the project): Demucs split, per-word voice minus non-voice, mix and stem ASR, per-frame motion and static-run analysis.

## What I could not inspect
- The sound itself: timbre, emotion, Mom's "Rule", how the SFX feel. All of this is inferred from stems, ASR and loudness.
- Real-time playback: replaced by full-rate and 10 fps strips plus motion measures.
- Every frame of the body at full rate: 6 fps sheets, with full rate only in the hook and spot frames.
- Title, description and metadata (not supplied). Roblox Terms and Brand: UNVERIFIED in the brief, but nothing in frame depends on them (no logo, UI or experience names).
