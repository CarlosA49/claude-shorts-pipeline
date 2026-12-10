# Picture notes: He Found Lead in Everything (composition `LeadClean`)

Code: `src/videos/lead/` (copied from `ratbounty`, then adapted: story, cast, sets, leadcards, leadpaint, lights, grade, words, world, LeadClean.tsx). Registered in `src/Root.tsx` (one import line, one Composition line). 1080x1920, 30 fps, **1752 frames** (voice 58.00 s + 12 frame tail). Stills: `out/tracka-lead/stills/`. Sheet: `review/stills_sheet.jpg` (29 midpoints).

## Shot table (29 shots, [a,b))
| # | Frames | Content |
|---|---|---|
| 1 | 0-59 | Lab hook: scientist holds ROCK up, dial board at right edge, tilt levels |
| 2 | 59-120 | Push to dial: needle slams past LEAD, grey blobs pop on the bench |
| 3 | 120-188 | ROCK in a clamp, clock tag ticking |
| 4 | 188-243 | Readout bars overshoot, scientist scratches his head |
| 5 | 243-293 | Vial fills with grey dots, red cross |
| 6 | 293-365 | Slide from the window to the vial, dust specks, vial turns grey, scientist turns ring-eyed |
| 7 | 365-421 | Scale: feather vs flour sacks, flour puff, scale tips |
| 8 | 421-484 | Clean room, gown walks in (dissolve in) |
| 9 | 484-547 | Flask, clean drop into beaker |
| 10 | 547-572 | Face, grin, steady dial behind |
| 11 | 572-687 | Globe orbit, banner 4.55 BILLION unfurls on "billion" |
| 12 | 687-735 | Slab "4.55" lands, dust |
| 13 | 735-783 | Window with grey haze over the skyline, ROCK on the sill |
| 14 | 783-836 | Vial with one speck, "?" and sweat |
| 15 | 836-878 | Street from high above, haze, cars (dissolve in) |
| 16 | 878-914 | Ship deck, bottle on a rope (dissolve in) |
| 17 | 914-989 | Ocean cutaway: grey dots dense at top, two bottles |
| 18 | 989-1034 | Ice drill rig, core lifted |
| 19 | 1034-1111 | Ice core macro: old pale layers to new grey layers |
| 20 | 1111-1160 | Bar chart in the snow, five bars |
| 21 | 1160-1238 | Petrol pump with LEADED sign, grey drops, exhaust (dissolve in) |
| 22 | 1238-1297 | Office, suit slaps the desk (dissolve in) |
| 23 | 1297-1363 | Envelope snatched away from the scientist |
| 24 | 1363-1429 | Sign flips LEADED to UNLEADED (dissolve in, whip) |
| 25 | 1429-1532 | Calendar 1996, BANNED stamp, pull back to the pump row |
| 26 | 1532-1586 | Kid in yellow raincoat, test tube level sinks |
| 27 | 1586-1664 | Clean room bench, scientist taps bench, ROCK on a pedestal (dissolve in) |
| 28 | 1664-1696 | Clear street, blue sky, no haze (dissolve in) |
| 29 | 1696-1752 | Snap zoom to ROCK on the sill, blink, hold |

Every cut sits on a word start from `voice/words.json` (round(start*30)). Crossfades (8 frames) at 417-425, 832-840, 874-882, 1156-1164, 1234-1242, 1359-1367, 1582-1590, 1660-1668 (see `shots.json`).

## Deviations from the storyboard
- 29 shots (storyboard 27): cutaway split from the ship deck (16/17), final snap-zoom is its own shot (28/29); storyboard dissolves at same-location cuts (4.44, 34.72) are hard cuts.
- The dust/window shot (6) does not follow a single speck into the vial: 16 specks drift along the path and the vial turns grey after.
- Distilling, globe, slab, chart etc. are drawn cards (billboards) in lit sets, not 3D props.
- Shot 15 starts on the street directly (no pull-out through the window); shot 28 is a clear street instead of a window pull-back.
- Captions as in the prototype (one lower-case word, y 60 %, lead 0.065 s, auto-fit); inputProps `captions:false` removes them.

## Simplified
Clean room (door, bench, window, one globe/pedestal each in their own shot), ocean = flat card cutaway, ice drill = four legs and a box, petrol pump = boxes with a sign card, car = boxes, "suit" = grey suit stand-in with red tie, glasses/pencil/shoe-blob/rope-through-hand details dropped.

## Verification
- Stills at all 29 midpoints and at cut boundaries / dissolves viewed; no blank (#cfe3f2) frame, captions readable.
- `npx tsc --noEmit`: no errors in `src/videos/lead/`.

## Known weak spots
- No glasses on the scientist; characters read by costume colour only (white gown, orange coat, grey suit, yellow kid).
- Shot 10 face is very large (tight), thumbs-up is only a raised arm.
- Shot 19 ice core reads as a banded strip, dark end only in the last third of the slide.
- Shot 20 chart is small in its panel; captions sit over the bars.
- Street house roofs read purple, pump body reads dark magenta in shade.
- Caption band overlaps props in a few macro shots (cards centred near 50-60 %).
