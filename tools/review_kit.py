"""Build the evidence kit an independent reviewer inspects for an exported short.

Usage: python -I tools/review_kit.py <final.mp4> <outdir> [--fps-sheet 6] [--no-transcript]

Writes to <outdir>:
  sheet_XXX.jpg     contact sheets covering the WHOLE video at --fps-sheet frames per second (default 6), 30 per sheet,
                    timestamps burned in (reviewer copy only)
  hook_strip.jpg    every frame of 0-3 s
  loudness.png      momentary loudness (400 ms) and short-term (3 s) over time, with -15 LUFS reference
  loudness.json     the same numbers
  transcript.json   word timings from faster-whisper (reverse-video venv), unless --no-transcript
  cuts.json         detected cuts (ffmpeg scene score > 0.3) with times
  stills/           one full-size still at the midpoint between consecutive cuts
  KIT.md            index of the above with what each is for
The reviewer cannot hear audio directly; loudness, transcript timing and cut timing are listening proxies.
"""
import argparse
import json
import os
import re
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RV_PY = os.environ.get("REVERSE_VIDEO_PY", "D:/ClaudeSkills/reverse-video/.venv/Scripts/python.exe")


def probe(v):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate,nb_frames:format=duration", "-of", "json", v],
                       capture_output=True, text=True)
    d = json.loads(r.stdout)
    s = d["streams"][0]
    n, den = (int(x) for x in s["r_frame_rate"].split("/"))
    return s["width"], s["height"], n / den, float(d["format"]["duration"])


def frames_at(v, fps, w, start=0.0, dur=None):
    h = int(w * 16 / 9)
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start), "-i", v]
    if dur:
        cmd += ["-t", str(dur)]
    cmd += ["-vf", f"fps={fps},scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


def sheet(frames, times, cols, path):
    h, w = frames.shape[1:3]
    rows = (len(frames) + cols - 1) // cols
    img = Image.new("RGB", (cols * w, rows * (h + 16)), "white")
    d = ImageDraw.Draw(img)
    for i, (f, t) in enumerate(zip(frames, times)):
        x, y = (i % cols) * w, (i // cols) * (h + 16)
        img.paste(Image.fromarray(f), (x, y + 16))
        d.text((x + 2, y + 2), f"{int(t // 60):02d}:{t % 60:05.2f}", fill="black")
    img.save(path, quality=85)


def loudness(v):
    e = subprocess.run(["ffmpeg", "-i", v, "-map", "0:a:0", "-af", "ebur128=metadata=1,ametadata=print:file=-",
                        "-f", "null", "-"], capture_output=True, text=True).stdout
    t, M, S = [], [], []
    cur = None
    for line in e.splitlines():
        m = re.search(r"pts_time:([\d.]+)", line)
        if m:
            cur = float(m.group(1))
        m = re.search(r"lavfi\.r128\.M=(-?[\d.inf]+)", line)
        if m and cur is not None:
            t.append(cur); M.append(float(m.group(1)) if "inf" not in m.group(1) else -70)
        m = re.search(r"lavfi\.r128\.S=(-?[\d.inf]+)", line)
        if m:
            S.append(float(m.group(1)) if "inf" not in m.group(1) else -70)
    return t, M, S[: len(t)]


def plot(t, M, S, path, dur):
    W, H = 1600, 400
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)
    y = lambda db: int(H - 20 - (max(db, -50) + 50) / 50 * (H - 40))
    for db in (-10, -15, -20, -30, -40):
        d.line([(0, y(db)), (W, y(db))], fill=(200, 200, 200) if db != -15 else (255, 120, 120))
        d.text((2, y(db) - 12), f"{db}", fill="gray")
    for s in range(0, int(dur) + 1, 5):
        x = int(s / dur * W)
        d.line([(x, 0), (x, H)], fill=(230, 230, 230))
        d.text((x + 2, H - 16), f"{s}s", fill="gray")
    for arr, col in ((M, (90, 140, 255)), (S, (20, 20, 20))):
        pts = [(int(tt / dur * W), y(v)) for tt, v in zip(t, arr)]
        if len(pts) > 1:
            d.line(pts, fill=col, width=1)
    img.save(path)


def cuts(v):
    e = subprocess.run(["ffmpeg", "-i", v, "-vf", "select='gt(scene,0.3)',showinfo", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    return [float(m.group(1)) for m in re.finditer(r"pts_time:([\d.]+)", e)]


TRANSCRIBE = r'''
import json, sys
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = m.transcribe(sys.argv[1], word_timestamps=True, language="en")
out = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump(out, open(sys.argv[2], "w"), indent=0)
print(len(out), "words")
'''


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video"); ap.add_argument("out"); ap.add_argument("--fps-sheet", type=float, default=6)
    ap.add_argument("--no-transcript", action="store_true")
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True); (out / "stills").mkdir(exist_ok=True)
    w, h, fps, dur = probe(a.video)
    fr = frames_at(a.video, a.fps_sheet, 160)
    times = np.arange(len(fr)) / a.fps_sheet
    per = 30
    for k in range(0, len(fr), per):
        sheet(fr[k:k + per], times[k:k + per], 10, out / f"sheet_{k // per:03d}.jpg")
    hk = frames_at(a.video, fps, 180, 0, 3.0)
    sheet(hk, np.arange(len(hk)) / fps, 15, out / "hook_strip.jpg")
    t, M, S = loudness(a.video)
    json.dump({"t": t, "M": M, "S": S}, open(out / "loudness.json", "w"))
    plot(t, M, S, out / "loudness.png", dur)
    c = cuts(a.video)
    json.dump(c, open(out / "cuts.json", "w"))
    bounds = [0.0, *c, dur]
    for i in range(len(bounds) - 1):
        mid = (bounds[i] + bounds[i + 1]) / 2
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{mid:.3f}", "-i", a.video, "-frames:v", "1",
                        "-vf", "scale=540:-2", str(out / "stills" / f"s{i:02d}_{mid:06.2f}.jpg")])
    if not a.no_transcript:
        script = out / "_transcribe.py"
        script.write_text(TRANSCRIBE)
        r = subprocess.run([RV_PY, "-I", str(script), a.video, str(out / "transcript.json")], capture_output=True, text=True)
        print(r.stdout.strip() or r.stderr[-500:])
        script.unlink(missing_ok=True)
    (out / "KIT.md").write_text(
        f"# Review kit for {a.video}\n\n{w}x{h}, {fps:g} fps, {dur:.2f} s\n\n"
        f"- sheet_*.jpg: whole video at {a.fps_sheet:g} fps, 30 frames per sheet ({len(fr)} frames)\n"
        f"- hook_strip.jpg: every frame of 0-3 s ({len(hk)} frames)\n"
        f"- loudness.png/json: momentary (blue) and short-term (black) loudness; red line -15 LUFS\n"
        f"- cuts.json: {len(c)} detected cuts; stills/: one still per segment\n"
        f"- transcript.json: word timings (faster-whisper small)\n\n"
        "Audio cannot be heard by the reviewer; loudness, transcript timing and cut timing are proxies.\n", encoding="utf-8")
    print(f"kit written to {out}")


if __name__ == "__main__":
    main()
