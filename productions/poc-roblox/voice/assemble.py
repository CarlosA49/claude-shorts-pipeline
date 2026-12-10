"""Lay out cached segments into voice.wav (48 kHz mono) and words.json (word timings from the MCP, re-timed).
Layout: tempo per voice, trimmed to the first/last word, fixed gaps. Re-run any time; no API calls."""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))  # paths below are relative to voice/
import json, subprocess, numpy as np
SR = 48000
spec = json.load(open("segments.json", encoding="utf-8"))
TEMPO = {"narrator": 1.10, "mom": 1.0}
GAP = {"m1": 0.06, "n2": 0.12}
def load(path, tempo):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", f"atempo={tempo}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32)
out, words, t = [], [], 0.0
for seg in spec["segments"]:
    k, tempo = seg["cache"], TEMPO[seg["voice"]]
    a = load(f"takes/{k}.mp3", tempo)
    ws = json.load(open(f"takes/{k}.words.json"))
    s0 = max(0.0, ws[0]["start"] / tempo - 0.03); s1 = min(len(a) / SR, ws[-1]["end"] / tempo + 0.05)
    t += GAP.get(seg["id"], 0.0)
    if out: out.append(np.zeros(int(GAP.get(seg["id"], 0) * SR), np.float32))
    clip = a[int(s0 * SR):int(s1 * SR)].copy()
    fade = int(0.005 * SR); clip[:fade] *= np.linspace(0, 1, fade); clip[-fade:] *= np.linspace(1, 0, fade)
    for w in ws:
        words.append({"w": w["text"], "s": round(t + w["start"] / tempo - s0, 3), "e": round(t + w["end"] / tempo - s0, 3), "speaker": seg["voice"], "seg": seg["id"]})
    out.append(clip); t += len(clip) / SR
v = np.concatenate(out)
v = v / max(1e-6, np.abs(v).max()) * 0.89
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", "voice.wav"], input=v.tobytes(), check=True)
json.dump(words, open("words.json", "w"), indent=0)
print(f"voice {len(v)/SR:.2f}s, {len(words)} words, rate {len(words)/(len(v)/SR):.2f} w/s")
for w in words: print(w["s"], w["e"], w["w"], w["speaker"])
