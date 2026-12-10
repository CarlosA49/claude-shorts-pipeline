# STORYBOARD: The Late Book (trackb-proto1)

Times are estimates at 4.0 words/s plus 0.15 s per segment join (325 words, narration ends at 82.2 s, final hold to 82.8 s). Real times come from ElevenLabs word timestamps (`voice/words.json`); every shot starts on the first word of its anchor phrase, so re-time by anchor, not by seconds.

## Frame rules (all shots)

- 1080x1920. Captions: one lower-case word, centred at 61% of frame height (band 56-66% = caption zone). Keep faces, face decals and key props out of 56-66%: faces and book faces centre at 22-46%; secondary props at 68-78%.
- Key props (book cover, signs, slot, hatch, calendar) stay entirely above the 80% line (bbox bottom < y 1536 px). The bottom 20% is overlay zone: only floor, feet or legs there.
- Shot 1 opens dutch-tilted (about 18 degrees) and levels inside 4-7 frames (0.07-0.12 s at 60 fps). Later hard cuts only; white flash on the first frame of shot 32 (DAY 10 night) and on the stamp frame of shot 60. Snap zooms on shots marked SZ.
- Cuts land on word starts (all anchors below are word starts). Insert = prop or reaction cutaway with no acting, cheap to build.
- Decal faces (Theo T-, Mom M-, Book B-): guilt = raised inner brows + one sweat drop (T-worried), never angled-down angry brows. Angled-down angry brows are used only on the Book (B-glare, B-furious); Mom's M-stern has level brows.
- Colour script: warm yellow-orange by day (kitchen), indigo night (bedroom day 10 wake, hallway chase), red tint on the furious book, pale blue-grey dusty light for the attic ending.
- SFX: marked only in sentence-end gaps (0.15-0.2 s) with a very short body; tails ducked at least 12 dB under the next word. No SFX under the hook, the three Mom lines or the final line. The narrator speaks the 'thump' sound words.

## Shot table

| id | start-end (s) | anchor word | set | framing | camera | action | face decal | insert | SFX (in gap) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.00-0.75 | in my world | BED | ECU, book cover fills frame, face of book upper third (y 30%), tilted 18 deg | dutch level in 6 frames, then slow push | Book (cover BIG VOLCANOES, red LATE stamp slams on) lies on bedroom floor; two tiny legs spring out under it by 0.7 s | B-sleepy | no | none (hook) |
| 2 | 0.75-1.50 | a library book | LIB | MCU, shelf wall, one gap in a row of books (gap centred y 35%) | snap zoom into the gap | Library shelf, a single book slot empty | none | yes | none (hook) |
| 3 | 1.50-2.00 | that's late | LIB | ECU due-slip with a red LATE stamp slamming down, slip at y 34% | snap zoom | Stamp thuds, ink splash | none | yes | none (hook) |
| 4 | 2.00-2.50 | grows legs | BED | CU, book low-angle from the floor, legs at y 70-78% | snap zoom (SZ) | Legs pop out to full little legs, book stands up and wobbles | B-sleepy | no | none (hook) |
| 5 | 2.50-4.00 | so what does | BED | CU Theo, head y 32% | push in | Theo tilts his head, one brow up | T-curious | no | none |
| 6 | 4.00-4.75 | after ten days | BED | CU wall calendar, the 10 circled in red, overlay '10 DAYS' at y 12%, calendar y 36% | snap zoom onto the 10 | Red circle draws around the 10 | none | yes | none |
| 7 | 4.75-5.75 | day one | BED | ECU, tiny legs and cover bottom at y 40%, overlay DAY 1 | locked, slight handheld | Tiny legs kick in the air | B-sleepy | yes | tiny boing in gap after 'legs.' (short, no tail) |
| 8 | 5.75-7.25 | day four | KIT | CU insert, envelope on doormat, book leg stepping on it, address text '12 OAK ST' at y 38%, overlay DAY 4 | snap zoom to address | Book reads the envelope, nods | B-soft | yes | none |
| 9 | 7.25-9.00 | day seven | BED | ECU door handle at y 36%, small book leg hops up to grab it, overlay DAY 7 | push in | Handle dips under the little leg | none | yes | none |
| 10 | 9.00-10.75 | day ten | BED | ECU book face y 34%, red tint, overlay DAY 10 | snap zoom | Book glares straight at lens | B-glare | yes | none |
| 11 | 10.75-12.75 | i'm theo | KIT | MCU Theo, head y 28%, kitchen warm | handheld push | Theo waves, then shrugs on 'forget everything' | T-smile then T-sheepish on 'forget' | no | none |
| 12 | 12.75-13.25 | my lunch | KIT | CU, lunchbox on counter, y 40% | jump cut punch-in | Lunchbox left alone, one wrapped sandwich spills out | none | yes | none |
| 13 | 13.25-13.75 | my homework | BED | CU, homework sheet on floor with a footprint, y 40% | jump cut | Sheet with a sneaker print and a big red F | none | yes | none |
| 14 | 13.75-14.75 | once | KIT | MCU, birthday cake with 10 melted candles on table (top y 34%), party hat on empty chair | push in | Candles flicker down, nobody at the table | none | yes | none |
| 15 | 14.75-17.25 | so my library book | BED | ECU cover BIG VOLCANOES, title at y 22%, face at y 44% | slow push | Book lies closed on the desk, legs hidden behind it, title legible | B-sleepy | yes | none |
| 16 | 17.25-18.75 | on the day it was due | KIT | WIDE kitchen, Mom at counter (head y 26%), Theo at table, book without legs on table corner (y 72%, above 80%) | push in | Mom stirring a pot, Theo swinging legs, book sits still | M-warm, T-smile | no | none |
| 17 | 18.75-20.90 | mom said | KIT | MCU Mom, head y 28% | push in | Mom raises one finger | M-stern | no | none |
| 18 | 20.90-22.30 | we always give things back | KIT | MCU wall sign 'RULE #1 WE GIVE THINGS BACK' at y 30% | snap zoom | Sign next to the fridge, Mom's finger enters frame pointing at it | none | yes | none (Mom line) |
| 19 | 22.30-23.30 | i said tomorrow | KIT | MCU Theo, head y 30% | handheld | Theo nods quickly with a nervous smile, one sweat drop | T-sheepish | no | none |
| 20 | 23.30-25.05 | then i said it | KIT | CU calendar pages flipping, X marks stamping 1 to 9, y 36% | fast jump, 3 internal jump cuts | Calendar days 1-9 stamped fast | none | yes | 3 quick stamp ticks in sentence gaps only if gap (short) |
| 21 | 25.05-27.05 | on day one | BED | WIDE low, bed on right, book creeps out from under the bed (feet y 76%), overlay DAY 1 | push in | Tiny legged book peeks from under the bed | B-sleepy | no | none |
| 22 | 27.05-29.05 | how do you hide | BED | CU Theo, head y 30%, glances around | handheld | Theo bites lip, looks left and right | T-worried | no | none |
| 23 | 29.05-30.05 | i tried my closet | BED | MCU closet door open, Theo shoves the book in (heads y 28%, book y 70%) | snap zoom on the shove | Theo shoves the book in and shuts the door | T-worried | no | door thud in gap after 'closet,' (short) |
| 24 | 30.05-30.80 | the laundry pile | BED | CU laundry pile, little legs sticking out, y 38% | jump cut | Book legs wriggle out of the pile | none | yes | none |
| 25 | 30.80-31.80 | and the cereal box | KIT | CU cereal box on counter, book legs poke out of the bottom, y 38% | jump cut | Legs kick out of the cereal box, cereal pours | none | yes | none |
| 26 | 31.80-34.05 | every time | KIT | OTS: Theo CU in front (head y 26%), book out of focus behind him taking three steps (book y 62-74%) | handheld, rack focus to the book on 'behind me' | Theo glances back, eyes wide; the book stomps three steps and freezes when he turns | T-scared, B-glare | no | none (narrator speaks 'thump') |
| 27 | 34.05-36.30 | on day four | KIT | WIDE kitchen, Theo walks circles around table, book follows 3 steps behind, overlay DAY 4 | orbit | Both walk circles, Theo glances back | T-worried, B-glare | no | none |
| 28 | 36.30-38.30 | on day seven | BED | ECU lock knob being turned, y 38%, overlay DAY 7 | push in | Hand turns a little brass lock | none | yes | lock click in gap after 'door.' (short) |
| 29 | 38.30-39.30 | it opened the door | BED | MED door, the book hops onto the handle (handle y 40%), door swings open | snap zoom (SZ) | Book swings on the handle, door opens, book glares | B-glare | no | none |
| 30 | 39.30-41.80 | on day eight | BED | CU chair wedged under door handle, y 36%, overlay DAY 8 | push in | Hand jams a chair under the handle | none | yes | none |
| 31 | 41.80-42.80 | it pushed the chair | BED | MED low, the book shoves the chair across the floor, chair y 66-76%, book face y 40% | snap zoom (SZ) | Chair skids away, door swings | B-glare | no | chair scrape in gap after 'chair.' (short) |
| 32 | 42.80-43.55 | on day ten | BED | WIDE night, indigo, Theo asleep in bed (head y 40%), overlay DAY 10, white flash on first frame | push in | Theo sleeps, moon in window | T-sleep | no | none |
| 33 | 43.55-44.30 | i woke up | BED | ECU Theo's face, eyes y 34% | snap zoom | Eyes open wide | T-wake then T-scared | no | none |
| 34 | 44.30-46.05 | and it was standing | BED | CU book on pillow, big (scale 1.4), red-lit, face y 36% | snap zoom | Book stands on the pillow, glaring, steam puffs | B-glare | no | none |
| 35 | 46.05-47.05 | its cover said | BED | ECU cover title VOLCANOES at y 22%, orange lava art, thin smoke | tilt down then locked | Cartoon volcano on the cover, smoke puffs | none | yes | none |
| 36 | 47.05-48.55 | its face looked | BED | ECU book front, face y 40%, red tint, steam from the pages | snap zoom (SZ) to the face | Cover with volcano art, brows crush down, steam puffs | B-furious | no | none |
| 37 | 48.55-49.55 | i screamed and ran | BED | MED Theo, head y 30%, leaps out of bed and runs to camera | handheld shake | Theo startles and runs out the door | T-scared | no | none |
| 38 | 49.55-51.55 | it chased me | HALL | WIDE hallway, Theo runs toward lens (head y 32%), book chases behind with pages flapping (book y 55-75%) | dolly back, slight dutch | Run cycle and book stomp cycle, pages flap visibly | T-scared, B-furious | no | none |
| 39 | 51.55-52.30 | thump thump thump | HALL | LOW ANGLE, book legs stomp past lens, Theo tiny in the distance (y 30%) | snap zoom | Legs thump toward lens | B-furious | no | none (narrator speaks 'thump') |
| 40 | 52.30-53.55 | i skidded | KIT | WIDE kitchen door, Theo skids to a stop (head y 30%), arms out | snap zoom | Theo skids, startle pose | T-scared | no | none |
| 41 | 53.55-54.45 | and mom said | KIT | MCU Mom, head y 28% | push in | Mom turns, looks surprised | M-shock | no | none |
| 42 | 54.45-55.70 | is that our | KIT | MCU Mom, head y 28%, her arm points off right toward the book | handheld push, SZ on 'right now' | Mom points, then swaps to a stern look | M-shock then M-stern | no | none (Mom line) |
| 43 | 55.70-57.10 | take it back | KIT | CU Mom, head y 28%, stern | snap zoom on 'right now' (SZ) | Mom jabs her finger toward the door | M-stern | no | none (Mom line) |
| 44 | 57.10-58.10 | i said i'm sorry | KIT | CU Theo, head y 30%, tears | push in | Theo lowers his head, then looks up | T-sorry | no | none |
| 45 | 58.10-60.35 | and held out | KIT | MED two-shot over Theo's outstretched hand (hand y 40%) toward the book (y 40-70%) | push in | Hand out, the book stops, its legs freeze mid-step | B-soft | no | none |
| 46 | 60.35-62.10 | it grabbed my finger | KIT | ECU a page hooks Theo's finger, y 38% | snap zoom | Page curls around finger | B-soft | yes | none |
| 47 | 62.10-63.85 | and we walked | LIB | WIDE library entrance at dusk, orange light, both walk side by side (heads y 30%) | dolly side | Theo walks, book holds his finger and waddles | T-relieved, B-soft | no | none |
| 48 | 63.85-64.85 | at the book drop | LIB | MED book-drop box with sign 'BOOK DROP' at y 30%; Theo and book arrive at its base | snap zoom | They stop at the box | T-smile, B-soft | yes | none |
| 49 | 64.85-66.60 | it climbed into | LIB | MED the book climbs up into the slot by itself, slot y 30% | tilt up | Book scrambles up and in | B-soft | no | slot clank in gap after 'itself.' (short) |
| 50 | 66.60-68.35 | then it turned around | LIB | CU book half inside the slot turns and waves a page, face y 36% | push in | Turns around, waves a page, smile | B-happy | no | small ding in gap after 'goodbye.' (short) |
| 51 | 68.35-70.10 | the slot went clang | LIB | ECU the slot flap swinging shut, y 36% | snap zoom | Flap swings shut with a tiny wave of dust | B-happy (eyes visible behind flap) | yes | none (narrator speaks 'clang') |
| 52 | 70.10-71.60 | i have never been | LIB | MED Theo walking away, head y 28%, thumbs-up relaxed arms | dolly | Theo walks off, calm | T-relieved | no | none |
| 53 | 71.60-73.35 | that night i promised | HALL | MED two-shot, Theo and Mom, hallway night, hatch visible on ceiling at top y 10% | slow push | Theo hugs Mom's arm, 'never again' | T-smile, M-warm | no | none |
| 54 | 73.35-74.75 | she went pale | HALL | CU Mom, head y 28%, cold tint | snap zoom | Face drains of colour, eyes drift upward | M-pale | no | none |
| 55 | 74.75-76.65 | rule number two | HALL | MCU wall, two signs: RULE #1 and a new handwritten note RULE #2 NOBODY OPENS THE ATTIC at y 22%; on 'attic' the camera tilts up to the padlocked ceiling hatch (y 20%), dust, chain | snap zoom then tilt up with dutch | A note pinned under the first sign; the hatch lock rattles very slightly | none | yes | none (Mom line) |
| 56 | 76.65-77.15 | above us | HALL | LOW ANGLE, Theo and Mom look up, heads y 22-32% | push in | Both look up, frozen | T-scared, M-pale | no | hatch creak starts in gap after 'us,' (short, tail ducked) |
| 57 | 77.15-77.90 | the hatch creaked | HALL | CU hatch lock falls open, dust drops, y 30% | snap zoom | Padlock drops, hatch swings open | none | yes | none (key line) |
| 58 | 77.90-80.15 | out stepped | HALL | LOW WIDE, giant dusty book fills the hatch, one huge leg lowering | pull out | Giant book steps down, dust drifts | B-grumpy-old | no | none (key line) |
| 59 | 80.15-80.90 | covered in dust | HALL | CU giant cover, cobwebs, face y 34%, grey-blue light | push in | Dust falls off the cover | B-grumpy-old | no | none (key line) |
| 60 | 80.90-81.65 | and twenty six | HALL | ECU due-slip with red stamp 'DUE 26 YEARS AGO' at y 34% | snap zoom | Stamp thuds on, ink splash | none | yes | none (key line) |
| 61 | 81.65-82.75 | years late | HALL | WIDE hallway, giant book looming (top y 15%), Mom covering her face, Theo staring, hold to end | slow pull out, no sting | Mom's hands go up, giant book tilts its head | M-pale, T-scared, B-grumpy-old | no | stamp thud in the final gap after 'late.' (after last word) |

Stats: 61 shots, mean 1.36 s, min 0.50 s, max 2.50 s, 6 cuts in the first 5 s, 24 inserts (39%).

## Asset list

### Characters (3; the Giant Book is a re-skin of the Book rig, not a fourth character)
1. **Theo** (narrator, 10): yellow blocky avatar, spiky blue hair accessory, light-blue shirt, dark-blue trousers. Voice-over only (Omar), no lip sync.
2. **Mom**: yellow blocky avatar, red hair accessory, red top. Voice: Lena. No lip sync; her lines are voice-over over her face shots.
3. **The Book "Big Volcanoes"**: custom hard-surface mesh (orange cover with volcano art and legible title, cream page-block, spine, two blocky legs with shoes, two thin page-arms). A face decal on the lower cover. Variants: day-one tiny (scale 0.25), grown (0.5), day-ten big (0.7); **Giant Book** (scale 2.3, grey-brown dust texture, cobwebs, grumpy-old decal).

### Sets (4)
- KIT: kitchen (kit, `blender/kit/env.py`). Add: table, wall sign slot (RULE #1), cereal box, lunchbox, cake and party hat props, front doormat with envelope.
- HALL: hallway (kit). Add: ceiling attic hatch with padlock and chain, two wall sign slots (RULE #1, RULE #2).
- BED: bedroom (new): bed with pillow, closet, desk, door with handle and brass lock, window with moon, laundry pile, wall calendar, floor prop slots.
- LIB: library (new, small): shelf wall with one gap, entrance with book-drop box and slot, dusk sky.

### Props (key props stay above the 80% line)
Due-slip with stamp (LATE, DUE 26 YEARS AGO), calendar with 10 X marks, envelope with address 12 OAK ST, door handle, lock knob, lunchbox, homework sheet with footprint, birthday cake with 10 candles and party hat, signs RULE #1 and RULE #2, cereal box, laundry pile, closet, BOOK DROP box, attic hatch. Overlay text (not props): '10 DAYS', DAY 1, DAY 4, DAY 7, DAY 10.

### Face decals needed (original PIL decals, `blender/make_textures.py`)
- Theo: T-smile, T-curious, T-sheepish, T-worried (inner brows raised, wobble mouth, sweat drop), T-scared, T-sorry, T-relieved, T-sleep, T-wake. Check if the kit already has smile, worried, startle.
- Mom: M-warm, M-stern (level brows, flat mouth), M-shock, M-pale (inner brows raised, sweat drop, grey-green tint).
- Book: B-sleepy, B-soft, B-glare (angled brows), B-furious (brows plus teeth, steam), B-happy, B-grumpy-old.

### New clips needed beyond idle/walk/waddle/look_around/shrug/point/startle/shoe_grow
Theo/Mom (humanoid rig): run, shove (arms forward), nod, wave, hand_out (arm extended), look_up, lie_sleep (static lying pose), wake_up_sit (fast sit-up), skid_stop (startle variant), hug_arm (Mom shot, reuse idle if too costly), pale_freeze (static).
Book rig (new rig, bones: Root, Cover, Pages, LegL, LegR, ArmL, ArmR): book_walk, book_stomp (angry), legs_pop (spring-out), book_hop_handle, book_climb_slot, book_flap_pages, book_wave, book_stop_freeze, book_turn, book_glare_idle, giant_step_down (from hatch).
Effects: steam puff and dust particles, white flash frame, snap-zoom and dutch tilt handled in `camera.json` (kit camera shot list).

### Set pieces for camera
Dutch tilt at shot 1 (18 degrees to level in 6 frames, 60 fps bake). Snap zooms marked SZ use FOV animation in `camera.json` (kit already writes FOV).
