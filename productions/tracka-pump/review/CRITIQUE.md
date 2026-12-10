VERDICT: PASS

# CRITIQUE: tracka-pump, "He Got the Handle Removed From One Pump" (Track A, profile stickman)

Reviewer: independent final critic, 2026-12-07. Export reviewed: `out/tracka-pump/final.mp4` (1080x1920, 30 fps, 1841 frames, 61.366 s, h264 + AAC 48 kHz, BT.709).
I wrote `review/INITIAL_JUDGMENT.md` before opening any producer material. Changes of opinion after reading it are listed at the end.

**Why REVISE:** there is one blocker, a factual error in the narration that the picture repeats. The rest of the video can be published under the FINISH direction. I list five majors and the minors but do not require them. The blocker can be fixed by re-voicing one clause, regenerating its captions and swapping one prop in one shot.

**Listening proxies.** I cannot hear audio. In place of listening I used:
- a faster-whisper small.en transcript of the export audio with word times (the kit's transcript step failed on PyAV, so I passed ffmpeg-decoded samples to faster-whisper);
- the kit's loudness timeline;
- an envelope match between the export audio and `audio/mix.wav` (correlation 1.000, lag 0 ms);
- silence runs in the voice stem;
- transient onsets in `audio/stem_sfx.wav`, detected above a 2 s running median;
- caption-change detection (218 caption onsets) compared against `voice/words.json` and the whisper onsets.

The SFX identities come from the labels in `audio/cues.md`. They are not verified by ear.

---

## Blocker

| id | time (mm:ss.ff) | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| B1 | 00:29.87-00:31.50 (spoken "Snow showed his map to the local board"); picture 00:29.30-00:31.73 (f879-f952) | **blocker** | Transcript of the export: "On September 7th, Snow showed his map to the local board". The board-room shot hangs the dot map on the wall behind the Doctor and the board (kit `sheet_005`/`sheet_006`, my still at 29.6 s). Storyboard shot 13 says "Doctor holding the map up before three boardmen". Contradicting sources, re-fetched this session: (1) Wikipedia "1854 Broad Street cholera outbreak", the script's own source 1: "the patterns of illness and death ... persuaded the St James parish authorities ... Snow **later** used a dot map". It quotes Snow: "I had an interview with the Board of Guardians ... on the evening of Thursday, the 7th September, and **represented the above circumstances** to them". (2) MSU John Snow archive "Snow & the pump handle", the script's own source 6: "He makes no mention of having used a map at all". (3) Brody, Rip, Vinten-Johansen, Paneth, Rachman, "Map-making and myth-making in Broad Street", *Lancet* 2000;356:64-68, cited in source 1, shows that the map was made after the handle came off. I know its content from the citation and general knowledge; the full text is paywalled and I did not re-read it. The SCRIPT claim table gives sources for the 7 Sept meeting, not for a map shown at it. | A history short states a well-known myth as fact. The batch's own goal is factual accuracy. Viewers who know the Snow story (epidemiology and teaching audiences) will flag it in the comments, and that undermines the honest-caveat tone the script works for. | **Narration (required):** re-voice the one sentence, for example "On September seventh, Snow took his findings to the local board, and the next day the handle came off." ("his list of the dead" also works.) Use the same voice, model and settings. Re-time the words and captions from the new `words.json` and re-run the mix. The words after it are unchanged. "But his map made the case" at 40.5 s can stay: the map did make the scientific case, later. **Picture (strongly recommended):** in shot 13 (f860-f952), replace the wall map behind the board with a handwritten list or ledger of names, or remove it. The Doctor already holds a paper. The board shot at 40.3-41.9 s can keep the map because the line there is about the map. | story-writer (line), audio-director (re-voice, mix), animator (shot-13 prop) | New transcript reads "took his findings" (or the chosen wording) with no "map" in 28-32 s. Caption strip 29-32 s matches the new words. Still at f900 shows no dot map behind the board. Re-check the narration against Snow 1855 pp. 39-40 as quoted in source 1. Re-run short_qa and word_clearance. |

## Majors (listed, not required under the 2026-12-06 FINISH direction)

| id | time (mm:ss.ff) | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| M1 | 00:00.00-00:01.97 (f0-f58) | major | `hook_strip.jpg`; my full-size still at 0.00 and kit still `s00_000.98.jpg`. The "detached handle" is a thin dark rod about 10 px wide at 1080 that reads as a stick or sword. The pump is hidden behind the queue, and the tall blue post with its glowing box reads as a street lamp (PICTURE_NOTES "Known weak spots" says the same). The Doctor and the queue do not act for 2 s. Only the camera drifts. | A muted or phone-size viewer gets "a man in a top hat with a stick". The odd act the hook line promises is not in the picture, and that is the 2 s that earns the watch. | Make the handle a readable prop: a thick curved lever, about 25-30 px at 1080, with a grip and a highlight. Clear one queue member so the pump body and its empty socket sit beside him. Add one action: the Doctor lifts the handle on "handle" (0.56 s), or the queue's heads turn to it. | animator | Stills at 0.5 s and 1.5 s viewed at 200 px wide: handle and pump identifiable. Every-frame hook strip shows the action. |
| M2 | 00:02.77-00:03.03 (f83-f91) | major (borderline) | My every-frame strip `strips/a_cards.jpg`. During the tilt to overhead, the foreground neighbours' flat cards turn edge-on. They show as slivers and flat ellipses at f84-f87 and look squashed at f88-f91. The storyboard describes shot 2 as a pull back and rise, not an overhead tilt, so this looks unplanned. | For about 0.25 s the figures look like folding paper. It is a visible render artefact inside the first 3 s. I keep it at major, not blocker, because it is short, happens during a fast camera move and does not change what the story says. | Keep the cards facing the camera (yaw and pitch) during this move, cap the pitch at about 60°, or replace the tilt with a hard cut at f82 to the overhead crowd framing at f92. Shot-local rerender. | animator | Every-frame strip 2.50-3.20 s: no card thinner than about 50% of its upright width. |
| M3 | 00:32.17-00:33.90 (f965-f1017); SFX 00:33.73 | major | `strips/d_handle.jpg`. The "handle" is a thin line floating beside the yellow neighbour. It rotates from 33.30 s and settles at waist height at 33.53 s (f1006). No pump body and no hands are in frame. Storyboard shot 14 asked for "a pair of gloved hands" with the pump at 72%. The "handle clank off" cue (cues.md 33.73, the loudest SFX transient in the mix, -17.2 dBFS on the stem) lands **+200 ms** after the handle settles and +430 ms after it starts moving. | The payoff of the hook, "the handle came off", does not read without the narration. The clank arrives after the motion, so the hit feels late. | Picture: frame the pump and its 3D lever, show the hands lifting it off on "handle" (32.7 s), and thicken the handle as in M1. Audio: move the clank to 33.50 s, the landing frame, which is still inside the voice gap at 33.52-33.86 s, or to the detach frame under the existing ducking. This is a re-mix from cached audio. | animator, audio-director | Strip 32.6-33.9 s shows hands, lever and pump. Onset detection on the new SFX stem: clank within ±50 ms of the landing frame. |
| M4 | 00:49.57 (f1487) tick pops; SFX 00:49.99 | major | `strips/c_check.jpg`. The green tick appears at f1487 (49.57) and reaches full size at f1490. The "notebook tick" cue (cues.md 49.99) lands **+420 ms** later, in the voice gap, while no notebook is on screen. | The tick's sound arrives almost half a second after the tick. This is the kind of AV offset the batch asked us to catch (smaller than the earlier 1-3 s errors, but over the profile's 100 ms limit). | Either move the cue to 49.57 s (ducked under "well"; audio only, no re-render) or delay the tick pop to about f1498 (49.93) so both land in the gap. | audio-director (or animator) | Onset detection: tick SFX within ±50 ms of the first tick frame. |
| M5 | 00:06.00-00:10.10 (f180-f303) | major | Kit `sheet_001`, my stills at 6.2, 7.2, 8.2, 9.2 and 10.0 s (`full/m3.jpg`). "About five hundred people died in ten days" plays over a sunny, blue-sky street with smiling or neutral neighbours, a slow push and one walking extra. These are the 4 lowest-motion seconds of the video (per-second frame difference 1.5-1.8, against a median of 3.3). The closing shutters and curtains in the script are not visible at this distance (PICTURE_NOTES says the same). | The stakes beat carries no visual weight, and the tone contradicts the line. With the slow 10.2-13.3 s doctors shot it makes a low-energy stretch from 5 to 13 s, right after the hook. | Show the shutters or curtains closing in a closer framing on "died" and "ten days", cool and dim the grade, or cut at about 8.0 s to a second set-up (empty buckets on a doorstep). | animator | Muted viewing of 6-10 s conveys loss. Per-second motion at or above the video median. |

## Minors (no action required)

| id | time (mm:ss.ff) | severity | evidence | audience impact | recommended correction | role | verification |
|---|---|---|---|---|---|---|---|
| m1 | whole video | minor | Caption band centre at 60.9% of frame height (guide 70.5%). Caps height about 3.4% (guide 4.2-4.4%). Onsets average 1.4 frames before the `words.json` onset (all 218 within 0.2 s), where the guide has about 4 frames early. PICTURE_NOTES says y 60% and a 0.065 s lead were chosen deliberately. | Readable. Small departure from the reference style. | None under FINISH. | producer | Not needed. |
| m2 | 00:13.30-00:15.70; 00:46.50-00:48.30 | minor | Stills at 14.2 and 47.2 s. The Doctor holds the glass to his ear and it reads as a phone call. The glass plus question-mark set-up is used twice. | A small misread of "different idea" and "if the water was guilty". | Hold the glass up at eye level toward the light. | animator | Still check. |
| m3 | 00:16.83-00:18.80 | minor | Still at 16.90 s. A giant face is cropped at the top behind the glass, and a yellow pencil tip sits at her mouth. | A confusing prop. It reads like a cigarette or a drip. | Move the pencil away from the face or remove it. | animator | Still check. |
| m4 | 00:10.17-00:13.30 | minor | Kit `sheet_002`. The three doctors stand still in a full-frame green tint with no fanning or sniffing. Green countryside shows on the horizon behind the Soho street at 10-16 s. | The "bad air" idea still reads from the tint. | Optional: one fan or sniff gesture. | animator | Strip check. |
| m5 | 00:19.00-00:25.10 | minor | Kit `sheet_003`/`sheet_004`. The pen hand on the map (a dark card with a white circle) reads as a tiny top-hatted figure walking on the map. | Mild confusion. | Optional: a larger pen with a visible nib. | animator | Still check. |
| m6 | 00:25.40 / 00:25.62 | minor | `strips/g_ring.jpg`. The red ring pops at f762 (25.40). The "map pin thud (red ring)" lands at 25.62 (+220 ms), but on the snap zoom (25.57-25.67), and a pin tap at 25.47 (+70 ms) covers the pop. | Reads as synced to the zoom. | Optional: move the thud to 25.40. | audio-director | Onset check. |
| m7 | 00:25.60-00:26.83 | minor | Still at 25.90 s. The snap zoom leaves the pump marker (blue dot) half cut off by the right edge while "the water pump on Broad Street" is spoken. | The cluster still reads. | Re-centre the zoom target on the dot. | animator | Still check. |
| m8 | 00:29.30-00:31.70 | minor | Still at 29.6 s. The Doctor in the foreground is out of focus and the board is sharp. | A soft hero. | Move the focus to the Doctor (fold into the B1 shot-13 rerender). | animator | Still check. |
| m9 | 00:52.83-00:54.67 | minor | `strips/h_tap.jpg`. The Doctor is cut in half by the left edge, and the planned notebook tick is not visible. | Minor. | Optional reframe. | animator | Still check. |
| m10 | 00:56.40 -> 00:56.43 (f1692 -> f1693) | minor | `strips/e_mug.jpg`. The big mug and the tap vanish in a one-frame jump cut on the same character. | Reads as a prop pop. | Optional: a dissolve or a bigger framing change. | animator | Strip check. |
| m11 | 00:56.83-00:57.67 | minor | Still at 57.30 s. The brewer is out of focus (focus on the gate behind him), and no pump appears for "seldom drank from the pump". | A soft, uninformative 0.8 s. | Optional: refocus and include the pump. | animator | Still check. |
| m12 | 00:04.37-00:06.00; 00:13.30-00:15.70; 00:50.17-00:51.60; 00:19.00-00:25.10 | minor | Diegetic text on the pump base reads "BROA" or "DRVA" (a cropped "BROAD"). The map label reads "BROA ST". | Cosmetic. | Optional: fit the text to the face. | animator | Still check. |
| m13 | 00:59.57 (f1787) | minor | `strips/f_end.jpg`. One near-uniform frame (the gate post fills the frame) inside the whip. | Reads as a wipe. | None. | animator | n/a |
| m14 | 00:04.19, 00:31.76, 00:44.26, 00:46.46, 00:52.82, 00:54.56 | minor | cues.md compared with the frames. Pump splash at 4.19: no splash visible, 0.18 s before the cut. Gavel at 31.76: no gavel, on the cut. Waste drip at 44.26: plays during the dissolve out of the well, after the drip visuals at 42.0-44.2. Notebook tick at 46.46: on a dissolve, no tick visible. Barrel thump at 52.82: no barrel in shot, on the cut. Mug clink at 54.56: 140 ms before the mug appears at 54.70. | They work as cut punctuation. None is a gross offset (nothing near the 1-3 s errors of earlier videos). | Optional: move the drip to a visible drop (about 43.3 s) and the clink to 54.70. | audio-director | Onset check. |
| m15 | 00:00.00-00:01.97 | minor | The Doctor holds the removed handle himself. The script's own caveat says the parish removed it ("got the handle removed"). | Symbolic. Fine as a cartoon image. | None. | story-writer | n/a |

Majors total 5. The profile's "three or more majors: revise" rule would apply on its own, but the caller's FINISH direction makes majors advisory. The verdict rests on B1.

## SFX against on-screen events (complete list)

Onsets measured on `stem_sfx.wav`; labels from cues.md; picture events from every-frame strips or 6 fps sheets.

| SFX onset | cue label | on-screen event (time) | offset | status |
|---|---|---|---|---|
| 4.19 | pump splash | high-angle queue at the pump, no splash visible; cut at 4.37 | n/a | minor m14 |
| 9.95, 12.38 | hooves | none (street ambience); cut at 10.13 | n/a | ok (ambience) |
| 15.72 | paper unroll | cut at 15.77 to the Doctor with a notebook | -0.05 | ok |
| 19.00, 21.44, 23.42 | quill scratch | map dissolve at about 18.9, cuts at 21.50 and 23.47, pen on the map | about -0.05 | ok |
| 24.24, 24.58, 25.47 | map pin taps | bars appearing; ring pop 25.40 | +0.07 (ring) | ok |
| 25.62 | map pin thud (red ring) | ring pop 25.40; snap zoom 25.57-25.67 | +0.22 vs ring, 0 vs zoom | minor m6 |
| 31.76 | gavel tap | cut to the handle shot at 31.77, no gavel | n/a | minor m14 |
| 32.66 | handle creak | handle wiggle about 32.67-32.77 | about 0 | ok |
| 33.73 | handle clank off | handle settles 33.53 (moves from 33.30) | **+0.20 / +0.43** | **major M3** |
| 36.62 | soft chime | dissolve to the falling chart, 36.5-36.67 | about 0 | ok |
| 40.36 | page turn | dissolve letter to board, 40.33 | +0.03 | ok |
| 44.26 | waste drip | dissolve out of the well, 44.17-44.33 | late vs drips | minor m14 |
| 46.46 | notebook tick | dissolve, no tick | n/a | minor m14 |
| 49.99 | notebook tick | green tick pops 49.57 | **+0.42** | **major M4** |
| 52.82 | barrel thump | cut to the workers row at 52.83, no barrel | n/a | minor m14 |
| 54.56 | mug clink | tap and mug appear 54.70 | -0.14 | minor m14 |

## Factual check (narration and on-screen text)

| claim | status |
|---|---|
| Handle removed from a London water pump to stop an outbreak ("got ... removed") | OK (sources 1, 6; the parish removed it) |
| August 1854, cholera hit Soho; calendar JULY -> AUG 1854 | OK (outbreak began 31 Aug) |
| About 500 died in ten days | OK (sources 2, 3, 5, per the script; not re-fetched) |
| Doctors blamed bad air, miasma | OK (source 1) |
| Visited families, asked what the dead drank | OK (source 1: talked to residents; source 6: 83 house-to-house inquiries) |
| Marked every death on a map, one bar per death; marks piled up around the pump | OK as a sequence ("Then" does not date it); the map shows stacked bars |
| **7 September: "showed his map to the local board"** | **WRONG -> B1** (Snow "represented the above circumstances"; the map came later; sources 1 and 6) |
| Handle off the next day; SEPT 8 calendar card | OK (8 Sept, sources 1 and 6) |
| New cases very few soon after; outbreak already fading, Snow said so | OK (Snow quoted in sources 1 and 6); bar chart falls before the handle marker, consistent |
| "His map made the case" | Acceptable (the map made the scientific case later; not a claim about the board) |
| Water later traced to leaking waste; well cross-section with a leaking pipe | OK (source 1: faulty cesspool) |
| Brewery near the pump, no worker caught cholera, daily beer allowance, seldom drank from the pump | OK per source 1 ("none of the workers ... contracted cholera ... daily allowance of beer"). Snow's own text adds "at least in a severe form", from memory, UNVERIFIED this session; accepted simplification, no action |

## Rubric scores (`workflow/rubric.json`; scores aid review, not predictions of views or retention)

### Technical (objective)
| item | result | basis |
|---|---|---|
| specs | PASS | ffprobe: 1080x1920, 30/1, 61.366 s (preset 55-70), h264 + AAC 48 kHz, BT.709 |
| loudness | PASS (not scored by me) | QA report: -14.1 LUFS, peak -2.5 dBFS; cues.md: TP -2.50 dBTP |
| frame_integrity | PASS | QA: no black, white, frozen or pop frames. My scan: 0 near-identical consecutive frames. M2 is a geometry artefact, not a frame-integrity failure. |
| audio_integrity | PASS | No silences or dropouts (QA). Voice about 23 dB over music in speech (my stem measure; the rubric needs at least 6 LU). |
| caption_sync | PASS | Caption onsets against `words.json` onsets: median -45 ms, p10 -62 ms, p90 -33 ms, 0 of 218 beyond 0.2 s, i.e. within 2 frames |
| safe_area | PASS | Caption band at 57-63% of height, x 15-85%; platform_check pass |

### Editorial (1-5)
| item | score | justification against the anchors |
|---|---|---|
| hook | 3 | The line poses a specific question (why a handle?) with a caption on frame 0, but the first-frame image does not show the act (M1). Clear premise by 2 s, mild visual curiosity. |
| promise_payoff | 4 | Answers the hook (the handle comes off, with an honest caveat) and adds the brewery twist with a callback to the frame-0 brewer on the last word. The handle beat itself is visually weak (M3). |
| story_logic | 4 | Every beat follows: belief, investigation, map, board, handle, caveat, cause, exceptions, brewery. The exceptions test comes after the board for story order, which is fine. Factual accuracy is scored separately as B1. |
| pacing | 4 | 3.57 words/s (in the 3.35-3.80 range), longest voice pause 0.39 s, 25 shots or links (about 24 per minute). Sags at 6-13 s (M5). |
| originality | 3 | The Snow pump is a very well-known story. The honest caveat and the beer ending are a fair angle, but the premise is familiar. |
| visual_storytelling | 3 | Illustrates most lines and adds information in places (falling chart with the handle marker, green well water, the tick). The three key beats (hook act, death toll, handle off) do not read when muted. |
| character_acting | 3 | Readable poses but limited expression: mostly standing figures, few face swaps (the reference swaps every 0.1-0.2 s). Good deadpan on the final brewer. |
| voice_delivery | 4 | Rate, pause lengths and sentence rhythm fit the profile, and every word was recognised. Emphasis and emotion cannot be checked without hearing (UNVERIFIED). |
| sound_design | 3 | Beds and cut punctuation support the picture, and the voice is clear of masking. Two event cues miss by 200-420 ms (M3, M4), and several cues have no visible source (m14). |
| caption_readability | 4 | One word per card, white with a black outline, readable everywhere including on white paper at 39.5 s. Placement, size and lead differ slightly from the guide (m1). |

Editorial mean = 35/10 = **3.5**. Each item is at least 3, but the mean is 0.1 under the 3.6 acceptance line. Fixing M3 and M4, which only means moving two cues in the cached mix, would justify sound_design 4 and a mean of 3.6.

### Style fidelity (against `research/track-a/STYLE_GUIDE.md`)
**3**. It is recognisably Format 1:
- round white heads, stick limbs and costume torsos in lit 3D sets;
- voice from 0.0 s, "He + past-act" hook, caption on frame 0, one-word captions;
- -14 LUFS, no intro, outro or CTA, ends on the last word;
- a prop planted at frame 0 and paid off at the end;
- 8-frame dissolves at location changes.

The deviations:
- caption y and size (m1);
- few expression swaps;
- several near-held framings (0-2 s, 6-13 s);
- pastel, purple-shaded grade rather than strong complementary blocks;
- thin key props at phone size (M1, M3).

### Domain (stickman profile, 1-5)
| item | score | note |
|---|---|---|
| Pose readability and silhouettes | 3 | Bodies read. Key props (handle, pen) are too thin to read at thumbnail size. |
| Staging | 3 | One idea per frame most of the time. The hook and the handle beats hide the pump. Several soft-focus heroes (m8, m11). |
| Motion continuity | 3 | No direction flips. Card edge-on (M2), floating handle (M3), mug pop (m10). |
| Expressive acting | 3 | Deadpan and smiling faces read, with few reactions (the board barely reacts to the map). |
| Comedic timing | 3 | The final line lands on the deadpan brewer with a 0.67 s hold. No beat before "Not one of them caught cholera" (the gap is 0.25 s). |
| Clarity of visual storytelling | 3 | The middle of the video (map, chart, well, brewery) reads when muted. The opening and the handle beat do not. |

## Change of opinion after reading the producer material

Read after INITIAL_JUDGMENT.md: `audio/cues.md`, `PICTURE_NOTES.md`, `BRIEF.md`, `STORYBOARD.md` (grep of shots 1, 2, 6, 9, 11, 13, 14, 15, 20, 21, 25), `out/tracka-pump/qa/report.md`, `out/tracka-pump/platform/platform.json`. There is no `review/TECH_REPORT.md`. I did not open `review/stills_sheet.jpg`.

- **SFX "to check" item resolved.** The 49.99 transient is labelled "notebook tick" and was placed in the voice gap, but the tick card pops at 49.57, so this became major M4. The 4.19 cue is "pump splash" and 9.95 is "hooves": ambience, not event cues, so they are not sync errors (minor m14). The 33.73 cue is confirmed as "handle clank off" (M3 stands). 25.62 is "map pin thud (red ring)": 220 ms after the ring but on the snap zoom, so minor m6.
- **B1 confirmed as intended content, not a voice slip.** BRIEF says "He took the map to the parish board on 7 September" and "the map convinced the board". Storyboard shot 13 says "Doctor holding the map up before three boardmen". The blocker stands, and it covers both the narration and the shot-13 picture.
- **M1, M3, M5 consistent with the producers' own "Known weak spots"** (pump hidden behind people; "the lamp post reads as a blue pillar"; shutters barely visible). PICTURE_NOTES says the handle is "lifted in 14 as a 2D handle in a workman's hand", but no hand is visible in the export, so M3 stands.
- **m1 (caption y 60%, 0.065 s lead) is a deliberate production choice.** It stays minor.
- **M2:** the storyboard describes shot 2 as a pull back and rise, so the overhead edge-on cards look unplanned. It stays major and borderline. It would only become a blocker if the producer decides that any visible card edge must be removed.
- No score changed.

## What I inspected

- **Evidence kit** (`productions/tracka-pump/review/kit/`, built by me with `tools/review_kit.py`):
  - `sheet_000.jpg`-`sheet_012.jpg`: all 368 frames at 6 fps covering 0.00-61.37 s, every sheet viewed;
  - `hook_strip.jpg`: every frame f0-f89;
  - `loudness.png`/`loudness.json`;
  - `cuts.json` (18 cuts);
  - `stills/s00_000.98.jpg` at full size (the other stills were covered by the sheets);
  - `transcript.json`: my faster-whisper fallback, 217 words, all matching narration.txt.
- **Every-frame strips I built** (scratch): 2.50-3.20 (f75-f95), 4.10-4.80 (f123-f143), 25.10-25.75 (f753-f772), 32.60-34.00 (f978-f1019), 49.30-50.20 (f1479-f1505), 54.40-54.90 (f1632-f1646), 56.20-56.80 (f1686-f1703), 59.20-60.50 (f1776-f1814).
- **Full-size or half-size stills:**
  - 0.00, 11.5, 14.2, 16.90, 19.5, 25.90, 29.6, 39.60, 47.2, 50.30, 52.20, 53.5, 56.40, 56.60, 57.30, 60.10;
  - a crop at 60.8;
  - 6.2, 7.2, 8.2, 9.2, 10.0, 24.9 and 25.2 at 360 px;
  - the last frame.
- **Audio:**
  - export vs `mix.wav` envelope match;
  - voice-stem silence runs (max 0.39 s);
  - SFX-stem transient onsets (20 events);
  - voice-to-music ratio in speech;
  - caption-onset detection (218 changes) against `words.json` and whisper.
- **Motion:** per-frame luma difference, caption band masked; per-second means.
- **Sources re-fetched this session:** Wikipedia "1854 Broad Street cholera outbreak" (raw wikitext); MSU "Snow & the pump handle".

## What I could not verify

- Anything that needs hearing: voice timbre, emphasis, emotion, pronunciation (whisper recognised every word, which is a proxy only), and SFX identity. SFX identities are taken from cue labels.
- The London Museum, UCLA, CDC and Gavi pages (not re-fetched), and the full text of Brody et al. 2000 (paywalled; cited through source 1 and my general knowledge).
- True on-device viewing. Phone size was simulated with downscaled sheets.
- Platform UI overlays beyond `platform.json` (pass).
