"""Blocky toy-figure rig (original design in the generic 'blocky avatar' genre).

One armature per character with a fixed bone set, so every clip in clips.py works on every character:
  Root (ground, drives travel) > Hips > Torso > Head ; Torso > ArmL, ArmR ; Hips > LegL, LegR ; LegL > ShoeL ; LegR > ShoeR
Body parts are separate rigid meshes parented to bones (no skin weights: blocky figures bend only at joints).
Faces are decal planes on the head; several can exist and are switched by scaling (glTF can animate scale, not textures).
Units: 1 stud = 0.3 m. Character is 5.2 studs tall.
"""
import bpy, math, os
from mathutils import Vector

S = 0.3  # metres per stud
ASSETS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")


def mat(name, rgb, rough=0.55, metal=0.0, image=None, alpha=False):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.2  # toy plastic: less sky sheen, more colour
    if image:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(os.path.join(ASSETS, image), check_existing=True)
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        if alpha:
            nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
            for attr, val in (("surface_render_method", "DITHERED"), ("blend_method", "CLIP")):
                try:
                    setattr(m, attr, val)
                except Exception:
                    pass
    return m


def box(name, size, loc, material, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
        bpy.ops.object.modifier_apply(modifier=b.name)
    bpy.ops.object.shade_smooth() if bevel else None
    o.data.materials.append(material)
    return o


def cyl(name, r, h, loc, material, rot=(0, 0, 0), verts=32, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
        bpy.ops.object.modifier_apply(modifier=b.name)
        bpy.ops.object.shade_smooth()
    o.data.materials.append(material)
    return o


def parent_to_bone(obj, arm, bone):
    mw = obj.matrix_world.copy()
    obj.parent = arm
    obj.parent_type = "BONE"
    obj.parent_bone = bone
    obj.matrix_world = mw


# joint pivots in studs (x right, y back, z up), relative to Root at the feet
JOINTS = {
    "Hips": (0, 0, 2.0), "Torso": (0, 0, 2.0), "Head": (0, 0, 4.0),
    "ArmL": (-1.5, 0, 3.75), "ArmR": (1.5, 0, 3.75),
    "LegL": (-0.5, 0, 2.0), "LegR": (0.5, 0, 2.0),
    "ShoeL": (-0.5, -0.15, 0.0), "ShoeR": (0.5, -0.15, 0.0),
}
PARENT = {"Hips": "Root", "Torso": "Hips", "Head": "Torso", "ArmL": "Torso", "ArmR": "Torso",
          "LegL": "Hips", "LegR": "Hips", "ShoeL": "LegL", "ShoeR": "LegR"}


def build_character(name, skin=(1.0, 0.8, 0.45), shirt=(0.2, 0.5, 0.95), pants=(0.15, 0.2, 0.35),
                    shoes=(0.9, 0.15, 0.15), hair=(0.25, 0.15, 0.08), faces=("smile", "worried"), location=(0, 0, 0),
                    hair_style="block", pale_shell=None):
    """Returns the armature object. Child meshes are named <name>_<part>.
    hair_style: "block" (PoC default), "spiky" (extra spikes on the block) or "long" (back and side locks).
    pale_shell: colour tuple -> adds <name>_headpale, a slightly larger head shell (hidden at scale 0.001) that a
    timeline toggle can show for a 'face drains of colour' beat (material colour cannot be animated in glTF)."""
    bpy.ops.object.armature_add(location=location)
    arm = bpy.context.active_object
    arm.name = name
    arm.data.name = name + "_rig"
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.data.edit_bones
    root = eb[0]
    root.name = "Root"
    root.head = (0, 0, 0)
    root.tail = (0, 0.6 * S, 0)
    for b, (x, y, z) in JOINTS.items():
        e = eb.new(b)
        e.head = (x * S, y * S, z * S)
        # bones point up (+Z) so rotations read the same on every limb: X = swing forward/back
        e.tail = (x * S, y * S, z * S + 0.5 * S)
        e.parent = eb[PARENT[b]]
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in arm.pose.bones:
        pb.rotation_mode = "XYZ"

    m_skin, m_shirt, m_pants = mat(f"{name}_skin", skin), mat(f"{name}_shirt", shirt), mat(f"{name}_pants", pants)
    m_shoes, m_hair = mat(f"{name}_shoes", shoes, 0.4), mat(f"{name}_hair", hair, 0.7)
    L = Vector(location)
    parts = [
        (box(f"{name}_torso", (2 * S, 1 * S, 2 * S), L + Vector((0, 0, 3.0 * S)), m_shirt), "Torso"),
        (cyl(f"{name}_head", 0.62 * S, 1.2 * S, L + Vector((0, 0, 4.6 * S)), m_skin, bevel=0.05), "Head"),
        (box(f"{name}_hair", (1.36 * S, 1.36 * S, 0.45 * S), L + Vector((0, 0.05 * S, 5.15 * S)), m_hair, 0.05), "Head"),
        (box(f"{name}_armL", (1 * S, 1 * S, 2 * S), L + Vector((-1.5 * S, 0, 3.0 * S)), m_skin), "ArmL"),
        (box(f"{name}_armR", (1 * S, 1 * S, 2 * S), L + Vector((1.5 * S, 0, 3.0 * S)), m_skin), "ArmR"),
        (box(f"{name}_sleeveL", (1.04 * S, 1.04 * S, 0.8 * S), L + Vector((-1.5 * S, 0, 3.6 * S)), m_shirt), "ArmL"),
        (box(f"{name}_sleeveR", (1.04 * S, 1.04 * S, 0.8 * S), L + Vector((1.5 * S, 0, 3.6 * S)), m_shirt), "ArmR"),
        (box(f"{name}_legL", (1 * S, 1 * S, 2 * S), L + Vector((-0.5 * S, 0, 1.0 * S)), m_pants), "LegL"),
        (box(f"{name}_legR", (1 * S, 1 * S, 2 * S), L + Vector((0.5 * S, 0, 1.0 * S)), m_pants), "LegR"),
        # shoes: pivot at the sole so scaling grows them out of the floor, toes forward (-Y)
        (box(f"{name}_shoeL", (1.1 * S, 1.5 * S, 0.45 * S), L + Vector((-0.5 * S, -0.2 * S, 0.225 * S)), m_shoes, 0.08), "ShoeL"),
        (box(f"{name}_shoeR", (1.1 * S, 1.5 * S, 0.45 * S), L + Vector((0.5 * S, -0.2 * S, 0.225 * S)), m_shoes, 0.08), "ShoeR"),
    ]
    if hair_style == "spiky":
        for i, (dx, tilt, hgt) in enumerate([(-0.5, 0.35, 0.65), (-0.17, 0.12, 0.8), (0.17, -0.12, 0.8), (0.5, -0.35, 0.65)]):
            sp = box(f"{name}_spike{i}", (0.34 * S, 0.34 * S, hgt * S), L + Vector((dx * S, 0.05 * S, (5.35 + hgt / 2) * S)), m_hair, 0.04)
            sp.rotation_euler = (0, tilt, 0)
            parts.append((sp, "Head"))
        sp = box(f"{name}_spikeB", (0.34 * S, 0.34 * S, 0.7 * S), L + Vector((0, 0.45 * S, 5.4 * S)), m_hair, 0.04)
        sp.rotation_euler = (-0.5, 0, 0)
        parts.append((sp, "Head"))
    elif hair_style == "long":
        parts.append((box(f"{name}_hairBack", (1.36 * S, 0.5 * S, 1.9 * S), L + Vector((0, 0.5 * S, 4.35 * S)), m_hair, 0.05), "Head"))
        for sx in (-1, 1):
            parts.append((box(f"{name}_hairSide{sx}", (0.3 * S, 0.9 * S, 1.2 * S), L + Vector((sx * 0.66 * S, 0.2 * S, 4.6 * S)), m_hair, 0.04), "Head"))
        parts.append((box(f"{name}_bun", (0.7 * S, 0.7 * S, 0.5 * S), L + Vector((0, 0.35 * S, 5.55 * S)), m_hair, 0.05), "Head"))
    if pale_shell:
        ps = cyl(f"{name}_headpale", 0.62 * S + 0.0012, 1.2 * S + 0.0024, L + Vector((0, 0, 4.6 * S)), mat(f"{name}_pale", pale_shell, 0.6), bevel=0.05)
        ps.scale = (0.001, 0.001, 0.001)
        parts.append((ps, "Head"))
    for i, f in enumerate(faces):
        bpy.ops.mesh.primitive_plane_add(size=1.0 * S, location=L + Vector((0, -0.625 * S, 4.6 * S)), rotation=(math.pi / 2, 0, 0))
        p = bpy.context.active_object
        p.name = f"{name}_face_{f}"
        p.data.materials.append(mat(f"face_{f}", (1, 1, 1), 0.6, image=f"face_{f}.png", alpha=True))
        if i > 0:
            p.scale = (0.001, 0.001, 0.001)
        parts.append((p, "Head"))
    for o, b in parts:
        parent_to_bone(o, arm, b)
    return arm
