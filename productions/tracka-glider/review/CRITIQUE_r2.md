VERDICT: REVISE

# CRITIQUE r2 (re-review): tracka-glider, "The Jet That Ran Out of Fuel"

Reviewer: independent final critic, 2026-12-07. Export: `out/tracka-glider/final.mp4` (full re-render; 1080x1920, 30 fps, 1870 frames, 62.33 s). Previous review: `review/CRITIQUE.md` (2 blockers, 5 majors, 11 minors).
Timestamps: mm:ss.ff, where ff = hundredths of a second; [f###] = frame index at 30 fps.
Fixes claimed by the coordinator:
- B1: double-sided jet materials, and the turbine shot f774-f832 restaged.
- B2: the slip demo f1307-f1400 "settles broadside by f1333 and holds".
- M2: the final face moved above the caption band.

## Result per changed section
| id | was | status now | evidence |
|---|---|---|---|
| B1 turbine shot 00:25.80-00:27.73 [f774-f832] | blocker | **FIXED** | 15 fps strip of 25.70-27.90 s and a phone-size frame at 27.4 s. Static under-belly view with no camera roll. The belly and an attached nacelle fill the top of the frame. The hatch drops at 26.23-26.50, then a four-blade turbine unfolds and spins at y about 0.25-0.40, about 300+ px wide on a 1080 frame, clear of the caption band at every frame. No floating engines and no stray lines. The beat reads without sound. |
| B2 slip demo 00:43.57-00:46.60 [f1307-f1399] | blocker | **NOT FIXED: still a blocker** (see below) | 7.5 fps strip of 43.57-46.67 s; full-resolution crops at 43.65, 44.1, 44.6, 45.5 and 46.3 s. |
| M2 final face 01:01.07-01:02.33 [f1832-f1869] | major | **FIXED** | Kit_r2 `sheet_012` and an every-frame strip of 60.90-61.13 s. The marshal's face sits at y about 0.30-0.40 and the captions ("gathered/beside/it") fall on his legs. |
| M1 jet surfaces outline-only (all jet shots) | major | **PARTLY FIXED (major remains)** | Wings and the rear-view fin are now filled (35.6 s, 51.4 s: wings are solid bars and the engines hang from them). In side views the fin is still an empty outline (leading edge, trailing edge and tip lines, with sky visible inside): zoom at 10.0 s (apron 00:08.37-00:11.67) and the 46.3 s crop (slip, 00:45.40-00:46.60). The jet still reads as a jet: major, not blocker. |

### B2 detail (remaining blocker)
- The blue wind arrows are screen-anchored (identical position and size in every frame of the shot) and now point LEFT. The yellow travel arrow still points RIGHT.
- The camera arc still runs: the foreground runway slides out of frame between 43.57 and 44.37 s, and the hills shift.
- On screen, the jet goes through three poses:
  - 43.57-43.97 [f1307-f1319]: nose-left, with the arrows striking its tail.
  - 44.37-44.77 [f1331-f1343]: nose-on, broadside to the arrows. This is correct, but lasts only about 0.4-0.5 s, on "sideways"/"and".
  - From 45.03 s it keeps rotating; from 45.43 s [f1363] to the end of the shot [f1399] it is side-on, nose-right, with the arrows striking its NOSE.
- So during "and the air pushes against it like a brake" (44.70-46.30 s spoken), the picture shows a jet flying nose-first into a headwind, which is normal flight. Across the shot it shows a 180-degree turn-around from tail-to-wind to nose-to-wind, not a sideways attitude.
- Compared with r1, the force direction now agrees with "brake". The picture still contradicts "turn the plane sideways" during the braking clause, on the video's only explanation of the slip. A viewer can come away thinking the crew turned the jet around into the wind. The described "holds broadside from f1333" is not what the export shows.
- Correction (animator): from f1333 to f1399, stop the camera arc (freeze the camera at its f1333 position) and keep the jet's on-screen pose nose-on, fuselage along the view axis, so the left-pointing arrows press on its flank and the yellow arrow shows it sliding sideways to the right. A slight drift is fine.
- Verification: three.js stills at f1340, f1370, f1395 must all show the nose-on pose with the arrows on the flank. Then a shot-local rerender plus boundary stills at f1306/f1307 and f1399/f1400. The critic rechecks f1307-f1399 every frame.

## Regression scan (whole video)
- **Picture diff:** I diffed every tile of the r1 kit sheets against the r2 kit sheets (375 tiles at 6 fps, covering 00:00.00-01:02.33).
  - The mean difference exceeds the noise level only in the three targeted spans: 25.83-27.67, 43.50-46.50 and 61.00-62.17 s.
  - Local pixel changes appear only in jet shots (hook, apron, Gimli turn, too-high, sink, gear, nose, collapse), consistent with the material change.
  - Non-jet shots are unchanged within JPEG noise (max tile diff of 25 or less). The exceptions are three cut-boundary tiles (8.33, 43.50, 61.00 s), which I checked frame by frame: they are sampling or rounding differences at unchanged cuts, with no visual fault.
  - The engine close-up (20.8-22.3 s) is bit-identical.
- **Jet shots** viewed in kit_r2 sheets 000, 007, 010 and 012, plus phone-size frames at 0.5, 10.0, 27.4, 35.6, 37.5, 47.5, 49.9, 51.4 and 53.5 s. No new artifacts. The jet now reads better in the Gimli turn (filled wings) and in the gear shot.
- **Cuts:** identical to r1 (22 detected cuts at the same times). No black frames (min mean luma 68 at 24.07 s, unchanged). No static span of 0.5 s or more outside the caption band.
- **Captions:** re-measured on all 1870 frames. Centre y 60.8%, a caption on frame 0, onsets median +0.03 s against word onsets. Unchanged; none covers the final face now.
- **Audio:** bit-identical to r1. A sample-by-sample comparison of the 16 kHz mono decode gave max abs diff 0. Audio findings M5, m3, m8 and m9 are therefore unchanged, and so is the transcript (216 words).

## Open findings after r2 (unchanged unless noted)
- **Blocker:** B2 (above).
- **Majors (listed only; not required under FINISH):**
  - M1 (partly fixed: side-view fin outline-only at 00:08.37-00:11.67 and 00:45.40-00:46.60).
  - M3: the jet is never in the race payoff, 00:58.57-01:02.33.
  - M4: floating hand at 00:03.80; dipstick moves itself at 00:13.63; captain idle on "forward slip" at 00:39.10.
  - M5: nose-collapse SFX at 00:52.24 against the visual at 00:52.47-00:52.60; tyre chirp at 00:48.84 while airborne.
- **Minors:** m1-m11 as in `CRITIQUE.md`. None is changed by this render, apart from m7 (marshal resembles the fueler), which still applies.

## Rubric (r2)
| Item | r1 | r2 | Note |
|---|---|---|---|
| hook | 4 | 4 | unchanged |
| promise_payoff | 4 | 4 | final face now visible (M2 fixed); jet still absent from the payoff (M3) |
| story_logic | 4 | 4 | turbine beat restored; slip mechanism still muddled |
| pacing | 4 | 4 | unchanged |
| originality | 3 | 3 | unchanged |
| visual_storytelling | 3 | 3 | B1 fixed, B2 remains |
| character_acting | 3 | 3 | unchanged (M4) |
| voice_delivery | 4 | 4 | audio identical |
| sound_design | 3 | 3 | audio identical (M5) |
| caption_readability | 3 | 3 | M2 fixed; placement and timing still differ from the guide |

Editorial mean 3.5. Style fidelity 3. Domain (stickman): staging 2 to 3; others unchanged (poses 3, continuity 3, acting 3, comedic timing 3, visual clarity 3). Scores aid review only; they are not predictions of views or retention.

## What I re-inspected
- New kit `review/kit_r2/`: sheets 000-012 (the tile diff covered all of them; sheets 000, 007, 010 and 012 viewed in full), `cuts.json`. Transcript not regenerated, because the audio is bit-identical.
- Every-frame strips:
  - 08.23-08.50 s, 43.40-43.67 s, 60.90-61.17 s (cut boundaries).
- Dense strips:
  - 25.70-27.90 s at 15 fps (turbine);
  - 43.57-46.67 s at 7.5 fps (slip), plus full-resolution crops at 43.65/44.1/44.6/45.5/46.3 s.
- Fin zoom at 10.0 s.
- Whole-file scans: caption sync, motion/black-frame scan, audio comparison against r1.

## What I could not inspect
I cannot hear audio; the audio is unchanged from r1, so the r1 proxies stand. I did not view every frame individually outside the strips listed. Not checked on a physical phone.
