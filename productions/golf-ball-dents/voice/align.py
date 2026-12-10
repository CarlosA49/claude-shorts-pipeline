"""Word timings for voice.wav, with the script as the source of truth for the text.
Usage: <reverse-video venv python> -I align.py voice.wav ../narration.txt words.json
Whisper (faster-whisper medium, CPU int8) gives times; difflib maps them onto the script words; gaps are interpolated."""
import difflib
import json
import re
import sys

from faster_whisper import WhisperModel

wav, script, dst = sys.argv[1:4]
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

import subprocess
import numpy as np
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                     capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0  # PyAV in this venv is incompatible

model = WhisperModel("medium", device="cpu", compute_type="int8")
segs, _ = model.transcribe(audio,language="en", word_timestamps=True, beam_size=5,
                           initial_prompt=open(script, encoding="utf-8").read())
hyp = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]

ref = open(script, encoding="utf-8").read().split()
# whisper writes numbers as digits or words; normalise "180" etc. by matching on normalised tokens
a = [norm(w) for w in ref]
b = [norm(w[0]) for w in hyp]
sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
times = [None] * len(ref)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        _, s, e = hyp[blk.b + k]
        times[blk.a + k] = (s, e)
matched = sum(t is not None for t in times)

# interpolate unmatched runs between neighbours
i = 0
while i < len(ref):
    if times[i] is None:
        j = i
        while j < len(ref) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(ref) else t0 + 0.4 * (j - i)
        step = (t1 - t0) / (j - i)
        for k in range(i, j):
            times[k] = (t0 + step * (k - i), t0 + step * (k - i + 1))
        i = j
    else:
        i += 1

out = [{"w": w, "s": round(s, 3), "e": round(e, 3)} for w, (s, e) in zip(ref, times)]
json.dump(out, open(dst, "w", encoding="utf-8"), indent=0)
print(f"{len(ref)} script words, {len(hyp)} whisper words, {matched} matched; last word ends {out[-1]['e']:.2f}s")
print("unmatched:", [ref[k] for k in range(len(ref)) if k >= 0 and (a[k] not in b)][:20])
