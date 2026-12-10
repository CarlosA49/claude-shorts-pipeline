"""Small reusable props for the blocky sets (Principled BSDF only; image textures for text, drawn in
blender/make_textures.py). Units are metres. Every builder returns the objects the timeline may need to animate.
Objects that swing (doors, flaps, hatches) have their origin at the hinge, so a rotation key is all that is needed."""
import bpy, math, random
from mathutils import Vector, Matrix
from .rig import mat, box, cyl

CAL = dict(w=600, h=760, top=140, cols=5, rows=6)


def parent_to(child, parent):
    child.parent = parent
    child.matrix_parent_inverse = parent.matrix_world.inverted()


def group(name, parts, loc):
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=loc)
    g = bpy.context.active_object
    g.name = name
    g.empty_display_size = 0.05
    for p in parts:
        parent_to(p, g)
    return g


def set_origin(obj, pt):
    pt = Vector(pt)
    obj.data.transform(Matrix.Translation(-(pt - obj.location)))
    obj.location = pt


def emit(name, rgb, strength=1.0, rough=0.6):
    m = mat(name, rgb, rough)
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Emission Color"].default_value = (*rgb, 1)
    b.inputs["Emission Strength"].default_value = strength
    return m


def decal(name, img, w, h, loc, yaw=0.0, alpha=False, rough=0.7, roll=0.0, flat=False):
    """Textured plane. yaw 0 faces -Y (toward a camera at the south); +90 faces +X, -90 faces -X, 180 faces +Y.
    flat=True lays it on the floor/table facing up (yaw turns it about the vertical)."""
    rot = (0, 0, math.radians(yaw)) if flat else (math.pi / 2, math.radians(roll), math.radians(yaw))
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = (w, h, 1)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat(f"img_{img}" + ("_a" if alpha else ""), (1, 1, 1), rough, image=img, alpha=alpha))
    return o


def chair(name, loc, yaw=0.0, color=(0.55, 0.36, 0.2), tilt=0.0):
    m = mat(f"{name}_wood", color, 0.6)
    x, y, z = loc
    parts = [box(f"{name}_seat", (0.42, 0.42, 0.04), (x, y, z + 0.43), m, 0.01)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box(f"{name}_leg{sx}{sy}", (0.04, 0.04, 0.41), (x + sx * 0.18, y + sy * 0.18, z + 0.205), m, 0.005))
        parts.append(box(f"{name}_post{sx}", (0.04, 0.04, 0.5), (x + sx * 0.18, y + 0.19, z + 0.7), m, 0.005))
    parts.append(box(f"{name}_back", (0.38, 0.03, 0.14), (x, y + 0.19, z + 0.86), m, 0.005))
    parts.append(box(f"{name}_back2", (0.38, 0.03, 0.1), (x, y + 0.19, z + 0.66), m, 0.005))
    g = group(name, parts, loc)
    g.rotation_euler = (tilt, 0, math.radians(yaw))
    return g


def table(name, loc, size=(1.5, 0.9), height=0.75, color=(0.5, 0.33, 0.2)):
    m = mat(f"{name}_wood", color, 0.55)
    x, y, z = loc
    parts = [box(f"{name}_top", (size[0], size[1], 0.05), (x, y, z + height - 0.025), m, 0.012)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box(f"{name}_leg{sx}{sy}", (0.07, 0.07, height - 0.05), (x + sx * (size[0] / 2 - 0.07), y + sy * (size[1] / 2 - 0.07), z + (height - 0.05) / 2), m, 0.008))
    return group(name, parts, loc)


def calendar(name, center, yaw, w=0.5, circle_day=10):
    """Wall calendar (days 1-30, 5 columns). Returns dict: page, marks {day: X plane}, ring (around circle_day), cell(day)->(x, z) offsets."""
    h = w * CAL["h"] / CAL["w"]
    cx, cy, cz = center
    page = decal(f"{name}_page", "calendar.png", w, h, center, yaw)
    ch = (CAL["h"] - CAL["top"] - 10) / CAL["rows"]
    cw = CAL["w"] / CAL["cols"]
    a = math.radians(yaw)
    right = Vector((math.cos(a), math.sin(a), 0))  # screen-right direction of the page for a viewer in front of it

    def cell(day):
        r, c = divmod(day - 1, CAL["cols"])
        u = (c + 0.5) * cw / CAL["w"]
        v = (CAL["top"] + (r + 0.5) * ch) / CAL["h"]
        return Vector(center) + right * ((u - 0.5) * w) + Vector((0, 0, (0.5 - v) * h))

    marks = {}
    n = Vector((math.sin(a), -math.cos(a), 0))  # page normal
    for d in range(1, circle_day):
        p = cell(d) + n * 0.003
        marks[d] = decal(f"{name}_x{d}", "xmark.png", cw / CAL["w"] * w * 0.85, ch / CAL["h"] * h * 0.85, p, yaw, alpha=True)
        marks[d].scale = (0.001, 0.001, 0.001)
    ring = decal(f"{name}_ring", "ring.png", cw / CAL["w"] * w * 1.05, ch / CAL["h"] * h * 1.05, cell(circle_day) + n * 0.004, yaw, alpha=True)
    ring.scale = (0.001, 0.001, 0.001)
    return {"page": page, "marks": marks, "ring": ring, "cell": cell, "normal": n, "w": w, "h": h}


def hinged_box(name, size, loc, hinge, material, bevel=0.01):
    o = box(name, size, loc, material, bevel)
    set_origin(o, hinge)
    return o


def door_with_handle(name, hinge, width=0.9, height=2.05, thick=0.05, yaw_out=0.0, color=(0.55, 0.32, 0.2), face=-1, lock=True):
    """Door slab hanging from `hinge` (x, y, z at the floor). The slab extends along -Y from the hinge (so the free edge is at
    y - width); handle + brass lock are parented to the slab on the +X face (face = +1) or -X face (-1 is unused here).
    Returns dict(door, handle, knob, knob_thumb)."""
    hx, hy, hz = hinge
    m = mat(f"{name}_wood", color, 0.5)
    door = hinged_box(f"{name}_slab", (thick, width, height), (hx, hy - width / 2, hz + height / 2), (hx, hy, hz), m, 0.008)
    brass = mat("brass", (0.85, 0.62, 0.2), 0.3, metal=0.8)
    fx = hx + thick / 2
    plate = box(f"{name}_plate", (0.012, 0.05, 0.2), (fx + 0.006, hy - width + 0.09, hz + 1.0), brass, 0.003)
    hnd = box(f"{name}_handle", (0.075, 0.13, 0.026), (fx + 0.05, hy - width + 0.12, hz + 1.0), brass, 0.008)
    set_origin(hnd, (fx + 0.04, hy - width + 0.09, hz + 1.0))
    out = {"door": door, "handle": hnd, "plate": plate}
    kids = [plate, hnd]
    if lock:
        base = cyl(f"{name}_lockbase", 0.04, 0.02, (fx + 0.01, hy - width + 0.09, hz + 1.28), brass, rot=(0, math.pi / 2, 0), bevel=0.004)
        knob = box(f"{name}_thumb", (0.035, 0.012, 0.075), (fx + 0.03, hy - width + 0.09, hz + 1.28), brass, 0.004)
        set_origin(knob, (fx + 0.03, hy - width + 0.09, hz + 1.28))
        out["knob"] = knob
        kids += [base, knob]
    for k in kids:
        parent_to(k, door)
    return out


def due_slip(name, loc, yaw=0.0, w=0.3, stamp="stamp_late.png", stamp_w=0.26):
    """Due slip with a stamp plane (hidden until the slam) and an ink-splash disc."""
    h = w * 560 / 400
    slip = decal(f"{name}_slip", "slip_due.png", w, h, loc, yaw)
    a = math.radians(yaw)
    n = Vector((math.sin(a), -math.cos(a), 0))
    sh = stamp_w * (190 / 420 if "late" in stamp else 320 / 520) * 1.35
    st = decal(f"{name}_stamp", stamp, stamp_w * 1.3, sh, Vector(loc) + n * 0.004 + Vector((0, 0, -h * 0.05)), yaw, alpha=True)
    st.scale = (0.001, 0.001, 0.001)
    return {"slip": slip, "stamp": st, "normal": n, "h": h}


def cake(name, loc, candles=10):
    x, y, z = loc
    m1, m2, mc = mat("cake_base", (0.95, 0.7, 0.75), 0.5), mat("cake_top", (1.0, 0.95, 0.9), 0.5), mat("cake_cherry", (0.8, 0.1, 0.15), 0.4)
    parts = [cyl(f"{name}_b", 0.2, 0.1, (x, y, z + 0.05), m1, bevel=0.01), cyl(f"{name}_t", 0.15, 0.08, (x, y, z + 0.14), m2, bevel=0.01)]
    wax = [mat(f"candle{i}", c, 0.4) for i, c in enumerate([(0.9, 0.2, 0.2), (0.2, 0.5, 0.9), (0.95, 0.85, 0.2), (0.3, 0.75, 0.4)])]
    flame = emit("flame", (1.0, 0.7, 0.15), 3.0)
    flames = []
    for i in range(candles):
        a = i * math.tau / candles
        cx, cy = x + 0.11 * math.cos(a), y + 0.11 * math.sin(a)
        c = cyl(f"{name}_c{i}", 0.009, 0.07, (cx, cy, z + 0.215), wax[i % 4])
        c.rotation_euler = (0.25 * math.sin(a), -0.25 * math.cos(a), 0)  # melted: leaning outwards
        parts.append(c)
        f = box(f"{name}_f{i}", (0.014, 0.014, 0.028), (cx, cy, z + 0.275), flame, 0)
        flames.append(f)
        parts.append(f)
    return group(name, parts, loc), flames


def party_hat(name, loc, tilt=0.4):
    x, y, z = loc
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.1, radius2=0.0, depth=0.24, location=(x, y, z + 0.12))
    h = bpy.context.active_object
    h.name = name
    h.data.materials.append(mat("hat_a", (0.25, 0.55, 0.95), 0.5))
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.105, radius2=0.07, depth=0.04, location=(x, y, z + 0.02))
    b = bpy.context.active_object
    b.name = name + "_brim"
    b.data.materials.append(mat("hat_b", (0.95, 0.8, 0.2), 0.5))
    ball = cyl(name + "_pom", 0.02, 0.04, (x, y, z + 0.25), mat("hat_b", (0.95, 0.8, 0.2), 0.5), bevel=0.01)
    g = group(name + "_grp", [h, b, ball], loc)
    g.rotation_euler = (tilt, 0, 0.5)
    return g


def cereal_box(name, loc, yaw=0.0):
    """Cereal box lying on its side, open end facing -Y (yaw 0), with a dark opening decal on that end."""
    x, y, z = loc
    red = mat("cereal_red", (0.86, 0.2, 0.18), 0.5)
    parts = [box(f"{name}_body", (0.26, 0.36, 0.2), (x, y, z + 0.1), red, 0.01)]
    parts.append(box(f"{name}_band", (0.2, 0.2, 0.004), (x, y + 0.03, z + 0.201), mat("cereal_band", (1.0, 0.85, 0.2), 0.5), 0))
    parts.append(box(f"{name}_label", (0.1, 0.1, 0.004), (x, y + 0.03, z + 0.204), mat("cereal_label", (0.2, 0.5, 0.9), 0.5), 0))
    op = box(f"{name}_hole", (0.2, 0.02, 0.13), (x, y - 0.181, z + 0.09), mat("hole_dark", (0.03, 0.02, 0.02), 0.9), 0.02)
    parts.append(op)
    g = group(name, parts, loc)
    g.rotation_euler = (0, 0, math.radians(yaw))
    return g


def lunchbox(name, loc):
    x, y, z = loc
    red = mat("lunch_red", (0.9, 0.25, 0.2), 0.45)
    inner = mat("lunch_in", (0.95, 0.9, 0.85), 0.6)
    body = box(f"{name}_body", (0.3, 0.14, 0.12), (x, y, z + 0.06), red, 0.012)
    tray = box(f"{name}_tray", (0.27, 0.11, 0.01), (x, y, z + 0.118), inner, 0)
    lid = hinged_box(f"{name}_lid", (0.3, 0.14, 0.03), (x, y + 0.11, z + 0.14), (x, y + 0.07, z + 0.125), red, 0.01)
    lid.rotation_euler = (math.radians(-125), 0, 0)  # propped open toward the back
    handle = box(f"{name}_handle", (0.12, 0.02, 0.03), (x, y, z + 0.14), mat("lunch_h", (0.2, 0.2, 0.25), 0.5), 0.005)
    foil = mat("foil", (0.85, 0.87, 0.9), 0.25, metal=0.7)
    sandwich = box(f"{name}_sandwich", (0.12, 0.09, 0.05), (x - 0.02, y - 0.01, z + 0.15), foil, 0.015)
    return {"grp": group(name, [body, tray, lid, handle], loc), "sandwich": sandwich, "lid": lid}


def laundry_pile(name, loc):
    x, y, z = loc
    cols = [(0.85, 0.3, 0.3), (0.3, 0.5, 0.85), (0.92, 0.85, 0.4), (0.4, 0.75, 0.5), (0.9, 0.9, 0.92), (0.7, 0.4, 0.8)]
    rnd = random.Random(4)
    parts = []
    for i, (dx, dy, dz, sx, sy, sz) in enumerate([(0, 0, 0.12, 0.34, 0.27, 0.14), (-0.28, 0.05, 0.1, 0.27, 0.22, 0.12), (0.3, -0.03, 0.1, 0.27, 0.22, 0.12),
                                                  (-0.1, -0.15, 0.08, 0.24, 0.16, 0.1), (0.12, 0.15, 0.2, 0.26, 0.2, 0.12), (-0.18, 0.12, 0.26, 0.2, 0.16, 0.1), (0.05, -0.02, 0.3, 0.2, 0.17, 0.1)]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, location=(x + dx, y + dy, z + dz))
        o = bpy.context.active_object
        o.name = f"{name}_l{i}"
        o.scale = (sx, sy, sz)
        o.rotation_euler = (rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), rnd.uniform(0, 3))
        bpy.ops.object.shade_smooth()
        o.data.materials.append(mat(f"laundry{i}", cols[i % len(cols)], 0.9))
        parts.append(o)
    return group(name, parts, loc)


def hatch(origin, hinge_y=0.3, size=1.2, z=2.8, thick=0.1):
    """Ceiling with a square opening, a hinged hatch panel with a padlock and chain, and a dark attic box above."""
    ox, oy, oz = origin
    ceil = mat("hall_ceiling", (0.88, 0.85, 0.78), 0.9)
    wood = mat("hatch_wood", (0.42, 0.3, 0.2), 0.7)
    x0, x1 = -size / 2, size / 2
    y0, y1 = hinge_y, hinge_y + size
    o = []
    sw = 0.9 - size / 2
    o.append(box("c_w", (sw, 8, thick), (ox - size / 2 - sw / 2, oy, oz + z + thick / 2), ceil, 0))
    o.append(box("c_e", (sw, 8, thick), (ox + size / 2 + sw / 2, oy, oz + z + thick / 2), ceil, 0))
    o.append(box("c_n", (size, 4.0 - y1, thick), (ox, oy + (y1 + 4.0) / 2, oz + z + thick / 2), ceil, 0))
    o.append(box("c_s", (size, y0 + 4.0, thick), (ox, oy + (y0 - 4.0) / 2, oz + z + thick / 2), ceil, 0))
    panel = hinged_box("hatch_panel", (size - 0.04, size - 0.04, 0.06), (ox, oy + hinge_y + size / 2, oz + z + thick / 2),
                       (ox, oy + hinge_y + 0.02, oz + z + thick / 2), wood, 0.008)
    brass = mat("brass", (0.85, 0.62, 0.2), 0.3, metal=0.8)
    iron = mat("iron", (0.18, 0.18, 0.2), 0.4, metal=0.7)
    fy = oy + hinge_y + size - 0.06
    hasp = box("hatch_hasp", (0.08, 0.16, 0.012), (ox, fy, oz + z + thick / 2 - 0.036), iron, 0.003)
    lockobj = box("hatch_lock", (0.11, 0.05, 0.13), (ox, fy, oz + z + thick / 2 - 0.1), brass, 0.012)
    set_origin(lockobj, (ox, fy, oz + z + thick / 2 - 0.04))
    links = []
    for i in range(3):
        links.append(box(f"hatch_link{i}", (0.03, 0.012, 0.06), (ox + (i - 1) * 0.14, fy, oz + z + thick / 2 - 0.07 - 0.0), iron, 0.004))
    for k in [hasp, lockobj] + links:
        parent_to(k, panel)
    attic = mat("attic_in", (0.2, 0.19, 0.24), 0.95)
    o.append(box("attic_floor", (1.6, 3.0, 0.1), (ox, oy + 0.8, oz + z + thick + 0.05), attic, 0))
    # an attic you can see into: back wall, side walls, rafters (boxes, no ceiling needed: the camera never looks beyond)
    o.append(box("attic_back", (1.6, 0.1, 1.8), (ox, oy + 2.3, oz + z + 1.0), attic, 0))
    o.append(box("attic_l", (0.1, 3.0, 1.8), (ox - 0.8, oy + 0.8, oz + z + 1.0), attic, 0))
    o.append(box("attic_r", (0.1, 3.0, 1.8), (ox + 0.8, oy + 0.8, oz + z + 1.0), attic, 0))
    o.append(box("attic_roof", (1.7, 3.1, 0.1), (ox, oy + 0.8, oz + z + 1.95), attic, 0))
    for i in range(3):
        o.append(box(f"rafter{i}", (1.6, 0.1, 0.1), (ox, oy + 0.1 + i * 0.7, oz + z + 1.8), wood, 0.005))
    return {"panel": panel, "lock": lockobj, "links": links, "hasp": hasp, "z": z, "hinge": (ox, oy + hinge_y + 0.02, oz + z + thick / 2)}
