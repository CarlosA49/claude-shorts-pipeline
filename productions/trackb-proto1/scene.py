"""Track B prototype "The Late Book" (original): build the Blender scene from the kit, bake the timeline, export for three.js.

blender -b --factory-startup --python productions/trackb-proto1/scene.py -- [--save] [--export] [--check] [--frames A-B]
Writes public/trackb-proto1/scene.glb + camera.json (+ productions/trackb-proto1/shots_30.json / shots_60.json).
Every shot starts on a word start of voice/words.json (anchor phrase, snapped to the 30 fps grid), so a cut is on the same
frame at 30 and 60 fps. All five sets live in one scene 20 m apart (KIT, HALL, BED, LIBI, LIBE); the camera teleports
between them with hard cuts and each shot carries its own lighting "look" (world colour, sun colour/direction/energy).
Route: three.js only (the per-shot looks are applied in src/videos/trackb/TrackB.tsx, not in Blender).
"""
import bpy, sys, os, json, math, time
from mathutils import Matrix, Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "blender"))
from kit import rig, book as bookrig, clips as C, env, props as P, fx, timeline as TL  # noqa: E402
from forma_bridge import import_glb  # noqa: E402  (Forma GLBs: productions/trackb-proto1/forma/out)

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
FPS = 30
FRAMES = 2509  # last word ends 83.031 s + 0.6 s hold = 83.63 s
DURATION = FRAMES / FPS

# ---- words and anchors ------------------------------------------------------------------------------------------------
WORDS = json.load(open(os.path.join(HERE, "voice", "words.json"), encoding="utf-8"))
TOK = []
for _i, _w in enumerate(WORDS):
    for _t in _w["w"].lower().replace("-", " ").split():
        _t = "".join(ch for ch in _t if ch.isalnum() or ch == "'")
        if _t:
            TOK.append((_t, _i))


def find(phrase, nth=1):
    ph = phrase.lower().split()
    hits = [TOK[i][1] for i in range(len(TOK) - len(ph) + 1) if [t for t, _ in TOK[i:i + len(ph)]] == ph]
    return hits[nth - 1]


def word_t(idx):
    return round(WORDS[idx]["s"] * FPS) / FPS


# ---- world layout -----------------------------------------------------------------------------------------------------
ORG = {"KIT": (0, 0, 0), "HALL": (20, 0, 0), "BED": (40, 0, 0), "LIBI": (60, 0, 0), "LIBE": (80, 0, 0)}


def mk_at(name):
    ox, oy, oz = ORG[name]
    return lambda x, y, z=0.0: (ox + x, oy + y, oz + z)


K_, H_, B_, LI_, LE_ = (mk_at(n) for n in ("KIT", "HALL", "BED", "LIBI", "LIBE"))
PARK = (0, 0, -60)
HEAD = 1.38  # head centre above the feet (4.6 studs)

# ---- lighting looks (applied per shot in the composition) -------------------------------------------------------------
POC_DIR = tuple(Euler(tuple(math.radians(a) for a in (48, 18, 28))).to_matrix() @ Vector((0, 0, -1)))


def _d(x, y, z):
    return tuple(Vector((x, y, z)).normalized())


LOOKS = {
    "kit": dict(world=(1.0, 0.86, 0.62), ws=0.55, sun_e=4.2, sun_c=(1.0, 0.88, 0.62), sun_dir=POC_DIR),
    "kit_dim": dict(world=(0.95, 0.8, 0.6), ws=0.5, sun_e=3.4, sun_c=(1.0, 0.85, 0.58), sun_dir=POC_DIR),
    "bed_day": dict(world=(0.8, 0.82, 0.95), ws=0.6, sun_e=3.0, sun_c=(1.0, 0.93, 0.78), sun_dir=_d(0.5, 0.35, -0.8)),
    "bed_red": dict(world=(0.95, 0.42, 0.34), ws=0.55, sun_e=2.4, sun_c=(1.0, 0.42, 0.3), sun_dir=_d(0.5, 0.35, -0.8)),
    "bed_night": dict(world=(0.28, 0.32, 0.7), ws=0.6, sun_e=1.2, sun_c=(0.5, 0.6, 1.0), sun_dir=_d(0.3, -0.6, -0.7)),
    "bed_night_red": dict(world=(0.6, 0.25, 0.3), ws=0.55, sun_e=1.6, sun_c=(1.0, 0.35, 0.3), sun_dir=_d(0.3, -0.6, -0.7)),
    "hall_chase": dict(world=(0.42, 0.4, 0.78), ws=0.6, sun_e=1.0, sun_c=(0.55, 0.5, 0.95), sun_dir=_d(0.2, -0.3, -0.9)),
    "hall_night": dict(world=(0.4, 0.42, 0.8), ws=0.6, sun_e=1.0, sun_c=(0.55, 0.6, 1.0), sun_dir=_d(0.2, -0.3, -0.9)),
    "hall_cold": dict(world=(0.5, 0.62, 0.8), ws=0.6, sun_e=0.8, sun_c=(0.7, 0.8, 1.0), sun_dir=_d(0.2, -0.3, -0.9)),
    "attic": dict(world=(0.62, 0.7, 0.82), ws=0.7, sun_e=0.7, sun_c=(0.75, 0.82, 1.0), sun_dir=_d(0.2, -0.3, -0.9)),
    "lib_in": dict(world=(1.0, 0.9, 0.75), ws=0.6, sun_e=3.0, sun_c=(1.0, 0.92, 0.75), sun_dir=_d(0.3, -0.5, -0.8)),
    "dusk": dict(world=(1.0, 0.7, 0.55), ws=0.65, sun_e=3.0, sun_c=(1.0, 0.6, 0.35), sun_dir=_d(0.8, 0.35, -0.35), bg=(0.9, 0.42, 0.28)),
}

# ---- camera framing helpers -------------------------------------------------------------------------------------------


def aim(pos, subj, x=0.5, y=0.3, lens=35.0):
    """Look target such that world point `subj` lands at (x, y) of the frame (0, 0 = top left), no roll."""
    pos, subj = Vector(pos), Vector(subj)
    tv = 18.0 / lens  # tan(vfov / 2) for a 36 mm vertical sensor
    th = tv * 9 / 16
    nx, ny = (x - 0.5) * 2, (0.5 - y) * 2
    d = subj - pos

    def basis(yaw, pit):
        f = Vector((math.cos(pit) * math.cos(yaw), math.cos(pit) * math.sin(yaw), math.sin(pit)))
        r = Vector((math.sin(yaw), -math.cos(yaw), 0))
        return f, r, r.cross(f)

    def err(yaw, pit):
        f, r, u = basis(yaw, pit)
        df = d.dot(f)
        return (d.dot(r) / df - nx * th, d.dot(u) / df - ny * tv)

    yaw, pit = math.atan2(d.y, d.x), math.asin(max(-1, min(1, d.z / d.length)))
    for _ in range(25):
        e0 = err(yaw, pit)
        h = 1e-5
        ey, ep = err(yaw + h, pit), err(yaw, pit + h)
        a, b, c, dd = (ey[0] - e0[0]) / h, (ep[0] - e0[0]) / h, (ey[1] - e0[1]) / h, (ep[1] - e0[1]) / h
        det = a * dd - b * c
        if abs(det) < 1e-12:
            break
        yaw -= (e0[0] * dd - e0[1] * b) / det
        pit -= (a * e0[1] - c * e0[0]) / det
    f, _, _ = basis(yaw, pit)
    return tuple(Vector(pos) + f * 10)


def orb(subj, dist, az=0.0, el=0.0):
    """Camera position `dist` from subj; az 0 = south of it, +90 = east, el = elevation angle (deg)."""
    a, e = math.radians(az), math.radians(el)
    return tuple(Vector(subj) + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist)


def KEY(t, pos, subj, y=0.3, x=0.5, lens=35.0, roll=0.0):
    """One camera key: subject point lands at (x, y) of the frame."""
    return (t, tuple(pos), aim(pos, subj, x, y, lens), lens, roll)


def wc(o):
    """World bounding-box centre of an object and all its mesh descendants (groups are empties at the origin)."""
    bpy.context.view_layer.update()
    pts = [d.matrix_world @ Vector(c) for d in [o] + list(o.children_recursive) if d.type == "MESH" for c in d.bound_box]
    if not pts:
        return o.matrix_world.translation.copy()
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    return (lo + hi) / 2


def hd(p, h=HEAD):
    return (p[0], p[1], p[2] + h)


# ---- build ------------------------------------------------------------------------------------------------------------
PX, PY, CY0, CY1, CZ, CAIM, CL = 0.5, 0.0, -3.0, -3.6, 0.7, 1.35, 24  # s65: pair 1.2 m in front of the giant, low camera far back so the giant towers above their heads
GY = 0.97  # giant y: centre of the (1.34 m) hatch opening
SHOTS = []
ACT = {}
PR = TL.Props()
FXP = {}
OVERLAYS = []
FLASHES = []
W = {}  # named scene objects


class Actor:
    def __init__(self, arm, face0):
        self.arm, self.layers, self.travel, self.faces = arm, [], [(0.0, PARK, 0.0, "ease")], [(0.0, face0)]
        self.toggles = {}


def wp(obj, t):
    sc = bpy.context.scene
    sc.frame_set(int(round(t * TL.BAKE_FPS)) + 1)
    return obj.matrix_world.translation.copy()


def S(anchor, nth=1, name=None, look="kit", cam=(), shake=None, key=(), props=None, post=None, overlay=None, flash=None, **actors):
    """Register a shot. anchor phrase -> start time; actors: theo=, mom=, book=, giant= dicts (see compile_shots).
    cam: list of KEY(...) tuples in shot-local time; props(T0, T1) keys loose objects; post(T0, T1) runs after the bake (fx);
    overlay: [(text, t0, t1)] shot-local; flash: shot-local time of a one-frame white flash."""
    SHOTS.append(dict(anchor=anchor, nth=nth, name=name or f"s{len(SHOTS) + 1}", look=look, cam=list(cam), shake=shake, key=list(key),
                      props=props, post=post, overlay=overlay, flash=flash, actors=actors))


def compile_shots():
    n = len(SHOTS)
    for i, s in enumerate(SHOTS):
        s["start"] = word_t(find(s["anchor"], s["nth"])) if i else 0.0
    for i, s in enumerate(SHOTS):
        s["end"] = SHOTS[i + 1]["start"] if i + 1 < n else DURATION
        s["id"] = i + 1
        s["name"] = f"s{i + 1:02d}_{s['name']}"
        T0, T1 = s["start"], s["end"]
        for who, a in ACT.items():
            spec = s["actors"].get(who)
            if spec is None:
                continue
            spec = dict(spec)
            dur = T1 - T0
            path = spec.get("path")
            if path is None:
                p0, y0 = spec["pos"], spec.get("yaw", 0.0)
                p1, y1 = spec.get("to"), spec.get("to_yaw", None)
                m0, m1 = spec.get("move", (0.0, dur))
                path = [(0.0, p0, y0)]
                if p1 is not None or y1 is not None:
                    path += [(m0, p0, y0), (m1, p1 if p1 is not None else p0, y1 if y1 is not None else y0)]
            mode = spec.get("mode", "lin")
            a.travel.append((T0, tuple(path[0][1]), path[0][2], "cut"))
            for (tl, p, y) in path[1:]:
                a.travel.append((T0 + tl, tuple(p), y, mode))
            # park again at the end of the shot when the next shot does not use this actor (cut key at T1)
            nxt = SHOTS[i + 1]["actors"].get(who) if i + 1 < n else None
            if nxt is None:
                a.travel.append((T1, PARK, 0.0, "cut"))
            idle = "book_idle" if who in ("book", "giant") else "idle"
            if spec.get("idle", True):
                a.layers.append({"clip": idle, "start": T0, "end": T1, "loop": True, "fade": 0.15, "weight": 0.8 if idle == "idle" else 1.0})
            if "scale" in spec:
                sc = spec["scale"]
                a.layers.append({"clip": C.book_scale(sc), "start": T0, "end": T1})
            for cl in spec.get("clips", []):
                nm, c0, c1 = cl[0], cl[1], cl[2] if len(cl) > 2 else None
                opts = cl[3] if len(cl) > 3 else {}
                L = {"clip": nm, "start": T0 + c0, "end": T0 + (c1 if c1 is not None else dur)}
                L.update(opts)
                a.layers.append(L)
            fc = spec.get("face")
            if fc:
                if isinstance(fc, str):
                    fc = [(0.0, fc)]
                for tl, f in fc:
                    a.faces.append((T0 + tl, f))
    # actors hold their last face; PoC bake picks the last switch <= t


def toggle_spans(obj, spans):
    W.setdefault("_toggles", []).append((obj, spans))


# ==================================================================================================================
# scene construction
# ==================================================================================================================
def build():
    t_0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = TL.BAKE_FPS
    sc.frame_start, sc.frame_end = 1, int(round(DURATION * TL.BAKE_FPS)) + 1
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    W["KIT"] = env.kitchen(ORG["KIT"])
    print("  t=%.1f" % (time.time() - t_0), "KIT")
    W["k"] = env.kitchen_ext(ORG["KIT"])
    env.hallway(ORG["HALL"], lamp_energy=90)
    W["h"] = env.hallway_ext(ORG["HALL"])
    # Forma (static set dressing): the kit attic floor is a solid slab over the hatch opening; replace it with the Forma
    # attic (floor with the opening cut out, rim, boxes, trunk, old books) so the open hatch shows an attic (s56-s65)
    _kit_af = bpy.data.objects.get("attic_floor")
    if _kit_af:
        bpy.data.objects.remove(_kit_af, do_unlink=True)
    W["attic_forma"] = import_glb(os.path.join(HERE, "forma", "out", "attic.glb"), offset=ORG["HALL"])
    print("  forma attic:", len(W["attic_forma"]), "objects")
    print("  t=%.1f" % (time.time() - t_0), "h")
    W["b"] = env.bedroom(ORG["BED"])
    print("  t=%.1f" % (time.time() - t_0), "b")
    W["li"] = env.library_interior(ORG["LIBI"])
    print("  t=%.1f" % (time.time() - t_0), "li")
    W["le"] = env.library_entrance(ORG["LIBE"])
    print("  t=%.1f" % (time.time() - t_0), "le")
    env.lighting()
    hl = bpy.data.objects["HallLamp"]
    hl.data.color = (1.0, 0.85, 0.65)
    theo_faces = ("T_smile", "T_curious", "T_sheepish", "T_worried", "T_scared", "T_sorry", "T_relieved", "T_sleep", "T_wake")
    skin = (0.98, 0.8, 0.25)
    theo = rig.build_character("Theo", skin=skin, shirt=(0.45, 0.7, 0.95), pants=(0.12, 0.2, 0.5), shoes=(0.95, 0.95, 0.95),
                               hair=(0.12, 0.35, 0.95), faces=theo_faces, hair_style="spiky")
    mom = rig.build_character("Mom", skin=skin, shirt=(0.85, 0.15, 0.15), pants=(0.28, 0.28, 0.34), shoes=(0.25, 0.14, 0.1),
                              hair=(0.72, 0.12, 0.1), faces=("M_warm", "M_stern", "M_shock", "M_pale"), hair_style="long", pale_shell=(0.72, 0.8, 0.68))
    bk = bookrig.build_book("Book", faces=("B_sleepy", "B_soft", "B_glare", "B_furious", "B_happy"))
    gt = bookrig.build_book("Giant", cover_img="cover_dusty.png", faces=("B_grumpy_old",), cover=(0.45, 0.36, 0.28), pages=(0.72, 0.68, 0.58),
                            legs=(0.3, 0.3, 0.36), shoes=(0.5, 0.47, 0.42), dusty=True)
    print("  t=%.1f chars" % (time.time() - t_0))
    ACT["theo"], ACT["mom"], ACT["book"], ACT["giant"] = Actor(theo, "T_smile"), Actor(mom, "M_warm"), Actor(bk, "B_sleepy"), Actor(gt, "B_grumpy_old")
    # Mom's spoon (a toggled stick on her ArmR bone)
    spoon = rig.box("Mom_spoon", (0.035, 0.035, 0.42), (0.45 + 0, 0.0, 0.55), rig.mat("spoon_wood", (0.7, 0.5, 0.3), 0.6), 0.008)
    spoon.rotation_euler = (math.radians(55), 0, 0)
    spoon.location = (0.45, -0.2, 0.6)
    rig.parent_to_bone(spoon, mom, "ArmR")
    W["spoon"] = spoon
    # s48: a paper band (the book's page curled around Theo's hand) parented to his ArmR bone, shown by a toggle
    pg = P.emit("page_curl", (1.0, 0.95, 0.78), 0.45, 0.9)
    pg2 = P.emit("page_curl_edge", (0.85, 0.72, 0.45), 0.3, 0.9)
    ax, az = 1.5 * 0.3, 0.7   # ArmR rest centre x; ring centre z (hand end of the 0.6 m arm block spans z 0.6-1.2)
    ring_parts = [rig.box("pg_f", (0.4, 0.03, 0.22), (ax, -0.17, az), pg, 0.006), rig.box("pg_b", (0.4, 0.03, 0.22), (ax, 0.17, az), pg, 0.006),
                  rig.box("pg_s0", (0.03, 0.34, 0.22), (ax - 0.17, 0, az), pg, 0.006), rig.box("pg_s1", (0.03, 0.34, 0.22), (ax + 0.17, 0, az), pg2, 0.006),
                  rig.box("pg_tab", (0.03, 0.2, 0.2), (ax - 0.26, -0.2, az), pg, 0.006)]
    bpy.ops.object.select_all(action="DESELECT")
    for o_ in ring_parts:
        o_.select_set(True)
    bpy.context.view_layer.objects.active = ring_parts[0]
    bpy.ops.object.join()
    W["pagering"] = bpy.context.active_object
    W["pagering"].name = "Theo_pagering"
    rig.parent_to_bone(W["pagering"], theo, "ArmR")
    # fx pools
    FXP["steam"] = fx.Pool("steam", 22, (0.96, 0.96, 0.98), seed=1)
    FXP["dust"] = fx.Pool("dust", 30, (0.82, 0.76, 0.64), seed=2)
    FXP["smoke"] = fx.Pool("smoke", 14, (0.42, 0.42, 0.46), seed=3)
    FXP["ink"] = fx.Pool("ink", 20, (0.78, 0.05, 0.06), seed=4, rough=0.5)
    FXP["cereal"] = fx.Pool("cereal", 16, (0.92, 0.66, 0.24), kind="cube", seed=5)
    FXP["lava"] = fx.Pool("lava", 10, (1.0, 0.45, 0.1), seed=6, emit=2.0)
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.name = "ShotCam"
    sc.camera = cam
    return cam




# ==================================================================================================================
# shots (storyboard order; anchor = first word of the phrase in voice/words.json)
# ==================================================================================================================
TINY, GROWN, BIG, GIANT = 0.45, 0.7, 1.1, 3.2  # giant: 2.3 m tall, 1.28 m wide (hall 1.39 m wide, hatch 1.34 m)
TAU = math.tau


def mg(*ds):
    out = {}
    for d in ds:
        for b, ch in d.items():
            out.setdefault(b, {}).update(ch)
    return out


def bpose(**kw):
    return lambda t: C.book_pose(**kw)


def rad(d):
    return math.radians(d)


def circle(c, r, a0, a1, n, t0, t1):
    """Waypoints (t, pos, yaw) around centre c from angle a0 to a1 (deg), CCW positive; walking tangent, facing the way it goes."""
    out = []
    for i in range(n + 1):
        u = i / n
        a = a0 + (a1 - a0) * u
        ar = rad(a)
        sgn = 1 if a1 >= a0 else -1
        out.append((t0 + (t1 - t0) * u, (c[0] + r * math.cos(ar), c[1] + r * math.sin(ar), c[2] if len(c) > 2 else 0.0), a + 180 if sgn > 0 else a))
    return out


def pose_slam(obj, T, t_hit, s0=2.4, rest=1.0):
    """Stamp slam: hidden, then big, then squashing to its resting scale in about 4 bake frames."""
    PR.add(obj, T, scale=0.001, mode="cut")
    PR.add(obj, T + t_hit - 0.02, scale=0.001, mode="cut")
    PR.add(obj, T + t_hit, scale=s0, mode="cut")
    PR.add(obj, T + t_hit + 0.08, scale=rest, mode="lin")


def ink_at(t, pos, n=9, speed=0.5, normal=(0, -1, 0)):
    nv = Vector(normal)
    FXP["ink"].emit(t, 0.45, pos, vel=tuple(nv * 0.15), size=(0.05, 0.02), n=n, vspread=(speed, speed, speed), g=-0.0, fade=0.4)


def define_shots():
    bpy.context.view_layer.update()  # matrix_world of parented props must be current before anchors are read
    b, k, h, li, le = W["b"], W["k"], W["h"], W["li"], W["le"]
    cal_b, cal_k = b["cal"], k["cal"]
    bk = ACT["book"].arm
    stamp = bpy.data.objects["Book_stamp"]
    slip3 = P.due_slip("slip_late", LI_(3.3, 2.57, 1.3), yaw=0, stamp="stamp_late.png")
    giant = ACT["giant"].arm
    slip26 = P.due_slip("slip_26", H_(0.22, GY - 0.06 * GIANT - 0.03, 1.4), yaw=0, w=0.42, stamp="stamp_26.png", stamp_w=0.38)
    slip26["slip"].scale = (1, 1, 1)
    handle = b["handle"]
    hpos = handle.matrix_world.translation.copy()
    kpos = b["knob"].matrix_world.translation.copy()
    for o in (slip26["slip"],):
        pass

    if "--dump" in argv:
        def _p(n, o):
            v = o.matrix_world.translation if hasattr(o, "matrix_world") else o
            print("DUMP", n, tuple(round(x, 2) for x in v))
        for n_, o_ in (("hpos", hpos), ("kpos", kpos), ("hall.sign1", wc(h["sign1"])), ("hall.note", wc(h["note"])), ("hall.lock", h["lock"]), ("hall.panel", h["panel"]),
                       ("slip26", wc(slip26["slip"])), ("door_hinge", b["door_hinge"]), ("chair", b["chair"]), ("le.sign", wc(le["sign"])),
                       ("k.sign1", wc(k["sign1"])), ("giant", W["h"]["panel"])):
            _p(n_, o_)
        for n_, v_ in ORG.items():
            print("DUMP ORG", n_, v_)
    # ------------------------------------------------------------------ hook (0 - 4.3 s)
    pb = B_(0.45, -0.35)
    fsub = B_(0.45, -0.44, 0.06)
    p0, p1 = orb(fsub, 0.95, 0, 50), orb(fsub, 0.8, 0, 50)
    S("in my world", name="book_stamp_ecu", look="bed_day",
      book=dict(pos=pb, yaw=0, scale=0.8, face="B_sleepy", idle=False,
                clips=[(lambda t: C.book_pose(u=0, legs=max(0.001, C.spring(t - 0.12, 0.5))), 0, None)]),
      cam=[KEY(0.0, p0, fsub, 0.33, lens=35, roll=18), KEY(0.1, p0, fsub, 0.33, lens=35, roll=0), KEY(0.72, p1, fsub, 0.33, lens=35)],
      props=lambda T0, T1: (pose_slam(stamp, T0, 0.12), PR.add(stamp, T1 - 0.02, scale=1.0, mode="lin"), PR.add(stamp, T1, scale=0.001, mode="cut")),
      post=lambda T0, T1: ink_at(T0 + 0.13, wp(stamp, T0 + 0.13), 8, 0.7, normal=(0, 0.3, 1)))

    gap = Vector(li["gap"])
    pg = (gap.x, gap.y - 2.3, gap.z + 0.15)
    S("a library book", name="shelf_gap", look="lib_in",
      cam=[KEY(0, pg, gap, 0.35, lens=20), KEY(0.16, pg, gap, 0.35, lens=42), KEY(0.55, pg, gap, 0.35, lens=46)])

    sl = Vector(LI_(3.3, 2.57, 1.3))
    ps = (sl.x, sl.y - 1.5, sl.z + 0.05)
    S("that's late", name="slip_stamp", look="lib_in",
      cam=[KEY(0, ps, sl, 0.34, lens=26), KEY(0.15, ps, sl, 0.34, lens=40), KEY(0.45, ps, sl, 0.34, lens=44)],
      key=[("slip", slip3["slip"])],
      props=lambda T0, T1: pose_slam(slip3["stamp"], T0, 0.1),
      post=lambda T0, T1: ink_at(T0 + 0.11, tuple(sl + Vector((0, -0.02, -0.02))), 9, 0.9))

    pbk = B_(0.5, 0.1)
    fs = B_(0.5, 0.03, 0.30)
    S("grows legs", name="legs_pop_low", look="bed_day",
      book=dict(pos=pbk, yaw=0, scale=0.8, face="B_sleepy", idle=False,
                clips=[(lambda t: C.book_pose(u=max(0.0, C.spring(t - 0.03, 0.45)), legs=0.3 + 0.7 * C.spring(t - 0.03, 0.35),
                                              roll=(0.2 * math.exp(-3 * (t - 0.4)) * math.sin((t - 0.4) * TAU / 0.35)) if t > 0.4 else 0.0), 0, None)]),
      cam=[KEY(0, B_(0.5, -0.55, 0.12), fs, 0.42, lens=20), KEY(0.16, B_(0.5, -0.55, 0.12), fs, 0.42, lens=32), KEY(0.83, B_(0.5, -0.5, 0.12), fs, 0.42, lens=34)])

    # ------------------------------------------------------------------ the question and the rule tour
    pt = B_(-0.35, 0.8)
    S("so what does", name="theo_curious", look="bed_day",
      theo=dict(pos=pt, yaw=14, face="T_curious", clips=[("tilt_head", 0.15, None, {"args": {"dur": 1.2}})]),
      cam=[KEY(0, orb(hd(pt), 1.9, -6, 2), hd(pt), 0.33), KEY(0.88, orb(hd(pt), 1.45, -6, 2), hd(pt), 0.33)])

    c10 = cal_b["cell"](10)
    pc = (c10.x, 2.493 - 1.2, c10.z + 0.05)
    S("after ten days", name="calendar_ten", look="bed_day", overlay=[("10 DAYS", 0, None)],
      cam=[KEY(0, pc, c10, 0.38, lens=22), KEY(0.2, pc, c10, 0.38, lens=40), KEY(0.88, pc, c10, 0.38, lens=44)],
      key=[("calendar", cal_b["page"])],
      props=lambda T0, T1: [PR.add(cal_b["ring"], T0, scale=0.001, mode="cut"), PR.add(cal_b["ring"], T0 + 0.28, scale=0.001, mode="cut"),
                            PR.add(cal_b["ring"], T0 + 0.36, scale=1.5, mode="lin"), PR.add(cal_b["ring"], T0 + 0.5, scale=1.0, mode="lin")])

    pbt = B_(0.45, -0.35)
    ft = B_(0.45, -0.42, 0.05)
    S("day one", name="tiny_legs", look="bed_day", overlay=[("DAY 1", 0, None)], shake=(0.003, 0.25, 1.4, 1),
      book=dict(pos=pbt, yaw=0, scale=TINY, face="B_soft", idle=False,
                clips=[(lambda t: mg(C.book_pose(u=0, legs=1.0), C.book_kick(t)), 0, None)]),
      cam=[KEY(0, orb(ft, 0.62, 0, 52), ft, 0.40), KEY(1.33, orb(ft, 0.55, 0, 52), ft, 0.40)])

    env_c = Vector(K_(2.65, 0.0, 0.03))
    sub8 = env_c + Vector((0, 0.12, 0.16))
    pe = (env_c.x, env_c.y - 0.9, 0.85)
    S("day four", name="envelope_book", look="kit", overlay=[("DAY 4", 0, None)],
      book=dict(pos=K_(2.65, 0.15), yaw=0, scale=0.55, face="B_soft", idle=False,
                clips=[(lambda t: C.book_pose(leg_swing=(-1.05, 0.0), tilt=0.28 * (0.5 - 0.5 * math.cos(max(0, t - 0.4) * TAU / 0.7)) if t > 0.4 else 0.0), 0, None)]),
      cam=[KEY(0, pe, sub8, 0.44, lens=20), KEY(0.18, pe, sub8, 0.44, lens=34), KEY(1.6, orb(sub8, 0.85, 0, 55), sub8, 0.44, lens=34)],
      key=[("envelope", k["envelope"])])

    hx, hy, hz = hpos
    hx, hy, hz = hpos
    bz = hz - 0.522 * GROWN
    S("day seven", name="handle_hop", look="bed_day", overlay=[("DAY 7", 0, None)],
      book=dict(path=[(0.0, B_(-1.6, hy - 0.9, 0.0), 90), (0.18, B_(-1.9, hy - 0.5, 0.45), 90), (0.5, (hx + 0.12, hy - 0.26, bz), 90)],
                mode="ease", scale=GROWN, face="B_soft", idle=False,
                clips=[(lambda t: C.book_pose(leg_swing=(-0.7, -0.5), arms_side=(-0.2, 1.7 if t > 0.3 else 0.6), flap=0.2), 0, None)]),
      cam=[KEY(0, (hx + 1.15, hy - 0.4, hz + 0.1), hpos, 0.40, x=0.68, lens=34), KEY(1.65, (hx + 0.85, hy - 0.3, hz + 0.1), hpos, 0.40, x=0.68, lens=34)],
      key=[("handle", handle)],
      props=lambda T0, T1: [PR.add(handle, T0 + 0.5, rot=(0, 0, 0), mode="lin"), PR.add(handle, T0 + 0.7, rot=(0.55, 0, 0), mode="ease"),
                            PR.add(handle, T1, rot=(0.55, 0, 0), mode="lin"), PR.add(handle, T1 + 0.01, rot=(0, 0, 0), mode="cut")])

    pbig = B_(0.3, 0.4)
    fb = B_(0.3, 0.33, 0.38)
    S("day ten", name="book_glare", look="bed_red", overlay=[("DAY 10", 0, None)],
      book=dict(pos=pbig, yaw=0, scale=BIG, face="B_glare"),
      cam=[KEY(0, orb(fb, 0.95, 0, 3), fb, 0.34, lens=24), KEY(0.18, orb(fb, 0.95, 0, 3), fb, 0.34, lens=46), KEY(1.77, orb(fb, 0.85, 0, 3), fb, 0.34, lens=46)])

    # ------------------------------------------------------------------ narrator intro, flaws, plant
    pth = K_(0.5, 0.7)
    S("i'm theo", name="theo_intro", look="kit", shake=(0.004, 0.25, 1.2, 2),
      theo=dict(pos=pth, yaw=0, face=[(0, "T_smile"), (1.35, "T_sheepish")], clips=[("wave", 0.05, 1.3), ("shrug", 1.35, 2.4)]),
      cam=[KEY(0, orb(hd(pth), 2.2, 0, 2), hd(pth), 0.28), KEY(2.43, orb(hd(pth), 1.8, 0, 2), hd(pth), 0.28)])

    lb = Vector(K_(2.0, 2.3, 1.25))
    S("my lunch", name="lunchbox", look="kit",
      cam=[KEY(0, (lb.x, lb.y - 1.2, 1.6), lb, 0.40, lens=28), KEY(0.12, (lb.x, lb.y - 1.2, 1.6), lb, 0.40, lens=36), KEY(0.66, (lb.x, lb.y - 1.15, 1.6), lb, 0.40, lens=37)],
      key=[("lunchbox", k["lunch"])],
      props=lambda T0, T1: [PR.add(k["sandwich"], T0 + 0.1, mode="lin"), PR.add(k["sandwich"], T0 + 0.45, loc=tuple(Vector(k["sandwich"].location) + Vector((0.04, -0.15, -0.045))), rot=(0.3, 0, 0.5), mode="ease")])

    hw = Vector(B_(0.4, -0.9, 0.014))
    S("my homework", name="homework", look="bed_day",
      cam=[KEY(0, (hw.x, hw.y - 0.75, 0.8), hw, 0.40, lens=34), KEY(0.77, (hw.x, hw.y - 0.62, 0.72), hw, 0.40, lens=34)],
      key=[("homework", b["homework"])])

    cake_c = Vector(K_(1.4, -0.2, 0.85))
    S("once", name="cake_hat", look="kit_dim",
      cam=[KEY(0, orb(cake_c, 2.9, 0, 14), cake_c, 0.36, lens=35), KEY(1.32, orb(cake_c, 2.3, 0, 14), cake_c, 0.36, lens=35)],
      key=[("cake", k["cake"]), ("hat", k["hat"])],
      props=lambda T0, T1: [toggle_spans(k["cake"], [(T0, T1)]), toggle_spans(k["hat"], [(T0, T1)])] + [
          PR.add(f, T0 + 0.01 * i + 0.17 * j, scale=(1, 1, v), mode="lin") for i, f in enumerate(k["flames"]) for j, v in enumerate([1.0, 0.55, 0.9, 0.35, 0.7, 0.25, 0.5, 0.2])] + [
          PR.add(f, T1, scale=1.0, mode="cut") for f in k["flames"]])

    pdesk = B_(-1.0, 2.05, 0.75)
    fd = Vector(pdesk) + Vector((0, -0.05, 0.27))
    S("so my library book", name="cover_desk", look="bed_day",
      book=dict(pos=pdesk, yaw=0, scale=0.9, face="B_sleepy", idle=False, clips=[(bpose(legs=0.001, tilt=-0.16), 0, None)]),
      cam=[KEY(0, orb(fd, 1.65, 0, 3), fd, 0.33), KEY(2.62, orb(fd, 1.2, 0, 3), fd, 0.33)])

    pmom = K_(0.55, 1.55)
    ptheo = K_(0.9, 0.62)
    S("on the day it was due", name="kitchen_wide", look="kit",
      mom=dict(pos=pmom, yaw=14, face="M_warm", clips=[("stir", 0, None, {"loop": True})]),
      theo=dict(pos=ptheo, yaw=0, face="T_smile", clips=[("sit", 0, None, {"loop": False, "args": {"kick": 0.35}})]),
      book=dict(pos=K_(1.42, -0.5, 0.75), yaw=0, scale=0.8, face="B_sleepy", idle=False, clips=[(bpose(legs=0.001, tilt=-0.1), 0, None)]),
      cam=[KEY(0, K_(0.0, -3.7, 2.1), K_(0.95, 0.5, 1.15), 0.34, lens=28), KEY(0.88, K_(0.1, -3.3, 2.0), K_(0.95, 0.5, 1.15), 0.34, lens=28)],
      key=[("book", bk)],
      props=lambda T0, T1: toggle_spans(W["spoon"], [(T0, T1 + 1.0)]),
      post=lambda T0, T1: [FXP["steam"].emit(T0 + 0.08 * i, 0.9, K_(0.55, 2.33, 1.35), vel=(0, 0, 0.35), size=(0.08, 0.2), n=1, spread=(0.05, 0.05, 0)) for i in range(11)])

    S("mom said", name="mom_finger", look="kit",
      mom=dict(pos=pmom, yaw=0, face=[(0, "M_warm"), (0.55, "M_stern")], clips=[("finger_up", 0.65, None, {"args": {"dur": 2.0}})]),
      cam=[KEY(0, orb(hd(pmom), 2.0, 0, 3), hd(pmom), 0.28), KEY(2.52, orb(hd(pmom), 1.6, 0, 3), hd(pmom), 0.28)],
      post=lambda T0, T1: [FXP["steam"].emit(T0 + 0.1 * i, 0.9, K_(0.55, 2.33, 1.35), vel=(0, 0, 0.35), size=(0.08, 0.2), n=1, spread=(0.05, 0.05, 0)) for i in range(5)])

    sg = Vector(K_(-0.95, 2.893, 1.9))
    pmom2 = K_(-1.75, 1.9)
    S("we always give things back", name="sign_rule1", look="kit",
      mom=dict(pos=pmom2, yaw=15, face="M_stern", clips=[(lambda t: {"ArmR": {"rot": (-0.2, 2.3 * C.ease(t / 0.3), 0)}}, 0.1, None)]),
      cam=[KEY(0, (sg.x, sg.y - 2.0, 1.9), sg, 0.30, lens=40), KEY(1.85, (sg.x, sg.y - 1.7, 1.9), sg, 0.30, lens=40)],
      key=[("sign", k["sign1"])])

    pth2 = K_(0.5, 0.7)
    S("i said tomorrow", name="theo_nervous", look="kit", shake=(0.004, 0.3, 1.5, 3),
      theo=dict(pos=pth2, yaw=-8, face="T_sheepish", clips=[("nod", 0.12, 1.2, {"args": {"period": 0.3, "amp": 0.22, "dur": 1.1}})]),
      cam=[KEY(0, orb(hd(pth2), 1.9, 0, 2), hd(pth2), 0.30), KEY(1.32, orb(hd(pth2), 1.7, 0, 2), hd(pth2), 0.30)])

    # calendar x marks (3 jump cuts)
    def xs(days, offs):
        def f(T0, T1):
            for d, o in zip(days, offs):
                pose_slam(cal_k["marks"][d], T0, o, 2.2, 1.0)
                PR.add(cal_k["marks"][d], DURATION, scale=1.0, mode="lin")
        return f
    cn = cal_k["normal"]

    def calcam(day, dist, el=0):
        c = (cal_k["cell"](day[0]) + cal_k["cell"](day[-1])) / 2
        return KEY(0, tuple(c + cn * dist + Vector((0, 0, 0.0))), c + Vector((0, 0, 0)), 0.40, lens=36), c
    for i, (days, nm, anchor, dist) in enumerate([((1, 2, 3), "x_a", ("then i said it", 1), 1.25), ((4, 5, 6), "x_b", ("nine more times", 1), 1.1), ((7, 8, 9), "x_c", ("times", 1), 1.25)]):
        key0, c = calcam(days, dist)
        S(anchor[0], anchor[1], name=nm, look="kit",
          cam=[key0, KEY(0.5, tuple(Vector(key0[1]) + cn * -0.1), c, 0.40, lens=36)] if i < 2 else [key0, KEY(0.5, tuple(Vector(key0[1]) + cn * -0.1), c, 0.40, lens=36)],
          key=[("calendar", cal_k["page"])],
          props=xs(days, (0.05, 0.2, 0.35)))
    # ------------------------------------------------------------------ escalation
    pbed = B_(1.0, 0.0)
    S("on day one", name="book_under_bed", look="bed_day", overlay=[("DAY 1", 0, None)],
      book=dict(path=[(0.0, B_(1.45, 0.4, 0.0), 0), (0.2, B_(1.45, 0.4, 0.0), 0), (1.4, B_(1.05, -0.25, 0.0), 0)], mode="lin", scale=0.38,
                face=[(0, "B_sleepy"), (1.0, "B_soft")], clips=[("book_walk", 0.2, 1.6, {"loop": True, "fade": 0.1})]),
      cam=[KEY(0, B_(0.3, 0.1, 0.22), B_(1.45, 0.4, 0.18), 0.48, lens=30), KEY(2.0, B_(0.5, -0.6, 0.2), B_(1.1, -0.15, 0.16), 0.46, lens=38)])

    pt3 = B_(0.2, 0.3)
    S("how do you hide", name="theo_hide", look="bed_day", shake=(0.004, 0.3, 1.3, 4),
      theo=dict(pos=pt3, yaw=0, face="T_worried", clips=[("look_around", 0.15, 1.9, {"args": {"dur": 1.7}})]),
      cam=[KEY(0, orb(hd(pt3), 1.9, 0, 2), hd(pt3), 0.30), KEY(1.38, orb(hd(pt3), 1.65, 0, 2), hd(pt3), 0.30)])

    cdoor_h = Vector(b["closet_hinge"])
    ptc = B_(-1.35, -1.55)
    S("i tried my closet", name="closet_shove", look="bed_day", shake=(0.003, 0.3, 1.5, 5),
      theo=dict(pos=ptc, yaw=-62, face="T_worried", clips=[("shove", 0.12, 0.7)]),
      book=dict(path=[(0.0, B_(-1.62, -1.5, 0.62), -30), (0.12, B_(-1.62, -1.5, 0.62), -30), (0.4, B_(-2.2, -1.55, 0.3), -30)], mode="ease", scale=0.7, face="B_soft", idle=False,
                clips=[(lambda t: mg(C.book_pose(), C.book_kick(t)), 0, None)]),
      cam=[KEY(0, B_(1.0, -3.3, 1.4), B_(-1.9, -1.6, 0.8), 0.42, lens=28), KEY(0.12, B_(1.0, -3.3, 1.4), B_(-1.9, -1.6, 0.8), 0.42, lens=28), KEY(0.855, B_(0.8, -3.1, 1.4), B_(-1.95, -1.6, 0.8), 0.42, lens=28)],
      props=lambda T0, T1: [PR.add(b["closet_door"], T0, rot=(0, 0, rad(105)), mode="lin"), PR.add(b["closet_door"], T0 + 0.42, rot=(0, 0, rad(105)), mode="lin"),
                            PR.add(b["closet_door"], T0 + 0.7, rot=(0, 0, 0), mode="ease"), PR.add(b["closet_door"], T1, rot=(0, 0, 0), mode="lin")])

    pl = B_(-1.5, 1.15)
    S("the laundry pile", name="laundry_legs", look="bed_day",
      book=dict(pos=(pl[0], pl[1], 0.03), yaw=0, scale=0.5, face="B_soft", idle=False,
                clips=[(lambda t: mg(C.book_pose(tilt=math.pi), C.book_kick(t)), 0, None)]),
      cam=[KEY(0, orb(B_(-1.5, 1.15, 0.38), 1.3, 0, 22), B_(-1.5, 1.15, 0.38), 0.38, lens=34), KEY(0.77, orb(B_(-1.5, 1.15, 0.38), 1.1, 0, 22), B_(-1.5, 1.15, 0.38), 0.38, lens=34)],
      key=[("laundry", b["laundry"])])

    cbx = Vector(K_(1.45, 2.17, 1.22))
    S("and the cereal box", name="cereal_legs", look="kit",
      book=dict(pos=K_(1.45, 2.294, 1.196), yaw=0, scale=0.4, face="B_glare", idle=False,
                clips=[(lambda t: mg(C.book_pose(u=0, legs=1.0), C.book_kick(t, cycle=0.3)), 0, None)]),
      cam=[KEY(0, (cbx.x, cbx.y - 1.0, 1.55), cbx, 0.38, lens=34), KEY(1.02, (cbx.x, cbx.y - 0.8, 1.5), cbx, 0.38, lens=34)],
      key=[("cereal", k["cereal"])],
      post=lambda T0, T1: FXP["cereal"].emit(T0 + 0.3, 0.55, K_(1.45, 2.14, 1.17), vel=(0, -0.25, 0.1), size=(0.035, 0.035), g=-3.5, n=14, stagger=0.03, spread=(0.07, 0.01, 0.0), vspread=(0.1, 0.1, 0.1), fade=0.05))

    pth4 = K_(0.2, 1.05)
    S("every time", name="behind_me", look="kit", shake=(0.005, 0.35, 1.3, 6),
      theo=dict(pos=pth4, yaw=-8, face="T_scared", clips=[("glance_back", 0.7, 2.2, {"args": {"dur": 1.5, "yaw": 1.2}})]),
      book=dict(path=[(0.0, K_(0.9, 2.1), 0), (0.15, K_(0.9, 2.1), 0), (1.15, K_(0.82, 1.35), 0)], mode="lin", scale=0.8, face="B_glare",
                clips=[("book_stomp", 0.15, 1.05, {"loop": True}), ("book_freeze", 1.05, None)]),
      cam=[KEY(0, K_(0.5, -1.9, 2.5), K_(0.5, 1.2, 0.95), 0.38, lens=30), KEY(2.26, K_(0.5, -1.6, 2.4), K_(0.5, 1.2, 0.95), 0.38, lens=30)])

    ctr = K_(0.9, -0.2)
    th_path = circle(ctr, 1.35, -110, 20, 14, 0.0, 1.99)
    bk_path = circle(ctr, 1.35, -150, -20, 14, 0.0, 1.99)
    S("on day four", name="orbit_table", look="kit", overlay=[("DAY 4", 0, None)],
      theo=dict(path=[(t, p, y) for (t, p, y) in th_path], mode="lin", face="T_worried", clips=[("walk", 0, None, {"loop": True}), ("glance_back", 0.8, 1.7, {"args": {"dur": 0.9, "yaw": 1.0}})]),
      book=dict(path=[(t, p, y) for (t, p, y) in bk_path], mode="lin", scale=GROWN, face="B_glare", clips=[("book_walk", 0, None, {"loop": True})]),
      cam=[KEY(0, K_(1.5, -4.7, 2.6), K_(1.0, -0.4, 0.8), 0.46, lens=28), KEY(1.99, K_(0.4, -4.7, 2.6), K_(0.8, -0.4, 0.8), 0.46, lens=28)])

    S("on day seven", name="lock_knob", look="bed_day", overlay=[("DAY 7", 0, None)],
      theo=dict(pos=B_(-1.45, -0.75), yaw=-90, face="T_worried", clips=[(lambda t: {"Head": {"rot": (0, 0, 0.6)}}, 0.1, None)]),
      cam=[KEY(0, (kpos.x + 0.6, kpos.y - 0.9, kpos.z + 0.85), kpos, 0.40, lens=52), KEY(1.85, (kpos.x + 0.5, kpos.y - 0.8, kpos.z + 0.8), kpos, 0.40, lens=56)],
      key=[("lock", b["knob"])],
      props=lambda T0, T1: [PR.add(b["knob"], T0 + 1.2, rot=(0, 0, 0), mode="lin"), PR.add(b["knob"], T0 + 1.55, rot=(1.5, 0, 0), mode="ease")])

    ang = rad(65)
    doorh = Vector(b["door_hinge"])
    hdx, hdy = 0.065, -0.81

    def door_pt(phi, ox_=0.0, oy_=0.0):
        """World xy of a point given in the door frame (dx out of the door, dy along the closed door), door opened by phi."""
        dx, dy = hdx + ox_, hdy + oy_
        return (doorh.x + dx * math.cos(phi) - dy * math.sin(phi), doorh.y + dx * math.sin(phi) + dy * math.cos(phi))
    q0, q1 = door_pt(0, 0.12, -0.26), door_pt(ang, 0.12, -0.26)
    hp0, hp1 = door_pt(0), door_pt(ang)
    S("it opened the door", name="door_open", look="bed_day",
      book=dict(path=[(0.0, (q0[0], q0[1], bz), 90), (0.35, (q0[0], q0[1], bz), 90), (1.0, (q1[0], q1[1], bz), 90 + 65)], mode="ease",
                scale=GROWN, face="B_glare", idle=False, clips=[(lambda t: C.book_pose(leg_swing=(-0.4, 0.3), arms_side=(-0.2, 1.7)), 0, None)]),
      cam=[KEY(0, B_(-0.55, -1.2, 1.25), (hp0[0], hp0[1], hz - 0.2), 0.40, lens=28), KEY(0.12, B_(-0.55, -1.2, 1.25), (hp0[0], hp0[1], hz - 0.2), 0.40, lens=40), KEY(1.08, B_(-0.55, -1.2, 1.25), (hp1[0], hp1[1], hz - 0.2), 0.40, lens=40)],
      props=lambda T0, T1: [PR.add(b["chair"], T0, loc=B_(1.3, -2.4, 0.0), mode="lin"), PR.add(b["chair"], T1, loc=B_(1.3, -2.4, 0.0), mode="lin"),
                            PR.add(b["door"], T0, rot=(0, 0, 0), mode="lin"), PR.add(b["door"], T0 + 0.35, rot=(0, 0, 0), mode="lin"), PR.add(b["door"], T0 + 1.0, rot=(0, 0, ang), mode="ease"),
                            PR.add(b["door"], T1, rot=(0, 0, ang), mode="lin"), PR.add(b["door"], T1 + 0.01, rot=(0, 0, 0), mode="cut"),
                            PR.add(handle, T0 + 0.3, rot=(0, 0, 0), mode="lin"), PR.add(handle, T0 + 0.5, rot=(0.5, 0, 0), mode="ease"), PR.add(handle, T1, rot=(0.5, 0, 0), mode="lin"), PR.add(handle, T1 + 0.01, rot=(0, 0, 0), mode="cut")])

    chair = b["chair"]
    cfin = B_(-2.19, -0.16, 0.0)
    S("on day eight", name="chair_jam", look="bed_day", overlay=[("DAY 8", 0, None)],
      theo=dict(pos=B_(-1.5, -0.6), yaw=-75, face="T_worried", clips=[("shove", 0.2, 1.4, {"args": {"dur": 1.2}})]),
      cam=[KEY(0, B_(0.6, -3.0, 1.4), B_(-1.95, -0.4, 0.8), 0.42, lens=28), KEY(2.01, B_(0.4, -2.8, 1.35), B_(-2.0, -0.35, 0.8), 0.42, lens=28)],
      key=[("handle", handle)],
      props=lambda T0, T1: [PR.add(chair, T0, loc=B_(-1.6, -0.3, 0.0), rot=(0, 0, rad(90)), mode="lin"), PR.add(chair, T0 + 0.25, loc=B_(-1.6, -0.3, 0.0), rot=(0, 0, rad(90)), mode="lin"),
                            PR.add(chair, T0 + 1.2, loc=cfin, rot=(-0.12, 0, rad(90)), mode="ease"), PR.add(chair, T1, loc=cfin, rot=(-0.12, 0, rad(90)), mode="lin")])

    bsx = B_(-2.0, -0.2)
    S("it pushed the chair", name="chair_shove", look="bed_day",
      book=dict(path=[(0.0, (bsx[0], bsx[1], 0.0), 90), (0.1, (bsx[0], bsx[1], 0.0), 90), (1.0, (bsx[0] + 0.8, bsx[1], 0.0), 90)], mode="lin", scale=BIG, face="B_glare", idle=False,
                clips=[("book_stomp", 0.1, None, {"loop": True})]),
      cam=[KEY(0, B_(0.15, -0.6, 0.4), B_(-1.6, -0.2, 0.45), 0.42, lens=24), KEY(0.12, B_(0.15, -0.6, 0.4), B_(-1.6, -0.2, 0.45), 0.42, lens=34), KEY(1.02, B_(0.1, -0.55, 0.4), B_(-1.2, -0.2, 0.45), 0.42, lens=34)],
      key=[("chair", chair)],
      props=lambda T0, T1: [PR.add(chair, T0, loc=cfin, rot=(-0.12, 0, rad(90)), mode="lin"), PR.add(chair, T0 + 0.1, loc=cfin, rot=(-0.12, 0, rad(90)), mode="lin"),
                            PR.add(chair, T0 + 0.18, loc=B_(-2.0, -0.2, 0.0), rot=(0, 0, rad(90)), mode="ease"), PR.add(chair, T0 + 1.0, loc=B_(-1.1, -0.2, 0.0), rot=(0, 0, rad(80)), mode="ease"),
                            PR.add(chair, T1, loc=B_(-1.1, -0.2, 0.0), rot=(0, 0, rad(80)), mode="lin")],
      post=lambda T0, T1: [FXP["dust"].emit(T0 + 0.2 + 0.06 * i, 0.5, B_(-1.7 + 0.1 * i, -0.2, 0.05), vel=(0.2, 0, 0.1), size=(0.05, 0.12), n=1) for i in range(6)])

    # ------------------------------------------------------------------ day ten, the chase
    night_on = []
    lyt = B_(1.55, 0.74, 0.86)

    def night(T0, T1):
        for o in (b["glass_night"], b["moon"]):
            toggle_spans(o, [(T0, DURATION)])
        toggle_spans(b["glass_day"], [(0.0, T0)])
        for o in b["stars"]:
            toggle_spans(o, [(T0, DURATION)])
    S("on day ten", name="night_wide", look="bed_night", overlay=[("DAY 10", 0, None)], flash=0.0,
      theo=dict(pos=lyt, yaw=0, face="T_sleep", idle=False, clips=[("lie", 0, None)]),
      cam=[KEY(0, B_(0.1, -1.7, 1.5), B_(1.55, 1.9, 0.9), 0.40, lens=28), KEY(0.61, B_(0.3, -1.5, 1.45), B_(1.55, 1.9, 0.9), 0.40, lens=28)],
      props=night)

    fz = B_(1.55, 2.1, 1.07)
    S("i woke up", name="wake_ecu", look="bed_night",
      theo=dict(pos=lyt, yaw=0, face=[(0, "T_wake"), (0.3, "T_scared")], idle=False, clips=[("lie", 0, None)]),
      cam=[KEY(0, B_(1.55, 1.0, 1.45), fz, 0.34, lens=22), KEY(0.14, B_(1.55, 1.0, 1.45), fz, 0.34, lens=40), KEY(0.52, B_(1.55, 1.15, 1.4), fz, 0.34, lens=42)])

    pil = B_(1.55, 2.1, 0.72)
    fbk = Vector(pil) + Vector((-0.07 * BIG, 0, 0.38))
    S("and it was standing", name="book_pillow", look="bed_night_red",
      theo=dict(pos=lyt, yaw=0, face="T_scared", idle=False, clips=[("lie", 0, None), ("wake_sit", 0, None, {"args": {"dur": 0.01}})]),
      book=dict(pos=pil, yaw=-90, scale=BIG, face="B_glare"),
      cam=[KEY(0, (fbk.x - 1.2, fbk.y - 0.05, 1.08), fbk, 0.36, lens=24), KEY(0.15, (fbk.x - 1.2, fbk.y - 0.05, 1.08), fbk, 0.36, lens=38), KEY(1.3, (fbk.x - 1.0, fbk.y - 0.05, 1.08), fbk, 0.36, lens=38)],
      post=lambda T0, T1: [FXP["steam"].emit(T0 + 0.2 + 0.1 * i, 0.8, (pil[0], pil[1] + (-0.1 + 0.07 * (i % 3)), pil[2] + 0.2 + 0.72 * BIG), vel=(0, 0, 0.3), size=(0.08, 0.22), n=1, spread=(0.08, 0.05, 0)) for i in range(9)])

    ttl = Vector(pil) + Vector((-0.07 * BIG, 0, (0.2 + 0.52 * 0.9) * BIG))
    S("its cover said", name="cover_title", look="bed_night_red",
      theo=dict(pos=lyt, yaw=0, face="T_scared", idle=False, clips=[("lie", 0, None), ("wake_sit", 0, None, {"args": {"dur": 0.01}})]),
      book=dict(pos=pil, yaw=-90, scale=BIG, face="B_glare"),
      cam=[KEY(0, (ttl.x - 1.0, ttl.y, ttl.z - 0.1), ttl, 0.56, lens=36), KEY(0.45, (ttl.x - 1.0, ttl.y, ttl.z - 0.1), ttl, 0.22, lens=36), KEY(1.46, (ttl.x - 0.9, ttl.y, ttl.z - 0.1), ttl, 0.22, lens=36)],
      post=lambda T0, T1: [FXP["smoke"].emit(T0 + 0.1 + 0.18 * i, 1.0, (pil[0] - 0.09, pil[1] + 0.02 * (i % 2), pil[2] + 0.56 * BIG + 0.2), vel=(-0.03, 0, 0.18), size=(0.06, 0.16), n=1) for i in range(7)])

    ffc = Vector(pil) + Vector((-0.07 * BIG, 0, 0.38))
    S("its face looked", name="face_furious", look="bed_night_red",
      theo=dict(pos=lyt, yaw=0, face="T_scared", idle=False, clips=[("lie", 0, None), ("wake_sit", 0, None, {"args": {"dur": 0.01}})]),
      book=dict(pos=pil, yaw=-90, scale=BIG, face="B_furious", clips=[("book_flap", 0.5, None, {"loop": True})]),
      cam=[KEY(0, (ffc.x - 1.15, ffc.y, ffc.z + 0.02), ffc, 0.40, lens=26), KEY(0.15, (ffc.x - 1.15, ffc.y, ffc.z + 0.02), ffc, 0.40, lens=48), KEY(1.38, (ffc.x - 1.05, ffc.y, ffc.z + 0.02), ffc, 0.40, lens=48)],
      post=lambda T0, T1: [FXP["steam"].emit(T0 + 0.1 + 0.08 * i, 0.7, (pil[0] + (-0.02), pil[1] + 0.22 * ((i % 3) - 1), pil[2] + 0.2 * BIG + 0.52 * BIG), vel=(-0.2, 0, 0.35), size=(0.1, 0.28), n=1, spread=(0.02, 0.04, 0)) for i in range(14)])

    S("i screamed and ran", name="theo_runs", look="bed_night", shake=(0.01, 0.6, 2.0, 7),
      theo=dict(path=[(0.0, lyt, 0), (0.25, B_(1.45, 0.5, 0.7), 0), (0.5, B_(1.0, -0.3, 0.0), -10), (1.08, B_(-0.2, -1.8, 0.0), -35)], mode="ease", face="T_scared", idle=False,
                clips=[("lie", 0, 0.25), ("wake_sit", 0, 0.25, {"args": {"dur": 0.01}}),
                       (lambda t: {"Root": {"rot": (-math.pi / 2 * (1 - C.ease(t / 0.2)), 0, 0)}, "Torso": {"rot": (1.35 * (1 - C.ease(t / 0.2)), 0, 0)}}, 0.25, 0.5),
                       ("run", 0.45, None, {"loop": True, "fade": 0.1})]),
      cam=[KEY(0, B_(0.7, -2.2, 1.3), B_(1.5, 0.8, 1.0), 0.32, lens=30), KEY(1.08, B_(0.7, -2.2, 1.3), B_(0.3, -1.0, 1.3), 0.30, lens=30)])

    t_a, t_b = H_(0.3, 1.9), H_(0.3, -1.6)
    b_a, b_b = H_(-0.3, 3.7), H_(-0.3, -0.4)
    S("it chased me", name="hall_chase", look="hall_chase",
      theo=dict(pos=t_a, to=t_b, yaw=0, face="T_scared", mode="lin", clips=[("run", 0, None, {"loop": True})]),
      book=dict(pos=b_a, to=b_b, yaw=0, scale=BIG, face="B_furious", mode="lin", idle=False,
                clips=[("book_stomp", 0, None, {"loop": True}), ("book_flap", 0, None, {"loop": True})]),
      cam=[KEY(0, H_(0.0, -2.6, 0.9), hd(t_a), 0.36, lens=26, roll=-4), KEY(1.74, H_(0.0, -3.9, 0.95), hd(t_b), 0.36, lens=26, roll=-4)])

    S("thump thump thump", 2, name="legs_past_lens", look="hall_chase",
      theo=dict(pos=H_(0.0, -2.6), to=H_(0.0, -3.7), yaw=0, face="T_scared", mode="lin", clips=[("run", 0, None, {"loop": True})]),
      book=dict(pos=H_(-0.25, 3.3), to=H_(-0.25, -0.6), yaw=0, scale=BIG, face="B_furious", mode="lin", idle=False,
                clips=[("book_stomp", 0, None, {"loop": True}), ("book_flap", 0, None, {"loop": True})]),
      cam=[KEY(0, H_(0.28, 1.8, 0.1), H_(0.0, -2.6, 1.3), 0.33, lens=20), KEY(0.14, H_(0.28, 1.8, 0.1), H_(0.0, -2.6, 1.3), 0.33, lens=30), KEY(1.02, H_(0.28, 1.8, 0.1), H_(0.0, -3.0, 1.0), 0.33, lens=30)])

    # ------------------------------------------------------------------ kitchen: Mom, sorry
    S("i skidded", name="skid", look="kit",
      theo=dict(path=[(0.0, K_(3.5, 0.0), -90), (0.5, K_(1.9, 0.0), -90)], mode="ease", face="T_scared", idle=False,
                clips=[("run", 0.0, 0.45, {"loop": True}), ("skid", 0.4, None, {"args": {"dur": 0.5}})]),
      cam=[KEY(0, K_(-0.6, -0.9, 1.35), K_(2.2, 0.0, 1.3), 0.32, lens=22), KEY(0.14, K_(-0.6, -0.9, 1.35), K_(2.2, 0.0, 1.3), 0.32, lens=30), KEY(0.88, K_(-0.5, -0.8, 1.35), K_(2.0, 0.0, 1.3), 0.32, lens=30)])

    pm = K_(0.55, 1.55)
    S("and mom said", name="mom_turns", look="kit",
      mom=dict(path=[(0.0, pm, 180), (0.1, pm, 180), (0.4, pm, 0)], mode="ease", face=[(0, "M_warm"), (0.35, "M_shock")]),
      cam=[KEY(0, orb(hd(pm), 1.9, 0, 3), hd(pm), 0.28), KEY(0.85, orb(hd(pm), 1.6, 0, 3), hd(pm), 0.28)])

    S("is that our", name="mom_points", look="kit", shake=(0.004, 0.3, 1.4, 8),
      mom=dict(pos=pm, yaw=0, face=[(0, "M_shock"), (0.95, "M_stern")], clips=[(lambda t: {"ArmR": {"rot": (-0.3, 1.5 * C.ease(t / 0.25), 0)}}, 0.2, None)]),
      cam=[KEY(0, orb(hd(pm), 1.8, 0, 3), hd(pm), 0.28), KEY(1.6, orb(hd(pm), 1.4, 0, 3), hd(pm), 0.28)])

    S("take it back", name="mom_stern", look="kit",
      mom=dict(pos=pm, yaw=0, face="M_stern", clips=[("jab", 0.35, None, {"args": {"dur": 1.4, "out": 0.9}})]),
      cam=[KEY(0, orb(hd(pm), 1.7, 0, 3), hd(pm), 0.28, lens=35), KEY(0.84, orb(hd(pm), 1.5, 0, 3), hd(pm), 0.28, lens=35), KEY(0.88, orb(hd(pm), 1.5, 0, 3), hd(pm), 0.28, lens=52), KEY(1.73, orb(hd(pm), 1.4, 0, 3), hd(pm), 0.28, lens=52)])

    pth5 = K_(0.5, 0.7)
    S("i said i'm sorry", name="theo_sorry", look="kit",
      theo=dict(pos=pth5, yaw=0, face="T_sorry", clips=[("sorry", 0.05, None, {"args": {"dur": 1.1}})]),
      cam=[KEY(0, orb(hd(pth5), 1.9, 0, 2), hd(pth5), 0.30), KEY(1.21, orb(hd(pth5), 1.55, 0, 2), hd(pth5), 0.30)])

    pth6 = K_(0.3, 0.0)
    hand = Vector(pth6) + Vector((-0.45, 0.47, 0.75))
    S("and held out", name="hand_out", look="kit",
      theo=dict(pos=pth6, yaw=180, face="T_sorry", clips=[("hand_out", 0.1, None, {"args": {"dur": 3.0, "sw": -0.9}})]),
      book=dict(path=[(0.0, K_(-0.15, 2.5), 0), (1.2, K_(-0.15, 1.15), 0)], mode="ease", scale=BIG, face="B_soft", idle=False,
                clips=[("book_walk", 0, 1.15, {"loop": True}), ("book_freeze", 1.15, None)]),
      cam=[KEY(0, K_(-2.0, -0.5, 1.2), hand + Vector((0.2, 0.3, -0.2)), 0.42, lens=26), KEY(1.99, K_(-1.8, -0.3, 1.15), hand + Vector((0.2, 0.3, -0.2)), 0.42, lens=26)])

    # s48 (restaged, round 2): extreme close-up from Theo's outside, the book's page-hand reaches out and a page band curls
    # round his hand; contact from +0.30 s to the end of the shot (about 1.0 s). Hand centre: shoulder pivot + swung offset.
    ringc = Vector(pth6) + Vector((-0.45, 0.34, 0.855))

    def book_grab(t):
        k = C.ease(t / 0.3)
        d = C.book_pose(leg_swing=(-0.5, 0.45), arms=(-2.4 * k, 0.3), arms_side=(-0.15, 0.3))
        d["ArmL"]["scale"] = (1 + 1.5 * k, 1 + 0.8 * k, 1 + 0.6 * k)
        return d

    S("it grabbed my finger", name="finger_page", look="kit",
      theo=dict(pos=pth6, yaw=180, face="T_sorry", clips=[("hand_out", 0.0, None, {"args": {"dur": 3.0, "sw": -0.9}})]),
      book=dict(pos=(ringc.x + 0.2255, ringc.y + 0.23, 0.0), yaw=0, scale=BIG, face="B_soft", idle=False, clips=[(book_grab, 0, None)]),
      cam=[KEY(0, ringc + Vector((-1.1, 0.25, 0.4)), ringc + Vector((0, 0.1, 0)), 0.38, lens=26), KEY(1.32, ringc + Vector((-0.95, 0.25, 0.35)), ringc + Vector((0, 0.1, 0)), 0.38, lens=26)],
      props=lambda T0, T1: toggle_spans(W["pagering"], [(T0 + 0.3, T1)]))

    # ------------------------------------------------------------------ the library
    a_t, b_t = LE_(-0.9, 0.6), LE_(0.85, 0.6)
    a_b, b_b = LE_(-0.9, 0.12), LE_(0.85, 0.12)
    S("and we walked", name="walk_to_library", look="dusk",
      theo=dict(pos=a_t, to=b_t, yaw=90, face="T_relieved", mode="lin",
                clips=[("walk", 0, None, {"loop": True}), (lambda t: {"ArmL": {"rot": (-0.1, -0.85, 0)}}, 0, None)]),
      book=dict(pos=a_b, to=b_b, yaw=35, scale=BIG, face="B_soft", mode="lin", idle=False,
                clips=[("book_walk", 0, None, {"loop": True}), (lambda t: {"ArmR": {"rot": (-0.3, 1.1, 0)}}, 0, None)]),
      cam=[KEY(0, LE_(-0.9, -3.8, 1.35), hd(a_t), 0.30, lens=30), KEY(1.32, LE_(0.85, -3.8, 1.35), hd(b_t), 0.30, lens=30)])

    sgn = wc(le["sign"])
    pth7 = LE_(1.7, 0.1)
    S("at the book drop", name="book_drop_arrive", look="dusk",
      theo=dict(pos=pth7, yaw=20, face="T_smile", clips=[("walk", 0.0, 0.3), ("tilt_head", 0.3, None, {"args": {"dur": 0.4}})]),
      book=dict(pos=LE_(2.45, 0.35), yaw=180, scale=BIG, face="B_soft"),
      cam=[KEY(0, LE_(2.1, -3.2, 1.6), sgn, 0.30, x=0.38, lens=22), KEY(0.14, LE_(2.1, -3.2, 1.6), sgn, 0.30, x=0.38, lens=34), KEY(0.66, LE_(2.1, -3.0, 1.6), sgn, 0.30, x=0.38, lens=34)],
      key=[("sign", le["sign"])])

    bd_f = le["bd_front_y"]
    bx_ = ORG["LIBE"][0] + 2.6
    slot = Vector((bx_, bd_f, 1.05))
    book_in = (bx_, bd_f + 0.16, 0.66)
    S("it climbed into", name="book_climbs", look="dusk",
      book=dict(path=[(0.0, LE_(2.6, bd_f - 0.3, 0.0), 180), (0.25, LE_(2.6, bd_f - 0.3, 0.0), 180), (1.0, LE_(2.6, bd_f - 0.2, 0.62), 180), (1.5, (bx_, bd_f + 0.16, 0.66), 180)], mode="ease",
                scale=BIG, face="B_soft", idle=False, clips=[("book_climb", 0.25, 1.2, {"loop": True, "fade": 0.1}), (lambda t: C.book_pose(), 1.2, None)]),
      cam=[KEY(0, LE_(2.6, -2.5, 0.8), LE_(2.6, bd_f, 0.3), 0.50, lens=30), KEY(1.68, LE_(2.6, -2.3, 1.0), slot, 0.34, lens=30)],
      key=[("slot", le["flap"])],
      props=lambda T0, T1: [PR.add(le["flap"], T0, rot=(0, 0, 0), mode="lin"), PR.add(le["flap"], T0 + 0.8, rot=(0, 0, 0), mode="lin"), PR.add(le["flap"], T0 + 1.0, rot=(rad(-80), 0, 0), mode="ease"),
                            PR.add(le["flap"], T1, rot=(rad(-80), 0, 0), mode="lin")])

    S("then it turned around", name="book_waves", look="dusk",
      book=dict(path=[(0.0, book_in, 180), (0.15, book_in, 180), (0.65, book_in, 360)], mode="ease", scale=BIG, face=[(0, "B_soft"), (0.55, "B_happy")], idle=False,
                clips=[(lambda t: C.book_pose(), 0, None), ("book_wave", 0.8, None, {"args": {"dur": 0.8}})]),
      cam=[KEY(0, LE_(2.6, -0.9, 1.15), (bx_, bd_f + 0.1, 1.05), 0.36, lens=32), KEY(1.63, LE_(2.6, -0.6, 1.12), (bx_, bd_f + 0.1, 1.05), 0.36, lens=32)],
      props=lambda T0, T1: [PR.add(le["flap"], T0, rot=(rad(-80), 0, 0), mode="lin"), PR.add(le["flap"], T1, rot=(rad(-80), 0, 0), mode="lin")])

    S("the slot went clang", name="flap_shut", look="dusk",
      book=dict(pos=book_in, yaw=360, scale=BIG, face="B_happy"),
      cam=[KEY(0, LE_(2.6, -0.9, 1.1), (bx_, bd_f, 1.03), 0.36, lens=24), KEY(0.14, LE_(2.6, -0.9, 1.1), (bx_, bd_f, 1.03), 0.36, lens=42), KEY(1.19, LE_(2.6, -0.8, 1.1), (bx_, bd_f, 1.03), 0.36, lens=42)],
      key=[("flap", le["flap"])],
      props=lambda T0, T1: [PR.add(le["flap"], T0 + 0.1, rot=(rad(-80), 0, 0), mode="lin"), PR.add(le["flap"], T0 + 0.35, rot=(rad(8), 0, 0), mode="ease"), PR.add(le["flap"], T0 + 0.45, rot=(0, 0, 0), mode="ease"),
                            PR.add(le["flap"], T1, rot=(0, 0, 0), mode="lin")],
      post=lambda T0, T1: [FXP["dust"].emit(T0 + 0.34 + 0.02 * i, 0.6, (bx_ + (-0.25 + 0.1 * i), bd_f - 0.1, ORG["LIBE"][2] + 0.84), vel=(0, -0.1, 0.15), size=(0.05, 0.14), n=1) for i in range(6)])

    ptb = LE_(1.3, 0.1)
    S("best sound ever", name="theo_best", look="dusk",
      theo=dict(pos=ptb, yaw=15, face="T_relieved", clips=[("wave", 0.2, 1.0, {"args": {"dur": 0.8}})]),
      cam=[KEY(0, orb(hd(ptb), 2.0, 0, 3), hd(ptb), 0.30), KEY(1.05, orb(hd(ptb), 1.7, 0, 3), hd(ptb), 0.30)])

    S("i have never been", name="theo_walks_off", look="dusk",
      theo=dict(pos=LE_(1.3, 0.1), to=LE_(0.3, -1.3), yaw=-35, face="T_relieved", mode="lin", clips=[("walk", 0, None, {"loop": True})]),
      cam=[KEY(0, LE_(1.5, -3.6, 1.55), hd(LE_(1.3, 0.1)), 0.28, lens=30), KEY(1.32, LE_(1.0, -4.3, 1.5), hd(LE_(0.3, -1.3)), 0.28, lens=30)])

    # ------------------------------------------------------------------ the sting
    pm53, pt53 = H_(-0.2, -0.3), H_(0.2, -0.3)
    S("that night i promised", name="hall_two_shot", look="hall_night",
      theo=dict(pos=pt53, yaw=0, face="T_smile", clips=[("hug_arm", 0.3, None, {"args": {"dur": 5.0, "side": "L"}})]),
      mom=dict(pos=pm53, yaw=0, face="M_warm"),
      cam=[KEY(0, H_(0.0, -3.95, 1.2), hd(H_(0.0, -0.3), 0.0) if False else (H_(0, -0.3)[0], -0.3, 1.45), 0.36, lens=26), KEY(2.32, H_(0.0, -3.5, 1.2), (H_(0, -0.3)[0], -0.3, 1.45), 0.36, lens=26)],
      key=[("hatch", h["panel"])])

    pmp = H_(0.0, -0.3)
    S("she went pale", name="mom_pale", look="hall_cold",
      mom=dict(pos=pmp, yaw=0, face=[(0, "M_warm"), (0.25, "M_pale")], clips=[("look_up", 0.5, None, {"args": {"dur": 1.0}})]),
      cam=[KEY(0, orb(hd(pmp), 2.0, 0, 3), hd(pmp), 0.28, lens=24), KEY(0.14, orb(hd(pmp), 2.0, 0, 3), hd(pmp), 0.28, lens=40), KEY(1.59, orb(hd(pmp), 1.7, 0, 3), hd(pmp), 0.28, lens=40)],
      props=lambda T0, T1: toggle_spans(bpy.data.objects["Mom_headpale"], [(T0 + 0.25, DURATION)]))

    s1c = wc(h["sign1"])
    nc = Vector(H_(0.692, 1.5, 1.33))  # coordinates from hallway_ext (0.4 x 0.45 note under the sign)
    smid = (s1c + nc) / 2
    pw = H_(-0.6, 1.5, 1.565)  # wide lens, content centre at 31% of frame height: sign and note both above the caption band
    lk58 = H_(0.69, 1.5, 1.565)
    S("rule number two", name="rule_signs", look="hall_cold",
      cam=[KEY(0, pw, lk58, 0.31, lens=12.5), KEY(0.14, pw, lk58, 0.31, lens=13.5), KEY(1.43, (pw[0] + 0.08, pw[1], pw[2]), lk58, 0.31, lens=13.5)],
      key=[("sign1", h["sign1"]), ("note", h["note"])])

    lk = Vector(h["lock"].matrix_world.translation)
    pw2 = H_(0.0, -1.4, 1.4)
    S("nobody opens the attic", name="tilt_to_hatch", look="hall_cold",
      cam=[KEY(0, pw2, smid, 0.40, lens=26), KEY(0.35, pw2, smid, 0.40, lens=26, roll=0), KEY(1.2, pw2, lk, 0.26, lens=26, roll=7), KEY(1.72, pw2, lk, 0.26, lens=26, roll=7)],
      key=[("hatch", h["panel"])],
      props=lambda T0, T1: [PR.add(h["lock"], T0 + 1.0 + 0.07 * i, rot=(0, 0, 0.12 * (1 if i % 2 else -1)), mode="lin") for i in range(8)] + [PR.add(h["lock"], T1, rot=(0, 0, 0), mode="lin")],
      post=lambda T0, T1: [FXP["dust"].emit(T0 + 1.1 + 0.05 * i, 0.7, (lk.x + 0.1 * (i % 3 - 1), lk.y, lk.z - 0.1), vel=(0, 0, -0.12), size=(0.03, 0.08), n=1) for i in range(8)])

    pa_t, pa_m = H_(0.45, 0.45), H_(-0.45, 0.45)  # 0.9 m apart: Mom's arm no longer enters Theo's torso (m8)
    S("above us", name="look_up", look="hall_cold",
      theo=dict(pos=pa_t, yaw=0, face="T_scared", clips=[("look_up", 0.0, None, {"args": {"dur": 1.0}})]),
      mom=dict(pos=pa_m, yaw=0, face="M_pale", clips=[("look_up", 0.0, None, {"args": {"dur": 1.0}}), ("pale_freeze", 0, None)]),
      cam=[KEY(0, H_(0.0, -1.5, 0.3), (H_(0, 0)[0], 0.45, 1.5), 0.30, lens=26), KEY(0.61, H_(0.0, -1.3, 0.3), (H_(0, 0)[0], 0.45, 1.5), 0.30, lens=26)])

    hp = h["hinge"]
    S("the hatch creaked", name="hatch_lock", look="hall_cold",
      cam=[KEY(0, (lk.x, lk.y - 1.0, 1.6), lk, 0.30, lens=26), KEY(0.14, (lk.x, lk.y - 1.0, 1.6), lk, 0.30, lens=42), KEY(1.05, (lk.x, lk.y - 0.9, 1.6), lk, 0.30, lens=42)],
      key=[("lock", h["lock"])],
      props=lambda T0, T1: [PR.add(h["lock"], T0, rot=(0, 0, 0), mode="lin"), PR.add(h["lock"], T0 + 0.25, rot=(0, 0, 0), mode="lin"),
                            PR.add(h["lock"], T0 + 0.7, loc=tuple(Vector(h["lock"].location) + Vector((0, 0, -0.28))), rot=(0.9, 0, 0.35), mode="ease"),
                            PR.add(h["lock"], T1 + 3.0, loc=tuple(Vector(h["lock"].location) + Vector((0, 0, -0.28))), rot=(0.9, 0, 0.35), mode="lin")] +
                           [PR.add(l, T0 + 0.25, rot=(0, 0, 0), mode="lin") for l in h["links"]] + [PR.add(l, T0 + 0.8, loc=tuple(Vector(l.location) + Vector((0, 0.0, -0.18))), rot=(0.6, 0, 0.0), mode="ease") for l in h["links"]] +
                           [PR.add(h["panel"], T0, rot=(0, 0, 0), mode="lin"), PR.add(h["panel"], T0 + 0.5, rot=(0, 0, 0), mode="lin"), PR.add(h["panel"], T1, rot=(-0.45, 0, 0), mode="ease")],
      post=lambda T0, T1: [FXP["dust"].emit(T0 + 0.3 + 0.04 * i, 0.9, (lk.x + 0.15 * (i % 4 - 1.5), lk.y - 0.2, lk.z + 0.05), vel=(0, 0, -0.1), size=(0.03, 0.09), n=1, g=-0.3) for i in range(12)])

    g0 = H_(0.0, GY)
    S("out stepped", name="giant_step_down", look="attic",
      giant=dict(path=[(0.0, (g0[0], g0[1], 2.05), 0), (0.2, (g0[0], g0[1], 2.05), 0), (1.8, (g0[0], g0[1], 0.0), 0)], mode="ease", scale=GIANT, face="B_grumpy_old", idle=False,
                 clips=[("book_step", 0.0, None, {"loop": True})]),
      cam=[KEY(0, H_(0.0, -0.5, 0.3), (g0[0], g0[1], 2.45), 0.40, lens=16), KEY(1.88, H_(0.0, -2.6, 0.3), (g0[0], g0[1], 1.7), 0.40, lens=16)],
      props=lambda T0, T1: [PR.add(h["panel"], T0, rot=(-0.45, 0, 0), mode="lin"), PR.add(h["panel"], T0 + 0.5, rot=(-2.9, 0, 0), mode="ease"), PR.add(h["panel"], T1, rot=(-2.9, 0, 0), mode="lin")],
      post=lambda T0, T1: [FXP["dust"].emit(T0 + 0.15 + 0.045 * i, 1.2, (g0[0] + 0.55 * ((i % 5) - 2) / 2, g0[1] + 0.4 * ((i % 3) - 1), 2.7), vel=(0, 0, -0.5), size=(0.012, 0.045), n=1, g=-0.2) for i in range(28)])

    g1 = H_(0.0, GY)
    S("covered in dust", name="giant_cover", look="attic",
      giant=dict(pos=g1, yaw=0, scale=GIANT, face="B_grumpy_old"),
      cam=[KEY(0, orb((g1[0], g1[1] - 0.3, 1.15), 3.6, 0, 3), (g1[0], g1[1] - 0.3, 1.15), 0.36, lens=30), KEY(0.72, orb((g1[0], g1[1] - 0.3, 1.15), 3.1, 0, 3), (g1[0], g1[1] - 0.3, 1.15), 0.36, lens=30)],
      post=lambda T0, T1: [FXP["dust"].emit(T0 + 0.025 * i, max(0.2, min(0.9, T1 - T0 - 0.025 * i - 0.03)), (g1[0] + 0.6 * ((i % 7) - 3) / 3, g1[1] - 0.5, 2.1 - 0.06 * (i % 4)), vel=(0, -0.02, -0.5), size=(0.01, 0.03), n=1, g=-0.6) for i in range(20)])

    sl26 = wc(slip26["slip"])
    S("and twenty six", name="slip_26", look="attic", flash=0.12,
      giant=dict(pos=g1, yaw=0, scale=GIANT, face="B_grumpy_old"),
      cam=[KEY(0, (sl26.x, sl26.y - 1.0, sl26.z), sl26, 0.34, lens=30), KEY(0.12, (sl26.x, sl26.y - 1.0, sl26.z), sl26, 0.34, lens=40), KEY(0.66, (sl26.x, sl26.y - 0.9, sl26.z), sl26, 0.34, lens=40)],
      key=[("slip", slip26["slip"])],
      props=lambda T0, T1: [toggle_spans(slip26["slip"], [(T0, DURATION)]), pose_slam(slip26["stamp"], T0, 0.12, 2.6, 1.0), PR.add(slip26["stamp"], DURATION, scale=1.0, mode="lin")],
      post=lambda T0, T1: FXP["ink"].emit(T0 + 0.13, 0.5, tuple(Vector(sl26) + Vector((0, -0.04, -0.27))), vel=(0, -0.1, -0.25), size=(0.03, 0.012), n=7, vspread=(0.45, 0.08, 0.1), g=-0.4, fade=0.4))

    def mom_hands_up(t):
        # kit cover_face swings the arms outward for a camera-facing character here (left arm crossed frame centre,
        # right arm vanished into the wall); mirrored sideways term, hands rise to the cheeks and hold to the end
        k = C.ease(t / 0.25)
        return {"ArmL": {"rot": (-2.45 * k, -0.85 * k, 0)}, "ArmR": {"rot": (-2.45 * k, 0.85 * k, 0)}, "Head": {"rot": (0.08 * k, 0, 0)}}

    def theo_floor(t):
        # knocked onto the floor (already seated at the cut): hips down 0.45 m, legs forward, arms down at his sides, staring up
        k = C.ease(t / 0.6)
        return {"Hips": {"loc": (0, -0.45, 0)}, "LegL": {"rot": (-1.5, 0, 0)}, "LegR": {"rot": (-1.45, 0, 0)},
                "ArmL": {"rot": (0, 0, 0)}, "ArmR": {"rot": (0, 0, 0)}, "Torso": {"rot": (-0.12, 0, 0)}, "Head": {"rot": (-0.35 - 0.12 * k, 0, 0)}}

    S("years late", name="giant_looms", look="attic",
      giant=dict(pos=g1, yaw=0, scale=GIANT, face="B_grumpy_old", clips=[("book_head_tilt", 0.35, None, {"args": {"dur": 1.2}})]),
      mom=dict(pos=H_(-PX, PY), yaw=0, face="M_pale", clips=[(mom_hands_up, 0.15, None), ("pale_freeze", 0, 0.15)]),
      theo=dict(pos=H_(PX, PY), yaw=0, face="T_scared", clips=[(theo_floor, 0, None)]),
      cam=[KEY(0, H_(0.0, CY0, CZ), (g1[0], g1[1], CAIM), 0.50, lens=CL), KEY(1.2, H_(0.0, CY1, CZ), (g1[0], g1[1], CAIM), 0.50, lens=CL)],
      post=lambda T0, T1: [FXP["dust"].emit(T0 + 0.04 * i, 0.9, (g1[0] + 0.5 * ((i % 5) - 2) / 2, g1[1] - 0.4, 2.2), vel=(0, 0, -0.3), size=(0.012, 0.04), n=1, g=-0.3) for i in range(18)])


# ==================================================================================================================
# bake and export
# ==================================================================================================================
def frames_of(t, fps):
    return int(round(t * fps))


def bake_all(cam):
    sc = bpy.context.scene
    define_shots()
    compile_shots()
    for s in SHOTS:
        if s["props"]:
            s["props"](s["start"], s["end"])
    t0 = time.time()
    for who, a in ACT.items():
        TL.bake_character_sparse(a.arm, a.layers, a.travel, DURATION, a.faces)
    print(f"characters baked {time.time() - t0:.1f}s")
    PR.bake(DURATION)
    tog = {}
    for obj, spans in W.get("_toggles", []):
        tog.setdefault(obj, []).extend(spans)
    for obj, spans in tog.items():
        vis = (1, 1, 1) if obj.scale[0] < 0.01 else None
        TL.bake_toggle(obj, sorted(spans), DURATION, visible=vis)
    for s in SHOTS:
        if s["post"]:
            s["post"](s["start"], s["end"])
    for p in FXP.values():
        p.bake(DURATION)
    shots_cam = [{"name": s["name"], "start": s["start"], "end": s["end"], "cam": s["cam"], "shake": s["shake"]} for s in SHOTS]
    TL.bake_camera(cam, shots_cam, DURATION)
    print(f"all baked {time.time() - t0:.1f}s")


def look_json(name):
    L = LOOKS[name]
    conv = Matrix.Rotation(-math.pi / 2, 4, "X")
    d = conv @ Vector(L["sun_dir"])
    out = {"world": list(L["world"]), "world_strength": L["ws"], "sun": {"dir": [round(x, 4) for x in d], "energy": L["sun_e"], "color": list(L["sun_c"])}}
    if "bg" in L:
        out["bg"] = list(L["bg"])
    return out


def export(cam):
    pub = os.path.join(ROOT, "public", "trackb-proto1")
    os.makedirs(pub, exist_ok=True)
    kw = dict(filepath=os.path.join(pub, "scene.glb"), export_format="GLB", export_cameras=True, export_lights=True,
              export_animations=True, export_force_sampling=True, export_frame_range=True, export_yup=True)
    try:
        bpy.ops.export_scene.gltf(export_animation_mode="SCENE", **kw)
        mode = "SCENE"
    except TypeError:
        bpy.ops.export_scene.gltf(**kw)
        mode = "default"
    sc = bpy.context.scene
    conv = Matrix.Rotation(-math.pi / 2, 4, "X")
    frames = []
    for f in range(sc.frame_start, sc.frame_end + 1):
        sc.frame_set(f)
        m = conv @ cam.matrix_world
        q = m.to_quaternion()
        vfov = 2 * math.degrees(math.atan(cam.data.sensor_height / 2 / cam.data.lens))
        frames.append([round(v, 5) for v in (*m.translation, q.x, q.y, q.z, q.w, vfov)])
    sun = bpy.data.objects["Sun"]
    d = (conv @ sun.matrix_world).to_quaternion() @ Vector((0, 0, -1))
    shots_json = []
    for s in SHOTS:
        e = {"name": s["name"], "start": s["start"], "end": s["end"], "id": s["id"], "look": look_json(s["look"])}
        shots_json.append(e)
    overlays = []
    for s in SHOTS:
        for (txt, a, b) in (s["overlay"] or []):
            overlays.append({"text": txt, "t0": s["start"] + a, "t1": s["start"] + (b if b is not None else s["end"] - s["start"])})
    flashes = [{"t": s["start"] + s["flash"], "dur": 1.0 / FPS} for s in SHOTS if s["flash"] is not None]
    meta = {"fps": TL.BAKE_FPS, "duration": DURATION, "frames": frames, "fields": "px py pz qx qy qz qw vfov",
            "shots": shots_json, "overlays": overlays, "flashes": flashes,
            "sun": {"dir": [round(x, 4) for x in d], "energy": sun.data.energy},
            "world": list(bpy.data.worlds["World"].node_tree.nodes["Background"].inputs["Color"].default_value)[:3],
            "world_strength": bpy.data.worlds["World"].node_tree.nodes["Background"].inputs["Strength"].default_value,
            "gltf_animation_mode": mode}
    json.dump(meta, open(os.path.join(pub, "camera.json"), "w"))
    for fps in (30, 60):  # shot table in frames for scripts/short_qa.py (planned = flash frames)
        json.dump({"shots": [{"id": s["id"], "a": frames_of(s["start"], fps), "b": frames_of(s["end"], fps), "name": s["name"]} for s in SHOTS],
                   "planned": [[frames_of(f["t"], fps), frames_of(f["t"], fps) + max(1, fps // 30) - 1] for f in flashes],
                   "mask_band": [0.56, 0.66]},  # one-word captions at 60% (TrackB.tsx CAPTION_Y_PCT): planned graphics, not pops
                  open(os.path.join(HERE, f"shots_{fps}.json"), "w"))
    print("EXPORTED", mode, "shots", len(SHOTS), "frames", FRAMES)


def check(cam, frames_arg=None):
    """Projected position (percent of frame height from the top) of visible faces and tagged key props at each shot's midpoint
    and cut frames. Flags: face outside 22-46 %, key prop bottom below 80 %, face/prop inside the caption band 56-66 %."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    out = []
    faces = [(who, o) for who, a in ACT.items() for o in a.arm.children if "_face_" in o.name]
    for s in SHOTS:
        mid = (s["start"] + s["end"]) / 2
        for label, t in (("mid", mid),):
            sc.frame_set(int(round(t * TL.BAKE_FPS)) + 1)
            row = []
            for who, o in faces:
                if o.matrix_world.to_scale()[0] < 0.01 or o.matrix_world.translation.z < -10:
                    continue
                c = world_to_camera_view(sc, cam, o.matrix_world.translation)
                if c.z > 0 and -0.2 < c.x < 1.2:
                    y = (1 - c.y) * 100
                    flag = "" if 22 <= y <= 46 and not 56 <= y <= 66 else " !"
                    row.append(f"{o.name.split('_face_')[1]} x{c.x * 100:.0f} y{y:.0f}{flag}")
            for nm, ob in s["key"]:
                pts = []
                for oo in [ob] + list(ob.children_recursive):
                    if oo.type != "MESH":
                        continue
                    for v in oo.bound_box:
                        pts.append(world_to_camera_view(sc, cam, oo.matrix_world @ Vector(v)))
                if pts:
                    ys = [(1 - p.y) * 100 for p in pts]
                    flag = " !" if max(ys) > 80 else ""
                    row.append(f"[{nm} y{min(ys):.0f}-{max(ys):.0f}{flag}]")
            out.append(f"{s['id']:2d} {s['name']:28s} t{mid:6.2f} " + "  ".join(row))
    print("\n".join(out))


def render_preview(cam, outdir, fps=30):
    """Quick Eevee previews of every shot midpoint (layout only: per-shot looks are applied by the composition)."""
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = 360, 640
    sc.render.image_settings.file_format = "JPEG"
    sc.view_settings.view_transform = "Standard"
    outdir = os.path.abspath(outdir)
    os.makedirs(outdir, exist_ok=True)
    only = None
    if "--only" in argv:
        only = [int(x) for x in argv[argv.index("--only") + 1].split(",")]
    for s in SHOTS:
        if only and s["id"] not in only:
            continue
        ts = [(s["start"] + s["end"]) / 2] if not only else [s["start"] + 1 / 30, (s["start"] + s["end"]) / 2, s["end"] - 1 / 30]
        for k, t in enumerate(ts):
            sc.frame_set(int(round(t * TL.BAKE_FPS)) + 1)
            sc.render.filepath = os.path.join(outdir, f"p{s['id']:02d}" + (f"_{k}" if only else "") + ".jpg")
            bpy.ops.render.render(write_still=True)


cam = build()
bake_all(cam)
if "--save" in argv:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "scene.blend"))
if "--check" in argv:
    check(cam)
if "--preview" in argv:
    render_preview(cam, argv[argv.index("--preview") + 1])
if "--export" in argv:
    export(cam)
