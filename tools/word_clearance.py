"""Per-word masking check (workflow change 2026-12-06; automates the critic's Track B finding M4).

  .venv\\Scripts\\python.exe -I tools/word_clearance.py <prod>/audio <words.json|words.ts> [--fail 6] [--warn 10] [--json out.json]

For every spoken word it measures the voice stem against the music and SFX stems over the word's span, after a 200 Hz
high-pass (the speech-relevant band; low thuds mask little). Clearance = voice dB minus other dB.
FAIL below --fail dB, WARN below --warn dB. Exit 1 on any FAIL (REPORT-ONLY in the pipeline until calibrated against a critic verdict; see HANDOFF). Needs stem_voice/stem_music/stem_sfx.wav (both audio
scripts write them). It does not judge intelligibility by ear: the critic still listens; this catches the measurable part.
"""
import argparse, json, re, sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

sys.stdout.reconfigure(encoding="utf-8")


def load_words(p):
    t = Path(p).read_text(encoding="utf-8")
    if p.endswith(".json"):
        d = json.loads(t)
        d = d if isinstance(d, list) else d.get("words", [])
        return [(x.get("w") or x.get("word"), float(x.get("s", x.get("start"))), float(x.get("e", x.get("end")))) for x in d]
    return [(m[0], float(m[1]), float(m[2])) for m in re.findall(r'w:\s*"([^"]*)",\s*s:\s*([\d.]+),\s*e:\s*([\d.]+)', t)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio_dir"); ap.add_argument("words")
    ap.add_argument("--fail", type=float, default=6.0); ap.add_argument("--warn", type=float, default=10.0); ap.add_argument("--json")
    a = ap.parse_args()
    st = {}
    for k in ("voice", "music", "sfx"):
        sr, x = wavfile.read(Path(a.audio_dir) / f"stem_{k}.wav")
        x = x.astype(float)
        x = x.mean(axis=1) if x.ndim > 1 else x
        st[k] = signal.sosfilt(signal.butter(2, 200, "hp", fs=sr, output="sos"), x)
    hop = int(0.02 * sr)
    fr = {k: 10 * np.log10(np.convolve(v ** 2, np.ones(hop) / hop, "same")[::hop] + 1e-12) for k, v in st.items()}
    rows, fails, warns = [], [], []
    for w, s, e in load_words(a.words):
        # word timings are +-0.1 s and include trailing silence: search s-0.08..e+0.08 and keep only VOICED frames
        # (within 15 dB of the window's loudest voice frame); compare the voice's 90th percentile with the
        # music/SFX power mean over those same frames
        i0, i1 = max(0, int((s - 0.08) / 0.02)), int((e + 0.08) / 0.02) + 1
        vv = fr["voice"][i0:i1]
        if not len(vv) or vv.max() < -60:
            continue
        on = vv > vv.max() - 15
        v = np.percentile(vv[on], 90)
        pm = lambda k: 10 * np.log10(np.mean(10 ** (fr[k][i0:i1][on] / 10)) + 1e-12)
        r = {"w": w, "s": round(s, 2), "music": round(v - pm("music"), 1), "sfx": round(v - pm("sfx"), 1)}
        worst = min(r["music"], r["sfx"])
        tag = f"{s:7.2f}s {w:14s} music {r['music']:5.1f} dB  sfx {r['sfx']:5.1f} dB"
        if worst < a.fail:
            fails.append(tag)
        elif worst < a.warn:
            warns.append(tag)
        rows.append(r)
    print(f"WORDS {len(rows)}  FAIL(<{a.fail:g} dB) {len(fails)}  WARN(<{a.warn:g} dB) {len(warns)}")
    for t in fails:
        print("  FAIL", t)
    for t in warns[:15]:
        print("  warn", t)
    if len(warns) > 15:
        print(f"  ... {len(warns) - 15} more warnings (see --json)")
    if a.json:
        Path(a.json).write_text(json.dumps({"fail": fails, "warn": warns, "words": rows}, indent=1), encoding="utf-8")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
