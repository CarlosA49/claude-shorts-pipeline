# Voice: tracka-glider (2026-12-06)
- Narrator: ElevenLabs library voice **Miles - Clear Explainer Narrator** (`wL5XZMjDi4k4GNoG3ZFW`), model eleven_v4 (same voice as the approved Track A prototype; no new audition).
- Takes: 5 segments x 2 takes (flow ItRrtmertGnk7JpDG7hT), all 10 completed, none failed. Cached by sha1 key in `takes/`, both takes kept in `takes/cand/`; pick = smallest longest gap (`tools/el_takes.py`, status saved in `el_status.json`). Ledger: `ledger.json`.
- Assembly: `assemble.py` -> `tools/voice_assemble.py` with `assemble.json` (tempo 1.15, gap cap 0.24 s source, 0.16 s between segments, lead 0). Output `voice.wav` 61.91 s, 48 kHz mono, `words.json` (MCP word timestamps, re-timed; no Whisper alignment needed).
- Checks (`metrics.json`): 214 words, rate 3.45 w/s (profile 3.3-3.8), gaps >= 0.15 s 16.5/min, median 0.17 s, p90 0.21 s, longest 0.21 s, none over 0.25 s; F0 p10-p90 10.7 st; first word at 0.00 s.
- Transcribed back with faster-whisper medium (no script prompt): no word errors. Only "41,000" and "69" are written as digits, plus punctuation differences. The full pass dropped "That day," (58.56 s), but transcribing the 57-62 s slice on its own gives "That day, it was hosting...", so the words are in the audio and the full pass was wrong.
- Credits: narration 2,404 (307+246+152+237+260, x2), recorded in `workflow/ledger.jsonl`.
