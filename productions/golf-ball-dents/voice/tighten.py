"""Shorten pauses in a voice wav: any run quieter than THR dB below peak and longer than MAXP s is cut to KEEP s.
Usage: python -I tighten.py in.wav out.wav [thr_db=-36] [maxp=0.34] [keep=0.26]"""
import sys
import numpy as np
from scipy.io import wavfile

src, dst = sys.argv[1], sys.argv[2]
thr = float(sys.argv[3]) if len(sys.argv) > 3 else -36
maxp = float(sys.argv[4]) if len(sys.argv) > 4 else 0.34
keep = float(sys.argv[5]) if len(sys.argv) > 5 else 0.26

sr, x = wavfile.read(src)
x = x.astype(np.float32)
if x.ndim > 1:
    x = x.mean(1)
x /= 32768.0
hop = int(sr * 0.01)
n = len(x) // hop
rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms / rms.max())
quiet = db < thr

out, i, cut = [], 0, 0.0
pos = 0
while i < n:
    if quiet[i]:
        j = i
        while j < n and quiet[j]:
            j += 1
        dur = (j - i) * 0.01
        if dur > maxp and i > 0 and j < n:  # interior pause only
            half = int(keep / 2 * sr)
            a, b = i * hop, j * hop
            out.append(x[pos:a + half])
            # 10 ms crossfade-free join inside silence is inaudible
            pos = b - half
            cut += dur - keep
        i = j
    else:
        i += 1
out.append(x[pos:])
y = np.concatenate(out)
wavfile.write(dst, sr, (np.clip(y, -1, 1) * 32767).astype(np.int16))
print(f"in {len(x)/sr:.2f}s out {len(y)/sr:.2f}s cut {cut:.2f}s")
