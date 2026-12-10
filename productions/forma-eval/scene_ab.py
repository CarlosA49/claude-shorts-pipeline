"""Forma evaluation A/B scene (2026-12-05). Same rig, clips, bake, camera and export for both variants:
  kit   - current route: env.hallway, props.chair/table and rig.build_character (all modelled in Blender)
  forma - meshes from Forma GLBs (productions/forma-eval/forma/out/*.glb, built by tools/forma_build.py); the character's Forma meshes are swapped into the
          kit rig's part objects, so bones, pivots, clips and face decals are the kit's. Face decals stay Blender planes
          (Forma has no image textures).
blender -b --factory-startup --python productions/forma-eval/scene_ab.py -- kit|forma [--save]
Writes public/forma-eval/<variant>/scene.glb + camera.json.
"""
import bpy, sys, os, json, math, time
from mathutils import Matrix, Vector
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "blender"))
from kit import rig, env, props, timeline as TL  # noqa: E402
from forma_bridge import import_glb, swap_character_meshes  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
VARIANT = argv[0] if argv else "kit"
DURATION = 6.0
PROPS_AT = Vector((5.0, 0.0, 0.0))
SHOTS = [
    {"name": "s1_hall_walk", "start": 0.0, "end": 3.0,
     "cam": [(0, (0.0, -3.6, 1.15), (0.0, 0.0, 0.85), 26), (3.0, (0.0, -4.2, 1.25), (0.0, -0.4, 0.85), 26)]},
    {"name": "s2_props", "start": 3.0, "end": 6.0,
     "cam": [(0, (6.6, -3.0, 1.45), (5.7, 0.0, 0.65), 24), (3.0, (6.4, -2.6, 1.35), (5.6, 0.0, 0.65), 26)]},
]
LAYERS = [
    {"clip": "walk", "start": 0.0, "end": 3.0, "loop": True, "fade": 0.15},
    {"clip": "idle", "start": 2.9, "end": 6.0, "loop": True, "fade": 0.3, "weight": 0.8},
    {"clip": "point", "start": 3.6, "end": 5.0},
    {"clip": "shrug", "start": 5.0, "end": 5.9},
]
TRAVEL = [(0.0, (0.0, 2.6, 0), 0), (2.99, (0.0, -0.9, 0), 0), (3.0, (4.55, -0.85, 0), 0), (6.0, (4.55, -0.85, 0), 0)]
FACES = [(0, "smile"), (4.4, "worried")]


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = TL.BAKE_FPS
    sc.frame_start, sc.frame_end = 1, int(round(DURATION * TL.BAKE_FPS)) + 1
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    out = os.path.join(HERE, "forma", "out")  # tools/forma_build.py output
    if VARIANT == "kit":
        env.hallway((0, 0, 0))
        props.chair("chair", tuple(PROPS_AT))
        props.table("table", tuple(PROPS_AT + Vector((1.4, 0, 0))))
        rig.box("p_floor", (4, 4, 0.2), tuple(PROPS_AT + Vector((1, 0, -0.1))), rig.mat("p_floor", (0.42, 0.42, 0.42), 0.8), 0)
    else:
        import_glb(os.path.join(out, "set.glb"))
        env.lamp("HallLamp", (0, -0.6, 2.5), 100, size=0.4)
        import_glb(os.path.join(out, "props.glb"), offset=PROPS_AT)
    env.lighting()
    tom = rig.build_character("Tom", faces=("smile", "worried"))
    swapped = swap_character_meshes(tom, os.path.join(out, "character.glb")) if VARIANT == "forma" else []
    print("SWAPPED", len(swapped), swapped)
    TL.bake_character(tom, LAYERS, TRAVEL, DURATION, FACES)
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.name = "ShotCam"
    sc.camera = cam
    TL.bake_camera(cam, SHOTS, DURATION)
    return cam


def export(cam):
    pub = os.path.join(ROOT, "public", "forma-eval", VARIANT)
    os.makedirs(pub, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(pub, "scene.glb"), export_format="GLB", export_cameras=True,
                              export_lights=True, export_animations=True, export_force_sampling=True,
                              export_frame_range=True, export_yup=True, export_animation_mode="SCENE")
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
    bg = next(n for n in bpy.data.worlds["World"].node_tree.nodes if n.type == "BACKGROUND")
    json.dump({"fps": TL.BAKE_FPS, "duration": DURATION, "frames": frames, "fields": "px py pz qx qy qz qw vfov",
               "shots": [{k: s[k] for k in ("name", "start", "end")} for s in SHOTS],
               "sun": {"dir": [round(x, 4) for x in d], "energy": sun.data.energy},
               "world": list(bg.inputs["Color"].default_value)[:3], "world_strength": bg.inputs["Strength"].default_value},
              open(os.path.join(pub, "camera.json"), "w"))
    json.dump({"shots": [{"id": i + 1, "a": round(s["start"] * 30), "b": round(s["end"] * 30)} for i, s in enumerate(SHOTS)]},
              open(os.path.join(HERE, "shots_30.json"), "w"))


t0 = time.time()
cam = build()
t1 = time.time()
if "--save" in argv:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, f"scene_{VARIANT}.blend"))
export(cam)
print(f"TIMING build {t1 - t0:.2f}s export {time.time() - t1:.2f}s")
