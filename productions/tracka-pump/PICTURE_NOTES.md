# Picture notes: He Got the Handle Removed From One Pump (composition `PumpHandle`)

Code: `src/videos/pump/` (copied from ratbounty; new story, sets, cast stage, pumppaint, pmap). Registered in `src/Root.tsx` (one import + one Composition). 1080x1920, 30 fps, **1841 frames** (voice 60.96 s = 1829 f, plus the prototype's 12-frame tail). Stills: `out/tracka-pump/stills/`; sheet `review/stills_sheet.jpg` (25 midpoints).

## Shots (25; every cut on a word start from words.json; frame = round(start*30))
Cuts: 0, 59, 131, 178, 304, 400, 473, 507, 567, 645, 704, 812, 860, 953, 1018, 1098, 1211, 1259, 1330, 1398, 1505, 1587, 1641, 1735, 1780, 1841.
Places: street (Broad St, pump, brewery yard next door through a fence gate), study (desk map, wall chart, kitchen table), boardroom, well card. Light: grey dusk shots 1-12, lamp light indoors, warm morning (street preset) 14-15 and 19-25.
8-frame dissolves only at location changes (before shots 9, 13, 16, 17, 19, 20). Inner cuts: f1186 (letter macro), f1796 (hold on the brewer).

## Simplified vs storyboard
- Brewery yard built into the street set (pump and gate face each other), so the crane (shot 21) and the back-view of the pump (23) are real geometry; no separate L4 set.
- Dissolves at shot 3 and 7 dropped (same location): hard cuts.
- Handle: 3D lever on the pump (shots 12, 24; lifted in 14 as a 2D handle in a workman's hand); Doctor holds a 2D handle in shot 1.
- Deaths: ink bars on the map, closed shutters, empty buckets only; no bodies.
- Map bars are flat decals (about 100), revealed by time; pen is a small flat card; red ring on the pump dot (f770-776).
- Well cross-section is one painted card with a dive; green haze, question mark, tick are 2D cards. Shot 3, 13, 14 calendar cards are camera-attached.
- Boardmen shot 22: 8 brewers in two rows; ticks in the notebook cap at 6.
- Caption: same as prototype (y 60%, lower case, 0.065 s lead, words.json). Captions can be switched off with inputProps `captions:false`.

## Verification
Stills at all 25 midpoints plus cut frames a for shots 1-13, 17, 18, 21, 25 viewed: no blank (#cfe3f2) frames, captions readable, story readable. `npx tsc --noEmit`: no errors in src/videos/pump. Not done: full render, audio, caption-timing or QA tools.

## Known weak spots
- The pump itself is mostly hidden behind people in shots 1, 12, 24 (the lamp post reads as a blue pillar).
- Warm morning grade (street preset) still reads purple-blue in shade.
- Shot 4 and 15 crowds are small; shutters are barely visible at those distances.
- Pen hand is a tiny flat card; the Doctor and boardmen share a silhouette (top hats).
- Well diorama (18) is plain; dissolve stills not individually reviewed beyond f567/860/1098/1211.
