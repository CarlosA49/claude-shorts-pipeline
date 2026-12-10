# COST: tracka-glider

Counted with a script over voice/segments.json (Python, len() of each "text").

| Segment key | Characters | Words |
|---|---|---|
| seg1_hook | 315 | 55 |
| seg2_engines | 246 | 42 |
| seg3_luck | 152 | 28 |
| seg4_slip | 237 | 45 |
| seg5_payoff | 260 | 44 |
| **Total** | **1210** | **214** |

- Segments: 5. One narrator, no speaker tags. Model eleven_v4. Voice id: same as the prototype (wL5XZMjDi4k4GNoG3ZFW, "Miles - Clear Explainer Narrator").
- narration.txt is 1215 characters because it has 5 line-break characters between segments; billed text is 1210.
- One clean take = 1210 characters. Budget for re-rolls: 2 takes = 2420, 3 takes = 3630. The prototype needed 2 takes per segment; plan for 2420.
- Estimated duration at 3.6 words/s: 59.4 s (56.3 s at 3.8, 62.9 s at 3.4).

## SFX list (all local synthesis via audio/ dsp, instruments and sfx_gen; 0 ElevenLabs characters or credits)
Each is short (150 ms or less unless noted), placed in word gaps or on cut frames, ducked 6 dB or more under any word. No SFX under the key lines (0.0-5.6 s, 41.4-47.2 s, 55.0-59.4 s); the video ends on the last word with no tail.
| Cue | Approx time | Source |
|---|---|---|
| Paper flap, hose clunk, gauge tap, wet slide, pencil scratch | 5.6-15.3 (quiet, in gaps) | local |
| Alarm beep | 17.7 | local |
| Engine spin-down whoosh | 19.0 | local |
| Panel click series | 20.0-22.0 | local |
| Turbine whirr | 22.6 | local |
| Pop (thought bubble) | 29.3 | local |
| Pedal creak | 37.0 | local |
| Gear thunk, wobble | 47.4, 49.2 | local |
| Scrape, then thud | 50.5, 53.2 | local |
| Passenger cheer (quiet) | 54.0 | local |
| Wind and cockpit hum bed | whole | local |
| Music bed (original, ducked 15-20 dB under voice) | whole | local |

ElevenLabs SFX generation is not planned. Loudness target -14 LUFS, true peak -2 dBFS.
