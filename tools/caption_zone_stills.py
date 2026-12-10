"""Caption safe-zone test from a few stills instead of a full captions-off render (workflow change 2026-12-06).

  .venv\\Scripts\\python.exe -I tools/caption_zone_stills.py --bundle out/<p>/bundle --comp <Comp> --words <words.json|words.ts>
      --fps 30 --out out/<p>/platform_stills [--preset presets/<p>.json] [--top 8] [--extra-frames 300,1287]

Why it is valid: the caption is one word per card at a fixed vertical position, so its box is set by the widest words.
For the `--top` widest words (character count plus a bonus for wide glyphs m/w) and any `--extra-frames` (for example
title cards), it renders the same frame twice with `npx remotion still`, captions on and off ({"captions": false}),
and takes the exact pixel difference (both are lossless PNGs from the same renderer, so there is no encoder noise).
The union box is tested against the zones in tools/platform_check.py: organic = HARD (exit 1), YouTube/TikTok = WARN.
It replaces only the caption-zone part of platform_check: still run platform_check on the final for specs, duration
and zone sheets. Limit: a narrower-but-wider-glyph word outside the top set could be missed; the bonus and --top
cover normal text, and both compositions auto-fit long words to a fixed width.
Cost: about 11 s per still (Track A); a full captions-off render took 15-22 min.
"""
import argparse, json, re, subprocess, sys, shutil
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from platform_check import ZONES, inside  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def load_words(p):
    t = Path(p).read_text(encoding="utf-8")
    if p.endswith(".json"):
        d = json.loads(t)
        d = d if isinstance(d, list) else d.get("words", [])
        return [(x.get("w") or x.get("word"), float(x.get("s", x.get("start"))), float(x.get("e", x.get("end")))) for x in d]
    return [(m[0], float(m[1]), float(m[2])) for m in re.findall(r'w:\s*"([^"]*)",\s*s:\s*([\d.]+),\s*e:\s*([\d.]+)', t)]


def still(a, frame, png, props):
    argv = ["npx", "remotion", "still", a.bundle, a.comp, str(png), f"--frame={frame}", "--scale", "1", "--image-format=png",
            f"--browser-executable={a.chrome}", f"--gl={a.gl}", "--timeout=120000"]
    if props:
        argv.append(f"--props={props}")
    r = subprocess.run([shutil.which("npx") or "npx", *argv[1:]], cwd=str(ROOT), capture_output=True, text=True)
    if r.returncode != 0 or not Path(png).exists():
        sys.exit(f"still failed for frame {frame}: {r.stdout[-400:]} {r.stderr[-400:]}")
    return np.asarray(Image.open(png).convert("RGB")).astype(int)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bundle", required=True); ap.add_argument("--comp", required=True); ap.add_argument("--words", required=True)
    ap.add_argument("--fps", type=float, default=30); ap.add_argument("--out", required=True); ap.add_argument("--preset")
    ap.add_argument("--top", type=int, default=8); ap.add_argument("--extra-frames", default="")
    ap.add_argument("--chrome", default="C:/Program Files/Google/Chrome/Application/chrome.exe"); ap.add_argument("--gl", default="angle")
    a = ap.parse_args()
    if a.preset:
        d = json.loads(Path(a.preset).read_text(encoding="utf-8")).get("defaults", {})
        a.chrome, a.gl = d.get("chrome", a.chrome), d.get("gl", a.gl)
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    props = out / "props_nocap.json"
    props.write_text('{"captions": false}', encoding="utf-8")

    seen, picks = set(), []
    words = load_words(a.words)
    score = lambda t: len(t) + 0.5 * sum(t.count(c) for c in "mwMW")
    for w, s, e in sorted(words, key=lambda x: -score(re.sub(r"[^\w'-]", "", x[0]))):
        t = re.sub(r"[^\w'-]", "", w).lower()
        if t and t not in seen:
            seen.add(t)
            picks.append((t, int(round((s + e) / 2 * a.fps))))
        if len(picks) >= a.top:
            break
    picks += [("extra", int(f)) for f in a.extra_frames.split(",") if f.strip()]

    boxes, rows = [], []
    for t, f in picks:
        on = still(a, f, out / f"on_{f:05d}.png", None)
        off = still(a, f, out / f"off_{f:05d}.png", str(props))
        ys, xs = np.where(np.abs(on - off).max(axis=2) > 24)
        if not len(xs):
            rows.append({"text": t, "frame": f, "box": None})
            continue
        box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
        boxes.append(box)
        rows.append({"text": t, "frame": f, "box": box, "zones": {k: inside(box, z) for k, z in ZONES.items()}})
        print(f"{t:16s} f{f:5d} box {box}", flush=True)
    hard, warn = [], []
    union = [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)] if boxes else None
    for r in rows:
        for k, z in ZONES.items():
            if r["box"] and not r["zones"][k]:
                (hard if z["level"] == "hard" else warn).append(f"'{r['text']}' f{r['frame']} box {r['box']} outside the {k} zone")
    rep = {"method": "stills, captions on vs off (tools/caption_zone_stills.py)", "frames": rows, "union_box_xyxy": union,
           "hard_fail": hard, "warnings": warn, "pass": not hard and union is not None}
    (out / "caption_zone.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    print(json.dumps({k: rep[k] for k in ("union_box_xyxy", "hard_fail", "warnings", "pass")}, indent=1))
    sys.exit(0 if rep["pass"] else 1)


if __name__ == "__main__":
    main()
