"""Workflow improvement bookkeeping: baselines, experiments, promotion with held-out evidence, rollback, budgets.

This is a Harness2-INSPIRED loop (Propose-Probe-Compose + a persistent lessons file), implemented on Claude Code agents
and git. It is not the Harness2 software (see workflow/README.md for why).

  python -I tools/workflow.py baseline <name> --metrics m.json [--task <slug/stage>]
  python -I tools/workflow.py exp-new <id> --hypothesis "..." --files a,b --metric <name> [--task <slug/stage>]
  python -I tools/workflow.py exp-result <id> --metrics m.json --baseline <name> --decision adopt|reject [--note ...]
  python -I tools/workflow.py promote <id> --heldout m.json --heldout-task <slug/stage> --heldout-baseline <name>
  python -I tools/workflow.py rollback <wf-version>      # restore the files of every promotion after that version
  python -I tools/workflow.py status
  python -I tools/workflow.py budget-estimate <text-file>...   # ElevenLabs characters
  python -I tools/workflow.py budget-record <chars> --what "..." [--remaining N]
  python -I tools/workflow.py budget-status

Promotion rules (enforced here): the experiment result must be "adopt", the held-out task must differ from the
experiment task, and the held-out metrics must not be worse than its baseline on the experiment's metric.
Every promotion is a git commit + tag wf-v<N>; rollback restores files from the tag before and commits.
"""
import argparse
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WF = ROOT / "workflow"
EXP = WF / "experiments"
LOG = EXP / "log.jsonl"
REG = WF / "registry.json"
BASE = WF / "baselines"
BUDGET = WF / "budget.json"
LEDGER = WF / "ledger.jsonl"


def now():
    return time.strftime("%Y-%m-%dT%H:%M:%S")


def jload(p, default):
    return json.loads(Path(p).read_text(encoding="utf-8")) if Path(p).exists() else default


def jsave(p, d):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(json.dumps(d, indent=1), encoding="utf-8")


def log(**e):
    EXP.mkdir(parents=True, exist_ok=True)
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(json.dumps({"at": now(), **e}) + "\n")


def git(*a, check=True):
    r = subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True)
    if check and r.returncode != 0:
        sys.exit(f"git {' '.join(a)} failed: {r.stderr.strip()}")
    return r.stdout.strip()


def better_or_equal(new, base, metric, direction):
    return new[metric] >= base[metric] if direction == "higher" else new[metric] <= base[metric]


def cmd_baseline(a):
    m = jload(a.metrics, None) or sys.exit(f"no metrics file {a.metrics}")
    rec = {"name": a.name, "task": a.task, "metrics": m, "commit": git("rev-parse", "--short", "HEAD"), "at": now()}
    jsave(BASE / f"{a.name}.json", rec)
    log(kind="baseline", name=a.name, task=a.task)
    print(f"baseline {a.name} recorded at {rec['commit']}")


def cmd_exp_new(a):
    d = EXP / a.id
    if d.exists():
        sys.exit(f"experiment {a.id} exists")
    d.mkdir(parents=True)
    (d / "proposal.md").write_text(
        f"# Experiment {a.id}\n\n- Hypothesis: {a.hypothesis}\n- Files (one variable): {a.files}\n- Metric: {a.metric} "
        f"({a.direction} is better)\n- Task: {a.task}\n- Branch: exp/{a.id}\n\n## Diff summary\n\n## Risk\n", encoding="utf-8")
    jsave(d / "meta.json", {"id": a.id, "hypothesis": a.hypothesis, "files": a.files.split(","), "metric": a.metric,
                            "direction": a.direction, "task": a.task, "status": "proposed", "at": now()})
    log(kind="exp-new", id=a.id, metric=a.metric, task=a.task)
    print(f"created {d}")


def cmd_exp_result(a):
    d = EXP / a.id
    meta = jload(d / "meta.json", None) or sys.exit(f"unknown experiment {a.id}")
    m = jload(a.metrics, None) or sys.exit(f"no metrics file {a.metrics}")
    b = jload(BASE / f"{a.baseline}.json", None) or sys.exit(f"unknown baseline {a.baseline}")
    if b.get("task") != meta.get("task"):
        sys.exit(f"baseline task {b.get('task')} != experiment task {meta.get('task')}: compare on the same task")
    ok = better_or_equal(m, b["metrics"], meta["metric"], meta["direction"])
    if a.decision == "adopt" and not ok:
        sys.exit(f"cannot adopt: {meta['metric']} {m[meta['metric']]} is worse than baseline {b['metrics'][meta['metric']]}")
    meta.update(status=a.decision, metrics=m, baseline=a.baseline, note=a.note, decided=now())
    jsave(d / "meta.json", meta)
    log(kind="exp-result", id=a.id, decision=a.decision, metric=meta["metric"], new=m[meta["metric"]],
        base=b["metrics"][meta["metric"]])
    print(f"{a.id}: {a.decision} ({meta['metric']} {b['metrics'][meta['metric']]} -> {m[meta['metric']]})")


def cmd_promote(a):
    d = EXP / a.id
    meta = jload(d / "meta.json", None) or sys.exit(f"unknown experiment {a.id}")
    if meta.get("status") != "adopt":
        sys.exit("only experiments decided 'adopt' can be promoted")
    if a.heldout_task == meta.get("task"):
        sys.exit("held-out task must differ from the experiment task")
    hb = jload(BASE / f"{a.heldout_baseline}.json", None) or sys.exit(f"unknown baseline {a.heldout_baseline}")
    if hb.get("task") != a.heldout_task:
        sys.exit("held-out baseline is for a different task")
    hm = jload(a.heldout, None) or sys.exit(f"no held-out metrics {a.heldout}")
    if not better_or_equal(hm, hb["metrics"], meta["metric"], meta["direction"]):
        log(kind="promote-refused", id=a.id, reason="held-out regression")
        sys.exit(f"held-out check failed: {meta['metric']} {hm[meta['metric']]} worse than {hb['metrics'][meta['metric']]}")
    reg = jload(REG, {"version": 0, "promotions": []})
    reg["version"] += 1
    tag = f"wf-v{reg['version']}"
    reg["active"] = tag
    reg["promotions"].append({"id": a.id, "version": tag, "files": meta["files"], "metric": meta["metric"],
                              "task": meta["task"], "heldout_task": a.heldout_task, "at": now()})
    jsave(REG, reg)
    meta.update(status="promoted", version=tag, heldout_metrics=hm)
    jsave(d / "meta.json", meta)
    git("add", "-A", "workflow", *meta["files"])
    git("commit", "-q", "-m", f"workflow: promote {a.id} as {tag}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>")
    git("tag", tag)
    log(kind="promote", id=a.id, version=tag)
    print(f"promoted {a.id} as {tag}")


def cmd_rollback(a):
    reg = jload(REG, None) or sys.exit("no registry")
    m = re.fullmatch(r"wf-v(\d+)", a.version)
    if not m:
        sys.exit("version looks like wf-v3 (or wf-v0 for the state before any promotion)")
    keep = int(m.group(1))
    undo = [p for p in reg["promotions"] if int(p["version"][4:]) > keep]
    if not undo:
        sys.exit("nothing to roll back")
    ref = a.version if keep > 0 else "baseline-pre-foundation"
    files = sorted({f for p in undo for f in p["files"]})
    for f in files:
        exists = subprocess.run(["git", "-C", str(ROOT), "cat-file", "-e", f"{ref}:{f}"]).returncode == 0
        if exists:
            git("checkout", ref, "--", f)
        else:
            git("rm", "-q", "--cached", f, check=False)
            (ROOT / f).unlink(missing_ok=True)
    reg["promotions"] = [p for p in reg["promotions"] if p not in undo]
    reg.setdefault("rollbacks", []).append({"to": a.version, "undone": [p["id"] for p in undo], "at": now()})
    reg["active"] = a.version
    for p in undo:
        mf = EXP / p["id"] / "meta.json"
        meta = jload(mf, {})
        if meta:
            meta.update(status="rolled-back", rolled_back_at=now())
            jsave(mf, meta)
    jsave(REG, reg)
    git("add", "-A", "workflow", *files)
    git("commit", "-q", "-m", f"workflow: roll back to {a.version} (undo {', '.join(p['id'] for p in undo)})\n\n"
                              "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>")
    log(kind="rollback", to=a.version, undone=[p["id"] for p in undo])
    print(f"rolled back {len(undo)} promotion(s): {files}")


def cmd_status(a):
    reg = jload(REG, {"version": 0, "promotions": []})
    active = reg.get("active") or f"wf-v{reg['version']}"
    print(f"active workflow version {active} (last tag wf-v{reg['version']}); "
          f"active promotions: {[p['id'] for p in reg['promotions']]}")
    for d in sorted(EXP.glob("*/meta.json")):
        m = jload(d, {})
        print(f"  {m['id']:24} {m['status']:9} metric={m['metric']} task={m.get('task')}")
    print(f"baselines: {[p.stem for p in BASE.glob('*.json')]}")


# ------------------------------------------------------------- ElevenLabs budget
def tts_chars(text):
    # bracketed speaker tags and audio tags are not counted here as spoken text but ElevenLabs bills the request text;
    # count everything that is sent, to be safe
    return len(text.strip())


def cmd_budget_estimate(a):
    tot = 0
    for f in a.files:
        n = tts_chars(Path(f).read_text(encoding="utf-8"))
        tot += n
        print(f"{n:6d}  {f}")
    b = jload(BUDGET, {})
    print(f"{tot:6d}  total; remaining (last recorded) {b.get('elevenlabs', {}).get('remaining')}")


def cmd_budget_record(a):
    b = jload(BUDGET, {})
    el = b.setdefault("elevenlabs", {})
    with open(LEDGER, "a", encoding="utf-8") as f:
        f.write(json.dumps({"at": now(), "service": "elevenlabs", "chars": a.chars, "what": a.what,
                            "remaining_reported": a.remaining}) + "\n")
    el["used_this_project"] = el.get("used_this_project", 0) + a.chars
    if a.remaining is not None:
        el["remaining"] = a.remaining
        el["remaining_at"] = now()
    jsave(BUDGET, b)
    print(json.dumps(el, indent=1))


def cmd_budget_status(a):
    print(json.dumps(jload(BUDGET, {}), indent=1))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="cmd", required=True)
    x = s.add_parser("baseline"); x.add_argument("name"); x.add_argument("--metrics", required=True); x.add_argument("--task")
    x = s.add_parser("exp-new"); x.add_argument("id"); x.add_argument("--hypothesis", required=True)
    x.add_argument("--files", required=True); x.add_argument("--metric", required=True)
    x.add_argument("--direction", choices=["higher", "lower"], default="higher"); x.add_argument("--task", required=True)
    x = s.add_parser("exp-result"); x.add_argument("id"); x.add_argument("--metrics", required=True)
    x.add_argument("--baseline", required=True); x.add_argument("--decision", choices=["adopt", "reject"], required=True)
    x.add_argument("--note", default="")
    x = s.add_parser("promote"); x.add_argument("id"); x.add_argument("--heldout", required=True)
    x.add_argument("--heldout-task", required=True); x.add_argument("--heldout-baseline", required=True)
    x = s.add_parser("rollback"); x.add_argument("version")
    s.add_parser("status")
    x = s.add_parser("budget-estimate"); x.add_argument("files", nargs="+")
    x = s.add_parser("budget-record"); x.add_argument("chars", type=int); x.add_argument("--what", required=True)
    x.add_argument("--remaining", type=int)
    s.add_parser("budget-status")
    a = p.parse_args()
    {"baseline": cmd_baseline, "exp-new": cmd_exp_new, "exp-result": cmd_exp_result, "promote": cmd_promote,
     "rollback": cmd_rollback, "status": cmd_status, "budget-estimate": cmd_budget_estimate,
     "budget-record": cmd_budget_record, "budget-status": cmd_budget_status}[a.cmd](a)


if __name__ == "__main__":
    main()
