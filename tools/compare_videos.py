"""Compare a new export with a baseline export: frame count, PSNR at evenly spaced frames, audio correlation.

Usage: python -I tools/compare_videos.py <new.mp4> <baseline.mp4> [--samples 40] [--json out.json]
Exit code 0 always; read the numbers (pipeline/checks.py applies thresholds).
"""
import argparse
import json
import subprocess

import numpy as np

W, H = 360, 640


def frames_of(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames,r_frame_rate",
                        "-of", "json", path], capture_output=True, text=True)
    s = json.loads(r.stdout)["streams"][0]
    return int(s["nb_frames"]), s["r_frame_rate"]


def grab(path, idx, fps):
    num, den = (int(x) for x in fps.split("/"))
    t = idx * den / num
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.4f}", "-i", path, "-frames:v", "1", "-vf",
                          f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float64) if len(raw) == W * H * 3 else None


def audio(path, sr=8000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-map", "0:a:0", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float64)


def compare(new, base, samples=40):
    fn, fps = frames_of(new)
    fb, _ = frames_of(base)
    psnr, idx, unreadable = [], [], []
    # stop 2 frames before the end: seeking to the final frame can return nothing (decoder EOF), not a mismatch
    for i in np.linspace(0, min(fn, fb) - 3, samples).astype(int):
        a, b = grab(new, int(i), fps), grab(base, int(i), fps)
        if a is None or b is None:
            unreadable.append(int(i))
            psnr.append(0.0); idx.append(int(i))
            continue
        mse = np.mean((a - b) ** 2)
        psnr.append(99.0 if mse == 0 else 10 * np.log10(255 ** 2 / mse)); idx.append(int(i))
    an, ab = audio(new), audio(base)
    n = min(len(an), len(ab))
    corr = float(np.corrcoef(an[:n], ab[:n])[0, 1]) if n else 0.0
    return {"frames_new": fn, "frames_base": fb, "psnr_min": float(min(psnr)), "psnr_mean": float(np.mean(psnr)),
            "psnr_worst_frames": [idx[k] for k in np.argsort(psnr)[:5]], "unreadable_frames": unreadable,
            "audio_corr": corr, "audio_len_diff_s": (len(an) - len(ab)) / 8000}


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("new"); p.add_argument("base"); p.add_argument("--samples", type=int, default=40); p.add_argument("--json")
    a = p.parse_args()
    res = compare(a.new, a.base, a.samples)
    print(json.dumps(res, indent=1))
    if a.json:
        json.dump(res, open(a.json, "w"), indent=1)
