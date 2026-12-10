# SCRIPT: "The Jet That Ran Out of Fuel" (working title; alt: "The Gimli Glider")

Track A, Format 1 (narrated true-story cartoon, round white-headed thin-limbed original characters). Preset cartoon3d. Voice: one narrator, model eleven_v4. All characters, lines and sets are original; the characters are illustrative stand-ins, not portraits of the real crew. No airline name, logo or livery.

## Sources (checked 2026-12-06)
1. Wikipedia, "Gimli Glider" (https://en.wikipedia.org/wiki/Gimli_Glider): 23 July 1983, Boeing 767-233; fuel-quantity system failed, fuel measured manually with a dripstick; fueler used 1.77 (lb/L) where 0.803 kg/L was correct; fuel load less than half of what was needed (22,300 kg needed); alarm at 41,000 ft, both engines stopped; ram air turbine; electronic instruments dark, battery backup instruments only; Captain Pearson an experienced sailplane pilot; First Officer Quintal had once served at the closed base at Gimli; forward slip; gear gravity drop, nose gear did not lock and collapsed; 69 aboard (61 passengers, 8 crew), no deaths, 10 mostly minor injuries; area around the runway "full of cars and campers".
2. AOPA Pilot, "The Gimli Glider", July 2000 (https://www.aopa.org/news-and-media/all-news/2000/july/pilot/the-gimli-glider): all three fuel gauges blank; mechanics, fuelers and first officer converted wrongly between pounds and kilograms, airline's metric switch contributed; fuel pump warning at 41,000 ft then both engines quit; only four standby instruments (compass, artificial horizon, airspeed, altimeter); ram air turbine powered primary flight controls; Pearson's glider background; crew vectored to the former RCAF base at Gimli; sideslip about two miles out, too high, to lose altitude without gaining airspeed; main gear locked, nose gear partly deployed; no deaths or serious injuries; runway used as a dragstrip by a sports-car club, aircraft stopped near "the racers and their families".
3. Today I Found Out, "That Time a Commercial Aircraft Ran Out of Fuel Mid-Flight" (https://www.todayifoundout.com/index.php/2014/05/time-commercial-aircraft-ran-fuel-mid-flight-gimli-glider/): computer broken so tanks measured by hand; pounds-per-litre value used where kilograms-per-litre was needed, plane carried roughly half the fuel; warnings at 41,000 ft, both engines flamed out; electrical systems and transponder lost; ram air turbine limited hydraulic power; Pearson glider experience; Quintal stationed at the old base; too high, forward slip; gear dropped by gravity, nose gear did not lock, nose collapsed; runway used for a sports car club "Family Day" with go-kart races and families present; no serious injuries.
4. CBC Archives, "When a metric mix-up led to the 'Gimli Glider' emergency" (https://www.cbc.ca/archives/when-a-metric-mix-up-led-to-the-gimli-glider-emergency-1.4754039): page returned HTTP 403 to the fetch tool; only its title and a search-result summary were seen (metric mix-up, wrong conversion, half the fuel needed, car race, families at Gimli). Used as supporting evidence only for the metric framing; no claim depends on it.

Claim-by-claim check (every narrated claim has at least two sources fetched and read):
| Narrated claim | Sources |
|---|---|
| 1983; a passenger jet | 1, 2, 3 |
| Fuel trouble at 41,000 feet (the alarm came at that altitude; the engines stopped shortly after) | 1, 2, 3 |
| Pounds used instead of kilograms | 1, 2, 3 |
| The airline was switching to metric; the 767 needed fuel in kilograms | 2 (metric switch), 1 (0.803 kg/L correct), 4 (title) |
| Fuel gauges blank | 2, 1 (system failed), 3 (computer broken) |
| Tanks measured by hand | 1 (dripstick), 3 |
| About half the fuel needed | 3 (roughly half), 1 (less than half), 4 |
| Alarm, then both engines stopped | 1, 2, 3 |
| Most instruments dark; compass and a few basic dials left | 2 (four standby instruments), 1 (battery backup instruments), 3 (electrical systems lost) |
| Wind-powered turbine dropped to keep the controls working | 1, 2, 3 (ram air turbine) |
| Captain an experienced glider pilot | 1, 2, 3 |
| First officer had once served at the old air force base Gimli; they aimed for it | 1, 3 (served/stationed), 2 (crew vectored to the base) |
| Too high to land | 2, 3 |
| Forward slip | 1, 2, 3 |
| Slip works like air pushing on the side, a brake: sinks fast without gaining speed | 2 (lose altitude without gaining airspeed), 3 (steep descent manoeuvre); the hand-in-car-window picture is our analogy, not a claim |
| Gear dropped by gravity | 1, 3 (2 says an alternate switch was used: wording "by gravity" follows 1 and 3) |
| Nose wheel never locked, collapsed, scraped, jet stopped | 1, 3, 2 (partly deployed) |
| All 69 survived | 1, 2, 3 (no deaths; "69" from 1 and 3) |
| Runway hosting a car race, families beside it | 2 (sports-car club, racers and families), 3 (Family Day, families present), 1 (cars and campers) |

Caveats and facts dropped:
- The error was a chain, not one person: the narration says "someone" and "the math used the wrong number" and does not blame the crew. Sources differ on who converted (mechanics, fuelers, first officer: source 2).
- Fuel shortfall: source 1 says "less than half" yet its figures (22,300 lb = 10,100 kg vs 22,300 kg needed) agree with "about half"; narration says "about half".
- Distance from the stopped jet to the spectators differs (about 500 ft in source 2, under 100 ft in source 3): DROPPED, no distance is given.
- Glide length (17 minutes), 35,000 ft descent figure, glide ratio, Winnipeg diversion, 10 minor injuries, passenger and crew split (61 and 8) and the airline's name: kept out on purpose (time or logo guidance); the 17-minute figure is consistent across sources and could be added if a caption is wanted.
- "Family Day" is only in source 3; the narration says "families gathered beside it", supported by 2 and 3.
- The line "engines stopped" follows the alarm; the narration does not claim the engines quit at exactly 41,000 feet.
- The flight's repair and return to service (sources 1, 2, 3) is not in the script.
- Reference channel check: no topic overlap with the inventory known in `productions/tracka-proto1/BRIEF.md`; earlier project topics (bridge, golf dimples, rats) not reused.

## Format numbers
Words 214, sentences 16 (mean 13.4 words), 3.6 words/s target = 59.4 s. Window 55-65 s and 3.4-3.8 words/s: met (3.4 w/s = 62.9 s, 3.8 w/s = 56.3 s). Segments: 5. Hook at 0.0 s. Note: `scripts/check_narration.py` does not exist in this project folder, so the counts above were done with a short Python script over voice/segments.json.

## Beats
| Beat | Target s | Narration (spoken) | What the picture shows |
|---|---|---|---|
| Hook | 0.0-5.6 | A passenger jet ran out of fuel at 41,000 feet, because someone used pounds instead of kilograms. | Plain white jet high in the sky with altimeter insert, fuel gauge needle sinking, a fueler picking the "LB" weight instead of the "KG" weight |
| Setting | 5.6-15.3 | It was 1983, the airline was switching to metric, and its Boeing 767 needed fuel counted in kilograms. Worse, the fuel gauges were blank, so the tanks were measured by hand, and the math used the wrong number. | METRIC poster with KG on it, jet on apron, three blank gauges, dipstick in a wing tank, form with the LB column circled |
| Escalation | 15.3-27.0 | The plane carried about half the fuel it needed. Then an alarm sounded, and both engines stopped. Most instruments went dark, leaving a compass and a few basic dials, and a wind-powered turbine dropped from the belly to keep the controls working. | Half-full tank vs "needed" line, red alarm, fan spinning down, panels going dark, turbine drops, captain's hands on the yoke |
| Luck | 27.0-34.7 | Luckily, the captain was an experienced glider pilot. And his first officer had once served at an old air force base called Gimli, so they aimed for it. | Captain in a toy-like glider flashback, first officer remembering with a thought bubble, jet turning toward a small airfield with tents and flags |
| Snap and analogy | 34.7-47.2 | Unluckily, they were too high to land. So the captain used a forward slip. Picture holding your hand flat out of a car window: turn the plane sideways and the air pushes against it like a brake, so it sinks fast without picking up speed. | Jet above the dotted glide line, crossed controls, arm and flat hand out of a car window, jet angled sideways with wind arrows, steep sink |
| Consequence | 47.2-55.0 | The landing gear dropped by gravity, but the nose wheel never locked. It collapsed and scraped along the runway until the jet stopped. All sixty-nine people aboard survived. | Wheels drop, nose wheel wobbles, nose folds with sparks, jet stops in dust, passengers cheer at the door |
| Callback | 55.0-59.4 | And the runway? That day, it was hosting a car race, with families gathered beside it. | Camera pulls back from the nose to a checkered flag, red race car, and a family on a blanket waving; ends on the last word |

On-screen text: one-word captions only (caption layer, 61% of frame height, 4 frames before each word) plus diegetic prop text: "41,000 FT" (altimeter), "LB" and "KG" (weights, form columns, tank sticker), "METRIC" (poster), "NEEDED" (tank line), "GIMLI" (airfield sign). No title card, labels, CTA, logo, airline name.

## Characters (5)
1. THE CAPTAIN: navy jacket, plain white cap with no badge, round white head, thin curved limbs; calm, dry; scarf in the glider flashback.
2. THE FIRST OFFICER: grey vest, headset, round white head; quick, helpful.
3. THE FUELER: orange vest, dipstick; confident, then mildly worried; not a villain.
4. THE FAMILY (3 instances): parent and child, picnic blanket, lawn chair; wave at the end.
5. The JET: plain white tube, grey stripe, no markings (illustrative, not a livery).

## Narrator
One narrator. Role: a dry, quick storyteller. Delivery: steady mid-range, brisk (about 3.6 words/s, 215 wpm), deadpan not shouty, tiny lift on "Luckily", "Unluckily" and the last line, no long pauses (none over 0.25 s planned). Voice: same library voice as the prototype ("Miles - Clear Explainer Narrator", id from segments.json). Model: eleven_v4.

CHAR_ESTIMATE: 1210
