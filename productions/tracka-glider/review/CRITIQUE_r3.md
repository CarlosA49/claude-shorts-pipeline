VERDICT: PASS

# CRITIQUE r3 (targeted recheck): tracka-glider, "The Jet That Ran Out of Fuel"

- Reviewer: independent final critic. Mode: FINISH, so only blockers are required; majors and minors are listed but not required.
- Export: `out/tracka-glider/final.mp4`, written 2026-12-07 13:03 (`produce_run6.log`). Specs: 1080x1920, 30 fps, 1870 frames, 62.33 s, h264 + AAC.
- Run 6 re-rendered only chunk 01200-01499. The other chunks were kept from runs 4 and 5, which came after r2. Those runs carry the "filled wings/fin" change, so I scanned the whole export, not just the slip shot.
- Notation: timestamps are mm:ss.ff (ff = hundredths of a second); [f####] = frame index at 30 fps.

## B2: slip demo 00:43.57-00:46.60 [f1307-f1399]. FIXED

I inspected every frame from f1300 to f1410 (sheets `kit_r3/slip_a.jpg` to `slip_e.jpg`), plus full-resolution frames f1307, f1331, f1340, f1370, f1385-f1387, f1395 and f1399. I checked them against `voice/words.json`.

| span | words (onset) | picture |
|---|---|---|
| f1300-f1306 | "window:" / "turn" (43.55 s) | Car shot, unchanged. Clean cut at f1307. |
| f1307-f1315 | "turn the plane" | Top-down view of a vertical runway. The jet points nose-right, along the yellow travel arrow. The blue airflow arrows come from the right and strike its nose. This is the "before" state: normal flight. |
| f1316-f1331 | "plane sideways" (44.04 s) | The jet yaws smoothly counter-clockwise, about 65 degrees, with no pops. The yellow travel arrow keeps pointing right. |
| f1331-f1399 | "and the air pushes against it like a brake, so" (44.66-46.68 s) | The jet holds the yawed pose for the whole braking clause. It points up the frame while travelling right. The airflow arrows stream in and press on its right flank and right wing. |
| f1400 | "so"/"it" | Clean cut to the side-view glide with the speed gauge, unchanged. |

- The picture now says "turned sideways, air pushes on its side" at exactly the words that say it. The r2 contradiction (the jet ending nose-into-the-wind) is gone.
- Geometry is clean: the wings, stabilisers and fin are filled. The asymmetric wing angles are correct for a swept wing in yaw.
- Captions (y about 0.58-0.64) sit on the asphalt below the jet. The closest point is the tail tip, about 60 px above the caption top. No collisions.
- The largest frame-to-frame difference in the shot is 9.3 (luma mean, 54x96 proxy). There are no pops apart from the arrow-stream cycling, which is intended.

## Regression scan (whole video)

**Tile diff.** I built a new kit, `review/kit_r3/kit/` (6 fps sheets, 374 tiles), and diffed every tile against `kit_r2`.
- Changes appear only in jet shots: hook 0-1.2 s, apron 8.3-11.7 s, turbine 25.8-27.7 s, Gimli turn 34.7-36.7 s, too-high 36.8-39.0 s, slip, gauge glide 46.8-48.7 s, gear/nose 49-55.3 s, and stop 55.5-57.7 s. All of these are consistent with the fill change.
- I viewed the changed shots side by side in `kit_r3/diff_r2_top_r3_bottom.jpg` and `kit_r3/diff2_r2_top_r3_bottom.jpg`, plus full-resolution f300, f1065 and f1535 (`kit_r3/jets_f300_f1065_f1535.jpg`).
- Every change is an improvement: the fins are now solid grey and the wings solid cream. **M1 is fixed**: the apron side-view fin is filled, and the slip side view no longer exists.
- No new artefacts.

**Black frames and pops.**
- Every frame scanned. Minimum mean luma is 64 at f722 (24.07 s), as in r2.
- The two single-step candidates, f872 and f953, are the existing cockpit/dream dissolves. Their tiles are unchanged against r2.

**Cuts.** 23 detected. The new entry at 46.67 s is the existing slip-to-gauge cut, now detectable because the top-down shot differs more from the next shot. No timing change.

**Audio.**
- `loudness.json` is byte-identical to r2 (md5 7d106cfc...), and `audio/mix.wav` is unchanged since 2026-12-06.
- The audio track runs 62.333 s, matching the picture. Audio is intact.
- I cannot hear audio. The loudness timeline identity is my proxy, and the r1 transcript and word-timing proxies stand.

## New findings (none is a blocker)

| id | timestamp | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| M6 | 00:43.57-00:46.63 [f1307-f1399] | major | `kit_r3/threshold_1385_1387.png`: the runway threshold bars vanish at f1386 and break into horizontal bands at f1387. In the threshold area, 19 of 93 frames lose more than 20% of their marking pixels (worst: f1313, f1315, f1324, f1386). Edge lines and centreline dashes drop out in about 14 frames (e.g. f1309, f1387, f1399). This is coplanar z-fighting in the new top-down view. | The lower third of the frame shimmers during the explanation shot. The jet, arrows and caption are stable in every frame, so the meaning is intact. The bars sit at y 0.72-0.86, which is mostly behind the Shorts title/UI overlay. | If anything is re-rendered: lift the marking meshes a few cm above the asphalt, or give them `polygonOffset` (factor -1, units -4), or set `depthWrite:false` + `renderOrder`. Tighten the camera near/far for this shot. This is a shot-local rerender of chunk 1200-1499 only. | animator | Every-frame bright-pixel count over the threshold crop f1307-f1399: no frame below 80% of the median. |
| m12 | 00:43.57-00:46.63 | minor | `kit_r3/full_1307_1331_1386_1399.jpg` | The travel arrow points across the runway and the yawed nose points along it. In a real slip, the track follows the runway and the nose points off it. Only a careful viewer notices. | none (FINISH) | animator | n/a |
| m13 | 00:43.57-00:46.63 | minor | Same frames | The small light-blue up and down arrows on the runway centreline have no stated meaning next to the force arrows. | none (FINISH) | animator | n/a |

## Open findings after r3

- **Blockers:** none. B1 was fixed in r2, and B2 is fixed now.
- **Majors** (listed only, not required under FINISH):
  - M3: the jet is absent from the race payoff.
  - M4: floating hand at 00:03.80; the dipstick moves by itself at 00:13.63; the captain is idle at 00:39.10.
  - M5: the nose-collapse SFX is early (00:52.24 against the visual at 00:52.47); a tyre chirp plays while airborne (00:48.84).
  - M6: runway z-fighting (new).
  - M1 and M2 are fixed.
- **Minors:** m1-m11 as in `CRITIQUE.md`, plus m12 and m13.
- This makes four open majors. Under the profile's "three or more majors: revise" rule, this would normally be REVISE. I return PASS only because the coordinator's FINISH direction makes only blockers binding. If FINISH is lifted, treat this as REVISE.

## Rubric (r3)

| Item | r2 | r3 | Note |
|---|---|---|---|
| hook | 4 | 4 | unchanged |
| promise_payoff | 4 | 4 | unchanged (M3) |
| story_logic | 4 | 4 | The slip mechanism is now followable. The runway geometry (m12) is a loose detail. |
| pacing | 4 | 4 | unchanged |
| originality | 3 | 3 | unchanged |
| visual_storytelling | 3 | 4 | Turbine and slip beats now illustrate their lines. The vector arrows add the force direction beyond the narration. M3/M4 hold it below 5. |
| character_acting | 3 | 3 | unchanged (M4) |
| voice_delivery | 4 | 4 | audio identical |
| sound_design | 3 | 3 | audio identical (M5) |
| caption_readability | 3 | 3 | unchanged; no collisions in the new shot |

- Editorial mean: 3.6.
- Domain (stickman): staging 3 (was 2-3), render quality 3 (M6). Other domain scores unchanged.
- Scores aid review only; they are not predictions of views or retention.

## What I inspected

- Every frame f1300-f1410: `review/kit_r3/slip/f1300.png`-`f1410.png`, tiled in `slip_a.jpg` to `slip_e.jpg`.
- Full-resolution frames: `review/kit_r3/full/` (f300, f1065, f1307, f1331, f1340, f1370, f1385, f1386, f1387, f1395, f1399, f1535).
- Whole-video kit `review/kit_r3/kit/` (sheets 000-012, cuts.json, loudness.json), tile-diffed against `kit_r2`.
- An every-frame luma and pop scan of all 1870 frames, and an every-frame marking and edge-line dropout measurement over f1307-f1399.
- `voice/words.json` for slip timing.

## What I could not inspect

- I cannot hear audio; loudness identity is the proxy.
- No transcript was regenerated, because the audio is unchanged.
- Not viewed on a physical phone.
- Outside f1300-f1410, the jet crops and the pop frames, I did not view frames individually. Those spans were covered by the tile diff at 6 fps and the every-frame numeric scans.
