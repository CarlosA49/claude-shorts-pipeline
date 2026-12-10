# INITIAL JUDGMENT: tracka-pump (Track A, profile stickman)

Written 2026-12-07 BEFORE reading any producer notes (PICTURE_NOTES.md, BRIEF.md, cues.md, STORYBOARD.md, review/stills_sheet.jpg, TECH_REPORT). Inputs used so far: the critic profile and brief, Track A STYLE_GUIDE and VOICE_PROFILE, breakdowns 7xS87iActkU and i4hYq1oSXTg, rubric, SCRIPT.md (for its source list) and narration.txt, and my own evidence from the export.

I cannot hear audio. For sound I used: a faster-whisper small.en transcript of the export with word times (the kit transcript step failed on a PyAV error, so I decoded the audio with ffmpeg and passed the samples to faster-whisper), the kit loudness timeline, a check that the export audio matches `audio/mix.wav` (envelope correlation 1.000, lag 0 ms), voice-stem silence runs, and transient onsets detected in `audio/stem_sfx.wav` above a 2 s running median. I used the stems only as raw signal. I did not read the cue list.

## Leaning: REVISE (one blocker, a factual error)

### Blocker
- **B1, 00:29.87-00:31.50, factual error in the narration, repeated in the picture.** The line "On September seventh, Snow showed his map to the local board" is wrong. Snow's own account says he "represented the above circumstances", meaning his inquiry into the deaths. Two of the script's own sources contradict the map claim. Source 1 (Wikipedia): "Snow **later** used a dot map". Source 6 (MSU John Snow archive): "He makes no mention of having used a map at all" for the September inquiry. The Wikipedia article also cites Brody et al., Lancet 2000, "Map-making and myth-making in Broad Street", which documents that the map came after the handle was removed. I re-fetched both pages this session. The board-room shot (29.3-31.7) hangs the map behind the board, so it reinforces the myth. Fix: re-voice one clause ("Snow took his findings to the local board" or "showed his list of the dead"), update its captions, and swap the wall map in the 29.3-31.8 shot for a ledger or list.

### Majors (listed, not required under the FINISH direction)
1. **00:00.00-00:01.97, the hook image does not show the odd act.** The Doctor holds a thin black rod about 10 px wide at 1080, which reads as a stick or sword. The pump is hidden behind the queue, and the tall blue post reads as a street lamp. Nobody moves for 2 s.
2. **00:02.77-00:03.03, flat cards visible edge-on.** During the tilt down to the crowd, the foreground figures fold into slivers and flat ellipses for about 7 frames (f83-f91). It is brief and inside a whip, so I rate it major, not a blocker.
3. **00:32.17-00:33.90, the handle payoff is unreadable.** The handle is a thin line floating beside a neighbour. The pump body is not in frame and nobody visibly removes it. The loudest SFX transient in the mix (33.73 s, -17 dBFS on the SFX stem) lands about 200 ms after the handle settles (33.53 s), which is over the profile's 100 ms limit.
4. **00:06.00-00:10.10, the death-toll beat has no visual stakes.** "About five hundred people died in ten days" plays over a sunny, cheerful street, a slow push and one walking extra. This is the lowest-motion 4 s of the video (per-second frame difference 1.5-1.8, against a median of 3.3). The shutters-closing idea in the script is not visible.

### Minors (observed)
- The captions sit at 60.9% of frame height, not the guide's 70.5%. Caps height is about 3.4% of the frame, not 4.2-4.4%. Onsets fall on the word (median +0.01 s against the whisper onsets, 3 of 218 off by more than 0.2 s) instead of 4 frames early. All are style deviations, and all are readable.
- 13.3-15.7 and 46.5-48.3: the Doctor holds the glass to his ear, which reads like a phone.
- 16.8-18.8: a huge face close-up with a yellow pencil tip at the mouth. The prop is confusing.
- 10.2-13.2: the doctors stand still in a green tint. No fanning or sniffing.
- 25.6-26.8: the snap zoom leaves the pump marker half off the right edge.
- 29.3-31.7: the Doctor is out of focus in the board room.
- 56.83-57.67: the brewer is out of focus, and the pump for "seldom drank from the pump" is not shown.
- 56.40 to 56.43: the big mug and tap vanish in a one-frame jump.
- 52.83-54.67: the Doctor is cropped at the left edge.
- The pump base and map labels read "BROA" or "DRVA" (cropped "BROAD").
- 59.57: one near-uniform frame (the gate post) during the whip.
- Pre-cut transients at 4.19, 9.95, 49.99 and 54.56 each lead the next cut by 0.14-0.18 s. If they are whooshes, that is fine. If they are meant for the calendar flip (4.53-4.63), the tick (49.57) or the pour (54.70), they miss by more than 100 ms. To be checked against the cue list after this judgment.

### What works
- Every narrated word is recognised by whisper. The rate is 3.57 words/s, and the longest voice-stem pause is 0.39 s.
- The bed sits about 23 dB under the voice in speech, so there is no masking.
- The video ends 0.67 s after the last word on the brewer's deadpan, which is the planted callback from frame 0.
- The well cross-section (42-44 s), the falling bar chart with the handle marker (36.6-39.4 s), the calendar flips and the brewery tap read clearly when muted.
- The technical specs are as expected: 1080x1920, 30 fps, 61.37 s, h264/AAC, BT.709. A/V durations match, there are no frozen frames, and there is a caption on frame 0.
