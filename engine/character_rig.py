"""Universal @RicksClips3000 Blender 5.1 character rig, pose library, auto-blinks & 6-part motion."""

import math
import os
import random
import struct
import wave
import bpy
import bmesh

from engine.palette_and_shaders import (
    add_brush_outline,
    add_solidify_outline,
    bake_scale_into_mesh,
    link_obj,
    make_face_decal_mat,
    make_flat_head_mat,
    make_toon_cloth_mat,
)


def get_fcurves_for(id_block):
    """Return iterable of F-curves compatible with Blender 5.1 slotted Actions."""
    ad = getattr(id_block, "animation_data", None)
    if not ad or not ad.action:
        return []
    act = ad.action
    if hasattr(act, "layers") and len(act.layers) > 0:
        fcs = []
        for layer in act.layers:
            for strip in layer.strips:
                if hasattr(strip, "channelbags"):
                    for cb in strip.channelbags:
                        fcs.extend(cb.fcurves)
        return fcs
    return list(getattr(act, "fcurves", []))


def set_interp(id_block, mode: str = "BEZIER"):
    for fc in get_fcurves_for(id_block):
        for kp in fc.keyframe_points:
            kp.interpolation = mode


def _make_capsule_mesh(name: str, radius: float, cyl_h: float, scale_xyz=(1.0, 1.0, 1.0), segs: int = 24):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=16, radius=radius)
    sx, sy, sz = scale_xyz
    for v in bm.verts:
        if v.co.z > 0:
            v.co.z += cyl_h * 0.5
        else:
            v.co.z -= cyl_h * 0.5
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    return mesh


def _make_curved_face_patch(name: str, rx: float, ry: float, rz: float):
    """Curved UV grid hugging the front (-Y) face of the oval head without gaps."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    nx, nz = 10, 10
    verts = []
    # Bold @RicksClips3000 facial coverage (~68% of front head) so expressions & lip-sync pop on mobile
    u_span, v_span = 0.68, 0.68
    for j in range(nz + 1):
        row = []
        v_norm = (j / nz) * 2.0 - 1.0
        for i in range(nx + 1):
            u_norm = (i / nx) * 2.0 - 1.0
            lon = u_norm * (u_span * math.pi * 0.5)
            lat = v_norm * (v_span * math.pi * 0.5)
            x = rx * math.cos(lat) * math.sin(lon)
            y = -ry * math.cos(lat) * math.cos(lon) - 0.008
            z = rz * math.sin(lat)
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)

    for j in range(nz):
        for i in range(nx):
            f = bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
            f.smooth = True
            uvs = [
                (i / nx, j / nz),
                ((i + 1) / nx, j / nz),
                ((i + 1) / nx, (j + 1) / nz),
                (i / nx, (j + 1) / nz),
            ]
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def _make_limb(name: str, length: float, radius: float, mat, col, parent):
    bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=radius, depth=length, location=(0, 0, -length * 0.5))
    obj = bpy.context.active_object
    obj.name = name
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    link_obj(obj, col)
    obj.parent = parent
    return obj


def _add_headgear(char_id: str, headgear: str, head_piv, col, outline_mat, rx, ry, rz, hat_hex, hair_hex, accent_hex, limb_mat):
    if not headgear or headgear == "none":
        return

    if headgear == "police_cap":
        cap_mat = make_toon_cloth_mat(f"{char_id}_CapMat", hat_hex, rim_hex="#9CC8FF", rim_strength=0.32)
        gold_mat = make_toon_cloth_mat(f"{char_id}_CapGold", accent_hex, rim_strength=0.22, roughness=0.32, metallic=0.6)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1.0, location=(0, 0.01, rz + 0.14))
        crown = bpy.context.active_object
        crown.name = f"{char_id}_CapCrown"
        crown.scale = (rx * 1.03, ry * 1.04, 0.16)
        for p in crown.data.polygons:
            p.use_smooth = True
        crown.data.materials.append(cap_mat)
        add_solidify_outline(crown, outline_mat, thickness=0.018)
        crown.parent = head_piv
        link_obj(crown, col)

        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=rx * 0.98, depth=0.025, location=(0, -0.14, rz + 0.08), rotation=(math.radians(10), 0, 0))
        visor = bpy.context.active_object
        visor.name = f"{char_id}_CapVisor"
        visor.scale = (0.95, 0.65, 1.0)
        bake_scale_into_mesh(visor)
        visor.data.materials.append(limb_mat)
        visor.parent = head_piv
        link_obj(visor, col)

        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.038, depth=0.018, location=(0, -ry - 0.01, rz + 0.16), rotation=(math.radians(82), 0, 0))
        cstar = bpy.context.active_object
        cstar.name = f"{char_id}_CapStar"
        cstar.data.materials.append(gold_mat)
        cstar.parent = head_piv
        link_obj(cstar, col)

    elif headgear in ("baseball_cap", "cap_back"):
        cap_mat = make_toon_cloth_mat(f"{char_id}_CapMat", hat_hex, rim_hex="#E6EEF8", rim_strength=0.24)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1.0, location=(0, 0.01, rz + 0.09))
        dome = bpy.context.active_object
        dome.name = f"{char_id}_CapDome"
        dome.scale = (rx * 1.03, ry * 1.04, 0.19)
        for p in dome.data.polygons:
            p.use_smooth = True
        dome.data.materials.append(cap_mat)
        add_solidify_outline(dome, outline_mat, thickness=0.016)
        dome.parent = head_piv
        link_obj(dome, col)

        brim_y = 0.15 if headgear == "cap_back" else -0.15
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=rx * 0.92, depth=0.024, location=(0, brim_y, rz + 0.06))
        brim = bpy.context.active_object
        brim.name = f"{char_id}_CapBrim"
        brim.scale = (0.92, 0.65, 1.0)
        bake_scale_into_mesh(brim)
        brim.data.materials.append(cap_mat)
        add_solidify_outline(brim, outline_mat, thickness=0.010)
        brim.parent = head_piv
        link_obj(brim, col)

    elif headgear == "hardhat":
        hat_mat = make_toon_cloth_mat(f"{char_id}_HardhatMat", hat_hex or "#E8B824", rim_hex="#FFF2B8", rim_strength=0.28, roughness=0.35)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1.0, location=(0, 0.0, rz + 0.10))
        shell = bpy.context.active_object
        shell.name = f"{char_id}_HardhatShell"
        shell.scale = (rx * 1.08, ry * 1.08, 0.21)
        for p in shell.data.polygons:
            p.use_smooth = True
        shell.data.materials.append(hat_mat)
        add_solidify_outline(shell, outline_mat, thickness=0.018)
        shell.parent = head_piv
        link_obj(shell, col)

        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=rx * 1.16, depth=0.028, location=(0, -0.02, rz + 0.05))
        brim = bpy.context.active_object
        brim.name = f"{char_id}_HardhatBrim"
        brim.scale = (1.0, 1.06, 1.0)
        bake_scale_into_mesh(brim)
        brim.data.materials.append(hat_mat)
        add_solidify_outline(brim, outline_mat, thickness=0.010)
        brim.parent = head_piv
        link_obj(brim, col)

    elif headgear == "tophat":
        hat_mat = make_toon_cloth_mat(f"{char_id}_TophatMat", hat_hex or "#1F1E24", rim_hex="#8E9AB2", rim_strength=0.25)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=rx * 1.12, depth=0.026, location=(0, 0, rz + 0.18))
        brim = bpy.context.active_object
        brim.name = f"{char_id}_TophatBrim"
        brim.data.materials.append(hat_mat)
        add_solidify_outline(brim, outline_mat, thickness=0.012)
        brim.parent = head_piv
        link_obj(brim, col)

        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=rx * 0.72, depth=0.34, location=(0, 0, rz + 0.35))
        cyl = bpy.context.active_object
        cyl.name = f"{char_id}_TophatCrown"
        cyl.data.materials.append(hat_mat)
        add_solidify_outline(cyl, outline_mat, thickness=0.014)
        cyl.parent = head_piv
        link_obj(cyl, col)

    else:  # "hair_swoosh" or default hair cap
        hair_mat = make_toon_cloth_mat(f"{char_id}_HairMat", hair_hex, rim_hex="#C48858", rim_strength=0.28)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1.0, location=(0, 0.018, rz + 0.072))
        hair = bpy.context.active_object
        hair.name = f"{char_id}_HairCap"
        hair.scale = (rx * 1.02, ry * 1.03, rz * 0.84)
        for p in hair.data.polygons:
            p.use_smooth = True
        hair.data.materials.append(hair_mat)
        add_solidify_outline(hair, outline_mat, thickness=0.016)
        hair.parent = head_piv
        link_obj(hair, col)


def _add_accessories(char_id: str, accessories: list, torso_piv, col, outline_mat, accent_hex: str, tie_hex: str):
    gold_mat = make_toon_cloth_mat(f"{char_id}_AccentGold", accent_hex, rim_strength=0.22, roughness=0.35, metallic=0.55)
    dark_mat = make_toon_cloth_mat(f"{char_id}_BeltDark", "#1A1920", rim_strength=0.08)

    if "belt" in accessories:
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.226, depth=0.08, location=(0, 0, 0.13))
        belt = bpy.context.active_object
        belt.name = f"{char_id}_Belt"
        belt.scale = (1.07, 0.90, 1.0)
        bake_scale_into_mesh(belt)
        belt.data.materials.append(dark_mat)
        belt.parent = torso_piv
        link_obj(belt, col)

    if "buckle" in accessories:
        bpy.ops.mesh.primitive_cube_add(size=0.075, location=(0.0, -0.20, 0.13))
        buckle = bpy.context.active_object
        buckle.name = f"{char_id}_Buckle"
        buckle.scale = (1.1, 0.35, 0.9)
        bake_scale_into_mesh(buckle)
        buckle.data.materials.append(gold_mat)
        buckle.parent = torso_piv
        link_obj(buckle, col)

    if "badge" in accessories:
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.052, depth=0.02, location=(-0.10, -0.19, 0.39), rotation=(math.radians(90), 0, 0))
        badge = bpy.context.active_object
        badge.name = f"{char_id}_Badge"
        badge.data.materials.append(gold_mat)
        badge.parent = torso_piv
        link_obj(badge, col)

    if "tie" in accessories:
        tie_mat = make_toon_cloth_mat(f"{char_id}_TieMat", tie_hex, rim_strength=0.10, roughness=0.65)
        bpy.ops.mesh.primitive_cube_add(size=0.12, location=(0.0, -0.195, 0.31))
        tie = bpy.context.active_object
        tie.name = f"{char_id}_Tie"
        tie.scale = (0.45, 0.25, 2.2)
        tie.rotation_euler = (math.radians(-6), 0, math.radians(-8))
        tie.data.materials.append(tie_mat)
        add_solidify_outline(tie, outline_mat, thickness=0.008)
        tie.parent = torso_piv
        link_obj(tie, col)

    if "bowtie" in accessories:
        bow_mat = make_toon_cloth_mat(f"{char_id}_BowMat", tie_hex, rim_strength=0.15)
        bpy.ops.mesh.primitive_cube_add(size=0.09, location=(0.0, -0.195, 0.48))
        bow = bpy.context.active_object
        bow.name = f"{char_id}_Bowtie"
        bow.scale = (1.7, 0.35, 0.7)
        bow.data.materials.append(bow_mat)
        add_solidify_outline(bow, outline_mat, thickness=0.007)
        bow.parent = torso_piv
        link_obj(bow, col)


def build_ricks_character(
    char_id: str,
    col,
    outline_mat,
    spec: dict,
    face_pack: dict,
    location=(0.0, 0.0, 0.0),
):
    """Build a universal ~3.5-head-height @RicksClips3000 character facing -Y.

    spec keys (all optional with clean defaults):
      torso_hex, rim_hex, limb_hex, headgear, hat_hex, hair_hex, accent_hex, tie_hex,
      accessories (list of: 'belt', 'buckle', 'badge', 'tie', 'bowtie'), default_face.
    """
    root = bpy.data.objects.new(f"Char_{char_id}", None)
    root.empty_display_type = "PLAIN_AXES"
    root.location = location
    link_obj(root, col)

    torso_hex = spec.get("torso_hex", "#2E5B88")
    rim_hex = spec.get("rim_hex", "#B4DCFF")
    limb_hex = spec.get("limb_hex", "#1C1418")
    headgear = spec.get("headgear", "hair_swoosh")
    hat_hex = spec.get("hat_hex", "#223454")
    hair_hex = spec.get("hair_hex", "#4D2614")
    accent_hex = spec.get("accent_hex", "#E8B930")
    tie_hex = spec.get("tie_hex", "#9B6428")
    accessories = list(spec.get("accessories", []))
    default_face = spec.get("default_face", "deadpan")

    limb_mat = make_toon_cloth_mat(f"{char_id}_LimbMat", limb_hex, rim_strength=0.0, roughness=0.88)
    head_mat = make_flat_head_mat()
    torso_mat = make_toon_cloth_mat(f"{char_id}_TorsoMat", torso_hex, rim_hex=rim_hex, rim_strength=0.30, roughness=0.72)

    torso_piv = bpy.data.objects.new(f"Char_{char_id}_TorsoPivot", None)
    torso_piv.location = (0.0, 0.0, 0.72)
    torso_piv.parent = root
    link_obj(torso_piv, col)

    torso_mesh = _make_capsule_mesh(f"{char_id}_TorsoMesh", radius=0.22, cyl_h=0.40, scale_xyz=(1.06, 0.88, 1.0))
    torso = bpy.data.objects.new(f"Char_{char_id}_Torso", torso_mesh)
    torso.location = (0.0, 0.0, 0.30)
    torso.data.materials.append(torso_mat)
    torso.parent = torso_piv
    link_obj(torso, col)
    add_brush_outline(torso, outline_mat, col, base_thickness=0.017, brush_bias=(0.007, 0.002, -0.009))

    _add_accessories(char_id, accessories, torso_piv, col, outline_mat, accent_hex, tie_hex)

    head_piv = bpy.data.objects.new(f"Char_{char_id}_HeadPivot", None)
    head_piv.location = (0.0, 0.0, 0.62)
    head_piv.parent = torso_piv
    link_obj(head_piv, col)

    rx, ry, rz = 0.315, 0.265, 0.285
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=20, radius=1.0, location=(0, 0, rz))
    head = bpy.context.active_object
    head.name = f"Char_{char_id}_Head"
    head.scale = (rx, ry, rz)
    for p in head.data.polygons:
        p.use_smooth = True
    head.data.materials.append(head_mat)
    head.parent = head_piv
    link_obj(head, col)
    # Variable-width brush ink outline: thick bottom-right, crisp thin top-left (34/38 @RicksClips3000 heads)
    add_brush_outline(head, outline_mat, col, base_thickness=0.019, brush_bias=(0.009, 0.002, -0.011))

    # Pure-alpha face decal shells matched 1:1 with FlatWhiteHead brightness
    face_objs = {}
    patch_mesh = _make_curved_face_patch(f"{char_id}_FacePatch", rx + 0.004, ry + 0.004, rz + 0.004)
    for fkey, fpath in face_pack.items():
        fobj = bpy.data.objects.new(f"Char_{char_id}_Face_{fkey}", patch_mesh.copy())
        fobj.location = (0.0, 0.0, rz)
        fmat = make_face_decal_mat(f"{char_id}_FaceMat_{fkey}", fpath)
        fobj.data.materials.append(fmat)
        fobj.visible_shadow = False
        is_active = (fkey == default_face)
        fobj.hide_render = not is_active
        fobj.hide_viewport = not is_active
        fobj.parent = head_piv
        link_obj(fobj, col)
        face_objs[fkey] = fobj

    _add_headgear(char_id, headgear, head_piv, col, outline_mat, rx, ry, rz, hat_hex, hair_hex, accent_hex, limb_mat)

    limbs = {}
    for side, sx in (("L", 1.0), ("R", -1.0)):
        sh = bpy.data.objects.new(f"Char_{char_id}_Arm{side}", None)
        sh.location = (sx * 0.21, 0.0, 0.44)
        sh.parent = torso_piv
        link_obj(sh, col)
        _make_limb(f"{char_id}_UArm{side}", 0.34, 0.025, limb_mat, col, sh)

        el = bpy.data.objects.new(f"Char_{char_id}_Elbow{side}", None)
        el.location = (0.0, 0.0, -0.34)
        el.parent = sh
        link_obj(el, col)
        _make_limb(f"{char_id}_FArm{side}", 0.32, 0.023, limb_mat, col, el)

        hand_m = bpy.data.objects.new(f"Char_{char_id}_Hand{side}", None)
        hand_m.location = (0.0, 0.0, -0.32)
        hand_m.parent = el
        link_obj(hand_m, col)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.044)
        hs = bpy.context.active_object
        hs.name = f"{char_id}_HandSphere{side}"
        hs.data.materials.append(limb_mat)
        hs.parent = hand_m
        link_obj(hs, col)

        limbs[f"arm{side}"] = sh
        limbs[f"elbow{side}"] = el
        limbs[f"hand{side}"] = hand_m

        hip = bpy.data.objects.new(f"Char_{char_id}_Hip{side}", None)
        hip.location = (sx * 0.095, 0.0, 0.72)
        hip.parent = root
        link_obj(hip, col)
        _make_limb(f"{char_id}_Thigh{side}", 0.36, 0.027, limb_mat, col, hip)

        kn = bpy.data.objects.new(f"Char_{char_id}_Knee{side}", None)
        kn.location = (0.0, 0.0, -0.36)
        kn.parent = hip
        link_obj(kn, col)
        _make_limb(f"{char_id}_Shin{side}", 0.36, 0.024, limb_mat, col, kn)

        bpy.ops.mesh.primitive_cube_add(size=0.08, location=(0.0, -0.05, -0.36))
        foot = bpy.context.active_object
        foot.name = f"{char_id}_Foot{side}"
        foot.scale = (0.55, 1.45, 0.35)
        bake_scale_into_mesh(foot)
        foot.data.materials.append(limb_mat)
        foot.parent = kn
        link_obj(foot, col)

        limbs[f"hip{side}"] = hip
        limbs[f"knee{side}"] = kn

    return {
        "id": char_id,
        "root": root,
        "torso": torso_piv,
        "head": head_piv,
        "faces": face_objs,
        **limbs,
    }


def swap_face_key(rig: dict, active_key: str, frame: int):
    """Switch visible face expression decal at exact frame with CONSTANT interpolation."""
    if active_key not in rig["faces"]:
        raise KeyError(f"Unknown face '{active_key}' on {rig['id']}; available={list(rig['faces'])}")
    for k, obj in rig["faces"].items():
        hide = (k != active_key)
        obj.hide_render = hide
        obj.hide_viewport = hide
        obj.keyframe_insert(data_path="hide_render", frame=frame)
        obj.keyframe_insert(data_path="hide_viewport", frame=frame)
        for fc in get_fcurves_for(obj):
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"


def _active_expr_at(expr_schedule: list, frame: int) -> str:
    active = expr_schedule[0][1]
    for ef, ek in expr_schedule:
        if ef <= frame:
            active = ek
    return active


def add_auto_blinks(
    rig: dict,
    expr_schedule: list,
    f_end: int,
    interval: int = 68,
    seed: int = 7,
    forbidden_frames: list = None,
    speech_windows: list = None,
):
    """Schedule 4-frame blinks strictly OUTSIDE mood switches, speech windows, and hero punchlines."""
    for f, expr in expr_schedule:
        swap_face_key(rig, expr, f)

    blocked = list(forbidden_frames or [])
    talking = list(speech_windows or [])
    rng = random.Random(seed)
    f = max(28, expr_schedule[0][0] + rng.randint(28, 46))
    while f + 5 < f_end:
        active_expr = _active_expr_at(expr_schedule, f)
        clear_mood = all(abs(f - ef) > 8 for ef, _ in expr_schedule)
        clear_noun = all(abs(f - nf) > 10 for nf in blocked)
        clear_talk = all(not (s0 - 4 <= f <= s1 + 4) for s0, s1, *_ in talking)
        if clear_mood and clear_noun and clear_talk:
            swap_face_key(rig, "blink", f)
            swap_face_key(rig, active_expr, f + 4)
        f += interval + rng.randint(-10, 18)


def add_lip_sync(
    rig: dict,
    speech_windows: list,
    expr_schedule: list,
    step_frames: int = 4,
):
    """Animate 2D mouth-flap lip-sync over speech/dubbing windows [(f_start, f_end, style), ...]."""
    style_cycles = {
        "explain": ("talk_open", "talk_wide"),
        "shout": ("shout", "talk_wide", "grit"),
        "smug": ("talk_smirk", "smug_teeth"),
        "shock": ("shock", "talk_wide"),
    }
    for win in speech_windows:
        f0, f1 = int(win[0]), int(win[1])
        style = win[2] if len(win) > 2 else "explain"
        cycle = [k for k in style_cycles.get(style, ("talk_open", "talk_wide")) if k in rig["faces"]]
        if not cycle:
            continue
        f = f0
        idx = 0
        while f < f1:
            if idx % 3 == 2:
                base_expr = _active_expr_at(expr_schedule, f)
                swap_face_key(rig, base_expr, f)
            else:
                swap_face_key(rig, cycle[idx % len(cycle)], f)
            idx += 1
            f += step_frames
        swap_face_key(rig, _active_expr_at(expr_schedule, f1), f1)


def add_idle_breathing(rig: dict, f_start: int, f_end: int, step: int = 32, amp_z: float = 0.006):
    """Add ultra-subtle posture settle (zero rubber-toy bounce, prevents robotic freeze)."""
    base_z = rig["torso"].location.z
    f = f_start
    toggle = 1.0
    while f <= f_end:
        rig["torso"].location.z = base_z + amp_z * toggle
        rig["torso"].keyframe_insert(data_path="location", index=2, frame=f)
        toggle *= -1.0
        f += step


# Characters face -Y; armR is at -X (outward = -Y rot), armL is at +X (outward = +Y rot).
POSES = {
    "idle": {
        "torso": (2, 0, 0), "head": (0, 0, 0),
        "armR": (-8, -10, 0), "elbowR": (-18, 0, 0), "armL": (-8, 10, 0), "elbowL": (-18, 0, 0),
        "hipR": (-4, 0, 0), "kneeR": (8, 0, 0), "hipL": (-4, 0, 0), "kneeL": (8, 0, 0),
    },
    "hands_on_hips": {
        "torso": (-3, 0, -4), "head": (3, 0, 4),
        "armR": (12, -32, 0), "elbowR": (-68, 0, 0), "armL": (12, 32, 0), "elbowL": (-68, 0, 0),
        "hipR": (-6, 0, 0), "kneeR": (10, 0, 0), "hipL": (-6, 0, 0), "kneeL": (10, 0, 0),
    },
    "point_left": {
        "torso": (5, 0, 14), "head": (-3, 0, 18),
        "armR": (-82, -26, -8), "elbowR": (-12, 0, 0), "armL": (10, 16, 0), "elbowL": (-28, 0, 0),
        "hipR": (-8, 0, 0), "kneeR": (14, 0, 0), "hipL": (4, 0, 0), "kneeL": (6, 0, 0),
    },
    "point_right": {
        "torso": (5, 0, -14), "head": (-3, 0, -18),
        "armR": (10, -16, 0), "elbowR": (-28, 0, 0), "armL": (-82, 26, 8), "elbowL": (-12, 0, 0),
        "hipR": (4, 0, 0), "kneeR": (6, 0, 0), "hipL": (-8, 0, 0), "kneeL": (14, 0, 0),
    },
    "present_left": {
        "torso": (4, 0, 10), "head": (-2, 0, 12),
        "armR": (-54, -28, -14), "elbowR": (-38, 0, 0), "armL": (-14, 18, 0), "elbowL": (-24, 0, 0),
        "hipR": (-5, 0, 0), "kneeR": (10, 0, 0), "hipL": (-5, 0, 0), "kneeL": (10, 0, 0),
    },
    "present_right": {
        "torso": (4, 0, -10), "head": (-2, 0, -12),
        "armR": (-14, -18, 0), "elbowR": (-24, 0, 0), "armL": (-54, 28, 14), "elbowL": (-38, 0, 0),
        "hipR": (-5, 0, 0), "kneeR": (10, 0, 0), "hipL": (-5, 0, 0), "kneeL": (10, 0, 0),
    },
    "shrug": {
        "torso": (-4, 0, 0), "head": (6, 8, -4),
        "armR": (-32, -46, -12), "elbowR": (-82, 0, 0), "armL": (-32, 46, 12), "elbowL": (-82, 0, 0),
        "hipR": (-10, 0, 0), "kneeR": (18, 0, 0), "hipL": (-10, 0, 0), "kneeL": (18, 0, 0),
    },
    "crossed_arms": {
        "torso": (-2, 0, 4), "head": (2, 0, -6),
        "armR": (-36, 18, 12), "elbowR": (-78, 0, 0), "armL": (-36, -18, -12), "elbowL": (-78, 0, 0),
        "hipR": (-4, 0, 0), "kneeR": (8, 0, 0), "hipL": (-4, 0, 0), "kneeL": (8, 0, 0),
    },
    "talk_explain_a": {
        "torso": (4, 0, -6), "head": (-4, 4, 6),
        "armR": (-48, -28, 0), "elbowR": (-58, 0, 0), "armL": (-24, 20, 0), "elbowL": (-44, 0, 0),
        "hipR": (-6, 0, 0), "kneeR": (12, 0, 0), "hipL": (-4, 0, 0), "kneeL": (8, 0, 0),
    },
    "talk_explain_b": {
        "torso": (3, 0, 8), "head": (-2, -4, -6),
        "armR": (-24, -20, 0), "elbowR": (-44, 0, 0), "armL": (-56, 30, 0), "elbowL": (-52, 0, 0),
        "hipR": (-4, 0, 0), "kneeR": (8, 0, 0), "hipL": (-6, 0, 0), "kneeL": (12, 0, 0),
    },
    "shock_up": {
        "torso": (-10, 0, 0), "head": (-12, 0, 0),
        "armR": (-135, -24, 0), "elbowR": (-28, 0, 0), "armL": (-135, 24, 0), "elbowL": (-28, 0, 0),
        "hipR": (-12, 0, 0), "kneeR": (22, 0, 0), "hipL": (-12, 0, 0), "kneeL": (22, 0, 0),
    },
    "recoil_back": {
        "torso": (-14, 0, -6), "head": (-10, 0, 8),
        "armR": (-68, -32, 0), "elbowR": (-76, 0, 0), "armL": (-68, 32, 0), "elbowL": (-76, 0, 0),
        "hipR": (-16, 0, 0), "kneeR": (28, 0, 0), "hipL": (-16, 0, 0), "kneeL": (28, 0, 0),
    },
    "lean_inspect": {
        "torso": (16, 0, 2), "head": (12, 0, 4),
        "armR": (-62, -18, 8), "elbowR": (-54, 0, 0), "armL": (-34, 18, 0), "elbowL": (-40, 0, 0),
        "hipR": (-14, 0, 0), "kneeR": (24, 0, 0), "hipL": (-10, 0, 0), "kneeL": (18, 0, 0),
    },
    "crouch_inspect": {
        "torso": (22, 0, 0), "head": (8, 0, 4),
        "armR": (-56, -20, 0), "elbowR": (-42, 0, 0), "armL": (-28, 16, 0), "elbowL": (-34, 0, 0),
        "hipR": (-46, 0, 0), "kneeR": (82, 0, 0), "hipL": (-46, 0, 0), "kneeL": (82, 0, 0),
        "root_z_offset": -0.18,
    },
    "sit_desk": {
        "torso": (4, 0, 0), "head": (2, 0, 0),
        "armR": (-42, -16, 0), "elbowR": (-54, 0, 0), "armL": (-42, 16, 0), "elbowL": (-54, 0, 0),
        "hipR": (-82, 0, 0), "kneeR": (82, 0, 0), "hipL": (-82, 0, 0), "kneeL": (82, 0, 0),
        "root_z_offset": -0.34,
    },
}


def apply_pose(rig: dict, pose_name: str, frame: int, base_z: float = None):
    """Apply a named preset pose (including bent knees/hips & root height offset) at `frame`."""
    pose = POSES[pose_name]
    for bone, degs in pose.items():
        if bone == "root_z_offset":
            continue
        obj = rig[bone]
        obj.rotation_euler = tuple(math.radians(a) for a in degs)
        obj.keyframe_insert(data_path="rotation_euler", frame=frame)
    if base_z is not None:
        z_off = float(pose.get("root_z_offset", 0.0))
        rig["root"].location.z = base_z + z_off
        rig["root"].keyframe_insert(data_path="location", index=2, frame=frame)


def _read_wav_frame_rms(wav_path: str, fps: int = 30) -> list:
    """Return normalized [0..1] RMS speech energy per video frame from a PCM WAV file."""
    if not wav_path or not os.path.exists(wav_path):
        return []
    try:
        with wave.open(wav_path, "rb") as wf:
            ch = wf.getnchannels()
            sw = wf.getsampwidth()
            sr = wf.getframerate()
            n_frames = wf.getnframes()
            if sw != 2 or sr <= 0 or n_frames <= 0:
                return []
            raw = wf.readframes(n_frames)
    except Exception:
        return []
    total_samples = len(raw) // 2
    samples = struct.unpack(f"<{total_samples}h", raw)
    if ch > 1:
        samples = samples[::ch]
    spf = max(1, int(round(sr / float(fps))))
    rms = []
    for i in range(0, len(samples), spf):
        chunk = samples[i:i + spf]
        if not chunk:
            break
        val = math.sqrt(sum(s * s for s in chunk) / len(chunk))
        rms.append(val)
    if not rms:
        return []
    peak = sorted(rms)[int(len(rms) * 0.96)] or 1.0
    return [min(1.0, v / peak) for v in rms]


def add_wav_lip_sync(
    rig: dict,
    wav_path: str,
    speech_windows: list,
    expr_schedule: list,
    fps: int = 30,
    step_frames: int = 3,
    head_nod_deg: float = 4.5,
):
    """Audio-driven 2D lip-sync + speech head-nods synced directly to real vo.wav amplitude."""
    rms = _read_wav_frame_rms(wav_path, fps=fps)
    if not rms:
        add_lip_sync(rig, speech_windows, expr_schedule, step_frames=max(3, step_frames))
        return

    style_map = {
        "explain": ("talk_open", "talk_wide"),
        "shout": ("shout", "talk_wide"),
        "smug": ("talk_smirk", "smug_teeth"),
        "shock": ("shock", "talk_wide"),
    }
    for win in speech_windows:
        f0, f1 = int(win[0]), int(win[1])
        style = win[2] if len(win) > 2 else "explain"
        mid_face, wide_face = style_map.get(style, ("talk_open", "talk_wide"))
        if mid_face not in rig["faces"]:
            mid_face = "talk_open"
        if wide_face not in rig["faces"]:
            wide_face = mid_face

        prev_face = None
        f = f0
        while f < f1:
            idx = min(len(rms) - 1, max(0, f - 1))
            # Average 3-frame window around f for clean syllable detection
            e = sum(rms[max(0, idx - 1):min(len(rms), idx + 2)]) / max(1, len(rms[max(0, idx - 1):min(len(rms), idx + 2)]))
            if e >= 0.42:
                face_k = wide_face
            elif e >= 0.14:
                face_k = mid_face
            else:
                face_k = _active_expr_at(expr_schedule, f)
            if face_k != prev_face:
                swap_face_key(rig, face_k, f)
                prev_face = face_k
            # Subtle head-nod accent on loud syllables
            if head_nod_deg > 0 and e >= 0.48 and (f - f0) % 9 == 0:
                base_rx = rig["head"].rotation_euler.x
                rig["head"].rotation_euler.x = base_rx + math.radians(head_nod_deg)
                rig["head"].keyframe_insert(data_path="rotation_euler", index=0, frame=f)
                rig["head"].rotation_euler.x = base_rx
                rig["head"].keyframe_insert(data_path="rotation_euler", index=0, frame=min(f1, f + 4))
            f += step_frames
        swap_face_key(rig, _active_expr_at(expr_schedule, f1), f1)


def add_walk_cycle(
    rig: dict,
    f_start: int,
    f_end: int,
    start_xy: tuple,
    end_xy: tuple,
    yaw_deg: float = None,
    stride_frames: int = 9,
    step_height: float = 0.045,
):
    """Animate real stepping walk cycle (bent hips/knees + arm counter-swing + bob), eliminating floor sliding."""
    f0, f1 = int(f_start), int(f_end)
    if f1 <= f0:
        return
    sx, sy = float(start_xy[0]), float(start_xy[1])
    ex, ey = float(end_xy[0]), float(end_xy[1])
    base_z = 0.0

    # Keyframe root XY translation
    rig["root"].location = (sx, sy, base_z)
    rig["root"].keyframe_insert(data_path="location", frame=f0)
    if yaw_deg is not None:
        rig["root"].rotation_euler = (0.0, 0.0, math.radians(yaw_deg))
        rig["root"].keyframe_insert(data_path="rotation_euler", frame=f0)
        rig["root"].keyframe_insert(data_path="rotation_euler", frame=f1)

    steps = max(2, int(round((f1 - f0) / float(stride_frames))))
    for i in range(steps + 1):
        t = i / float(steps)
        f = int(round(f0 + t * (f1 - f0)))
        cx = sx + (ex - sx) * t
        cy = sy + (ey - sy) * t
        is_end = (i == 0 or i == steps)
        sgn = 1.0 if (i % 2 == 0) else -1.0
        bob = 0.0 if is_end else (step_height if (i % 2 == 1) else step_height * 0.25)

        rig["root"].location = (cx, cy, base_z + bob)
        rig["root"].keyframe_insert(data_path="location", frame=f)

        hip_a = 0.0 if is_end else 32.0 * sgn
        knee_l = 8.0 if is_end else (46.0 if sgn < 0 else 10.0)
        knee_r = 8.0 if is_end else (46.0 if sgn > 0 else 10.0)
        arm_sw = 0.0 if is_end else 28.0 * sgn

        rig["hipL"].rotation_euler = (math.radians(hip_a), 0.0, 0.0)
        rig["kneeL"].rotation_euler = (math.radians(knee_l), 0.0, 0.0)
        rig["hipR"].rotation_euler = (math.radians(-hip_a), 0.0, 0.0)
        rig["kneeR"].rotation_euler = (math.radians(knee_r), 0.0, 0.0)
        rig["torso"].rotation_euler = (math.radians(6.0 if not is_end else 2.0), 0.0, math.radians(4.0 * sgn if not is_end else 0.0))
        rig["armL"].rotation_euler = (math.radians(-12.0 - arm_sw), math.radians(12.0), 0.0)
        rig["armR"].rotation_euler = (math.radians(-12.0 + arm_sw), math.radians(-12.0), 0.0)
        rig["elbowL"].rotation_euler = (math.radians(-26.0), 0.0, 0.0)
        rig["elbowR"].rotation_euler = (math.radians(-26.0), 0.0, 0.0)

        for bn in ("hipL", "kneeL", "hipR", "kneeR", "torso", "armL", "armR", "elbowL", "elbowR"):
            rig[bn].keyframe_insert(data_path="rotation_euler", frame=f)


def add_action_loop(
    rig: dict,
    f_start: int,
    f_end: int,
    action: str = "talk_gestures",
    cycle_frames: int = 16,
):
    """Add continuous beat-specific acting motion so characters NEVER stand frozen during long shots."""
    f0, f1 = int(f_start), int(f_end)
    f = f0
    step = 0
    while f <= f1:
        sgn = 1.0 if (step % 2 == 0) else -1.0
        if action == "paint_wall":
            # Active paint roller strokes up and down against the wall!
            rig["torso"].rotation_euler = (math.radians(4.0 + 4.0 * sgn), 0.0, math.radians(14.0 + 4.0 * sgn))
            rig["head"].rotation_euler = (math.radians(-6.0 + 6.0 * sgn), 0.0, math.radians(12.0))
            rig["armR"].rotation_euler = (math.radians(-118.0 + 26.0 * sgn), math.radians(-16.0), math.radians(12.0))
            rig["elbowR"].rotation_euler = (math.radians(-22.0 - 16.0 * sgn), 0.0, 0.0)
            rig["armL"].rotation_euler = (math.radians(8.0), math.radians(18.0), 0.0)
            rig["elbowL"].rotation_euler = (math.radians(-32.0), 0.0, 0.0)
            rig["hipR"].rotation_euler = (math.radians(-6.0 - 4.0 * sgn), 0.0, 0.0)
            rig["kneeR"].rotation_euler = (math.radians(12.0 + 6.0 * sgn), 0.0, 0.0)
            rig["hipL"].rotation_euler = (math.radians(-6.0 - 4.0 * sgn), 0.0, 0.0)
            rig["kneeL"].rotation_euler = (math.radians(12.0 + 6.0 * sgn), 0.0, 0.0)
        elif action == "rattle_bars":
            # Violent angry bar-rattling loop
            rig["torso"].rotation_euler = (math.radians(14.0), math.radians(5.0 * sgn), math.radians(14.0 * sgn))
            rig["head"].rotation_euler = (math.radians(4.0), math.radians(-6.0 * sgn), math.radians(14.0 * sgn))
            rig["armR"].rotation_euler = (math.radians(-92.0 + 8.0 * sgn), math.radians(-16.0), math.radians(10.0 * sgn))
            rig["elbowR"].rotation_euler = (math.radians(-24.0), 0.0, 0.0)
            rig["armL"].rotation_euler = (math.radians(-92.0 - 8.0 * sgn), math.radians(16.0), math.radians(10.0 * sgn))
            rig["elbowL"].rotation_euler = (math.radians(-24.0), 0.0, 0.0)
            rig["hipR"].rotation_euler = (math.radians(-12.0), 0.0, 0.0)
            rig["kneeR"].rotation_euler = (math.radians(22.0), 0.0, 0.0)
            rig["hipL"].rotation_euler = (math.radians(-12.0), 0.0, 0.0)
            rig["kneeL"].rotation_euler = (math.radians(22.0), 0.0, 0.0)
        elif action == "talk_gestures":
            # Expressive conversational gestures alternating left/right emphasis
            rig["torso"].rotation_euler = (math.radians(4.0), 0.0, math.radians(7.0 * sgn))
            rig["head"].rotation_euler = (math.radians(-3.0 + 3.0 * sgn), math.radians(5.0 * sgn), math.radians(-6.0 * sgn))
            rig["armR"].rotation_euler = (math.radians(-56.0 if sgn > 0 else -26.0), math.radians(-26.0), 0.0)
            rig["elbowR"].rotation_euler = (math.radians(-52.0 if sgn > 0 else -38.0), 0.0, 0.0)
            rig["armL"].rotation_euler = (math.radians(-26.0 if sgn > 0 else -58.0), math.radians(26.0), 0.0)
            rig["elbowL"].rotation_euler = (math.radians(-38.0 if sgn > 0 else -52.0), 0.0, 0.0)
            rig["hipR"].rotation_euler = (math.radians(-6.0), 0.0, 0.0)
            rig["kneeR"].rotation_euler = (math.radians(12.0), 0.0, 0.0)
            rig["hipL"].rotation_euler = (math.radians(-6.0), 0.0, 0.0)
            rig["kneeL"].rotation_euler = (math.radians(12.0), 0.0, 0.0)
        else:  # nod_listen
            rig["torso"].rotation_euler = (math.radians(2.0 + 2.0 * sgn), 0.0, math.radians(3.0 * sgn))
            rig["head"].rotation_euler = (math.radians(5.0 * sgn), math.radians(3.0 * sgn), math.radians(-4.0 * sgn))
            rig["hipR"].rotation_euler = (math.radians(-5.0), 0.0, 0.0)
            rig["kneeR"].rotation_euler = (math.radians(10.0), 0.0, 0.0)
            rig["hipL"].rotation_euler = (math.radians(-5.0), 0.0, 0.0)
            rig["kneeL"].rotation_euler = (math.radians(10.0), 0.0, 0.0)

        for bn in ("torso", "head", "armR", "elbowR", "armL", "elbowL", "hipR", "kneeR", "hipL", "kneeL"):
            rig[bn].keyframe_insert(data_path="rotation_euler", frame=f)
        step += 1
        f += max(4, int(cycle_frames // 2))


def add_pose_sequence(rig: dict, pose_beats: list, transition_frames: int = 7, settle_dip: float = -0.022):
    """Hold each pose cleanly, then snap smoothly into the next beat pose with a subtle landing settle."""
    if not pose_beats:
        return
    base_z = float(rig["root"].location.z)
    prev_pose = pose_beats[0][1]
    apply_pose(rig, prev_pose, int(pose_beats[0][0]), base_z=base_z)
    for f_raw, pose_name in pose_beats[1:]:
        f = int(f_raw)
        f_hold = max(int(pose_beats[0][0]), f - transition_frames)
        if f_hold > int(pose_beats[0][0]):
            apply_pose(rig, prev_pose, f_hold, base_z=base_z)
        apply_pose(rig, pose_name, f, base_z=base_z)
        # Subtle weight settle on landing (except when sitting/crouching deeply)
        if "root_z_offset" not in POSES[pose_name] and f_hold + 3 < f:
            rig["torso"].location.z = 0.72 + settle_dip
            rig["torso"].keyframe_insert(data_path="location", index=2, frame=max(1, f - 2))
            rig["torso"].location.z = 0.72
            rig["torso"].keyframe_insert(data_path="location", index=2, frame=f + 2)
        prev_pose = pose_name
