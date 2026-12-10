---
name: critique-short
description: Run the independent final critic (Opus 5.5 xhigh) on an exported short with a domain specialist profile (stickman or roblox), producing timestamped findings and a PASS/REVISE verdict; also the re-review after revisions. Use at the critique stage of produce-short.
---

# Independent critique

1. Make sure these exist: `docs/critic/<profile>-profile.md` (what to evaluate) and `docs/critic/<profile>-brief.md` (source-backed domain brief), the track STYLE_GUIDE/VOICE_PROFILE, `workflow/rubric.json`, `out/<slug>/final.mp4`.
2. Do not build the evidence kit for the critic (independence): the critic runs `tools/review_kit.py` itself.
3. Spawn `final-critic` (or general-purpose with model opus, effort xhigh, told to follow `.claude/agents/final-critic.md`) with: slug, profile, track letter, paths above. Do not include producer self-evaluations in the prompt; they are in `review/` and the critic reads them only after `INITIAL_JUDGMENT.md`.
4. Check the output: CRITIQUE.md first line VERDICT, findings table complete (timestamp, severity, evidence, impact, correction, role, verification), inspected-scope section present. If incomplete, send it back once.
5. Re-review after fixes: same critic profile, prompt lists the changed sections and asks for a full regression scan; output `review/CRITIQUE_r<N>.md`.
6. Blockers cannot be averaged away. Record verdict per cycle in `review/CYCLES.md`.
