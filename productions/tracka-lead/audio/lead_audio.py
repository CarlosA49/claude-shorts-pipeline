"""Sound for "He Found Lead in Everything" (Track A, cartoon3d preset): original score + local SFX + the final voice.
Same approach as productions/tracka-glider/audio/glider_audio.py. Picture cuts come from ../shots.json (LeadClean, 1752 f at 30 fps).
No ElevenLabs, no samples: every sound is synthesised with the project's audio/ dsp, instruments and sfx_gen.
Rules: no SFX or bed under the key lines (K1 hook, K3 the final twist; derived from words.json); SFX are short, ducked 6 dB
under any word, placed in word gaps or on cut frames; music 17.5 LU under the voice over speech, a further -4 dB under words;
master -14 LUFS, true peak <= -2 dBTP (ffmpeg ebur128). Mix length = composition length; the bed fades out right after the last word.
Usage: .venv\\Scripts\\python.exe -I productions/tracka-lead/audio/lead_audio.py
Writes mix.wav, stem_voice/music/sfx.wav and cues.md next to this file."""
import json
import os
import re
import subprocess
import sys

import numpy as np
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import (SR, ns, tt, dbg, rng, lp, hp, bp, modal, fades, pan, st, place, read_wav, write_wav,  # noqa: E402
                 integrated, momentary_max, true_peak, make_ir, convolve_st, phase)
import instruments as I  # noqa: E402
import sfx_gen as G  # noqa: E402

FPS = 30
FPS = 30
TOTAL = 1752
DUR = TOTAL / FPS
N = TOTAL * SR // FPS
SHOTS = json.load(open(os.path.join(HERE, "..", "shots.json")))
CUTS = [s["a"] for s in SHOTS["shots"]] + [TOTAL]

VOICE = os.path.join(HERE, "..", "voice", "voice.wav")
WORDS = os.path.join(HERE, "..", "voice", "words.json")
words = json.load(open(WORDS, encoding="utf-8"))


def widx(w, after):
    return next(k for k, x in enumerate(words) if x["s"] >= after and x["w"].lower() == w)


K1 = (0.0, words[widx("instead.", 0)]["e"] + 0.03)       # hook: "...found lead in everything instead."
K3 = (words[widx("he", 52.0)]["s"] - 0.03, DUR)          # twist: "He had built a clean room ..." to the end
KEYS = [K1, K3]

SFX_DB = -6.0
MUSIC_LU = -17.5
DUCK_DB = -4.0
SFX_DUCK_DB = -6.0
TARGET_LUFS = -14.0
CEIL_DBTP = -2.5
R = rng(4107)


# ============================================================ music
F = I.m2f
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def m(name):
    n, acc, octv = name[0], name[1:-1], int(name[-1])
    return 12 * (octv + 1) + NOTE[n] + {"": 0, "#": 1, "b": -1}[acc]


CHORDS = {"Am": ["A3", "E4", "A4", "C5"], "E7": ["E3", "G#4", "B4", "D5"], "Dm": ["D3", "A3", "D4", "F4"],
          "C": ["C3", "E4", "G4", "C5"], "G7": ["G3", "B3", "D4", "F4"], "F": ["F3", "A3", "C4", "F4"]}
# original light tune in A minor (A) and C major (B)
TA = [[(0.5, "A5"), (0.5, "C6"), (1, "E6"), (0.5, "D6"), (0.5, "C6"), (1, "B5")],
      [(0.5, "A5"), (0.5, "B5"), (1, "C6"), (0.5, "B5"), (0.5, "A5"), (1, "G#5")],
      [(0.5, "C6"), (0.5, "D6"), (1, "F6"), (0.5, "E6"), (0.5, "D6"), (1, "C6")],
      [(0.5, "B5"), (0.5, "G#5"), (1, "E5"), (2, "A5")]]
TB = [[(0.5, "E5"), (0.5, "G5"), (1, "C6"), (0.5, "B5"), (0.5, "A5"), (1, "G5")],
      [(0.5, "G5"), (0.5, "A5"), (1, "B5"), (0.5, "A5"), (0.5, "G5"), (1, "F5")],
      [(0.5, "A5"), (0.5, "C6"), (1, "F6"), (0.5, "E6"), (0.5, "D6"), (1, "C6")],
      [(0.5, "D5"), (0.5, "F5"), (1, "B5"), (2, "C6")]]
PA = [["Am", "Am"], ["E7", "E7"], ["Dm", "Am"], ["E7", "Am"]]
PB = [["C", "C"], ["G7", "G7"], ["F", "Dm"], ["G7", "C"]]
Q = 0.46


class Band:
    def __init__(self):
        self.tracks = {}

    def add(self, name, x, t, gain=1.0, p=0.0):
        if t >= DUR or t < 0:
            return
        buf = self.tracks.setdefault(name, np.zeros((2, N)))
        x = np.asarray(x, float)
        place(buf, pan(x, p) if x.ndim == 1 else x, t, gain)


def tune(b, t0, bars, prog, q=Q, inst="glock", vel=0.6, bass=True, comp=True, brush=True, mel=True, nbars=None):
    for bi, (bar, chords) in enumerate(zip(bars, prog)):
        if nbars is not None and bi >= nbars:
            break
        tb = t0 + bi * 4 * q
        if mel:
            t = tb
            for d, n in bar:
                f = F(m(n))
                if inst == "glock":
                    b.add("glock", I.glock(f, vel, R, dur=1.0), t, 0.9, 0.15)
                    b.add("melody", I.pluck(f, vel * 0.8, R, dur=min(1.0, d * q * 1.6), bright=0.6), t, 0.8, 0.1)
                elif inst == "fife":
                    b.add("melody", I.fife(f, d * q * 0.92, vel, R), t, 0.9, 0.1)
                elif inst == "musicbox":
                    b.add("glock", I.musicbox(f, vel, R, dur=2.0), t, 1.0, 0.1)
                t += d * q
        for h, ch in enumerate(chords):
            notes = CHORDS[ch]
            th = tb + h * 2 * q
            root = m(notes[0]) - (12 if int(notes[0][-1]) >= 3 else 0)
            if bass:
                b.add("bass", I.pluck(F(root), 0.85, R, dur=0.5, bright=0.25), th, 1.0, -0.05)
                b.add("bass", I.pluck(F(root + (7 if h == 0 else 0)), 0.55, R, dur=0.4, bright=0.25), th + q, 0.8, -0.05)
            if comp:
                for k in (0.5, 1.5):
                    for n in notes[1:]:
                        b.add("comp", I.pluck(F(m(n)), 0.35, R, dur=0.22, bright=0.4), th + k * q, 0.5, -0.25)
            if brush:
                b.add("drums", I.brush(0.3, R, dur=0.2), th, 0.7, 0.2)
                b.add("drums", I.brush(0.45, R, dur=0.25, swish=True), th + q, 0.55, 0.2)


def padn(b, names, t, dur, vel=0.4, warm=800):
    b.add("pad", I.pad([F(m(n)) for n in names], dur, vel, R, att=0.5, rel=0.5, warm=warm), t, 0.8)

def build_music():
    b = Band()
    gl = lambda n, t, v=0.45, g=0.7, d=1.0: b.add("glock", I.glock(F(m(n)), v, R, dur=d), t, g, 0.2)
    # 1 hook (0-3.9): dry pizzicato vamp, a glock question
    for k in range(8):
        b.add("bass", I.pluck(F(m("A2") if k % 2 == 0 else m("E2")), 0.6, R, dur=0.4, bright=0.2), 0.25 + k * 0.5, 0.8)
    for k, n in enumerate(["A4", "C5", "E5"]):
        gl(n, 1.9 + k * 0.5)
    gl("G#4", 3.3, 0.5, 1.0, 1.4)
    # 2 lab, the clock and the wrong samples (4.0-12.1): theme A with brushes
    tune(b, 4.0, TA, PA, vel=0.55, nbars=4)
    # 3 feather and flour, clean room (12.1-18.2): theme B
    tune(b, 12.15, TB, PB, q=0.40, vel=0.5, nbars=4)
    # 4 "It worked" and the age of the Earth (18.2-24.5): warm pad and pluck climb
    padn(b, ["C3", "G3", "E4"], 18.2, 3.2, 0.4, 900)
    padn(b, ["F3", "A3", "C4"], 21.3, 3.2, 0.4, 900)
    for k, n in enumerate(["C5", "E5", "G5", "C6"]):
        gl(n, 22.4 + k * 0.35, 0.4, 0.6)
    # 5 "he could not let it go" and the question (24.5-29.2)
    padn(b, ["A2", "E3", "C4"], 24.5, 2.4, 0.35, 700)
    padn(b, ["F3", "Ab3", "B3"], 26.8, 2.4, 0.35, 700)
    b.add("drums", I.timpani(F(m("A2")), 0.5, R, dur=1.4), 24.55, 0.6)
    for k, n in enumerate(["E5", "D5", "C5", "B4"]):
        gl(n, 27.9 + k * 0.35, 0.35, 0.5, 0.9)
    # 6 ocean and ice, testing (29.3-37): theme A, fife
    tune(b, 29.3, TA, PA, q=0.42, inst="fife", vel=0.5, nbars=4)
    # 7 lead rising, the trail to petrol (37-41.2): tense pad, climbing pluck
    padn(b, ["A2", "E3", "C4"], 37.0, 2.2, 0.35, 700)
    padn(b, ["E3", "G#3", "D4"], 39.1, 2.2, 0.35, 700)
    for k, n in enumerate(["A2", "C3", "E3", "A3", "G#3", "B3", "E4"]):
        b.add("bass", I.pluck(F(m(n)), 0.5, R, dur=0.3, bright=0.3), 37.2 + k * 0.3, 0.7, 0.1)
    # 8 industry pushes back (41.2-45.4): low pulse, timpani
    padn(b, ["D3", "A3", "F4"], 41.3, 2.2, 0.35, 700)
    padn(b, ["E3", "G#3", "B3"], 43.5, 2.0, 0.35, 700)
    for k in range(4):
        b.add("drums", I.timpani(F(m("A2")), 0.4, R, dur=1.0), 41.5 + k * 1.0, 0.5)
    # 9 phased out, banned in 1996, blood levels fall (45.4-52.8): theme B lifts
    tune(b, 45.45, TB, PB, q=0.42, inst="fife", vel=0.5, nbars=4)
    gl("C6", 50.95, 0.4, 0.7, 1.2)
    # 10 the twist (52.87-end): gentle resolve in C, a soft final chord
    padn(b, ["C3", "G3", "E4"], 52.9, 2.6, 0.4, 900)
    padn(b, ["F3", "A3", "C4"], 55.3, 2.0, 0.4, 900)
    for k, n in enumerate(["C5", "E5", "G5", "E5", "C6"]):
        gl(n, 53.2 + k * 0.5, 0.35, 0.55)
    for n in ["C3", "G3", "E4", "G4"]:
        b.add("comp", I.pluck(F(m(n)), 0.5, R, dur=0.5, bright=0.5), 57.5, 0.8, -0.1)
    bal = {"melody": -2, "glock": -6, "bass": -1, "comp": -8, "drums": -6, "brass": -2, "pad": -9}
    mix = np.zeros((2, N))
    for k, x in b.tracks.items():
        mix += x * dbg(bal.get(k, -4))
    ir = make_ir(0.9, 11, hf=0.6)
    out = mix + 0.15 * convolve_st(mix, ir)[:, :N]
    out[:, -ns(0.35):] *= np.linspace(1, 0, ns(0.35))
    # fade the bed out right after the last word
    tend = words[-1]["e"] + 0.05
    k0 = ns(tend)
    out[:, k0:] *= 0.0
    out[:, k0 - ns(0.3):k0] *= np.linspace(1, 0, ns(0.3))
    return out


# ============================================================ SFX
def pop(r, f0=520, f1=140, d=0.12):
    t = tt(d)
    y = np.sin(phase(f1 + (f0 - f1) * np.exp(-t / 0.012))) * np.exp(-t / 0.03)
    y += 0.3 * bp(r.standard_normal(len(t)), 800, 5000, 1) * np.exp(-t / 0.004)
    return fades(y, 0, 0.03)


def thud(r, f=70, big=1.0, d=0.35):
    t = tt(d)
    low = np.exp(-t / 0.07) * np.sin(phase(f * (1 + 0.6 * np.exp(-t / 0.012))))
    rub = bp(r.standard_normal(len(t)), 300, 2500, 1) * np.exp(-t / 0.025)
    return fades((low + 0.5 * rub) * big, 0, 0.08)


def gear_thunk(r):
    y = thud(r, 85, 1.0, 0.3)
    c = G.clink(r, 2100, 0.12, 0.6)
    y[: len(c)] += 0.4 * c[: len(y)]
    return y


def bong(r, f=880, d=0.45):
    return fades(modal(d, [(f, 1.0, 0.16), (f * 2.01, 0.3, 0.08), (f * 3.0, 0.1, 0.04)], r), 0, 0.12)


def tap(r):
    return fades(G.clink(r, 1500, 0.07, 0.4), 0, 0.03)


def paper(r, d=0.14):
    n = ns(d)
    t = np.arange(n) / SR
    return fades(bp(r.standard_normal(n), 1500, 7000, 1) * (0.4 + 0.6 * r.random(n) ** 2) * np.sin(np.pi * t / d), 0.01, 0.04)


def wet_slide(r, d=0.14):
    n = ns(d)
    t = np.arange(n) / SR
    return fades(bp(r.standard_normal(n), 400, 2200, 1) * np.sin(np.pi * t / d) ** 2, 0.01, 0.04)


def pencil(r, d=0.12):
    n = ns(d)
    t = np.arange(n) / SR
    return fades(hp(r.standard_normal(n), 3500) * (0.5 + 0.5 * np.sin(t * 160) ** 2) * np.sin(np.pi * t / d), 0.01, 0.03)


def click(r):
    return fades(G.clink(r, 2600, 0.05, 0.3), 0, 0.02)


def tyre_chirp(r, d=0.26):
    t = tt(d)
    sq = np.sin(phase(1750 + 250 * np.sin(2 * np.pi * 14 * t))) * np.exp(-t / 0.07)
    ns_ = bp(r.standard_normal(len(t)), 1200, 5500, 1) * np.exp(-t / 0.05)
    th = np.exp(-t / 0.03) * np.sin(phase(95))
    return fades(0.5 * sq + 0.8 * ns_ + 0.7 * th, 0, 0.08)


def scrape(d, r):
    n = ns(d)
    t = np.arange(n) / SR
    base = bp(r.standard_normal(n), 300, 3200, 1)
    gr = 0.55 + 0.45 * np.sin(2 * np.pi * 17 * t + 6 * ndimage.uniform_filter1d(r.standard_normal(n), ns(0.02)) ) ** 2
    sp = np.zeros(n)
    for tm in r.uniform(0, d, int(35 * d)):
        k = ns(tm)
        L = min(ns(0.02), n - k)
        if L > 0:
            sp[k:k + L] += hp(r.standard_normal(L), 4000) * np.exp(-np.arange(L) / SR / 0.004) * r.uniform(0.3, 1)
    env = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.6 * d) / (0.3 * d))
    return fades((base * gr + 0.5 * sp) * env, 0.02, 0.15)


def engine_pass(r, d=1.0):
    t = tt(d)
    f = 95 * (1 + 0.5 * np.sin(np.pi * t / d))
    y = lp(signal.sawtooth(phase(f)), 700) + 0.3 * lp(r.standard_normal(len(t)), 900)
    return fades(y * np.sin(np.pi * t / d) ** 1.5, 0.1, 0.2)

def hiss(r, d=0.5):
    t = tt(d)
    return fades(hp(r.standard_normal(len(t)), 3000) * np.sin(np.pi * t / d) ** 1.5, 0.05, 0.15)


def tick(r):
    return fades(G.clink(r, 3200, 0.04, 0.3), 0, 0.015)


def drill(r, d=1.5):
    t = tt(d)
    f = 150 + 30 * np.sin(2 * np.pi * 7 * t)
    y = lp(signal.sawtooth(phase(f)), 1800) + 0.4 * bp(r.standard_normal(len(t)), 600, 3500, 1)
    return fades(y * np.minimum(1, t / 0.1), 0.05, 0.25)


def rope_splash(r):
    return fades(G.splash_big(r)[: ns(0.5)], 0, 0.2)


def chime(r, f=1568, d=0.5):
    return fades(modal(d, [(f, 1.0, 0.2), (f * 2.0, 0.25, 0.1)], r), 0, 0.15)


def stamp(r):
    y = thud(r, 90, 1.3, 0.3)
    n = ns(0.04)
    y[:n] += 0.8 * bp(r.standard_normal(n), 800, 4000, 1)
    return y


def car_idle(r, d=2.5):
    t = tt(d)
    f = 48 + 3 * np.sin(2 * np.pi * 0.7 * t)
    y = lp(signal.sawtooth(phase(f)), 400) * (0.8 + 0.2 * np.sin(2 * np.pi * 24 * t)) + 0.2 * lp(r.standard_normal(len(t)), 500)
    return y


def build_sfx():
    ev = []
    E = lambda name, t, x, lu, p=0.0: ev.append((name, t, x, lu, p))
    E("clock tick", 3.96, tick(R), -15, 0.2)
    E("clock tick", 4.40, tick(R), -15, 0.2)
    E("needle ping", 1.965, chime(R, 2093, 0.25), -13, 0.1) if False else None
    E("vial clink", 8.045, tap(R), -13, 0.1)
    E("dust sparkle", 9.655, click(R), -15, -0.1)
    E("scale tick", 12.10, tick(R), -14, 0.0)
    E("scale tip", 13.935, thud(R, 100, 0.6, 0.2), -12, 0.0)
    E("clean room door hiss", 13.96, hiss(R, 0.55), -14, 0.0)
    E("beaker clink", 16.06, tap(R), -13, 0.1)
    E("banner unfurl", 18.97, G.whoosh(0.2, R, peak=0.12, f_lo=400, f_hi=2600, tail=0.04), -13, 0.0)
    E("slab landing", 22.84, thud(R, 70, 1.0, 0.35), -10, 0.0)
    E("question blip", 25.99, pop(R, 700, 300, 0.1), -14, 0.0)
    E("rope splash", 30.28, rope_splash(R), -12, 0.0)
    E("drill whirr", 32.78, drill(R, 1.4), -13, 0.0)
    E("pump clunk", 38.64, thud(R, 110, 0.7, 0.2), -12, -0.1)
    E("desk slap", 41.16, thud(R, 90, 1.2, 0.25), -9, 0.0)
    E("envelope snatch", 43.12, paper(R, 0.12), -13, 0.0)
    E("sign flip", 45.34, gear_thunk(R), -11, 0.0)
    E("paper stamp", 48.58, stamp(R), -9, 0.0)
    E("soft chime", 50.95, chime(R, 1568, 0.5), -14, 0.0)
    ev[:] = [e for e in ev if e]
    beds = []
    B = lambda name, t0, t1, x, lu: beds.append((name, t0, t1, x, lu))
    a, b = 4.0, 18.2                                              # lab and clean room: room tone
    tn = np.arange(ns(b - a)) / SR
    hum = np.sin(2 * np.pi * 120 * tn) + 0.5 * np.sin(2 * np.pi * 240 * tn) + 0.4 * lp(R.standard_normal(len(tn)), 400)
    B("lab room tone", a, b, hum, -33)
    a, b = 27.88, 29.2                                            # street, traffic
    B("street traffic", a, b, car_idle(R, b - a), -27)
    a, b = 29.25, 32.9                                            # ship and ocean: waves
    B("ocean waves", a, b, G.water_bed(b - a, R, close=0.6, slosh_rate=0.5), -27)
    a, b = 38.68, 41.2                                            # petrol pump: car engine and traffic
    B("car engine", a, b, car_idle(R, b - a), -26)
    a, b = 50.0, K3[0] - 0.05                                     # fade into the resolve
    B("clean air", a, b, lp(G.breeze(b - a, R, level=0.5, gust=0.1, bright=700), 2000), -29)
    return ev, beds


# ============================================================ mix
def speech_spans(ws, merge=0.3):
    sp = []
    for w in ws:
        if sp and w["s"] - sp[-1][1] < merge:
            sp[-1][1] = w["e"]
        else:
            sp.append([w["s"], w["e"]])
    return sp


def duck_curve(spans, depth, pre=0.08, post=0.12, smooth=0.12):
    g = np.zeros(N)
    for s, e in spans:
        g[max(0, ns(s - pre)):min(N, ns(e + post))] = 1.0
    return dbg(depth * ndimage.uniform_filter1d(g, ns(smooth)))


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08):
    up = signal.resample_poly(x, 4, 1, axis=1)
    pk = np.max(np.abs(up), axis=0).reshape(-1, 4).max(axis=1)[: x.shape[1]]
    need = np.minimum(1.0, dbg(ceil_db) / np.maximum(pk, 1e-9))
    L = ns(look)
    need = ndimage.minimum_filter1d(need, 2 * L + 1)
    a = np.exp(-1.0 / (rel * SR))
    g = np.empty_like(need)
    cur = 1.0
    for i in range(len(need)):
        cur = need[i] if need[i] < cur else need[i] + (cur - need[i]) * a
        g[i] = cur
    g = ndimage.uniform_filter1d(g, L)
    return x * np.minimum(g, need)


def measure_file(path):
    """Loudness and true peak of the file as written (stereo), ffmpeg ebur128=peak=true."""
    txt = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True).stderr.decode(errors="ignore")
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", txt)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", txt)[-1])


def eff_end(x, t):
    a = np.abs(x if x.ndim == 1 else x.max(axis=0))
    idx = np.nonzero(a > 0.03 * a.max())[0]
    return t + (idx[-1] / SR if len(idx) else 0.0)


def main():
    v, vsr = read_wav(VOICE)
    assert vsr == SR, vsr
    v = st(v)[:, :N]
    vdur = v.shape[1] / SR
    if v.shape[1] < N:
        v = np.pad(v, ((0, 0), (0, N - v.shape[1])))
    spans = speech_spans(words)
    sp_mask = np.zeros(N, bool)
    for s, e in spans:
        sp_mask[ns(s):ns(e)] = True
    vI = integrated(v[:, sp_mask])
    print(f"voice {vdur:.2f} s, {vI:.1f} LUFS over speech; key lines {[(round(a, 2), round(b, 2)) for a, b in KEYS]}")

    print("music...")
    mus = build_music()
    mus *= duck_curve(spans, DUCK_DB)
    # extra music dips under words flagged by tools/word_clearance.py (fife tail on "it.", warn words)
    dip = np.zeros(N)
    for t0, t1, d in [(0, 0, 0)]:
        dip[ns(t0):ns(t1)] = d
    mus *= dbg(ndimage.uniform_filter1d(dip, ns(0.05)))
    dm = integrated(mus[:, sp_mask]) - integrated(v[:, sp_mask])
    mus *= dbg(MUSIC_LU - dm)
    print(f"music {MUSIC_LU - dm:+.1f} dB trim, {MUSIC_LU:+.1f} LU vs voice over speech")

    print("sfx...")
    ev, beds = build_sfx()
    sfx = np.zeros((2, N))
    bed = np.zeros((2, N))
    rows = []
    for name, t, x, lu, p in ev:
        x = np.asarray(x, float)
        xs = pan(x, p) if x.ndim == 1 else x
        e = eff_end(xs, t)
        for k0, k1 in KEYS:
            assert e <= k0 or t >= k1, f"SFX '{name}' {t:.2f}-{e:.2f} overlaps key line {k0:.2f}-{k1:.2f}"
        lvl = momentary_max(np.pad(xs, ((0, 0), (0, max(0, ns(0.4) - xs.shape[1])))))
        place(sfx, xs, t, dbg(vI + lu + SFX_DB - lvl))
        rows.append((t, name, lu + SFX_DB, e - t))
    sfx *= duck_curve([[w["s"], w["e"]] for w in words], SFX_DUCK_DB, pre=0.0, post=0.0, smooth=0.02)
    for name, t0, t1, x, lu in beds:
        for k0, k1 in KEYS:
            assert t1 <= k0 or t0 >= k1, f"bed '{name}' {t0:.2f}-{t1:.2f} overlaps key line"
        xs = st(np.asarray(x, float))
        fi = min(ns(0.35), xs.shape[1] // 4)
        xs[:, :fi] *= np.linspace(0, 1, fi)
        xs[:, -fi:] *= np.linspace(1, 0, fi)
        place(bed, xs, t0, dbg(vI + lu - integrated(xs)))
        rows.append((t0, f"[bed] {name} to {t1:.2f}", lu, t1 - t0))
    sfx_all = sfx + bed

    # continuous low room tone under the whole mix (no digital silence anywhere, runs to the last frame)
    rt = st(lp(R.standard_normal(N), 900) + 0.5 * lp(R.standard_normal(N), 250))
    rt = rt * dbg(vI - 36 - integrated(rt))
    sfx_all = sfx_all + rt
    mix = v + mus + sfx_all
    G0 = TARGET_LUFS - integrated(mix)
    path = os.path.join(HERE, "mix.wav")
    for it in range(3):
        out = limiter(mix * dbg(G0))
        write_wav(path, out)
        I_, tp = measure_file(path)
        print(f"pass {it}: gain {G0:+.2f} dB -> file {I_:.2f} LUFS, {tp:.2f} dBTP")
        if abs(I_ - TARGET_LUFS) < 0.15:
            break
        G0 += TARGET_LUFS - I_
    for k, x in [("voice", v), ("music", mus), ("sfx", sfx_all)]:
        write_wav(os.path.join(HERE, f"stem_{k}.wav"), x * dbg(G0))
    nfile = out.shape[1]
    with open(os.path.join(HERE, "cues.md"), "w", encoding="utf-8") as fh:
        fh.write("# The Lead in Everything: sound cues\n\n")
        fh.write(f"Master (ffmpeg ebur128=peak=true on mix.wav as written, stereo): {I_:.2f} LUFS integrated, true peak {tp:.2f} dBTP, "
                 f"{nfile / SR:.3f} s ({nfile} samples = {nfile * FPS / SR:.2f} frames), 48 kHz stereo 24-bit.\n")
        fh.write(f"Voice {vI:.1f} LUFS over speech before master gain (unchanged, {vdur:.2f} s from 0.0); music {MUSIC_LU:+.1f} LU vs voice over speech "
                 f"(extra {DUCK_DB:.0f} dB under words); SFX events naive level {SFX_DB:+.0f} dB plus the offset shown, ducked {SFX_DUCK_DB:.0f} dB under any word.\n\n")
        fh.write("Key lines (no SFX or bed): " + "; ".join(f"{a:.2f}-{b:.2f} s" for a, b in KEYS) + "\n\n")
        fh.write("| t (s) | event | LU vs voice | audible length (s) |\n|---|---|---|---|\n")
        for t, name, lu, d in sorted(rows):
            fh.write(f"| {t:.2f} | {name} | {lu:+.1f} | {d:.2f} |\n")
    print("done", nfile / SR)


if __name__ == "__main__":
    main()

