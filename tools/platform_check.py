"""Platform QA for a vertical short: container/codec specs, duration limits and overlay safe zones.

  .venv\\Scripts\\python.exe -I tools/platform_check.py <final.mp4> --fps 30 --out <dir>
      [--captions-off <same render with captions hidden>] [--shots shots.json] [--min 10 --max 170]

Writes <dir>/platform.json and <dir>/zones_<shot>.jpg (one frame per shot with the zones drawn), and exits 1 if a
hard check fails. Checks:
  specs     MP4 container, H.264, yuv420p, 1080x1920, 9:16 display aspect, the intended frame rate, AAC audio;
            colour tags reported (limited-range BT.709 expected from the fixed presets, see docs/COLOUR_PIPELINE.md)
  duration  YouTube Shorts: vertical/square uploads up to 3 min are Shorts (YouTube Help 15424877, since 2024-10-15);
            TikTok: uploads of at least 3 s and up to 60 min (third-party guides; TikTok publishes no single page);
            plus the preset window (--min/--max)
  captions  with --captions-off, the caption pixels are found exactly (final minus captions-off) and their box is
            tested against the zones below. Hard gate: the rubric's organic zone. Warnings: the platform ad templates.
Zones on a 1080x1920 frame (y down):
  organic   rubric safe_area: top 12% and bottom 20% clear (y 230..1536), plus the right action-button column
            (x > 960 for y 860..1700) on both apps. HARD.
  youtube   Google "Universal Video Ad Safe Zones", vertical: safe x 48..888, y 288..1248 (read from Google's PDF,
            services.google.com/fh/files/misc/universalsafezones-youtube.pdf). Ads add CTA overlays, so this is
            conservative for organic Shorts. WARN.
  tiktok    In-feed template, approximated from third-party measurements of TikTok's downloadable files: top 240,
            bottom 660, left 60, right 140 px clear. UNVERIFIED pixel values. WARN.
Important visuals (faces, key props) are judged on the zones_*.jpg sheets; that part is a human/agent check.
"""
import argparse, json, subprocess, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

W, H = 1080, 1920
ZONES = {
    "organic": {"safe": (0, 230, W, 1536), "extra_unsafe": [(960, 860, W, 1700)], "level": "hard"},
    "youtube": {"safe": (48, 288, 888, 1248), "extra_unsafe": [], "level": "warn"},
    "tiktok": {"safe": (60, 240, W - 140, H - 660), "extra_unsafe": [], "level": "warn"},
}
COLORS = {"organic": (255, 60, 60), "youtube": (255, 200, 0), "tiktok": (0, 220, 255)}


def probe(p):
    return json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)],
                                     capture_output=True, text=True, check=True).stdout)


def frames(p, every=1):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-vf", f"select='not(mod(n,{every}))',scale=1080:1920,format=rgb24",
                          "-vsync", "0", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)


def frame_pairs(p1, p2, every=2):
    """Stream frame pairs (every Nth frame) of two videos at full size without holding them in memory."""
    cmd = lambda p: ["ffmpeg", "-v", "error", "-i", str(p), "-vf", f"select='not(mod(n,{every}))',scale={W}:{H},format=rgb24",
                     "-vsync", "0", "-f", "rawvideo", "-"]
    q1, q2 = (subprocess.Popen(cmd(p), stdout=subprocess.PIPE) for p in (p1, p2))
    n = W * H * 3
    try:
        while True:
            b1, b2 = q1.stdout.read(n), q2.stdout.read(n)
            if len(b1) < n or len(b2) < n:
                break
            yield np.frombuffer(b1, np.uint8).reshape(H, W, 3), np.frombuffer(b2, np.uint8).reshape(H, W, 3)
    finally:
        for q in (q1, q2):
            q.kill(); q.wait()


def caption_box(final, nocap, every=2):
    """Caption box from final minus a captions-off render. Two streamed passes:
    1) rows whose differing-pixel count is >= 3% of the width, counted per frame; the caption band is the longest run of
       rows that are caption rows in >= 2% of the caption frames (two separate renders of ink-line art shimmer on edges
       in a few frames anywhere in the picture; a per-pixel union over all frames swamped Track A's box);
    2) per frame, the longest run of differing columns inside that band (the word); union over frames (widest word). Frames whose strong differences lie
       outside the band are reported as warnings, never dropped silently."""
    thr = max(8, int(0.03 * W))
    freq = np.zeros(H, np.int64); nf = ncap = 0
    for A, B in frame_pairs(final, nocap, every):
        m = np.abs(A.astype(np.int16) - B.astype(np.int16)).max(axis=2) > 48
        rows = m.sum(1) >= thr
        nf += 1
        if rows.any():
            ncap += 1; freq += rows
    if not ncap:
        return None, []
    band = run(np.where(freq >= max(2, int(0.02 * ncap)))[0])
    if not len(band):
        return None, []
    y0, y1 = int(band[0]), int(band[-1])
    xs = []; outside = []
    for k, (A, B) in enumerate(frame_pairs(final, nocap, every)):
        m = np.abs(A.astype(np.int16) - B.astype(np.int16)).max(axis=2) > 48
        # per frame the word is one contiguous run of columns; scattered edge-shimmer columns in the band rows are not
        cr = run(np.where(m[y0:y1 + 1].sum(0) >= 8)[0], gap=40)
        if len(cr) >= 8:
            xs.append((int(cr[0]), int(cr[-1])))
        rows = np.where(m.sum(1) >= thr)[0]
        o = rows[(rows < y0 - 6) | (rows > y1 + 6)]
        if len(o) >= 6:
            outside.append(k * every)
    box = (min(x[0] for x in xs), y0, max(x[1] for x in xs), y1) if xs else (0, y0, W - 1, y1)
    w = []
    if outside:
        w.append(f"{len(outside)} sampled frames differ outside the caption band (render-to-render variation or a"
                 f" caption-dependent picture change; inspect): {outside[:30]}")
    return {"union_box_xyxy": box, "frames_with_captions": ncap, "frames_checked": nf,
            "band_rows_freq_min": int(max(2, int(0.02 * ncap))), "frames_outside_band": outside}, w


def run(idx, gap=6):
    """Longest run of indices with gaps <= gap: the caption, not scattered codec-noise rows elsewhere."""
    if not len(idx):
        return idx
    splits = np.where(np.diff(idx) > gap)[0] + 1
    return max(np.split(idx, splits), key=len)


def inside(box, z):
    x0, y0, x1, y1 = box
    sx0, sy0, sx1, sy1 = z["safe"]
    ok = x0 >= sx0 and y0 >= sy0 and x1 <= sx1 and y1 <= sy1
    for ux0, uy0, ux1, uy1 in z["extra_unsafe"]:
        if x1 > ux0 and x0 < ux1 and y1 > uy0 and y0 < uy1:
            ok = False
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--fps", type=float, required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--captions-off"); ap.add_argument("--shots"); ap.add_argument("--min", type=float, default=3)
    ap.add_argument("--max", type=float, default=180)
    ap.add_argument("--size", default=f"{W}x{H}", help="expected WxH; 9:16 aspect is checked separately (zones scale)")
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    pr = probe(a.video)
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
    num, den = map(int, v["r_frame_rate"].split("/"))
    dur = float(pr["format"]["duration"])
    dar = v.get("display_aspect_ratio") or f"{v['width']}:{v['height']}"
    hard, warn = [], []
    spec = {"container": pr["format"]["format_name"], "video_codec": v["codec_name"], "pix_fmt": v["pix_fmt"],
            "size": f"{v['width']}x{v['height']}", "dar": dar, "fps": round(num / den, 3),
            "audio_codec": au[0]["codec_name"] if au else None,
            "audio": f"{au[0].get('sample_rate')} Hz {au[0].get('channels')} ch" if au else None,
            "color": {k: v.get(k) for k in ("color_range", "color_space", "color_primaries", "color_transfer")},
            "duration_s": round(dur, 3)}
    if "mp4" not in spec["container"]: hard.append(f"container {spec['container']} is not MP4")
    if spec["video_codec"] != "h264": hard.append(f"video codec {spec['video_codec']} != h264")
    if spec["pix_fmt"] != "yuv420p": hard.append(f"pix_fmt {spec['pix_fmt']} != yuv420p")
    if spec["size"] != a.size: hard.append(f"size {spec['size']} != {a.size}")
    if dar.replace(" ", "") not in ("9:16", f"{W}:{H}", f"{v['width']}:{v['height']}") or v["width"] * 16 != v["height"] * 9: hard.append(f"display aspect {dar} != 9:16")
    if abs(spec["fps"] - a.fps) > 0.01: hard.append(f"fps {spec['fps']} != {a.fps}")
    if spec["audio_codec"] != "aac": hard.append(f"audio codec {spec['audio_codec']} != aac")
    if spec["color"] != {"color_range": "tv", "color_space": "bt709", "color_primaries": "bt709", "color_transfer": "bt709"}:
        warn.append(f"colour tags {spec['color']} (expected limited-range BT.709)")
    durs = {"youtube_shorts_max_s": 180, "tiktok_min_s": 3, "tiktok_max_s": 3600, "preset": [a.min, a.max]}
    if dur > 180: hard.append(f"duration {dur:.2f} s > 180 s: YouTube treats it as long-form, not a Short")
    if dur < 3: hard.append(f"duration {dur:.2f} s < 3 s TikTok minimum")
    if not a.min <= dur <= a.max: hard.append(f"duration {dur:.2f} s outside preset window {a.min}-{a.max} s")

    cap = None
    if a.captions_off:
        cap, w2 = caption_box(a.video, a.captions_off, every=2)
        warn.extend(w2)
        if cap:
            box = cap["union_box_xyxy"]
            cap["zones"] = {k: inside(box, z) for k, z in ZONES.items()}
            for k, z in ZONES.items():
                if not cap["zones"][k]:
                    (hard if z["level"] == "hard" else warn).append(f"captions {box} outside the {k} safe zone")
        else:
            warn.append("no caption pixels found (captions-off render identical?)")
    else:
        warn.append("captions not located (pass --captions-off)")

    shots = json.load(open(a.shots))["shots"] if a.shots else [{"id": 1, "a": 0, "b": int(dur * a.fps)}]
    for s in shots:
        mid = (s["a"] + s["b"]) // 2
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"select='eq(n,{mid})',scale=1080:1920,format=rgb24",
                              "-frames:v", "1", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
        im = Image.fromarray(np.frombuffer(raw, np.uint8).reshape(H, W, 3).copy())
        dr = ImageDraw.Draw(im)
        for k, z in ZONES.items():
            dr.rectangle(z["safe"], outline=COLORS[k], width=6)
            for u in z["extra_unsafe"]:
                dr.rectangle(u, outline=COLORS[k], width=3)
        if cap:
            dr.rectangle(cap["union_box_xyxy"], outline=(255, 255, 255), width=3)
        im.resize((540, 960)).save(out / f"zones_shot{s['id']:02d}_f{mid}.jpg", quality=85)
    rep = {"video": a.video, "spec": spec, "duration_limits": durs, "captions": cap, "hard_fail": hard, "warnings": warn,
           "legend": "red = organic (hard), yellow = YouTube ad template, cyan = TikTok template (approx.), white = caption box",
           "pass": not hard}
    (out / "platform.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    print(json.dumps({k: rep[k] for k in ("spec", "captions", "hard_fail", "warnings", "pass")}, indent=1))
    sys.exit(0 if not hard else 1)


if __name__ == "__main__":
    main()
