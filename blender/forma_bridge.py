"""Forma -> Blender bridge (2026-12-05, verified in productions/forma-eval/).

Forma (pinned v0.4.5, D:/tools/forma-0.4.5, built by tools/forma_build.py) models watertight props, set pieces and
the rigid body parts of blocky characters, exported as GLB. Blender keeps everything Forma cannot do: armature,
clips and bake, face decals and image-textured materials, lights, cameras, Eevee shots and the glTF export.

  import sys; sys.path.insert(0, os.path.join(ROOT, "blender"))
  from forma_bridge import import_glb, swap_character_meshes
  import_glb(prod + "/forma/out/set.glb", offset=(20, 0, 0))          # set or props: imported as-is (names kept)
  arm = rig.build_character("Tom", ...)                                # kit rig, bones, face decals
  swap_character_meshes(arm, prod + "/forma/out/character.glb")       # Forma meshes into the kit's part objects

Kept on purpose outside blender/kit/ so adding it did not change the scene-stage input hash of existing productions.
A production that uses it should be re-run with --force scene after editing this file.
"""
import bpy
from mathutils import Vector


def import_glb(path, offset=None):
    """Import a Forma GLB. Returns the new objects; root objects are shifted by offset (Blender Z-up metres)."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    if offset is not None:
        for o in new:
            if o.parent is None:
                o.location += Vector(offset)
    return new


def swap_character_meshes(arm, glb):
    """Replace each kit part mesh <arm>_<part> (children of the armature, not face decals) with the Forma mesh of the
    same name, keeping the kit object's bone parenting and pivot. Forma meshes carry their own materials.
    The Forma part must be modelled in the kit's character space (rig.py coordinates, character at the origin)."""
    new = import_glb(glb)
    by_name = {o.name.split(".")[0]: o for o in new if o.type == "MESH"}
    swapped = []
    for o in [c for c in bpy.data.objects if c.parent == arm and c.type == "MESH" and "_face_" not in c.name]:
        src = by_name.get(o.name)
        if not src:
            continue
        d = src.data.copy()
        d.transform(o.matrix_world.inverted() @ src.matrix_world)
        old = o.data
        o.data = d
        bpy.data.meshes.remove(old)
        swapped.append(o.name)
    for o in new:
        bpy.data.objects.remove(o, do_unlink=True)
    return swapped
