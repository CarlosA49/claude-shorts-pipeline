"""Stage runner with checkpoints, caching, resumable execution and logs.

A production (productions/<slug>/production.json) names a preset (presets/<preset>.json). The preset lists the stages
in order. Each stage declares:
  kind      "cmd"   - the runner executes it (shell-free argv, template variables filled in)
            "chunks"- a cmd repeated over frame ranges, each range its own checkpoint (resumable renders)
            "agent" - produced by an agent or skill (voice via ElevenLabs MCP, script, critique); the runner only
                      verifies its outputs and, if missing, prints who must produce them and stops there
  inputs    files/globs whose content hash decides whether the cached result is still valid
  outputs   files the stage must produce
  accept    acceptance checks (pipeline/checks.py) run after the stage; a stage is "done" only if they pass
  recover   what to do when it fails (printed and logged)

State lives in runs/<slug>/state.json; events in runs/<slug>/events.jsonl; stage output in runs/<slug>/logs/.
A stage is skipped when it is done, its input hash is unchanged and its outputs exist. A stage left "running"
by an interrupted run is re-run. Chunked stages keep finished chunks.
"""
import glob
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

from . import checks

ROOT = Path(__file__).resolve().parent.parent
PY = str(ROOT / ".venv" / "Scripts" / "python.exe")


def now():
    return time.strftime("%Y-%m-%dT%H:%M:%S")


class Production:
    def __init__(self, slug, out_override=None):
        self.slug = slug
        self.dir = ROOT / "productions" / slug
        mf = self.dir / "production.json"
        if not mf.exists():
            sys.exit(f"no production manifest: {mf}")
        self.m = json.loads(mf.read_text(encoding="utf-8"))
        self.preset_name = self.m["preset"]
        self.preset = json.loads((ROOT / "presets" / f"{self.preset_name}.json").read_text(encoding="utf-8"))
        self.out = Path(out_override) if out_override else ROOT / self.m.get("out", f"out/{slug}")
        if not self.out.is_absolute():
            self.out = ROOT / self.out
        self.run_dir = ROOT / "runs" / (slug if not out_override else f"{slug}@{self.out.name}")
        self.vars = {"root": str(ROOT), "prod": str(self.dir), "out": str(self.out), "py": PY, "slug": slug,
                     **{k: str(v) for k, v in self.preset.get("defaults", {}).items()},
                     **{k: str(v) for k, v in self.m.get("vars", {}).items()}}
        self.stages = []
        overrides = self.m.get("stages", {})
        for st in self.preset["stages"]:
            st = {**st, **overrides.get(st["name"], {})}
            if st.get("skip"):
                continue
            self.stages.append(st)
        self.stages += self.m.get("append_stages", [])  # production-specific extras, e.g. a regression check

    # -------------------------------------------------------------- helpers
    def fill(self, s):
        if isinstance(s, list):
            return [self.fill(x) for x in s]
        if isinstance(s, dict):
            return {k: self.fill(v) for k, v in s.items()}
        if not isinstance(s, str):
            return s
        for _ in range(3):  # allow vars that reference other vars
            for k, v in self.vars.items():
                s = s.replace("{" + k + "}", v)
        return s

    def files(self, patterns):
        out = []
        for p in self.fill(patterns or []):
            hits = sorted(glob.glob(p, recursive=True))
            out += [h for h in hits if os.path.isfile(h)] or ([p] if os.path.isfile(p) else [])
        return out

    def input_hash(self, st):
        h = hashlib.sha256()
        # only fields that change the result; retry policy does not
        chunks = {k: v for k, v in (st.get("chunks") or {}).items() if k not in ("retries", "retry_vars")} or None
        h.update(json.dumps(self.fill({"cmd": st.get("cmd"), "chunks": chunks, "accept": st.get("accept")}),
                            sort_keys=True).encode())
        for f in self.files(st.get("inputs")):
            h.update(f.encode())
            with open(f, "rb") as fh:
                for block in iter(lambda: fh.read(1 << 20), b""):
                    h.update(block)
        return h.hexdigest()[:16]

    # -------------------------------------------------------------- state
    def load_state(self):
        p = self.run_dir / "state.json"
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {"slug": self.slug, "stages": {}}

    def save_state(self, state):
        self.run_dir.mkdir(parents=True, exist_ok=True)
        tmp = self.run_dir / "state.tmp"
        tmp.write_text(json.dumps(state, indent=1), encoding="utf-8")
        os.replace(tmp, self.run_dir / "state.json")

    def event(self, **e):
        self.run_dir.mkdir(parents=True, exist_ok=True)
        e = {"at": now(), **e}
        with open(self.run_dir / "events.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps(e) + "\n")
        msg = " ".join(f"{k}={v}" for k, v in e.items() if k != "at")
        print(f"[{e['at']}] {msg}", flush=True)

    # -------------------------------------------------------------- execution
    def exec_argv(self, argv, logname):
        argv = self.fill(argv)
        exe = shutil.which(argv[0]) or argv[0]
        logs = self.run_dir / "logs"
        logs.mkdir(parents=True, exist_ok=True)
        lp = logs / f"{logname}.log"
        env = {**os.environ, **self.fill(self.preset.get("env", {}))}
        with open(lp, "a", encoding="utf-8") as lf:
            lf.write(f"\n=== {now()} {' '.join(argv)}\n")
            lf.flush()
            r = subprocess.run([exe, *argv[1:]], stdout=lf, stderr=subprocess.STDOUT, cwd=str(ROOT), env=env)
        return r.returncode, lp

    def outputs_exist(self, st):
        return all(os.path.exists(p) for p in self.fill(st.get("outputs", [])))

    def run_stage(self, st, state, force=False):
        name = st["name"]
        rec = state["stages"].get(name, {})
        ih = self.input_hash(st)
        fresh = rec.get("status") == "done" and rec.get("input_hash") == ih and self.outputs_exist(st)
        if fresh and not force:
            self.event(stage=name, action="skip", reason="cached")
            return True
        if rec.get("status") == "running":
            self.event(stage=name, action="resume", reason="previous run was interrupted")
        t0 = time.time()
        state["stages"][name] = rec = {**rec, "status": "running", "input_hash": ih, "started": now(), "error": None}
        self.save_state(state)
        kind = st.get("kind", "cmd")
        ok, err = True, None
        if kind == "agent":
            if not self.outputs_exist(st):
                missing = [p for p in self.fill(st.get("outputs", [])) if not os.path.exists(p)]
                rec.update(status="waiting", missing=missing)
                self.save_state(state)
                self.event(stage=name, action="waiting", owner=st.get("owner"), skill=st.get("skill"),
                           missing=";".join(missing))
                print(f"  -> stage '{name}' needs work from {st.get('owner')} ({st.get('skill', '-')}): "
                      f"{self.fill(st.get('instructions', ''))}")
                return False
        elif kind == "cmd":
            for i, argv in enumerate(st["cmd"]):
                code, lp = self.exec_argv(argv, name)
                if code != 0:
                    ok, err = False, f"command {i + 1} exited {code}; log {lp}"
                    break
        elif kind == "chunks":
            ok, err = self.run_chunks(st, rec, state)
        if ok:
            fails = checks.run_all(self, self.fill(st.get("accept", [])))
            if fails:
                ok, err = False, "acceptance failed: " + " | ".join(fails)
        rec.update(status="done" if ok else "failed", ended=now(), seconds=round(time.time() - t0, 1), error=err)
        self.save_state(state)
        self.event(stage=name, action="done" if ok else "failed", seconds=rec["seconds"], **({"error": err} if err else {}))
        if not ok and st.get("recover"):
            print(f"  -> recovery: {self.fill(st['recover'])}")
        return ok

    @staticmethod
    def blank_fraction(part, samples=12):
        """Share of sampled frames that are near-uniform (blank white, sky colour or black): a silent 3D canvas
        failure renders successfully with exit code 0 (lesson L3)."""
        import numpy as np
        w, h = 48, 85
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", part, "-vf", f"thumbnail=10,scale={w}:{h}", "-frames:v",
                              str(samples), "-vsync", "vfr", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                             capture_output=True).stdout
        f = np.frombuffer(raw, np.uint8)
        if not len(f):
            return 1.0
        f = f[: len(f) // (w * h) * (w * h)].reshape(-1, w * h).astype(float)
        return float(np.mean(f.std(axis=1) < 4.0))

    def reusable_chunks(self, st, c, done):
        """Selective re-render (workflow change 2026-12-06). With `--var rerender=A-B,C-D` (the frame ranges a shot-local
        fix touched), finished chunks that do not overlap those ranges are kept, but only after one sampled frame per chunk
        (its middle) is re-rendered as a still from the NEW bundle and matches the kept chunk (grey 270x480: mean abs diff
        < 3 levels and 99.5th percentile < 24). Any mismatch (an undeclared change, or render-order nondeterminism)
        drops that chunk. Not valid for edits that touch every frame (captions, grade, global lighting): render all."""
        spec = self.vars.get("rerender", "").strip()
        if not spec or "cmd_still" not in st:
            return set()
        import numpy as np
        ranges = [tuple(int(x) for x in r.split("-")) for r in spec.split(",") if r]
        keep, tmp = set(), self.run_dir / "chunk_verify"
        tmp.mkdir(parents=True, exist_ok=True)

        def grey(src, vf="scale=270:480"):
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", vf, "-frames:v", "1",
                                  "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
            return np.frombuffer(raw, np.uint8).astype(float) if len(raw) == 270 * 480 else None

        for key in sorted(done):
            a, b = (int(x) for x in key.split("-"))
            part = os.path.join(c["dir"], f"part_{key}.mp4")
            if not os.path.exists(part) or any(a <= r1 and r0 <= b for r0, r1 in ranges):
                continue
            m = (a + b) // 2
            png = tmp / f"f{m:05d}.png"
            self.vars.update(frame=str(m), still=str(png))
            code, lp = self.exec_argv(st["cmd_still"], f"{st['name']}_verify")
            new = grey(str(png)) if code == 0 and png.exists() else None
            old = grey(part, f"select=eq(n\\,{m - a}),scale=270:480") if new is not None else None
            if new is None or old is None:
                self.event(stage=st["name"], action="chunk-verify-error", chunk=key, log=str(lp))
                continue
            d = np.abs(new - old)
            ok = d.mean() < 3 and np.percentile(d, 99.5) < 24
            self.event(stage=st["name"], action="chunk-kept" if ok else "chunk-changed", chunk=key, frame=m,
                       mean=round(float(d.mean()), 2), p995=round(float(np.percentile(d, 99.5)), 1))
            if ok:
                keep.add(key)
        return keep

    def run_chunks(self, st, rec, state):
        c = self.fill(st["chunks"])
        total, size = int(c["total"]), int(c["size"])
        done = rec.setdefault("chunks_done", {})
        # chunk results are only reusable when the stage inputs are unchanged
        if rec.get("chunks_hash") != rec["input_hash"]:
            keep = self.reusable_chunks(st, c, done)   # empty unless --var rerender=A-B[,C-D] (shot-local fixes)
            for k in list(done):
                if k not in keep:
                    done.pop(k)
            rec["chunks_hash"] = rec["input_hash"]
        Path(c["dir"]).mkdir(parents=True, exist_ok=True)
        parts = []
        for a in range(0, total, size):
            b = min(total, a + size) - 1
            key = f"{a:05d}-{b:05d}"
            part = os.path.join(c["dir"], f"part_{key}.mp4")
            parts.append(part)
            max_blank = float(c.get("max_blank", 0.25))
            if done.get(key) and os.path.exists(part):
                if self.blank_fraction(part) <= max_blank:
                    continue
                self.event(stage=st["name"], action="chunk-invalid", chunk=key, reason="blank frames in a kept chunk")
                done.pop(key, None)
            self.vars.update(a=str(a), b=str(b), part=part)
            retries = int(c.get("retries", 1))
            saved = dict(self.vars)
            for attempt in range(retries + 1):
                if attempt > 0:  # e.g. {"concurrency": "1"}: GPU context loss comes from parallel tabs (lesson L3)
                    self.vars.update({k: str(v) for k, v in c.get("retry_vars", {}).items()})
                code, lp = self.exec_argv(st["cmd_chunk"], f"{st['name']}_{key}")
                if code == 0:
                    bf = self.blank_fraction(part)
                    if bf <= max_blank:
                        break
                    code = 99  # rendered "successfully" but the canvas failed
                    self.event(stage=st["name"], action="chunk-blank", chunk=key, blank_fraction=round(bf, 2))
                self.event(stage=st["name"], action="chunk-retry" if attempt < retries else "chunk-failed",
                           chunk=key, attempt=attempt + 1, code=code)
            self.vars = saved
            if code != 0:
                return False, f"chunk {key} exited {code} after {retries + 1} attempts; log {lp}"
            done[key] = now()
            self.save_state(state)
            self.event(stage=st["name"], action="chunk", chunk=key)
        lst = os.path.join(c["dir"], "parts.txt")
        with open(lst, "w", encoding="utf-8") as f:
            f.writelines(f"file '{Path(p).as_posix()}'\n" for p in parts)
        self.vars["parts_list"] = lst
        for argv in st.get("cmd_join", []):
            code, lp = self.exec_argv(argv, f"{st['name']}_join")
            if code != 0:
                return False, f"join exited {code}; log {lp}"
        return True, None

    def run(self, only=None, start=None, force=(), dry=False):
        state = self.load_state()
        state.update(preset=self.preset_name, out=str(self.out))
        names = [s["name"] for s in self.stages]
        for n in [*(only or []), *([start] if start else []), *force]:
            if n not in names:
                sys.exit(f"unknown stage {n!r}; stages: {', '.join(names)}")
        started = start is None
        self.event(action="run", preset=self.preset_name, stages=",".join(names))
        for st in self.stages:
            started = started or st["name"] == start
            if not started or (only and st["name"] not in only):
                continue
            if dry:
                rec = state["stages"].get(st["name"], {})
                cached = rec.get("status") == "done" and rec.get("input_hash") == self.input_hash(st) and self.outputs_exist(st)
                print(f"{st['name']:10} {st.get('kind', 'cmd'):6} {'cached' if cached else 'WOULD RUN'}  owner={st.get('owner', '-')}")
                continue
            if not self.run_stage(st, state, force=st["name"] in force):
                self.event(action="stop", at_stage=st["name"])
                return False
        self.event(action="complete")
        return True

    def status(self):
        state = self.load_state()
        for st in self.stages:
            r = state["stages"].get(st["name"], {})
            extra = f" ({r['seconds']}s)" if r.get("seconds") else ""
            if r.get("error"):
                extra += f" ERROR {r['error']}"
            if r.get("missing"):
                extra += f" missing {r['missing']}"
            print(f"{st['name']:10} {r.get('status', 'pending'):8}{extra}")
