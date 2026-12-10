"""Rebuild an exact constant-rate video from a frame-stamped Roblox capture (see tools/roblox/FrameStepper.lua).

usage: python -I tools/roblox_assemble.py <capture.mp4> <out.mp4> --frames N --viewport W H
           [--fps 60] [--size 1080x1920] [--crop auto|x,y,w,h] [--start 0] [--report out.json]

The capture is decoded once. Each frame's 12-bit stamp is read from the strip at the left edge
(positions are the FrameStepper layout in logical px scaled by capture_width / viewport_width).
For each wanted frame index the middle copy is used; missing indices repeat the previous frame and
are reported (exit 2 if any are missing, so the pipeline retries the take with a longer hold).
The default crop is the largest centred 9:16 window that clears the stamp strip, scaled with lanczos.
"""
import argparse, json, subprocess, sys
import numpy as np

LAYOUT = dict(x=4, y0=40, step=12, size=10, bits=12, strip_w=18)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height", "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    w, h = out.strip().split(",")[:2]
    return int(w), int(h)


def frames(path, w, h):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         stdout=subprocess.PIPE)
    n = w * h * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    p.wait()


def decode(f, s):
    L = LAYOUT
    n = 0
    x = int(round((L["x"] + L["size"] / 2) * s))
    for i in range(L["bits"]):
        y = int(round((L["y0"] + L["step"] * i + L["size"] / 2) * s))
        if f[y - 1:y + 2, x - 1:x + 2].mean() > 128:
            n |= 1 << i
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("capture"); ap.add_argument("out")
    ap.add_argument("--frames", type=int, required=True)
    ap.add_argument("--viewport", type=float, nargs=2, required=True, help="Camera.ViewportSize X Y (logical px)")
    ap.add_argument("--fps", type=float, default=60)
    ap.add_argument("--size", default="1080x1920")
    ap.add_argument("--crop", default="auto")
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--report")
    a = ap.parse_args()

    w, h = probe(a.capture)
    s = w / a.viewport[0]
    ow, oh = map(int, a.size.split("x"))
    if a.crop == "auto":
        cw = min(int(h * ow / oh), w - 2 * int((LAYOUT["strip_w"] + 4) * s))
        cw -= cw % 2
        ch = int(cw * oh / ow); ch -= ch % 2
        cx, cy = (w - cw) // 2, (h - ch) // 2
    else:
        cx, cy, cw, ch = map(int, a.crop.split(","))

    want = range(a.start, a.start + a.frames)
    copies = {}
    for f in frames(a.capture, w, h):
        code = decode(f, s)
        k = code if code >= a.start % 4096 else code + 4096  # wrap for takes past 4095
        k = k - (a.start % 4096) + a.start
        if a.start <= k < a.start + a.frames:
            copies.setdefault(k, []).append(f[cy:cy + ch, cx:cx + cw].copy())
    missing = [k for k in want if k not in copies]

    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                            "-s", f"{cw}x{ch}", "-r", str(a.fps), "-i", "-",
                            "-vf", f"scale={ow}:{oh}:flags=lanczos", "-c:v", "libx264", "-crf", "14",
                            "-preset", "slow", "-pix_fmt", "yuv420p", a.out], stdin=subprocess.PIPE)
    last = None
    for k in want:
        c = copies.get(k)
        fr = c[len(c) // 2] if c else last
        if fr is None:
            fr = np.zeros((ch, cw, 3), np.uint8)
        enc.stdin.write(fr.tobytes()); last = fr
        copies.pop(k, None)
    enc.stdin.close(); enc.wait()

    rep = {"capture": a.capture, "capture_size": [w, h], "scale": round(s, 4), "crop": [cx, cy, cw, ch],
           "upscale": round(oh / ch, 3), "frames": a.frames, "missing": missing, "out": a.out}
    if a.report:
        json.dump(rep, open(a.report, "w"), indent=2)
    print(json.dumps(rep))
    sys.exit(2 if missing else 0)


if __name__ == "__main__":
    main()
