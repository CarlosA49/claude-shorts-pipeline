# COST: tracka-emus

Counted with a script over voice/segments.json (Python, len() of each "text").

| Segment key | Characters | Words |
|---|---|---|
| seg1_hook | 299 | 49 |
| seg2_guns | 244 | 46 |
| seg3_retreat | 183 | 34 |
| seg4_second | 263 | 46 |
| seg5_payoff | 244 | 39 |
| **Total** | **1233** | **214** |

- Segments: 5. One narrator, no speaker tags. Model eleven_v4. Voice id wL5XZMjDi4k4GNoG3ZFW (Miles - Clear Explainer Narrator), same as tracka-proto1.
- narration.txt is 1237 characters because it has 4 line-break characters between segments; billed text is 1233.
- One clean take = 1233 characters. Budget for re-rolls: 2 takes = 2466, 3 takes = 3699.
- Estimated duration at 3.6 words/s: 59.4 s (56.3 s at 3.8, 62.9 s at 3.4).

## SFX list (all local synthesis via audio/ dsp, instruments and sfx_gen; 0 ElevenLabs characters or credits)
Each is short (150 ms or less unless noted), placed in word gaps or on cut frames, ducked 6 dB or more under any word. No SFX under the key lines (0.0-3.6 s, 26.4-28.9 s, 45.6-48.6 s, 55.8-59.4 s); the video ends on the last word with no tail.
| Cue | Approx time | Source |
|---|---|---|
| Emu rumble and dust (wheat run) | 8.06 (quiet) | local |
| Stamp thud (ARMY, PAID) | 13.33, 51.67 | local |
| Truck engine bed and whoosh | 13.61 (arrival), 38.33 | local |
| Gun click and spring pop (the jam) | 24.72 (gap only, no gunfire sound) | local |
| Calendar page flip | 29.0, 36.5 | local |
| Pop and tick (tally boards) | 30.4, 54.8 | local |
| Pen scratch | 42.2 (quiet) | local |
| Paper slap (poster) | 50.56 | local |
| Music bed (original, ducked 15-20 dB under voice) | whole | local |

No gunfire audio: the story is told with clicks and thuds, which keeps it light. ElevenLabs SFX generation is not planned. Loudness target -14 LUFS, true peak -2 dBFS.
