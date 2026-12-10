# Picture notes: The Bounty That Bred Rats (composition `RatBounty`)

Code: `src/videos/ratbounty/` (story, cast, world, sets, cards, toon, rbpaint, lights, words, RatBounty.tsx). Registered once in `src/Root.tsx`. 1080x1920, 30 fps, **1775 frames** (voice 58.74 s, picture 59.17 s). Stills: `out/tracka-proto1/stills/`. Sheets: `review/stills_sheet.jpg` (27 midpoints), `review/cuts_sheet.jpg` (cut frames a-1, a, a+1), `review/shot14_stamp.jpg`.

## Shot table (27 shots, frame ranges are [a,b))
| # | Frames | Content |
|---|---|---|
| 1 | 0-70 | Hook: clerk at counter, handheld pink tail, rat on counter |
| 2 | 70-155 | Rat-catcher in the street queue, hand up |
| 3 | 155-198 | Governor's office, map with red dots (crossfade in) |
| 4 | 198-249 | Down the shaft to the drain grate |
| 5 | 249-321 | Sewer tunnel, rats streaming (pipe to office drain at f289) |
| 6 | 321-373 | Office: rats pour out of the drain onto the carpet |
| 7 | 373-427 | Catcher on ladder in the sewer (crossfade in) |
| 8 | 427-475 | Bucket of coins |
| 9 | 475-532 | Line of catchers on the sewer ledge |
| 10 | 532-581 | Catcher close-up, lantern |
| 11 | 581-652 | "Tails today 20,000+" sign, then green-map clerk (crossfade) |
| 12 | 652-695 | Swarm down the tunnel |
| 13 | 695-734 | Open-to-all poster and official |
| 14 | 734-821 | Street queue, counter, tail proof, small stamp card at f782 (crossfade at 734) |
| 15 | 821-898 | Terrace, official with question mark |
| 16 | 898-976 | Spyglass vignette: rats in the yard |
| 17 | 976-1069 | Dead-rat hand insert, then catcher with rat |
| 18 | 1069-1131 | Cage door, catcher glum (crossfade in) |
| 19 | 1131-1193 | Farm, rats in boxes, tail macro |
| 20 | 1193-1239 | Scissors snip tail over basket |
| 21 | 1239-1310 | Wire cage, catcher waits on bucket (crossfade out) |
| 22 | 1310-1376 | Inspector at RATS gate (crossfade in) |
| 23 | 1376-1476 | Hutches of breeding rats |
| 24 | 1476-1563 | Street from above, 130 rats (crossfade in) |
| 25 | 1563-1624 | Cancelled notice and stamp (crossfade in) |
| 26 | 1624-1679 | Inspector and shocked official |
| 27 | 1679-1775 | Jar of tails, then snap-zoom punch on the rat at the counter (f1741-1749) |

Planned crossfades (8 frames): 151-159, 369-377, 577-585, 1065-1073, 1306-1314, 1472-1480, 1559-1567. Machine-readable list in `shots.json`.

## Deviations from the storyboard
- 27 shots rather than 26: cuts were retimed from real word starts in `words.json` (every cut sits on a word start).
- Spyglass (shot 16) is a DOM overlay (circle), not a 3D object.
- Shot 5 runs through the pipe to the office drain at f289 (inner cut), so the rats visibly arrive in the office.
- Hook shows a handheld tail card.
- Frame count 1775 (not 1780); `production.json` vars.frames updated.
- Shot 27b is a snap-zoom punch rather than a dolly.
- Captions: lead 0.065 s, y 60%, outline as in pocroblox. Frame = round(word.start*30). They can be disabled with inputProps `captions:false`.

## Verification
- Stills at all 27 midpoints and at a-1/a/a+1 for all cuts viewed. No blank (#cfe3f2) frames, no black canvas, no wrong-facing cards at cuts.
- Shot 14 stamp re-rendered after moving the card (centre x, 0.7 m); visible at f796-803.
- Final shot 27 frames 1745/1760/1770 checked: rat face clears the caption band.
- `npx tsc --noEmit`: no ratbounty errors. Pre-existing bridge/golf errors remain and are not part of this work.

## Known weak spots
- Spyglass vignette is a flat overlay; black corners.
- Tailless-rat street crowd (shots 2, 14) is small at distance.
- A few faces sit near the 50% caption limit (shots 1, 10, 22).
- Card rats are shaded differently from the people (flat vs toon-lit).
- Shot 14 stamp card is a simple falling block rather than a realistic stamp.
- Crossfades stack two ThreeCanvases; slower stills in those ranges.

## Update after the first full render (QA fix round)
Cause of the blank / sky-only frames (f299, f470-577, f599, f899, f1199) and the "frozen" spans: not the shots themselves. `RatBounty.tsx` kept one
ThreeCanvas under the key "base" and swapped its World at every shot change. After a crossfade (second canvas stacked, then context-lost on unmount),
the surviving canvas drew only the sky for the next frames in the 4-tab chunk render, so sets, cards and cast vanished until the tab was replaced at a
chunk start (f300, f600, f900, f1200 looked like unlisted cuts). Single stills and a one-tab sequence never showed it. Reproduced with a 300-480 chunk
render (sky from f380 on, right after the 369-377 crossfade) and fixed by keying each canvas by shot id, so the incoming canvas of a crossfade simply stays.
A World.dispose() attempt (shadow map, textures) was tried first and made it worse (blank #cfe3f2); it was removed again.
The "frozen" spans (diff < 0.02) were these sky-only frames, not real holds. Added anyway: a continuous angular handheld drift on every shot
(`drift()` in `story.ts camAt`: about 0.7 % of frame height sideways, 0.5 % vertical, 0.2 degrees of roll, 3-5 s periods).
Also: shot 14 stamp card moved to the counter centre (0.7 m).
Verified on `out/tracka-proto1/final.mp4` (re-rendered through produce.py): `review/fix_verify_sheet.jpg` (f298-301, 530-554, 598-601, 897-901, 1198-1201 and one frame in each former hold).
QA: no black, no white, no frozen span, 0 held frames, 0 unplanned pops, -14.1 LUFS, -2.4 dBFS, 1775 frames, 59.167 s.
`shots.json` "planned" (verified intentional effects, looked at): f0-5 opening tilt level, f349-356 green flood + snap zoom on "plague", f898-901 and
f940-944 spyglass iris on and off, f1595-1598 CANCELLED stamp slam, f1741-1749 final snap-zoom punch.
Platform stage passed automatically (hard_fail none; the captions-off render for the caption zone test is still to do). Critic not run.

## Round 2 fixes (critic REVISE: F1, F2, F3, plus F13)
Evidence in `review/round2/` (verified at scale 0.5 stills, plus a `--sequence` render of f1062-1076 across the shot-18 crossfade: no sky-only frames).
- **F1 (f1095-1130, straw + litter)**: `sets.ts` mound is now a low, wide half-ellipsoid (1.6 x 0.5 x 1.35) with an unlit emissive straw map (no hard grey/orange terminator). `cast.ts` case 18: six baby rats (sc 0.62, about 180 px on the 1080x1920 frame) pop on the mound face the lens sees, one every 0.1 s from 36.85 s, spread and staggered in depth. `story.ts` S18a: look target drops/slides so the rats sit at about y 0.22-0.40 (above the caption band). Evidence: `F1_straw_rats.jpg`, `F1_straw_rats_final.jpg` (final f1112/1120/1128). 5 rats readable at once, a sixth partly off the right edge.
- **F2 (f1425-1473, caged rat)**: S23b look y 0.76 -> 0.5; the rat's eyes now sit at about y 0.46 of the frame. Evidence: `F2_caged_rat.jpg` (f1430/1450/1470).
- **F3 (f117-135, hook crane)**: S2b now pulls straight back first (z over f90-120), rises late (f124-150), x stays inside the counter posts. The unlit navy panel was the lit back of the "1 CENT PER TAIL" sign: it now has an unlit tan back with the ink outline; the counter awning is unlit (red/cream stripes, was purple underside). It still crosses the frame briefly but reads as a sign back and an awning. Evidence: `F3_hook_crane.jpg` (f114-140).
- **F13 (f1239-1266)**: the released rat starts on "free" (41.45 s), is bigger (sc 0.7), leaps out of the cage in frame. Evidence: `F13_rat_leaves_cage.jpg`.
- Skipped: F14 cropped two-shot faces and steam puff (shot 26 reframing risked the purple flood timing); F10 and the rest of the minors.
- No timing, audio, caption, shot-boundary or RatBounty.tsx changes.

## Round 3 fixes (render-order nondeterminism)
Symptom: the picture depended on which frame a render tab started at (4-tab chunked `final.mp4` vs continuous `nocap.mp4`): purple instead of wood foreground at f300-320 (a visible pop at the f299/f300 chunk boundary), different boot / rat card positions at f204/214/218, different tail-heap shape at f1478/1486/1514.
Root causes (all "first draw wins" state shared across frames or shots in one tab):
1. `world.ts shotSun()` cached the sun direction per shot id but computed it from the light of the FIRST frame asked. Shot 5 changes light at f289 (sewer -> office), so a tab that first met shot 5 at f300 used the office sun azimuth/elevation (the whole foreground fell into shadow = purple `uShadeCol`), while a continuous render had cached the sewer-light direction at f249. Fix: always use the shot's own light (`LIGHTS[s.light]`). Decision: keep the CONTINUOUS look (sunlit wood foreground); nothing in STORYBOARD / earlier notes asks for a shadowed foreground, and it removes the f299/f300 pop.
2. `cast.ts` `Pool` shares one canvas texture between all frames that request the same key, but many keys were quantized (`qu(u,30)`, `q(ph,8)`) while `draw` used the RAW value of whichever frame drew first. Fixed by drawing from the quantized value at every site: boots (f204 etc.), tail pile (f1478 etc.), palm, cup, sweat, small stamp, coin-pop, question mark, shears, big stamp, steam, hand tail; `coinfly` key now = the drawn rotation. `person()` now draws from the key's own quantized JSON options (`fkey`) instead of the raw options.
3. Smaller order dependencies removed: leaf-green variant chosen by `lamOf.size % 3` (build order) -> fixed per source material at kit load (`seedLeaves`, kit key order); a pooled canvas that was once a blob (mipmaps off) keeps that state when recycled for a card -> `Fx.bind` restores mipmaps; `jar|40` key was reused for a card drawn with value 22 -> key `jar|22`.
Not shared / not an issue: `ctex` rng is seeded from the key (pure); `mats`, `vegGeo`, `boxes` are content-pure; no texture or material is disposed on canvas unmount.
Verification (scale 0.5 PNG sequence, concurrency 1, captions off; scratch in `out/tracka-proto1/det/`):
- f204 rendered alone vs as part of 196-204: 0 differing pixels (max diff 0). Pre-fix alone vs sequence: 450 px > 8, max 125.
- f300 fresh tab: vs the continuous `nocap.mp4` frame, mean abs diff 31.9 before, 3.7 after (residual = h264 + resize); wood foreground and the rug shadow edge match the continuous render.
- f1478 rendered alone vs as part of 1476-1478: 0 differing pixels (max diff 0). The heap shape is now the one drawn from the quantized k; it can differ slightly from the old continuous render (which drew it from whichever frame came first), by design. The pre-fix 1478 alone render was not captured; the old final/nocap pair differed visibly.
Files: `src/videos/ratbounty/world.ts`, `cast.ts`, `build.ts`. `RatBounty.tsx` untouched (caption auto-fit kept). R2-1 (rat starts outside the cage) not attempted.
