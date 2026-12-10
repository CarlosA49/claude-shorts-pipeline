# BRIEF: tracka-emus, "The Army That Lost to Emus"

## Premise
In November-December 1932 Western Australian farmers, many of them war veterans on struggling wheat land, asked for army help against an estimated 20,000 emus. A major and two soldiers with two Lewis guns went out. The emus split into small, fast groups, a gun jammed, and the troops were withdrawn after about a week, then sent back for another month. The commander's own report claimed 986 kills for nearly ten thousand rounds. Afterwards the government fell back on bounties; farmers claimed 57,034 in six months of 1934. Visible cause and effect: big guns, small scattering targets, wasted ammunition, a paperwork scheme that worked better.

## Audience and emotional appeal
General Shorts audience that likes "how did that actually happen" history: disbelief at the premise (an army versus birds), the pleasure of watching a confident plan fail on logistics, and a dry laugh at the final contrast (ten bullets versus a form). Sympathy stays with the farmers; the soldiers are shown as stubbornly out-matched, not villains. Nothing graphic: hits are dust and feather puffs.

## Hook promise and payoff
Hook (0.0 s): "Australia sent soldiers with machine guns to fight twenty thousand emus, and lost." The viewer asks how that went. Payoff (last line, same image as frame 0): "The army needed ten bullets for every bird. The bounty only needed paperwork." Frame 0 shows soldiers aiming two guns at one calm emu (TALL); the last frame snap-zooms on the same emu at the bounty counter. Promise and payoff agree: the hook set up soldiers with machine guns versus emus, and the ending shows that the guns lost to a form. The word "lost" from the pitch is carried by the story (withdrawal, jam, ammunition per kill) rather than spoken in the hook, so no verdict is stated before it is shown.

## Beats
1. Hook 0-3.6 s: odd act with a number, no explanation (soldiers, guns, emus).
2. Setting 3.6-13.6 s: veterans, wheat, falling prices, emus wreck the crop, farmers ask for the army.
3. Escalation 13.6-26.4 s: tiny unit, two Lewis guns, emus split up, the gun jams.
4. Snap 26.4-35.8 s: truck cannot keep up, 2,500 rounds gone, few hundred birds, troops pulled out.
5. Second attempt 35.8-45.6 s: farmers complain, a month more, the major's report (986 kills, nearly 10,000 rounds).
6. Explanation 45.6-48.6 s: about ten bullets per bird, by his own count.
7. Consequence 48.6-55.8 s: major recalled, government falls back on bounties, 57,000+ claims in six months of 1934.
8. Callback 55.8-59.4 s: ten bullets versus paperwork, over TALL from frame 0.

## Why it fits Track A (STYLE_GUIDE and style.json)
- Premise type: history anecdote with a counter-intuitive cause (guide, "Premise types seen"); not one of the project's earlier topics.
- Hook: "[Institution] sent ..." with a number, no explanation, spoken from 0.0 s with a caption word on frame 0; same family as the prototype's "[Institution] paid ...".
- Beat timing: setup done by about 13.6 s, snap at 26-36 s (44-60% in), payoff in the last 13 s, last second is the punchline image (deadpan emu).
- Devices: doubting authority with colour flood (the minister, green at the ARMY stamp, purple at the doubted report), planted prop paid off (TALL at 0 s and 59 s; ten bullets shown at 46 s and 56 s), physical shorthand for abstract facts (tally boards, calendars, crate stencil), deadpan reaction last.
- Narration: 214 words, 3.6 words/s (measured range 3.35-3.80), 15 sentences averaging 14.3 words chained with "and", "but", "so" (measured 11.5-16.8), no planned pauses over 0.25 s, ends on the last word, no outro or CTA.
- Cut rate: 29 shots in 59.4 s = 28 cuts per minute, about the prototype's 25.5 (the measured reference range is 2.3-23.3; the prototype went above it on purpose). Cuts on word starts; 8-frame dissolves only at location changes; the camera is never locked off.
- Captions: one word, instant swap, centre 61% of frame height, faces and key props kept out of the 56-66% band.
- Length and cast: 59.4 s, 5 characters, 4 locations.

## Lessons applied (workflow/lessons.md and the prototype review)
L1: render with system Chrome and `--gl=angle`. L2: use zoom for far look-points, `back: true` for billboards filmed from behind, short paths near the lens for fast crossers (the emu overtaking the truck, shot 15). L3/C2: expect chunk retry on context loss; blank-fraction check on kept chunks. Prototype lessons: unambiguous aloud (one narrator, no quoted dialogue), every referred thing is shown, 29 shots with inserts, no SFX under key lines, a continuous bed under the voice, key props above the bottom 20% overlay zone and out of the caption band.

## Three alternative hooks (chosen: A)
- A (chosen): "Australia sent soldiers with machine guns to fight twenty thousand emus, and lost."
- B: "Australia once lost a war to a bird, and the army had machine guns." (states the verdict at 0 s; "war" and "lost" are loose, so weaker on accuracy)
- C: "If you send two machine guns after twenty thousand emus, the emus will just scatter." (the "If you" template; gives away the mechanism before the story)

## Sources
See the top of SCRIPT.md (Wikipedia "Emu War", Scientific American, Australian Geographic, Popular Science, History Hit; Britannica blocked).
