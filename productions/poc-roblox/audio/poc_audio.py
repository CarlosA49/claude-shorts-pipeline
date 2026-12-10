"""Sound for poc-roblox: voice + SFX (ElevenLabs boing/thud, local footsteps) -> mix.wav, stems, cues.md.
Run: .venv\\Scripts\\python.exe -I productions/poc-roblox/audio/poc_audio.py
Cue times are tied to the picture timeline in scene.py (shoe grows at 8.35 s and 10.09 s, wall bump at 11.65 s).
Target loudness -17 LUFS integrated (Track B research: -17 to -18), true peak below -2 dBFS."""
import json, os, re, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, rng  # noqa: E402
import sfx_gen  # noqa: E402

DUR = 12.5
TARGET_LUFS = -17.0


def load(path, rate=1.0):
    af = f"asetrate={int(SR * rate)},aresample={SR}" if rate != 1.0 else "anull"
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()


def trim(x, thresh_db=-45):
    env = np.abs(x) > 10 ** (thresh_db / 20)
    idx = np.nonzero(env)[0]
    return x[idx[0]: idx[-1] + int(0.05 * SR)] if len(idx) else x


def place(buf, x, t, gain_db=0.0):
    i = int(round(t * SR))
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * 10 ** (gain_db / 20)


def lufs(x):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True)
    txt = p.stderr.decode(errors="ignore")
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", txt)[-1])
    tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", txt)[-1])
    return I, tp


def measure_file(path):
    """Loudness and true peak of the file as written (stereo). The mono-sum figures from lufs() differ: the mono->stereo
    upmix puts each channel 3 dB lower, so cues.md once reported -3.0 dBTP for a file that peaks at -6.0 (critic m8)."""
    txt = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True).stderr.decode(errors="ignore")
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", txt)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", txt)[-1])


def write(path, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ac", "2", "-c:a", "pcm_s16le", path],
                   input=x.astype(np.float32).tobytes(), check=True)


n = int(DUR * SR)
voice = np.zeros(n, np.float32)
sfx = np.zeros(n, np.float32)
v = load(os.path.join(HERE, "..", "voice", "voice.wav"))
voice[: min(n, len(v))] = v[:n]

boing = trim(load(os.path.join(HERE, "sfx", "boing_b.mp3")))
thud = trim(load(os.path.join(HERE, "sfx", "thud_a.mp3")))
cues = []
r = rng(7)
for k, t in enumerate(np.arange(0.12, 2.6, 0.31)):          # walk-in footsteps (walk cycle 0.62 s)
    place(sfx, sfx_gen.stroll_step(r, scuff=0.3).astype(np.float32), t, -14 + (k % 2) * -2)
    cues.append((t, "footstep (local synth)"))
place(sfx, boing, 8.33, -3); cues.append((8.33, "boing 1: shoes 1x -> 1.8x (ElevenLabs boing_b)"))
place(sfx, load(os.path.join(HERE, "sfx", "boing_b.mp3"), rate=0.8)[: int(1.2 * SR)], 9.80, 0); cues.append((9.80, "boing 2, pitched down 0.8x: shoes -> 3.2x"))
for t in np.arange(10.35, 11.6, 0.45):                         # heavy waddle steps
    place(sfx, sfx_gen.push_thump(r).astype(np.float32), t, -10); cues.append((t, "waddle thump (local synth)"))
place(sfx, thud, 11.63, -2); cues.append((11.63, "wall bump thud (ElevenLabs thud_a)"))

# mix: voice unchanged, SFX -6 dB under (house rule), then one gain to the loudness target
mix = voice + sfx * 10 ** (-6 / 20)
I, tp = lufs(mix)
g = TARGET_LUFS - I
mix *= 10 ** (g / 20)
I2, tp2 = lufs(mix)
def limit(x, ceiling_db=-3.0):
    """brick-wall limiter (ffmpeg alimiter, 4x oversampled so inter-sample peaks stay under -2 dBFS true peak)"""
    lim = 10 ** (ceiling_db / 20)
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af",
                        f"aresample={SR*4},alimiter=limit={lim:.4f}:attack=2:release=60:level=disabled,aresample={SR}",
                        "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()[: len(x)]


for _ in range(3):  # limiter costs loudness: re-gain and re-limit until on target
    if tp2 <= -2.0 and abs(I2 - TARGET_LUFS) < 0.3:
        break
    mix = limit(mix * 10 ** ((TARGET_LUFS - I2) / 20))
    I2, tp2 = lufs(mix)
os.makedirs(os.path.join(HERE, "stems"), exist_ok=True)
write(os.path.join(HERE, "mix.wav"), mix)
write(os.path.join(HERE, "stems", "voice.wav"), voice * 10 ** (g / 20))
write(os.path.join(HERE, "stems", "sfx.wav"), sfx * 10 ** ((g - 6) / 20))
I2, tp2 = measure_file(os.path.join(HERE, "mix.wav"))
with open(os.path.join(HERE, "cues.md"), "w", encoding="utf-8") as f:
    f.write(f"# poc-roblox cues\nmix.wav (stereo, as written): {I2:.1f} LUFS integrated, true peak {tp2:.1f} dBFS\n\n| t (s) | cue |\n|---|---|\n")
    for t, c in cues:
        f.write(f"| {t:.2f} | {c} |\n")
print(json.dumps({"lufs": round(I2, 2), "true_peak": round(tp2, 2), "cues": len(cues)}))
