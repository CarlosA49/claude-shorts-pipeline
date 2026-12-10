"""Compose clips and camera shots into baked per-frame keyframes (the single source of motion for every renderer).

A character track is a list of layers: {"clip": name|callable, "start": s, "end": s, "weight": w, "args": {...}, "fade": s}
Travel is keyed on the armature object: list of (t, (x, y, z), yaw_deg) waypoints, eased between.
Shots: [{"name", "start", "end", "cam": [(t_local, pos, target, lens_mm), ...]}]; hard cuts at shot starts.
Everything is baked at BAKE_FPS (60) so 30 fps renders sample every second key and 60 fps renders every key;
the glTF export carries the same samples, so three.js reproduces Blender's motion exactly at frame times.
"""
import bpy, math
from mathutils import Vector, Euler, Matrix, Quaternion
from . import clips as C

BAKE_FPS = 60


def _lerp(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b))


def _interp(keys, t):
    """keys: list of (t, value_tuple); eased interpolation, clamped."""
    if t <= keys[0][0]:
        return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1:
            return _lerp(v0, v1, C.ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]


def travel_at(travel, t):
    """Waypoints (t, (x, y, z), yaw_deg[, mode]) -> (pos, yaw) at time t. mode describes how the key is ARRIVED at:
    "ease" (default, the PoC behaviour), "lin" (constant speed) or "cut" (step: hold the previous value until this
    key's time, for teleports between sets). Legacy 3-entry lists take the unchanged PoC code path."""
    if all(len(k) == 3 for k in travel):
        return _interp([(k[0], k[1]) for k in travel], t), _interp([(k[0], (k[2],)) for k in travel], t)[0]
    if t < travel[0][0]:
        return travel[0][1], travel[0][2]
    i = 0
    for n, k in enumerate(travel):
        if k[0] <= t:
            i = n
        else:
            break
    a = travel[i]
    if i == len(travel) - 1:
        return a[1], a[2]
    b = travel[i + 1]
    mode = b[3] if len(b) > 3 else "ease"
    if mode == "cut":
        return a[1], a[2]
    k = (t - a[0]) / max(1e-6, b[0] - a[0])
    if mode != "lin":
        k = C.ease(k)
    return _lerp(a[1], b[1], k), a[2] + (b[2] - a[2]) * k


def pose_at(layers, t):
    pose = {}
    for L in layers:
        if not (L["start"] <= t < L.get("end", 1e9)):
            continue
        fn = L["clip"] if callable(L["clip"]) else C.LIBRARY[L["clip"]]
        local = t - L["start"]
        if L.get("loop"):
            local %= C.LIBRARY_LENGTH.get(L["clip"], 1e9)
        w = L.get("weight", 1.0)
        f = L.get("fade", 0.0)
        if f:
            w *= min(1.0, local / f, (L.get("end", 1e9) - t) / f)
        for bone, ch in fn(local, **L.get("args", {})).items():
            dst = pose.setdefault(bone, {})
            for k, v in ch.items():
                rest = (1, 1, 1) if k == "scale" else (0, 0, 0)
                base = dst.get(k, rest)
                dst[k] = _lerp(base, v, w) if L.get("blend", True) else v
    return pose


def bake_character(arm, layers, travel, duration, faces=None):
    """faces: list of (t, face_name) switches for decal planes named <arm>_face_<name>."""
    n = int(round(duration * BAKE_FPS)) + 1
    face_objs = {o.name.split("_face_")[1]: o for o in arm.children if "_face_" in o.name}
    for i in range(n):
        t = i / BAKE_FPS
        frame = i + 1
        pose = pose_at(layers, t)
        for pb in arm.pose.bones:
            ch = pose.get(pb.name, {})
            r = ch.get("rot", (0, 0, 0))
            pb.rotation_euler = (r[0], r[2], r[1])  # clip (swing, side, yaw) -> bone (X, Z, Y): bones point +Z, so bone Y is the vertical axis
            pb.location = ch.get("loc", (0, 0, 0))
            pb.scale = ch.get("scale", (1, 1, 1))
            pb.keyframe_insert("rotation_euler", frame=frame)
            pb.keyframe_insert("location", frame=frame)
            pb.keyframe_insert("scale", frame=frame)
        pos, yaw = travel_at(travel, t)
        arm.location = pos
        arm.rotation_euler = (0, 0, math.radians(yaw))
        arm.keyframe_insert("location", frame=frame)
        arm.keyframe_insert("rotation_euler", frame=frame)
        if faces and face_objs:
            cur = [f for (ft, f) in faces if ft <= t]
            cur = cur[-1] if cur else faces[0][1]
            for name, o in face_objs.items():
                s = 1.0 if name == cur else 0.001
                o.scale = (s, s, s)
                o.keyframe_insert("scale", frame=frame)
    _linearize(arm)
    for o in face_objs.values():
        _linearize(o, constant=True)


def bake_character_sparse(arm, layers, travel, duration, faces=None):
    """Same result as bake_character, but keys are written only where a channel changes (boundaries of constant runs),
    which is identical under linear interpolation and 5-10x faster for a long timeline with parked actors."""
    n = int(round(duration * BAKE_FPS)) + 1
    face_objs = {o.name.split("_face_")[1]: o for o in arm.children if "_face_" in o.name}
    bones = [pb.name for pb in arm.pose.bones]
    series = {b: {"rotation_euler": [], "location": [], "scale": []} for b in bones}
    obj_loc, obj_rot = [], []
    face_scale = {k: [] for k in face_objs}
    for i in range(n):
        t = i / BAKE_FPS
        pose = pose_at(layers, t)
        for b in bones:
            ch = pose.get(b, {})
            r = ch.get("rot", (0, 0, 0))
            series[b]["rotation_euler"].append((r[0], r[2], r[1]))
            series[b]["location"].append(tuple(ch.get("loc", (0, 0, 0))))
            series[b]["scale"].append(tuple(ch.get("scale", (1, 1, 1))))
        pos, yaw = travel_at(travel, t)
        obj_loc.append(tuple(pos))
        obj_rot.append((0, 0, math.radians(yaw)))
        if faces and face_objs:
            cur = [f for (ft, f) in faces if ft <= t]
            cur = cur[-1] if cur else faces[0][1]
            for name in face_objs:
                face_scale[name].append((1.0 if name == cur else 0.001,) * 3)

    def write(obj, path, vals):
        last = len(vals) - 1
        for i, v in enumerate(vals):
            if 0 < i < last and v == vals[i - 1] and v == vals[i + 1]:
                continue
            setattr(obj, path, v)
            obj.keyframe_insert(path, frame=i + 1)

    for pb in arm.pose.bones:
        for path in ("rotation_euler", "location", "scale"):
            write(pb, path, series[pb.name][path])
    write(arm, "location", obj_loc)
    write(arm, "rotation_euler", obj_rot)
    for name, o in face_objs.items():
        write(o, "scale", face_scale[name])
    _linearize(arm)
    for o in face_objs.values():
        _linearize(o, constant=True)


def _frame(t):
    return int(round(t * BAKE_FPS)) + 1


def bake_toggle(obj, spans, duration, visible=None):
    """Show/hide an object by scale (glTF cannot animate visibility). spans: [(t0, t1), ...] when it is visible.
    Hidden = scale 0.001. Keys are step-like (two keys one bake frame apart)."""
    vis = visible or tuple(obj.scale)
    hid = (0.001, 0.001, 0.001)
    last = _frame(duration)
    pts = [(1, hid)]
    for (t0, t1) in spans:
        f0, f1 = _frame(t0), _frame(t1)
        pts += [(max(1, f0 - 1), hid), (f0, vis), (max(f0, f1 - 1), vis), (f1, hid)]
    pts.append((last, pts[-1][1]))
    seen = {}
    for f, v in pts:
        seen[f] = v  # later wins
    for f in sorted(seen):
        obj.scale = seen[f]
        obj.keyframe_insert("scale", frame=f)
    _linearize(obj)


class Props:
    """Keyed motion for loose objects. add(obj, t, loc=, rot=, scale=, mode=) records a key (mode "lin", "ease" or "cut"
    describes how it is arrived at); bake(duration) writes one keyframe per bake frame only while a value changes."""

    def __init__(self):
        self.k = {}

    def add(self, obj, t, loc=None, rot=None, scale=None, mode="lin"):
        ks = self.k.setdefault(obj, [])
        if not ks:  # rest state at t = 0 first
            ks.append((0.0, {"loc": tuple(obj.location), "rot": tuple(obj.rotation_euler), "scale": tuple(obj.scale)}, "lin"))
        prev = ks[-1][1]
        st = {"loc": tuple(loc) if loc is not None else prev["loc"], "rot": tuple(rot) if rot is not None else prev["rot"],
              "scale": (tuple(scale) if hasattr(scale, "__len__") else (scale,) * 3) if scale is not None else prev["scale"]}
        ks.append((t, st, mode))

    def hide(self, obj, t):
        self.add(obj, t, scale=0.001, mode="cut")

    def show(self, obj, t, scale=1.0):
        self.add(obj, t, scale=scale, mode="cut")

    def bake(self, duration):
        last = _frame(duration)
        for obj, ks in self.k.items():
            ks = sorted(ks, key=lambda x: x[0])
            frames = {}

            def put(f, st):
                frames[f] = st
            put(1, ks[0][1])
            for (ta, va, _), (tb, vb, mode) in zip(ks, ks[1:]):
                fa, fb = _frame(ta), _frame(tb)
                put(fa, va)
                if mode == "cut":
                    put(max(fa, fb - 1), va)
                    put(fb, vb)
                elif va == vb or fb <= fa + 1:
                    put(fb, vb)
                else:
                    for f in range(fa + 1, fb + 1):
                        u = (f - fa) / (fb - fa)
                        if mode == "ease":
                            u = C.ease(u)
                        put(f, {c: _lerp(va[c], vb[c], u) for c in ("loc", "rot", "scale")})
            put(last, ks[-1][1])
            for f in sorted(frames):
                st = frames[f]
                obj.location, obj.rotation_euler, obj.scale = st["loc"], st["rot"], st["scale"]
                obj.keyframe_insert("location", frame=f)
                obj.keyframe_insert("rotation_euler", frame=f)
                obj.keyframe_insert("scale", frame=f)
            _linearize(obj)


def _fcurves(obj):
    ad = obj.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    if hasattr(act, "fcurves") and len(getattr(act, "fcurves", [])):
        return list(act.fcurves)
    out = []  # Blender 4.4+ layered actions
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for cb in strip.channelbags:
                out.extend(cb.fcurves)
    return out


def _linearize(obj, constant=False):
    for fc in _fcurves(obj):
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT" if constant else "LINEAR"


def look_at_quat(pos, target):
    d = Vector(target) - Vector(pos)
    return d.to_track_quat("-Z", "Y")


def bake_camera(cam, shots, duration, sensor=36.0):
    """One camera; hard cuts are two keys one bake-frame apart (render frames never fall between them)."""
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = sensor
    cam.rotation_mode = "QUATERNION"
    n = int(round(duration * BAKE_FPS)) + 1
    for i in range(n):
        t = i / BAKE_FPS
        shot = next((s for s in shots if s["start"] <= t < s["end"]), shots[-1])
        lt = t - shot["start"]
        keys = shot["cam"]
        pos = _interp([(k[0], k[1]) for k in keys], lt)
        tgt = _interp([(k[0], k[2]) for k in keys], lt)
        lens = _interp([(k[0], (k[3],)) for k in keys], lt)[0]
        q = look_at_quat(pos, tgt)
        if any(len(k) > 4 for k in keys):  # optional 5th entry: roll in degrees (dutch tilt)
            roll = _interp([(k[0], (k[4] if len(k) > 4 else 0.0,)) for k in keys], lt)[0]
            if roll:
                q = q @ Quaternion((0, 0, 1), math.radians(roll))
        if shot.get("shake"):  # handheld: (position amplitude m, rotation amplitude deg, frequency Hz, seed)
            amp, ramp, fr, seed = shot["shake"]
            n1 = [math.sin(t * fr * 6.283 * (1 + 0.37 * j) + seed * 1.7 + j * 2.1) * (1 - 0.3 * j) for j in range(3)]
            n2 = [math.sin(t * fr * 6.283 * (0.8 + 0.41 * j) + seed * 2.3 + j * 1.3) for j in range(3)]
            pos = Vector(pos) + Vector(n1) * amp
            q = q @ Euler((math.radians(ramp * n2[0]), math.radians(ramp * n2[1]), math.radians(ramp * n2[2] * 0.6))).to_quaternion()
        cam.location = pos
        cam.rotation_quaternion = q
        cam.data.lens = lens
        cam.keyframe_insert("location", frame=i + 1)
        cam.keyframe_insert("rotation_quaternion", frame=i + 1)
        cam.data.keyframe_insert("lens", frame=i + 1)
    _linearize(cam)
