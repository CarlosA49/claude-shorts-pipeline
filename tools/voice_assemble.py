"""Lay out cached ElevenLabs takes into voice.wav (48 kHz mono) and words.json, re-timing the MCP word timestamps.

  .venv\\Scripts\\python.exe -I tools/voice_assemble.py productions/<slug>/voice

Reads <voice dir>/segments.json (list form, each segment with "cache" from tools/el_takes.py) and
<voice dir>/assemble.json:
  {"tempo": {"narrator": 1.1, "mom": 1.0}, "gap_cap_s": 0.2, "seg_gap_s": 0.12, "seg_gap": {"m1": 0.06}, "lead_s": 0.0}
Per segment: every gap between words longer than gap_cap_s loses its MIDDLE (the word edges stay intact, 8 ms
crossfade), then ffmpeg atempo (pitch-preserving) is applied with the speaker's tempo. Segments are trimmed to their
first/last word (30 ms / 50 ms margins) and joined with seg_gap_s (per-segment override in seg_gap; the gap BEFORE
that segment). Gap caps are measured in source time, so the output gap is gap_cap_s / tempo.
words.json: [{"w", "s", "e", "speaker", "seg"}]. Prints rate, longest gap and pauses over 0.25 s. No API calls.
"""
import json, os, subprocess, sys

import numpy as np

SR = 48000


def decode(path, tempo=1.0, pcm=None):
    args = ["ffmpeg", "-v", "error"]
    if pcm is None:
        args += ["-i", path]
    else:
        args += ["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-"]
    if tempo != 1.0:
        args += ["-af", f"atempo={tempo}"]
    args += ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    out = subprocess.run(args, input=None if pcm is None else pcm.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).copy()


def tighten(a, words, cap):
    """Remove the middle of gaps longer than cap; return audio and re-timed words (source tempo)."""
    xf = int(0.008 * SR)
    cuts = []  # (cut_start_s, cut_end_s)
    for w0, w1 in zip(words, words[1:]):
        g = w1["start"] - w0["end"]
        if g > cap:
            mid = (w0["end"] + w1["start"]) / 2
            cuts.append((mid - (g - cap) / 2, mid + (g - cap) / 2))
    out, pos, removed, shift = [], 0, 0.0, []
    for c0, c1 in cuts:
        i0, i1 = int(c0 * SR), int(c1 * SR)
        piece = a[pos:i0 + xf].copy()
        if out:
            piece[:xf] *= np.linspace(0, 1, xf)
            out[-1][-xf:] = out[-1][-xf:] * np.linspace(1, 0, xf) + piece[:xf]
            piece = piece[xf:]
        out.append(piece)
        pos = i1
        removed += c1 - c0
        shift.append((c1, removed))
    tail = a[pos:].copy()
    if out:
        tail[:xf] *= np.linspace(0, 1, xf)
        out[-1][-xf:] = out[-1][-xf:] * np.linspace(1, 0, xf) + tail[:xf]
        tail = tail[xf:]
    out.append(tail)

    def t(x):
        r = 0.0
        for c1, rem in shift:
            if x >= c1:
                r = rem
        return x - r
    return np.concatenate(out), [{**w, "start": t(w["start"]), "end": t(w["end"])} for w in words]


def main():
    vd = sys.argv[1]
    spec = json.load(open(os.path.join(vd, "segments.json"), encoding="utf-8"))
    segs = spec if isinstance(spec, list) else spec["segments"]
    cfg = json.load(open(os.path.join(vd, "assemble.json")))
    out, words, t = [], [], cfg.get("lead_s", 0.0)
    if t:
        out.append(np.zeros(int(t * SR), np.float32))
    for i, s in enumerate(segs):
        sid, spk = s.get("key") or s["id"], s.get("speaker") or s["voice"]
        tempo = cfg["tempo"].get(spk, 1.0)
        ws = json.load(open(os.path.join(vd, "takes", f'{s["cache"]}.words.json')))
        a = decode(os.path.join(vd, "takes", f'{s["cache"]}.mp3'))
        a, ws = tighten(a, ws, cfg.get("gap_cap_s", 9.0))
        a = decode(None, tempo, a)
        s0 = max(0.0, ws[0]["start"] / tempo - 0.03)
        s1 = min(len(a) / SR, ws[-1]["end"] / tempo + 0.05)
        if i:
            g = cfg.get("seg_gap", {}).get(sid, cfg.get("seg_gap_s", 0.12))
            out.append(np.zeros(int(g * SR), np.float32)); t += g
        clip = a[int(s0 * SR):int(s1 * SR)].copy()
        f = int(0.005 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
        for w in ws:
            words.append({"w": w["text"], "s": round(t + w["start"] / tempo - s0, 3), "e": round(t + w["end"] / tempo - s0, 3),
                          "speaker": spk, "seg": sid})
        out.append(clip); t += len(clip) / SR
    v = np.concatenate(out)
    v = v / max(1e-6, np.abs(v).max()) * 0.89
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le",
                    os.path.join(vd, "voice.wav")], input=v.tobytes(), check=True)
    json.dump(words, open(os.path.join(vd, "words.json"), "w"), indent=0)
    gaps = [b["s"] - a["e"] for a, b in zip(words, words[1:])]
    span = words[-1]["e"] - words[0]["s"]
    print(json.dumps({"duration_s": round(len(v) / SR, 2), "words": len(words), "rate_wps": round(len(words) / span, 2),
                      "longest_gap_s": round(max(gaps), 3), "pauses_over_0.25s": sum(g > 0.25 for g in gaps),
                      "first_word_s": words[0]["s"]}))


if __name__ == "__main__":
    main()
