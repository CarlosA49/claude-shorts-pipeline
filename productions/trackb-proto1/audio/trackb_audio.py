"""Sound for "The Late Book" (Track B prototype, roblox3d preset, composition TrackB30: 2509 frames at 30 fps = 83.633 s).
Original light score + local SFX + the final voice (voice/voice.wav, unchanged in timing). No ElevenLabs, no samples:
every sound is synthesised with the project's audio/ dsp, instruments and sfx_gen.
Picture times come from shots_30.json (cut frames), PICTURE_NOTES.md (flashes at f1287 and f2457) and words.json.
Track B profile: a continuous bed about 12-13 dB under the voice, almost no SFX (we keep them sparse, short, on cuts and
word gaps); master -17 LUFS +-1, true peak <= -2 dBTP (ceiling -2.5 inside, measured with ffmpeg ebur128 on the file).
Usage: .venv\\Scripts\\python.exe -I productions/trackb-proto1/audio/trackb_audio.py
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
                 integrated, momentary_max, make_ir, convolve_st, phase)
import instruments as I  # noqa: E402
import sfx_gen as G  # noqa: E402

FPS = 30
TOTAL = 2509
DUR = TOTAL / FPS
N = TOTAL * SR // FPS
SHOTS = json.load(open(os.path.join(HERE, "..", "shots_30.json")))["shots"]
CUT = {s["id"]: s["a"] / FPS for s in SHOTS}          # first frame of each shot, in seconds
FL1, FL2 = 1287 / FPS, 2457 / FPS                     # planned white flashes
VOICE = os.path.join(HERE, "..", "voice", "voice.wav")
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json"), encoding="utf-8"))


def W(word, after=0.0, k=0):
    """start time of the k-th word equal to `word` (case/punctuation-insensitive) at or after `after` s"""
    c = lambda w: re.sub(r"[^\w']", "", w["w"].lower())
    hits = [w for w in words if w["s"] >= after - 1e-6 and c(w) == word]
    return hits[k]["s"]


def WE(word, after=0.0, k=0):
    c = lambda w: re.sub(r"[^\w']", "", w["w"].lower())
    return [w for w in words if w["s"] >= after - 1e-6 and c(w) == word][k]["e"]


SFX_DB = -6.0           # SFX naive level vs the voice; each event adds its own offset
MUSIC_LU = -13.0        # music vs voice over speech, after ducking (profile: bed 12.3-13.3 dB under the voice)
DUCK_DB = -5.0          # extra music duck under words
SFX_DUCK_HEAVY_DB = -12.0  # class "h": hits that land on a word (critic M4: stamps/flash on "twenty-six", hook stamps, "creaked")
SFX_DUCK_DB = -3.0      # SFX under words (default class "d"); class "n" = no duck (flash/stamp hits), "l" = -1.5 dB
TARGET_LUFS = -17.0
CEIL_DBTP = -2.5
R = rng(2612)


# ============================================================ music
F = I.m2f
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def m(name):
    n, acc, octv = name[0], name[1:-1], int(name[-1])
    return 12 * (octv + 1) + NOTE[n] + {"": 0, "#": 1, "b": -1}[acc]


CH = {"Am": ("A2", ["A3", "C4", "E4"]), "F": ("F2", ["A3", "C4", "F4"]), "C": ("C3", ["G3", "C4", "E4"]),
      "G": ("G2", ["G3", "B3", "D4"]), "E7": ("E2", ["G#3", "B3", "D4"]), "Dm": ("D3", ["A3", "D4", "F4"]),
      "Em": ("E2", ["G3", "B3", "E4"]), "Bb": ("Bb2", ["F3", "Bb3", "D4"]), "Fm": ("F2", ["Ab3", "C4", "F4"]),
      "Dm7": ("D3", ["C4", "F4", "A4"]), "Am9": ("A2", ["C4", "E4", "B4"])}


class Band:
    def __init__(self):
        self.tracks = {}

    def add(self, name, x, t, gain=1.0, p=0.0):
        if t >= DUR or t < 0:
            return
        buf = self.tracks.setdefault(name, np.zeros((2, N)))
        x = np.asarray(x, float)
        place(buf, pan(x, p) if x.ndim == 1 else x, t, gain)


Q = 0.5   # one beat: 120 bpm, bars of 2.0 s


def bars(b, t0, prog, inst="vibes", pat=(0, 1, 2, 1, 0, 1, 2, 1), vel=0.5, q=Q, bass=True, brush=False, pad=False,
         up=1, arp=True, bass_pat=(0, 2), tick=False, gain=1.0):
    """a run of bars: bass pluck on the beats in bass_pat, 8th-note arpeggio, optional brush and pad"""
    for bi, ch in enumerate(prog):
        root, tones = CH[ch]
        tb = t0 + bi * 4 * q
        if bass:
            for bt in bass_pat:
                b.add("bass", I.pluck(F(m(root)), 0.7, R, dur=0.45, bright=0.2), tb + bt * q, 0.9, -0.05)
        if arp:
            for k, ix in enumerate(pat):
                if ix is None:
                    continue
                f = F(m(tones[ix % len(tones)]) + 12 * up)
                v = vel * (1.0 if k % 2 == 0 else 0.75)
                if inst == "vibes":
                    b.add("lead", I.vibes(f, v, R, dur=1.1), tb + k * q / 2, 0.8 * gain, 0.2 * (1 if bi % 2 else -1))
                elif inst == "musicbox":
                    b.add("lead", I.musicbox(f, v, R, dur=1.6), tb + k * q / 2, 0.9 * gain, 0.15)
                elif inst == "glock":
                    b.add("lead", I.glock(f, v, R, dur=1.2), tb + k * q / 2, 0.8 * gain, 0.25)
                else:
                    b.add("lead", I.pluck(f, v, R, dur=0.4, bright=0.45), tb + k * q / 2, 0.7 * gain, 0.2)
        if brush:
            for k in range(4):
                b.add("drums", I.brush(0.28 if k % 2 == 0 else 0.4, R, dur=0.2, swish=(k % 2 == 1)), tb + k * q, 0.7, 0.2)
        if tick:
            for k in range(8):
                b.add("drums", G.clink(R, 4200, 0.03, 0.2), tb + k * q / 2, 0.35 if k % 2 == 0 else 0.2, 0.3)
        if pad:
            b.add("pad", I.pad([F(m(n)) for n in [root] + tones], 4 * q + 0.5, 0.4, R, att=0.5, rel=0.6, warm=800), tb, 0.8)


def build_music():
    b = Band()
    # A: hook and the ten days (0-10.63): quirky A-minor vibes over a plucked bass, brisk
    bars(b, 0.0, ["Am", "F", "Am", "E7", "Am"], inst="vibes", pat=(0, 1, 2, 1, 2, 1, 0, 1), vel=0.5, q=0.5, brush=False)
    for k, n in enumerate(["A4", "C5", "E5"]):               # wink on "legs"
        b.add("lead", I.glock(F(m(n)), 0.4, R, dur=1.0), CUT[4] + k * 0.12, 0.6, 0.2)
    # B: Theo introduces himself and the lateness (10.63-25.03): lighter C major, pluck arpeggio, brushes
    bars(b, CUT[11], ["C", "G", "Am", "F", "C", "G", "Am", "F"], inst="pluck", pat=(0, 1, 2, 1, 0, 1, 2, 1), vel=0.45, brush=True, up=1)
    # C: Mom's rule, "Tomorrow" times ten (21.87-26.1): a touch of unease on Am/Dm, sparse
    bars(b, CUT[18] - 0.0, ["Am", "Dm"], inst="musicbox", pat=(0, None, 2, None, 1, None, 2, None), vel=0.4, brush=False, pad=True, bass=False)
    # D: the hiding and the thumps (26.67-42.9): ostinato of ticks, rising velocity, heartbeat timpani
    t0 = CUT[23]
    prog = ["Am", "Am", "Dm", "E7", "Am", "Am", "Dm", "E7"]
    for i, ch in enumerate(prog):
        bars(b, t0 + i * 2.0, [ch], inst="pluck", pat=(0, 2, 1, 2, 0, 2, 1, 2), vel=0.38 + 0.03 * i, tick=(i >= 2), pad=(i % 2 == 0), bass_pat=(0, 1, 2, 3))
    for i in range(20):                                       # soft heartbeat on the thumps
        tm = CUT[28] + i * 1.0
        if tm < FL1 - 0.4:
            b.add("drums", I.timpani(F(m("A2")), 0.35 + 0.01 * i, R, dur=0.9), tm, 0.7)
    # E: day ten, the book on the pillow (42.9-48.17): held woozy pad, rising whole-tone notes, a pulse under "erupt"
    b.add("pad", I.pad([F(m(n)) for n in ["A2", "E3", "A3", "C4"]], 2.4, 0.4, R, att=0.4, rel=0.6, warm=700), FL1 + 0.1, 0.9)
    b.add("pad", I.pad([F(m(n)) for n in ["Bb2", "F3", "Bb3", "Db4"]], 2.4, 0.4, R, att=0.4, rel=0.6, warm=700), FL1 + 2.4, 0.9)
    for k, n in enumerate(["E4", "F4", "G4", "A4", "Bb4", "C5"]):
        b.add("lead", I.vibes(F(m(n)), 0.35 + 0.04 * k, R, dur=0.9), CUT[37] + 0.15 + k * 0.4, 0.7, 0.2)
    b.add("drums", I.timpani(F(m("A1")), 0.7, R, dur=1.6), W("erupt", 47.0), 0.8)
    # F: the chase (48.17-52.9): running 8ths, urgent
    bars(b, CUT[39], ["Am", "Am", "F", "E7"], inst="pluck", pat=(0, 1, 2, 1, 0, 1, 2, 1), vel=0.55, q=0.4, brush=True, bass_pat=(0, 1, 2, 3), up=1, gain=1.0)
    # G: Mom stern, Theo sorry (52.9-58.3): sparse and low, then the hand-out turn to warmth
    bars(b, CUT[43], ["Am", "Dm", "Am", "Dm"], inst="musicbox", pat=(0, None, None, None, 2, None, None, None), vel=0.35, bass=False, pad=True)
    bars(b, CUT[47] - 0.0, ["F", "C", "G", "C"], inst="glock", pat=(0, 1, 2, 1, 0, 1, 2, None), vel=0.42, brush=True, bass_pat=(0, 2))
    # H: walk to the library, the slot clang, "best sound ever" (61.6-70.45): warm C-major music box and vibes
    bars(b, CUT[49], ["C", "G", "Am", "F", "C", "G", "C", "F"], inst="musicbox", pat=(0, 1, 2, 1, 2, 1, 0, 1), vel=0.45, brush=True, up=1)
    # I: "never been late since" / night promise (70.47-72.77): soft, hopeful
    b.add("pad", I.pad([F(m(n)) for n in ["C3", "G3", "C4", "E4"]], 2.4, 0.35, R, att=0.5, rel=0.6, warm=800), CUT[56], 0.8)
    # J: she went pale -> attic (72.77-end): drone with a minor second, sparse music box, low timpani at the step
    t0 = CUT[57]
    b.add("pad", I.pad([F(m(n)) for n in ["A2", "E3", "A3"]], 6.0, 0.45, R, att=0.8, rel=1.0, warm=600), t0, 0.9)
    b.add("pad", I.pad([F(m(n)) for n in ["Bb2", "F3"]], 5.0, 0.3, R, att=1.5, rel=1.0, warm=500, detune=9), t0 + 3.0, 0.8)
    for k, (n, dt) in enumerate([("E5", 0.6), ("D5", 1.3), ("C5", 2.0), ("B4", 3.1), ("E5", 4.3), ("Eb5", 5.0)]):
        b.add("lead", I.musicbox(F(m(n)), 0.4, R, dur=2.0), t0 + dt, 0.8 if dt < 4 else 0.35, 0.2)   # M4: the last two ring under "hatch creaked"
    b.add("drums", I.timpani(F(m("A1")), 0.75, R, dur=2.0), W("stepped", 79.0), 0.6)   # M4: lower, it sits on "stepped"
    b.add("pad", I.pad([F(m(n)) for n in ["A1", "E2", "A2", "C3"]], 5.0, 0.5, R, att=0.4, rel=1.5, warm=500), CUT[62], 0.6)
    b.add("drums", I.timpani(F(m("A1")), 0.9, R, dur=2.4), FL2, 0.5)   # M4: was masking "twenty-six"
    bal = {"lead": -4, "bass": -2, "drums": -6, "pad": -9}
    mix = np.zeros((2, N))
    for k, x in b.tracks.items():
        mix += x * dbg(bal.get(k, -4))
    ir = make_ir(0.9, 11, hf=0.6)
    out = mix + 0.15 * convolve_st(mix, ir)[:, :N]
    out[:, -ns(1.2):] *= np.linspace(1, 0, ns(1.2)) ** 1.5
    return out


# ============================================================ SFX building blocks
def thud(r, f=70, d=0.32, tone=1.0, nz=0.4, tau=0.06):
    t = tt(d)
    y = tone * np.sin(phase(f * (1 + 0.6 * np.exp(-t / 0.012)))) * np.exp(-t / tau)
    y += nz * lp(r.standard_normal(len(t)), 500, 2) * np.exp(-t / 0.02)
    return fades(y, 0, 0.06)


def stamp(r, big=1.0):
    d = 0.32
    t = tt(d)
    low = np.exp(-t / 0.05) * np.sin(phase(78 * (1 + 0.6 * np.exp(-t / 0.01))))
    paper = bp(r.standard_normal(len(t)), 500, 3500, 1) * np.exp(-t / 0.012)
    return fades((low + 0.6 * paper) * big, 0, 0.07)


def pop(r, f0=520, f1=140, d=0.12):
    t = tt(d)
    y = np.sin(phase(f1 + (f0 - f1) * np.exp(-t / 0.012))) * np.exp(-t / 0.03)
    y += 0.3 * bp(r.standard_normal(len(t)), 800, 5000, 1) * np.exp(-t / 0.004)
    return fades(y, 0, 0.03)


def boing(r, f0=300, f1=700, d=0.16):
    t = tt(d)
    f = f0 + (f1 - f0) * np.clip(t / (d * 0.5), 0, 1) ** 0.6
    y = np.sin(phase(f * (1 + 0.03 * np.sin(2 * np.pi * 28 * t)))) * np.exp(-t / 0.06) * (1 - np.exp(-t / 0.004))
    return fades(y, 0, 0.04)


def patter(r, n=8, span=0.4, f=(1800, 5200), amp=0.6):
    out = np.zeros(ns(span + 0.05))
    for tm in np.sort(r.uniform(0, span, n)):
        L = ns(0.015)
        k = ns(tm)
        out[k:k + L] += bp(r.standard_normal(L), f[0], f[1], 1) * np.exp(-np.arange(L) / SR / 0.004) * r.uniform(0.4, 1) * amp
    return out


def flutter(r, d=0.3, rate=18, lo=1500, hi=7000):
    n = ns(d)
    t = np.arange(n) / SR
    y = bp(r.standard_normal(n), lo, hi, 1) * (0.35 + 0.65 * (np.sin(2 * np.pi * rate * t) > 0.2)) * np.sin(np.pi * t / d) ** 0.7
    return fades(y, 0.01, 0.05)


def paper(r, d=0.2):
    n = ns(d)
    t = np.arange(n) / SR
    return fades(bp(r.standard_normal(n), 1800, 8000, 1) * (0.4 + 0.6 * r.random(n) ** 3) * np.sin(np.pi * t / d), 0.01, 0.05)


def scrape(r, d=0.3, f0=180, f1=260):
    return fades(bp(G.creak(d, r, rate0=f0, rate1=f1, scale=1.4, noise=0.3), 250, 3500), 0.01, 0.06)


def squeak(r, d=0.22, f0=1500, f1=2500):
    n = ns(d)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / d) ** 0.7
    y = np.sin(phase(f)) * np.sin(np.pi * t / d) ** 0.6
    y += 0.4 * bp(r.standard_normal(n), 1500, 4500, 2) * np.sin(np.pi * t / d)
    return fades(y, 0.01, 0.05)


def rumble(r, d=1.2, f=90, swell=0.7):
    n = ns(d)
    t = np.arange(n) / SR
    env = np.where(t < d * swell, (t / (d * swell)) ** 2, np.exp(-(t - d * swell) / 0.25))
    y = lp(r.standard_normal(n), 160, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) + 0.7 * np.sin(2 * np.pi * f * t)
    return fades(y * env, 0.02, 0.1)


def clang(r, d=1.4):
    t = tt(d)
    y = modal(d, [(520, 1.0, 0.45), (1337, 0.7, 0.30), (2210, 0.5, 0.2), (3470, 0.3, 0.12), (5100, 0.15, 0.07)], r)
    y += 0.8 * bp(r.standard_normal(len(t)), 700, 7000, 1) * np.exp(-t / 0.005)
    return fades(y, 0, 0.2)


def lock_click(r):
    out = np.zeros(ns(0.26))
    for tm, f in [(0.0, 3400), (0.07, 2400), (0.18, 4200)]:
        c = G.clink(r, f, 0.06, 0.4)
        out[ns(tm):ns(tm) + len(c)] += c[: len(out) - ns(tm)] * (1.0 if tm < 0.1 else 0.6)
    return out


def tick(r, f=3600):
    return fades(G.clink(r, f, 0.05, 0.3), 0, 0.02)


def whoosh(d, peak, lo, hi, tail=0.05):
    return G.whoosh(d, R, peak=peak, f_lo=lo, f_hi=hi, tail=tail)


def riser(d, lo=300, hi=5000):
    return G.whoosh(d, R, peak=d * 0.92, f_lo=lo, f_hi=hi, tail=0.04)


def footsteps(r, n, gap, scuff=0.4):
    out = np.zeros(ns(n * gap + 0.35))
    for k in range(n):
        s = G.stroll_step(r, scuff)
        out[ns(k * gap):ns(k * gap) + len(s)] += s[: len(out) - ns(k * gap)] * (0.8 + 0.2 * (k % 2))
    return out


def build_sfx():
    ev = []     # (t, name, signal, LU offset, pan, class)
    E = lambda t, name, x, lu, p=0.0, c="d": ev.append((t, name, x, lu, p, c))
    # ---- hook, ten days (0-10.6)
    E(0.0, "LATE stamp on the cover (s01 f0)", stamp(R, 1.0), -2, 0.0, "h")   # critic M4: heavy duck under "In my world"
    E(CUT[2] - 0.05, "book slides out of the shelf (s02)", paper(R, 0.2) * 0.7 + 0.3 * scrape(R, 0.2, 120, 160), -9, -0.2)
    E(CUT[3], "due-slip stamp (s03 f38)", stamp(R, 0.8), -5, 0.1, "h")
    for k, tm in enumerate([CUT[4] + 0.0, CUT[4] + 0.1]):
        E(tm, f"legs pop {k + 1} (s04 f51)", boing(R, 280 + 120 * k, 620 + 180 * k), -5, -0.15 + 0.3 * k, "l")
    E(CUT[5] - 0.07, "whip to Theo (s05)", whoosh(0.18, 0.12, 600, 3500), -12)
    E(CUT[6] + 0.02, "calendar flip (s06 f103)", paper(R, 0.22), -9, 0.1)
    E(CUT[6] + 0.45, "calendar ring tick (s06)", tick(R, 3000), -13, 0.2)
    day_t = {"Day one": CUT[7], "Day four": CUT[8], "Day seven": CUT[9], "Day ten": CUT[10]}
    for i, (nm, tm) in enumerate(day_t.items()):
        E(tm, f"{nm} counter pop (cut)", pop(R, 760 + 80 * i, 220, 0.1), -9, 0.0, "l")
    E(CUT[7] + 0.12, "tiny legs patter (s07)", patter(R, 11, 0.5), -9, 0.1)
    E(CUT[8] + 0.12, "envelope paper rustle (s08)", paper(R, 0.25), -10, -0.1)
    E(CUT[8] + 0.55, "address stamp tick (s08)", tick(R, 2800), -14, 0.0)
    E(W("open", 8.0) + 0.03, "door handle clack (s09)", lock_click(R), -9, 0.1)
    E(W("doors", 8.0) + 0.16, "handle hop thump (s09)", thud(R, 110, 0.2, nz=0.6), -9, -0.1)
    E(CUT[10] + 0.1, "book glare sting: low swell (s10)", rumble(R, 1.0, 70, 0.6), -7, 0.0)
    E(CUT[10] + 0.88, "glare tick (s10)", tick(R, 2400), -15, 0.2)
    # ---- Theo, forget-list (10.6-15.8)
    E(CUT[11] - 0.05, "soft whoosh to Theo intro (s11)", whoosh(0.18, 0.11, 400, 2500), -13)
    E(CUT[12], "lunchbox clack (s12 f392)", G.clink(R, 1700, 0.1, 0.5) + 0.5 * thud(R, 160, 0.1)[:ns(0.1)], -8, -0.2)
    E(CUT[13], "homework paper slap (s13 f412)", paper(R, 0.18), -8, 0.1, "h")   # word_clearance: on "My"
    E(CUT[14], "party blower pop (s14 f435)", pop(R, 900, 260, 0.12), -8, 0.2, "l")
    E(CUT[14] + 0.12, "party blower toot (s14)", fades(np.sin(phase(np.linspace(520, 780, ns(0.14)))) * np.hanning(ns(0.14)) * 0.5, 0.01, 0.04), -14, 0.2)
    E(CUT[15] - 0.04, "hop onto desk (s15)", thud(R, 120, 0.2, nz=0.5), -11, 0.0)
    # ---- the rules (18.5-26.1)
    E(CUT[16] - 0.05, "kitchen whoosh (s16)", whoosh(0.2, 0.14, 500, 3000), -13)
    E(W("rule", 19.0) - 0.0, "Mom finger tap (s17)", tick(R, 1900), -10, 0.15)
    E(CUT[18] + 0.04, "RULE ONE sign thock (s18 f656)", G.hammer_hit(R, 0.5), -6, -0.1, "l")
    E(CUT[19] + 0.05, "nervous gulp tick (s19)", pop(R, 300, 120, 0.1), -13, 0.1)
    for i, nm in enumerate(["x_a", "x_b", "x_c"]):
        tm = CUT[20 + i]
        E(tm, f"calendar X marker squeak {nm} (cut)", squeak(R, 0.16, 1400 + 200 * i, 2400), -9, 0.0, "l")
        E(tm + 0.02, f"X thud {nm}", thud(R, 100, 0.15, nz=0.5), -10, 0.0, "l")
    # ---- hiding (26.7-34.6)
    E(CUT[23], "book under bed: legs patter + pop (s23 f800)", patter(R, 9, 0.35), -9, -0.2)
    E(CUT[24] - 0.04, "dive hide whoosh (s24)", whoosh(0.2, 0.14, 500, 3500), -12)
    E(CUT[25] + 0.03, "closet door slide + shove (s25 f902)", scrape(R, 0.25, 160, 240), -9, -0.2)
    E(CUT[25] + 0.3, "closet cloth rustle (s25)", paper(R, 0.2) * 0.8, -12, -0.2)
    E(CUT[26] + 0.04, "laundry pile rustle (s26 f927)", paper(R, 0.3), -9, 0.0)
    E(CUT[27] + 0.04, "cereal box rattle (s27 f950)", G.rattle(0.3, R, 70, np.exp(-np.linspace(0, 1, ns(0.3)) * 2.5)), -9, 0.2)
    thumps = [W("thump", 33.0, 0), W("thump", 33.0, 1), W("thump", 33.0, 2)]
    for i, tm in enumerate(thumps):
        E(tm + 0.03, f"thump {i + 1}/3 (s28 behind me)", thud(R, 62, 0.32, 1.4, 0.4), -3, 0.0, "l")
    # ---- day four to eight (34.9-42.9)
    E(CUT[29] - 0.05, "kitchen orbit whoosh (s29)", whoosh(0.2, 0.14, 400, 2500), -13)
    E(W("locked", 37.0) + 0.02, "bedroom door lock click (s30)", lock_click(R), -7, 0.1)
    E(CUT[31] + 0.04, "knob rattle (s31 f1164)", G.rattle(0.2, R, 60, np.exp(-np.linspace(0, 1, ns(0.2)) * 3)), -10, 0.1)
    E(W("opened", 38.0) + 0.02, "door creak open (s31)", bp(G.creak(0.45, R, rate0=140, rate1=260, scale=1.0), 200, 3500), -8, 0.1)
    E(W("jammed", 40.0) + 0.04, "chair jam scrape (s32)", scrape(R, 0.22, 200, 300), -9, -0.1)
    E(W("handle", 41.0) + 0.1, "chair wedge knock (s32)", thud(R, 150, 0.15, nz=0.9), -8, 0.1, "l")
    E(W("pushed", 41.5) + 0.03, "chair pushed: scrape + knock (s33)", scrape(R, 0.35, 160, 330), -7, -0.1)
    E(W("chair", 42.0, 0) + 0.05, "chair slides away (s33)", thud(R, 100, 0.3, nz=0.6), -9, -0.1, "l")
    E(FL1 - 0.2, "flash riser (f1287)", riser(0.2, 600, 7000), -8, 0.0, "n")
    E(FL1, "WHITE FLASH hit (f1287, DAY 10)", thud(R, 55, 0.6, 1.5, 0.3, 0.14), -3, 0.0, "n")
    E(FL1, "WHITE FLASH air crack", fades(hp(R.standard_normal(ns(0.18)), 3500) * np.exp(-tt(0.18) / 0.05), 0, 0.05), -10, 0.0, "n")
    # ---- day ten (43.5-48.2)
    E(CUT[35], "wake: breath/sheet rustle (s35)", paper(R, 0.3) * 0.7, -12, 0.0)
    E(W("standing", 44.0) + 0.2, "book steps on pillow: soft thump (s36)", thud(R, 85, 0.22, nz=0.8), -8, 0.0, "l")
    E(CUT[37] + 0.02, "cover title low sting (s37)", rumble(R, 1.0, 55, 0.4), -6, 0.0, "l")
    E(CUT[38], "furious face: low swell (s38 f1404)", rumble(R, 1.6, 65, 0.85), -7, 0.0)
    E(W("erupt", 47.0) + 0.14, "erupt rumble burst", rumble(R, 0.8, 50, 0.3), -5, 0.0, "l")
    E(W("ran", 48.0) - 0.02, "Theo bolts: whoosh (s39 f1445)", whoosh(0.3, 0.1, 500, 4000, 0.1), -9, -0.1, "l")
    E(CUT[39] + 0.05, "running steps (s39)", footsteps(R, 6, 0.17, 0.3), -9, -0.1)
    E(CUT[40], "hall chase steps (s40 f1478)", footsteps(R, 8, 0.2, 0.2), -8, 0.1)
    E(W("flapping", 50.0) + 0.0, "pages flapping (s40)", flutter(R, 0.5, 20), -9, 0.2)
    thumps2 = [W("thump", 50.5, 0), W("thump", 50.5, 1), W("thump", 50.5, 2)]
    for i, tm in enumerate(thumps2):
        E(tm + 0.03, f"thump {i + 1}/3 (hall)", thud(R, 62, 0.32, 1.4, 0.4), -3, 0.0, "l")
    E(CUT[41] + 0.06, "legs past the lens whoosh (s41 f1530)", whoosh(0.3, 0.12, 500, 4500, 0.1), -9, 0.3, "l")
    E(W("skidded", 52.0) + 0.02, "skid squeak (s42)", squeak(R, 0.28, 2600, 900), -7, 0.0, "l")
    E(CUT[43] + 0.05, "Mom turn: cloth swish (s43)", whoosh(0.2, 0.12, 300, 1800), -14)
    # ---- Mom, the apology, the walk (53.7-62.9)
    E(CUT[44], "Mom points: finger jab (s44)", tick(R, 2000), -12, 0.1)
    E(CUT[46] + 0.05, "soft sorry sigh (s46)", whoosh(0.3, 0.2, 300, 1500, 0.1), -17)
    E(CUT[47] + 0.1, "hand out: cloth swish (s47)", whoosh(0.2, 0.12, 400, 2200), -14)
    E(W("stopped", 59.0) + 0.1, "book stops stomping: last soft thump (s47)", thud(R, 80, 0.2, 0.9, 0.5), -9, 0.0, "l")
    E(W("grabbed", 60.0) + 0.05, "page grabs finger: paper snap (s48)", paper(R, 0.14) + 0.0, -7, 0.1, "l")
    E(CUT[49] + 0.04, "walk together: soft steps (s49)", footsteps(R, 8, 0.36, 0.2), -13, 0.0)
    E(CUT[50], "book drop slot flap (s50 f1888)", G.clink(R, 2200, 0.12, 0.6) + 0.4 * scrape(R, 0.12, 200, 320)[:ns(0.12)], -9, 0.2)
    E(CUT[51] + 0.08, "book climbs: scrabble (s51)", patter(R, 10, 0.6, f=(1200, 4200)), -9, 0.2)
    E(CUT[52] + 0.1, "book waves: page flutter (s52)", flutter(R, 0.45, 12), -10, 0.0)
    E(W("clang", 67.0) + 0.02, "SLOT CLANG (s53, word 'clang')", clang(R, 1.4), -6, 0.2, "l")
    E(CUT[54] + 0.5, "best sound: ring tail glint (s54)", G.clink(R, 4800, 0.4, 0.5), -17, 0.2)
    E(CUT[55], "Theo walks off: steps (s55 f2074)", footsteps(R, 5, 0.34, 0.2), -14, 0.0)
    # ---- night, the attic (70.5-83.6)
    E(CUT[57] + 0.05, "Mom goes pale: low drop (s57 f2183)", rumble(R, 1.4, 48, 0.3), -8, 0.0)
    E(CUT[58] + 0.04, "RULE TWO sign thock (s58 f2231)", G.hammer_hit(R, 0.5), -6, 0.1, "l")
    E(CUT[59] - 0.05, "tilt up: soft whoosh (s59)", whoosh(0.25, 0.2, 300, 1800), -14)
    E(CUT[61] + 0.05, "hatch padlock + chain rattle (s61 f2344)", G.rattle(0.35, R, 40, np.exp(-np.linspace(0, 1, ns(0.35)) * 2), heavy=True), -8, -0.1, "h")   # M4: lands on "hatch"
    E(W("creaked", 78.0) - 0.28, "HATCH CREAK (word 'creaked')", bp(G.creak(0.9, R, rate0=60, rate1=130, modes=G.TIMBER, scale=1.0), 80, 1200), -13, 0.0, "h")   # M4: keep the word clear
    E(W("stepped", 79.0) + 0.0, "giant step down: heavy boom (s62)", thud(R, 42, 0.8, 1.8, 0.8, 0.16), -3, 0.0, "l")
    E(W("stepped", 79.0) + 0.02, "giant step floor shake", rumble(R, 0.9, 38, 0.2), -9, 0.0, "l")
    E(CUT[63] + 0.04, "dust whump over the cover (s63 f2431)", thud(R, 70, 0.5, 1.0, 1.0, 0.1), -9, 0.0, "l")
    E(FL2, "DUE 26 stamp hit (s64 f2457)", stamp(R, 1.4), -3, 0.0, "h")   # M4: lands on "twenty-six": heavy duck under the word
    E(FL2, "WHITE FLASH thud (f2457)", lp(thud(R, 50, 0.9, 1.6, 0.4, 0.2), 160), -4, 0.0, "h")
    E(FL2, "WHITE FLASH air crack", fades(hp(R.standard_normal(ns(0.22)), 3000) * np.exp(-tt(0.22) / 0.06), 0, 0.06), -12, 0.0, "h")
    E(CUT[65] + 0.15, "giant looms: final drone swell (s65)", rumble(R, 1.2, 46, 0.55), -9, 0.0, "l")
    # ---- beds: soft room tones that change with the set
    beds = []
    B = lambda name, t0, t1, x, lu: beds.append((name, t0, t1, x, lu))
    # night rooms: shots 34-39 and 56-65 get a low room tone; hallway/attic get a hollow breeze
    for a, b_, lu in [(FL1, CUT[39], -28), (CUT[56], DUR, -26)]:
        B("night room tone", a, b_, lp(G.breeze(b_ - a, R, level=0.6, gust=0.08, bright=500), 700), lu)
    B("library air", CUT[50], CUT[56], G.breeze(CUT[56] - CUT[50], R, level=0.4, gust=0.1, bright=800), -30)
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
    txt = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True).stderr.decode(errors="ignore")
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", txt)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", txt)[-1])



MUSIC_FLOOR_DB = 8.0   # every voiced word keeps at least this much clearance over the music (200 Hz HP, as tools/word_clearance.py)


def word_floor(v, mus, ws, floor_db, hop_s=0.02):
    """Gain curve that dips the music only where a word would have < floor_db clearance (workflow change 2026-12-06:
    replaces hand-picked dips, which moved the problem after renormalising). Same voiced-frame measure as
    tools/word_clearance.py; dips are smoothed 60 ms and never exceed -15 dB."""
    sos = signal.butter(2, 200, "hp", fs=SR, output="sos")
    hop = int(hop_s * SR)
    fr = lambda x: 10 * np.log10(np.convolve(signal.sosfilt(sos, x.mean(axis=0)) ** 2, np.ones(hop) / hop, "same")[::hop] + 1e-12)
    fv, fm = fr(v), fr(mus)
    g = np.zeros(len(fv))
    for w in ws:
        i0, i1 = max(0, int((w["s"] - 0.08) / hop_s)), int((w["e"] + 0.08) / hop_s) + 1
        vv = fv[i0:i1]
        if not len(vv) or vv.max() < -60:
            continue
        on = vv > vv.max() - 15
        clear = np.percentile(vv[on], 90) - 10 * np.log10(np.mean(10 ** (fm[i0:i1][on] / 10)) + 1e-12)
        if clear < floor_db:
            g[i0:i1] = np.minimum(g[i0:i1], max(-15.0, clear - floor_db - 0.5))
    g = ndimage.minimum_filter1d(g, 3)
    g = np.convolve(g, np.ones(3) / 3, "same")
    curve = np.interp(np.arange(mus.shape[1]) / SR, np.arange(len(g)) * hop_s, g)
    print(f"word floor: {int((g < -0.1).sum() * hop_s * 1000)} ms of music dipped, deepest {g.min():.1f} dB")
    return dbg(curve)

def main():
    v, vsr = read_wav(VOICE)
    assert vsr == SR, vsr
    v = st(v)
    vdur = v.shape[1] / SR
    v = v[:, :N]
    if v.shape[1] < N:
        v = np.pad(v, ((0, 0), (0, N - v.shape[1])))
    spans = speech_spans(words)
    sp_mask = np.zeros(N, bool)
    for s, e in spans:
        sp_mask[ns(s):ns(e)] = True
    vI = integrated(v[:, sp_mask])
    print(f"voice {vdur:.2f} s, {vI:.1f} LUFS over speech")

    print("music...")
    mus = build_music()
    mus *= duck_curve(spans, DUCK_DB)
    # critic M4: quiet trailing words at the climax ("attic.", "hatch creaked.") sit 15-25 dB under their neighbours, so the
    # music gets an extra local dip there (measured gap after: see HANDOFF 0f)
    mus *= duck_curve([[W("attic", 76.0), WE("attic", 76.0)], [W("hatch", 78.0), WE("creaked", 78.0)], [0.0, WE("world,".strip(","), 0.0)]], -9.0, pre=0.1, post=0.15, smooth=0.1)
    dm = integrated(mus[:, sp_mask]) - vI
    mus *= dbg(MUSIC_LU - dm)
    mus *= word_floor(v, mus, words, MUSIC_FLOOR_DB)   # after normalising, so the dips are not undone
    print(f"music {MUSIC_LU - dm:+.1f} dB trim, {MUSIC_LU:+.1f} LU vs voice over speech")

    print("sfx...")
    ev, beds = build_sfx()
    wspans = [[w["s"], w["e"]] for w in words]
    duck = {"d": duck_curve(wspans, SFX_DUCK_DB, pre=0.0, post=0.0, smooth=0.02),
            "l": duck_curve(wspans, SFX_DUCK_DB / 2, pre=0.0, post=0.0, smooth=0.02), "n": None,
            "h": duck_curve(wspans, SFX_DUCK_HEAVY_DB, pre=0.02, post=0.02, smooth=0.02)}
    sfx = np.zeros((2, N))
    bed = np.zeros((2, N))
    rows = []
    for t, name, x, lu, p, c in sorted(ev, key=lambda e: e[0]):
        x = np.asarray(x, float)
        xs = pan(x, p) if x.ndim == 1 else x
        lvl = momentary_max(np.pad(xs, ((0, 0), (0, max(0, ns(0.4) - xs.shape[1])))))
        one = np.zeros((2, N))
        place(one, xs, t, dbg(vI + lu + SFX_DB - lvl))
        if duck[c] is not None:
            one *= duck[c]
        sfx += one
        rows.append((t, name, lu + SFX_DB, len(x) / SR, c, int(round(t * FPS))))
    for name, t0, t1, x, lu in beds:
        xs = st(np.asarray(x, float))
        fi = min(ns(0.5), xs.shape[1] // 4)
        xs[:, :fi] *= np.linspace(0, 1, fi)
        xs[:, -fi:] *= np.linspace(1, 0, fi)
        place(bed, xs, t0, dbg(vI + lu - integrated(xs)))
        rows.append((t0, f"[bed] {name} to {t1:.2f}", lu, t1 - t0, "-", int(round(t0 * FPS))))
    sfx_all = sfx + bed

    mix = v + mus + sfx_all
    G0 = TARGET_LUFS - integrated(mix)
    path = os.path.join(HERE, "mix.wav")
    for it in range(4):
        out = limiter(mix * dbg(G0))
        write_wav(path, out)
        I_, tp = measure_file(path)
        print(f"pass {it}: gain {G0:+.2f} dB -> file {I_:.2f} LUFS, {tp:.2f} dBTP")
        if abs(I_ - TARGET_LUFS) < 0.2:
            break
        G0 += TARGET_LUFS - I_
    for k, x in [("voice", v), ("music", mus), ("sfx", sfx_all)]:
        write_wav(os.path.join(HERE, f"stem_{k}.wav"), x * dbg(G0))
    nfile = out.shape[1]
    with open(os.path.join(HERE, "cues.md"), "w", encoding="utf-8") as fh:
        fh.write("# The Late Book: sound cues (TrackB30, 2509 frames at 30 fps)\n\n")
        fh.write(f"Master (ffmpeg ebur128=peak=true on mix.wav as written, stereo): {I_:.2f} LUFS integrated, true peak {tp:.2f} dBTP, "
                 f"{nfile / SR:.3f} s ({nfile} samples = {nfile * FPS / SR:.2f} frames), 48 kHz stereo 24-bit. Master gain {G0:+.2f} dB.\n")
        fh.write(f"Voice {vI:.1f} LUFS over speech before master gain (unchanged, {vdur:.2f} s from 0.0); music {MUSIC_LU:+.1f} LU vs voice over speech "
                 f"(extra {DUCK_DB:.0f} dB under words); SFX naive level {SFX_DB:+.0f} dB plus the offset shown; duck class d = {SFX_DUCK_DB:.0f} dB under words, "
                 f"l = {SFX_DUCK_DB / 2:.1f} dB, n = none, h = {SFX_DUCK_HEAVY_DB:.0f} dB under words (hits on words).\n\n")
        fh.write("| t (s) | frame (30 fps) | event | LU vs voice | length (s) | duck |\n|---|---|---|---|---|---|\n")
        for t, name, lu, d, c, fr in sorted(rows):
            fh.write(f"| {t:.2f} | {fr} | {name} | {lu:+.1f} | {d:.2f} | {c} |\n")
    print("done", nfile / SR, len(rows), "cues")


if __name__ == "__main__":
    main()
