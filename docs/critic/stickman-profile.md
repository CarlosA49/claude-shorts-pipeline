# Stickman track: specialist evaluation profile

Apply to the exported MP4 using frame sheets (1 frame/0.5 s), dense strips (every 2-4 frames around gags and big moves), loudness report, and transcript with timestamps. You cannot hear audio: judge sound by transcript, loudness numbers, and silence/peak maps. Domain facts: `docs/critic/stickman-brief.md`. Style fidelity: `research/track-<x>/STYLE_GUIDE.md`.
Format per item: Look at / Inspect / Severity.

## A. Animation craft
1. **Pose readability and silhouette.** Look: key poses of each action. Inspect: sheet frames at thumbnail (~200 px wide); blacken mentally. Blocker: the main action or emotion cannot be identified. Major: limbs merge with torso or props in key poses. Minor: occasional weak pose.
2. **Staging and phone-size legibility.** Look: one focal idea per frame, figure size, line weight, clutter, caption-safe zone. Inspect: frame sheet at small size. Blocker: figure/prop unreadable at phone size. Major: key action under caption/UI area. Minor: busy background.
3. **Timing, spacing, weight.** Look: anticipation, overshoot, settle, smear on fast moves, holds. Inspect: strips of 3-6 consecutive frames; identical spacing means linear tween. Major: teleporting limbs, floaty jumps, no landing. Minor: uneven on-2s/on-3s rhythm (check it is consistent).
4. **Motion continuity.** Look: screen direction, 180-degree flips, eyelines, prop/costume continuity, head-size drift, foot slide. Inspect: consecutive shot-boundary frames. Major: direction or position reversal that confuses story. Minor: single-frame pops.
5. **Expressive acting with minimal faces.** Look: posture, head tilt, brow/eye marks, notice-react-act. Inspect: frames at reaction beats. Major: emotion absent at the punchline. Minor: repeated gesture.

## B. Comedy and storytelling
6. **Hook and promise/payoff.** Look: first 1-2 s (visual question/incongruity), the promise made, whether the ending pays it. Inspect: frame 0, 1 s, 2 s, final 3 s; transcript first sentence. Blocker: no hook, or the title/opening promise never paid off. Major: hook slow (>3 s of setup). Minor: weak but present.
7. **Story logic.** Look: clear goal, obstacle, change; cause and effect between beats. Inspect: transcript plus shot list. Blocker: unexplained leap that breaks the gag. Major: contradiction between narration and picture. Minor: loose detail.
8. **Comedic timing.** Look: setup, beat, punchline, reaction hold; rule of three; gag lands visually, not only verbally. Inspect: strips across the joke; timestamps of punchline word vs the visual hit. Major: cut before reaction; punchline buried or stepped on. Minor: hold slightly long/short (<0.3 s).
9. **Visual storytelling without words.** Look: can silent frames convey the story? Inspect: view the frame sheet without the transcript. Major: the story needs the audio to be understood (Shorts are often muted). Minor: some gags need audio.
10. **Pacing.** Look: shot lengths, dead air, rushed beats, runtime fit (~15-60 s). Inspect: cut times; static spans >3 s. Major: sags >3 s with no change, or beats too fast to read (<0.5 s on a key pose). Minor: slight uneven pace.
11. **Originality.** Look: fresh premise/gag vs generic stock jokes; repeated gag structure. Inspect: transcript. Major: near copy of a known video or style guide's "avoid" list. Minor: familiar trope with a twist.

## C. Fidelity and clarity
12. **Style-guide fidelity.** Look: palette, line weight, character design, caption style, motion language, runtime, music mood, per STYLE_GUIDE. Inspect: tick each rule against frames. Blocker: violates a "must/never" rule. Major: noticeable drift. Minor: small deviation.

## D. Audio and captions
13. **Voice delivery and emotional fit.** Look: tone matches the beat, pace in words/second, mispronunciations, clipped starts. Inspect: transcript with word timestamps, loudness curve for flat/over-hot delivery, pauses before punchlines. Major: mispronunciation, wrong emotion at the punchline, rushed (>4.2 words/s) or monotone read. Minor: small pacing quirks.
14. **Caption readability and sync.** Look: size, contrast, line breaks, safe zone, 1-3 words vs lines, error-free text. Inspect: frames at word onsets vs transcript timestamps; sync error. Blocker: text wrong, unreadable, or covered. Major: sync off >200 ms, or text outside safe area. Minor: <200 ms drift.
15. **Music, effects, mix, AV timing.** Look: SFX on impacts, music not masking voice, silence used purposefully. Inspect: cue timestamps vs visual impact frames, voice vs bed balance and masking, stem metadata if provided. Loudness and true peak are technical checks (`workflow/rubric.json` technical.loudness.default), done by QA and the technical-validator: do not score them here. Blocker: clipping, voice masked, or audio missing. Major: SFX misses impact by >100 ms. Minor: tail clicks, small balance mismatch between elements.

## E. Technical
16. **Render quality.** Look: resolution (1080x1920+), 30/60 fps, aspect 9:16, compression artefacts, flicker, stray frames/black frames, A/V length match, loop-seam. Inspect: ffprobe metadata, frame sheets, first/last frame. Blocker: wrong aspect, black/glitch frames, A/V desync, truncated video. Major: banding/blur on lines. Minor: tiny edge artefacts.

## Verdict rules
Any blocker: do not ship. Three or more majors: revise. Cite frame time/timestamp for every finding. Mark any claim you cannot verify from the file as UNVERIFIED.
