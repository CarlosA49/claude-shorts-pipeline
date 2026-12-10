"""Splice a new segment-3 take into voice.wav/words.json without moving any other word (2026-12-07 seg3 fact fix).

Replays tools/voice_assemble.py on pre_seg3/segments.json to find the old seg3 clip (start sample, length) and the
global normalisation gain, then lays the new take (tighten with the same gap cap, atempo time-fitted so its clip has
the old clip's exact length) into that span. Every other sample and word time stays identical. No API calls.
"""
import json, os, runpy, subprocess

import numpy as np

VD = os.path.dirname(os.path.abspath(__file__))
va = runpy.run_path(os.path.join(VD, "..", "..", "..", "tools", "voice_assemble.py"))
SR, decode, tighten = va["SR"], va["decode"], va["tighten"]
cfg = json.load(open(os.path.join(VD, "assemble.json")))
CAP = cfg.get("gap_cap_s", 9.0)


def build(seg, tempo):
    ws = json.load(open(os.path.join(VD, "takes", f'{seg["cache"]}.words.json')))
    a = decode(os.path.join(VD, "takes", f'{seg["cache"]}.mp3'))
    a, ws = tighten(a, ws, CAP)
    a = decode(None, tempo, a)
    s0 = max(0.0, ws[0]["start"] / tempo - 0.03)
    s1 = min(len(a) / SR, ws[-1]["end"] / tempo + 0.05)
    clip = a[int(s0 * SR):int(s1 * SR)].copy()
    f = int(0.005 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    return clip, ws, s0


def main():
    old = json.load(open(os.path.join(VD, "pre_seg3", "segments.json"), encoding="utf-8"))
    new = json.load(open(os.path.join(VD, "segments.json"), encoding="utf-8"))
    out, t, starts = [], cfg.get("lead_s", 0.0), {}
    for i, s in enumerate(old):
        sid = s["key"]
        if i:
            g = cfg.get("seg_gap", {}).get(sid, cfg.get("seg_gap_s", 0.12))
            out.append(np.zeros(int(g * SR), np.float32)); t += g
        clip, _, _ = build(s, cfg["tempo"].get(s["speaker"], 1.0))
        starts[sid] = (sum(len(x) for x in out), len(clip), t)
        out.append(clip); t += len(clip) / SR
    raw = np.concatenate(out)
    k = 0.89 / max(1e-6, np.abs(raw).max())
    # sanity: reproduce the old voice.wav exactly
    ref = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(VD, "pre_seg3", "voice.wav"), "-f", "s16le", "-"],
                                       capture_output=True, check=True).stdout, np.int16)
    q = lambda x: np.clip(np.round(x * 32767), -32768, 32767).astype(np.int16)
    print("old reproduced: len", len(raw) == len(ref), "max sample diff", int(np.abs(q(raw * k).astype(int) - ref).max()))

    i0, L, t0 = starts["seg3_handle"]
    seg = next(s for s in new if s["key"] == "seg3_handle")
    lo, hi = 0.9, 1.5
    for _ in range(30):  # bisection on tempo: clip length decreases with tempo
        T = (lo + hi) / 2
        clip, ws, s0 = build(seg, T)
        if abs(len(clip) - L) <= 24:  # 0.5 ms
            break
        lo, hi = (T, hi) if len(clip) > L else (lo, T)
    print(f"tempo {T:.5f}, clip {len(clip)} vs old {L} samples ({(len(clip) - L) / SR * 1000:.2f} ms, padded/trimmed at tail)")
    clip = np.pad(clip, (0, max(0, L - len(clip))))[:L]
    v = ref.copy(); v[i0:i0 + L] = q(np.clip(clip * k, -0.89, 0.89))  # all samples outside seg3 copied bit-exact
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le",
                    os.path.join(VD, "voice.wav")], input=v.tobytes(), check=True)
    words = json.load(open(os.path.join(VD, "pre_seg3", "words.json")))
    keep_a = [w for w in words if w["seg"] != "seg3_handle"]
    idx = next(j for j, w in enumerate(words) if w["seg"] == "seg3_handle")
    n3 = [{"w": w["text"], "s": round(t0 + w["start"] / T - s0, 3), "e": round(t0 + w["end"] / T - s0, 3),
           "speaker": seg["speaker"], "seg": "seg3_handle"} for w in ws]
    before, after = keep_a[:idx], keep_a[idx:]
    words = before + n3 + after
    json.dump(words, open(os.path.join(VD, "words.json"), "w"), indent=0)
    gaps = [b["s"] - a["e"] for a, b in zip(words, words[1:])]
    print(json.dumps({"duration_s": round(len(v) / SR, 3), "words": len(words),
                      "rate_wps": round(len(words) / (words[-1]["e"] - words[0]["s"]), 2), "longest_gap_s": round(max(gaps), 3),
                      "pauses_over_0.25s": sum(g > 0.25 for g in gaps), "seg3_tempo": round(T, 5)}))


if __name__ == "__main__":
    main()
