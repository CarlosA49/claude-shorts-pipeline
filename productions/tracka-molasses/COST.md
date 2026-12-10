# COST: tracka-molasses

Counted with a Python script over the segment texts (len() of each "text"; identical to voice/segments.json).

| Segment key | Characters | Words |
|---|---|---|
| seg1_hook | 290 | 51 |
| seg2_burst | 301 | 50 |
| seg3_damage | 183 | 30 |
| seg4_cold | 179 | 31 |
| seg5_payoff | 273 | 48 |
| **Total** | **1226** | **210** |

- Segments: 5. One narrator, no speaker tags. Model eleven_v4. Voice id: same as the Track A prototype (wL5XZMjDi4k4GNoG3ZFW, "Miles - Clear Explainer Narrator"); cache, generation_id and takes are null or empty until the first take.
- narration.txt is 1231 characters because it has 5 line-break characters (4 between segments, 1 trailing); billed text is 1226.
- One clean take = 1226 characters. Budget for re-rolls: 2 takes = 2452, 3 takes = 3678.
- Estimated duration at 3.6 words/s: 58.3 s (55.3 s at 3.8, 61.8 s at 3.4).

## SFX list (all local synthesis via audio/ dsp, instruments and sfx_gen; 0 ElevenLabs characters or credits)
Each is short (150 ms or less unless noted), placed in word gaps or on cut frames, ducked 6 dB or more under any word. No SFX under the key lines (0.0-5.0 s hook, 33.3-36.4 s the 21 line, 53.6-58.3 s final line); the video ends on the last word with no tail. The 21 line also has the music bed dipped 3 dB and nothing else.
| Cue | Approx time | Source |
|---|---|---|
| Brush stroke (soft, only in the gap before "notice") | none in 0-5.0 (hook line); a very quiet scrape allowed at 3.3 only if it sits in a word gap | local |
| Rivet hammering (rush) | 7.4-8.5 | local |
| Water pour (shallow test) | 8.7 | local |
| Drip loop (seam, pails) | 9.7-14.0, very quiet | local (bed) |
| Thermometer tick and icicle drip | 14.3-16.0 | local |
| Rivet ping | 19.5 | local |
| Low groan then tank crack | 20.4 (groan), 20.6 (crack, 200 ms, ducked) | local |
| Thick molasses slosh and rumble (wave) | 22.3-28.0, continuous but ducked 8 dB | local |
| Whoosh (speed dial needle) | 24.4 | local |
| Timber crack and girder bend | 28.2, 29.8 | local |
| Metal clang and spin | 31.6 | local |
| Wind and frost creak | 36.6-38.0 | local |
| Slow sticky squelch | 38.2-40.0 | local |
| Stamp thud (LIABLE) | 49.8 | local |
| Coin pour | 50.9 | local |
| Music bed (original, ducked 15-20 dB under voice; one steady drone, no melody over the 21 line) | whole | local |

ElevenLabs SFX generation is not planned; use only if a local cue fails review (a few hundred credits at most). Loudness target -14 LUFS, true peak -2 dBFS.
