"""Book rig (original character: a library book with two small legs, page-hands and a decal face).

Same conventions as rig.py: one armature, fixed bones that all point +Z (Root points +Y), rigid meshes parented to
bones, decal faces switched by scale. Clip channels (swing, side, yaw) map onto bone X, Z, Y exactly as for the
humanoid, so timeline.bake_character works unchanged. Bones:
  Root (ground; its scale sizes the whole book) > Body (pivot at the centre of the cover block)
  Body > LegL, LegR (hips at the bottom edge), ArmL, ArmR (page-hands at the sides), FlapT (loose top page)
Sizes at Root scale 1: cover 0.40 x 0.52 m, thickness 0.12 m, legs 0.20 m. Sizes used in "The Late Book":
tiny 0.45, grown 0.7, big 1.0 (day ten), giant 3.0 (as big as a door).
"""
import bpy, math
from mathutils import Vector
from .rig import mat, box, cyl, parent_to_bone

W, H, T, LEG_H = 0.40, 0.52, 0.12, 0.20
BONES = {  # name: (head (x, y, z) in metres, parent)
    "Body": ((0, 0, LEG_H + H / 2), "Root"),
    "LegL": ((-0.09, 0, LEG_H), "Body"), "LegR": ((0.09, 0, LEG_H), "Body"),
    "ArmL": ((-W / 2 - 0.005, 0, LEG_H + H * 0.62), "Body"), "ArmR": ((W / 2 + 0.005, 0, LEG_H + H * 0.62), "Body"),
    "FlapT": ((0, 0.03, LEG_H + H), "Body"),
}


def build_book(name, cover_img="cover_volcano.png", faces=("B_sleepy",), cover=(0.91, 0.44, 0.12), pages=(0.97, 0.93, 0.80),
               legs=(0.15, 0.25, 0.55), shoes=(0.95, 0.95, 0.95), location=(0, 0, 0), dusty=False):
    bpy.ops.object.armature_add(location=location)
    arm = bpy.context.active_object
    arm.name = name
    arm.data.name = name + "_rig"
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.data.edit_bones
    root = eb[0]
    root.name = "Root"
    root.head = (0, 0, 0)
    root.tail = (0, 0.18, 0)
    for b, ((x, y, z), par) in BONES.items():
        e = eb.new(b)
        e.head = (x, y, z)
        e.tail = (x, y, z + 0.12)
        e.parent = eb[par]
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in arm.pose.bones:
        pb.rotation_mode = "XYZ"

    L = Vector(location)
    zc = LEG_H + H / 2
    m_cover = mat(f"{name}_cover", cover, 0.6)
    m_pages = mat(f"{name}_pages", pages, 0.8)
    m_legs, m_shoes = mat(f"{name}_legs", legs, 0.6), mat(f"{name}_shoes", shoes, 0.4)
    parts = [
        (box(f"{name}_front", (W, 0.016, H), L + Vector((0, -T / 2 + 0.008, zc)), m_cover, 0.012), "Body"),
        (box(f"{name}_back", (W, 0.016, H), L + Vector((0, T / 2 - 0.008, zc)), m_cover, 0.012), "Body"),
        (box(f"{name}_spine", (0.04, T, H), L + Vector((-W / 2 + 0.02, 0, zc)), m_cover, 0.012), "Body"),
        (box(f"{name}_pages", (W - 0.06, T - 0.036, H - 0.024), L + Vector((0.016, 0, zc)), m_pages, 0.004), "Body"),
        (box(f"{name}_flapT", (W - 0.1, 0.01, 0.12), L + Vector((0.0, 0.03, LEG_H + H + 0.06)), m_pages, 0.003), "FlapT"),
    ]
    for sx, bn in ((-1, "L"), (1, "R")):
        x = sx * 0.09
        parts.append((box(f"{name}_leg{bn}", (0.08, 0.08, 0.17), L + Vector((x, 0, LEG_H - 0.085)), m_legs, 0.01), "Leg" + bn))
        parts.append((box(f"{name}_shoe{bn}", (0.10, 0.15, 0.05), L + Vector((x, -0.025, 0.025)), m_shoes, 0.012), "Leg" + bn))
        # page-hand: a thin leaf hanging from the shoulder (pivot at its top)
        ax = sx * (W / 2 + 0.005 + 0.012)
        parts.append((box(f"{name}_arm{bn}", (0.02, 0.1, 0.19), L + Vector((ax, 0, LEG_H + H * 0.62 - 0.095)), m_pages, 0.004), "Arm" + bn))
    # cover art (title + volcano; the lower third is left free for the face) and decal faces on the front
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=L + Vector((0, -T / 2 - 0.0004, zc)), rotation=(math.pi / 2, 0, 0))
    art = bpy.context.active_object
    art.name = f"{name}_art"
    art.scale = (W, H, 1)
    bpy.ops.object.transform_apply(scale=True)
    art.data.materials.append(mat(f"cover_{cover_img}", (1, 1, 1), 0.6, image=cover_img))
    parts.append((art, "Body"))
    for i, f in enumerate(faces):
        bpy.ops.mesh.primitive_plane_add(size=0.2, location=L + Vector((0, -T / 2 - 0.0009, LEG_H + 0.28 * H)), rotation=(math.pi / 2, 0, 0))
        p = bpy.context.active_object
        p.name = f"{name}_face_{f}"
        p.data.materials.append(mat(f"face_{f}", (1, 1, 1), 0.6, image=f"face_{f}.png", alpha=True))
        if i > 0:
            p.scale = (0.001, 0.001, 0.001)
        parts.append((p, "Body"))
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=L + Vector((0, -T / 2 - 0.0013, LEG_H + 0.8 * H)), rotation=(math.pi / 2, 0, 0))
    st = bpy.context.active_object  # LATE stamp (hidden until the slam)
    st.name = f"{name}_stamp"
    st.scale = (0.3, 0.14, 1)
    bpy.ops.object.transform_apply(scale=True)
    st.data.materials.append(mat("img_stamp_late.png_a", (1, 1, 1), 0.7, image="stamp_late.png", alpha=True))
    st.scale = (0.001, 0.001, 0.001)
    parts.append((st, "Body"))
    if dusty:  # cobwebs in the top corners, dust crust on the page edge
        for i, (cx, flip) in enumerate(((-W / 2 + 0.07, 1), (W / 2 - 0.07, -1))):
            bpy.ops.mesh.primitive_plane_add(size=0.14, location=L + Vector((cx, -T / 2 - 0.0016, LEG_H + H - 0.07)), rotation=(math.pi / 2, 0, 0))
            c = bpy.context.active_object
            c.name = f"{name}_web{i}"
            c.scale = (flip, 1, 1)
            bpy.ops.object.transform_apply(scale=True)
            c.data.materials.append(mat("cobweb", (1, 1, 1), 0.9, image="cobweb.png", alpha=True))
            parts.append((c, "Body"))
    for o, b in parts:
        parent_to_bone(o, arm, b)
    return arm
