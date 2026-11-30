"""Reusable architectural & prop builders (window cutouts, god-rays, shelves, cans) for Cycles."""

import math
import random
import bpy
import bmesh
from mathutils import Vector

from engine.palette_and_shaders import (
    add_solidify_outline,
    bake_scale_into_mesh,
    link_obj,
    make_godray_mat,
    make_toon_cloth_mat,
    make_window_glow_mat,
)
from engine.camera_and_lighting import add_spot_gobo_light


def make_uv_plane(name: str, w: float, h: float, loc, rot, mat, col, outline_mat=None, thickness: float = 0.012):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    v0 = bm.verts.new((-w * 0.5, -h * 0.5, 0.0))
    v1 = bm.verts.new((w * 0.5, -h * 0.5, 0.0))
    v2 = bm.verts.new((w * 0.5, h * 0.5, 0.0))
    v3 = bm.verts.new((-w * 0.5, h * 0.5, 0.0))
    f = bm.faces.new((v0, v1, v2, v3))
    for loop, uv in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        loop[uv_layer].uv = uv
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    if outline_mat is not None:
        add_solidify_outline(obj, outline_mat, thickness=thickness)
    link_obj(obj, col)
    return obj


def make_uv_box(name: str, sx: float, sy: float, sz: float, loc, mat, col, outline_mat=None, thickness: float = 0.014, bevel: float = 0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (sx, sy, sz)
    bake_scale_into_mesh(obj)
    if bevel > 0.0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    obj.data.materials.append(mat)
    if outline_mat is not None:
        add_solidify_outline(obj, outline_mat, thickness=thickness)
    link_obj(obj, col)
    return obj


def make_labeled_can(name: str, r: float, h: float, loc, label_mat, metal_mat, col, outline_mat=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=h, location=loc)
    can = bpy.context.active_object
    can.name = name
    for p in can.data.polygons:
        p.use_smooth = True
    can.data.materials.append(label_mat)
    if outline_mat is not None:
        add_solidify_outline(can, outline_mat, thickness=0.010)
    link_obj(can, col)

    bpy.ops.mesh.primitive_torus_add(
        major_radius=r * 0.96, minor_radius=0.008,
        location=(loc[0], loc[1], loc[2] + h * 0.5),
    )
    rim = bpy.context.active_object
    rim.name = name + "_Rim"
    rim.data.materials.append(metal_mat)
    rim.parent = can
    rim.matrix_parent_inverse = can.matrix_world.inverted()
    link_obj(rim, col)
    return can


def build_wall_with_window_cutout(
    prefix: str,
    axis: str,
    wall_coord: float,
    span_min: float,
    span_max: float,
    z_min: float,
    z_max: float,
    win_u_min: float,
    win_u_max: float,
    win_z_min: float,
    win_z_max: float,
    wall_mat,
    bar_mat,
    col_world,
    col_lights,
    outline_mat=None,
    v_bars: int = 3,
    h_bars: int = 2,
    spot_target=(0.0, 0.0, 1.0),
    spot_energy: float = 3500.0,
    spot_color=(1.0, 0.98, 0.94),
    spot_deg: float = 42.0,
    window_glow_color=(0.95, 0.98, 1.0),
    add_godray: bool = False,
    godray_motes: bool = False,
):
    """Build a 4-panel wall with a TRUE physical window cutout + shadow-free glow + gobo Spot.

    axis='Y' -> Back wall at Y=wall_coord spanning X in [span_min, span_max] (light shines from +Y toward -Y).
    axis='X' -> Right wall at X=wall_coord spanning Y in [span_min, span_max] (light shines from +X toward -X).
    Guarantees the outside Spot light is NEVER blocked by an opaque wall or window pane!
    """
    win_u_mid = 0.5 * (win_u_min + win_u_max)
    win_z_mid = 0.5 * (win_z_min + win_z_max)
    win_w = win_u_max - win_u_min
    win_h = win_z_max - win_z_min

    def place_panel(tag, u0, u1, z0, z1):
        w = u1 - u0
        h = z1 - z0
        if w <= 0.01 or h <= 0.01:
            return
        um, zm = 0.5 * (u0 + u1), 0.5 * (z0 + z1)
        if axis == "Y":
            make_uv_plane(f"{prefix}_{tag}", w, h, (um, wall_coord, zm), (math.radians(90), 0, 0), wall_mat, col_world)
        else:
            make_uv_plane(f"{prefix}_{tag}", w, h, (wall_coord, um, zm), (math.radians(90), 0, math.radians(-90)), wall_mat, col_world)

    # 4 non-overlapping panels leaving a clean physical hole [win_u_min..win_u_max, win_z_min..win_z_max]
    place_panel("WallLower", span_min, span_max, z_min, win_z_min)
    place_panel("WallTop", span_min, span_max, win_z_max, z_max)
    place_panel("WallSideA", span_min, win_u_min, win_z_min, win_z_max)
    place_panel("WallSideB", win_u_max, span_max, win_z_min, win_z_max)

    # Shadow-free glowing window sky pane recessed slightly outside wall
    glow_mat = make_window_glow_mat(f"{prefix}_SkyGlow", color_rgb=window_glow_color, strength=9.5)
    if axis == "Y":
        pane = make_uv_plane(f"{prefix}_WindowGlass", win_w + 0.06, win_h + 0.06, (win_u_mid, wall_coord + 0.14, win_z_mid), (math.radians(90), 0, 0), glow_mat, col_world)
    else:
        pane = make_uv_plane(f"{prefix}_WindowGlass", win_w + 0.06, win_h + 0.06, (wall_coord + 0.14, win_u_mid, win_z_mid), (math.radians(90), 0, math.radians(-90)), glow_mat, col_world)
    pane.visible_shadow = False

    # Physical bars/mullions that cast crisp gobo window shadows into the room
    for i in range(v_bars):
        t = (i + 1) / (v_bars + 1)
        u = win_u_min + t * win_w
        if axis == "Y":
            make_uv_box(f"{prefix}_BarV_{i}", 0.042, 0.045, win_h + 0.04, (u, wall_coord - 0.02, win_z_mid), bar_mat, col_world, outline_mat, thickness=0.008)
        else:
            make_uv_box(f"{prefix}_BarV_{i}", 0.045, 0.042, win_h + 0.04, (wall_coord - 0.02, u, win_z_mid), bar_mat, col_world, outline_mat, thickness=0.008)
    for j in range(h_bars):
        t = (j + 1) / (h_bars + 1)
        z = win_z_min + t * win_h
        if axis == "Y":
            make_uv_box(f"{prefix}_BarH_{j}", win_w + 0.04, 0.045, 0.042, (win_u_mid, wall_coord - 0.02, z), bar_mat, col_world, outline_mat, thickness=0.008)
        else:
            make_uv_box(f"{prefix}_BarH_{j}", 0.045, win_w + 0.04, 0.042, (wall_coord - 0.02, win_u_mid, z), bar_mat, col_world, outline_mat, thickness=0.008)

    # Aimed outside Gobo Spot aligned straight through window center -> target
    win_center = Vector((win_u_mid, wall_coord, win_z_mid)) if axis == "Y" else Vector((wall_coord, win_u_mid, win_z_mid))
    tgt_vec = Vector(spot_target)
    ray_dir = (win_center - tgt_vec).normalized()
    spot_pos = win_center + ray_dir * 1.85
    spot_obj = add_spot_gobo_light(
        col_lights, f"{prefix}_GoboSpot", spot_pos, tgt_vec,
        energy=spot_energy, spot_deg=spot_deg, blend=0.10, radius=0.022, color_rgb=spot_color,
    )
    # Tag light + window-plane metadata so QA Auditor verifies unobstructed ray entry into the room
    spot_obj["qa_aim_target"] = [float(tgt_vec.x), float(tgt_vec.y), float(tgt_vec.z)]
    spot_obj["qa_window_center"] = [float(win_center.x), float(win_center.y), float(win_center.z)]

    if add_godray:
        godray_mat = make_godray_mat(f"{prefix}_GodRayMat", "#EBF7FF", opacity=0.20)
        beam_vec = tgt_vec - win_center
        beam_len = min(3.8, beam_vec.length * 0.92)
        beam_mid = win_center + beam_vec.normalized() * (beam_len * 0.48)
        bpy.ops.mesh.primitive_cone_add(vertices=18, radius1=win_w * 0.92, radius2=win_w * 0.42, depth=beam_len, location=beam_mid)
        gr = bpy.context.active_object
        gr.name = f"{prefix}_GodRayBeam"
        gr.rotation_euler = beam_vec.normalized().to_track_quat("-Z", "Y").to_euler()
        gr.data.materials.append(godray_mat)
        gr.visible_shadow = False
        link_obj(gr, col_world)

    if godray_motes:
        mote_mat = make_toon_cloth_mat(f"{prefix}_DustMoteMat", "#FFFFFF", rim_hex="#FFFFFF", rim_strength=1.0)
        mote_mat.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 1, 1, 1)
        mote_mat.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 3.5
        rng = random.Random(101)
        for i in range(24):
            t = rng.uniform(0.12, 0.85)
            p = win_center.lerp(tgt_vec, t) + Vector((rng.uniform(-0.45, 0.45), rng.uniform(-0.45, 0.45), rng.uniform(-0.35, 0.35)))
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.008, location=p)
            m = bpy.context.active_object
            m.name = f"{prefix}_DustMote_{i:02d}"
            m.data.materials.append(mote_mat)
            m.visible_shadow = False
            link_obj(m, col_world)
            m.keyframe_insert(data_path="location", frame=1)
            m.location.z += rng.uniform(0.08, 0.16)
            m.location.x += rng.uniform(-0.10, 0.10)
            m.keyframe_insert(data_path="location", frame=140)

    return spot_obj
