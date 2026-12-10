"""Acceptance checks a stage must pass before it counts as done. Each returns a list of failure strings."""
import json
import os
import re
import subprocess


def _probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                        "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration",
                        "-of", "json", path], capture_output=True, text=True)
    return json.loads(r.stdout or "{}")


def exists(c):
    return [] if os.path.exists(c["path"]) and os.path.getsize(c["path"]) > 0 else [f"missing or empty: {c['path']}"]


def json_valid(c):
    try:
        json.load(open(c["path"], encoding="utf-8"))
        return []
    except Exception as e:  # noqa: BLE001
        return [f"invalid JSON {c['path']}: {e}"]


def media(c):
    if not os.path.exists(c["path"]):
        return [f"missing: {c['path']}"]
    p = _probe(c["path"])
    f = []
    v = next((s for s in p.get("streams", []) if s["codec_type"] == "video"), None)
    a = [s for s in p.get("streams", []) if s["codec_type"] == "audio"]
    dur = float(p.get("format", {}).get("duration", 0))
    if "width" in c and (not v or v["width"] != c["width"] or v["height"] != c["height"]):
        f.append(f"{c['path']}: size {v and (v['width'], v['height'])} != {(c['width'], c['height'])}")
    if "fps" in c and (not v or v["r_frame_rate"] != f"{c['fps']}/1"):
        f.append(f"{c['path']}: fps {v and v['r_frame_rate']} != {c['fps']}")
    if "frames" in c and (not v or int(v.get("nb_frames") or 0) != c["frames"]):
        f.append(f"{c['path']}: frames {v and v.get('nb_frames')} != {c['frames']}")
    if c.get("audio") and not a:
        f.append(f"{c['path']}: no audio stream")
    if "sample_rate" in c and (not a or int(a[0]["sample_rate"]) != c["sample_rate"]):
        f.append(f"{c['path']}: sample rate {a and a[0]['sample_rate']} != {c['sample_rate']}")
    if "duration" in c and abs(dur - c["duration"]) > c.get("tol", 0.05):
        f.append(f"{c['path']}: duration {dur:.3f} != {c['duration']} +/- {c.get('tol', 0.05)}")
    return f


def qa_report(c):
    """Parse scripts/short_qa.py report.md and apply thresholds."""
    if not os.path.exists(c["path"]):
        return [f"missing QA report {c['path']}"]
    t = open(c["path"], encoding="utf-8").read()
    f = []
    m = re.search(r"I:\s+(-?[\d.]+) LUFS", t)
    lo, hi = c.get("lufs", [-16.5, -13.5])
    if not m or not lo <= float(m.group(1)) <= hi:
        f.append(f"loudness {m and m.group(1)} LUFS outside [{lo}, {hi}]")
    m = re.search(r"Peak:\s+(-?[\d.]+) dBFS", t)
    if m and float(m.group(1)) > c.get("max_peak", -1.0):
        f.append(f"peak {m.group(1)} dBFS > {c.get('max_peak', -1.0)}")
    for label in ("black", "unplanned white", "frozen spans >=12f"):
        m = re.search(re.escape(label) + r" (\[[^\]]*\])", t)
        if m and m.group(1) != "[]":
            f.append(f"{label}: {m.group(1)}")
    if "SILENCES none" not in t and c.get("no_silences", True):
        f.append("unexpected silences")
    if "DROPOUTS " in t and "DROPOUTS none" not in t and c.get("no_dropouts", True):
        f.append("digital dropouts in the mix (DROPOUTS line)")
    m = re.search(r"POPS[^:]*: (\[[^\]]*\])", t)
    if m:
        pops = json.loads(m.group(1))
        allowed = set(c.get("allowed_pops", []))
        tol = c.get("pop_tol", 2)
        bad = [p for p in pops if not any(abs(p - q) <= tol for q in allowed)]
        if bad:
            f.append(f"unplanned pops at frames {bad}")
    return f


def critic_pass(c):
    if not os.path.exists(c["path"]):
        return [f"no critique at {c['path']}"]
    t = open(c["path"], encoding="utf-8").read()
    m = re.search(r"^VERDICT:\s*(PASS|REVISE)", t, re.M)
    if not m:
        return ["critique has no VERDICT line"]
    return [] if m.group(1) == "PASS" else ["critic verdict is REVISE"]


def regression(c):
    """Compare a new export with the recorded baseline (tools/compare_videos.py thresholds)."""
    import sys
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
    import compare_videos  # noqa: E402
    rep = c.get("report")
    if rep and os.path.exists(rep) and os.path.getmtime(rep) >= os.path.getmtime(c["new"]):
        res = json.load(open(rep))  # written by the stage's own compare run; don't compare twice
    else:
        res = compare_videos.compare(c["new"], c["baseline"], samples=c.get("samples", 40))
    out = []
    if res["psnr_min"] < c.get("psnr_min", 35):
        out.append(f"video PSNR min {res['psnr_min']:.1f} dB < {c.get('psnr_min', 35)}")
    if res["audio_corr"] < c.get("audio_corr", 0.999):
        out.append(f"audio correlation {res['audio_corr']:.5f} < {c.get('audio_corr', 0.999)}")
    if res["frames_new"] != res["frames_base"]:
        out.append(f"frame count {res['frames_new']} != baseline {res['frames_base']}")
    return out


CHECKS = {"exists": exists, "json": json_valid, "media": media, "qa_report": qa_report, "critic_pass": critic_pass,
          "regression": regression}


def _coerce(v):
    """Template-filled values arrive as strings ("1440", "[356, 360]"); turn them back into JSON values."""
    if isinstance(v, list):
        return [_coerce(x) for x in v]
    if isinstance(v, str):
        try:
            return json.loads(v)
        except ValueError:
            return v
    return v


def run_all(prod, specs):
    fails = []
    for c in specs:
        c = {k: (v if k in ("path", "new", "baseline", "type", "report") else _coerce(v)) for k, v in c.items()}
        fn = CHECKS.get(c["type"])
        if fn is None:
            fails.append(f"unknown check {c['type']}")
            continue
        fails += fn(c)
    return fails
