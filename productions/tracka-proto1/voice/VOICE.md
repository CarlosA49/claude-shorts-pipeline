# Voice: tracka-proto1 (2026-12-05)
- Narrator: ElevenLabs library voice **Miles - Clear Explainer Narrator** (`wL5XZMjDi4k4GNoG3ZFW`), model eleven_v4, chosen by audition (`AUDITION.md`).
- Takes: 5 segments x 2 takes (flow T8grZXO4zS3oqOXRmf0L), cached by sha1 key in `takes/`, both takes kept in `takes/cand/`; pick = smallest longest gap (`tools/el_takes.py`). Ledger: `ledger.json`.
- Assembly: `assemble.py` -> `tools/voice_assemble.py` with `assemble.json` (tempo 1.15, gap cap 0.24 s source, 0.16 s between segments). Output `voice.wav` 58.68 s, `words.json` (MCP word timestamps, re-timed; no Whisper alignment needed).
- Checks: rate 3.61 w/s (profile 3.3-3.8), gaps >= 0.15 s 17.4/min (14-27), median 0.17 s, longest 0.21 s, none over 0.25 s; F0 p10-p90 11.7 st (11-13); first word at 0.00 s. Transcribed back with faster-whisper medium (no script prompt): no word errors except "twenty thousand" written as digits.
- Credits: auditions 528 + narration 2,266 (reported totals in `workflow/ledger.jsonl`).
