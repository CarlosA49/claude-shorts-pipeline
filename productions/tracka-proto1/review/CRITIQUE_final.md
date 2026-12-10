VERDICT: PASS

# Final critique: tracka-proto1 "The Bounty That Bred Rats" (out/tracka-proto1/final.mp4)
Independent critic, stickman profile (Track A), final publication check, 2026-12-06. Timestamps are mm:ss.ff; frames are 0-based at 30 fps.
Export probed: h264 1080x1920 (not 1440x2560), 30/1 fps, 1775 frames, 59.167 s; AAC 48 kHz stereo; -14.1 LUFS, true peak -2.4 dBFS, LRA 2.7 LU.
Pre-reading notes: `review/INITIAL_JUDGMENT_final.md`. Evidence: `review/kit_final/`, `review/final_evidence/`.

## 1. Verdict
**PASS. No publication blockers.** The story is clear and every beat is present: hook, sewers, plague fear, paid crews, open bounty with tail proof, tailless rats, the incentive, rat farms, cancellation, punchline, and the callback to frame 0. Captions are readable everywhere. There are no glitchy frames.
- The audio is bit-identical to round 2 (max sample difference 0.0), so the round-2 audio checks still hold.
- A whole-export frame diff against the round-2 export (`earlier_versions/TrackA_round2_2026-12-05_2215.mp4`) shows picture changes only in the intended spans: f78-87, f300-320, f789-801, f1212, f1473-1498, f1589-1616 and f1661-1675, plus the long-word caption cards. Everything else is unchanged (mean diff under 1.0).

## 2. Changed spots and round-2 minors
- **f290-320 (00:09.67-00:10.67), shot 5:** fine. The sunlit wood foreground holds through f300-f316 with no pop at the f299/f300 boundary. Round 2 flipped to a purple foreground at f300 (`final_evidence/shot5_f290_322.jpg`, rows A and B). Not blocking.
- **f200-220 (00:06.67-00:07.33), boots to the grate:** fine. Changes against round 2 are below visibility (diff 0.4-0.9). The boot cards walk smoothly onto the grate (`final_evidence/f200_220.jpg`). Not blocking.
- **f1470-1520 (00:49.00-00:50.67), tail heap:** fine. In the every-frame strip f1472-1506 the heap shape differs only slightly from round 2, with no flicker, no pop and the same motion cadence (`tailheap_ef_1472_1503.jpg`, `tailheap_1470_1520.jpg`). Not blocking.
- **Side effects of the quantized-draw fix elsewhere:** fine.
  - The hook coin (f78-87) and the stamp coins (f789-801) differ only slightly in position.
  - The CANCELLED stamp now lands at f1595 (53.17 s) instead of f1597. That puts it 0.02 s ahead of the slam SFX (53.19 s), tighter sync than round 2.
  - The big stamp (00:52.80-00:54.00) and the steam puff (00:55.40-00:55.80) now animate on twos (see M4). Not blocking.
- **Long-word captions:** fine. "government" (f41-51, f701-711), "officials", "something", "catcher's", "snipped", "inspectors" and "cancelled" all fit inside x 0.06-0.85. That keeps them clear of the right button column, with no clipping and the outline intact. The longest words shrink to about 80% of the normal glyph height, which still reads at phone size (`final_evidence/caps_A.jpg`, final vs round 2). Not blocking.
- **R2-1** (00:41.30-00:41.57, released rat starts outside the cage): unchanged, issue, not blocking.
- **R2-2** (00:04.57-00:04.67, crane grazes the awning): unchanged (diff under 0.7), issue, not blocking.
- **R2-3** (00:08.33-00:09.50 and 00:37.83-00:38.70, rats tiny on the sewer highway and in the cages): unchanged, issue, not blocking.

## 3. Style conformance (research/track-a/STYLE_GUIDE.md sections Story, Pacing, Visual, Captions, Audio, Do/Don't; VOICE_PROFILE.md)
| Area | Guide target | What the video does | Match? | Affects the result materially? |
|---|---|---|---|---|
| Visuals | Round-headed flat characters with ink outline, thin limbs and costume torsos, in lit 3D sets (one per beat); saturated complementary colour; DOF on macros; diegetic prop text only | Office, street counter, sewer and straw-farm sets, each lit for mood. Constant ink weight. DOF on the macros (jar 00:56.0, coin 00:39.0). Text only on props ("1 CENT PER TAIL", "OPEN TO ALL", "TAILS TODAY", "RATS", CANCELLED). Card rats are flat-shaded beside the toon-lit people. The spyglass POV uses a flat black vignette (00:30.0-00:31.2). | MATCH | No |
| Animation / character movement | Face swaps of 3-6 frames, lean/scale, 2D effect overlays (steam, colour flood, sweat); camera never locked more than 1-2 s; whips, dives, snap zoom on the final beat | Sweat drops (00:05.5), green plague flood (00:11.7), "?" marks (00:28.0), purple flood (00:54.1), steam (00:55.4). Dive through the grate (00:07.2-00:07.7). Final snap zoom (00:58.0). The camera always moves. The bodies mostly stand and pose, with little limb acting. | MATCH (bodies a little stiff) | No |
| Storytelling | Hook: a specific odd act with a number from 0.0 s ("He + act" or "If you"). Twist at about 55%. Doubting or deadpan authority figure. Plant and payoff. Stop on the last word over a deadpan image | Hook is date-first: "In 1902 the French government in Hanoi paid one cent for every rat tail…", with the odd act and the number clear by about 3.7 s. Not one of the templates. Escalation to 27 s. Twist 27.9-38 s (47-64%): tailless rats, then "a dead rat pays once…". Farms 43-49 s; cancellation 52-56 s. Punchline is the final clause, 56.0-58.7 s. The snap zoom returns to the frame-0 counter and rat. Deadpan official and inspector. | MATCH; hook template DEVIATION | No (the core rule, a specific odd act plus a number with no explanation, is met) |
| Voice delivery | 3.3-3.8 words/s; 0-8 pauses over 0.25 s per minute; none over 0.5 s; steady rate | 3.61 words/s; first word at 0.00 s. words.json: longest gap 0.21 s. The voice-stem energy gaps (round-2 measure, audio unchanged) are 14 of 0.25 s or more, longest 0.42 s, none over 0.5 s. Emphasis and timbre UNVERIFIED (not heard). | MATCH by word timing; slight DEVIATION by acoustic gaps | No |
| Captions | One word, centre y 70.5%, about 4.2-4.4% glyph height, 0.13-0.14 s lead, heavy rounded sans, white with black outline, instant swap, never moves | One word, lowercase, white with black outline, instant swap, fixed position. Centre y about 60% (moved up on purpose for YouTube UI safety). Glyph about 5% (long words about 4%). Lead 0.065 s. | DEVIATION (y, lead, size) | No (deliberate; captions still appear before the word) |
| Sound / music | -14 LUFS, true peak about -2, LRA 2-3 LU; bed 15-20 dB under the voice; hits and pops on actions | -14.1 LUFS, -2.4 dBFS, 2.7 LU. Music a median 14.8 dB under the voice. Thud at 00:26.43 on the stamp impact; snip at 00:40.30; CANCELLED slam at 00:53.19. The three key lines are deliberately left without SFX. Not heard. | MATCH | No |
| Pacing | New set-piece every 2-4 s, linked by camera moves; 8-frame dissolves at location changes; cuts on word starts; 2.3-23 cuts/min; no hard cut in the first 5 s (deep samples) | 26.4 cuts/min, median shot 2.1 s, seven clean dissolves at set changes. First hard cut at 00:02.33 (f70). | DEVIATION (slightly above the cut-rate range; uses more hard cuts than camera-linked changes) | No (the rate of change fits the 2-4 s set-piece rule; reads brisk, not choppy) |

Rubric (workflow/rubric.json, review aid only): the round-2 scores stand. Editorial mean 3.7, all items 3 or higher; style fidelity 4; technical all PASS. No score changes, because the only edits are a fixed render pop, quantized prop poses and fitted long captions.

## 4. Minors (all NON-BLOCKING; listed, not to be fixed for this release)
| id | time (mm:ss.ff) / frames | severity | evidence | audience impact | correction (next time) | role | verification |
|---|---|---|---|---|---|---|---|
| M1 (R2-1) | 00:41.30-00:41.57 / f1239-1247 | minor | kit_round2/evidence/cage.jpg; span unchanged (diff 0.4) | Released rat seems to hop back into the door before running | Start the rat behind the bars; cross the threshold on "free" | animator | Every-frame strip f1239-1266 |
| M2 (R2-2) | 00:04.57-00:04.67 / f137-140 | minor | kit_round2/evidence/crane.jpg; unchanged | Brief "lens inside the set" band | Start the rise about 6 frames earlier or shorten the awning | animator | Strip f130-150 |
| M3 (R2-3) | 00:08.33-00:09.50; 00:37.83-00:38.70 | minor | kit_final sheet_001, sheet_007 | Rats read as specks; the lines lean on the caption | Lead rats 80 px or larger near the lens; light the cage interiors | animator | 200 px thumbnail of the midpoints |
| M4 (new) | 00:52.80-00:54.00 / f1584-1620; 00:55.40-00:55.80 / f1662-1674 | minor | Motion-cadence scan: frame-to-frame motion alternates high/low in the final but is even in round 2; `cancelled_ef_1593_1606.jpg` | The stamp lift and steam puff move on twos while the camera moves on ones. Reads as cartoon "twos", not a glitch | If smooth motion is wanted, quantize these keys at 30 steps | animator | Motion-cadence scan over those spans |
| M5 (F6) | 00:32.53-00:35.50 / f976-1065 | minor | kit_final sheet_006 | Dead rat sits in the like/comment column | Move it to x 0.55-0.75 | animator | Platform overlay f1000-1060 |
| M6 (F14) | 00:54.13-00:55.90 / f1624-1677 | minor | `final_evidence/f1655_1678.jpg` | Two-shot faces cropped at the edges; the steam reads as a stack of plates | Hold framing on both heads; use a cloud-shaped puff | animator | Stills f1640, f1668 |
| M7 (F9) | 00:17.80-00:19.20 / f534-576 | minor | kit_final sheet_003 | "TAILS TODAY" pre-empts the tail rule; the caption touches the board rule | Relabel "RATS TODAY"; lift the board 8-10% | animator | Still f560 |
| M8 (F10) | 00:25.97-00:26.30; 00:46.17-00:46.50 | minor | kit_final sheet_005, sheet_009 | Short hat pass-through and sign skim | Re-path the dolly and crane | animator | Strips f770-805, f1380-1400 |

## What I inspected
- **Probe and loudness.** ffprobe and ebur128 on the export.
- **Review kit** (`review/kit_final/`, via tools/review_kit.py). I viewed all 12 contact sheets (the whole video at 6 fps), the every-frame hook strip (f0-89) and loudness.png. cuts.json lists 23 detected cuts.
- **Diffs against the round-2 export.**
  - Picture: every frame (1775), with the caption band masked and measured separately.
  - Audio: sample-level diff.
  - Motion cadence: frame-to-frame motion over the whole video, comparing both exports.
- **Every-frame or dense strips, both exports** (`review/final_evidence/`): f290-322, f1470-1518, f76-88, f788-801, f1589-1616, f1593-1606 (every frame) and f1655-1678. Final only: f200-220 and f1472-1506 (every frame).
- **Caption-band crops at full resolution**, final vs round 2: f46, 330, 706, 840, 862, 998, 1215, 1327, 1500, 1506, 1510, 1600.
- **Word timing.** words.json gaps and rate.
- **Guides.** STYLE_GUIDE.md lines 6-69 and VOICE_PROFILE.md.
- **Producer notes, read after the initial judgment.** PICTURE_NOTES.md "Round 3 fixes". It matches what I measured; no change of opinion.

## What I could not do
- I cannot hear audio. Emphasis, timbre and the character of the SFX and music are unverified. My proxies: the audio is bit-identical to round 2, plus round-2 stem analysis, loudness and word timings.
- The kit's transcript step failed again (PyAV `metadata_errors`). Because the audio is unchanged, I relied on words.json and the round-2 transcript.
- No real-time viewing and no real phone UI overlays. The technical checks (short_qa, platform_check, caption_zone) were not repeated, as instructed.
