"""Sound for "The Bounty That Bred Rats" (Track A prototype, cartoon3d preset): original score + local SFX + the final voice.
Picture times mirror src/videos/ratbounty/story.ts (COIN8, BOARD10, STAMP14, SPY15, SNIP20, STAMP25, FLOOD26, STEAM26, FLOOD6) and shots.json.
No ElevenLabs, no samples: every sound is synthesised with the project's audio/ dsp, instruments and sfx_gen.
Rules: no SFX or bed under the three key lines (K1 hook, K2 "a dead rat pays once...", K3 final line; derived from words.json below);
SFX are short, ducked 6 dB under any word, placed in word gaps or on cut/beat frames; music 17.5 LU under the voice over speech,
a further -4 dB under words; master -14 LUFS integrated, true peak <= -2 dBTP (ceiling -2.5 inside, measured with ffmpeg ebur128).
Usage: .venv\\Scripts\\python.exe -I productions/tracka-proto1/audio/ratbounty_audio.py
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
TOTAL = 1775
DUR = TOTAL / FPS
N = TOTAL * SR // FPS
assert N == ns(DUR) or abs(N - ns(DUR)) <= 1
SHOTS = json.load(open(os.path.join(HERE, "..", "shots.json")))
CUTS = [s["a"] for s in SHOTS["shots"]] + [TOTAL]

VOICE = os.path.join(HERE, "..", "voice", "voice.wav")
WORDS = os.path.join(HERE, "..", "voice", "words.json")
words = json.load(open(WORDS, encoding="utf-8"))


def wspan(first, last, after):
    """(start of the first `first` at or after `after` s, end of the next `last`) from words.json"""
    clean = lambda w: w["w"].lower().strip(".,")
    i = next(k for k, w in enumerate(words) if w["s"] >= after and clean(w) == first)
    j = next(k for k in range(i, len(words)) if clean(words[k]) == last)
    return words[i]["s"], words[j]["e"]


# key lines re-derived from words.json (SFX and beds keep out of these)
K1 = (0.0, [w for w in words if w["w"].startswith("in.")][0]["e"] + 0.03)         # hook: "...you brought in."
K2 = (wspan("a", "sell", 33.5)[0] - 0.03, wspan("a", "sell", 33.5)[1] + 0.06)     # "A dead rat pays once ... a tail to sell."
K3 = (wspan("they", "more", 55.0)[0] - 0.01, DUR)                                 # "They wanted fewer rats ... make more."
KEYS = [K1, K2, K3]

SFX_DB = -6.0           # SFX naive level vs the voice (each event adds its own offset)
MUSIC_LU = -17.5        # music vs voice over speech, after ducking (profile: 15-20 dB under)
DUCK_DB = -4.0
SFX_DUCK_DB = -6.0
TARGET_LUFS = -14.0
CEIL_DBTP = -2.5
R = rng(1902)


# ============================================================ music
F = I.m2f
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def m(name):
    n, acc, octv = name[0], name[1:-1], int(name[-1])
    return 12 * (octv + 1) + NOTE[n] + {"": 0, "#": 1, "b": -1}[acc]


CHORDS = {"Dm": ["D3", "A3", "D4", "F4"], "Gm": ["G3", "D4", "G4", "Bb4"], "A7": ["A3", "E4", "G4", "C#5"],
          "F": ["F3", "A3", "C4", "F4"], "C7": ["C3", "E4", "G4", "Bb4"], "Bb": ["Bb3", "D4", "F4", "Bb4"], "Edim": ["E3", "G4", "Bb4", "D5"]}
# original quick polka-like tune in D minor (A) and F major (B): beats, note; 4 bars of 4 beats
TA = [[(0.5, "D5"), (0.5, "F5"), (1, "A5"), (0.5, "G5"), (0.5, "F5"), (1, "E5")],
      [(0.5, "D5"), (0.5, "E5"), (1, "F5"), (0.5, "E5"), (0.5, "D5"), (1, "C#5")],
      [(0.5, "F5"), (0.5, "G5"), (1, "A5"), (0.5, "Bb5"), (0.5, "A5"), (1, "G5")],
      [(0.5, "F5"), (0.5, "E5"), (1, "C#5"), (2, "D5")]]
TB = [[(0.5, "A5"), (0.5, "C6"), (1, "A5"), (0.5, "G5"), (0.5, "F5"), (1, "A5")],
      [(0.5, "G5"), (0.5, "E5"), (1, "C5"), (0.5, "E5"), (0.5, "G5"), (1, "Bb5")],
      [(0.5, "D6"), (0.5, "C6"), (1, "Bb5"), (0.5, "A5"), (0.5, "G5"), (1, "F5")],
      [(0.5, "F5"), (0.5, "E5"), (1, "C#5"), (2, "D5")]]
PA = [["Dm", "Dm"], ["A7", "A7"], ["Dm", "Gm"], ["A7", "Dm"]]
PB = [["F", "F"], ["C7", "C7"], ["Bb", "Gm"], ["A7", "Dm"]]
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
                elif inst == "brass":
                    b.add("brass", I.brass(f, d * q * 0.9, vel, R, kind="stab"), t, 0.9, 0.05)
                    b.add("glock", I.glock(f * 2, vel * 0.5, R, dur=0.8), t, 0.5, 0.2)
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


def build_music():
    b = Band()
    # 1 hook (0-5.17): sneaky pizzicato vamp on D and A, a glock question on the last beat before the office
    for k in range(9):
        t = 0.25 + k * 0.5
        b.add("bass", I.pluck(F(m("D2") if k % 2 == 0 else m("A2")), 0.6, R, dur=0.4, bright=0.2), t, 0.8)
    for k, n in enumerate(["F4", "A4", "D5"]):
        b.add("glock", I.glock(F(m(n)), 0.45, R, dur=1.0), 2.45 + k * 0.5, 0.7, 0.2)
    b.add("glock", I.glock(F(m("C#5")), 0.5, R, dur=1.4), 4.55, 0.7, 0.2)
    # 2 problem + sewers (5.17-12.5): theme A on glock and pluck; 3 officials / plague
    tune(b, CUTS[2] / FPS, TA, PA, vel=0.55)
    # 3 catchers hired, crews kill 20,000 (12.5-19.9): theme B, fife
    tune(b, 12.54, TB, PB, inst="fife", vel=0.5)
    b.add("brass", I.brass(F(m("D2")), 0.3, 0.5, R, kind="tuba"), 12.54, 0.6)
    # 4 the numbers look like a victory, then the rats keep coming (19.9-27.3): faster, tuba oompah, theme A then B
    tune(b, 19.9, TA, PA, q=0.40, inst="glock", vel=0.55)
    for k, n in enumerate(["D2", "A2", "D2", "A2", "D2", "G2", "A2", "D2"]):
        b.add("brass", I.brass(F(m(n)), 0.28, 0.45, R, kind="tuba"), 19.9 + k * 0.8, 0.55, -0.1)
    tune(b, 26.3, TB[:1], PB[:1], q=0.40, inst="fife", vel=0.5, bass=True, brush=False)
    # 5 "something strange" (27.3-33.9): tiptoe pizzicato climbing, question marks on the glock, soft pad
    b.add("pad", I.pad([F(m(n)) for n in ["D3", "A3", "F4"]], 2.5, 0.4, R, att=0.5, rel=0.5, warm=800), 27.4, 0.8)
    b.add("pad", I.pad([F(m(n)) for n in ["E3", "G3", "Bb3", "D4"]], 4.6, 0.4, R, att=0.5, rel=0.5, warm=800), 29.9, 0.8)  # 4.6 s (was 2.6): critic F5, the bed dropped to digital silence 33.88-34.10
    for k, n in enumerate(["D3", "F3", "A3", "D4", "C#4", "E4", "A4", "F4", "E4"]):
        b.add("bass", I.pluck(F(m(n)), 0.5, R, dur=0.3, bright=0.3), 27.7 + k * 0.28, 0.7, 0.1)
    for k, n in enumerate(["A4", "G4", "F4", "E4"]):
        b.add("glock", I.glock(F(m(n)), 0.4, R, dur=0.9), 30.2 + k * 0.5, 0.6, 0.25)
    # 6 key line (33.9-39.7): dry, thin: music-box theme at half speed over a low pad, no drums
    b.add("pad", I.pad([F(m(n)) for n in ["D3", "A3", "F4"]], 2.9, 0.35, R, att=0.6, rel=0.5, warm=700), K2[0], 0.8)
    b.add("pad", I.pad([F(m(n)) for n in ["Bb2", "F3", "D4"]], 2.9, 0.35, R, att=0.6, rel=0.5, warm=700), K2[0] + 3.0, 0.8)
    tune(b, 34.2, TA[:2], PA[:2], q=0.62, inst="musicbox", vel=0.45, bass=False, comp=False, brush=False)
    for k, n in enumerate(["F4", "A4", "D5", "F5"]):
        b.add("glock", I.glock(F(m(n)), 0.35, R, dur=1.0), 38.3 + k * 0.3, 0.6, 0.2)
    # 7 the farm (39.7-49.2): theme B bright, light brushes, then theme A
    tune(b, 39.72, TB, PB, inst="glock", vel=0.55)
    tune(b, 39.72 + 16 * Q, TA, PA, inst="fife", vel=0.5, nbars=2)
    # 8 tails pile up (49.2-52.1): theme A ascending, tuba walk, crescendo
    tune(b, 49.2, TA[2:], PA[2:], q=0.42, inst="glock", vel=0.55)
    for k, n in enumerate(["D2", "F2", "A2", "D3", "C3", "A2"]):
        b.add("brass", I.brass(F(m(n)), 0.3, 0.45 + 0.03 * k, R, kind="tuba"), 49.2 + k * 0.45, 0.5, -0.1)
    # 9 cancelled (52.1-55.9): low pad Dm -> Bb, slow descending pluck, soft timpani on the stamp
    b.add("pad", I.pad([F(m(n)) for n in CHORDS["Dm"]], 1.8, 0.4, R, att=0.4, rel=0.5, warm=800), 52.1, 0.8)
    b.add("pad", I.pad([F(m(n)) for n in CHORDS["Bb"]], 2.0, 0.4, R, att=0.4, rel=0.5, warm=800), 53.9, 0.8)
    b.add("drums", I.timpani(F(m("D2")), 0.5, R, dur=1.4), 53.2, 0.7)
    for k, n in enumerate(["A4", "G4", "F4", "E4", "D4"]):
        b.add("glock", I.glock(F(m(n)), 0.35, R, dur=0.9), 52.9 + k * 0.45, 0.5, 0.2)
    # 10 final line (55.96-59.17): light, quick plucked vamp, a dry button on the last word
    tune(b, 55.95, TA[:1], PA[:1], q=0.40, inst="glock", vel=0.4, brush=False, comp=False)
    for k, (n, t) in enumerate([("D5", 57.6), ("F5", 57.85), ("A5", 58.1)]):
        b.add("glock", I.glock(F(m(n)), 0.4, R, dur=0.9), t, 0.6, 0.2)
    for n in CHORDS["Dm"]:
        b.add("comp", I.pluck(F(m(n)), 0.5, R, dur=0.5, bright=0.5), 58.7, 0.8, -0.1)
    b.add("bass", I.pluck(F(m("D2")), 0.8, R, dur=0.5, bright=0.2), 58.7, 1.0)
    bal = {"melody": -2, "glock": -6, "bass": -1, "comp": -8, "drums": -6, "brass": -2, "pad": -9}
    mix = np.zeros((2, N))
    for k, x in b.tracks.items():
        mix += x * dbg(bal.get(k, -4))
    ir = make_ir(0.9, 11, hf=0.6)
    out = mix + 0.15 * convolve_st(mix, ir)[:, :N]
    out[:, -ns(0.35):] *= np.linspace(1, 0, ns(0.35))
    return out


# ============================================================ SFX
def pop(r, f0=520, f1=140, d=0.12):
    t = tt(d)
    y = np.sin(phase(f1 + (f0 - f1) * np.exp(-t / 0.012))) * np.exp(-t / 0.03)
    y += 0.3 * bp(r.standard_normal(len(t)), 800, 5000, 1) * np.exp(-t / 0.004)
    return fades(y, 0, 0.03)


def slap(r, d=0.14):
    t = tt(d)
    return fades(bp(r.standard_normal(len(t)), 600, 4500, 1) * np.exp(-t / 0.02) + 0.5 * np.sin(phase(150 * (1 + 0.3 * np.exp(-t / 0.01)))) * np.exp(-t / 0.03), 0, 0.03)


def stamp(r, big=1.0):
    d = 0.3
    t = tt(d)
    low = np.exp(-t / 0.045) * np.sin(phase(80 * (1 + 0.6 * np.exp(-t / 0.01))))
    paper = bp(r.standard_normal(len(t)), 500, 3500, 1) * np.exp(-t / 0.012)
    return fades((low * 1.0 + 0.6 * paper) * big, 0, 0.07)


def snip(r):
    d = 0.2
    out = np.zeros(ns(d))
    for k, (t0, f0) in enumerate([(0.0, 5200), (0.045, 4300)]):
        c = G.clink(r, f0, 0.1, 1.0) + 0.4 * bp(r.standard_normal(ns(0.1)), 2500, 9000, 1) * np.exp(-tt(0.1) / 0.012)
        out[ns(t0):ns(t0) + len(c)] += c[: len(out) - ns(t0)]
    return fades(out, 0, 0.05)


def steam(r, d=0.4):
    n = ns(d)
    t = np.arange(n) / SR
    y = hp(r.standard_normal(n), 1800) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.8 * np.exp(-t / 0.2)
    return fades(bp(y, 1800, 9000, 1), 0.01, 0.1)


def skitter(d, r, density=90.0, hi=6500):
    n = ns(d)
    y = np.zeros(n)
    for tm in np.sort(r.uniform(0, d, int(density * d) + 1)):
        k = ns(tm)
        L = min(ns(0.012), n - k)
        if L > 0:
            y[k:k + L] += bp(r.standard_normal(L), 2500, hi, 1) * np.exp(-np.arange(L) / SR / 0.003) * r.uniform(0.3, 1)
    return y * np.exp(-np.arange(n) / SR / (d * 0.6))


def drip(r):
    d = 0.5
    y = modal(d, [(1320, 1.0, 0.03), (2650, 0.35, 0.015)], r)
    out = y.copy()
    k = ns(0.17)
    out[k:] += 0.35 * y[: len(y) - k]
    return fades(out, 0, 0.1)


def grain(r, d=0.18):
    n = ns(d)
    t = np.arange(n) / SR
    return fades(bp(r.standard_normal(n), 2500, 8000, 1) * (0.6 + 0.4 * np.sin(t * 300) ** 2), 0.01, 0.06)


def rustle(r, d=0.17):
    n = ns(d)
    t = np.arange(n) / SR
    return fades(bp(r.standard_normal(n), 900, 5500, 1) * (0.5 + 0.5 * r.random(n) ** 3) * np.sin(np.pi * t / d), 0.01, 0.05)


def tick_roll(r, n_ticks=7, span=0.4):
    out = np.zeros(ns(span + 0.06))
    for k in range(n_ticks):
        c = G.clink(r, 3200 + 150 * k, 0.04, 0.3)
        out[ns(k * span / n_ticks):ns(k * span / n_ticks) + len(c)] += c[: len(out) - ns(k * span / n_ticks)] * (0.5 + 0.5 * k / n_ticks)
    return out


def slide(r, d=0.22):
    n = ns(d)
    t = np.arange(n) / SR
    y = bp(r.standard_normal(n), 2500, 8000, 1) * np.sin(np.pi * t / d)
    return fades(y + 0.3 * np.sin(phase(3000 + 3000 * t / d)) * np.sin(np.pi * t / d) ** 2, 0.01, 0.05)


def build_sfx():
    ev = []
    E = lambda name, t, x, lu, p=0.0: ev.append((name, t, x, lu, p))
    # 3-4 link into the shaft: short dive whoosh ending on the cut (6.60)
    E("dive whoosh", 6.34, G.whoosh(0.26, R, peak=0.18, f_lo=500, f_hi=4500, tail=0.05), -6, 0.0)
    # 5 rats stream, then burst out of the office drain (f289 = 9.63)
    E("rat skitter", 8.33, skitter(0.28, R), -14, -0.2)
    E("drain pop", 9.63, pop(R, 380, 110, 0.14), -12, 0.1)
    # 6 green flood (FLOOD6 11.62, before "plague")
    E("green-flood pop", 11.62, pop(R, 700, 180, 0.15), -6, 0.0)
    # 7 drip echo in the gap after "plague." (12.35-12.44)
    E("drip", 12.36, drip(R), -14, 0.3)
    # 8 coin into the cup (COIN8 14.95, gap 14.88-15.01) and a second clink in the gap before "and" (15.78)
    E("coin clink", 14.92, G.clink(R, 3300, 0.14), -10, 0.2)
    E("coin clink", 15.78, G.clink(R, 3700, 0.12), -14, 0.25)
    # 9-10 whip to the crew count (gap 17.66-17.73) and the board numerals (BOARD10 17.75, 18.5 stop)
    E("whip whoosh", 17.52, G.whoosh(0.2, R, peak=0.12, f_lo=700, f_hi=5000, tail=0.04), -8, 0.0)
    E("board ticks", 17.80, tick_roll(R, 7, 0.55), -16, 0.0)
    E("board stop pop", 18.50, pop(R, 900, 300, 0.1), -11, 0.0)
    # 12 swarm in the tunnel (cut 21.73, gap 21.69-21.73)
    E("swarm skitter", 21.69, skitter(0.32, R, density=160), -11, 0.0)
    # 13 poster paste slap in the gap after "coming," (23.08-23.15)
    E("paste slap", 23.085, slap(R), -9, 0.0)
    # 14 stamp lands on "tail" (STAMP14 26.28)
    E("stamp thud", 26.43, stamp(R), -5, 0.0)  # critic F4: picture impact (first ink splat) is f793 = 26.43, not STAMP14
    # 15 spyglass slides out ("officials spotted", SPY15 27.8)
    E("spyglass slide", 27.8, slide(R, 0.3), -15, 0.1)
    # 17 soft whoosh into the catcher shot (cut 32.53, gap 32.43-32.53)
    E("soft whoosh", 32.30, G.whoosh(0.22, R, peak=0.12, f_lo=400, f_hi=2600, tail=0.04), -12, 0.0)
    # 20 shears close (SNIP20 40.30, gap 40.32-40.39), tail into the basket
    E("snip", 40.30, snip(R), -6, 0.0)
    # 21 scamper in the gap after "tail," (41.22-41.29)
    E("scamper", 41.21, skitter(0.14, R, density=120, hi=4000), -13, 0.0)
    # 22 cart creak at the gate (cut 43.67, gap 43.59-43.68)
    E("cart creak", 43.575, bp(G.creak(0.12, R, rate0=250, rate1=330, scale=2.0), 700, 4000), -14, -0.2)
    # 23 grain pour in the gap after "farms" (45.70-45.87)
    E("grain pour", 45.72, grain(R, 0.15), -13, 0.2)
    # 24 tail baskets tumble in the gap before "The" (49.01-49.21)
    E("tail-pile rustle", 49.03, rustle(R, 0.17), -9, 0.0)
    # 25 CANCELLED stamp (STAMP25 53.2, gap 53.11-53.28)
    E("CANCELLED stamp", 53.19, stamp(R, 1.1), -4, 0.0)
    # 26 purple flood pop (FLOOD26 54.1, gap 54.01-54.12) and steam puff (STEAM26 55.15, gap 55.13-55.20)
    E("purple-flood pop", 54.04, pop(R, 650, 170, 0.14), -8, 0.0)
    E("steam puff", 55.13, steam(R, 0.32), -10, 0.15)
    # beds (stereo, fixed LU vs the voice), none inside a key line
    beds = []
    B = lambda name, t0, t1, x, lu: beds.append((name, t0, t1, x, lu))
    a, b = CUTS[2] / FPS, CUTS[3] / FPS                       # office: lamp hum (shot 3)
    hum = np.sin(2 * np.pi * 100 * np.arange(ns(b - a)) / SR) + 0.4 * np.sin(2 * np.pi * 200 * np.arange(ns(b - a)) / SR)
    B("lamp hum", a, b, hum, -34)
    for a, b in [(CUTS[3] / FPS, CUTS[5] / FPS), (CUTS[6] / FPS, CUTS[9] / FPS), (CUTS[11] / FPS, CUTS[12] / FPS)]:   # tunnel shots 4-5, 7-9, 12
        rt = lp(G.breeze(b - a, R, level=0.6, gust=0.08, bright=450), 600)
        B("sewer room tone", a, b, rt, -24)
        dr = np.zeros(ns(b - a))
        for tm in np.arange(0.3, b - a - 0.4, 0.9):
            d = drip(R)
            k = ns(tm + R.uniform(0, 0.3))
            if k + len(d) < len(dr):
                dr[k:k + len(d)] += d * R.uniform(0.3, 1)
        B("sewer drips", a, b, dr, -30)
    a, b = K2[1] + 0.1, CUTS[23] / FPS                        # farm dusk: crickets and a light breeze
    B("farm crickets", a, b, G.crickets(b - a, R, voices=3), -29)
    B("farm breeze", a, b, G.breeze(b - a, R, level=0.5, gust=0.1, bright=700), -29)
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
        fh.write("# The Bounty That Bred Rats: sound cues\n\n")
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
