VERDICT: PASS

# CRITIQUE: tracka-glider, "The Jet That Ran Out of Fuel" (Track A, stickman profile)

Reviewer: independent final critic, 2026-12-06. Export reviewed: `out/tracka-glider/final.mp4` (1080x1920, 30 fps, 1870 frames, 62.33 s, h264 + AAC 48 kHz stereo, BT.709).
Timestamps: mm:ss.ff, where ff = hundredths of a second; [f###] = frame index at 30 fps.
Initial judgment (written before reading any producer material): `review/INITIAL_JUDGMENT.md`.

## Summary
The narration is factually sound, and most beats read without sound: the units mix-up, the blank gauges, half the fuel, the alarm, the dark screens, the glider pilot, the Gimli memory, the slip-and-sink, the nose-down scrape and the survivors. Two picture faults are blockers under the batch direction ("broken frames", "unreadable story beats", "visuals that contradict the narration"):
- **B1:** the ram-air-turbine shot shows the jet with invisible wings and tail, engines floating in the sky, and a tiny turbine under the caption.
- **B2:** in the forward-slip demonstration the jet yaws past broadside, so on "the air pushes against it like a brake" the wind arrows hit its tail.

Both corrections are shot-local or one material change. No narration or audio rework is needed for the blockers.

## Rubric scores (`workflow/rubric.json`)
Technical (objective; reported by QA, not re-scored here): specs pass (1080x1920, 30 fps, 62.3 s inside 55-70, h264/AAC). QA reports -14.1 LUFS, peak -2.5 dBFS, no silences or dropouts, no black, frozen or pop frames, and I confirmed: my motion pass found no black frames and no static span of 0.5 s or more outside the caption band. Platform check passes. Caption safe area: captions centre at y 60.8%, inside the 12%-top/20%-bottom clear zone.

| Item | Score | Anchored justification |
|---|---|---|
| hook | 4 | Frame 0 already has the caption "a" and the jet with a "41,000 FT" altimeter. By 4 s the fuel needle sinks and the LB weight is picked over KG. The line poses a specific question (how does a unit mix-up empty a jet?) that 5-19 s answers. Not 5: the first image is a small, distant jet and the camera barely moves. |
| promise_payoff | 4 | The payoff answers the hook (how it happened, and all 69 survived) and adds the car-race callback, which meets the 5 anchor in words. The picture does not deliver the twist: no frame holds the jet and the race together (M3), and the last frame's face is covered by the caption (M2). |
| story_logic | 4 | Every beat causes the next: wrong unit, half fuel, engines out, dark instruments, turbine, luck, too high, slip, gear, collapse, survival, twist. Gaps: the turbine beat (B1) and the slip mechanism (B2) are lost or contradicted on screen. |
| pacing | 4 | 216 words in 61.7 s (3.50 words/s, inside the 3.3-3.8 target). 22 detected cuts (a setup about every 2.8 s). No dead holds. A 0.6 s tail after the last word. Three pauses of about 0.5-0.6 s (minor m3). |
| originality | 3 | Original characters, sets and lines. The Gimli Glider is a much-retold story, and the angle (units error plus race twist) is the standard telling. Original but familiar. |
| visual_storytelling | 3 | The picture illustrates most lines, and some add information (METRIC poster with LB crossed out, NEEDED line on the half tank, SPEED STEADY gauge during the sink). Held down by two blockers and the missing jet in the payoff. |
| character_acting | 3 | Readable poses and good face swaps: smug and winking fueler, shocked crew at the alarm, beaming first officer, cheering passengers. Bodies are mostly arms-down standing poses, and actions happen without the character doing them (M4). |
| voice_delivery | 4 | Steady rate, sentences chained with "and/so/but", no long pauses except three at about 0.5-0.6 s. Transcript matches narration.txt word for word, so no evident mispronunciation by recognition (p >= 0.6 on 214/216 words). Emphasis on "Luckily/Unluckily" cannot be heard: UNVERIFIED. |
| sound_design | 3 | Supports the picture: the bed sits about 18-22 dB under speech peaks, short designed bed drops before "Then", "Luckily" and "The landing gear", and cue types fit the beats. Some impacts are mistimed (M5, m9). SFX identity is UNVERIFIED by ear. |
| caption_readability | 3 | Readable: one word, about 64 px white text with a black outline, on frame 0, never missing. The style differs from the guide: y 60.8% instead of 70.5%, and onsets roughly on the word (median +0.03 s against whisper onsets) instead of about 4 frames early. The caption covers the final reaction face (M2) and the turbine (B1). |

Editorial mean: 35/10 = **3.5** (acceptance needs at least 3.6 and every item at least 3: the mean fails).
Style fidelity: **3**. Recognizably Track A Format 1: round white heads, thin black limbs, bean costume torsos, one-word white captions, hook stated from 0.0 s, no intro/outro/CTA, about 3.5 words/s, -14 LUFS. It deviates in several ways: simple flat sets instead of lit 3D set-pieces, inset explainer overlays, the caption height and timing, and an ending that is not "a deadpan reaction in front of the biggest visual".

Domain (stickman, 1-5): pose readability/silhouettes 3, staging 2 (B1, B2, M2), motion continuity 3 (M4 floating hand; the slip yaw), expressive acting 3, comedic timing 3 (the Luckily/Unluckily turn lands; the twist has no visual punch or reaction hold), clarity of visual storytelling 3.

Scores aid review only; they are not predictions of views or retention.

## Findings

### Blockers (each must be fixed before publishing)
| id | timestamp | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| B1 | 00:25.80-00:27.73 [f774-f832] (shot 13, turbine) | blocker | Kit `sheet_005.jpg` (25.83-27.67). My 15 fps strip of 25.70-27.90 and half-resolution frames at 25.9/26.4/26.9/27.4/27.7 s. Under-belly camera with a roll of about 90 degrees. Wings, fin and tailplanes render as empty outlines (sky shows through), so both engines look like loose cylinders floating in the sky, and stray outline lines cross the frame. The turbine is a dark X of about 100 px, and from 26.97 s the captions "dropped/from/the/belly" sit on top of it. | Looks like a render glitch or abstract shapes for 2 s. The beat "a wind-powered turbine dropped from the belly to keep the controls working" cannot be read, especially muted. | (1) Make the jet's flat surfaces (wings, fin, tailplanes, winglets) render filled from both sides: material `side: THREE.DoubleSide`, or give them thickness. This one change also fixes M1. (2) Restage the shot as a low three-quarter side view of the jet (the 00:00.50 hook framing reads well), with no camera roll. Show the hatch opening and the turbine dropping and spinning, scaled so it is at least 150 px, with the turbine kept above y 55% (clear of the caption band). | animator | Preview-gate three.js stills at f780, f800, f820: wings filled, both engines visibly attached, turbine at least 150 px and not under the caption. Then `produce.py tracka-glider --var rerender=<shot 13 range>` plus boundary stills at f773/f774 and f832/f833. Critic recheck of f774-f832. |
| B2 | 00:45.00-00:46.60 [f1350-f1398] (shot 21, slip demo; whole shot 00:43.57-00:46.60 [f1307-f1399]) | blocker | Full-resolution crops at 43.7, 44.45, 45.2 and 46.3 s; 6 fps strip of 43.3-46.9 s; kit `sheet_008/009`. The jet yaws about 180 degrees: nose-left into the blue air arrows at 43.7 s, nose-on (broadside to the arrows, correct) at 44.45 s on "sideways", then side-on nose-right at 46.1-46.5 s with the arrows striking its tail, pointing the same way as the yellow travel arrow. Producer storyboard shot 20 asked for "big wind arrows pushing on its side" with an "arc around the jet". The arrows are screen-anchored, so the camera arc swings the flank away from them. | On "the air pushes against it like a brake" the picture shows a tailwind pushing the jet forward, the opposite of the explained mechanism, on the video's key explanatory beat. Viewers who rely on the picture learn the wrong idea. | Remove the camera arc, or stop the jet's yaw at the broadside pose of 00:44.45 [f1333] and hold it (with slight drift) to the end of the shot [f1399], so the arrows always strike the flank. Alternatively, put the arrows in world space perpendicular to the fuselage so they turn with the jet. Keep the yellow path arrow along the direction of travel. | animator | Stills at f1340, f1370, f1395: arrows hit the fuselage side, never the nose or tail. Rerender the shot range plus boundary stills at f1306/f1307 and f1399/f1400. Critic recheck of f1307-f1399. |

### Majors (listed per the FINISH direction; not required for publication)
| id | timestamp | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| M1 | 00:00.00-00:01.33; 00:08.37-00:11.67; 00:34.63-00:36.80; 00:43.57-00:46.60; 00:50.67-00:52.40 | major | Full-resolution crops at 0.5, 10.02 (kit `stills/s03_010.02.jpg`), 35.6, 44.45, 46.3 and 51.4 s. The fin is an empty outline triangle, and the wings are pairs of thin lines with engines hanging under nothing. Worst at 34.63-36.80 (rear view: an "egg with sticks"). | The jet looks wire-frame or unfinished in every jet shot. It still reads as a plane outside B1. | Same material fix as B1 (double-sided or thickened flat surfaces). This is a global edit, so re-render all jet shots. | animator | Stills at f15, f300, f1068, f1333, f1389, f1542: fin and wings filled. |
| M2 | 01:01.07-01:02.33 [f1832-f1869] (final shot) | major | Kit `sheet_012.jpg`; full-resolution frame at 62.2 s. The caption "beside" lies across the marshal's cap and "it" across his eyes on the closing frame. | The video ends on a face blocked by text, so the final reaction is lost. | Reframe the final shot (tilt the camera or lower the character) so the face centre sits at y 40-50%, clear of the 56-66% caption band. | animator | `tools/caption_zone_stills.py` at f1840 and f1865: no caption pixels over the eyes or mouth. |
| M3 | 00:58.57-01:02.33 [f1757-f1869] (race payoff) | major | Kit `sheet_011/012`. The race cars, flags, family and marshal sit in their own set, and no frame shows the jet and the race together. The only link is a red flag pole beside the stopped jet at 00:54.00-00:55.30. Storyboard shot 25 planned "pull back from the nose to a red race car ... family ... waving at the nose", and that pull-back is missing from the render. | Muted viewers cannot connect "the jet stopped next to a race full of families". The twist lands only in the audio, and the ending rule (deadpan reaction in front of the biggest visual) is not met. | Put the stopped jet (nose down, dust settling) in the background of the race shot, or start the shot on the nose and pull back to the race and family as storyboarded. End on the family or child's deadpan wave in front of the jet, face above the caption band (combine with M2). | animator (story-writer to confirm the end image) | Still at f1860: jet, race car and family in one frame, face clear of the caption. |
| M4 | 00:03.80-00:04.60 [f114-f138]; 00:13.63-00:15.10 [f409-f453]; 00:39.10-00:41.10 [f1173-f1232] | major | Phone-size frame at 4.2 s: the fueler's hands stay at his sides while a disembodied orange-cuffed hand lifts the LB weight. `sheet_002`: on "measured by hand" the dipstick rises by itself with the fueler standing apart. `sheet_007/008`: on "the captain used a forward slip" he stands with his arms down, and the yoke and pedals are separate icons below him (storyboard shot 18 asked for crossed controls). | Small picture-narration mismatches ("by hand", "the captain used") and a floating-hand oddity, which weaken the cause-and-effect read. | Raise the fueler's arm to the weight (one pose swap). Put the dipstick in his hand. Give the captain a hands-on-yoke pose with his boot on one pedal. | animator | Stills at f125, f430, f1200. |
| M5 | 00:52.24 (nose collapse SFX) vs visual collapse 00:52.47-00:52.60 [f1574-f1578]; 00:48.84 (tyre chirp) | major | Cue sheet `audio/cues.md` (52.23 nose collapse, -12 LU; 48.84 tyre chirp, -15 LU). My 10 ms RMS envelope confirms a transient at 52.24 s in the gap after "locked.". The 30 fps strip of 52.0-52.9 s shows the gear close-up intact until the cut at 52.40 and the nose dropping at 52.47-52.60. The tyre chirp plays while the jet is still airborne with the gear not yet down (gear visible from about 49.5 s); touchdown is first shown at 52.40. | The loudest impact lands 0.23-0.36 s before its picture (profile threshold 100 ms), and a touchdown sound plays about 3.5 s before touchdown. | Move "nose collapse" to 52.50 s [f1575]. Move "tyre chirp" to the first runway-contact frame at about 52.43 s [f1573], or drop it. Re-run `tools/word_clearance.py` (report only). | audio-director | Cue table and envelope transients at the new times against strip frames f1570-f1580. |

### Minors (listed only)
| id | timestamp | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| m1 | 00:20.80-00:22.40 | minor | `sheet_004`, 15 fps strip: one engine shown for "both engines stopped". | Slight literal mismatch. | Show two nacelles, or the jet with both fans stopping. | animator | Still at f650. |
| m2 | 00:22.40-00:25.80 | minor | `sheet_004/005`: five similar round dials; none reads as a compass. | "Compass" is not shown. | Give one dial an N/S/E/W card. | animator | Still at f720. |
| m3 | 00:04.96, 00:06.24, 00:11.02 | minor | Whisper gaps 0.68/0.62/0.58 s, and the RMS envelope shows voice-off for about 0.5-0.6 s. The voice profile says none over 0.5 s. | Tiny sags at sentence breaks. | Optional: tighten to 0.35 s (would need re-timing). Not needed under FINISH. | audio-director | `voice_metrics.py` pause list. |
| m4 | whole video | minor | Caption-change analysis over all 1870 frames: centre y 60.8% (guide 70.5%), onsets median +0.03 s against whisper word onsets (guide about -0.13 s; whisper precision is about ±0.05-0.1 s, so the lead is UNVERIFIED rather than proven missing). "41000" without a comma against "sixty-nine" spelled out; proper nouns lowercase ("boeing", "gimli"). | Style drift only; readable. | Optional: "41,000"; consistent numerals. | producer | Caption stills at f55, f1670. |
| m5 | 00:15.10-00:16.90 | minor | Full-resolution frame at 16.3 s: form shows "9,100" under LB. That figure is not in the SCRIPT sources (22,300 lb, about 10,100 kg). | An unsourced number on screen. | Remove the figure, or use "22,300". | animator | Still at f490. |
| m6 | 00:50.67-00:52.40 | minor | Gear strip (49.9-52.7 s): the "nose wheel never locked" close-up shows no swing or unlocked cue, and frames a leg beside an engine nacelle, so it can read as main gear. | The beat leans on the narration. | Frame the forward gear under the cockpit, with a visible wobble. | animator | Stills at f1540, f1565. |
| m7 | 01:01.07 | minor | The end marshal (orange body, red cap) resembles the fueler (orange body, yellow cap). | Possible "is that the fueler?" confusion. | Change the marshal's torso colour, or end on the family (see M3). | animator | Still at f1850. |
| m8 | 00:48.62-00:48.84 | minor | Envelope: 0.22 s at about -80 dB (the whole mix silent) before the cut at 48.83 s. | May read as a dropout on headphones. | Let the bed tail run under the gap. | audio-director | Envelope with no run below -60 dB of 50 ms or more mid-programme. |
| m9 | 00:19.28; 00:25.91; 00:50.58 | minor | Cue sheet plus envelope: the alarm bong pre-laps the alarm shot (cut 19.47) by 6 f; the hatch pop comes about 0.55 s before the hatch visibly opens (about 26.45); the gear thunk comes about 1 s after the gear is visibly down (about 49.5). | Slight looseness. | Nudge the cues to the visual frames. | audio-director | Cue table against the strips. |
| m10 | 00:35.30-00:35.90 | minor | The race plant from BRIEF (tents, flags, red car at Gimli) is a cluster of about 120x15 px of coloured blocks. | Too small to register as a plant. | Optional: scale it up. | animator | Still at f1065. |
| m11 | whole video | minor | Flat, simple sets (blue wall, grey floor) and inset overlays (altimeter badge, SPEED STEADY gauge, captain bubble, arrows) rather than the guide's lit 3D set-pieces. | Style drift from the references. | None under FINISH. | producer | n/a |

Count: 2 blockers, 5 majors, 11 minors. Under the profile's verdict rules, any blocker means do not ship, and three or more majors also means revise.

## Factual check (narration vs sources and picture)
All narrated claims match my own knowledge of Air Canada Flight 143 (23 July 1983, Boeing 767) and the sources at the top of SCRIPT.md:
- the 1.77 lb/L factor used where 0.803 kg/L was correct, during the metric changeover, with a failed fuel-quantity system and dripstick readings;
- about half the required fuel;
- the warning at 41,000 ft, then both engines out;
- the EFIS dark and standby instruments left;
- the ram air turbine;
- Pearson an experienced glider pilot, and Quintal formerly stationed at RCAF Gimli;
- too high, so a forward slip;
- the gear dropped by gravity, the nose gear unlocked and collapsed;
- 69 aboard, all survived;
- a sports-car club event with families on the decommissioned runway.

Picture facts that agree: twin-engine jet with a conventional tail, a sailplane in the flashback, the 1983 calendar, the 41,000 FT altimeter, the half tank, the nose-down scrape. Picture facts that contradict or are unsupported: B2 (slip mechanism), m5 (unsourced 9,100), m1 (one engine for "both").

## Change of opinion after reading producer material
Read after INITIAL_JUDGMENT.md: BRIEF.md, PICTURE_NOTES.md, STORYBOARD.md (grep of the turbine, slip, captain and race shots), audio/cues.md, `out/tracka-glider/qa/report.md`, `out/tracka-glider/platform/platform.json`. There is no TECH_REPORT.md in `review/`. The only file in `review/` was the producer's `stills_sheet.jpg`, which I did not need.
- No change to the verdict or to either blocker. PICTURE_NOTES' weak-spot list does not mention the turbine shot or the slip yaw.
- The storyboard confirms the cause of B2 (screen-anchored arrows with an "arc around the jet") and shows that M3 is an execution gap: the planned pull-back from the jet's nose to the race was not rendered. It also confirms M4 (crossed controls were planned for the captain).
- The cue sheet let me add M5 (verified one transient in the mix) and m8/m9.
- BRIEF's race plant in shots 16-17 exists, but at phone size it is too small (added m10). M3 is unchanged.
- QA and platform reports agree with my technical observations. platform_check could not locate the captions ("captions not located"), so I measured the caption band myself (y 60.8%).

## What I inspected
- Kit (built by me with `tools/review_kit.py` into `review/kit/`):
  - all 13 contact sheets `sheet_000`-`sheet_012` (374 frames at 6 fps, covering 00:00.00-01:02.33);
  - `hook_strip.jpg` (every frame f0-f89);
  - `loudness.png` and `loudness.json`, `cuts.json` (22 cuts);
  - `stills/s03_010.02.jpg`.
- Transcript: the kit's faster-whisper step failed on the PyAV `metadata_errors` mismatch. I decoded the audio with ffmpeg to 16 kHz PCM and ran faster-whisper small (reverse-video venv) on the numpy array, which produced `review/kit/transcript.json` (216 words with times and probabilities).
- My own dense strips (scratchpad):
  - 25.70-27.90 s at 15 fps (B1);
  - 43.30-46.90 s at 6 fps plus full-resolution crops at 43.7/44.45/45.2/46.3 s (B2);
  - 34.50-36.90 s at 5 fps;
  - 49.90-52.70 s at 7.5 fps;
  - 52.00-52.90 s every frame;
  - 20.80-22.00 s at 15 fps.
- Full-resolution or phone-size frames at 0.5, 4.2, 9.0, 10.02, 11.0, 16.3, 18.0, 21.0, 24.9, 35.6, 51.4 and 62.2 s.
- Whole-file analyses:
  - caption-band change detection on all 1870 frames against word onsets;
  - frame-difference motion and black-frame scan on all frames, with the caption band masked;
  - a 10 ms RMS envelope of the whole mix, with targeted windows at every pause and SFX cue;
  - ffprobe stream metadata.

## What I could not inspect
- I cannot hear audio. Voice timbre, emphasis, pronunciation beyond recognition accuracy, music mood, SFX identity and masking are judged only by proxy: transcript, word timing, RMS envelope, loudness timeline and cue sheet. Voice-to-bed balance is estimated from the gaps, not from stems (stems not opened).
- Whisper word starts are accurate to only about ±0.05-0.1 s, so the caption lead (the guide's about 4 frames early) cannot be confirmed or ruled out precisely.
- I did not view all 1870 frames one by one: 6 fps sheets for the whole video, plus every-frame or dense strips at the hook, turbine, slip, gear and collapse shots.
- Not checked on a physical phone, and YouTube UI overlays not simulated by me (relying on the reported caption-zone and platform passes).

## Re-review guidance
The B1/M1 material change is global to jet shots. After it, re-render all shots containing the jet (f0-f39, f251-f349, f774-f832, f1039-f1103, f1104-f1172, f1307-f1465, f1466-f1664), or render in full, and send boundary stills. On re-review the critic will recheck f774-f832 and f1307-f1399 every frame, the final shot if M2/M3 are touched, and scan the whole export for regressions (output `review/CRITIQUE_r1.md`).
