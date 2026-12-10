"""Sound for "The Army That Lost to Emus" (Track A, cartoon3d preset): original comic march + local SFX + the final voice.
Same approach as productions/tracka-lead/audio/emus_audio.py. Picture cuts come from ../shots.json (EmuWar, 1970 f at 30 fps).
No ElevenLabs, no samples: every sound is synthesised with the project's audio/ dsp, instruments and sfx_gen. No gunfire.
Rules: no SFX or bed under the key lines (K1 hook, K3 the final twist); SFX ducked 6 dB under any word; music 17.5 LU under
the voice over speech, a further -4 dB under words; master -14 LUFS, true peak <= -2 dBTP; a continuous room tone; mix length =
composition length; the bed fades out right after the last word.
Usage: .venv\\Scripts\\python.exe -I productions/tracka-emus/audio/emus_audio.py"""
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
TOTAL = 1970
DUR = TOTAL / FPS
N = TOTAL * SR // FPS
SHOTS = json.load(open(os.path.join(HERE, "..", "shots.json")))
CUTS = [s["a"] for s in SHOTS["shots"]] + [TOTAL]

VOICE = os.path.join(HERE, "..", "voice", "voice.wav")
WORDS = os.path.join(HERE, "..", "voice", "words.json")
words = json.load(open(WORDS, encoding="utf-8"))


def widx(w, after):
    return next(k for k, x in enumerate(words) if x["s"] >= after and x["w"].lower() == w)


K1 = (0.0, words[widx("lost.", 0)]["e"] + 0.03)          # hook: "...twenty thousand emus, and lost."
K3 = (words[widx("the", 61.0)]["s"] - 0.03, DUR)        # twist: "The army needed ten bullets ..." to the end
KEYS = [K1, K3]

SFX_DB = -6.0
MUSIC_LU = -17.5
DUCK_DB = -4.0
SFX_DUCK_DB = -6.0
TARGET_LUFS = -14.0
CEIL_DBTP = -2.5
R = rng(5311)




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
                b.add("drums", I.snare(0.3, R, dur=0.2), th + q, 0.5, 0.15)
                b.add("drums", I.snare(0.2, R, dur=0.15), th + 1.75 * q, 0.4, 0.15)


def padn(b, names, t, dur, vel=0.4, warm=800):
    b.add("pad", I.pad([F(m(n)) for n in names], dur, vel, R, att=0.5, rel=0.5, warm=warm), t, 0.8)



def build_music():
    b = Band()
    gl = lambda n, t, v=0.45, g=0.7, d=1.0: b.add("glock", I.glock(F(m(n)), v, R, dur=d), t, g, 0.2)
    tune(b, 0.2, TA, PA, q=0.46, inst="fife", vel=0.5, nbars=2)                 # hook march
    gl("E5", 4.0, 0.4, 0.6, 1.0)
    tune(b, 5.0, TB, PB, q=0.46, inst="fife", vel=0.5, nbars=4)                 # farm, wheat
    tune(b, 12.5, TA, PA, q=0.46, vel=0.55, nbars=4)                            # emus arrive, army called
    padn(b, ["A2", "E3", "C4"], 20.0, 3.0, 0.35, 700)                           # the emus won't line up
    b.add("drums", I.timpani(F(m("A2")), 0.5, R, dur=1.4), 21.7, 0.6)
    padn(b, ["F3", "Ab3", "B3"], 23.0, 3.2, 0.35, 700)
    for k in range(6):
        b.add("drums", I.snare(0.2 + 0.05 * k, R, dur=0.15), 24.0 + k * 0.4, 0.5, 0.1)
    b.add("drums", I.timpani(F(m("E2")), 0.6, R, dur=1.2), 27.6, 0.7)           # jam
    padn(b, ["D3", "A3", "F4"], 26.4, 3.0, 0.35, 700)
    tune(b, 29.5, TB, PB, q=0.42, inst="fife", vel=0.5, nbars=4)                # gun on truck, rounds gone
    padn(b, ["A2", "E3", "C4"], 36.3, 2.2, 0.35, 700)
    tune(b, 38.4, TA, PA, q=0.42, vel=0.5, nbars=4)                             # second attempt
    padn(b, ["D3", "A3", "F4"], 45.2, 2.2, 0.35, 700)                           # 986 kills, ten bullets per bird
    padn(b, ["E3", "G#3", "B3"], 47.4, 2.2, 0.35, 700)
    for k in range(4):
        b.add("drums", I.timpani(F(m("A2")), 0.4, R, dur=1.0), 45.5 + k * 0.9, 0.5)
    padn(b, ["A2", "E3", "C4"], 49.6, 2.0, 0.35, 700)
    tune(b, 51.6, TB, PB, q=0.42, inst="fife", vel=0.5, nbars=4)                # bounties
    padn(b, ["C3", "G3", "E4"], 58.4, 2.6, 0.4, 900)                            # the twist
    padn(b, ["F3", "A3", "C4"], 60.8, 2.0, 0.4, 900)
    for k, n in enumerate(["C5", "E5", "G5", "E5", "C6"]):
        gl(n, 61.3 + k * 0.7, 0.35, 0.55)
    for n in ["C3", "G3", "E4", "G4"]:
        b.add("comp", I.pluck(F(m(n)), 0.5, R, dur=0.5, bright=0.5), 64.2, 0.8, -0.1)
    bal = {"melody": -2, "glock": -6, "bass": -1, "comp": -8, "drums": -6, "brass": -2, "pad": -9}
    mix = np.zeros((2, N))
    for k, x in b.tracks.items():
        mix += x * dbg(bal.get(k, -4))
    ir = make_ir(0.9, 11, hf=0.6)
    out = mix + 0.15 * convolve_st(mix, ir)[:, :N]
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




def boom_call(r, f=105, d=0.5):
    t = tt(d)
    y = np.sin(phase(f * (1 + 0.15 * np.exp(-t / 0.1)))) * np.exp(-t / 0.18) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t))
    y += 0.3 * lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.12)
    return fades(y, 0.01, 0.12)


def feet(r, d=1.2, rate=9.0):
    out = np.zeros(ns(d))
    for tm in np.arange(0.0, d, 1.0 / rate):
        x = thud(r, r.uniform(60, 85), r.uniform(0.4, 0.8), 0.15)
        k = ns(tm + r.uniform(-0.02, 0.02))
        if k >= 0 and k + len(x) <= len(out):
            out[k:k + len(x)] += x
    return fades(out, 0.05, 0.2)


def typing(r, d=1.0, rate=11.0):
    out = np.zeros(ns(d + 0.1))
    for tm in np.cumsum(r.uniform(0.6, 1.4, int(d * rate)) / rate):
        if tm < d:
            x = G.clink(r, r.uniform(2400, 3600), 0.04, 0.3)
            k = ns(tm)
            out[k:k + len(x)] += x[: len(out) - k]
    return out


def coins(r):
    out = np.zeros(ns(0.5))
    for tm, f in [(0, 2600), (0.08, 3100), (0.17, 2800), (0.27, 3400)]:
        x = fades(modal(0.2, [(f, 1.0, 0.08), (f * 1.5, 0.4, 0.05)], r), 0, 0.05)
        k = ns(tm)
        out[k:k + len(x)] += x
    return out


def jam_seq(r):
    out = np.zeros(ns(0.9))
    for tm in (0.0, 0.14, 0.28):
        x = click(r)
        out[ns(tm):ns(tm) + len(x)] += x
    x = gear_thunk(r)
    out[ns(0.55):ns(0.55) + len(x)] += 1.2 * x[: len(out) - ns(0.55)]
    return out


def build_sfx():
    ev = []
    E = lambda name, t, x, lu, p=0.0: ev.append((name, t, x, lu, p))
    E("emu feet, running", 10.85, feet(R, 1.2, 9), -14, 0.0)
    E("emu feet, flattening wheat", 12.20, feet(R, 0.9, 8), -15, 0.1)
    E("fence creak and fall", 13.00, G.creak(0.7, R), -14, -0.2)
    E("petition paper wave", 11.10, paper(R, 0.2), -15, 0.0)
    E("desk paper slap", 12.55, paper(R, 0.12), -14, 0.1)
    E("truck engine arrives", 16.80, engine_pass(R, 1.4), -16, 0.0)
    E("ARMY stamp thud", 16.08, stamp(R), -9, 0.0)
    E("rifle drum click", 17.20, click(R), -14, -0.1)
    E("rifle drum click", 17.45, click(R), -14, 0.1)
    E("crate thud", 20.20, thud(R, 80, 0.8, 0.25), -13, 0.0)
    E("emu feet scatter", 23.20, feet(R, 1.0, 11), -14, 0.0)
    E("emu boom call", 21.65, boom_call(R, 105), -14, 0.2)
    E("emu boom call", 24.50, boom_call(R, 92, 0.6), -14, -0.2)
    E("gun mechanism click", 26.55, click(R), -13, 0.0)
    E("gun jam: clicks and clunk", 27.35, jam_seq(R), -10, 0.0)
    E("truck bounce thud", 29.50, thud(R, 70, 0.7, 0.2), -14, 0.0)
    E("calendar page flip", 31.90, paper(R, 0.14), -13, 0.0)
    E("tally typewriter", 32.80, typing(R, 0.7), -14, 0.0)
    E("rounds tally ticks", 33.40, typing(R, 0.5, 8), -15, 0.1)
    E("truck drives away", 36.70, engine_pass(R, 1.8), -17, 0.0)
    E("emu call", 34.90, boom_call(R, 120, 0.4), -16, 0.2)
    E("desk papers shuffle", 37.90, paper(R, 0.2), -14, 0.0)
    E("calendar flip", 39.60, paper(R, 0.14), -14, 0.0)
    E("purple flood blip", 38.66, pop(R, 600, 220, 0.12), -14, 0.0)
    E("truck engine out", 40.50, engine_pass(R, 1.6), -16, 0.0)
    E("time-lapse whoosh", 42.50, G.whoosh(0.5, R, peak=0.12, f_lo=400, f_hi=2600, tail=0.1), -14, 0.0)
    E("time-lapse whoosh", 43.20, G.whoosh(0.5, R, peak=0.12, f_lo=400, f_hi=2600, tail=0.1), -15, 0.0)
    E("report typewriter", 45.30, typing(R, 1.2, 10), -14, 0.0)
    E("report macro tick", 46.60, tick(R), -14, 0.0)
    E("bullet clinks", 48.85, typing(R, 0.9, 11), -15, 0.0)
    E("question blip", 50.60, pop(R, 700, 300, 0.1), -14, 0.0)
    E("telegram ticks", 51.60, typing(R, 1.2, 14), -14, 0.0)
    E("telegram ticks", 52.90, typing(R, 0.5, 14), -15, 0.0)
    E("poster paste", 53.80, paper(R, 0.2), -14, 0.0)
    E("PAID stamp thud", 54.80, stamp(R), -9, 0.0)
    E("coins pop", 55.00, coins(R), -15, 0.1)
    E("time-lapse whoosh", 55.90, G.whoosh(0.4, R, peak=0.12, f_lo=400, f_hi=2600, tail=0.1), -15, 0.0)
    E("form shuffle", 56.40, paper(R, 0.15), -15, 0.0)
    E("bullet clink", 58.30, tap(R), -14, 0.1)
    E("tablet tick", 60.30, tick(R), -15, 0.1)
    ev[:] = [e for e in ev if e]
    beds = []
    B = lambda name, t0, t1, x, lu: beds.append((name, t0, t1, x, lu))
    a, b = 5.0, 13.6                                              # wheat farm: dry wind and insects
    B("dry wind", a, b, lp(G.breeze(b - a, R, level=0.8, gust=0.15, bright=900), 2500), -27)
    B("insects", a, b, G.crickets(b - a, R, 3), -31)
    a, b = 18.4, 23.2                                             # bush plain: wind
    B("plain wind", a, b, lp(G.breeze(b - a, R, level=0.6, gust=0.1, bright=800), 2500), -29)
    a, b = 29.55, 32.7                                            # truck chase engine
    B("truck engine bed", a, b, car_idle(R, b - a), -26)
    a, b = 42.5, 45.4                                             # camp: light wind, insects
    B("camp wind", a, b, lp(G.breeze(b - a, R, level=0.5, gust=0.1, bright=700), 2200), -29)
    B("camp insects", a, b, G.crickets(b - a, R, 2), -32)
    a, b = 56.0, K3[0] - 0.05                                     # bounty queue murmur
    B("queue air", a, b, lp(G.breeze(b - a, R, level=0.5, gust=0.1, bright=700), 2000), -29)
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
        fh.write("# The Army That Lost to Emus: sound cues\n\n")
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

