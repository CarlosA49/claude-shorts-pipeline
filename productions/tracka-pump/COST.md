# COST: tracka-pump

Counted with a script over voice/segments.json (Python, len() of each "text").

| Segment key | Characters | Words |
|---|---|---|
| seg1_hook | 269 | 50 |
| seg2_map | 261 | 52 |
| seg3_handle | 285 | 54 |
| seg4_logic | 173 | 32 |
| seg5_payoff | 170 | 30 |
| **Total** | **1158** | **218** |

- Segments: 5. One narrator, no speaker tags. Model eleven_v4. Voice: "Miles - Clear Explainer Narrator" (id wL5XZMjDi4k4GNoG3ZFW, same as tracka-proto1); change only if the coordinator asks.
- narration.txt is 1163 characters because it has 4 line-break characters between segments (plus a final newline); billed text is 1158.
- One clean take = 1158 characters. Budget for re-rolls: 2 takes = 2316, 3 takes = 3474.
- Estimated duration at 3.6 words/s: 60.6 s (57.4 s at 3.8, 64.1 s at 3.4).
- voice/segments.json has empty takes, cache and generation_id: no ElevenLabs call has been made.

## SFX list (all local synthesis via audio/ dsp, instruments and sfx_gen; 0 ElevenLabs characters or credits)
Each is short (150 ms or less unless noted), placed in word gaps or on cut frames, and ducked 6 dB or more under any word. No SFX under the key lines (0.0-4.4 s, 52.2-53.9 s, 57.5-60.6 s); the video ends on the last word with no tail.
| Cue | Approx time | Source |
|---|---|---|
| Page flip (calendar, parchment) | 4.7, 28.4, 32.0 | local |
| Shutter clacks, shutter opens | 6.0-8.5 (gaps), 34.0 | local |
| Question pop, tick pop | 10.9, 49.4 | local |
| Door knock, pencil tap, pen scratch | 13.9, 15.4, 17.2 | local |
| Whoosh (map pull-back) | 21.9 | local |
| Water pour, drips | 26.0, 41.4 | local |
| Iron clunk (handle drops) | 33.5 | local |
| Gate creak, barrel rumble | 43.5, 49.5 | local |
| Beer pour | 53.9 | local |
| Street air bed, lamp hum, soft birds in the morning shots | whole (bed) | local (bed) |
| Music bed (original, quiet, ducked 15-20 dB under voice) | whole | local |

ElevenLabs SFX generation is not planned. Loudness target -14 LUFS, true peak -2 dBFS.
