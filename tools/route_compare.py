"""Compare the three.js and Blender (Eevee) picture routes of a composition over a frame range, captions off.

  .venv\\Scripts\\python.exe -I tools/route_compare.py --bundle <bundle dir> --comp PocRoblox30 --frames 280-340
      --out out/poc-roblox/cmp/clip [--audio productions/poc-roblox/audio/mix.wav]

The bundle must contain the Eevee frames (public/<dir>/blender<fps>/fNNNNN.png at bundle time). Renders each route
with inputProps {route, captions:false}, then writes:
  three.mp4, blender.mp4      the two renders of the range
  side_by_side.mp4            Eevee left, three.js right (with the matching audio slice when --audio is given)
  report.json                 per-frame PSNR, motion (mean abs frame diff) per route, the timing check (motion
                              spikes such as cuts must coincide, motion curves must correlate > 0.9) and the content
                              check (psnr_dips: frames >= 3 dB below their neighbours, e.g. a subject missing on a
                              cut frame in one route). Both must pass; also look at the dip frames.
"""
import argparse, json, subprocess, sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent


def run(cmd):
    print("+", " ".join(map(str, cmd)), flush=True)
    subprocess.run([str(c) for c in cmd], check=True, cwd=ROOT, shell=(sys.platform == "win32" and cmd[0] == "npx"))


def frames_of(mp4, w, h):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(mp4), "-vf", f"scale={w}:{h}", "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32)


def spikes(m, k=6.0):
    """Hard motion spikes (cuts, snaps): >= k x the local median. Cuts measure ~30x; soft motion peaks such as a
    landing sit near 3x and can fall either side of a 3x threshold in the two routes (f360, 2026-12-04)."""
    med = np.array([np.median(m[max(0, i - 6):i + 7]) for i in range(len(m))])
    return [int(i) for i in np.where(m > k * np.maximum(med, 0.05))[0]]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bundle", required=True); ap.add_argument("--comp", required=True)
    ap.add_argument("--frames", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--audio"); ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--reuse", action="store_true", help="re-analyse existing three.mp4/blender.mp4 without rendering")
    ap.add_argument("--chrome", default="C:/Program Files/Google/Chrome/Application/chrome.exe")
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    f0, f1 = map(int, a.frames.split("-"))
    for route in ("three", "blender"):
        if a.reuse and (out / f"{route}.mp4").exists():
            continue
        run(["npx", "remotion", "render", a.bundle, a.comp, out / f"{route}.mp4", "--frames", f"{f0}-{f1}",
             "--props", json.dumps({"route": route, "captions": False}), "--gl", "angle",
             "--browser-executable", a.chrome, "--codec", "h264", "--crf", "12", "--muted"])
    sbs = ["ffmpeg", "-loglevel", "error", "-y", "-i", out / "blender.mp4", "-i", out / "three.mp4"]
    if a.audio:
        sbs += ["-ss", f"{f0 / a.fps:.4f}", "-t", f"{(f1 - f0 + 1) / a.fps:.4f}", "-i", a.audio]
    sbs += ["-filter_complex", "[0:v]scale=540:960[l];[1:v]scale=540:960[r];[l][r]hstack[v]", "-map", "[v]"]
    if a.audio:
        sbs += ["-map", "2:a", "-c:a", "aac", "-b:a", "192k"]
    if not (a.reuse and (out / "side_by_side.mp4").exists()):
        run(sbs + ["-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", out / "side_by_side.mp4"])

    b = frames_of(out / "blender.mp4", 270, 480); t = frames_of(out / "three.mp4", 270, 480)
    n = min(len(b), len(t))
    b, t = b[:n], t[:n]
    psnr = [round(float(10 * np.log10(255 ** 2 / max(((x - y) ** 2).mean(), 1e-6))), 2) for x, y in zip(b, t)]
    mb = np.abs(np.diff(b, axis=0)).mean(axis=(1, 2, 3)); mt = np.abs(np.diff(t, axis=0)).mean(axis=(1, 2, 3))
    sb, st = spikes(mb), spikes(mt)
    soft_b, soft_t = spikes(mb, 3.0), spikes(mt, 3.0)
    corr = float(np.corrcoef(mb, mt)[0, 1]) if n > 2 else None
    # content check per frame: a frame whose PSNR drops well below its neighbours differs in content between the
    # routes (e.g. a character missing on a cut frame), even when the motion curves line up (missed f306, 2026-12-04)
    pa = np.array(psnr)
    dips = [f0 + i for i in range(n) if pa[i] < np.median(np.delete(pa[max(0, i - 6):i + 7], min(i, 6))) - 3.0]
    rep = {"comp": a.comp, "frames": [f0, f1], "rendered": n,
           "psnr_mean": round(float(np.mean(psnr)), 2), "psnr_min": min(psnr), "psnr_per_frame": psnr,
           "motion_corr": round(corr, 4) if corr is not None else None,
           "spikes_blender": [f0 + 1 + i for i in sb], "spikes_three": [f0 + 1 + i for i in st],
           "soft_spikes_blender": [f0 + 1 + i for i in soft_b], "soft_spikes_three": [f0 + 1 + i for i in soft_t],
           "psnr_dips": dips,
           "timing_ok": sb == st and (corr or 0) > 0.9, "content_ok": not dips}
    (out / "report.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    print(json.dumps({k: v for k, v in rep.items() if k != "psnr_per_frame"}))


if __name__ == "__main__":
    main()
