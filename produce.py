"""The one entry point for making a short.

  .venv\\Scripts\\python.exe -I produce.py <slug>                 run every stage that is not cached, stop at the first
                                                               stage that fails or waits for an agent
  .venv\\Scripts\\python.exe -I produce.py <slug> --dry-run       show what would run
  .venv\\Scripts\\python.exe -I produce.py <slug> --status        show stage states, timings and errors
  .venv\\Scripts\\python.exe -I produce.py <slug> --only qa       run selected stages (repeatable)
  .venv\\Scripts\\python.exe -I produce.py <slug> --from render   start at a stage
  .venv\\Scripts\\python.exe -I produce.py <slug> --force audio   ignore the cache for a stage (repeatable)
  .venv\\Scripts\\python.exe -I produce.py <slug> --out out/x     write renders elsewhere (regression runs)
  .venv\\Scripts\\python.exe -I produce.py <slug> --out out/x --var comp_fps=60   override a manifest var for a
                                                               variant run (repeatable; pair with --out so it keeps
                                                               its own state)
  .venv\\Scripts\\python.exe -I produce.py --new <slug> --preset cartoon3d  scaffold a production from a preset

A production is productions/<slug>/production.json; presets are presets/*.json. Interrupted runs resume: re-run the
same command. State and logs: runs/<slug>/. Agent stages are produced by the agents in .claude/agents via the
produce-short skill; this script verifies their outputs.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pipeline.core import ROOT, Production  # noqa: E402


def scaffold(slug, preset):
    pf = ROOT / "presets" / f"{preset}.json"
    if not pf.exists():
        sys.exit(f"unknown preset {preset}; have: {', '.join(p.stem for p in (ROOT / 'presets').glob('*.json'))}")
    d = ROOT / "productions" / slug
    mf = d / "production.json"
    if mf.exists():
        sys.exit(f"{mf} already exists")
    d.mkdir(parents=True, exist_ok=True)
    p = json.loads(pf.read_text(encoding="utf-8"))
    m = {"slug": slug, "preset": preset, "out": f"out/{slug}",
         "vars": {k: "" for k in p.get("required_vars", [])}, "stages": {}}
    mf.write_text(json.dumps(m, indent=1), encoding="utf-8")
    print(f"created {mf}; fill in vars: {', '.join(m['vars']) or 'none'}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug", nargs="?")
    ap.add_argument("--new"); ap.add_argument("--preset")
    ap.add_argument("--dry-run", action="store_true"); ap.add_argument("--status", action="store_true")
    ap.add_argument("--only", action="append"); ap.add_argument("--from", dest="start")
    ap.add_argument("--force", action="append", default=[]); ap.add_argument("--out")
    ap.add_argument("--var", action="append", default=[], metavar="KEY=VALUE")
    a = ap.parse_args()
    if a.new:
        return scaffold(a.new, a.preset or sys.exit("--preset is required with --new"))
    if not a.slug:
        ap.error("slug is required")
    prod = Production(a.slug, a.out)
    for kv in a.var:
        k, sep, v = kv.partition("=")
        if not sep or not k:
            ap.error(f"--var expects KEY=VALUE, got {kv!r}")
        prod.vars[k] = v
    if a.status:
        return prod.status()
    ok = prod.run(only=a.only, start=a.start, force=a.force, dry=a.dry_run)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
