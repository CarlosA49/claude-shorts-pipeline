# SCRIPT: The Late Book (trackb-proto1)

## Sources

No external factual or game-specific claim is made: the story is fiction and uses generic blocky toy avatars only (no Roblox names, logos, UI, Robux or assets). Format traits come from the project's own measurements:
- `research/track-b/STYLE_GUIDE.md` (hook formula 'In my world, <rule>', one-word captions, narrator child 9-11 with a parent catchphrase flipped at the end, numeric device, planted props, warm resolution then one-line sting, cuts on word starts, no CTA).
- `research/track-b/VOICE_PROFILE.md` and `style.json` (3.7-4.3 words/s, near-gapless read, sentences 6.5-9 words, 1-3 questions, sound words spoken by the narrator).
- `productions/poc-roblox/review/CRITIQUE.md` (findings M2, M3, M5, M6, m2, m4, m6 addressed at script and storyboard level; see BRIEF.md table).
- `docs/ROBLOX_STYLE_WORKFLOW.md` (kit capabilities, no lip sync).

Titles: working title 'The Late Book'. Library rule, 'DAY n' counter, the Rule #1/#2 signs, the 26-years-late book are all original.

## Title and logline

**The Late Book.** In a world where an overdue library book grows legs and hunts you down, a forgetful ten-year-old finds out what day ten looks like, and that his strict mom has her own overdue book.

## Cast

| Role | Voice | Notes |
|---|---|---|
| Narrator / Theo (10, first person, kid) | ElevenLabs 'Omar' kc6hJOK1QW8vVAVhpSh6, eleven_v4 | Reads all narration, including Theo's own quoted lines ('I said, ...') |
| Mom | ElevenLabs 'Lena' roYauZ4bOLAKvVZTPLre, eleven_v4 | Three short lines, each introduced by the narrator ('Mom said,') |
| The Book | no voice | Acts with face decals, stomps and page flaps; the narrator speaks its sound words |

No third voice is needed.

## Beats (target times at 4.0 words/s, from STORYBOARD anchors; fractions of 82.2 s)

| Beat | approx s | fraction | what happens |
|---|---|---|---|
| Hook + rule + question | 0.0-4.7 | 0-6% | Late book grows legs. 'What does a book do after ten days?' |
| Rule tour (rule of four) with DAY counter | 4.7-10.8 | 6-13% | Day 1 legs, day 4 address, day 7 doors, day 10 comes for you |
| Narrator intro, flaw, plant | 10.8-18 | 13-22% | Theo, 10, forgets lunch, homework, own birthday; the book, ten days late |
| Parent catchphrase | 18-23 | 22-28% | Mom: 'Rule number one in this house. We always give things back.' (planted sign) |
| Inciting event | 23-27 | 28-33% | 'Tomorrow' nine times, day one legs |
| Escalation | 27-45 | 33-55% | Hiding (closet, laundry, cereal), day 4 follows, day 7 lock, day 8 chair, day 10 pillow |
| Climax | 45-57 | 55-69% | Furious book, chase down hallway, kitchen, Mom: 'Take it back. Right now.' |
| Resolution | 57-70 | 69-85% | Sorry, finger grab, book drop, wave, 'clang'; never late since |
| Sting | 70-82 | 85-100% | 'Rule number two. Nobody opens the attic.' A giant book, 26 years late |

Hook promise: the first line asks what a late book does after ten days. Payoff: it comes looking for you (chase), and the sting repeats the premise with Mom's own book.

## Full narration with speaker (exactly as in `voice/segments.json`; tags in [] are v4 audio tags)

| Key | Speaker | Text |
|---|---|---|
| n1 | narrator | In my world, a library book that's late grows legs. So what does a book do after ten days? Day one, tiny legs. Day four, it learns your address. Day seven, it learns to open doors. Day ten, it comes looking for you. I'm Theo, I'm ten, and I forget everything. My lunch. My homework. Once, my own birthday. So my library book, Big Volcanoes, was ten days late. On the day it was due, Mom said, |
| m1 | mom | Rule number one in this house. We always give things back. |
| n2 | narrator | I said, "Tomorrow, Mom." Then I said it nine more times. On day one, my book grew tiny legs. How do you hide a book that walks? I tried my closet, the laundry pile, and the cereal box. Every time, I heard thump, thump, thump behind me. On day four, it followed me around the kitchen. On day seven, I locked my bedroom door. It opened the door. On day eight, I jammed a chair under the handle. It pushed the chair. On day ten, I woke up, and it was standing on my pillow. Its cover said volcanoes. Its face looked ready to erupt. I screamed and ran. It chased me down the hallway, pages flapping. Thump, thump, thump. I skidded into the kitchen, and Mom said, |
| m2 | mom | Is that our library book? Take it back. Right now. |
| n3 | narrator | I said, "I'm sorry," and held out my hand. The book stopped stomping. It grabbed my finger with one page, and we walked to the library together. At the book drop, it climbed into the slot by itself. Then it turned around and waved goodbye. The slot went clang. Best sound ever. I have never been late since. That night, I promised Mom, never again. She went pale. Mom said, |
| m3 | mom | [nervous] Rule number two. Nobody opens the attic. |
| n4 | narrator | Above us, the hatch creaked. Out stepped a book as big as a door, covered in dust, and twenty-six years late. |

## Per-line quote attribution (critic M5)

- Theo's lines are always introduced by 'I said,' (Tomorrow, Mom; I'm sorry) and are voiced by the narrator.
- Mom's lines are always introduced by 'Mom said,' / 'and Mom said,' and voiced by Lena. A new voice makes the switch unambiguous aloud.
- Every referred person or prop is shown on screen on its word: library book, legs, address, doors, lunch, homework, birthday, calendar, Mom, sign, closet, laundry pile, cereal box, kitchen, bedroom door, chair, pillow, cover, hallway, pages, hand, finger, library, book drop, slot, goodbye wave, attic hatch, giant book, dust.
- No visual contradicts a line: the book has no legs in the kitchen plant shot before day one (it is 'due', not yet late), grows tiny legs on day one, bigger by day ten, giant for the 26-year version.

## Stats

- Words: 325 (narrator 297, Mom 28). Sentences: 47, mean 6.9 words. Questions: 2 ('So what does a book do after ten days?', 'How do you hide a book that walks?').

- Estimated duration at 4.0 words/s plus 0.15 s per segment join: 82.2 s (+0.6 s end hold = 82.8 s). Window 75-95 s: OK. Cap 180 s: OK.

- No planned pause over 0.25 s. Segment joins are 0.15 s (set `assemble.py` gap to 0.15; no sentence gap added). Narrator rate target 4.0 words/s; if Omar reads slower than 3.9 words/s, set the TTS speed to 1.05-1.1.
- Pronunciation notes: 'Big Volcanoes' plain; 'twenty-six' spelled out; 'Theo' plain; 'thump, thump, thump' and 'clang' are spoken at normal speed.

CHAR_ESTIMATE: 1690
