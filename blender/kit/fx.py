"""Cheap particle effects (steam, dust, smoke, ink splash, cereal) as pools of small meshes keyed by scale and position.
No Blender particle system and no simulation: positions are integrated here (p0 + v t + g t^2 / 2), so the result exports
as plain node animation and three.js reproduces it frame-exactly. A pool reuses its objects round-robin, so a handful of
objects serve every burst of that kind in the film."""
import bpy, math, random
from mathutils import Vector
from . import timeline as TL
from .rig import mat

BAKE_FPS = TL.BAKE_FPS


class Pool:
    def __init__(self, name, n, rgb, kind="ico", rough=0.9, emit=0.0, seed=1):
        self.name, self.n, self.rnd = name, n, random.Random(seed)
        m = mat(f"fx_{name}", rgb, rough)
        if emit:
            b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
            b.inputs["Emission Color"].default_value = (*rgb, 1)
            b.inputs["Emission Strength"].default_value = emit
        self.objs = []
        for i in range(n):
            if kind == "disc":
                bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.5, depth=0.01, location=(0, 0, -50))
            elif kind == "cube":
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, -50))
            else:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.5, location=(0, 0, -50))
                bpy.ops.object.shade_smooth()
            o = bpy.context.active_object
            o.name = f"fx_{name}{i}"
            o.data.materials.append(m)
            o.scale = (0.001, 0.001, 0.001)
            o.location = (0, 0, -50)
            self.objs.append(o)
        self.keys = [[] for _ in range(n)]  # per object: (frame, loc, scale)
        self.i = 0

    def emit(self, t0, dur, pos, vel=(0, 0, 0), size=(0.1, 0.1), g=0.0, n=1, spread=(0, 0, 0), vspread=(0, 0, 0), flat=False, fade=0.3, stagger=0.0, spin=False):
        """Spawn n particles at time t0 for dur seconds. size = (start, end) diameter. spread/vspread = random offsets."""
        r = self.rnd
        for j in range(n):
            k = self.i % self.n
            self.i += 1
            ts = t0 + j * stagger
            p0 = Vector(pos) + Vector([r.uniform(-s, s) for s in spread])
            v = Vector(vel) + Vector([r.uniform(-s, s) for s in vspread])
            steps = max(2, int(dur * 30))
            ks = self.keys[k]
            f0 = int(round(ts * BAKE_FPS)) + 1
            ks.append((max(1, f0 - 1), tuple(p0), 0.001, None))
            sz0 = size[0] * r.uniform(0.8, 1.2)
            for s in range(steps + 1):
                u = s / steps
                t = u * dur
                p = p0 + v * t + Vector((0, 0, 0.5 * g * t * t))
                sz = sz0 + (size[1] - sz0) * u
                if u > 1 - fade:
                    sz *= max(0.001, (1 - u) / fade)
                f = f0 + int(round(t * BAKE_FPS))
                ks.append((f, tuple(p), max(sz, 0.001), (1.0, 1.0, 0.25) if flat else None))
            ks.append((ks[-1][0] + 1, ks[-1][1], 0.001, None))

    def bake(self, duration):
        last = int(round(duration * BAKE_FPS)) + 1
        for o, ks in zip(self.objs, self.keys):
            pts = {1: ((0, 0, -50), 0.001, None)}
            for f, p, s, sh in sorted(ks, key=lambda x: x[0]):
                pts[f] = (p, s, sh)
            if last not in pts:
                pts[last] = pts[max(f for f in pts if f <= last)]
            if len(pts) <= 2:
                o.keyframe_insert("location", frame=1)
                o.keyframe_insert("scale", frame=1)
                continue
            for f in sorted(pts):
                p, s, sh = pts[f]
                o.location = p
                o.scale = (s * sh[0], s * sh[1], s * sh[2]) if sh else (s, s, s)
                o.keyframe_insert("location", frame=f)
                o.keyframe_insert("scale", frame=f)
            TL._linearize(o)
