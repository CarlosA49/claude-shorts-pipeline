"""PoC 'Shoe Size' (original): build the Blender scene from the kit, bake the timeline, export for three.js,
and optionally render with Eevee.

blender -b --factory-startup --python productions/poc-roblox/scene.py -- [--save] [--export] [--render FPS OUTDIR [--frames A-B]] [--samples N]
Times below come from voice/words.json (MCP word timestamps, re-timed by voice/assemble.py).
"""
import bpy, sys, os, json, math, time
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "blender"))
from kit import rig, clips, env, timeline as TL  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DURATION = 12.5
KID_SPOT = (0.5, 1.25, 0)
HALL = (20, 0, 0)

SHOTS = [
    {"name": "s1_wide_walk_in", "start": 0.0, "end": 3.5,
     "cam": [(0, (0.3, -6.4, 1.9), (-0.2, 1.0, 1.0), 28), (3.5, (0.45, -4.8, 1.7), (0.3, 1.1, 0.95), 30)]},
    {"name": "s2_mom_asks", "start": 3.5, "end": 6.7,
     "cam": [(0, (1.9, -1.0, 1.55), (0.5, 1.25, 1.25), 35), (3.2, (1.6, -0.55, 1.5), (0.5, 1.25, 1.3), 38)]},
    {"name": "s3_not_me", "start": 6.7, "end": 8.9,
     "cam": [(0, (0.5, -1.15, 0.95), (0.5, 1.25, 0.78), 40), (1.6, (0.5, -0.95, 0.9), (0.5, 1.25, 0.72), 40),
             (1.75, (0.5, -1.25, 0.85), (0.5, 1.25, 0.62), 36), (2.2, (0.5, -1.3, 0.85), (0.5, 1.25, 0.62), 36)]},
    {"name": "s4_shoes_low", "start": 8.9, "end": 10.2,
     "cam": [(0, (1.15, -0.55, 0.32), (0.5, 1.25, 0.62), 22), (1.3, (1.25, -0.75, 0.3), (0.5, 1.25, 0.7), 21)]},
    {"name": "s5_hallway", "start": 10.2, "end": 12.5,
     "cam": [(0, (20.0, -3.6, 1.15), (20.0, 0.0, 0.85), 26), (2.3, (20.0, -4.4, 1.3), (20.0, -0.4, 0.85), 26)]},
]

KID_LAYERS = [
    {"clip": "walk", "start": 0.0, "end": 2.75, "loop": True, "fade": 0.15},
    {"clip": "idle", "start": 2.6, "end": 12.5, "loop": True, "fade": 0.3, "weight": 0.8},
    {"clip": "look_around", "start": 4.55, "end": 6.3},
    {"clip": "shrug", "start": 7.45, "end": 8.35},
    {"clip": "startle", "start": 8.35, "end": 8.7},
    {"clip": "point", "start": 8.95, "end": 10.15},
    {"clip": lambda t: clips.shoe_grow(t, 1.0, 1.8), "start": 8.35},
    {"clip": lambda t: clips.shoe_grow(t, 1.8, 3.2), "start": 9.82},
    {"clip": "waddle", "start": 10.2, "end": 11.65, "loop": True, "fade": 0.1},
    {"clip": "startle", "start": 11.65, "end": 12.0},
]
KID_TRAVEL = [
    (0.0, (-2.4, -0.7, 0), 90), (2.55, (0.5, 1.2, 0), 70), (3.0, KID_SPOT, 0),
    (10.19, KID_SPOT, 0), (10.2, (HALL[0], 1.6, 0), 0), (11.65, (HALL[0], -0.7, 0), 0), (12.5, (HALL[0], -0.75, 0), 0),
]
KID_FACES = [(0, "smile"), (4.7, "worried"), (7.4, "smile"), (8.4, "worried"), (8.9, "smile"), (9.85, "worried")]


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = TL.BAKE_FPS
    sc.frame_start, sc.frame_end = 1, int(round(DURATION * TL.BAKE_FPS)) + 1
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    env.kitchen()
    env.hallway(HALL)
    env.lighting()
    kid = rig.build_character("Kid", shirt=(0.98, 0.78, 0.15), pants=(0.2, 0.35, 0.75), shoes=(0.9, 0.12, 0.12))
    TL.bake_character(kid, KID_LAYERS, KID_TRAVEL, DURATION, KID_FACES)
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.name = "ShotCam"
    sc.camera = cam
    TL.bake_camera(cam, SHOTS, DURATION)
    return cam


def export(cam):
    pub = os.path.join(ROOT, "public", "poc-roblox")
    os.makedirs(pub, exist_ok=True)
    kw = dict(filepath=os.path.join(pub, "scene.glb"), export_format="GLB", export_cameras=True, export_lights=True,
              export_animations=True, export_force_sampling=True, export_frame_range=True, export_yup=True)
    try:
        bpy.ops.export_scene.gltf(export_animation_mode="SCENE", **kw)
        mode = "SCENE"
    except TypeError:
        bpy.ops.export_scene.gltf(**kw)
        mode = "default"
    # camera track as JSON (glTF cannot animate lens/FOV without KHR_animation_pointer)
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
    d = (conv @ sun.matrix_world).to_quaternion() @ __import__("mathutils").Vector((0, 0, -1))
    meta = {"fps": TL.BAKE_FPS, "duration": DURATION, "frames": frames, "fields": "px py pz qx qy qz qw vfov",
            "shots": [{k: s[k] for k in ("name", "start", "end")} for s in SHOTS],
            "sun": {"dir": [round(x, 4) for x in d], "energy": sun.data.energy},
            "world": list(bpy.data.worlds["World"].node_tree.nodes["Background"].inputs["Color"].default_value)[:3],
            "world_strength": bpy.data.worlds["World"].node_tree.nodes["Background"].inputs["Strength"].default_value,
            "gltf_animation_mode": mode}
    json.dump(meta, open(os.path.join(pub, "camera.json"), "w"))
    for fps in (30, 60):  # shot table in frames for scripts/short_qa.py
        json.dump({"shots": [{"id": i + 1, "a": round(s["start"] * fps), "b": round(s["end"] * fps)} for i, s in enumerate(SHOTS)]},
                  open(os.path.join(HERE, f"shots_{fps}.json"), "w"))
    print("EXPORTED", mode)


def render(fps, outdir, frames=None, samples=16):
    outdir = os.path.abspath(outdir)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"
    ee = sc.eevee
    for attr, val in (("taa_render_samples", samples), ("use_shadows", True), ("use_raytracing", False),
                      ("shadow_ray_count", 1), ("shadow_step_count", 6)):
        try:
            setattr(ee, attr, val)
        except Exception:
            pass
    sc.view_settings.view_transform = "Standard"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.film_transparent = False
    step = TL.BAKE_FPS // fps
    n_out = int(round(DURATION * fps))
    if not frames:
        ks = range(n_out)
    elif "," in frames or "-" not in frames:
        ks = [int(x) for x in frames.split(",")]
    else:
        a, b = map(int, frames.split("-")); ks = range(a, b + 1)
    os.makedirs(outdir, exist_ok=True)
    t0 = time.time()
    for k in ks:
        dst = os.path.join(outdir, f"f{k:05d}.png")
        if os.path.exists(dst):
            continue  # resume
        sc.frame_set(1 + k * step)
        sc.render.filepath = dst
        bpy.ops.render.render(write_still=True)
    print(f"RENDERED {len(ks)} frames in {time.time() - t0:.1f}s")


cam = build()
if "--save" in argv:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "scene.blend"))
if "--export" in argv:
    export(cam)
if "--render" in argv:
    i = argv.index("--render")
    fr = argv[argv.index("--frames") + 1] if "--frames" in argv else None
    sm = int(argv[argv.index("--samples") + 1]) if "--samples" in argv else 16
    render(int(argv[i + 1]), argv[i + 2], fr, sm)
