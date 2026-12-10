"""One reusable evidence store for reference videos.

Every reference video gets one folder, evidence/store/<video-id>/, shared by all analysis tools, so
nothing is downloaded or processed twice. The folder layout is reverse-video's work-folder layout
(video.mp4, meta.json, cover.jpg, measures.json, ...), plus a subfolder per extra tool:

  evidence/index.json              one record per video: url, track, metadata, which steps are cached
  evidence/store/<id>/video.mp4    the download (gitignored, someone else's video: never publish)
  evidence/store/<id>/meta.json    yt-dlp metadata (title, date, views, ...)
  evidence/store/<id>/measures.json, summary.md, ...   reverse-video measure.py
  evidence/store/<id>/watch/       claude-video "watch" frames + transcript (local engine)
  evidence/store/<id>/rea/         rea-video shot breakdown, incl. VIDEO.md
  evidence/store/<id>/strips/      dense frame strips around cuts and key actions

Each step is skipped when its output already exists (use --force to redo). Tool commits are
recorded per step so a cached result can be traced to the exact tool version.

Usage (project venv python, -I):
  python -I tools/evidence.py inventory <channel-or-shorts-url> --track A --limit 50
  python -I tools/evidence.py fetch <id-or-url> [--track A]
  python -I tools/evidence.py measure <id>            # reverse-video: cuts, wpm, captions, loudness, sfx
  python -I tools/evidence.py watch <id> [--detail balanced|token-burner] [--timestamps 1,2.5]
  python -I tools/evidence.py rea <id>                # rea-video shot-by-shot + VIDEO.md
  python -I tools/evidence.py strips <id> 0.5,3.2 [--dur 0.8]
  python -I tools/evidence.py all <id>                # fetch + measure + watch + rea
  python -I tools/evidence.py status
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EV = ROOT / "evidence"
STORE = EV / "store"
INDEX = EV / "index.json"
LOG = EV / "evidence.log"

RV = Path(os.environ.get("REVERSE_VIDEO_DIR", "D:/ClaudeSkills/reverse-video"))
RV_PY = RV / ".venv/Scripts/python.exe"
CV = Path(os.environ.get("CLAUDE_VIDEO_DIR", "D:/ClaudeSkills/claude-video"))
REA = Path(os.environ.get("REA_VIDEO_DIR", "D:/ClaudeSkills/rea-video"))
REA_BIN = REA / ".venv/Scripts/rea-video.exe"
YTDLP_JS = ["--js-runtimes", "node"]

ID_RE = re.compile(r"(?:shorts/|v=|youtu\.be/)([A-Za-z0-9_-]{11})")


def log(msg):
    line = f"{time.strftime('%Y-%m-%d %H:%M:%S')} {msg}"
    print(line, flush=True)
    EV.mkdir(parents=True, exist_ok=True)
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(line + "\n")


def load_index():
    return json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else {"videos": {}}


class _Lock:
    """Cross-process lock so parallel workers can update index.json safely."""
    def __init__(self, path=EV / ".index.lock"):
        self.path = path

    def __enter__(self):
        EV.mkdir(parents=True, exist_ok=True)
        for _ in range(600):
            try:
                self.fd = os.open(self.path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
                return self
            except FileExistsError:
                if time.time() - self.path.stat().st_mtime > 120:  # stale lock from a crashed run
                    self.path.unlink(missing_ok=True)
                time.sleep(0.1)
        raise TimeoutError(f"index lock busy: {self.path}")

    def __exit__(self, *exc):
        os.close(self.fd)
        self.path.unlink(missing_ok=True)


def update_index(fn):
    """Read-modify-write index.json under the lock."""
    with _Lock():
        ix = load_index()
        fn(ix)
        tmp = INDEX.with_suffix(".tmp")
        tmp.write_text(json.dumps(ix, indent=1, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, INDEX)


def vid_of(s):
    m = ID_RE.search(s)
    if m:
        return m.group(1)
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", s):
        return s
    sys.exit(f"cannot find a YouTube video id in {s!r}")


def url_of(vid):
    return f"https://www.youtube.com/shorts/{vid}"


def git_commit(path):
    r = subprocess.run(["git", "-C", str(path), "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
    return r.stdout.strip() or "unknown"


def run(cmd, **kw):
    log("RUN " + " ".join(str(c) for c in cmd))
    t = time.time()
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    log(f"EXIT {r.returncode} in {time.time() - t:.1f}s")
    if r.returncode != 0:
        log("STDERR " + r.stderr[-2000:])
    return r


def record(vid, step, **info):
    def f(ix):
        v = ix["videos"].setdefault(vid, {"url": url_of(vid), "steps": {}})
        v.setdefault("steps", {})[step] = {"at": time.strftime("%Y-%m-%dT%H:%M:%S"), **info}
    update_index(f)


def done(vid, step):
    return step in load_index()["videos"].get(vid, {}).get("steps", {})


# ---------------------------------------------------------------- inventory
def cmd_inventory(a):
    """List a creator's Shorts with public metadata. Deduplicates ids, drops non-video entries."""
    url = a.url.rstrip("/")
    if "/shorts" not in url and "/watch" not in url:
        url += "/shorts"
    r = run([RV_PY, "-I", "-m", "yt_dlp", *YTDLP_JS, "--flat-playlist", "-I", f"1:{a.limit}",
             "--print", "%(id)s\t%(title)s\t%(view_count)s\t%(duration)s\t%(url)s", url])
    seen, rows = set(), []
    for line in r.stdout.splitlines():
        parts = line.split("\t")
        if len(parts) < 5 or not re.fullmatch(r"[A-Za-z0-9_-]{11}", parts[0]) or parts[0] in seen:
            continue
        seen.add(parts[0])
        rows.append({"id": parts[0], "title": parts[1].strip(), "views": int(parts[2]) if parts[2].isdigit() else None,
                     "url": url_of(parts[0]), "rank_in_listing": len(rows) + 1})
    # upload dates and exact durations need a full metadata call per video
    for row in rows:
        m = run([RV_PY, "-I", "-m", "yt_dlp", *YTDLP_JS, "--skip-download", "--print",
                 "%(upload_date)s\t%(duration)s\t%(like_count)s\t%(comment_count)s\t%(availability)s", row["url"]])
        p = (m.stdout.strip().splitlines() or [""])[-1].split("\t")
        if m.returncode != 0 or len(p) < 5:
            row["accessible"] = False
            row["error"] = (m.stderr.strip().splitlines() or ["unknown"])[-1][:200]
            continue
        row.update(accessible=True, upload_date=p[0], duration=float(p[1]) if p[1] not in ("NA", "") else None,
                   likes=int(p[2]) if p[2].isdigit() else None, comments=int(p[3]) if p[3].isdigit() else None,
                   availability=p[4])
    out = Path(a.out) if a.out else ROOT / "research" / f"track-{a.track.lower()}" / "inventory.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    doc = {"source": url, "track": a.track, "listed_at": time.strftime("%Y-%m-%dT%H:%M:%S"), "limit": a.limit,
           "count": len(rows), "accessible": sum(1 for r_ in rows if r_.get("accessible")),
           "note": "Public metadata only. View counts are not retention data and do not explain causes.",
           "videos": rows}
    out.write_text(json.dumps(doc, indent=1, ensure_ascii=False), encoding="utf-8")
    def f(ix):
        for row in rows:
            v = ix["videos"].setdefault(row["id"], {"url": row["url"], "steps": {}})
            v.update(track=a.track, title=row["title"], views=row["views"], upload_date=row.get("upload_date"),
                     duration=row.get("duration"), accessible=row.get("accessible"))
    update_index(f)
    log(f"inventory {a.track}: {len(rows)} videos, {doc['accessible']} accessible -> {out}")


# ---------------------------------------------------------------- per-video steps
def wd(vid):
    return STORE / vid


def cmd_fetch(a):
    vid = vid_of(a.id)
    if (wd(vid) / "video.mp4").exists() and not a.force:
        log(f"fetch {vid}: cached")
        return
    wd(vid).mkdir(parents=True, exist_ok=True)
    r = run([RV_PY, "-I", RV / "scripts/fetch.py", url_of(vid), wd(vid)])
    # YouTube's "confirm you're not a bot" check: retry with the user's browser session, read locally by yt-dlp.
    # Authorized by the user 2026-12-04. Only the browser NAME is passed/logged; no cookie file is written or committed.
    # The browser must be closed (Chromium locks its cookie DB: yt-dlp issue 7271).
    browser = a.cookies_from_browser or os.environ.get("EVIDENCE_COOKIES_BROWSER")
    if r.returncode != 0 and browser and "not a bot" in (r.stderr + r.stdout):
        log(f"fetch {vid}: bot check; retrying with cookies from {browser}")
        r = run([RV_PY, "-I", RV / "scripts/fetch.py", url_of(vid), wd(vid), "--cookies-from-browser", browser])
    if r.returncode != 0 or not (wd(vid) / "video.mp4").exists():
        sys.exit(f"fetch {vid} failed; see {LOG}. Recovery: check the URL is public, update yt-dlp, retry.")
    record(vid, "fetch", tool=f"reverse-video@{git_commit(RV) if (RV / '.git').exists() else 'installed'}")
    if a.track:
        update_index(lambda ix: ix["videos"][vid].__setitem__("track", a.track))


def need_video(vid):
    if not (wd(vid) / "video.mp4").exists():
        sys.exit(f"{vid} not fetched yet: run `evidence.py fetch {vid}` first")


def cmd_measure(a):
    vid = vid_of(a.id); need_video(vid)
    if (wd(vid) / "measures.json").exists() and not a.force:
        log(f"measure {vid}: cached"); return
    r = run([RV_PY, "-I", RV / "scripts/measure.py", wd(vid), "--lang", "en"])
    if r.returncode != 0:
        sys.exit(f"measure {vid} failed; see {LOG}")
    record(vid, "measure", tool="reverse-video measure.py")


def cmd_watch(a):
    vid = vid_of(a.id); need_video(vid)
    out = wd(vid) / "watch"
    if out.exists() and any(out.rglob("*.jpg")) and not a.force:
        log(f"watch {vid}: cached"); return
    out.mkdir(parents=True, exist_ok=True)
    cmd = [RV_PY, "-I", CV / "skills/watch/scripts/watch.py", wd(vid) / "video.mp4", "--engine", "local",
           "--detail", a.detail, "--out-dir", out, "--no-whisper", "--resolution", str(a.resolution)]
    if a.timestamps:
        cmd += ["--timestamps", a.timestamps]
    r = run(cmd)
    (out / "watch_report.md").write_text(r.stdout, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"watch {vid} failed; see {LOG}")
    record(vid, "watch", tool=f"claude-video@{git_commit(CV)}", detail=a.detail)


def cmd_rea(a):
    vid = vid_of(a.id); need_video(vid)
    out = wd(vid) / "rea"
    if (out / "VIDEO.md").exists() and not a.force:
        log(f"rea {vid}: cached"); return
    out.mkdir(parents=True, exist_ok=True)
    # Tools-only mode (no external VLM key): measured evidence; the reviewing agent fills shot judgments
    # with `rea-video review` + `apply-review`. Production-method calls stay hypotheses until reviewed.
    # --no-stems: reverse-video measure already separates voice/music (Demucs); don't process the audio twice.
    # Thread caps: rea-video hit "OpenBLAS ... Memory allocation still failed" under parallel load (2026-12-04).
    env = {**os.environ, "OPENBLAS_NUM_THREADS": "2", "OMP_NUM_THREADS": "2"}
    r = run([REA_BIN, "--lang", "en", "decompose", str(wd(vid) / "video.mp4"), "-o", str(out), "--no-vlm",
             "--ocr-lang", "en", "--lang", "en", "--no-stems", *a.rea_args.split()], env=env)
    (out / "rea_stdout.txt").write_text(r.stdout + "\n--- stderr ---\n" + r.stderr, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"rea {vid} failed; see {out / 'rea_stdout.txt'}")
    record(vid, "rea", tool=f"rea-video@{git_commit(REA)}")


def cmd_strips(a):
    vid = vid_of(a.id); need_video(vid)
    r = run([RV_PY, "-I", RV / "scripts/strips.py", wd(vid), a.times, "--dur", str(a.dur)])
    print(r.stdout[-1500:])
    if r.returncode != 0:
        sys.exit(f"strips {vid} failed; see {LOG}")
    record(vid, f"strips:{a.times}", dur=a.dur)


def cmd_all(a):
    cmd_fetch(a); cmd_measure(a); cmd_watch(a)
    try:
        cmd_rea(a)
    except SystemExit as e:  # rea-video is optional evidence; keep the rest
        log(f"rea step failed but other evidence is kept: {e}")


def cmd_status(a):
    ix = load_index()
    by = {}
    for vid, v in ix["videos"].items():
        by.setdefault(v.get("track", "?"), []).append((vid, v))
    for t, items in sorted(by.items()):
        print(f"track {t}: {len(items)} videos")
        for vid, v in items:
            steps = ",".join(sorted(v.get("steps", {}))) or "-"
            if steps != "-" or a.all:
                print(f"  {vid} {str(v.get('upload_date')):>8} {str(v.get('views')):>9}  {steps:30} {v.get('title', '')[:50]}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = p.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("inventory"); s.add_argument("url"); s.add_argument("--track", required=True)
    s.add_argument("--limit", type=int, default=50); s.add_argument("--out")
    for name in ("fetch", "measure", "watch", "rea", "all"):
        s = sp.add_parser(name); s.add_argument("id"); s.add_argument("--force", action="store_true")
        s.add_argument("--track"); s.add_argument("--detail", default="balanced")
        s.add_argument("--resolution", type=int, default=720); s.add_argument("--timestamps")
        s.add_argument("--rea-args", default="")
        s.add_argument("--cookies-from-browser", help="edge|chrome (browser must be closed); or set EVIDENCE_COOKIES_BROWSER")
    s = sp.add_parser("strips"); s.add_argument("id"); s.add_argument("times"); s.add_argument("--dur", type=float, default=0.8)
    s = sp.add_parser("status"); s.add_argument("--all", action="store_true")
    a = p.parse_args()
    {"inventory": cmd_inventory, "fetch": cmd_fetch, "measure": cmd_measure, "watch": cmd_watch, "rea": cmd_rea,
     "strips": cmd_strips, "all": cmd_all, "status": cmd_status}[a.cmd](a)


if __name__ == "__main__":
    main()
