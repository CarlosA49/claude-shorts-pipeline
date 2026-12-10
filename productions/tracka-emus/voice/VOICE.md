# Voice: tracka-emus (2026-12-06)
- Narrator: ElevenLabs library voice **Miles - Clear Explainer Narrator** (`wL5XZMjDi4k4GNoG3ZFW`), model eleven_v4 (approved Track A voice; no audition).
- Takes: 5 segments x 2 takes (flow MpgxTRk36CjDClNSWglV), all 10 completed, none failed. Cached by sha1 key in `takes/`, both takes kept in `takes/cand/`; pick = smallest longest gap (`tools/el_takes.py`, status in `el_status.json`). Ledger: `ledger.json`.
- Assembly: `assemble.py` -> `tools/voice_assemble.py` with `assemble.json` (tempo 1.15, gap cap 0.24 s source, 0.16 s between segments, lead 0). Output `voice.wav` 66.39 s, 48 kHz mono, `words.json` (MCP word timestamps, re-timed).
- Checks (`metrics.json`): 216 words, rate 3.25 w/s (**slightly below** profile 3.3-3.8; the number-heavy lines such as "nine hundred and eighty-six" are read slowly), gaps >= 0.15 s 18.1/min, median 0.21 s, p90 0.21 s, longest 0.21 s, none over 0.25 s; F0 p10-p90 10.3 st; first word at 0.00 s. If the rate must reach 3.3, raising tempo in `assemble.json` to about 1.17 and re-running `assemble.py` would do it without new generations (not done here).
- Transcribed back with faster-whisper medium (no script prompt): no word errors. Only spelled-out numbers came back as digits ("20 000", "10 000", "8th", "2 500", "986", "57 000", "10").
- Credits: narration 2,486 (309+244+183+263+244, x2), recorded in `workflow/ledger.jsonl`.
- Re-assembled 2026-12-06 at tempo 1.17 to meet the 3.3 w/s floor: voice.wav 65.27 s, 3.31 w/s, longest gap ~0.20 s, first word 0.00 s.
