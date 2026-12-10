"""Reusable animation clips for the blocky rig. Pure functions of local time t (seconds) -> pose dict.

pose = {bone: {"rot": (x, y, z) radians, "loc": (x, y, z) metres, "scale": (x, y, z)}}; missing keys = rest.
Rotation channels: (swing, side, yaw). swing = forward/back about the side axis; side = out to the side;
yaw = twist about the vertical (bone) axis. timeline.py maps them onto the bone's X, Z, Y.
Clips are frame-rate independent; timeline.py samples them at whatever fps the shot is rendered at, and
mixes them (later layers override earlier ones per bone and channel, with a weight for blends).
"""
import math

TAU = 2 * math.pi


def ease(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def idle(t):
    b = math.sin(t * TAU / 2.4)
    return {"Torso": {"rot": (0.02 * b, 0, 0)}, "Head": {"rot": (-0.03 * b, 0, 0)},
            "ArmL": {"rot": (0.04 * b, -0.05, 0)}, "ArmR": {"rot": (-0.04 * b, 0.05, 0)}}


def walk(t, cycle=0.62, swing=0.6):
    p = math.sin(t * TAU / cycle)
    bob = abs(math.sin(t * TAU / cycle)) * 0.04
    return {"Hips": {"loc": (0, 0, bob)}, "LegL": {"rot": (swing * p, 0, 0)}, "LegR": {"rot": (-swing * p, 0, 0)},
            "ArmL": {"rot": (-swing * 0.8 * p, 0, 0)}, "ArmR": {"rot": (swing * 0.8 * p, 0, 0)},
            "Torso": {"rot": (0, 0, 0.06 * p)}}


def waddle(t, cycle=0.9):
    """Walk with huge shoes: legs wide, body rolls side to side."""
    p = math.sin(t * TAU / cycle)
    return {"Hips": {"rot": (0, 0.18 * p, 0), "loc": (0, 0, abs(p) * 0.06)},
            "LegL": {"rot": (0.25 * p, -0.25, 0)}, "LegR": {"rot": (-0.25 * p, 0.25, 0)},
            "ArmL": {"rot": (0, -0.9 - 0.2 * p, 0)}, "ArmR": {"rot": (0, 0.9 - 0.2 * p, 0)},
            "Head": {"rot": (0, -0.1 * p, 0)}}


def look_around(t, dur=1.6):
    """Head turns left, right, back to front over dur seconds; shoulders follow a little."""
    k = t / dur
    yaw = 0.7 * math.sin(min(1, k) * TAU) * (1 - ease(k * 1.2 - 0.2))
    return {"Head": {"rot": (0, 0, yaw)}, "Torso": {"rot": (0, 0, yaw * 0.25)}}


def shrug(t, dur=0.9):
    """Palms-out 'not me': arms out to the side, head tilts; holds, then relaxes."""
    k = ease(t / 0.25) * (1 - ease((t - dur + 0.25) / 0.25))
    return {"ArmL": {"rot": (-0.35 * k, -0.75 * k, 0)}, "ArmR": {"rot": (-0.35 * k, 0.75 * k, 0)},
            "Head": {"rot": (0, 0.22 * k, 0)}, "Torso": {"loc": (0, 0, 0.02 * k)}}


def point(t, dur=1.2, side="R"):
    """Point forward-ish (at 'the dog') with one arm."""
    k = ease(t / 0.2) * (1 - ease((t - dur + 0.25) / 0.25))
    arm = "Arm" + side
    sgn = 1 if side == "R" else -1
    return {arm: {"rot": (-1.45 * k, 0.15 * sgn * k, 0)}, "Torso": {"rot": (0, 0, -0.25 * sgn * k)},
            "Head": {"rot": (0, 0, -0.35 * sgn * k)}}


def startle(t, dur=0.35):
    """Small hop and arms up when something surprising happens."""
    k = math.sin(min(1, t / dur) * math.pi)
    return {"Root": {"loc": (0, 0, 0.12 * k)}, "ArmL": {"rot": (-0.6 * k, -0.5 * k, 0)}, "ArmR": {"rot": (-0.6 * k, 0.5 * k, 0)}}


def shoe_grow(t, s0, s1, dur=0.45):
    """Springy scale from s0 to s1 with overshoot (the 'boing'), for ShoeL and ShoeR."""
    k = min(1.0, max(0.0, t / dur))
    over = math.sin(k * math.pi * 2.5) * math.exp(-4.5 * k) * 0.35
    s = s0 + (s1 - s0) * (ease(k) + over * (1 if t > 0 else 0))
    sc = (s, s, s * 0.85 + 0.15)
    return {"ShoeL": {"scale": sc}, "ShoeR": {"scale": sc}}


# ----------------------------------------------------------------------------------------------------------------------
# Track B additions (2026-12-05). Sign conventions (checked against the PoC clips): a limb that hangs below its pivot
# swings FORWARD with a negative swing; parts above a pivot (torso, head) lean forward with a POSITIVE swing and look
# up with a negative one; arm side + moves ArmR outwards (ArmL outwards is negative); yaw + turns counter-clockwise
# seen from above (the face turns to screen right for a character facing the camera). For non-Root bones the local
# Y axis is vertical, so "loc" is (x, up, back-to-front reversed): use (0, up, 0).
# ----------------------------------------------------------------------------------------------------------------------
def track(keys):
    """Piecewise eased scalar curve from [(t, value), ...] (clamped outside)."""
    def f(t):
        if t <= keys[0][0]:
            return keys[0][1]
        for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
            if t <= t1:
                return v0 + (v1 - v0) * ease((t - t0) / max(1e-6, t1 - t0))
        return keys[-1][1]
    return f


def spring(t, dur=0.4):
    """0 -> 1 with a springy overshoot (the 'boing' of shoe_grow, as a plain curve)."""
    k = min(1.0, max(0.0, t / dur))
    return ease(k) + math.sin(k * math.pi * 2.5) * math.exp(-4.5 * k) * 0.35 * (1 if t > 0 else 0)


def _env(t, dur, a=0.2, b=0.2):
    """Ramp up over a, hold, ramp down over b (dur = end)."""
    return ease(t / a) * (1 - ease((t - dur + b) / b))


def run(t, cycle=0.4):
    p = math.sin(t * TAU / cycle)
    return {"Hips": {"loc": (0, abs(p) * 0.05, 0)}, "Torso": {"rot": (0.2, 0, 0.1 * p)},
            "LegL": {"rot": (1.0 * p, 0, 0)}, "LegR": {"rot": (-1.0 * p, 0, 0)},
            "ArmL": {"rot": (-1.1 * p, -0.15, 0)}, "ArmR": {"rot": (1.1 * p, 0.15, 0)}, "Head": {"rot": (-0.12, 0, 0)}}


def shove(t, dur=0.7):
    k = _env(t, dur, 0.18, 0.2)
    return {"ArmL": {"rot": (-1.5 * k, 0, 0)}, "ArmR": {"rot": (-1.5 * k, 0, 0)}, "Torso": {"rot": (0.35 * k, 0, 0)},
            "Head": {"rot": (0.1 * k, 0, 0)}}


def nod(t, dur=1.0, period=0.45, amp=0.32):
    k = _env(t, dur, 0.1, 0.15)
    return {"Head": {"rot": (amp * k * (0.5 - 0.5 * math.cos(t * TAU / period)), 0, 0)}}


def wave(t, dur=1.2):
    k = _env(t, dur, 0.2, 0.2)
    return {"ArmR": {"rot": (0, 2.45 * k + 0.35 * k * math.sin(t * TAU / 0.38), 0)}, "Head": {"rot": (0, 0.1 * k, 0)}}


def hand_out(t, dur=3.0, sw=-1.5, side="R"):
    k = _env(t, dur, 0.25, 0.25)
    return {"Arm" + side: {"rot": (sw * k, (0.1 if side == "R" else -0.1) * k, 0)}, "Head": {"rot": (0.1 * k, 0, 0)}}


def look_up(t, dur=1.0):
    k = _env(t, dur, 0.18, 0.15)
    return {"Head": {"rot": (-0.65 * k, 0, 0)}, "Torso": {"rot": (-0.1 * k, 0, 0)}}


def lie(t, dur=1e9):
    """Lying on the back, head toward +Y of the armature (feet at the armature origin). Static, slow breathing."""
    b = math.sin(t * TAU / 3.0)
    return {"Root": {"rot": (-math.pi / 2, 0, 0)}, "Torso": {"rot": (0.012 * b, 0, 0)},
            "ArmL": {"rot": (0, -0.12, 0)}, "ArmR": {"rot": (0, 0.12, 0)}}


def wake_sit(t, dur=0.35):
    """From lying to sitting up fast (layer over lie)."""
    k = ease(t / dur)
    return {"Torso": {"rot": (1.35 * k, 0, 0)}, "Head": {"rot": (-0.5 * k, 0, 0)}, "ArmL": {"rot": (-0.8 * k, -0.4 * k, 0)},
            "ArmR": {"rot": (-0.8 * k, 0.4 * k, 0)}}


def skid(t, dur=0.6):
    k = _env(t, dur, 0.1, 0.25)
    return {"Torso": {"rot": (-0.28 * k, 0, 0)}, "LegL": {"rot": (-0.5 * k, -0.25 * k, 0)}, "LegR": {"rot": (0.4 * k, 0.25 * k, 0)},
            "ArmL": {"rot": (-0.3 * k, -1.25 * k, 0)}, "ArmR": {"rot": (-0.3 * k, 1.25 * k, 0)}, "Head": {"rot": (-0.15 * k, 0, 0)}}


def hug_arm(t, dur=5.0, side="R"):
    """Theo holds on to a parent's arm: near arm reaches in, head leans."""
    k = _env(t, dur, 0.3, 0.2)
    sgn = 1 if side == "R" else -1
    arm = "Arm" + side
    return {arm: {"rot": (-0.9 * k, 0.55 * sgn * k, 0)}, "Torso": {"rot": (0.05 * k, 0, 0)}}


def sit(t, drop=0.15, kick=0.0, dur=1e9):
    """Sitting on a chair: hips lowered, legs forward. kick > 0 swings the legs alternately."""
    p = math.sin(t * TAU / 0.7) * kick
    return {"Hips": {"loc": (0, -drop, 0)}, "LegL": {"rot": (-1.5 + p, 0, 0)}, "LegR": {"rot": (-1.5 - p, 0, 0)},
            "ArmL": {"rot": (-0.45, -0.1, 0)}, "ArmR": {"rot": (-0.45, 0.1, 0)}}


def stir(t, dur=1e9, cycle=0.8):
    p = t * TAU / cycle
    return {"ArmR": {"rot": (-1.45 + 0.12 * math.cos(p), 0.12 * math.sin(p), 0)}, "ArmL": {"rot": (-0.5, -0.1, 0)},
            "Torso": {"rot": (0.05, 0, 0.05 * math.sin(p))}}


def finger_up(t, dur=2.0, side="R"):
    k = _env(t, dur, 0.25, 0.2)
    sgn = 1 if side == "R" else -1
    return {"Arm" + side: {"rot": (-2.85 * k, 0.12 * sgn * k, 0)}, "Head": {"rot": (-0.05 * k, 0, 0.0)}}


def jab(t, dur=1.5, side="R", out=0.3):
    k = _env(t, dur, 0.15, 0.2)
    sgn = 1 if side == "R" else -1
    return {"Arm" + side: {"rot": (-1.5 * k + 0.18 * k * math.sin(t * TAU / 0.3), out * sgn * k, 0)},
            "Torso": {"rot": (0.08 * k, 0, -0.2 * sgn * k)}, "Head": {"rot": (0, 0, -0.25 * sgn * k)}}


def cover_face(t, dur=2.0):
    k = _env(t, dur, 0.2, 0.2)
    return {"ArmL": {"rot": (-2.55 * k, 0.5 * k, 0)}, "ArmR": {"rot": (-2.55 * k, -0.5 * k, 0)}, "Head": {"rot": (0.1 * k, 0, 0)}}


def sorry(t, dur=1.0):
    """Head drops, holds, then lifts."""
    f = track([(0, 0.0), (0.3, 0.7), (dur * 0.55, 0.7), (dur, -0.05)])
    return {"Head": {"rot": (f(t), 0, 0)}, "Torso": {"rot": (0.12 * ease(t / 0.3), 0, 0)}}


def tilt_head(t, dur=1.5):
    k = _env(t, dur, 0.25, 0.25)
    return {"Head": {"rot": (-0.05 * k, 0.28 * k, 0.0)}}


def glance_back(t, dur=1.0, yaw=1.3):
    k = _env(t, dur, 0.18, 0.2)
    return {"Head": {"rot": (0, 0, yaw * k)}, "Torso": {"rot": (0, 0, 0.45 * k)}}


def pale_freeze(t, dur=1e9):
    return {"ArmL": {"rot": (-0.25, -0.2, 0)}, "ArmR": {"rot": (-0.25, 0.2, 0)}}


def tremble(t, dur=1e9, amp=0.03):
    return {"Torso": {"rot": (0, 0, amp * math.sin(t * TAU / 0.09))}}


# ---- Book rig clips (bones Root, Body, LegL, LegR, ArmL, ArmR, FlapT; see kit/book.py) ---------------------------------
B_LEG_H, B_H, B_T = 0.20, 0.52, 0.12


def book_pose(u=1.0, legs=1.0, tilt=0.0, roll=0.0, lift=0.0, flap=0.0, arms=(0.0, 0.0), arms_side=(0.0, 0.0), leg_swing=(0.0, 0.0)):
    """u: 0 lying cover-up on the floor, 1 standing. legs: leg scale 0..1 (the body sinks to the floor as they shrink).
    tilt: lean (+ forward, - back). roll: side lean. arms: swing of (L, R) page-hands; arms_side: out to the side."""
    drop = -(1 - u) * (B_LEG_H + B_H / 2 - B_T / 2) - u * (1 - legs) * B_LEG_H + lift
    ls = max(legs, 0.001)
    return {"Body": {"rot": (-(math.pi / 2) * (1 - u) + tilt, roll, 0), "loc": (0, drop, 0)},
            "LegL": {"rot": (leg_swing[0], 0, 0), "scale": (ls, ls, ls)}, "LegR": {"rot": (leg_swing[1], 0, 0), "scale": (ls, ls, ls)},
            "ArmL": {"rot": (arms[0], arms_side[0], 0)}, "ArmR": {"rot": (arms[1], arms_side[1], 0)}, "FlapT": {"rot": (flap, 0, 0)}}


def book_idle(t):
    b = math.sin(t * TAU / 2.0)
    return book_pose(roll=0.015 * b, flap=0.05 * b, arms_side=(-0.05, 0.05))


def book_walk(t, cycle=0.55):
    p = math.sin(t * TAU / cycle)
    d = book_pose(roll=0.07 * p, lift=abs(p) * 0.02, leg_swing=(0.7 * p, -0.7 * p), arms=(-0.5 * p, 0.5 * p), arms_side=(-0.15, 0.15), flap=0.06 * p)
    return d


def book_stomp(t, cycle=0.42):
    p = math.sin(t * TAU / cycle)
    q = math.sin(t * TAU / cycle * 2.5)
    return book_pose(roll=0.06 * p, tilt=0.12, lift=abs(p) * 0.035, leg_swing=(-0.95 * p, 0.95 * p),
                     arms=(-0.35, -0.35), arms_side=(-0.55 - 0.45 * q, 0.55 + 0.45 * q), flap=0.55 * math.sin(t * TAU / cycle * 3))


def book_flap(t, cycle=0.12):
    q = math.sin(t * TAU / cycle)
    return {"ArmL": {"rot": (-0.2, -0.6 - 0.5 * q, 0)}, "ArmR": {"rot": (-0.2, 0.6 + 0.5 * q, 0)}, "FlapT": {"rot": (0.6 * q, 0, 0)}}


def book_wobble(t, dur=1.0):
    k = math.exp(-3.0 * t)
    return {"Body": {"rot": (0, 0.18 * k * math.sin(t * TAU / 0.35), 0)}}


def book_wave(t, dur=1.2):
    k = _env(t, dur, 0.2, 0.2)
    return {"ArmR": {"rot": (0, 2.3 * k + 0.35 * k * math.sin(t * TAU / 0.4), 0)}}


def book_nod(t, dur=1.2, period=0.5):
    k = _env(t, dur, 0.1, 0.2)
    return {"Body": {"rot": (0.3 * k * (0.5 - 0.5 * math.cos(t * TAU / period)), 0, 0)}}


def book_kick(t, dur=1e9, cycle=0.34):
    p = math.sin(t * TAU / cycle)
    return {"LegL": {"rot": (-0.9 * p, 0, 0)}, "LegR": {"rot": (0.9 * p, 0, 0)}}


def book_climb(t, cycle=0.3):
    p = math.sin(t * TAU / cycle)
    return book_pose(tilt=0.15, leg_swing=(0.9 * p, -0.9 * p), arms=(-2.2 + 0.5 * p, -2.2 - 0.5 * p), arms_side=(-0.2, 0.2))


def book_hold_finger(t, dur=5.0, side="R"):
    k = _env(t, dur, 0.25, 0.2)
    return {"Arm" + side: {"rot": (-0.7 * k, (0.3 if side == "R" else -0.3) * k, 0)}}


def book_freeze(t, dur=1e9):
    return book_pose(leg_swing=(-0.5, 0.45), arms=(0.25, -0.25), arms_side=(-0.3, 0.3))


def book_head_tilt(t, dur=1.5):
    k = _env(t, dur, 0.4, 0.2)
    return {"Body": {"rot": (0, 0.28 * k, 0)}}


def book_step(t, cycle=1.4, swing=0.55):
    """Slow heavy step (giant)."""
    p = math.sin(t * TAU / cycle)
    return book_pose(roll=0.03 * p, lift=abs(p) * 0.01, leg_swing=(swing * p, -swing * p), arms=(-0.1, -0.1), arms_side=(-0.2, 0.2))


def book_turn(t, dur=0.5):
    return {}


def book_scale(s):
    """Constant Root scale layer."""
    return lambda t: {"Root": {"scale": (s, s, s)}}


LIBRARY = {"idle": idle, "walk": walk, "waddle": waddle, "look_around": look_around, "shrug": shrug,
           "point": point, "startle": startle}
LIBRARY_LENGTH = {"idle": 2.4, "walk": 1.24, "waddle": 1.8, "look_around": 1.6, "shrug": 0.9, "point": 1.2, "startle": 0.35}
LIBRARY.update({"run": run, "shove": shove, "nod": nod, "wave": wave, "hand_out": hand_out, "look_up": look_up, "lie": lie,
                "wake_sit": wake_sit, "skid": skid, "hug_arm": hug_arm, "sit": sit, "stir": stir, "finger_up": finger_up,
                "jab": jab, "cover_face": cover_face, "sorry": sorry, "tilt_head": tilt_head, "glance_back": glance_back,
                "pale_freeze": pale_freeze, "tremble": tremble,
                "book_idle": book_idle, "book_walk": book_walk, "book_stomp": book_stomp, "book_flap": book_flap,
                "book_wobble": book_wobble, "book_wave": book_wave, "book_nod": book_nod, "book_kick": book_kick,
                "book_climb": book_climb, "book_hold_finger": book_hold_finger, "book_freeze": book_freeze,
                "book_head_tilt": book_head_tilt, "book_step": book_step})
LIBRARY_LENGTH.update({"run": 0.4, "book_idle": 2.0, "book_walk": 0.55, "book_stomp": 0.42, "book_flap": 0.12, "book_climb": 0.3,
                       "book_kick": 0.34, "book_step": 1.4, "stir": 0.8})
