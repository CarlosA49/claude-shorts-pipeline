"""Record which model and effort each agent actually ran with, from Claude Code's own transcripts.

Claude Code writes, per session, <project-transcripts>/<session>.jsonl (main agent) and
<session>/subagents/agent-<id>.jsonl + .meta.json (each subagent). Assistant messages carry the model that answered
(`message.model`) and the effort used for that turn (`perTurnEffort`); meta.json carries what was requested.

  python -I tools/agent_runs.py            # all sessions of this project -> workflow/model_usage.jsonl, prints a table
  python -I tools/agent_runs.py --session <id>

Requested vs actual mismatches are flagged MISMATCH. Token counts are from the API usage fields; monetary cost is not
computed (no billing data is available here).
"""
import argparse
import collections
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "workflow" / "model_usage.jsonl"
ALIAS = {"sonnet": "claude-sonnet-5-5", "opus": "claude-opus-5-5", "haiku": "claude-haiku-5-5", "fable": "claude-fable-5-2"}


def project_dir():
    key = re.sub(r"[^A-Za-z0-9]", "-", str(ROOT))
    base = Path(os.path.expanduser("~")) / ".claude" / "projects"
    for cand in (key, key.replace(":", "-")):
        if (base / cand).exists():
            return base / cand
    hits = [p for p in base.iterdir() if p.name.lower().endswith("youtube-shorts")]
    return hits[0] if hits else None


def scan(jsonl):
    models, efforts, tok = collections.Counter(), collections.Counter(), collections.Counter()
    first = last = None
    for line in open(jsonl, encoding="utf-8"):
        try:
            d = json.loads(line)
        except ValueError:
            continue
        ts = d.get("timestamp")
        first = first or ts
        last = ts or last
        m = d.get("message")
        if isinstance(m, dict) and m.get("model"):
            models[m["model"]] += 1
            u = m.get("usage") or {}
            tok["input"] += u.get("input_tokens", 0) or 0
            tok["output"] += u.get("output_tokens", 0) or 0
            tok["cache_read"] += u.get("cache_read_input_tokens", 0) or 0
            tok["cache_write"] += u.get("cache_creation_input_tokens", 0) or 0
            tok["thinking"] += (u.get("output_tokens_details") or {}).get("thinking_tokens", 0) or 0
        for e in re.findall(r'"perTurnEffort":\s*"([a-z]+)"', line):
            efforts[e] += 1
    return models, efforts, tok, first, last


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--session")
    a = ap.parse_args()
    pd = project_dir()
    if not pd:
        raise SystemExit("cannot find this project's transcript folder under ~/.claude/projects")
    seen = set()
    if OUT.exists():
        for line in open(OUT, encoding="utf-8"):
            seen.add(json.loads(line)["agent_id"])
    rows = []
    for sess in sorted(pd.glob("*.jsonl")):
        sid = sess.stem
        if a.session and sid != a.session:
            continue
        mods, effs, tok, t0, t1 = scan(sess)
        rows.append({"agent_id": f"main:{sid}", "session": sid, "role": "coordinator (main session)",
                     "requested_model": "settings: claude-opus-5-5", "requested_effort": "settings: medium",
                     "actual_models": dict(mods), "actual_efforts": dict(effs), "tokens": dict(tok), "start": t0, "end": t1,
                     "final": False})
        for meta in sorted((pd / sid / "subagents").glob("agent-*.meta.json")):
            aid = meta.name[len("agent-"):-len(".meta.json")]
            mj = json.loads(meta.read_text(encoding="utf-8"))
            mods, effs, tok, t0, t1 = scan(meta.with_name(f"agent-{aid}.jsonl"))
            req_m = ALIAS.get(mj.get("model"), mj.get("model"))
            rows.append({"agent_id": aid, "session": sid, "role": mj.get("agentType"), "description": mj.get("description"),
                         "requested_model": req_m, "requested_effort": mj.get("effort"), "actual_models": dict(mods),
                         "actual_efforts": dict(effs), "tokens": dict(tok), "start": t0, "end": t1,
                         "final": bool(mj.get("finished"))})
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, "a", encoding="utf-8") as f:
        for r in rows:
            if r["agent_id"] not in seen and r["final"]:
                f.write(json.dumps(r) + "\n")
    for r in rows:
        am, ae = ",".join(r["actual_models"]) or "-", ",".join(r["actual_efforts"]) or "-"
        flag = ""
        if r["requested_model"] and not str(r["requested_model"]).startswith("settings") and r["requested_model"] not in r["actual_models"]:
            flag = " MISMATCH-model"
        if r["requested_effort"] and not str(r["requested_effort"]).startswith("settings") and r["requested_effort"] not in r["actual_efforts"]:
            flag += " MISMATCH-effort"
        print(f"{(r.get('description') or r['role'])[:34]:34} req={r['requested_model']}/{r['requested_effort']} "
              f"actual={am}/{ae} out_tok={r['tokens'].get('output', 0)}{flag}")


if __name__ == "__main__":
    main()
