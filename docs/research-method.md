# Reference research method

Applies to both tracks. The tracks stay separate: separate folders, separate guides, separate presets. Blend only when asked.

## Sampling
1. `research/track-<x>/inventory.json` lists up to 50 Shorts (public metadata, deduplicated, channel pages and non-video entries removed).
2. Pick 5 for deep analysis, varied across upload date (old/new), format (recurring series vs one-offs, visible from titles and covers), and public view count (high, middle, low). Record why each was picked.
3. Hold out at least 2 accessible videos. Do not look at them while writing the guide. After the guide exists, check them against it and record hits and misses (generalization check).
4. Expand beyond 5 only when a new video shows a pattern the guide does not cover.
5. Record unavailable videos with the error. Never describe a video you could not open.

## Evidence per video (all cached in the evidence store)
```
evidence.py fetch <id> --track X        # video + metadata
evidence.py measure <id>                # reverse-video: cuts, shot lengths, words/s, captions (OCR), palette, loudness, SFX, music
evidence.py watch <id> --detail token-burner --resolution 720   # scene-aware frames, uncapped
evidence.py rea <id>                    # rea-video shot breakdown + VIDEO.md (tools-only; method calls are hypotheses)
evidence.py strips <id> 0.0,<cut1>,<cut2> --dur 0.8            # every frame around the hook and key cuts
```
For the hook, always strip 0.0-3.0 s at full frame rate. For rapid edits, strip around every cut in the first 10 s and around each punchline.

## Labels
- OBSERVED: seen or heard; give mm:ss.ff and the evidence file.
- MEASURED: a number from a tool; name the tool and file.
- INFERRED: reasoning from evidence; confidence high / med / low.
- UNKNOWN: cannot be settled from the evidence.

## Limits
- Public view counts are not retention data. Do not claim why a video performed.
- Production methods (engine, animation tool, TTS provider) are hypotheses with alternatives.
- Voice: describe delivery; never identify or clone a real person's voice.
