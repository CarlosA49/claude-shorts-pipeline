# COST: ElevenLabs budget for trackb-proto1

## Voice (model eleven_v4)
Characters are counted on the exact text of `voice/segments.json` (audio tags included).

| Segment | Speaker | Voice | Words | Characters |
|---|---|---|---|---|
| n1 | narrator | Omar | 77 | 392 |
| m1 | mom | Lena | 11 | 58 |
| n2 | narrator | Omar | 128 | 658 |
| m2 | mom | Lena | 10 | 50 |
| n3 | narrator | Omar | 70 | 373 |
| m3 | mom | Lena | 7 | 50 |
| n4 | narrator | Omar | 22 | 109 |
| **Total** | | | **325** | **1690** |

- Segments: 7 (4 narrator, 3 Mom). Total characters including tags: 1690 (spoken text only: 1680; the single tag '[nervous] ' is 10 characters).
- Narrator share: 1532 characters; Mom: 158 characters.
- Budget for takes: one take per segment is 1690 characters. Allow 1 retake of the three longest narrator segments (n2 658, n1 392, n3 373) = 1423 extra at worst, so plan for up to about 3113 characters. Mom's Lena lines are 50-58 characters each.
- Delivery: the narrator's first and last words are plain (no tags). Only Mom m3 has '[nervous]'. If Omar reads below 3.9 words/s, use speed 1.05-1.1 rather than regenerating.
- Join gaps: 0.15 s, no sentence gaps added; tempo per voice as in PoC `voice/assemble.py`.

## SFX list (all placed in sentence-end gaps or after the last word; none under key lines)
Shot references are the ids in STORYBOARD.md (anchor phrase in parentheses).

| # | SFX | Where (anchor) | Length | Source |
|---|---|---|---|---|
| 1 | tiny boing (legs sprout) | gap after 'legs.' (day one) | 0.15 s | synthesize locally |
| 2 | UI-less pop on calendar circle | gap after 'days?' | 0.12 s | synthesize locally |
| 3 | pen scratch / stamp tick | calendar X, 'tomorrow' flip | 0.1 s each | synthesize locally |
| 4 | door thud (closet) | gap after 'closet,' | 0.15 s | synthesize locally (low sine plus noise) |
| 5 | brass lock click | gap after 'door.' (day seven) | 0.08 s | synthesize locally |
| 6 | chair scrape | gap after 'chair.' (day eight) | 0.2 s | synthesize locally (filtered noise) |
| 7 | white-flash whoosh (day ten wake) | on the flash frame, between sentences | 0.15 s | synthesize locally |
| 8 | slot clank | gap after 'itself.' | 0.15 s | synthesize locally (metal ping plus noise) |
| 9 | small ding (wave) | gap after 'goodbye.' | 0.2 s | synthesize locally |
| 10 | hatch creak start | gap after 'us,' | 0.2 s, tail ducked 12 dB | ElevenLabs sound effect recommended (wood creak); local noise synth is the fallback |
| 11 | stamp thud (final) | after the last word 'late.' | 0.25 s | synthesize locally (low thud plus noise burst) |
| 12 | bed (continuous), 12-13 dB under voice | whole piece | 82 s | synthesize locally (low warm pad plus room tone, original; no sting at the end) |

- Needs ElevenLabs: only #10 (optional; one short generation, about 1 call). Everything else is local synthesis with the existing `audio/` modules (dsp, sfx_gen).
- Spoken sound words ('thump, thump, thump' twice, 'clang') are in the narration and need no SFX.
- Mix: SFX at -6 dB re voice, music/bed 12-13 dB under voice, integrated loudness -17 to -18 LUFS (Track B), true peak below -2 dBFS.
