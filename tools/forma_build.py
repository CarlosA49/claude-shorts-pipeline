r"""Build every <prod>/forma/*.forma with the pinned Forma CLI into <prod>/forma/out/<name>.glb (+ .png preview).

  .venv\Scripts\python.exe -I tools/forma_build.py productions/<slug> [--report out/<slug>/forma_build.json]

Strict watertight checks stay on (exit code 3 fails the build). Writes a JSON report (version, per-file engine time,
wall time, parts, warnings). A production without a forma/ folder gets an empty report and exit 0, so the roblox3d
preset's forma stage is a no-op for Blender-only productions. Forma binary: FORMA_JS (default the pinned npm install
D:/tools/forma-0.4.5/node_modules/forma-3d/bin/forma.mjs), run with node.
"""
import argparse, glob, json, os, re, subprocess, sys, time

PIN = "0.4.5"
FORMA_JS = os.environ.get("FORMA_JS", "D:/tools/forma-0.4.5/node_modules/forma-3d/bin/forma.mjs")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("prod")
    ap.add_argument("--report")
    a = ap.parse_args()
    files = sorted(glob.glob(os.path.join(a.prod, "forma", "*.forma")))
    rep = {"pinned": PIN, "files": []}
    if files:
        ver = subprocess.run(["node", FORMA_JS, "--version"], capture_output=True, text=True).stdout.strip()
        rep["version"] = ver
        if ver != f"forma {PIN}":
            sys.exit(f"Forma version mismatch: {ver!r}, pinned {PIN} ({FORMA_JS})")
        out = os.path.join(a.prod, "forma", "out")
        os.makedirs(out, exist_ok=True)
        for f in files:
            n = os.path.splitext(os.path.basename(f))[0]
            t0 = time.time()
            r = subprocess.run(["node", FORMA_JS, "eval", "--scene", "--strict", "--critique",
                                "--out", os.path.join(out, n + ".glb"), "--render", os.path.join(out, n + ".png"), f],
                               capture_output=True, text=True)
            log = r.stdout + r.stderr
            open(os.path.join(out, n + ".log"), "w", encoding="utf-8").write(log)
            m = re.search(r"OK \[([0-9.]+)ms\] parts=(\d+)(?: insts=(\d+))?", log)
            rep["files"].append({"file": f, "exit": r.returncode, "wall_s": round(time.time() - t0, 2),
                                 "engine_ms": float(m.group(1)) if m else None, "parts": int(m.group(2)) if m else None,
                                 "instances": int(m.group(3) or 0) if m else None,
                                 "warnings": [w for w in re.findall(r"WARN: (.*)", log)]})
            print(f"{n}: exit {r.returncode} {rep['files'][-1]['engine_ms']} ms")
    path = a.report or os.path.join(a.prod, "forma", "out", "build.json")
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    json.dump(rep, open(path, "w"), indent=1)
    bad = [x["file"] for x in rep["files"] if x["exit"] != 0]
    if bad:
        sys.exit(f"Forma build failed: {bad} (see the .log next to each GLB)")


if __name__ == "__main__":
    main()
