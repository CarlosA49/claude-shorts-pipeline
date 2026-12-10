"""Sound for "Why Golf Balls Are Covered in Holes": original score + synthesized SFX + the voice, mixed to the picture.
Times mirror src/videos/golf/story.ts (BLOWS1/15, PUTT, FW_*, SWING_*, C_SPLASH, G_LAND, shot cuts).
Mix rule: voice unchanged; music sits ~10 LU under the voice and dips -3 dB under speech (the "+3 dB music" standard);
SFX events normalised to a naive level vs the voice, then -6 dB. Master -15 LUFS integrated, true peak <= -1.2 dBTP.
Usage (project venv): .venv\\Scripts\\python.exe -I productions/golf-ball-dents/audio/golf_audio.py
Writes mix.wav, stem_voice/music/sfx.wav and cues.md next to this file."""
import json
import os
import sys

import numpy as np
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import (SR, ns, tt, dbg, rng, lp, hp, bp, peq, modal, fades, pan, st, place, read_wav, write_wav,  # noqa: E402
                 integrated, momentary_max, true_peak, make_ir, convolve_st, phase)
import instruments as I  # noqa: E402
import sfx_gen as G  # noqa: E402

FPS = 30
TOTAL = 1938
DUR = TOTAL / FPS
N = ns(DUR)
CUTS = [0, 143, 286, 419, 543, 677, 783, 905, 1040, 1105, 1249, 1379, 1523, 1617, 1741, 1938]
shot_t = lambda i: (CUTS[i - 1] / FPS, CUTS[i] / FPS)

BLOWS1 = [0.55 + k * 0.36 for k in range(11)]
BLOWS15 = [59.75 + k * 0.42 for k in range(9)]
FLASH = 143 / FPS
PUTT, PUTT_DROP = 19.75, 21.1
FW_SMOOTH, FW_DENT = 27.9, 28.16
GUST = 35.8
SWING_C, SWING_G = 42.55, 46.85
C_SPLASH, G_LAND = 44.35, 50.2
SLOWMO = [(54.05, 1.8), (55.95, 1.8)]

SFX_DB = -6.0
MUSIC_LU = -10.0       # music vs voice, measured over the speech, after ducking
DUCK_DB = -3.0
# per-shot music level (LU vs the voice over the shot's speech): hook and tension a touch softer, the win a touch louder
MUSIC_SHOT = {1: -11.0, 8: -10.5, 10: -11.0, 12: -9.5, 13: -9.0, 15: -10.5}
TARGET_LUFS = -15.0
CEIL_DBTP = -1.2

R = rng(2026)
VOICE = os.path.join(HERE, "..", "voice", "voice.wav")
WORDS = os.path.join(HERE, "..", "voice", "words.json")


# ============================================================ music
F = I.m2f
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def m(name):
    """'G4' / 'F#5' / 'Bb3' -> midi"""
    n, acc, octv = name[0], name[1:-1], int(name[-1])
    return 12 * (octv + 1) + NOTE[n] + {"": 0, "#": 1, "b": -1}[acc]


CHORDS = {"G": ["G2", "B3", "D4", "G4"], "C": ["C3", "C4", "E4", "G4"], "D": ["D3", "A3", "D4", "F#4"], "D7": ["D3", "C4", "F#4", "A4"],
          "Em": ["E2", "B3", "E4", "G4"], "Am": ["A2", "A3", "C4", "E4"], "Cm": ["C3", "C4", "Eb4", "G4"], "B7": ["B2", "A3", "D#4", "F#4"]}
# original theme in G: a cheeky skipping tune (beats, note); 4 bars of 4 beats
THEME = [[(1, "G4"), (0.5, "B4"), (0.5, "D5"), (1, "G5"), (1, "D5")],
         [(1, "E5"), (0.5, "C5"), (0.5, "E5"), (2, "D5")],
         [(0.5, "C5"), (0.5, "B4"), (0.5, "A4"), (0.5, "B4"), (1, "C5"), (1, "E5")],
         [(1.5, "D5"), (0.5, "B4"), (2, "G4")]]
THEME_B = [[(1, "B4"), (0.5, "C5"), (0.5, "D5"), (1, "E5"), (1, "C5")],
           [(1, "D5"), (0.5, "B4"), (0.5, "G4"), (2, "A4")],
           [(0.5, "C5"), (0.5, "D5"), (0.5, "E5"), (0.5, "F#5"), (1, "G5"), (1, "D5")],
           [(1.5, "B4"), (0.5, "A4"), (2, "G4")]]
PROG = [["G", "G"], ["C", "G"], ["Am", "D"], ["D7", "G"]]
PROG_B = [["Em", "C"], ["G", "D"], ["C", "D"], ["D7", "G"]]


class Band:
    def __init__(self):
        self.tracks = {}

    def add(self, name, x, t, gain=1.0, p=0.0):
        buf = self.tracks.setdefault(name, np.zeros((2, N)))
        x = np.asarray(x, float)
        place(buf, pan(x, p) if x.ndim == 1 else x, t, gain)


def tune(b, t0, bars, prog, q, inst="glock", vel=0.6, bass=True, comp=True, brush=True, transpose=0, mel=True):
    """melody + oompah pluck bass + off-beat chord plucks + brushes from t0, quarter note q seconds"""
    for bi, (bar, chords) in enumerate(zip(bars, prog)):
        tb = t0 + bi * 4 * q
        if mel:
            t = tb
            for d, n in bar:
                f = F(m(n) + transpose)
                if inst == "glock":
                    b.add("glock", I.glock(f, vel, R, dur=1.2), t, 0.9, 0.15)
                    b.add("melody", I.pluck(f, vel * 0.8, R, dur=min(1.2, d * q * 1.6), bright=0.6), t, 0.8, 0.1)
                elif inst == "fife":
                    b.add("melody", I.fife(f, d * q * 0.92, vel, R), t, 0.9, 0.1)
                elif inst == "brass":
                    b.add("brass", I.brass(f, d * q * 0.9, vel, R, kind="stab" if m(n) > 64 else "horn"), t, 1.0, 0.05)
                    b.add("glock", I.glock(f * 2, vel * 0.5, R, dur=1.0), t, 0.5, 0.2)
                elif inst == "musicbox":
                    b.add("glock", I.musicbox(f, vel, R, dur=2.4), t, 1.0, 0.1)
                t += d * q
        for h, ch in enumerate(chords):
            notes = CHORDS[ch]
            th = tb + h * 2 * q
            if bass:
                b.add("bass", I.pluck(F(m(notes[0]) + transpose), 0.85, R, dur=0.6, bright=0.25), th, 1.0, -0.05)
                fifth = m(notes[0]) + 7 + transpose
                b.add("bass", I.pluck(F(fifth if h == 0 else m(notes[0]) + transpose), 0.6, R, dur=0.45, bright=0.25), th + q, 0.8, -0.05)
            if comp:
                for k in (0.5, 1.5):
                    for n in notes[1:]:
                        b.add("comp", I.pluck(F(m(n) + transpose), 0.35, R, dur=0.25, bright=0.4), th + k * q, 0.5, -0.25)
            if brush:
                b.add("drums", I.brush(0.35, R, dur=0.25), th, 0.7, 0.2)
                b.add("drums", I.brush(0.5, R, dur=0.3, swish=True), th + q, 0.6, 0.2)


def roll(b, t0, t1, v0, v1):
    for t, v in I.snare_roll(t0, t1, v0, v1, R):
        b.add("drums", I.snare(v, R, dur=0.2, buzz=True), t, 0.6, 0.15)


def build_music():
    b = Band()
    q = 0.5
    # 1 hook (0-4.77): a sneaky plucked vamp under the hammering, ends on a glock sting before the flash
    for k in range(4):
        t = 0.3 + k * 1.0
        b.add("bass", I.pluck(F(m("G2")), 0.7, R, dur=0.5, bright=0.2), t, 0.9)
        b.add("bass", I.pluck(F(m("D3")), 0.5, R, dur=0.4, bright=0.2), t + 0.5, 0.7)
    for n, t in [("D5", 4.15), ("G5", 4.4)]:
        b.add("glock", I.glock(F(m(n)), 0.6, R, dur=1.4), t, 1.0, 0.2)
    b.add("drums", I.cymbal(0.4, R, dur=1.6, bright=0.9), FLASH - 0.02, 0.6)
    # 2-5 (4.77-22.6): the theme twice (A, B) + A on the putts
    t0 = FLASH
    tune(b, t0, THEME, PROG, q)
    tune(b, t0 + 8, THEME_B, PROG_B, q)
    tune(b, t0 + 16, THEME[:1], PROG[:1], q, inst="fife", vel=0.55)   # 20.77-22.77: link into the chase
    b.add("glock", I.glock(F(m("G5")), 0.7, R, dur=1.6), PUTT_DROP, 0.8, 0.3)  # "in!" sparkle on the drop
    # 6-7 (22.6-30.2): faster chase on fife, tuba stabs
    tq = 0.4
    tune(b, 22.77, THEME, PROG, tq, inst="fife", vel=0.6)
    for k, n in enumerate(["G2", "D2", "G2", "D2", "C3", "G2", "D2", "G2"]):
        b.add("brass", I.brass(F(m(n)), 0.3, 0.55, R, kind="tuba"), 22.77 + k * 0.8, 0.8, -0.1)
    b.add("glock", I.glock(F(m("B5")), 0.6, R), FW_DENT, 0.8, 0.3)
    b.add("glock", I.glock(F(m("D6")), 0.6, R), FW_DENT + 0.2, 0.6, 0.3)
    # 8 (30.2-34.8): smug champion: lazy tuba walk + brushes (two bars)
    for k, n in enumerate(["G2", "B2", "D3", "E3", "C3", "B2", "A2", "D3"]):
        b.add("brass", I.brass(F(m(n)), 0.42, 0.6, R, kind="tuba"), 30.77 + k * 0.5, 0.9, -0.1)
        b.add("drums", I.brush(0.4, R, swish=k % 2 == 1), 30.77 + k * 0.5, 0.6, 0.2)
    for n, t in [("B4", 31.27), ("D5", 32.27), ("G5", 33.27), ("F#5", 33.77)]:
        b.add("glock", I.glock(F(m(n)), 0.5, R), t, 0.7, 0.2)
    # 9 (34.8-36.9): music drains away; dead stop on the gust
    b.add("pad", I.pad([F(m(n)) for n in ["E3", "B3", "G4"]], GUST - 34.8 + 0.3, 0.4, R, att=0.4, rel=0.25), 34.8, 0.8)
    # 10 (36.9-41.6): tension: low pad Em -> C -> B7, soft timpani pulses
    for (ch, t, d) in [("Em", 36.9, 1.6), ("C", 38.5, 1.6), ("B7", 40.1, 1.6)]:
        b.add("pad", I.pad([F(m(n)) for n in CHORDS[ch]], d + 0.4, 0.5, R, att=0.35, rel=0.5, warm=700), t, 0.9)
    for k in range(10):
        b.add("drums", I.timpani(F(m("E2")) if k < 6 else F(m("B1")), 0.35 + 0.04 * k, R, dur=1.2), 36.95 + k * 0.48, 0.8)
    # 11 (41.6-45.9): snare roll swells into the champion's swing, then the "wah-wah" when it sinks
    roll(b, 41.7, SWING_C - 0.02, 0.15, 0.75)
    b.add("drums", I.cymbal(0.6, R, dur=1.4), SWING_C, 0.6, -0.2)
    for k, n in enumerate(["G3", "F#3", "F3", "E3"]):
        d = 0.4 if k < 3 else 1.1
        b.add("brass", I.brass(F(m(n)), d, 0.7, R, kind="horn", scoop=-10, fall=-120 if k == 3 else 0.0), C_SPLASH + 0.25 + k * 0.42, 1.0)
    # 12 (45.9-50.7): timpani roll into the golfer's swing, then a rising brass line riding the ball to the green
    roll(b, 45.2, SWING_G - 0.02, 0.15, 0.8)
    b.add("drums", I.timpani(F(m("D2")), 0.8, R, dur=1.8), SWING_G, 0.9)
    for k, n in enumerate(["D4", "G4", "B4", "D5", "E5", "F#5", "G5"]):
        b.add("brass", I.brass(F(m(n)), 0.38, 0.55 + 0.04 * k, R, kind="horn"), SWING_G + 0.25 + k * 0.45, 0.9, 0.05)
    b.add("pad", I.pad([F(m(n)) for n in CHORDS["D"]], G_LAND - SWING_G, 0.45, R, att=1.5, rel=0.3), SWING_G, 0.7)
    # 13 (50.2-54.0): triumph: crash on the landing, the theme on brass, fast
    b.add("drums", I.cymbal(0.8, R, dur=2.4), G_LAND, 0.8)
    b.add("drums", I.timpani(F(m("G2")), 0.9, R), G_LAND, 0.9)
    tune(b, G_LAND + 0.4, THEME[:3], PROG[:3], 0.3, inst="brass", vel=0.7)
    b.add("brass", I.brass(F(m("G4")), 0.6, 0.75, R, kind="horn"), G_LAND + 0.4 + 3 * 1.2, 0.9)
    # 14 (54.0-58.0): slow motion: music box theme at half speed over a soft pad
    b.add("pad", I.pad([F(m(n)) for n in ["G3", "B3", "D4", "F#4"]], 4.2, 0.4, R, att=0.8, rel=0.6, warm=1100), 54.0, 0.8)
    tune(b, 54.05, THEME[:2], PROG[:2], 0.5, inst="musicbox", vel=0.55, bass=False, comp=False, brush=False)
    # 15 (58.0-64.6): reprise, light, under the hammering + stroll; button after the last blow
    tune(b, 58.1, THEME_B[:2] + THEME[2:3], PROG_B[:2] + PROG[2:3], 0.42, inst="glock", vel=0.5, brush=False)
    for n in CHORDS["G"]:
        b.add("comp", I.pluck(F(m(n)), 0.6, R, dur=1.4, bright=0.5), 63.45, 0.8, -0.1)
    b.add("glock", I.glock(F(m("G5")), 0.65, R, dur=1.6), 63.45, 0.9, 0.2)
    b.add("bass", I.pluck(F(m("G2")), 0.9, R, dur=1.2, bright=0.2), 63.45, 1.0)
    # band balance + room
    bal = {"melody": -2, "glock": -6, "bass": -1, "comp": -8, "drums": -6, "brass": -1, "pad": -9}
    mix = np.zeros((2, N))
    for k, x in b.tracks.items():
        mix += x * dbg(bal.get(k, -4))
    ir = make_ir(1.1, 7, hf=0.6)
    wet = convolve_st(mix, ir)[:, :N]
    out = mix + 0.18 * wet
    # dead stop on the gust (shot 9), back in with the tension at 36.9
    g = np.ones(N)
    a, z = ns(GUST - 0.02), ns(36.85)
    g[a:z] = 0.0
    g[ns(GUST - 0.25):a] = np.linspace(1, 0, a - ns(GUST - 0.25))
    out *= g
    out[:, -ns(0.6):] *= np.linspace(1, 0, ns(0.6))
    return out


# ============================================================ SFX
def thwack(r, big=1.0):
    d = 0.35
    t = tt(d)
    click = modal(d, [(2350, 1.0, 0.03), (3900, 0.6, 0.02), (6100, 0.3, 0.01)], r)
    body = np.exp(-t / 0.05) * np.sin(phase(180 * (1 + 0.5 * np.exp(-t / 0.008))))
    nz = bp(r.standard_normal(len(t)), 800, 7000, 1) * np.exp(-t / 0.006)
    return fades((click * 0.8 + body * 0.7 + nz * 1.2) * big, 0, 0.05)


def putt_click(r):
    d = 0.25
    t = tt(d)
    return fades(modal(d, [(1750, 1.0, 0.02), (2900, 0.5, 0.012)], r) + 0.4 * bp(r.standard_normal(len(t)), 1000, 5000, 1) * np.exp(-t / 0.004), 0, 0.04)


def ball_roll(dur, r, f=900):
    n = ns(dur)
    x = bp(r.standard_normal(n), f * 0.5, f * 2.2, 2) * (0.6 + 0.4 * np.sin(np.linspace(0, dur * 60, n)) ** 2)
    return x * np.linspace(1, 0.4, n) * 0.25


def cup_drop(r):
    d = 0.6
    t = tt(d)
    plunk = modal(d, [(620, 1.0, 0.05), (1180, 0.6, 0.03), (2050, 0.35, 0.02)], r)
    rat = G.rattle(0.35, r, density=22.0)
    out = np.zeros(len(t))
    out[:len(plunk)] += plunk
    out[ns(0.05):ns(0.05) + len(rat)] += 0.5 * rat[:len(out) - ns(0.05)]
    return fades(out, 0, 0.1)


def turf_thud(r, big=1.0):
    d = 0.3
    t = tt(d)
    low = np.exp(-t / 0.04) * np.sin(phase(95 * (1 + 0.6 * np.exp(-t / 0.01))))
    nz = lp(r.standard_normal(len(t)), 1200, 2) * np.exp(-t / 0.02)
    return fades((low + 0.6 * nz) * big, 0, 0.05)


def grass_step(r):
    d = 0.18
    t = tt(d)
    nz = bp(r.standard_normal(len(t)), 300, 3500, 1) * np.exp(-t / 0.03)
    thump = np.exp(-t / 0.025) * np.sin(phase(r.uniform(80, 110)))
    return fades(0.6 * nz + 0.7 * thump, 0, 0.03)


def ball_whistle(dur, r, f0=1600, f1=700):
    n = ns(dur)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / dur)
    x = bp(r.standard_normal(n), 400, 5000, 1) * 0.3 + 0.25 * np.sin(phase(f))
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return bp(x, 500, 4000, 1) * env


def build_sfx():
    """events: (name, t, mono-or-stereo audio, naive LU vs voice, pan). Beds are stereo at a fixed level."""
    ev = []
    E = lambda name, t, x, lu, p=0.0: ev.append((name, t, x, lu, p))
    # 1 hammer taps on the ball (small hammer: less post/sign, more tink)
    for k, tb in enumerate(BLOWS1):
        E("hammer tap", tb, hp(G.hammer_hit(R, 0.6), 250), -4 + (k % 3) * 0.5, -0.1)
    E("flash whoosh", FLASH - 0.18, G.whoosh(0.45, R, peak=0.4, f_lo=600, f_hi=4500), -8, 0.0)
    # 3 champion holds up the shiny ball: sparkle
    E("sparkle", 10.0, I.triangle(0.5, R, dur=1.2, f=2640), -12, 0.3)
    # 4 tee peg pushed in, ball set
    E("tee tap", 16.9, putt_click(R) * 0.5, -12, -0.2)
    # 5 putt: click, roll, drop
    E("putt click", PUTT, putt_click(R), -6, 0.0)
    E("ball roll", PUTT + 0.05, ball_roll(PUTT_DROP - PUTT - 0.05, R), -14, 0.0)
    E("cup drop", PUTT_DROP, cup_drop(R), -6, 0.0)
    # 6 the lumpy ball bumps along; the golfer patters after it
    for k in range(14):
        E("lumpy bump", 22.75 + k * 0.23, turf_thud(R, 0.35), -16, 0.3 - 0.04 * k)
    for k in range(16):
        E("grass step", 22.8 + k * 0.19, grass_step(R), -15, 0.2 - 0.03 * k)
    # 7 two balls land on the fairway, bounce, roll toward the lens
    E("land smooth", FW_SMOOTH, turf_thud(R), -8, 0.15)
    E("land dent", FW_DENT, turf_thud(R), -7, -0.15)
    E("bounce smooth", FW_SMOOTH + 0.55, turf_thud(R, 0.5), -12, 0.15)
    E("bounce dent", FW_DENT + 0.55, turf_thud(R, 0.5), -12, -0.15)
    E("roll dent", FW_DENT + 0.6, ball_roll(1.5, R, 700), -15, -0.1)
    # 8 polishing squeaks on the cup
    for k in range(7):
        E("polish squeak", 30.6 + k * 0.9, bp(G.creak(0.22, R, rate0=300, rate1=420, scale=2.5), 900, 5000), -16, 0.2)
    # 9 the gust
    E("gust", GUST - 0.25, G.whoosh(2.2, R, peak=0.15, f_lo=180, f_hi=1500, width=1.0, tail=0.6, air=0.4), -2, 0.0)
    # 11 champion: swing whoosh, thwack, ball whistle into the wind, distant splash
    E("swing whoosh", SWING_C - 0.25, G.whoosh(0.35, R, peak=0.7, f_lo=500, f_hi=3000), -9, 0.1)
    E("thwack", SWING_C, thwack(R), -3, 0.0)
    E("ball whistle", SWING_C + 0.1, ball_whistle(1.5, R, 1700, 600), -16, -0.1)
    E("splash", C_SPLASH, lp(G.splash_big(R), 3500), -9, -0.2)
    # 12 golfer: whoosh, crisp thwack, a long climbing whistle, soft landing
    E("swing whoosh", SWING_G - 0.25, G.whoosh(0.35, R, peak=0.7, f_lo=500, f_hi=3000), -9, 0.1)
    E("thwack", SWING_G, thwack(R, 1.1), -2, 0.0)
    E("ball whistle", SWING_G + 0.1, ball_whistle(2.6, R, 900, 1900), -15, 0.1)
    E("far landing", G_LAND, lp(turf_thud(R, 0.6), 900), -16, 0.0)
    # 13 crowd applause on the green
    env = np.interp(np.arange(ns(3.6)) / SR, [0, 0.25, 2.8, 3.6], [0, 1, 0.7, 0])
    E("applause", 50.6, G.applause(3.6, R, people=18, env=env), -9, 0.0)
    # 14 slow-motion air rushing past each ball
    for t0, d in SLOWMO:
        E("slowmo air", t0, G.whoosh(d, R, peak=0.5, f_lo=150, f_hi=900, width=1.0, tail=0.4, air=0.6), -12, 0.0)
    # 15 hammer blows on the steps + the golfer's stroll on stone
    for k, tb in enumerate(BLOWS15):
        E("hammer tap", tb, hp(G.hammer_hit(R, 0.7), 200), -5 + (k % 2) * 0.5, 0.1)
    for k in range(int(4.2 / 0.294)):
        E("stone step", 59.6 + k * 0.294, G.stroll_step(R, 0.3), -15, -0.5 + k * 0.07)
    # beds (stereo, fixed LU vs voice): links breeze + birds (1-8, 13), sea + strong wind + flags (9-12), morning birds (15)
    beds = []
    B = lambda name, t0, t1, x, lu: beds.append((name, t0, t1, x, lu))
    a, b = 0.0, shot_t(8)[1]
    B("links breeze", a, b, G.breeze(b - a, R, level=0.6, gust=0.12, bright=800), -26)
    B("birds", a, b, G.bird_chirps(b - a, R, density=0.35), -27)
    a, b = shot_t(9)[0], shot_t(12)[1]
    w = G.breeze(b - a, R, level=1.0, gust=0.3, bright=1200)
    env = np.interp(np.arange(w.shape[-1]) / SR + a, [a, GUST - 0.1, GUST + 0.3, 41.5, b], [0.35, 0.4, 1.0, 0.75, 0.5])
    B("sea wind", a, b, w * env, -19)
    B("sea", a, b, G.water_bed(b - a, R, close=0.4, slosh_rate=0.5), -23)
    fl = G.flag_flutter(41.6 - GUST, R)
    B("flag flutter", GUST, 41.6, fl, -24)
    a, b = shot_t(13)[0], shot_t(13)[1]
    B("green breeze", a, b, G.breeze(b - a, R, level=0.5), -27)
    a, b = shot_t(15)[0], DUR
    B("morning birds", a, b, G.bird_chirps(b - a, R, density=0.6), -24)
    return ev, beds


# ============================================================ mix
def speech_spans(words, merge=0.3):
    sp = []
    for w in words:
        if sp and w["s"] - sp[-1][1] < merge:
            sp[-1][1] = w["e"]
        else:
            sp.append([w["s"], w["e"]])
    return sp


def duck_curve(spans, depth=DUCK_DB, pre=0.08, post=0.12):
    g = np.zeros(N)
    for s, e in spans:
        g[max(0, ns(s - pre)):min(N, ns(e + post))] = 1.0
    k = ns(0.12)
    g = ndimage.uniform_filter1d(g, k)
    return dbg(depth * g)


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08):
    up = signal.resample_poly(x, 4, 1, axis=1)
    pk = np.max(np.abs(up), axis=0).reshape(-1, 4).max(axis=1)[: x.shape[1]]
    ceil = dbg(ceil_db)
    need = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    L = ns(look)
    need = ndimage.minimum_filter1d(need, 2 * L + 1)
    a = np.exp(-1.0 / (rel * SR))
    g = np.empty_like(need)
    cur = 1.0
    for i in range(len(need)):  # simple release smoothing
        cur = need[i] if need[i] < cur else need[i] + (cur - need[i]) * a
        g[i] = cur
    g = ndimage.uniform_filter1d(g, L)
    return x * np.minimum(g, need * 1.0 + 0.0 * g)


def main():
    v, vsr = read_wav(VOICE)
    assert vsr == SR, vsr
    v = st(v)[:, :N]
    if v.shape[1] < N:
        v = np.pad(v, ((0, 0), (0, N - v.shape[1])))
    words = json.load(open(WORDS, encoding="utf-8"))
    spans = speech_spans(words)
    sp_mask = np.zeros(N, bool)
    for s, e in spans:
        sp_mask[ns(s):ns(e)] = True
    vI = integrated(v[:, sp_mask])
    print(f"voice {vI:.1f} LUFS over speech")

    print("music...")
    mus = build_music()
    mus *= duck_curve(spans)
    # per-shot level vs the voice over that shot's speech, joined with 0.3 s ramps at the cuts
    gains = []
    for i in range(1, 16):
        a, b = ns(shot_t(i)[0]), ns(shot_t(i)[1])
        msk = sp_mask[a:b]
        if i == 9 or msk.sum() < ns(0.5):
            gains.append(None)
            continue
        dm = integrated(mus[:, a:b][:, msk]) - integrated(v[:, a:b][:, msk])
        gains.append(MUSIC_SHOT.get(i, MUSIC_LU) - dm)
    gains = [g if g is not None else (gains[k + 1] if k + 1 < len(gains) and gains[k + 1] is not None else gains[k - 1]) for k, g in enumerate(gains)]
    curve = np.zeros(N)
    for i in range(1, 16):
        curve[ns(shot_t(i)[0]):ns(shot_t(i)[1])] = gains[i - 1]
    curve[ns(shot_t(15)[1]):] = gains[-1]
    curve = ndimage.uniform_filter1d(curve, ns(0.3))
    mus *= dbg(curve)
    print("music shot gains dB:", [round(g, 1) for g in gains])

    print("sfx...")
    ev, beds = build_sfx()
    sfx = np.zeros((2, N))
    rows = []
    for name, t, x, lu, p in ev:
        x = np.asarray(x, float)
        xs = pan(x, p) if x.ndim == 1 else x
        lvl = momentary_max(xs) if xs.shape[1] > ns(0.4) else integrated(np.pad(xs, ((0, 0), (0, ns(0.4)))))
        lvl = momentary_max(np.pad(xs, ((0, 0), (0, max(0, ns(0.4) - xs.shape[1])))))
        gain = dbg(vI + lu + SFX_DB - lvl)
        place(sfx, xs, t, gain)
        rows.append((t, name, lu + SFX_DB))
    for name, t0, t1, x, lu in beds:
        xs = st(np.asarray(x, float))
        n = xs.shape[1]
        fi = min(ns(0.4), n // 4)
        xs[:, :fi] *= np.linspace(0, 1, fi)
        xs[:, -fi:] *= np.linspace(1, 0, fi)
        gain = dbg(vI + lu - integrated(xs))
        place(sfx, xs, t0, gain)
        rows.append((t0, f"[bed] {name} to {t1:.2f}", lu))

    mix = v + mus + sfx
    G0 = TARGET_LUFS - integrated(mix)
    mix *= dbg(G0)
    out = limiter(mix)
    tp = true_peak(out)
    I_ = integrated(out)
    print(f"master {I_:.2f} LUFS, true peak {tp:.2f} dBTP, gain {G0:+.2f} dB, {out.shape[1] / SR:.3f} s")
    write_wav(os.path.join(HERE, "mix.wav"), out)
    for k, x in [("voice", v), ("music", mus), ("sfx", sfx)]:
        write_wav(os.path.join(HERE, f"stem_{k}.wav"), x * dbg(G0))
    with open(os.path.join(HERE, "cues.md"), "w", encoding="utf-8") as fh:
        fh.write("# Golf short: sound cues\n\n")
        fh.write(f"Master {I_:.2f} LUFS integrated, true peak {tp:.2f} dBTP, {out.shape[1] / SR:.3f} s, 48 kHz stereo 24-bit.\n")
        fh.write(f"Voice {vI:.1f} LUFS over speech (unchanged); music {MUSIC_LU:+.0f} LU vs voice after a {DUCK_DB:.0f} dB duck; "
                 f"SFX events = naive level {SFX_DB:+.0f} dB.\n\n| t (s) | event | LU vs voice |\n|---|---|---|\n")
        for t, name, lu in sorted(rows):
            fh.write(f"| {t:.2f} | {name} | {lu:+.1f} |\n")


if __name__ == "__main__":
    main()
