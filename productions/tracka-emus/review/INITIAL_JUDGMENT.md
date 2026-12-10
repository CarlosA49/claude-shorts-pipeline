# INITIAL JUDGMENT: tracka-emus (Track A, stickman profile)

Written 2026-12-06 BEFORE reading any producer self-evaluation (PICTURE_NOTES.md, BRIEF.md, TECH_REPORT, QA output, review/stills_sheet.jpg were NOT opened). Inputs read so far: docs/critic/stickman-brief.md, docs/critic/stickman-profile.md, research/track-a/STYLE_GUIDE.md, VOICE_PROFILE.md, breakdowns 7xS87iActkU and i4hYq1oSXTg, workflow/rubric.json, productions/tracka-emus/SCRIPT.md (sources table) and narration.txt (allowed by the task as script with sources).

Export: out/tracka-emus/final.mp4, 1080x1920, 30 fps, 1970 frames, 65.67 s, h264 yuv420p BT.709 + AAC 48 kHz stereo (ffprobe).

## Evidence I built (productions/tracka-emus/review/kit/)
- review_kit.py: sheet_000..013.jpg (6 fps, whole video, 394 frames), hook_strip.jpg (every frame 0-3 s), loudness.png/json, cuts.json, stills/. Its transcript step failed (PyAV `metadata_errors` TypeError), so I made transcript.json with faster-whisper small.en (reverse-video venv) on a 16 kHz WAV decoded by ffmpeg: 213 words, text identical to narration.txt.
- frames/f_*.jpg: full-size frames at 0.00, 1.00, 1.90, 9.40, 10.70, 13.80, 17.60, 22.30, 27.80, 28.50, 43.00, 43.50, 48.00, 50.20, 59.50, 61.80, 64.80, 65.60 s.
- Dense strips: strip_12.4-14.5_fences.jpg (10 fps), strip_21.5-23.25_lineup.jpg (12 fps), strip_42.3-44.4_10fps.jpg, strip_47.2-49.0_report.jpg.
- caption_sync.json + caption_cards_0/1.jpg: every caption change detected in the caption band (214 changes for 213 words) and a crop of each card.
- Own every-frame scan (scaled 135x240): no pop frames, no frozen runs of 12+ frames, largest diffs are hard cuts.
- ffmpeg ebur128: -14.1 LUFS integrated, LRA 2.6 LU, true peak -2.5 dBFS; silencedetect (-45 dB, 0.25 s): no silences.

I cannot hear audio. Listening proxies: loudness timeline, whisper word timings and gaps, silence detection. SFX timing against impacts is UNVERIFIED at this stage (no stems opened yet).

## First impression (muted, phone-size)
A clear, followable true story with a strong first line and a frame-0 caption. The picture puts a number prop on almost every factual beat (12, NOV 7->8, ROUNDS 0->2,500, 8->13, 986 / 9,860, ten numbered bullets, 57,000+), which makes it watchable muted. Set-pieces change about every 1.9 s. Characters are on-model with the track (round heads, bean torsos, thin limbs, ink outline). Acting is thin: most figures stand still with small face swaps, and the two physical beats that most need to read (fences flattened, gun jams) do not read. Two on-screen number props are wrong or broken.

## Provisional blockers
1. **47.40-48.80, REPORT page: "9,860 ROUNDS" overflows the paper.** The leading "9" is cut by the paper's left edge and the final "S" by the right edge for the whole hold; the line reads ",860 ROUNDS" (frames/f_48.00.jpg, strip_47.2-49.0_report.jpg). This is the key statistic of the payoff ("nearly ten thousand rounds", "ten bullets per bird"). A broken on-screen number.
2. **42.50-44.10, time-lapse calendar pages read "NOV 1932" 9, 10, 11**, repeating, right after the "13" card, under "went back out for a second attempt, and stayed almost a month" (frames/f_43.50.jpg, strip_42.3-44.4_10fps.jpg). The dates run backwards and name days when the troops had been withdrawn (sources: second phase 13 Nov-10 Dec). On-screen numbers that contradict the narration and the previous card.

## Provisional majors
- 13.47-14.27 "flattening fences": no fence is seen being flattened; the emus run out of frame and the shot holds an empty wheat field for about 0.8 s; the only fence is a sliver behind the caption (strip_12.4-14.5_fences.jpg, frames/f_13.80.jpg).
- 27.20-29.40 "a gun jammed after about a dozen birds fell": the Lewis gun is a knee-high prop at the soldier's feet; the jam is a tiny spark plus a small part flying across his chest; the soldier keeps the same blank face for 2.2 s, with no reaction (frames/f_27.80.jpg, f_28.50.jpg). The snap beat does not read muted or at phone size.

## Provisional minors
- 21.60-23.20 "wouldn't line up": the emus stand in a loose row on the horizon and the chalk line is hidden behind the caption; the next top-down split shot carries the idea.
- 0.00-1.97 hook staging: the soldiers stand beside, not behind, two unmanned guns that point at empty ground; the leftmost soldier is cropped by the frame edge. A ground line slices the frame under the feet at frame 0.
- Voice pace: 3.28 words/s overall; whisper gaps show 27 pauses >0.25 s (about 25 per minute) and 15 >0.4 s, longest 0.64 s after "lost." (4.42 s); VOICE_PROFILE target is 0-8 per minute, none over 0.5 s. Runtime 65.7 s vs 59.4 s scripted. Whisper word boundaries can overstate gaps (UNVERIFIED until checked on the voice stem).
- Caption timing: onsets sit on the word (median 0.013 s after the whisper word start, p10 0.12 s after, p90 0.09 s before) rather than about 4 frames early as in the guide. Inside the 200 ms major threshold; whisper accuracy limits this.
- Caption centre at about y 60.5% (guide 70.5%); caption cap height about 5% of frame (guide 4.2-4.4%). Readable and inside the safe area.
- White captions on the cream REPORT paper (45.2-48.7) rely on the outline only.
- Depth-sort: card characters drawn over nearer hut geometry (right soldier 17.6 s; emu leg over the hut side 61.8 s); minister floats with no floor under him in the final shot (63.5-65.67); green farmer floats above the queue (58.2-61.0).
- 42.5-44.2 the camp soldier is cut by the bottom frame edge, inside the bottom 20% UI zone.
- 9.33-10.80 wheat price board 5/- -> 1/3 (shillings/pence): not in the SCRIPT sources table; UNVERIFIED on-screen numbers; the rolling digits are always mid-roll (double-exposed).
- Pith helmets on the Australian gunners (the script specified slouch hats); illustrative, but a period-costume slip.
- Sentence-gap momentary loudness falls to about -38 to -40 LUFS, which suggests the non-voice layer sits about 22-25 dB under the voice (guide 15-20 dB). UNVERIFIED.

## Checked and fine
Caption text: all 214 cards match narration.txt word for word, one word each, no misspellings (caption_cards_*.jpg). Facts in the narration match the cited sources (I spot-checked against my own knowledge of the Wikipedia account: 2 Lewis guns, 10,000 rounds, ~1,000 birds and jam after ~12, 2,500 rounds by 8 Nov, withdrawal 8 Nov, return 13 Nov, 986 kills / 9,860 rounds, recall 10 Dec, 57,034 bounties in six months of 1934). Props 12, NOV 7->8, 2,500, 13, 986 EMUS, ten numbered bullets, 57,000+ agree with the narration. No black, frozen or pop frames. Ends 0.7 s after the last word on TALL, the emu from frame 0 (callback).

## Provisional verdict
REVISE (two on-screen number blockers, both cheap prop-text fixes). Everything else would pass under the FINISH direction.
