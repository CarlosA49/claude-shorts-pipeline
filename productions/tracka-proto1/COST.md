# COST: tracka-proto1

Counted with a script over voice/segments.json (Python, len() of each "text").

| Segment key | Characters | Words |
|---|---|---|
| seg1_hook | 236 | 42 |
| seg2_crews | 289 | 56 |
| seg3_twist | 99 | 16 |
| seg4_logic | 212 | 46 |
| seg5_payoff | 297 | 52 |
| **Total** | **1133** | **212** |

- Segments: 5. One narrator, no speaker tags. Model eleven_v4. Voice id: null (to be chosen from the ElevenLabs library list).
- narration.txt is 1138 characters because it has 5 line-break characters between segments; billed text is 1133.
- One clean take = 1133 characters. Budget for re-rolls: 2 takes = 2266, 3 takes = 3399.
- Estimated duration at 3.6 words/s: 58.9 s (55.8 s at 3.8, 62.4 s at 3.4).

## SFX list (all local synthesis via audio/ dsp, instruments and sfx_gen; 0 ElevenLabs characters or credits)
Each is short (150 ms or less unless noted), placed in word gaps or on cut frames, and ducked 6 dB or more under any word. No SFX under the key lines (0.0-4.7 s, 33.6-40.3 s, 55.8-58.9 s); the video ends on the last word with no tail.
| Cue | Approx time | Source |
|---|---|---|
| Whoosh (whip or dive link) | 6.11, 17.50, 27.22 (none at 1.94: hook line) | local |
| Coin clink | 14.44 (very quiet; ducked) | local |
| Sewer drip and low room tone | bed under 6.1-27 s | local (bed) |
| Rat squeak/skitter swarm | 21.11 only (none under the snap line 29.2-31.7) | local |
| Pop (green flood, shot 6) | 10.4 | local |
| Pop and tick (tally board, ledger) | 17.7-18.3 | local |
| Stamp thud | 26.39, 51.9 | local |
| Scissor snip | 40.83 | local |
| Steam puff (purple flood) | 54.0 | local |
| Music bed (original, ducked 15-20 dB under voice) | whole | local |

ElevenLabs SFX generation is not planned; use only if a local cue fails review (a few hundred credits at most). Loudness target -14 LUFS, true peak -2 dBFS.
