# Roblox track: specialist evaluation profile

Apply to the exported MP4 using frame sheets (1 frame/0.5 s), dense strips around action and cuts, loudness report, and timestamped transcript. You cannot hear audio. Domain facts and verification status: `docs/critic/roblox-brief.md` (respect its VERIFIED/SNIPPET/UNVERIFIED tags). Style fidelity: `research/track-<x>/STYLE_GUIDE.md`.
Format per item: Look at / Inspect / Severity.

## A. Roblox authenticity
1. **Terminology.** Look: narration, captions, on-screen text for "experience" vs "game", Robux, avatar, Studio, Marketplace, emotes. Inspect: transcript search. Major: wrong term that a young fan would mock (e.g. calling Robux "coins", R6/R15 confused). Minor: casual "game" (widely used).
2. **Mechanics and game-specific/current claims.** Look: any named experience, update, event, price, count, ban. Inspect: list every claim with timestamp; check against the brief and cited evidence; if no evidence, mark UNVERIFIED. Blocker: false or unverifiable claim stated as fact, or a safety-relevant one (scam, "free Robux"). Major: outdated mechanic. Minor: vague phrasing.
3. **Character behaviour and animation.** Look: R6 vs R15 body, default walk/run/jump/idle, emote use, layered clothing wrap, face (classic decal vs dynamic head). Inspect: strips of motion; consistency of rig across shots. Major: mixed rigs without reason; floaty non-Roblox motion that breaks the world. Minor: one clipping or foot-slide frame.
4. **Scene authenticity.** Look: studs/plastic materials, lighting (Voxel flat / ShadowMap / Future glossy), skybox, Atmosphere, UI (top bar, leaderboard, nametags, chat bubbles). Inspect: frames at scene starts. Major: obvious fake (non-Roblox art style) or UI that mimics an outdated or non-existent layout while claiming realism. Minor: slight lighting mismatch.
5. **Camera work.** Look: default orbit camera vs cinematic cuts, framing for 9:16, shake, depth of field, stable horizon, focus on action. Inspect: shot-boundary strips, subject position vs caption zone. Major: unreadable action or disorienting camera. Minor: unmotivated drift.

## B. Story and audience
6. **Humor and audience fit.** Look: jokes land for a young audience, no gross/violent/romantic content or personal data; matches Roblox Community Standards. Inspect: transcript plus frames. Blocker: unsafe or age-inappropriate content, bullying/real person targeting, free-Robux bait. Major: joke only for in-group references unexplained. Minor: mild cringe.
7. **Hook and promise/payoff.** Look: first 1-2 s, promise vs resolution. Inspect: frame 0, 1 s, 2 s, last 3 s; first transcript line. Blocker: no hook or the promise is never delivered. Major: slow open (>3 s). Minor: weak.
8. **Story logic.** Look: goal, obstacle, twist; cause and effect consistent with game mechanics (respawn, health, trading rules). Inspect: transcript plus shot list. Blocker: contradiction ruining the punch. Major: impossible mechanic stated as normal. Minor: loose detail.
9. **Pacing.** Look: shot length, dead air, runtime. Inspect: cut timestamps; static spans >3 s. Major: sag or rush that costs comprehension. Minor: small unevenness.
10. **Originality.** Look: fresh angle vs clone of known "Roblox story" tropes/specific videos. Inspect: transcript. Major: near copy of existing content or reuse of another creator's footage. Minor: familiar trope, new twist.
11. **Style-guide fidelity.** Look: STYLE_GUIDE rules on look, tone, captions, pacing. Inspect: tick each rule. Blocker: breaks a "must/never". Major: noticeable drift. Minor: small deviation.

## C. Audio, captions, technical
12. **Voice delivery and emotional fit.** Look: tone vs beat, pace, mispronunciation of Roblox terms ("Robux" = ROW-bucks, "Roblox" ROW-blocks). Inspect: word-timed transcript, loudness curve. Major: mispronounced term, flat or mismatched emotion, >4.2 words/s. Minor: small quirks.
13. **Caption readability and sync.** Look: size, contrast on bright Roblox scenes, safe zone, spelling, 1-3 word chunks. Inspect: frames at word onsets vs transcript times. Blocker: wrong/unreadable/covered text. Major: sync off >200 ms; text outside safe area. Minor: <200 ms drift.
14. **Music, effects, mix, AV timing.** Look: SFX on actions (no clipping, not copyrighted-audio-sounding), music not masking voice. Inspect: cue times vs impact frames, voice vs bed balance and masking. Loudness and true peak are technical checks (`workflow/rubric.json` technical.loudness.track_b: -17 LUFS +/- 1 LU, true peak <= -2 dBTP), done by QA and the technical-validator: do not score or re-litigate them here. Blocker: clipping, voice masked, missing audio, uncleared popular music. Major: SFX >100 ms off. Minor: tiny tail clicks.
15. **Rights and compliance.** Look: Roblox logo use, third-party experience assets, sponsorship disclosure, copyrighted audio. Inspect: frames, description text if given. Blocker: official Roblox logo used promotionally, undisclosed paid promo, unlicensed music. Major: third-party assets not credited where required. Minor: missing optional credit. Terms/Brand pages were UNVERIFIED in the brief; mark conclusions accordingly.
16. **Technical render quality.** Look: 9:16, 1080x1920+, fps, artefacts, black frames, A/V length match, loop seam. Inspect: ffprobe plus frame sheets. Blocker: wrong aspect, glitch/black frames, desync, truncated. Major: blur/banding. Minor: edge artefacts.

## Verdict rules
Any blocker: do not ship. Three or more majors: revise. Cite a timestamp for every finding. Mark any claim not verifiable from the file or brief as UNVERIFIED.
