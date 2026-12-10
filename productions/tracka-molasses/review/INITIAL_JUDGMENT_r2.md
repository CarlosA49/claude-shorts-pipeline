# Initial judgment, r2 recheck (written before reading QA/platform reports or producer notes)

Export: out/tracka-molasses/final.mp4 (1904 f, 30 fps, 63.47 s), rendered 2026-12-09 19:18. Evidence: review/kit_r2/ (my own run of tools/review_kit.py; its transcript step failed on a PyAV keyword error), every-frame sheets f0-935 and full-res crops (scratch files, listed in CRITIQUE_r2.md).

- B1 tank colour: FIXED. Wall median hue 17-20 deg in shots 1, 3, 4, 5 and 9 (f0-474), 29-30 in shot 2, 32-34 in shot 6, 14 in shot 10, 13-14 at the dock (f606-625), 10 at f1900. No frame of f0-474 has a mauve wall (r1: 324-340 deg). The hook tank is a light greyish tan (#795a4c-#856453), lighter than the end wall (#552e28): same hue family, different value. Minor only.
- B2 calendar: FIXED. "1915" in every frame f211-239, steady size. No "1919" before the gauge caption at 14.73 s.
- B3 sliced orange card: the r1 window (24.70-26.50) is fixed: the card stays frontal f741-796. NEW residual of the same defect: f797-f802 (26.57-26.73 s) the orange card, fleeing right, is cut by the advancing slab front. Head cut on a diagonal (f797), body sliver (f798), triangle plus legs (f799), legs only (f800-801), a dot (f802), then the cut at f803. Cause by geometry: in shot 16 the slab front (0.7 m/f) gains on the camera (0.6 m/f), and the flee offset to x=0.92 pushes the 5 m card plane past the front face. This fails my r1 B3 check ("no stick-only frames") and the profile's glitch-frame rule. It also reads as the figure being swallowed, which the producers meant to avoid. Blocker.
- M2: partly improved. In shot 15 the slab grows in frame and the onlookers spread; in shot 16 the figures flee to the sides. Shot 18 ("faster than anyone could run") is still one standing figure. It stays a major, not required.
- Seam f899/900: continuous (frame diff 1.6, the same as its neighbours).
- f900-1903: the 6 fps sheets are pixel-identical to r1 (mean abs diff 0.00). All frame-diff spikes fall on planned cuts or events.
- Audio: identical to r1. The decoded track correlates at 0.99999 with productions/tracka-molasses/audio/mix.wav (Dec 6). Per-second level difference is 0.01 dB or less. The loudness timeline is identical to the r1 kit (max diff 0.0 LU).

Leaning: REVISE on one blocker (B3 residual, f797-f802). It is a one-chunk fix (f600-899).
