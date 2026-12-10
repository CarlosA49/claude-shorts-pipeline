"""Sample GPU (NVIDIA via nvidia-smi; Windows GPU-engine counters for any adapter) and RAM once a second while a
command runs, then print a JSON summary. Usage:
  python -I tools/resource_monitor.py --out bench.json --label three30 -- <command ...>
RAM is system-wide used memory (GlobalMemoryStatusEx) minus the idle baseline taken before the command starts.
"""
import ctypes, json, subprocess, sys, threading, time


class MEM(ctypes.Structure):
    _fields_ = [("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong), ("ullTotalPhys", ctypes.c_ulonglong),
                ("ullAvailPhys", ctypes.c_ulonglong), ("a", ctypes.c_ulonglong), ("b", ctypes.c_ulonglong),
                ("c", ctypes.c_ulonglong), ("d", ctypes.c_ulonglong), ("e", ctypes.c_ulonglong)]


def ram_used_mb():
    m = MEM(); m.dwLength = ctypes.sizeof(MEM)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
    return (m.ullTotalPhys - m.ullAvailPhys) / 2**20


def nv():
    try:
        o = subprocess.run(["nvidia-smi", "--query-gpu=utilization.gpu,memory.used", "--format=csv,noheader,nounits"],
                           capture_output=True, text=True, timeout=5).stdout.strip().split(",")
        return float(o[0]), float(o[1])
    except Exception:
        return None, None


def gpu_engines():
    """3D-engine utilisation per adapter (LUID) from Windows perf counters; catches the Radeon iGPU too."""
    try:
        o = subprocess.run(["powershell", "-NoProfile", "-Command",
                            "(Get-Counter '\\GPU Engine(*engtype_3D)\\Utilization Percentage').CounterSamples | "
                            "Group-Object { ($_.InstanceName -split '_')[4] } | ForEach-Object { '{0}={1:N1}' -f $_.Name, ($_.Group | Measure-Object CookedValue -Sum).Sum }"],
                           capture_output=True, text=True, timeout=8).stdout.split()
        return {k: float(v) for k, v in (x.split("=") for x in o if "=" in x)}
    except Exception:
        return {}


def main():
    a = sys.argv[1:]
    i = a.index("--")
    opts, cmd = a[:i], a[i + 1:]
    out = opts[opts.index("--out") + 1] if "--out" in opts else None
    label = opts[opts.index("--label") + 1] if "--label" in opts else "run"
    base_ram = ram_used_mb()
    base_nv = nv()[1] or 0
    samples, stop = [], threading.Event()

    def loop():
        k = 0
        while not stop.is_set():
            u, m = nv()
            s = {"t": time.time(), "ram": ram_used_mb() - base_ram, "nv_util": u, "nv_mem": (m - base_nv) if m is not None else None}
            if k % 5 == 0:
                s["engines"] = gpu_engines()
            samples.append(s); k += 1
            stop.wait(1.0)

    th = threading.Thread(target=loop, daemon=True); th.start()
    t0 = time.time()
    import os, shutil
    exe = cmd[0] if os.path.isabs(cmd[0]) else (os.path.abspath(cmd[0]) if os.path.exists(cmd[0]) or os.path.exists(cmd[0] + ".exe") else (shutil.which(cmd[0]) or cmd[0]))
    rc = subprocess.run([exe, *cmd[1:]]).returncode
    dt = time.time() - t0
    stop.set(); th.join(3)
    nvu = [s["nv_util"] for s in samples if s["nv_util"] is not None]
    nvm = [s["nv_mem"] for s in samples if s["nv_mem"] is not None]
    eng = {}
    for s in samples:
        for k, v in s.get("engines", {}).items():
            eng.setdefault(k, []).append(v)
    res = {"label": label, "cmd": " ".join(cmd)[:300], "rc": rc, "seconds": round(dt, 1),
           "ram_peak_mb": round(max([s["ram"] for s in samples] or [0])), "ram_mean_mb": round(sum(s["ram"] for s in samples) / max(1, len(samples))),
           "nvidia_util_mean": round(sum(nvu) / max(1, len(nvu)), 1), "nvidia_util_peak": max(nvu or [0]),
           "nvidia_mem_peak_mb": round(max(nvm or [0])),
           "gpu3d_by_adapter_mean": {k: round(sum(v) / len(v), 1) for k, v in eng.items()}}
    print("BENCH " + json.dumps(res))
    if out:
        try:
            prev = json.load(open(out))
        except Exception:
            prev = []
        prev.append(res)
        json.dump(prev, open(out, "w"), indent=1)
    sys.exit(rc)


if __name__ == "__main__":
    main()
