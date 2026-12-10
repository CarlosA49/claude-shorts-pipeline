VERDICT: REVISE

# Critique: tracka-proto1 "The Bounty That Bred Rats" (out/tracka-proto1/final.mp4)

Independent critic, profile stickman (Track A), first review, 2026-12-05. Timestamps are mm:ss.ff, where .ff is hundredths of a second. Frame numbers are 0-based at 30 fps.

## Summary
The short is a clear, accurate and well-structured telling of the 1902 Hanoi rat bounty. The characters are on-model, the set changes about every 2.2 s, the captions are in sync, the mix matches the reference (-14.1 LUFS, TP -2.4 dBFS, LRA 2.7 LU), and the ending callback lands. No finding stops publication, so there are **no blockers**. There are **4 majors**. The profile rule (3 or more majors) means revise, and the editorial mean of 3.5 is below the rubric's 3.6 acceptance line. Every major has a local fix: re-stage three shots and move one SFX cue.

- Blockers: none.
- Majors: F1 (36.50 "makes more rats" picture fails), F2 (47.50 caged rat's face under the caption), F3 (03.90 untextured panels cross the frame in the hook), F4 (26.28 stamp thud 150 ms before the impact).

## Rubric scores (workflow/rubric.json; review aids, not view predictions)

### Editorial (1-5)
| Item | Score | Anchored justification |
|---|---|---|
| hook | 3 | Voice from 0.00 s and a caption on f0 ("in"). The line opens with a date and place; "rat tail" only lands at 03.72-04.16, so the premise is not clear by 2 s (anchor 3 is "clear premise by 2 s"; this is borderline). The frame-0 image (deadpan official, giant tail held up by an off-screen hand, rat on the counter) is odd but hard to parse. The planned question "why is that rat fine?" does not read (F8). |
| promise_payoff | 4 | "They wanted fewer rats, and they paid people to make more." answers the hook and adds the ironic reversal. The rat at the same counter (57.33-59.13) calls back to frame 0. Not a 5: the frame-0 tailless-rat plant does not read, so the callback is weaker than designed. |
| story_logic | 4 | Each beat causes the next: sewers, plague fear, crews, the rats keep coming, tail-only bounty, tailless rats, incentive, farms, cancellation. One muddle: a "TAILS TODAY" board in the per-rat crew phase (F9). |
| pacing | 4 | 27 shots and about 25 set-ups in 59.17 s (about 2.2 s each, matching "new set-piece every 2-4 s"). 3.61-3.63 words/s. No sag over 3 s; the only still span is the planned 0.8 s end hold. There are more acoustic pauses than the profile allows (F11). |
| originality | 3 | Original cast, script and sets, with no copied reference content (SCRIPT.md checks the 50-title inventory). The anecdote itself is a widely retold perverse-incentive story, and the catcher's-eye explanation is the standard angle. |
| visual_storytelling | 3 | Most lines are illustrated literally, and there are some extra gags: spyglass POV, a tally board, the CANCELLED slam, green and purple floods, the tail jar. But the explanation's key images fail or are weak: the straw pile with no visible litter (F1), a dead rat under the UI with no "pays once" coin (F6), an empty cage for "set the rat free" (F13), and an ambiguous tailless macro (F7). |
| character_acting | 4 | Readable at 160 px: sweat drops, ring-eyed shock, the green plague flood in 7 frames, a deadpan catcher, a grin on "let go", the inspector's squint, and the purple flood animated over f1624-1629. Bodies are mostly static stands with limited posing. |
| voice_delivery | 3 | Rate fits the profile (3.3-3.8 words/s). Clean transcription (whisper median word confidence about 0.99). 12-16 acoustic pauses of 0.25 s or more per minute against a profile of 0-8, longest 0.40-0.44 s. Emphasis and emotion not heard (UNVERIFIED). |
| sound_design | 3 | Cues mostly hit their events: green-flood pop 11.62 (flood f349), snip 40.30 (blades close f1209-1210), CANCELLED 53.19 (f1595), drain pop 9.63 (cut f289), board stop 18.50. The music bed sits about 15-17 dB under the voice. But the stamp thud is 150 ms early (F4), there is a 0.22 s full-mix dropout (F5), and the sewer plunge is silent (F15). |
| caption_readability | 4 | Heavy rounded sans, white with black outline, lowercase, one word, instant swap: matches the guide. Onsets are all within 67 ms of words.json (median 1.4 frames early). Deviations: centre y 60.4% against the guide's 70.5% (a deliberate production choice), and the lead is smaller than the guide's about 4 frames (F12). |

Editorial mean: **3.5** (rubric minimum 3.6: not met). Every item is 3 or higher (met).

### Style fidelity
| Item | Score | Justification |
|---|---|---|
| style_fidelity | 4 | Follows: voice at 0.0 s, caption on frame 0, no intro, outro, CTA or logo, flat ink-outlined characters in lit 3D sets, a camera that is always moving, a set-piece every 2-4 s, 8-frame dissolves at location changes, diegetic prop text only, ends on the last word with a held reaction, -14 LUFS. Deviations: caption y and lead (F12), pauses (F11), a date-first hook rather than the "He + act" or "If you" templates (F8). |

### Domain (stickman profile)
| Item | Score | Justification |
|---|---|---|
| Pose readability and silhouettes | 4 | Thin limbs clear of torsos in key poses (catcher arms akimbo f1290, hand raise f112). Silhouettes read at thumbnail size. |
| Staging | 3 | One idea per frame most of the time, but subjects under the caption or UI (F2, F6), flat geometry crossing the lens (F3, F10), and cropped two-shot faces (F14). |
| Motion continuity | 4 | Costume, prop and head-size continuity hold across all four sets. Screen direction is not an issue. The pass-throughs at f782-788 and f117-135 are the only continuity pops. |
| Expressive acting | 4 | See character_acting. |
| Comedic timing | 4 | The final punch "more" (58.16-58.42) is followed by a 0.75 s deadpan hold. Colour floods land on their words ("plague" 11.68, "because it was" 54.13-54.30). The catcher's deadpan on "Look at it from a catcher's side" works. |
| Clarity of visual storytelling | 3 | See visual_storytelling. |

### Technical (objective; QA and the technical-validator own these, listed for completeness)
| Item | Status | Evidence |
|---|---|---|
| specs | PASS | 1080x1920, 30 fps, 1775 frames, 59.167 s, h264 yuv420p BT.709, AAC 48 kHz stereo; inside the preset's 55-70 s window. |
| loudness | PASS | -14.1 LUFS I, TP -2.4 dBFS, LRA 2.7 LU (ebur128 on the extracted audio). |
| frame_integrity | PASS (with note) | No black or frozen spans in my frame-difference scan of all frames (only f1750-1774, the planned end hold). The unplanned camera pass-throughs (F3, F10) are not caught by QA's pop detector. |
| audio_integrity | FLAG | 0.22 s digital silence of the whole mix at 33.88-34.10 (F5). It is shorter than QA's silence threshold ("SILENCES none"). No clipping (astats peak -2.42 dBFS). |
| caption_sync | PASS | 216 caption-change events: 0% more than 67 ms from the words.json starts; median -0.046 s. |
| safe_area | FLAG | Captions inside the safe band. A key prop sits in the right button column and the bottom 20% at 32.53-35.50 (F6). |

## Findings
| id | time (mm:ss.ff) / frames | severity | evidence (frame/file) | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| F1 | 00:36.50-00:37.67 / f1095-f1130 | MAJOR | Strip f1070-f1141; full-res f1105, f1112, f1120, f1128. The straw pile renders as a large hemisphere split into a hard grey half and an orange half. One tiny rat (about 25 px) peeks at f1112. The storyboarded "six tiny rats pop out one by one on 'more'" (STORYBOARD shot 17) is not visible. The caption "makes" covers the running rat at f1105. | The core mechanism ("a rat you let go makes more rats") has no picture, and the frame reads as a broken grey and orange object. Muted viewers get only the text. | Replace the hemisphere with a low, softly shaded straw mound (no hard terminator split). Pop 5-6 rats of 80 px or more, one per beat across "more rats" (36.74-37.34), at y 0.30-0.52. Keep the running rat above 0.55 or below 0.66. | animator | Every-frame strip f1090-f1135 at 180 px wide: 5 or more rats countable and no flat two-tone dome. |
| F2 | 00:47.50-00:49.10 / f1425-f1473 | MAJOR | Crops of f1430, f1440, f1460, f1475; kit sheet_009. The caged rat's eyes sit under the captions "rats / just / for / their / tails" for the whole shot. This breaks the STORYBOARD rule "Caption band 56-66%: no faces". PICTURE_NOTES checked the band only for shot 27. | The shot's only subject has its face and expression hidden for 1.6 s. | Raise the rat or tilt the camera so the eyes sit at y 0.40-0.50 (or put the whole rat below 0.68). | animator | f1425, f1450, f1473 with the 56-66% band overlay: no face pixels in the band. |
| F3 | 00:03.90-00:04.50 / f117-f135 | MAJOR | Strip f112-f147; full-res f120, f125, f130. During the hook's crane-up, a flat navy rectangle (no outline or shading; probably a sign or stall back) and a purple-white sunburst plane (awning underside) slide through the upper-middle of the frame and cover the queue's heads. | It falls in the first 5 s, where drop-off is highest. It looks like a render error and hides the "queue holding tails" reveal. | Route the crane to clear the stall (rise in front of it, or start behind it), or texture and outline the backs of the sign and awning. Audit all sign cards for bare back faces. | animator | Every-frame strip f110-f150: no unoutlined flat surface crosses the frame. |
| F4 | 00:26.28 (SFX) vs 00:26.43 (impact) / f789 vs f793 | MAJOR | cues.md "26.28 stamp thud". stem_sfx onset and peak at 26.280 s, on the cut frame f789. The stamp's red pad hits the counter, with splats, at f793 (strip f788-f799). | The audio leads the visible hit by 150 ms. The profile threshold for a major is a miss of more than 100 ms on an impact, and the miss is noticeable on a hard thud. | Move the cue to 26.43 s (f793), within 1 frame. | audio-director | stem_sfx onset within 33 ms of f793; re-mux and check the strip. |
| F5 | 00:33.88-00:34.10 | MINOR | 20 ms RMS of the mix: about -80 dB for 0.22 s, back to -20 dB within 20 ms at 34.10. stem_music is silent from 33.8 to 34.1 at the section change into the K2 music-box theme, and this coincides with a voice gap. BRIEF: "a continuous bed ... so segment joins are not digital silence". QA reports "SILENCES none" because the hole is under its threshold. | A brief dead-air hole just before the key line "A dead rat pays once". On headphones it can sound like a dropout. | Overlap the outgoing music section and the K2 theme by 0.3 s or more, or hold a low pad (about -30 dB vs voice) through 33.7-34.2. | audio-director | 20 ms RMS of mix.wav from 33.6 to 34.4 never below -50 dB. |
| F6 | 00:32.53-00:35.50 / f976-f1065 | MINOR | f1005, f1030, f1045; out/tracka-proto1/platform/zones_shot17_f1022.jpg. The dead rat ("A dead rat pays once") hangs at x 0.79-0.97, y 0.66-0.92: inside the right action-button column and partly below 80%. The planned coin pop over it (STORYBOARD shot 16) is absent. The caption sits on the catcher's chin (face bottom about 0.62). | The like and comment buttons can cover the key prop, and "pays once" is not shown. | Move the rat to x 0.55-0.75, y 0.66-0.78. Add the single coin pop. Raise the face 3-4%. | animator | Platform zone overlay on f1000-f1060. |
| F7 | 00:29.93-00:32.50 / f898-f975 | MINOR | f905, f925, f938, f945, f955; strip f930-f977. The rats in the spyglass are about 70-150 px and walk through the caption band. The macro crops off the head and puts a post across the body, so the pink stump can read as a nose. | The story's turn ("no tails") leans on the caption text. | In the macro, show the whole rat in profile with the rump and stump clear of the post at y 0.30-0.50, plus the storyboarded look-back and shrug. Move the spyglass rats above 0.55. | animator | f950 at a 200 px thumbnail: stump identifiable without the caption. |
| F8 | 00:00.00-00:04.70 / f0-f141 | MINOR | hook_strip.jpg, hook zoom of f0 and f60, transcript ("In 1902, the French government in Hanoi paid 1 cent for every rat tail ..."). Stump faces the lens, so no missing tail is visible. Loose tails on the counter next to it make it look tailed. The "1 CENT PER TAIL" sign planned for shot 1 is out of frame. Stump's head is under the caption on f0-f20. | A weaker first 2 s than the track's hook templates: the specific oddity comes after 2 s. | Stage Stump three-quarter rear with a clear stump, above 0.55 or below 0.66, and put the sign in frame. Optional (needs a voice regeneration): "Hanoi, 1902: the French paid one cent for every rat tail you brought in." | animator; story-writer (optional line) | Hook strip at thumbnail size: a muted viewer can name "tail bounty" by 2 s. |
| F9 | 00:17.80-00:19.20 / f534-f576 | MINOR | f560. A "TAILS TODAY 20,000+" board appears in the crew phase. SCRIPT source 3: the crews were paid per rat, and tail proof came with the public bounty. The board pre-empts "just bring us the tail as proof" (26.18), which is the rule change that enabled the cheating. The captions "twenty / thousand" sit over the board's lower border. | Loosens the cause and effect for attentive viewers. | Relabel the board "RATS TODAY" and keep the caption off the board edge. | animator (prop text) | Still f560. |
| F10 | 00:26.07-00:26.80 / f782-f803; 00:46.17-00:46.50 / f1385-f1395 | MINOR | Strip f770-f817: the dolly passes through a crowd member's hat for 7 frames of blurred yellow. Kit cuts.json detects "cuts" at 26.067 and 26.30, which are not in the shots.json planned list. The stamp block then covers the official's face for about 0.5 s. At 46.2-46.5 the camera skims the RATS sign: the post and board fill about 60% of the frame. | Two jarring flashes and a hidden face. | Route the dolly over or around the crowd. Place the stamp beside the face (x 0.55-0.75). Move the crane path off the sign post. | animator | Strips f770-f805 and f1380-f1400. |
| F11 | whole voice track | MINOR | Energy gaps on productions/tracka-proto1/audio/stem_voice.wav: 16 gaps of 0.25 s or more at -40 dB (12 at -50 dB) in 58.7 s, longest 0.44 s (0.40 s at -50 dB). Profile: 0-8 per minute, none over 0.5 s, most under 0.4 s. VOICE.md's "none over 0.25 s" comes from words.json timestamps, not from the waveform. | The read is slightly more stop-start than the reference's continuous run. It does not hurt comprehension. | Tighten acoustic gaps over 0.25 s to about 0.18-0.22 s, measuring on the waveform. | audio-director | Energy-based gap count on the new stem. |
| F12 | whole video | MINOR | Caption centre y measured at 60.4% (p10-p90 60.2-61.0%); the guide says 70.5%. Onsets are a median 0.046 s before words.json (about at the acoustic onset by whisper); the guide says about 0.13 s before. BRIEF and PICTURE_NOTES chose 60% and a 0.065 s lead; SCRIPT and STORYBOARD said 4 frames. | Minor style drift. 60% is defensible against UI overlap. | Keep 60% if intended. Set the lead to 4 frames, as scripted. | producer (decision), animator | Caption-change detection vs words.json: median lead about 0.13 s. |
| F13 | 00:41.30-00:42.20 / f1239-f1266 | MINOR | Strip f1225-f1272. "set the rat free" shows an open, empty cage; no rat leaves. | The action named by the line is missing. | Show the rat dashing out (80 px or more) on "free" (41.68). | animator | Strip f1239-f1266. |
| F14 | 00:54.13-00:55.90 / f1624-f1677 | MINOR | f1640, f1668, strip f1618-f1635. The steam puff (cues 55.13) renders as a white stack of discs above the inspector and reads as plates or coins. Both faces are cropped by the frame edges. The purple-flood pop at 54.04 comes about 0.1-0.15 s before the flood (f1624-1629). | A small readability and polish loss at the consequence beat. | Use a cloud-shaped puff over the official. Frame both heads fully. Move the pop to 54.17. | animator; audio-director | Stills f1640 and f1668; stem onset. |
| F15 | 00:06.34 and 00:07.17-00:07.77; 00:10.00-00:10.50 | MINOR | cues.md: the dive whoosh (6.05-6.59) plays before the cut (6.6), while the visible plunge through the grate (f215-f233) is silent. The official's shocked face is at the top edge (top 12%) at f300-f315. | Small sync and staging slips. | Add a whoosh tail at about 7.2 (ducked under the words). Tilt down at f300. | audio-director; animator | Stem onset; still f300. |

## What works (keep)
- An accurate story: every narrated claim matches the SCRIPT sources, and the caveats are honoured (no 1903-plague causation claim, "reported" for the farms, "over twenty thousand" with no date).
- An on-model Track A look: round heads, constant ink outline, costume torsos, thin limbs, four distinct lit sets (ochre street, warm office, teal sewer, dusk farm), and expression swaps on the beat.
- Good structural markers: voice and caption on f0, no intro or outro, the twist at about 50%, a deadpan end hold, and the rat at the counter at both ends.
- Clean technical delivery: target loudness, no clipping, captions error-free wherever sampled, and A/V lengths that match.

## Change of opinion after reading producer files (SCRIPT, BRIEF, STORYBOARD, PICTURE_NOTES, shots.json, audio/cues.md, voice/VOICE.md, qa/report.md, platform/platform.json)
- F1 confirmed and sharpened: the dome is the planned straw pile, and the planned six-rat litter did not render visibly.
- F5 changed from "possibly deliberate" to a defect: BRIEF requires a continuous bed, and stem_music has a hole at the section change.
- F4 is new. I found it by checking cues.md against the frames after reading the producer files. It is raised to MAJOR by the profile's 100 ms rule.
- F12 downgraded in weight: 60% y and the small lead are deliberate production choices. They stay MINOR as style drift.
- F8 clarified: the frame-0 "tailless rat" question and the shot-1 sign were planned but do not read.
- F9 confirmed by SCRIPT source 3 (the crews were paid per rat).
- F11 kept: the producer's "none over 0.25 s" is a words.json metric. The acoustic gaps on the producer's own stem are longer.
- F10: PICTURE_NOTES lists f782 as inside shot 14, so the hat pass-through is unplanned. It stays MINOR.
- No TECH_REPORT.md exists for this production. I read qa/report.md and platform.json instead.

## What I inspected
- out/tracka-proto1/final.mp4. ffprobe metadata. Kit contact sheets sheet_000-011 (6 fps, all 355 samples, 0-59.17 s), hook_strip.jpg (every frame f0-f89), loudness.png/json, cuts.json, stills/.
- Every-frame strips: f112-f147, f770-f817, f788-f799, f930-f977, f1070-f1141, f1196-f1213, f1225-f1272, f1618-f1635.
- Full-res frames: f0, 30, 60, 69, 120, 125, 130, 150, 165, 185, 225, 230, 290, 300, 400, 500, 560, 740, 760, 780-795, 860, 905, 925, 938, 945, 955, 1005, 1030, 1045, 1090, 1100-1180, 1245, 1262, 1290, 1340, 1385, 1395, 1410, 1430-1475, 1500, 1590, 1640, 1660, 1668, 1690, 1700, 1720, 1745, 1755, 1765, 1774. Zone overlays at 12/56/66/80% height and the right column at x 0.85.
- My own scans: a frame difference of all 1775 frames (static spans, jumps), caption-band change detection against the transcript and words.json, caption centre y.
- Audio: an extracted 48 kHz WAV. ebur128, astats, silencedetect. 20 and 50 ms RMS envelopes. Gap levels. Low-band and high-band onset detection. Producer stems (voice, music, sfx) for the 33.9 s hole, the pause count and the SFX onsets.
- Transcript: review/kit/transcript.json, which I generated with faster-whisper small (212 words, word times). The kit's own transcript step had failed on a PyAV error.
- Producer files listed in the section above, plus the critic brief and profile, the rubric, the Track A STYLE_GUIDE and VOICE_PROFILE, and breakdowns 7xS87iActkU and i4hYq1oSXTg.

## What I could not do
- **I cannot hear audio.** Timbre, emphasis, emotion, pronunciation beyond transcription, SFX identity and music character are UNVERIFIED. I used these proxies instead: the loudness timeline, word timing and confidence, energy gaps, onset detection and the stems.
- I did not watch at real-time playback speed. Motion was judged from frame strips, which cover every frame only in the ranges listed. Other spans were seen at 6 fps.
- I did not view the export under real YouTube or TikTok overlays on a phone. UI zones are approximated by the platform overlay and the 12/20% and right-column guides.
- Whisper-small word times carry about 50-100 ms of error, so caption sync was checked mainly against words.json.
- I did not re-fetch the three source URLs in SCRIPT.md. The factual check compares the narration with SCRIPT.md's claim table and with my own knowledge of Vann's account, so source content drift is UNVERIFIED.
- Font identity was not verified.
- The captions-off render (out/tracka-proto1/nocap.mp4) was started but is not present, so I could not inspect any frame without captions.

## Re-review instructions (for the next round)
Re-inspect F1-F4 with the verification methods above. Then scan the whole new export for regressions: rebuild all kit sheets, check every crossfade (151-159, 369-377, 577-585, 1065-1073, 1306-1314, 1472-1480, 1559-1567) for blank or sky-only frames, re-run caption-band and UI-zone checks on every shot midpoint, and re-measure loudness and the 33.6-34.4 RMS.
