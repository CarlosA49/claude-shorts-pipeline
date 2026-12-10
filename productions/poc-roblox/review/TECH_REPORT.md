# TECH_REPORT: poc-roblox (r30)

Export: `out/poc-roblox/r30/final.mp4`. Verdict: **PASS-TECH**, with one rubric/track-standard conflict on loudness that needs a ruling (see item 2). No blockers.

## Rubric technical items

| Item | Score | Evidence |
|---|---|---|
| specs | PASS | ffprobe: h264 High, 1080x1920, 30/1 fps, 375 frames, 12.500 s; AAC LC 48 kHz stereo, 12.500 s (A/V durations equal). Preset roblox3d window 10-170 s and 30 fps. Note: pix_fmt yuvj420p / full range (pc), bt470bg. Minor, see D3. |
| loudness | PASS vs track standard; FAIL vs rubric text | ffmpeg ebur128: I = -17.2 LUFS, LRA 3.9 LU, true peak -6.0 dBFS. Track B standard (-17, accept -18.5..-16.0, TP <= -3) is met. The literal rubric text is `-16.5..-13.5 LUFS, TP <= -1.0`, so -17.2 is 0.7 LU outside it. Track B references are -17.0..-17.8, so the rubric's range does not fit this track. Ruling needed from the orchestrator. True peak is -6.0, not the -3.0 quoted in cues.md. That is safe, only 3 dB more headroom than needed. |
| frame_integrity | PASS | qa/report.md: 375 frames, black [], unplanned white [], frozen >=12 f []. Pops [251, 252] are the planned snap zoom (shot 3, frames 249-253). I confirmed this on sheet_0240: the framing tightens 250-252 and the caption "then" lands cleanly at 253. Held frames: 21 (6%), all short. |
| audio_integrity | PASS | Peak -6.0 dBFS and flat factor 0, so no clipping. At -50 dB (the QA setting) there are no silences. At -40 dB, 4 gaps of 0.22-0.30 s sit at 4.47, 6.50, 8.03 and 11.42 s. They match the pauses in words.json (after "asked," / "cookie?" / "me." / the wall bump) and are intentional. There is no music bed, so the voice-vs-music >= 6 LU test is N/A. SFX stem was built at -6 dB under the voice (poc_audio.py line 93). Measured stems: voice -18.1 LUFS, SFX -17.3 LUFS gated, but SFX is sparse and the gated figure overstates it; SFX peak is -2.8 vs voice peak -0.7. I did not analyse the SFX against the voice per event (see D2). |
| caption_sync | PASS | Caption onset = first frame where t + 0.065 >= word start. Expected vs observed at 5 sampled lines, from frame extraction with the previous frame as control: "world" s=0.352 -> f9 (f8 shows "my", f9 "world"); "shoes" 2.243 -> f66 (f65 "your"); "who" 4.731 -> f140 (f139 "asked"); "dog" 9.359 -> f279 (f278 "the"); "hallway" 10.886 -> f325 (f324 "the"). Also "then" f253 and "in" at f0. All 0 frames of error against the 0.065 s lead rule (limit 2 frames). Lead matches the Track B measure (-0.063..-0.073 s). |
| safe_area | PASS (minor note) | Caption centre y = 67.9% (about 1304 px), which is well inside the safe band (bottom UI starts at 80% = 1536 px; top 12% = 230 px). Caption font about 94 px, one lower-case word per card. In close shots (shots 3-5) the character's feet sit at about 93-100% of the height (frame 140: shoes at y ~1790-1920). That is inside the bottom 20% overlay zone. Key action is not lost (face and torso are central), so only a minor note. |

## Defects

| # | Frames / time | Severity | Role | Finding |
|---|---|---|---|---|
| D1 | f9-65 ("world" through "shoes"), shot 1-2, 0.3-2.2 s | minor | animator/compositor | White caption over the cream floor and pale cyan wall has low contrast. Only a soft shadow separates it. It is readable in the sampled crops but weak next to the guide's "soft dark outline". Suggest a stronger outline. Editorial caption_readability is for the editorial review. |
| D2 | whole mix | minor | sound | SFX-vs-voice "about 6 dB under" is true by construction but not verified per event. Stem peaks are only 2.1 dB apart (SFX -2.8, voice -0.7). If the boing at 8.33 s or the thud at 11.63 s are loud, they may crowd the voice. Needs a listen. |
| D3 | container | minor | editor/encoder | yuvj420p full range, bt470bg with no colour tags. Most players are fine, but some (and some platform transcodes) may show slightly shifted levels. Re-tag or convert to limited-range bt709 if it matters. |
| D4 | rubric | minor (process) | orchestrator | Rubric `loudness` range (-16.5..-13.5) conflicts with the Track B standard (-17 / -18.5..-16.0). One of them should be amended before the rubric is used to gate Track B. |

Blockers: none. The 30 fps clean-vs-resume comparison (identical frames) is cited, not re-run.

## Files inspected
`out/poc-roblox/r30/final.mp4`, `out/poc-roblox/r30/qa/report.md` and the contact sheets `sheet_0000.jpg` and `sheet_0240.jpg` (the other five sheets were not opened; contact-sheet coverage is partial), `public/poc-roblox/words.json`, `src/videos/pocroblox/` (Captions component), `productions/poc-roblox/audio/` (stems, cues.md, poc_audio.py), `workflow/rubric.json`, `presets/roblox3d.json`.
