---
name: elevenlabs-voice
description: Produce narration through the ElevenLabs MCP with per-track voice presets - budget estimate, short auditions, approval against the voice profile, segment-level generation and caching, ledger of characters used. Use at the voice stage of produce-short or whenever narration must be (re)generated.
---

# ElevenLabs voice procedure

Tools (claude.ai ElevenLabs connector): `account_get_usage`, `creative_list_voices`, `creative_design_voice` + `creative_save_designed_voice`, `creative_create_flow`, `creative_generate_speech`, `creative_get_flow_run_status`, `creative_get_model_guide`, `creative_get_model_schema`, `creative_transcribe_audio`. Generations start asynchronously: poll `creative_get_flow_run_status` (wait poll_after_seconds) until all_completed or has_failures. **Never repeat a generation call to retry** (it charges again); never raise generations_count.

## Presets
`voices/<track>.json`: {voice_id, voice_name, source ("library"|"designed"), model_id, settings, pronunciation: {word: respelling}, profile_targets: {rate_wps, pause_median_s, f0_range_st, ...}, auditions: [...], approved_at}. One file per track; never reuse a track's voice for the other track.
Voices must be ElevenLabs library voices or voices designed from a text description. Never clone or imitate a real creator's voice.

## Steps
1. Budget: `account_get_usage` -> remaining = character_limit - character_count. `tools/workflow.py budget-estimate productions/<slug>/narration.txt`. Plan = auditions (<= 3 x ~150 chars) + full narration + 30% retake reserve. If the plan exceeds remaining, stop and report.
2. Candidates: `creative_list_voices` with languages=["en"] and filters from the voice profile (age, descriptives, use_cases). Shortlist 3. Read `creative_get_model_guide` for the model before using delivery tags.
3. Auditions: one ~150-char line from the actual script per candidate, same text, in one flow. Download, run `tools/voice_metrics.py`, compare to profile targets in `voice/AUDITION.md` (table: metric, target, each candidate). Pick the closest; record why.
4. Full narration: split narration.txt into segments (sentences/beats). Cache key = sha1(voice_id + model_id + settings + text). Generate only segments without a cached take in `voice/takes/<key>.mp3`. Record each request in `voice/ledger.json` and `tools/workflow.py budget-record <chars> --what ...`; re-check `account_get_usage` after the batch and record the reported remaining.
5. Assemble -> `voice/voice.wav` (48 kHz mono), then word timings (`voice/align.py` pattern from golf: faster-whisper in the reverse-video venv, aligned to the script).
6. Validate: metrics vs profile; listen-proxies (transcribe back and diff against the script to catch mispronunciations). Regenerate only failing segments (counts against the retake reserve).
