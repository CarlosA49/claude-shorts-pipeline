# Handoff: Track A batch of 5 true-story shorts (state at 2026-12-07 16:30)

**BATCH COMPLETE (2026-12-09 19:43): all 5 shorts passed the final critic and are in `out/FINAL/`.** Open question for the user: pump title 1 says "He Removed"; the parish board removed the handle (suggested: "He Got One Pump Handle Removed. Here's Why").

The user asked for 5 Track A videos (2026-12-06). Workflow: `produce-short` skill, preset cartoon3d, "FINISH, do not polish", one critic at a time, blockers only. Approved finals are copied to `out/FINAL/`.

## Status per video

| Slug | Title (PUBLISH.md) | State | Next step |
|---|---|---|---|
| tracka-lead | He Tried to Date the Earth and Found Lead Everywhere | **DONE**, critic PASS, in `out/FINAL/` | none |
| tracka-emus | They Sent Machine Guns Against 20,000 Emus | **DONE**, critic PASS (r2), in `out/FINAL/` | none |
| tracka-glider | The Jet That Ran Out of Fuel Over a Unit Mix-Up | **DONE**, critic PASS (r3, 2026-12-09), in `out/FINAL/`. Open major M6 (runway markings z-fight f1307-1399) only matters if that chunk is ever re-rendered. | none |
| tracka-pump | He Removed One Pump Handle. Here's Why | The critic said REVISE (B1: myth "showed his map to the board"). Fixed: segment 3 re-voiced in the same span (28.678-44.223 s), captions regenerated, map removed from the board shot 13, handle shot 14 restaged, mix redone. Re-render f860-1327 done. The f142 pop was the designed JULY→AUG calendar flip (shot 3). Added `[139,145]` to `planned` (2026-12-09); QA re-run is clean (0 pops) and platform passes. | **DONE**: critic PASS (r2, 2026-12-09), in `out/FINAL/`. Open major M3 (clank +530 ms late; thin handle) left under FINISH. |
| tracka-molasses | They Painted the Tank Brown to Hide a Leak | **DONE**, critic PASS (r3, 2026-12-09), in `out/FINAL/`. r2 fixed B1-B3 (tank brown, 1915 calendar, card in front of slab) + slab advance; r3 fixed B3r (shot 16 slab speed 0.7->0.6, story.ts:54). Open majors left under FINISH: shot 18 single standing figure. | none |

## How to run things
- Render, mux, QA, platform: `.venv\Scripts\python.exe -I produce.py <slug> --from bundle [--var rerender=A-B,...]`. Use `--from audio` after a mix change and `--from qa` after only a `shots.json` change. Run one render at a time (GPU).
- QA pops: a caption change is masked by `mask_band [0.56,0.66]` in `shots.json`. Designed kicks and snap zooms go in `planned`, hard cuts inside a shot go in `inner_cuts`. Real causes seen so far: a camera passing through geometry, z-fighting ground planes, and coarse quantised card animation (needs about 60 steps).
- Critic recheck: spawn `final-critic` (opus, xhigh), profile `stickman`. Point it at `productions/<slug>/review/CRITIQUE.md` and the changed frame ranges. Ask for `CRITIQUE_r<N>.md` and for the first line of `CRITIQUE.md` to be set to the new verdict (the pipeline gate reads it). Never run two critics at once.
- Copy to FINAL: `cp out/<slug>/final.mp4 out/FINAL/TrackA_<Title-With-Dashes>_FINAL.mp4`.
- Caption-zone check (passed for lead and glider): `tools/caption_zone_stills.py --bundle out/<slug>/bundle --comp <Comp> --words productions/<slug>/voice/words.json --fps 30 --out out/<slug>/platform_stills --preset presets/cartoon3d.json`.

## Compositions
Glider `Glider` (1870 f), LeadClean (1752), PumpHandle (1841), EmuWar (1970), MolassesFlood (1904). All are registered in `src/Root.tsx`.

## Budget and notes
- ElevenLabs: about 6,300 credits left after the pump segment-3 re-voice (576). No further voice work is planned.
- Hooks were rewritten so the odd act comes first and no date opens the line (glider, emus, molasses). Emus voice tempo is 1.17 and molasses 1.22 (rate floor 3.3 w/s).
- Nothing is committed yet. The new productions and `src/videos/*` are untracked; commit only when the user asks.
- Recurring critic majors left as minors: some SFX timing, flat cards seen edge-on.
