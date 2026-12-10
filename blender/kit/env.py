"""Blocky sets (smooth-plastic look) and lighting. Only Principled BSDF materials with flat colours or
image textures, so they survive glTF export unchanged (see docs/BLENDER_THREE_TRANSFER.md)."""
import bpy, math
from .rig import mat, box, cyl, S


def kitchen(origin=(0, 0, 0)):
    ox, oy, oz = origin
    floor = mat("kit_floor", (0.86, 0.72, 0.52), 0.6)
    wall = mat("kit_wall", (0.62, 0.84, 0.78), 0.8)
    wall2 = mat("kit_wall2", (0.95, 0.93, 0.85), 0.8)
    counter = mat("kit_counter", (0.95, 0.95, 0.97), 0.4)
    cab = mat("kit_cab", (0.30, 0.45, 0.75), 0.5)
    fridge = mat("kit_fridge", (0.92, 0.94, 0.96), 0.25)
    jar = mat("kit_jar", (0.55, 0.8, 0.95), 0.15)
    lid = mat("kit_lid", (0.85, 0.3, 0.25), 0.4)
    cookie = mat("kit_cookie", (0.72, 0.48, 0.22), 0.8)
    chip = mat("kit_chip", (0.25, 0.14, 0.07), 0.8)
    trim = mat("kit_trim", (1, 1, 1), 0.5)
    o = []
    o.append(box("k_floor", (8, 8, 0.2), (ox, oy, oz - 0.1), floor, 0))
    o.append(box("k_wall_back", (8, 0.2, 3.2), (ox, oy + 3, oz + 1.6), wall, 0))
    o.append(box("k_wall_left", (0.2, 8, 3.2), (ox - 3, oy, oz + 1.6), wall2, 0))
    o.append(box("k_counter_base", (3.2, 0.9, 1.0), (ox + 0.9, oy + 2.45, oz + 0.5), cab, 0.03))
    o.append(box("k_counter_top", (3.4, 1.05, 0.12), (ox + 0.9, oy + 2.4, oz + 1.06), counter, 0.02))
    o.append(box("k_fridge", (1.1, 0.9, 2.3), (ox - 2.3, oy + 2.45, oz + 1.15), fridge, 0.05))
    o.append(box("k_fridge_handle", (0.06, 0.08, 0.6), (ox - 1.85, oy + 1.98, oz + 1.5), trim, 0.01))
    o.append(box("k_window", (1.4, 0.08, 1.0), (ox + 0.9, oy + 2.9, oz + 2.0), mat("kit_glass", (0.7, 0.9, 1.0), 0.05), 0.02))
    o.append(box("k_window_frame", (1.6, 0.06, 1.2), (ox + 0.9, oy + 2.93, oz + 2.0), trim, 0.02))
    # cookie jar on the counter (the evidence)
    o.append(cyl("k_jar", 0.17, 0.32, (ox + 1.4, oy + 2.35, oz + 1.28), jar, bevel=0.02))
    o.append(cyl("k_jar_lid", 0.19, 0.06, (ox + 1.62, oy + 2.2, oz + 1.15), lid, rot=(0.0, 1.2, 0.3), bevel=0.01))
    o.append(cyl("k_crumb_plate", 0.22, 0.03, (ox + 0.6, oy + 2.3, oz + 1.13), trim, bevel=0.01))
    for i, (dx, dy) in enumerate([(0.05, 0.02), (-0.08, -0.05)]):
        o.append(cyl(f"k_crumb{i}", 0.035, 0.02, (ox + 0.6 + dx, oy + 2.3 + dy, oz + 1.16), cookie))
    o.append(cyl("k_cookie_last", 0.09, 0.025, (ox - 0.15, oy - 0.4, oz + 0.012), cookie, bevel=0.005))
    o.append(cyl("k_chip", 0.018, 0.01, (ox - 0.13, oy - 0.42, oz + 0.03), chip))
    return o


def hallway(origin=(20, 0, 0), width=1.4, length=8.0, lamp_energy=100, lamp_y=-0.6, wall_color=(0.8, 0.69, 0.47)):
    """Corridor set. The lamp sits over the walking path, not near the lens: a strong lamp a metre from the
    walls nearest the camera blew them out to white in both routes (PoC QA, 2026-12-04)."""
    ox, oy, oz = origin
    floor = mat("hall_floor", (0.55, 0.36, 0.22), 0.55)
    wall = mat("hall_wall", wall_color, 0.85)
    frame = mat("hall_frame", (0.2, 0.15, 0.1), 0.5)
    pic = [mat("hall_pic1", (0.4, 0.7, 0.95), 0.6), mat("hall_pic2", (0.95, 0.55, 0.4), 0.6)]
    door = mat("hall_door", (0.55, 0.3, 0.2), 0.5)
    o = []
    o.append(box("h_floor", (width + 0.4, length, 0.2), (ox, oy, oz - 0.1), floor, 0))
    for sx in (-1, 1):
        o.append(box(f"h_wall{sx}", (0.2, length, 2.8), (ox + sx * (width / 2 + 0.1), oy, oz + 1.4), wall, 0))
        for j, y in enumerate((-2.2, 0.6, 2.8)):
            o.append(box(f"h_frame{sx}{j}", (0.04, 0.7, 0.55), (ox + sx * (width / 2 - 0.01), oy + y, oz + 1.7), frame, 0.01))
            o.append(box(f"h_pic{sx}{j}", (0.05, 0.58, 0.43), (ox + sx * (width / 2 - 0.02), oy + y, oz + 1.7), pic[(j + (sx > 0)) % 2], 0.01))
    o.append(box("h_door", (width * 0.7, 0.1, 2.1), (ox, oy + length / 2 - 0.05, oz + 1.05), door, 0.02))
    # ceiling lamp: the walls block the sun, so the corridor needs its own fill
    bpy.ops.object.light_add(type="POINT", location=(ox, oy + lamp_y, oz + 2.5))
    lamp = bpy.context.active_object
    lamp.name = "HallLamp"
    lamp.data.energy = lamp_energy
    lamp.data.shadow_soft_size = 0.4
    return o


def lighting(sun_dir=(48, 18, 28), sun_energy=4.5, world=(0.55, 0.68, 0.9), world_strength=0.45):
    bpy.ops.object.light_add(type="SUN", rotation=tuple(math.radians(a) for a in sun_dir))
    sun = bpy.context.active_object
    sun.name = "Sun"
    sun.data.energy = sun_energy
    sun.data.angle = math.radians(6)
    w = bpy.data.worlds.get("World") or bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (*world, 1)
    bg.inputs["Strength"].default_value = world_strength
    return sun


# ======================================================================================================================
# Track B additions (2026-12-05): set extensions and two new sets. The PoC functions above are unchanged.
# ======================================================================================================================
import random as _random
from . import props as P
from .rig import mat as _mat


def lamp(name, loc, energy=100, color=(1, 1, 1), size=0.3):
    bpy.ops.object.light_add(type="POINT", location=loc)
    o = bpy.context.active_object
    o.name = name
    o.data.energy = energy
    o.data.color = color
    o.data.shadow_soft_size = size
    return o


def kitchen_ext(origin=(0, 0, 0)):
    """Right wall with a front doorway, table and chairs, RULE #1 sign, calendar, pot, cereal box, lunchbox, cake, party hat."""
    ox, oy, oz = origin
    wall2 = _mat("kit_wall2", (0.95, 0.93, 0.85), 0.8)
    trim = _mat("kit_trim", (1, 1, 1), 0.5)
    O = {}
    box("k_wall_right_s", (0.2, 3.5, 3.2), (ox + 3.2, oy - 2.25, oz + 1.6), wall2, 0)
    box("k_wall_right_n", (0.2, 3.5, 3.2), (ox + 3.2, oy + 2.25, oz + 1.6), wall2, 0)
    box("k_wall_right_top", (0.2, 1.0, 1.0), (ox + 3.2, oy, oz + 2.7), wall2, 0)
    box("k_door_dark", (0.1, 1.2, 2.4), (ox + 3.7, oy, oz + 1.2), _mat("door_dark", (0.1, 0.12, 0.2), 0.9), 0)
    box("k_door_floor", (0.8, 1.0, 0.05), (ox + 3.45, oy, oz - 0.02), _mat("kit_floor", (0.86, 0.72, 0.52), 0.6), 0)
    for sy in (-1, 1):
        box(f"k_jamb{sy}", (0.26, 0.07, 2.25), (ox + 3.2, oy + sy * 0.535, oz + 1.125), trim, 0.01)
    box("k_header", (0.26, 1.14, 0.07), (ox + 3.2, oy, oz + 2.235), trim, 0.01)
    O["mat"] = box("k_doormat", (0.8, 0.5, 0.02), (ox + 2.65, oy, oz + 0.01), _mat("doormat", (0.35, 0.5, 0.3), 0.95), 0.008)
    O["envelope"] = P.decal("k_envelope", "envelope.png", 0.4, 0.24, (ox + 2.65, oy, oz + 0.026), yaw=-12, flat=True)
    # table, chairs
    O["table"] = P.table("k_table", (ox + 0.9, oy - 0.2, oz), (1.5, 0.9))
    O["chair_theo"] = P.chair("k_chair_theo", (ox + 0.9, oy + 0.62, oz), 0, (0.55, 0.36, 0.2))
    O["chair_hat"] = P.chair("k_chair_hat", (ox + 2.05, oy - 0.2, oz), 90, (0.5, 0.33, 0.2))
    O["hat"] = P.party_hat("k_hat", (ox + 2.05, oy - 0.2, oz + 0.45), 0.45)
    O["cake"], O["flames"] = P.cake("k_cake", (ox + 0.9, oy - 0.2, oz + 0.75))
    O["sign1"] = P.decal("k_sign1", "sign_rule1.png", 0.7, 0.45, (ox - 0.95, oy + 2.893, oz + 1.9), yaw=0)
    O["cal"] = P.calendar("k_cal", (ox - 2.893, oy + 0.9, oz + 1.5), 90, 0.5)
    O["pot"] = None
    pot = _mat("pot", (0.28, 0.28, 0.33), 0.35, metal=0.5)
    O["pot"] = P.group("k_pot", [cyl("k_pot_b", 0.17, 0.2, (ox + 0.55, oy + 2.33, oz + 1.22), pot, bevel=0.01),
                                 box("k_pot_h1", (0.12, 0.03, 0.03), (ox + 0.8, oy + 2.33, oz + 1.28), pot, 0.005),
                                 box("k_pot_h2", (0.12, 0.03, 0.03), (ox + 0.3, oy + 2.33, oz + 1.28), pot, 0.005)], (ox + 0.55, oy + 2.33, oz + 1.12))
    O["cereal"] = P.cereal_box("k_cereal", (ox + 1.45, oy + 2.35, oz + 1.12))
    L = P.lunchbox("k_lunch", (ox + 2.0, oy + 2.3, oz + 1.12))
    O["lunch"], O["sandwich"] = L["grp"], L["sandwich"]
    return O


def hallway_ext(origin=(20, 0, 0)):
    """Ceiling with an attic hatch (padlock and chain), RULE #1 sign and the RULE #2 note on the east wall, cool attic light."""
    ox, oy, oz = origin
    H = P.hatch(origin, size=1.34)
    H["sign1"] = P.decal("h_sign1", "sign_rule1.png", 0.7, 0.45, (ox + 0.693, oy + 1.5, oz + 1.8), yaw=-90)
    H["note"] = P.decal("h_note", "note_rule2.png", 0.4, 0.45, (ox + 0.692, oy + 1.5, oz + 1.33), yaw=-90, roll=-4)
    # (decal() bakes its transform into the mesh, so a later rotation_euler assignment rotates the baked mesh about the
    # world origin and flings the note away: that was the missing RULE #2 note. The 4 degree tilt goes in via roll.)
    H["attic_light"] = lamp("AtticLamp", (ox, oy + 0.9, oz + 3.6), 60, (0.7, 0.8, 1.0), 0.5)
    return H


def bedroom(origin=(40, 0, 0)):
    ox, oy, oz = origin
    O = {}
    floor = _mat("bed_floor", (1, 1, 1), 0.6, image="wood_floor.png")
    wall = _mat("bed_wall", (0.5, 0.62, 0.8), 0.85)
    paper = _mat("bed_paper", (1, 1, 1), 0.85, image="bed_wall.png")
    trim = _mat("bed_trim", (0.95, 0.95, 0.92), 0.5)
    wood = _mat("bed_wood", (0.5, 0.33, 0.2), 0.55)
    box("b_floor", (5.2, 5.2, 0.2), (ox, oy, oz - 0.1), floor, 0)
    box("b_back", (5.2, 0.2, 2.6), (ox, oy + 2.6, oz + 1.3), paper, 0)
    box("b_right", (0.2, 5.2, 2.6), (ox + 2.6, oy, oz + 1.3), wall, 0)
    # west wall with a doorway (door 0.9 wide at y -0.25..0.65 ... see door below), closet on the same wall
    box("b_left_s", (0.2, 2.32, 2.6), (ox - 2.6, oy - 1.44, oz + 1.3), wall, 0)
    box("b_left_n", (0.2, 1.92, 2.6), (ox - 2.6, oy + 1.64, oz + 1.3), wall, 0)
    box("b_left_top", (0.2, 0.96, 0.5), (ox - 2.6, oy + 0.2, oz + 2.35), wall, 0)
    box("b_hall", (0.1, 1.1, 2.1), (ox - 2.95, oy + 0.2, oz + 1.05), _mat("door_dark", (0.1, 0.12, 0.2), 0.9), 0)
    for y in (-0.27, 0.67):
        box(f"b_jamb{y}", (0.24, 0.06, 2.1), (ox - 2.55, oy + y, oz + 1.05), trim, 0.01)
    box("b_header", (0.24, 1.0, 0.06), (ox - 2.55, oy + 0.2, oz + 2.07), trim, 0.01)
    box("b_skirt_back", (5.0, 0.03, 0.12), (ox, oy + 2.485, oz + 0.06), trim, 0.004)
    # door (hinge at the north edge y +0.5, free edge toward -Y; opens into the room)
    D = P.door_with_handle("b_door", (ox - 2.52, oy + 0.65, oz), width=0.9, height=2.05, thick=0.05)
    O.update({"door": D["door"], "handle": D["handle"], "knob": D["knob"], "door_hinge": (ox - 2.52, oy + 0.65, oz)})
    # closet in the south part of the west wall: fixed door + a door that opens (hinge at its north edge)
    cd = _mat("closet_dark", (0.2, 0.14, 0.12), 0.9)
    cw = _mat("closet_wood", (0.62, 0.45, 0.28), 0.5)
    cy0, cy1 = -2.4, -1.2
    box("c_side_s", (0.5, 0.04, 2.1), (ox - 2.25, oy + cy0 + 0.02, oz + 1.05), cd, 0)
    box("c_side_n", (0.5, 0.04, 2.1), (ox - 2.25, oy + cy1 - 0.02, oz + 1.05), cd, 0)
    box("c_top", (0.5, 1.2, 0.04), (ox - 2.25, oy + (cy0 + cy1) / 2, oz + 2.08), cd, 0)
    box("c_bottom", (0.5, 1.2, 0.04), (ox - 2.25, oy + (cy0 + cy1) / 2, oz + 0.02), cd, 0)
    box("c_back", (0.04, 1.2, 2.1), (ox - 2.48, oy + (cy0 + cy1) / 2, oz + 1.05), cd, 0)
    rail = box("c_rail", (0.03, 1.1, 0.03), (ox - 2.3, oy + (cy0 + cy1) / 2, oz + 1.8), _mat("iron", (0.18, 0.18, 0.2), 0.4, metal=0.7), 0)
    for i, c in enumerate([(0.85, 0.25, 0.25), (0.25, 0.5, 0.85), (0.9, 0.8, 0.3), (0.35, 0.7, 0.45)]):
        box(f"c_cloth{i}", (0.05, 0.16, 0.7), (ox - 2.3, oy + cy0 + 0.2 + i * 0.28, oz + 1.4), _mat(f"cloth{i}", c, 0.9), 0.01)
    box("c_door_fixed", (0.04, 0.58, 2.1), (ox - 1.95, oy + cy0 + 0.29, oz + 1.05), cw, 0.008)
    hinge = (ox - 1.95, oy + cy1, oz)
    cdoor = P.hinged_box("c_door", (0.04, 0.58, 2.1), (ox - 1.95, oy + cy1 - 0.29, oz + 1.05), hinge, cw, 0.008)
    O["closet_door"], O["closet_hinge"] = cdoor, hinge
    # bed (head against the north wall, under the window), pillow, blanket
    frame = _mat("bed_frame", (0.45, 0.3, 0.2), 0.55)
    mattress = _mat("bed_mattress", (0.95, 0.95, 0.97), 0.8)
    blanket = _mat("bed_blanket", (0.8, 0.25, 0.25), 0.9)
    pillow = _mat("bed_pillow", (0.98, 0.98, 1.0), 0.9)
    bx, by = ox + 1.55, oy + 1.4
    parts = [box("bed_deck", (1.1, 2.0, 0.08), (bx, by, oz + 0.36), frame, 0.01)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box(f"bed_leg{sx}{sy}", (0.07, 0.07, 0.32), (bx + sx * 0.5, by + sy * 0.95, oz + 0.16), frame, 0.006))
    parts.append(box("bed_mattress", (1.0, 1.9, 0.2), (bx, by, oz + 0.5), mattress, 0.04))
    parts.append(box("bed_blanket", (1.04, 1.25, 0.06), (bx, by - 0.3, oz + 0.63), blanket, 0.03))
    parts.append(box("bed_head", (1.2, 0.08, 1.0), (bx, oy + 2.44, oz + 0.75), frame, 0.01))
    O["pillow"] = box("bed_pillow", (0.62, 0.36, 0.12), (bx, oy + 2.1, oz + 0.66), pillow, 0.05)
    O["bed"] = P.group("bed", parts, (bx, by, oz))
    O["bed_top"] = oz + 0.66  # blanket top; pillow top 0.72
    # window above the bed (day glass and night glass swap by scale), moon
    box("b_win_frame", (1.0, 0.05, 0.9), (bx, oy + 2.475, oz + 1.7), trim, 0.01)
    O["glass_day"] = box("b_glass_day", (0.84, 0.02, 0.74), (bx, oy + 2.45, oz + 1.7), P.emit("glass_day", (0.55, 0.75, 0.95), 1.0), 0)
    O["glass_night"] = box("b_glass_night", (0.84, 0.02, 0.74), (bx, oy + 2.45, oz + 1.7), P.emit("glass_night", (0.07, 0.09, 0.3), 1.0), 0)
    O["glass_night"].scale = (0.001, 0.001, 0.001)
    O["moon"] = cyl("b_moon", 0.15, 0.01, (bx - 0.18, oy + 2.435, oz + 1.8), P.emit("moon", (1.0, 0.97, 0.8), 2.0), rot=(math.pi / 2, 0, 0))
    O["moon"].scale = (0.001, 0.001, 0.001)
    O["stars"] = []
    for i, (dx, dz) in enumerate([(0.2, 0.2), (0.28, -0.15), (-0.3, -0.1), (0.05, 0.28)]):
        s = box(f"b_star{i}", (0.03, 0.01, 0.03), (bx + dx, oy + 2.435, oz + 1.7 + dz), P.emit("star", (1.0, 1.0, 0.85), 3.0), 0)
        s.scale = (0.001, 0.001, 0.001)
        O["stars"].append(s)
    # calendar on the north wall, desk with lamp, rug, homework spot
    O["cal"] = P.calendar("b_cal", (ox + 0.15, oy + 2.493, oz + 1.5), 0, 0.5)
    O["desk"] = P.table("b_desk", (ox - 1.0, oy + 2.1, oz), (1.3, 0.6), 0.75)
    box("b_desk_drawer", (0.4, 0.5, 0.5), (ox - 1.45, oy + 2.1, oz + 0.35), wood, 0.01)
    O["rug"] = cyl("b_rug", 1.0, 0.01, (ox - 0.3, oy - 0.1, oz + 0.006), _mat("rug", (0.35, 0.55, 0.7), 0.95))
    O["rug"].scale = (1.0, 0.75, 1.0)
    O["laundry"] = P.laundry_pile("b_laundry", (ox - 1.5, oy + 1.2, oz))
    O["chair"] = P.chair("b_chair", (ox + 0.2, oy - 1.9, oz), 180, (0.5, 0.33, 0.2))  # parked; moved by the timeline
    O["homework"] = P.decal("b_homework", "homework.png", 0.3, 0.4, (ox + 0.4, oy - 0.9, oz + 0.014), yaw=15, flat=True)
    O["foot"] = P.decal("b_foot", "footprint.png", 0.1, 0.2, (ox + 0.45, oy - 0.95, oz + 0.017), yaw=35, alpha=True, flat=True)
    O["lamp"] = lamp("BedLamp", (ox - 0.5, oy + 0.2, oz + 2.3), 60, (1.0, 0.9, 0.75), 0.4)
    return O


def library_interior(origin=(60, 0, 0)):
    ox, oy, oz = origin
    O = {}
    floor = _mat("bed_floor", (1, 1, 1), 0.6, image="wood_floor.png")
    wall = _mat("lib_wall", (0.85, 0.78, 0.62), 0.85)
    wood = _mat("lib_wood", (0.42, 0.27, 0.16), 0.6)
    box("l_floor", (9.0, 6.0, 0.2), (ox, oy, oz - 0.1), floor, 0)
    box("l_back", (9.0, 0.2, 3.2), (ox, oy + 2.7, oz + 1.6), wall, 0)
    box("l_left", (0.2, 6.0, 3.2), (ox - 4.4, oy, oz + 1.6), wall, 0)
    box("l_right", (0.2, 6.0, 3.2), (ox + 4.4, oy, oz + 1.6), wall, 0)
    box("l_case_back", (4.6, 0.06, 2.75), (ox, oy + 2.55, oz + 1.375), wood, 0)
    box("l_case_l", (0.07, 0.4, 2.75), (ox - 2.3, oy + 2.38, oz + 1.375), wood, 0)
    box("l_case_r", (0.07, 0.4, 2.75), (ox + 2.3, oy + 2.38, oz + 1.375), wood, 0)
    zs = [0.05, 0.62, 1.19, 1.76, 2.33, 2.72]
    for i, z in enumerate(zs):
        box(f"l_shelf{i}", (4.6, 0.38, 0.05), (ox, oy + 2.38, oz + z), wood, 0)
    rnd = _random.Random(2)
    pal = [(0.8, 0.2, 0.2), (0.2, 0.4, 0.8), (0.9, 0.75, 0.2), (0.25, 0.6, 0.35), (0.6, 0.3, 0.7), (0.9, 0.5, 0.2), (0.2, 0.6, 0.7), (0.85, 0.85, 0.8)]
    mats = [_mat(f"lib_b{i}", c, 0.7) for i, c in enumerate(pal)]
    gap_row, gap_x = 2, -0.35  # the empty slot: third row, a little left of centre
    for r in range(5):
        x = -2.2
        z0 = zs[r] + 0.025
        while x < 2.2:
            w = rnd.uniform(0.04, 0.085)
            h = rnd.uniform(0.3, 0.5)
            if r == gap_row and gap_x - 0.01 < x < gap_x + 0.2:
                x = gap_x + 0.2
                continue
            b = box(f"l_book{r}_{int(x * 100)}", (w, 0.28, h), (ox + x + w / 2, oy + 2.36, oz + z0 + h / 2), mats[rnd.randrange(len(mats))], 0)
            if r == gap_row and abs(x + w - (gap_x - 0.0)) < 0.09:  # neighbour leans into the gap
                b.rotation_euler = (0, math.radians(11), 0)
            x += w + 0.004
    O["gap"] = (ox + gap_x + 0.1, oy + 2.36, oz + zs[gap_row] + 0.025 + 0.2)
    O["lamp"] = lamp("LibLamp", (ox, oy - 0.5, oz + 2.8), 90, (1.0, 0.92, 0.8), 0.6)
    return O


def library_entrance(origin=(80, 0, 0)):
    ox, oy, oz = origin
    O = {}
    ground = _mat("lib_ground", (0.55, 0.5, 0.45), 0.9)
    path = _mat("lib_path", (0.72, 0.65, 0.58), 0.85)
    brick = _mat("lib_brick", (0.62, 0.35, 0.28), 0.85)
    trim = _mat("lib_trim", (0.92, 0.88, 0.8), 0.6)
    doorm = _mat("lib_door", (0.3, 0.17, 0.1), 0.5)
    glow = P.emit("lib_glow", (1.0, 0.78, 0.4), 1.6)
    blue = _mat("drop_blue", (0.13, 0.3, 0.72), 0.4)
    box("e_ground", (36, 20, 0.2), (ox + 4, oy - 6, oz - 0.1), ground, 0)
    box("e_path", (14, 3.0, 0.22), (ox, oy - 0.4, oz - 0.1), path, 0)
    box("e_facade", (12, 0.4, 4.2), (ox, oy + 3.2, oz + 2.1), brick, 0)
    box("e_roof", (12.6, 1.6, 0.25), (ox, oy + 2.6, oz + 4.3), trim, 0.02)
    box("e_door_frame", (2.0, 0.12, 2.7), (ox - 1.5, oy + 2.98, oz + 1.35), trim, 0.01)
    box("e_door", (1.7, 0.12, 2.5), (ox - 1.5, oy + 2.95, oz + 1.25), doorm, 0.01)
    box("e_door_glow", (1.3, 0.04, 0.5), (ox - 1.5, oy + 2.89, oz + 2.05), glow, 0)
    for sx in (-1, 1):
        box(f"e_win{sx}", (1.5, 0.08, 1.2), (ox + sx * 4.0 + 1.0 * (sx > 0) - 1.5 * (sx < 0), oy + 2.98, oz + 1.7), glow, 0)
    O["lib_sign"] = P.decal("e_libsign", "sign_library.png", 3.0, 0.6, (ox - 1.5, oy + 2.89, oz + 3.35), yaw=0)
    for i, x in enumerate((-4.5, 5.5)):
        box(f"e_hedge{i}", (2.4, 0.7, 0.8), (ox + x, oy + 2.1, oz + 0.4), _mat("hedge", (0.25, 0.5, 0.25), 0.9), 0.1)
    # book drop box: pedestal with a slot opening in the front face (y = bd_y), a flap, and a sign
    bx, by = ox + 2.6, oy + 1.2
    fy = by - 0.3
    O["bd_front_y"] = fy
    zc0, zc1, hw = 0.82, 1.28, 0.31  # opening z range and half width
    dark = _mat("hole_dark", (0.03, 0.02, 0.02), 0.9)
    box("bd_front_lo", (1.0, 0.05, zc0), (bx, fy, oz + zc0 / 2), blue, 0.01)
    box("bd_front_hi", (1.0, 0.05, 1.5 - zc1), (bx, fy, oz + (zc1 + 1.5) / 2), blue, 0.01)
    for sx in (-1, 1):
        box(f"bd_front_s{sx}", (0.5 - hw, 0.05, zc1 - zc0), (bx + sx * (hw + (0.5 - hw) / 2), fy, oz + (zc0 + zc1) / 2), blue, 0.01)
        box(f"bd_side{sx}", (0.05, 0.6, 1.5), (bx + sx * 0.475, by, oz + 0.75), blue, 0.01)
    box("bd_back", (1.0, 0.05, 1.5), (bx, by + 0.3, oz + 0.75), blue, 0.01)
    box("bd_top", (1.0, 0.6, 0.05), (bx, by, oz + 1.5), blue, 0.01)
    box("bd_bottom", (1.0, 0.6, 0.05), (bx, by, oz + 0.03), blue, 0.01)
    box("bd_liner_back", (0.9, 0.02, 0.5), (bx, by + 0.26, oz + 1.05), dark, 0)
    for sx in (-1, 1):
        box(f"bd_liner{sx}", (0.02, 0.5, 0.5), (bx + sx * 0.44, by, oz + 1.05), dark, 0)
    box("bd_liner_floor", (0.9, 0.5, 0.02), (bx, by, oz + 0.8), dark, 0)
    yellow = _mat("bd_yellow", (0.98, 0.8, 0.15), 0.5)
    for nm, sz, lc in (("t", (0.74, 0.04, 0.06), (0, zc1 + 0.03)), ("b", (0.74, 0.04, 0.06), (0, zc0 - 0.03)), ("l", (0.06, 0.04, 0.52), (-hw - 0.03, 1.05)), ("r", (0.06, 0.04, 0.52), (hw + 0.03, 1.05))):
        box(f"bd_frame{nm}", sz, (bx + lc[0], fy - 0.035, oz + lc[1]), yellow, 0.008)
    O["flap"] = P.hinged_box("bd_flap", (2 * hw, 0.02, zc1 - zc0 - 0.02), (bx, fy - 0.06, oz + (zc0 + zc1) / 2 - 0.01), (bx, fy - 0.06, oz + zc1), _mat("bd_flapm", (0.7, 0.72, 0.78), 0.4, metal=0.5), 0.006)
    box("bd_post", (0.1, 0.1, 0.3), (bx, by, oz + 1.65), blue, 0.01)
    O["sign"] = P.decal("bd_sign", "sign_bookdrop.png", 0.9, 0.3, (bx, fy - 0.03, oz + 1.9), yaw=0)
    O["sign_back"] = box("bd_sign_board", (0.96, 0.05, 0.36), (bx, fy, oz + 1.9), _mat("bd_board", (0.9, 0.9, 0.9), 0.5), 0.01)
    O["bd_pos"] = (bx, fy, oz + 1.05)
    # lamp post with warm light, skyline for the dusk horizon
    box("e_post", (0.08, 0.08, 2.8), (ox + 5.0, oy + 0.9, oz + 1.4), _mat("iron", (0.18, 0.18, 0.2), 0.4, metal=0.7), 0.01)
    box("e_lampbox", (0.3, 0.3, 0.3), (ox + 5.0, oy + 0.9, oz + 2.9), glow, 0.03)
    O["lamp"] = lamp("EntLamp", (ox + 4.4, oy - 0.2, oz + 2.6), 140, (1.0, 0.75, 0.45), 0.6)
    O["lamp2"] = lamp("EntLamp2", (ox - 0.5, oy - 1.0, oz + 3.0), 120, (1.0, 0.7, 0.4), 0.6)
    rnd = _random.Random(8)
    sk = _mat("skyline", (0.55, 0.32, 0.35), 0.95)
    for i in range(16):
        w, h = rnd.uniform(1.5, 3.2), rnd.uniform(2.5, 7)
        box(f"e_sky{i}", (w, 1.5, h), (ox - 14 + i * 2.2, oy + 16, oz + h / 2), sk, 0)
    return O
