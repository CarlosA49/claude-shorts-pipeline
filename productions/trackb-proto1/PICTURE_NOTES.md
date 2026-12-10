# PICTURE_NOTES: The Late Book (trackb-proto1)

Picture build status: scene exported, stills reviewed at every shot midpoint and every cut frame -1/0/+1. No full render yet (by instruction).

## Files
- Scene script: `productions/trackb-proto1/scene.py` (65 shots, compiled from anchor phrases in `voice/words.json`; every shot start snaps to the 30 fps grid so cuts land on the same frame at 30 and 60 fps). `scene.blend` saved next to it.
- Export: `public/trackb-proto1/scene.glb` (about 21 MB), `camera.json` (per-frame camera at 60 fps, per-shot lighting looks, overlays, flashes), `words.json` (copied from voice/).
- Composition: `src/videos/trackb/TrackB.tsx` (`TrackB30` 2509 frames at 30 fps, `TrackB60` 5018 frames at 60 fps, registered in `src/Root.tsx`). `production.json` vars.frames = 2509.
- QA tables: `shots_30.json`, `shots_60.json` (shot frame ranges plus `planned` flash frames).
- Review: `review/stills_sheet_a.jpg` (shots 1-33 midpoints), `review/stills_sheet_b.jpg` (34-65), full still set in `out/trackb-proto1/final/` (m_ = midpoints, c_ = cut frames a-1, a, a+1, r_ = re-checks of shots 23, 62, 64, 65 after the last export).
- Stills helper: `scripts/trackb-stills.mjs <prefix> <frames> [scale]` (bundles a trimmed public folder, about 2.5 s per still).
- Framing log: `out/trackb-proto1/export.txt` (the `--check` table: projected face and key-prop positions per shot midpoint).

## Intentional cuts and effects (for QA)
- All 64 cuts are hard cuts (no crossfades, no fades). The shot table below is the complete cut list (a = first frame of the shot).
- Planned flash frames (white overlay, one frame at 30 fps, two at 60 fps): 30 fps f1287 (t 42.9 s, "DAY 10" hit) and f2457 (t 81.89 s, the "DUE 26" stamp); 60 fps f2574-2575 and f4913-4914. Also in `shots_*.json` `planned`.
- Per-shot lighting looks change at the cut (day, red, night, hallway, attic, dusk). Luma and colour jumps at cuts are intentional.
- Snap-zoom starts: several shots start on a wide lens (20-26 mm) and punch in to 32-46 mm in 4-6 frames; the first frames therefore show the subject small but present.
- Overlays: "10 DAYS", "DAY 1/4/7/8/10" counters at 15 % of frame height (inside the caption-safe zone and above every face).
- Cut-frame review result: every a-1, a and a+1 frame shows its subject (no blank, empty-wall or subject-less frame). Closest calls, all visible: s23 first frames (book half behind a bed leg, fixed by moving its start), s64 first frames (giant cover filling the frame before the slip stamp; the slip paper is now visible in front of the cover), s43 (Mom seen from behind while she turns), s2/s4/s6 (wide snap-zoom start).
- Static holds: no shot has a locked camera. Every shot has a camera move, lens creep or handheld shake (measured on `camera.json`; character idle motion was not measured separately). Lowest camera travel: s3 slip_stamp, s41, s6, s2, s59 (zoom/tilt only), all with 5-40 degrees of rotation or lens change over the shot. No hold of 12+ frames is fully static (checked on `camera.json`).

## Shot table (final frame ranges, inclusive)
| # | name | 30 fps frames | 60 fps frames |
|---|---|---|---|
| 1 | book_stamp_ecu | 0-21 | 0-43 |
| 2 | shelf_gap | 22-37 | 44-75 |
| 3 | slip_stamp | 38-50 | 76-101 |
| 4 | legs_pop_low | 51-75 | 102-151 |
| 5 | theo_curious | 76-102 | 152-205 |
| 6 | calendar_ten | 103-128 | 206-257 |
| 7 | tiny_legs | 129-168 | 258-337 |
| 8 | envelope_book | 169-216 | 338-433 |
| 9 | handle_hop | 217-265 | 434-531 |
| 10 | book_glare | 266-318 | 532-637 |
| 11 | theo_intro | 319-391 | 638-783 |
| 12 | lunchbox | 392-411 | 784-823 |
| 13 | homework | 412-434 | 824-869 |
| 14 | cake_hat | 435-474 | 870-949 |
| 15 | cover_desk | 475-553 | 950-1107 |
| 16 | kitchen_wide | 554-579 | 1108-1159 |
| 17 | mom_finger | 580-655 | 1160-1311 |
| 18 | sign_rule1 | 656-710 | 1312-1421 |
| 19 | theo_nervous | 711-750 | 1422-1501 |
| 20 | x_a | 751-765 | 1502-1531 |
| 21 | x_b | 766-782 | 1532-1565 |
| 22 | x_c | 783-799 | 1566-1599 |
| 23 | book_under_bed | 800-859 | 1600-1719 |
| 24 | theo_hide | 860-901 | 1720-1803 |
| 25 | closet_shove | 902-926 | 1804-1853 |
| 26 | laundry_legs | 927-949 | 1854-1899 |
| 27 | cereal_legs | 950-980 | 1900-1961 |
| 28 | behind_me | 981-1048 | 1962-2097 |
| 29 | orbit_table | 1049-1107 | 2098-2215 |
| 30 | lock_knob | 1108-1163 | 2216-2327 |
| 31 | door_open | 1164-1195 | 2328-2391 |
| 32 | chair_jam | 1196-1256 | 2392-2513 |
| 33 | chair_shove | 1257-1286 | 2514-2573 |
| 34 | night_wide | 1287-1304 | 2574-2609 |
| 35 | wake_ecu | 1305-1320 | 2610-2641 |
| 36 | book_pillow | 1321-1359 | 2642-2719 |
| 37 | cover_title | 1360-1403 | 2720-2807 |
| 38 | face_furious | 1404-1444 | 2808-2889 |
| 39 | theo_runs | 1445-1477 | 2890-2955 |
| 40 | hall_chase | 1478-1529 | 2956-3059 |
| 41 | legs_past_lens | 1530-1559 | 3060-3119 |
| 42 | skid | 1560-1586 | 3120-3173 |
| 43 | mom_turns | 1587-1611 | 3174-3223 |
| 44 | mom_points | 1612-1659 | 3224-3319 |
| 45 | mom_stern | 1660-1711 | 3320-3423 |
| 46 | theo_sorry | 1712-1748 | 3424-3497 |
| 47 | hand_out | 1749-1807 | 3498-3615 |
| 48 | finger_page | 1808-1847 | 3616-3695 |
| 49 | walk_to_library | 1848-1887 | 3696-3775 |
| 50 | book_drop_arrive | 1888-1906 | 3776-3813 |
| 51 | book_climbs | 1907-1957 | 3814-3915 |
| 52 | book_waves | 1958-2006 | 3916-4013 |
| 53 | flap_shut | 2007-2041 | 4014-4083 |
| 54 | theo_best | 2042-2073 | 4084-4147 |
| 55 | theo_walks_off | 2074-2113 | 4148-4227 |
| 56 | hall_two_shot | 2114-2182 | 4228-4365 |
| 57 | mom_pale | 2183-2230 | 4366-4461 |
| 58 | rule_signs | 2231-2273 | 4462-4547 |
| 59 | tilt_to_hatch | 2274-2324 | 4548-4649 |
| 60 | look_up | 2325-2343 | 4650-4687 |
| 61 | hatch_lock | 2344-2374 | 4688-4749 |
| 62 | giant_step_down | 2375-2430 | 4750-4861 |
| 63 | giant_cover | 2431-2452 | 4862-4905 |
| 64 | slip_26 | 2453-2472 | 4906-4945 |
| 65 | giant_looms | 2473-2508 | 4946-5017 |

## What was built (kit features)
- New actors: `blender/kit/book.py` (library book with legs, page-hands, cover art plane, LATE stamp plane, face decals, optional cobwebs); hair styles `block`, `spiky`, `long` and a `pale_shell` toggle ("face drains of colour") in `rig.py`.
- Clips (`clips.py`): run, shove, nod, wave, hand_out, look_up, lie, wake_sit, skid, hug_arm, sit, stir, finger_up, jab, cover_face, sorry, tilt_head, glance_back, pale_freeze, tremble, plus book_idle/walk/stomp/flap/wobble/wave/nod/kick/climb/hold_finger/freeze/head_tilt/step and `book_pose`.
- Timeline (`timeline.py`, backward compatible): travel modes ease/lin/cut, sparse bake, `bake_toggle`, `Props` registry (location, rotation, scale keys, visibility), camera roll, handheld shake, snap-zoom lens keys.
- Props and sets: `props.py` (calendar with x marks and ring, due slip with stamp, cake, party hat, cereal box, lunchbox, laundry pile, hinged ceiling hatch with padlock and chain, door with handle) and `env.py` (kitchen, hallway, bedroom, library interior, library entrance with book drop and flap). `fx.py` for steam, dust, smoke, ink and cereal as keyed particle pools (no simulation).
- Textures: 19 face decals and 18 prop textures added to `blender/make_textures.py` (output in `blender/assets/`). PoC textures untouched.
- Composition: per-shot looks (world colour, strength, sun colour/direction/energy, background), overlays and flashes read from `camera.json`.
- No Forma assets were needed for this build (all work reused the kit); nothing in `productions/trackb-proto1/forma/`.

## Deviations from STORYBOARD.md
- 65 shots instead of 61: the calendar sequence is three jump-cut sub-shots (x_a, x_b, x_c), "nobody opens the attic" is split from "rule number two", and "best sound ever" is its own shot (s54).
- Counter overlay sits at 15 % height instead of 12 % (clear of the platform top UI and every face).
- No rack focus or depth of field: three.js route, per-shot looks only (3D lighting and colour, not post effects).
- Shot 1 hook: legs pop out low in frame near the caption band; accepted because the ink and stamp read first.
- Shot 39 staging: Theo is mid-run at frame centre-right; his face sits at 20 % of the height (above the planned 22-46 % band) because the camera follows his run.

## Known weak spots (for the critic)
- s62 and s65 (the giant): in the hallway the giant is 1.35 m wide in a 1.4 m corridor, so Mom and Theo (placed at the walls) still hide much of it; the brown cover is visible between them but the giant does not tower as the storyboard intends. The close-up s63 and the stamp shot s64 sell the beat. A fix would stage the people behind the camera or use a wider attic set (needs a re-export, about 17 min).
- s25, s28, s29 (hiding places): Theo reads clearly but the book is small or half hidden (closet interior, behind the chair, far across the kitchen).
- s47 and s48: Theo's extended hand fills the right edge; the book and the page grab read, but Theo's face is off frame.
- s30 (lock on the knob): the knob and lock read, Theo is not in the frame.
- s49: book and Theo overlap while walking; the book is partly hidden by Theo's arm.
- Captions sit at 60 % height; faces flagged by `--check` in the 56-66 % band: s37 (cover title at 58 %), s9 (book face 56 %).
- Large white dust blobs in s64 and s63 (particle pool at close range) look chunky.
- Tempo: voice at 1.45 not yet checked by ear.

## PoC compatibility
- `blender/kit/*` was extended with new functions only; the PoC scene (`productions/poc-roblox/scene.py`) was re-exported from a scratch copy to a scratch folder: `camera.json` is byte-identical to `public/poc-roblox/camera.json` (md5 56e206c1...). The scratch `scene.glb` has the same size (446384 bytes) with a handful of differing bytes; two scratch exports also differ from each other, so the glTF exporter is not byte-deterministic and the difference is noise.
- `produce.py poc-roblox --dry-run` reports `scene` and `bundle`/`render` as WOULD RUN: the `scene` stage hash covers the kit files, which changed, so the next real run of poc-roblox would re-export its scene (same result). Voice, audio, mux, qa and platform stay cached.

## Verification commands
- Export: `blender -b --factory-startup --python productions/trackb-proto1/scene.py -- --save --export --check` (about 17 min, glTF sampling dominates). `--preview <abs dir>` writes quick Eevee layout stills, `--dump` prints anchor coordinates.
- Stills: `node scripts/trackb-stills.mjs out/trackb-proto1/final/m_ <frames> 0.4`.
- Type check: `npx tsc --noEmit` is clean for `src/videos/trackb`; 12 pre-existing errors remain in `src/videos/bridge/Bridge.tsx` and `src/videos/golf/Golf.tsx` (untouched files).

## QA pops (render 2026-12-05 21:30, caption band 0.56-0.66 masked; every cluster inspected on frame strips)
`short_qa.py` used to print only the first 40 pops, so frames after 1325 were never reported before this session (fixed: full list + count). Flash return frames (1288, 2457+1=2458) are now planned by the QA tool. The 71 remaining frames are listed in `production.json` `allowed_pops`; none is a blank, broken or glitch frame:
| Frames | Shot | Cause |
|---|---|---|
| 24-26 | s2 shelf gap | fast tilt/pan across the shelf |
| 40 | s3 slip stamp | snap zoom on the slip |
| 104-109 | s6 calendar | fast push into the calendar |
| 267-271 | s10 book glare | fast push onto the book's face |
| 605, 665 | s17, s18 | Mom's finger gesture; hand entering frame |
| 1204-1206, 1234-1237 | s32 chair jam | Theo's arm gestures |
| 1259-1260 | s33 chair shove | the shove |
| 1306-1308 | s35 wake ECU | push-in to the wake close-up |
| 1322-1325, 1405-1409 | s36, s38 | fast push-ins onto the book (furious face) |
| 1596, 1721, 2043, 2200-2201 | s43, s46, s54, s57 | face decal swaps on the word |
| 1674, 1686-1687 | s45 mom stern | push-in start + arm, then snap zoom |
| 1809-1812 | s48 finger page | fast push onto the book |
| 1889-1892 | s50 book drop | fast push toward the book drop |
| 2008-2011 | s53 flap shut | snap zoom + flap closing |
| 2184-2187, 2226 | s57 mom pale | snap zoom to CU (storyboard), zoom continuing |
| 2234-2235 | s58 rule signs | snap zoom onto RULE #1 (difference image: uniform whole-frame edges = camera) |
| 2346-2347 | s61 hatch lock | snap zoom onto the lock (camera, whole frame) |
| 2384-2389 | s62 giant step down | hatch panel swings up past the ceiling plane |

## Round 2 fixes (final-critic REVISE, picture findings)
Evidence: `productions/trackb-proto1/review/round2/` (`pre/` = Eevee previews after the fix, `tj_*.jpg` = three.js stills from the exported GLB).

| Finding | Status | What changed |
|---|---|---|
| M1 (s58, RULE #2 note missing) | Fixed | Root cause: `props.decal()` bakes location/rotation into the mesh (object transform ends at identity), and `env.hallway_ext` then assigned `rotation_euler` to the note, which rotated the baked mesh about the world origin and flung it to about (-1.2, -20.5, 2.9). Eevee and three.js both lost it, so it was a scene bug, not an export or culling flag. Fix in `blender/kit/env.py` `hallway_ext` (used only by Track B; the PoC scene does not call it): the 4 degree tilt is passed as `roll=-4`, the overwrite is removed, and the note is 0.40 x 0.45 m at z 1.33 right under the sign. `scene.py` s58 camera: wide lens (12.5 to 13.5 mm), content centred at 31% of height, so sign and note are both above the caption band. |
| M2 (s48, finger grab not shown) | Fixed | s48 restaged as an extreme close-up on Theo's hand from the outside: the book's left page-hand swings out and lengthens (scaled thicker and longer) and reaches the hand, and a cream paper band (`Theo_pagering`, joined mesh parented to his `ArmR` bone, shown by a toggle) wraps the hand from +0.30 s to the shot end, about 1.0 s of held contact. The camera is placed from the book's side so the leaf and band are in one frame. Shot start and end times unchanged. Residual: the book is seen edge-on at this angle, so the grab reads as "a page reaches and wraps his hand" rather than showing the book's face; the pale grey leaf is lit dull. |
| m4 (s65, giant towers, Mom's hand over its face) | Partly improved | `PY` 0.0 (pair 0.25 m nearer the giant, so it is relatively taller) and Mom's hands spread wider (twist 0.85). The giant's top is about 8% of frame height above Mom's head, short of the 15% asked, and her hand still covers the "V" of VOLCANOES. The corridor width and the 8 m hall limit the camera distance; a real fix needs a different staging (Mom kneeling), which changes the storyboard. Not done. |
| m6 (s64 dust and ink) | Fixed | s63 dust is capped to the shot length (it carried into s64 as large white blobs), finer (0.01 to 0.03 m) and 20 instead of 28 particles. The s64 ink splash is emitted below the stamp, small (0.03 to 0.012 m), 7 particles falling, so "YEARS AGO" is clear (`pre/p64_1.jpg`). The s58-style slot puff row (f2025-2035) was not touched. |
| m8 (s60 clipping) | Fixed | Theo and Mom are 0.9 m apart (x +-0.45 instead of +-0.3) so her arm no longer enters his torso. Two other trials (depth offsets) hid a face and were reverted. |
Skipped: m5, m7, m9, m10 and the slot-puff row (not asked, or not cheap).
