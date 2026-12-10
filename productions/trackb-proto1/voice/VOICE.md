# Voice: trackb-proto1 (2026-12-05)
- Narrator (Theo): ElevenLabs library voice **Omar** (`kc6hJOK1QW8vVAVhpSh6`); Mom: **Lena** (`roYauZ4bOLAKvVZTPLre`). Same voices as the PoC (already approved for Track B; no audition). Model eleven_v4.
- Takes: 7 segments x 2 takes (flow KaqauTGAGHjAjisIDihP), cached by sha1 key in `takes/`, both takes in `takes/cand/`; pick = smallest longest gap (`tools/el_takes.py`). Ledger: `ledger.json`.
- Assembly: `assemble.py` -> `tools/voice_assemble.py` with `assemble.json` (narrator tempo 1.45, Mom 1.2, gap cap 0.28 s source, 0.18 s between segments). Native rate was 2.77 w/s; tempo alone at 1.25 gave 3.47 w/s. Output `voice.wav` 82.98 s, `words.json`.
- Checks: rate 3.90 w/s (profile 3.7-4.3; PoC was 3.1, critic M6), gaps >= 0.15 s 13.7/min (9-20), median 0.17 s (0.15-0.22), longest 0.23 s, none over 0.25 s; first word at 0.00 s. Transcribed back (faster-whisper medium, no prompt): no word errors except numbers as digits; checked at 1.38x and 1.45x.
- Not checked by ear: atempo 1.45 artefacts (WSOLA, pitch kept). Listen before final; fallback is tempo 1.38 (3.8 w/s).
- Credits: 3,380 (reported totals in `workflow/ledger.jsonl`).
