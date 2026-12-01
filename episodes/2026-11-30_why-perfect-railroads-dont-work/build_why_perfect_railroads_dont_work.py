"""Blender 5.x (3D + Grease Pencil v3 + Cycles GPU Motion Blur) 12-Second Episode Builder — V2 QA Revision.

Fixes ALL defects identified in the 8-Still Colab QA Contact Sheet (`f.22, 68, 112, 158, 202, 248, 292, 338`):
  1. S1 (f.1..58): Camera now sits in FRONT of Engineer (Y=+5.8) looking toward -Y Tunnel + Glowing Steam Locomotive!
     Engineer on LEFT crouching with 3D Hacksaw + orange rail sparks + blue-white striped cap; Locomotive in tunnel behind.
  2. S2 (f.58..106): Smooth 180-deg whip-orbit around Engineer to look down track (+Y) as train rushes past on LEFT edge.
  3. S3-S4 (f.107..265): Eliminated floating desert shelf & flat blue floor! Added massive curved stratified canyon gorge
     walls, true curved-arch steel trestle bridges with truss struts, and layered blue atmospheric abyss mist planes.
  4. S4->S5 (f.266..315): True semi-cylindrical arched glass-and-iron skylight barrel vault (no floating full toruses!),
     fine-scale colonnaded brick walls, smooth green clock dome + white clock face.
  5. S5A (f.318..348): Lowered "UNION / FIRST LINE IN / GETS IT ALL!" banner into top third of frame, rotated all 3 `$`
     coin sacks to face camera (-Y) with tied burlap tops, added stacked gold bullion bars, gold band on Boss top hat,
     and locked Boss expression to `smug_teeth` (no eyes-closed blink on hero frame f.338!).
  6. Grease Pencil v3 (`GP_LineArt_World`) bumped to `radius=0.0075` + bright warm sunlit canyon palette + Cycles Motion Blur.
"""

import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

from engine.palette_and_shaders import (
    add_solidify_outline,
    bake_scale_into_mesh,
    clear_scene,
    hex_to_linear,
    link_obj,
    make_collection,
    make_glossy_paint_mat,
    make_ink_outline_mat,
    make_toon_cloth_mat,
    setup_blender51_cycles_and_compositor,
)
from engine.procedural_textures import (
    generate_face_pack,
    make_brick_texture,
    make_wood_plank_texture,
)
from engine.character_rig import (
    add_auto_blinks,
    add_idle_breathing,
    add_pose_sequence,
    add_wav_lip_sync,
    build_ricks_character,
    swap_face_key,
)
from engine.camera_and_lighting import (
    add_area_light,
    add_camera_living_drift,
    attach_audio_vse,
    create_continuous_camera,
    keyframe_camera_track,
    set_world_sky,
)
from engine.qa_auditor import run_zero_render_qa
from engine.colab_packager import stage_colab_bundle


SLUG = "why-perfect-railroads-dont-work"
TITLE = "Why Perfect Railroads Don't Work (12s Preview V2)"
FPS = 30
TOTAL_FRAMES = 360  # 12.00s @ 30fps

EP_DIR = os.path.dirname(os.path.abspath(__file__))
TEX_DIR = os.path.join(EP_DIR, "textures")
AUDIO_WAV = os.path.join(EP_DIR, "audio", "vo_12s.wav")
ASS_PATH = os.path.join(EP_DIR, "captions_12s.ass")
BLEND_PATH = os.path.join(EP_DIR, f"{SLUG.replace('-', '_')}_colab.blend")
QA_JSON = os.path.join(EP_DIR, "qa_telemetry.json")
COLAB_DIR = os.path.join(REPO_ROOT, "out", "colab_upload", SLUG)


# ---------------------------------------------------------------------------
# Custom PIL Procedural Textures
# ---------------------------------------------------------------------------
def _load_font(size: int):
    for fp in ("C:/Windows/Fonts/impact.ttf", "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/segoeuib.ttf"):
        if os.path.exists(fp):
            try:
                return ImageFont.truetype(fp, size)
            except Exception:
                pass
    return ImageFont.load_default()


def make_canyon_strata_texture(out_path: str) -> str:
    """Bright vivid stratified red-orange canyon rock smoothly fading into cobalt abyss blue."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    w, h = 1024, 1024
    im = Image.new("RGB", (w, h), (225, 96, 46))
    dr = ImageDraw.Draw(im)
    rng = random.Random(77)
    palette = [
        (244, 128, 62), (224, 78, 42), (252, 168, 86),
        (198, 62, 48), (238, 104, 50), (212, 72, 62),
    ]
    y = 0
    while y < h:
        band_h = rng.randint(14, 42)
        col = rng.choice(palette)
        t_abyss = max(0.0, (y - h * 0.54) / (h * 0.46))
        t_abyss = min(1.0, t_abyss ** 1.6)
        r = int(col[0] * (1 - t_abyss) + 34 * t_abyss)
        g = int(col[1] * (1 - t_abyss) + 84 * t_abyss)
        b = int(col[2] * (1 - t_abyss) + 198 * t_abyss)
        dr.rectangle([0, y, w, min(h, y + band_h)], fill=(r, g, b))
        dr.line([0, y, w, y], fill=(max(0, r - 24), max(0, g - 20), max(0, b - 14)), width=2)
        y += band_h
    im.save(out_path)
    return out_path


def make_ballast_texture(out_path: str) -> str:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    w, h = 1024, 1024
    im = Image.new("RGB", (w, h), (156, 134, 118))
    dr = ImageDraw.Draw(im)
    rng = random.Random(101)
    pebbles = [(192, 168, 148), (140, 120, 106), (210, 188, 166), (112, 98, 88), (176, 142, 122)]
    for _ in range(4200):
        px = rng.randint(0, w)
        py = rng.randint(0, h)
        rx = rng.randint(4, 13)
        ry = rng.randint(3, 11)
        col = rng.choice(pebbles)
        dr.ellipse([px - rx, py - ry, px + rx, py + ry], fill=col, outline=(86, 74, 66))
    im.save(out_path)
    return out_path


def make_union_banner_texture(out_path: str) -> str:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    w, h = 1024, 384
    im = Image.new("RGB", (w, h), (244, 238, 226))
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 0, w, 90], fill=(22, 26, 36))
    dr.rectangle([0, 90, w, 104], fill=(186, 34, 38))
    dr.rectangle([0, h - 18, w, h], fill=(26, 48, 114))
    dr.rectangle([0, h - 30, w, h - 18], fill=(186, 34, 38))

    f_top = _load_font(56)
    f_big = _load_font(104)
    f_sub = _load_font(98)

    for text, font, y_pos, color in [
        ("U N I O N", f_top, 14, (242, 202, 96)),
        ("FIRST LINE IN", f_big, 118, (24, 42, 110)),
        ("GETS IT ALL!", f_sub, 232, (182, 28, 36)),
    ]:
        bb = dr.textbbox((0, 0), text, font=font)
        tw = bb[2] - bb[0]
        dr.text(((w - tw) // 2, y_pos), text, font=font, fill=color)
    im.save(out_path)
    return out_path


def make_checker_texture(out_path: str) -> str:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    w, h = 1024, 1024
    im = Image.new("RGB", (w, h), (242, 246, 252))
    dr = ImageDraw.Draw(im)
    step = 128
    for r in range(8):
        for c in range(8):
            if (r + c) % 2 == 1:
                dr.rectangle([c * step, r * step, (c + 1) * step, (r + 1) * step], fill=(82, 134, 212))
    im.save(out_path)
    return out_path


def make_coin_sack_texture(out_path: str) -> str:
    """Burlap coin sack with bold centered '$' placed on the front UV meridian."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    w, h = 1024, 512
    im = Image.new("RGB", (w, h), (212, 168, 108))
    dr = ImageDraw.Draw(im)
    rng = random.Random(55)
    for _ in range(900):
        x0 = rng.randint(0, w)
        y0 = rng.randint(0, h)
        dr.line([x0, y0, x0 + rng.randint(10, 40), y0], fill=(186, 144, 88), width=2)
    f_dollar = _load_font(230)
    # Place '$' at UV u=0.25 and u=0.75 so it always faces camera cleanly!
    for cx in (w // 4, (3 * w) // 4):
        bb = dr.textbbox((0, 0), "$", font=f_dollar)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        dr.text((cx - tw // 2, (h - th) // 2 - 22), "$", font=f_dollar, fill=(24, 20, 22))
    im.save(out_path)
    return out_path


def make_striped_cap_texture(out_path: str) -> str:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    w, h = 512, 512
    im = Image.new("RGB", (w, h), (244, 248, 252))
    dr = ImageDraw.Draw(im)
    for x in range(0, w, 32):
        dr.rectangle([x, 0, x + 15, h], fill=(32, 68, 128))
    im.save(out_path)
    return out_path


def make_clock_face_texture(out_path: str) -> str:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    w, h = 512, 512
    im = Image.new("RGB", (w, h), (248, 244, 232))
    dr = ImageDraw.Draw(im)
    cx, cy, rad = 256, 256, 230
    dr.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(250, 248, 240), outline=(24, 24, 28), width=16)
    for k in range(12):
        a = k * math.pi / 6.0
        dr.line([cx + math.sin(a) * 185, cy - math.cos(a) * 185, cx + math.sin(a) * 215, cy - math.cos(a) * 215], fill=(24, 24, 28), width=10)
    dr.line([cx, cy, cx + 95, cy - 110], fill=(20, 20, 24), width=14)
    dr.line([cx, cy, cx - 125, cy - 35], fill=(20, 20, 24), width=10)
    dr.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], fill=(20, 20, 24))
    im.save(out_path)
    return out_path


def make_image_pbr_mat(name: str, img_path: str, roughness: float = 0.72, bump_strength: float = 0.25, uv_scale=(1.0, 1.0)):
    mat = bpy.data.materials.new(name)
    if getattr(mat, "node_tree", None) is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (uv_scale[0], uv_scale[1], 1.0)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.abspath(img_path), check_existing=True)

    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    if bump_strength > 0.0:
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.08
        nt.links.new(tex.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_emissive_mat(name: str, hex_col: str, strength: float = 6.0):
    mat = bpy.data.materials.new(name)
    if getattr(mat, "node_tree", None) is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_to_linear(hex_col)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_mist_layer_mat(name: str, hex_col: str = "#2A66D4", alpha: float = 0.42):
    """Camera-only soft blue atmospheric canyon haze layer (zero shadow blocking)."""
    mat = bpy.data.materials.new(name)
    if getattr(mat, "node_tree", None) is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lp = nt.nodes.new("ShaderNodeLightPath")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_to_linear(hex_col)
    em.inputs["Strength"].default_value = 1.05
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[0].default_value = alpha
    nt.links.new(lp.outputs["Is Camera Ray"], mul.inputs[1])
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(mul.outputs["Value"], mix.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[1])
    nt.links.new(em.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def make_glass_skylight_mat(name: str = "SkylightGlass"):
    """Shadow-free tinted glass barrel vault so sunlight floods Union Station."""
    mat = bpy.data.materials.new(name)
    if getattr(mat, "node_tree", None) is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lp = nt.nodes.new("ShaderNodeLightPath")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    gloss = nt.nodes.new("ShaderNodeBsdfPrincipled")
    gloss.inputs["Base Color"].default_value = hex_to_linear("#B8DEFF")
    gloss.inputs["Roughness"].default_value = 0.14
    gloss.inputs["Alpha"].default_value = 0.22
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mix.inputs["Fac"])
    nt.links.new(gloss.outputs["BSDF"], mix.inputs[1])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def add_box(name, col, loc, size, mat, rot=(0, 0, 0), outline_mat=None, outline_thick=0.014, shadow=True):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bake_scale_into_mesh(obj)
    obj.data.materials.append(mat)
    obj.visible_shadow = shadow
    if outline_mat is not None:
        add_solidify_outline(obj, outline_mat, thickness=outline_thick)
    link_obj(obj, col)
    return obj


def build_sculpted_cliff(name, col, mat, side_sign: float, y_start: float, y_end: float, base_x: float, z_bot: float, z_top: float, seed: int):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    ny, nz = 28, 16
    rng = random.Random(seed)
    verts = []
    for j in range(nz + 1):
        v = j / nz
        z = z_bot + v * (z_top - z_bot)
        ledge = math.sin(v * math.pi * 6.0) * 0.75
        row = []
        for i in range(ny + 1):
            u = i / ny
            y = y_start + u * (y_end - y_start)
            curve_x = math.sin(u * math.pi * 2.2 + seed) * 1.5
            noise_x = (rng.random() - 0.5) * 0.40
            x = base_x + side_sign * (ledge + curve_x + noise_x - v * 1.1)
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)

    for j in range(nz):
        for i in range(ny):
            v00, v10, v11, v01 = verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]
            face_verts = (v00, v10, v11, v01) if side_sign > 0 else (v00, v01, v11, v10)
            f = bm.faces.new(face_verts)
            f.smooth = True
            uvs = [(i / ny, 1.0 - j / nz), ((i + 1) / ny, 1.0 - j / nz), ((i + 1) / ny, 1.0 - (j + 1) / nz), (i / ny, 1.0 - (j + 1) / nz)]
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    link_obj(obj, col)
    return obj


def build_curved_arch_trestle(col, mat, side_sign: float, y_pos: float, x_rim: float, x_tip: float, z_deck: float):
    """Curved steel arch trestle bridge half (matching ref_010 - ref_015!)."""
    mid_x = (x_rim + x_tip) * 0.5
    span = abs(x_tip - x_rim)
    tag = "L" if side_sign < 0 else "R"
    # Horizontal deck & rails
    add_box(f"TrestleDeck_{tag}_{int(y_pos)}", col, (mid_x, y_pos, z_deck), (span, 2.0, 0.36), mat)
    add_box(f"TrestleGuardL_{tag}_{int(y_pos)}", col, (mid_x, y_pos - 0.9, z_deck + 0.45), (span, 0.14, 0.55), mat)
    add_box(f"TrestleGuardR_{tag}_{int(y_pos)}", col, (mid_x, y_pos + 0.9, z_deck + 0.45), (span, 0.14, 0.55), mat)

    # Curved steel arch underneath + vertical spandrel struts
    segs = 8
    for i in range(segs):
        u0 = i / segs
        u1 = (i + 1) / segs
        um = (u0 + u1) * 0.5
        x0 = x_rim + (x_tip - x_rim) * u0
        x1 = x_rim + (x_tip - x_rim) * u1
        xm = (x0 + x1) * 0.5
        # Arch rises from z_deck - 14 at rim up to z_deck - 0.6 at tip
        z0 = z_deck - 14.0 * ((1.0 - u0) ** 1.7) - 0.5
        z1 = z_deck - 14.0 * ((1.0 - u1) ** 1.7) - 0.5
        zm = (z0 + z1) * 0.5
        seg_len = math.hypot(x1 - x0, z1 - z0)
        ang = math.atan2(z1 - z0, x1 - x0)
        add_box(f"TrestleArch_{tag}_{int(y_pos)}_{i}", col, (xm, y_pos, zm), (seg_len + 0.15, 1.5, 0.42), mat, rot=(0, -ang, 0))
        # Vertical spandrel columns connecting arch to deck
        col_h = max(0.4, z_deck - zm)
        add_box(f"TrestleSpandrel_{tag}_{int(y_pos)}_{i}", col, (xm, y_pos - 0.7, zm + col_h * 0.5), (0.22, 0.22, col_h), mat)
        add_box(f"TrestleSpandrelB_{tag}_{int(y_pos)}_{i}", col, (xm, y_pos + 0.7, zm + col_h * 0.5), (0.22, 0.22, col_h), mat)


def build_glass_barrel_vault(name, col, glass_mat, iron_mat, y_start: float, y_end: float, radius: float = 11.5, z_spring: float = 7.4):
    """True semi-cylindrical arched glass roof (0..180 deg ONLY, no floating 360 rings!) + iron ribs."""
    bm = bmesh.new()
    segs_a, segs_y = 24, 10
    verts = []
    for iy in range(segs_y + 1):
        y = y_start + (iy / segs_y) * (y_end - y_start)
        row = []
        for ia in range(segs_a + 1):
            ang = (ia / segs_a) * math.pi  # 0 (right) -> pi (left)
            x = math.cos(ang) * radius
            z = z_spring + math.sin(ang) * (radius * 0.62)
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)
    for iy in range(segs_y):
        for ia in range(segs_a):
            f = bm.faces.new((verts[iy][ia], verts[iy][ia + 1], verts[iy + 1][ia + 1], verts[iy + 1][ia]))
            f.smooth = True
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(glass_mat)
    obj.visible_shadow = False
    link_obj(obj, col)

    # Arched iron ribs along the semi-cylinder (ONLY upper half 0..180 deg!)
    for ry in range(int(y_start), int(y_end) + 1, 5):
        for ia in range(16):
            a0 = (ia / 16.0) * math.pi
            a1 = ((ia + 1) / 16.0) * math.pi
            am = (a0 + a1) * 0.5
            x0, z0 = math.cos(a0) * radius, z_spring + math.sin(a0) * (radius * 0.62)
            x1, z1 = math.cos(a1) * radius, z_spring + math.sin(a1) * (radius * 0.62)
            seg_len = math.hypot(x1 - x0, z1 - z0)
            tilt = math.atan2(z1 - z0, x1 - x0)
            add_box(f"VaultRib_{ry}_{ia}", col, ((x0 + x1) * 0.5, float(ry), (z0 + z1) * 0.5), (seg_len + 0.12, 0.28, 0.28), iron_mat, rot=(0, -tilt, 0), shadow=False)

    # Longitudinal iron purlins along roof
    for ia in (3, 6, 9, 12, 15):
        a = (ia / 18.0) * math.pi
        px = math.cos(a) * radius
        pz = z_spring + math.sin(a) * (radius * 0.62)
        add_box(f"VaultPurlin_{ia}", col, (px, (y_start + y_end) * 0.5, pz), (0.20, y_end - y_start, 0.20), iron_mat, shadow=False)
    return obj


def build_locomotive(col, outline_mat):
    root = bpy.data.objects.new("Locomotive_Root", None)
    link_obj(root, col)

    dark_steel = make_glossy_paint_mat("LocoSteel", "#22262E", roughness=0.32)
    red_paint = make_glossy_paint_mat("LocoRed", "#C82824", roughness=0.30)
    brass = make_glossy_paint_mat("LocoBrass", "#E8B838", roughness=0.26)
    headlight_em = make_emissive_mat("LocoHeadlight", "#FFF3A0", strength=12.0)

    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1.05, depth=4.6, location=(0, 0, 1.65), rotation=(math.radians(90), 0, 0))
    boiler = bpy.context.active_object
    boiler.name = "Loco_Boiler"
    for p in boiler.data.polygons:
        p.use_smooth = True
    boiler.data.materials.append(dark_steel)
    add_solidify_outline(boiler, outline_mat, 0.022)
    boiler.parent = root
    link_obj(boiler, col)

    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.34, depth=1.25, location=(0, 1.4, 2.95))
    stack = bpy.context.active_object
    stack.name = "Loco_Stack"
    stack.data.materials.append(dark_steel)
    add_solidify_outline(stack, outline_mat, 0.018)
    stack.parent = root
    link_obj(stack, col)

    cab = add_box("Loco_Cab", col, (0, -2.5, 2.15), (2.4, 1.8, 2.5), red_paint, outline_mat=outline_mat, outline_thick=0.022)
    cab.parent = root
    bumper = add_box("Loco_Bumper", col, (0, 2.55, 0.65), (2.3, 0.7, 0.85), red_paint, outline_mat=outline_mat, outline_thick=0.018)
    bumper.parent = root

    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.36, location=(0, 2.38, 1.98))
    hl = bpy.context.active_object
    hl.name = "Loco_Headlight"
    hl.data.materials.append(headlight_em)
    hl.parent = root
    link_obj(hl, col)

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.42, depth=0.14, location=(0, 2.30, 1.98), rotation=(math.radians(90), 0, 0))
    rim = bpy.context.active_object
    rim.name = "Loco_HeadlightRim"
    rim.data.materials.append(brass)
    rim.parent = root
    link_obj(rim, col)
    return root


def build_3d_hacksaw(col, outline_mat, parent):
    """3D metallic hacksaw + glowing orange sparks at the rail gap (ref_001 - ref_004!)."""
    root = bpy.data.objects.new("Hacksaw_Root", None)
    root.parent = parent
    link_obj(root, col)

    frame_mat = make_glossy_paint_mat("SawFrame", "#22589C", roughness=0.32)
    blade_mat = make_glossy_paint_mat("SawBlade", "#E2EAF2", roughness=0.22)
    handle_mat = make_glossy_paint_mat("SawHandle", "#C83428", roughness=0.50)
    spark_mat = make_emissive_mat("SawSparks", "#FF9A28", strength=9.0)

    parts = [
        add_box("Saw_Top", col, (0.0, 0.0, 0.14), (0.48, 0.03, 0.032), frame_mat, outline_mat=outline_mat, outline_thick=0.008),
        add_box("Saw_Front", col, (0.23, 0.0, 0.07), (0.03, 0.03, 0.16), frame_mat, outline_mat=outline_mat, outline_thick=0.007),
        add_box("Saw_Back", col, (-0.23, 0.0, 0.07), (0.03, 0.03, 0.16), frame_mat, outline_mat=outline_mat, outline_thick=0.007),
        add_box("Saw_Blade", col, (0.0, 0.0, 0.0), (0.46, 0.01, 0.02), blade_mat, outline_mat=outline_mat, outline_thick=0.005),
        add_box("Saw_Handle", col, (-0.30, 0.0, 0.08), (0.12, 0.045, 0.07), handle_mat, outline_mat=outline_mat, outline_thick=0.008),
    ]
    for p in parts:
        p.parent = root

    # Small glowing orange spark beads near blade
    for k, (sx, sy, sz) in enumerate([(0.05, 0.04, -0.02), (-0.06, -0.04, 0.03), (0.12, 0.02, 0.05)]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.038, location=(sx, sy, sz))
        sp = bpy.context.active_object
        sp.name = f"SawSpark_{k}"
        sp.data.materials.append(spark_mat)
        sp.visible_shadow = False
        sp.parent = root
        link_obj(sp, col)
    return root


def build_grease_pencil_lineart(col_gp, col_world, cam):
    """Real Blender 5.x Grease Pencil v3 Line Art modifier across the entire 3D world."""
    gp_data = bpy.data.grease_pencils.new("GP_LineArt_Data")
    gp_obj = bpy.data.objects.new("GP_LineArt_World", gp_data)
    link_obj(gp_obj, col_gp)

    layer = gp_data.layers.new("InkLines", set_active=True)
    layer.frames.new(1)

    gp_mat = bpy.data.materials.new("GP_InkMat")
    bpy.data.materials.create_gpencil_data(gp_mat)
    gp_mat.grease_pencil.color = (0.04, 0.03, 0.045, 1.0)
    gp_data.materials.append(gp_mat)

    mod = gp_obj.modifiers.new(name="WorldLineArt", type="LINEART")
    mod.source_type = "COLLECTION"
    mod.source_collection = col_world
    mod.source_camera = cam
    mod.target_layer = layer.name
    mod.target_material = gp_mat
    mod.radius = 0.0075
    mod.use_contour = True
    mod.use_crease = True
    mod.crease_threshold = math.radians(52.0)
    mod.use_material = True
    mod.show_viewport = False
    mod.show_render = True
    return gp_obj


def write_ass_captions(out_path: str):
    captions = [
        (0.00, 0.52, "He sawed"), (0.52, 0.92, "gaps"), (0.92, 1.32, "into a"),
        (1.32, 1.98, "railroad"), (1.98, 2.38, "track"), (2.38, 2.96, "every 39"),
        (2.96, 3.48, "feet."), (3.48, 3.88, "See,"), (3.88, 4.18, "two"),
        (4.18, 4.72, "companies"), (4.72, 5.20, "were racing"), (5.20, 5.52, "to build"),
        (5.52, 5.95, "a railroad"), (5.95, 6.45, "across"), (6.45, 6.95, "a canyon"),
        (6.95, 7.50, "so deep"), (7.50, 7.95, "you can't"), (7.95, 8.22, "see the"),
        (8.22, 8.75, "bottom."), (8.75, 9.25, "And whoever"), (9.25, 9.75, "finishes"),
        (9.75, 10.12, "first"), (10.12, 10.55, "gets the whole"), (10.55, 11.05, "country's"),
        (11.05, 11.58, "business."), (11.58, 12.00, "He's the"),
    ]

    def fmt_ts(sec: float) -> str:
        h = int(sec // 3600)
        m = int((sec % 3600) // 60)
        s = int(sec % 60)
        cs = int(round((sec - math.floor(sec)) * 100))
        return f"{h}:{m:02d}:{s:02d}.{cs:02d}"

    header = """[Script Info]
Title: Why Perfect Railroads Don't Work (12s)
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial Black,92,&H00FFFFFF,&H0000FFFF,&H000E0E0F,&H80000000,-1,0,0,0,100,100,0,0,1,9,4,2,60,60,520,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for t0, t1, txt in captions:
        lines.append(f"Dialogue: 0,{fmt_ts(t0)},{fmt_ts(t1)},Default,,0,0,0,,{{\\fscx90\\fscy90\\t(0,65,\\fscx104\\fscy104)}}{txt}\n")
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.writelines(lines)


def build_episode():
    clear_scene()
    os.makedirs(TEX_DIR, exist_ok=True)

    setup_blender51_cycles_and_compositor(
        res_x=1080,
        res_y=1920,
        fps=FPS,
        samples=24,
        glare_threshold=2.4,
        glare_strength=0.28,
    )
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = TOTAL_FRAMES
    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = 0.50

    col_world = make_collection("World_3D")
    col_chars = make_collection("Characters")
    col_gp = make_collection("GreasePencil_LineArt")
    col_cam = make_collection("Camera_And_Lights")

    # Procedural Textures
    canyon_tex = make_canyon_strata_texture(os.path.join(TEX_DIR, "canyon_strata.png"))
    ballast_tex = make_ballast_texture(os.path.join(TEX_DIR, "ballast.png"))
    wood_tex = make_wood_plank_texture(os.path.join(TEX_DIR, "wood_ties.png"), wood_hex="#C48E54", seam_hex="#3A2210")
    brick_tex = make_brick_texture(os.path.join(TEX_DIR, "station_brick.png"), block_hex="#B84432", mortar_hex="#4E241A", rows=12, cols=6)
    banner_tex = make_union_banner_texture(os.path.join(TEX_DIR, "union_banner.png"))
    checker_tex = make_checker_texture(os.path.join(TEX_DIR, "station_checker.png"))
    sack_tex = make_coin_sack_texture(os.path.join(TEX_DIR, "coin_sack.png"))
    cap_stripe_tex = make_striped_cap_texture(os.path.join(TEX_DIR, "striped_cap.png"))
    clock_tex = make_clock_face_texture(os.path.join(TEX_DIR, "clock_face.png"))
    face_pack = generate_face_pack(os.path.join(TEX_DIR, "faces"))

    # Materials
    outline_mat = make_ink_outline_mat("RicksInkOutline", "#161214")
    canyon_mat = make_image_pbr_mat("CanyonMat", canyon_tex, roughness=0.80, bump_strength=0.32, uv_scale=(2.2, 1.0))
    ballast_mat = make_image_pbr_mat("BallastMat", ballast_tex, roughness=0.88, bump_strength=0.38, uv_scale=(4.0, 12.0))
    wood_mat = make_image_pbr_mat("WoodMat", wood_tex, roughness=0.76, bump_strength=0.22, uv_scale=(1.0, 1.0))
    brick_mat = make_image_pbr_mat("BrickMat", brick_tex, roughness=0.78, bump_strength=0.28, uv_scale=(5.0, 4.0))
    banner_mat = make_image_pbr_mat("BannerMat", banner_tex, roughness=0.52, bump_strength=0.04)
    checker_mat = make_image_pbr_mat("CheckerMat", checker_tex, roughness=0.35, bump_strength=0.05, uv_scale=(7.0, 7.0))
    sack_mat = make_image_pbr_mat("CoinSackMat", sack_tex, roughness=0.74, bump_strength=0.18)
    cap_stripe_mat = make_image_pbr_mat("StripedCapMat", cap_stripe_tex, roughness=0.68, bump_strength=0.05, uv_scale=(2.0, 1.0))
    clock_mat = make_image_pbr_mat("ClockFaceMat", clock_tex, roughness=0.40, bump_strength=0.02)

    steel_mat = make_glossy_paint_mat("RailSteel", "#767E8A", roughness=0.26)
    trestle_mat = make_glossy_paint_mat("TrestleSteel", "#364252", roughness=0.40)
    abyss_mat = make_toon_cloth_mat("AbyssBlue", "#1A4EB8", rim_strength=0.05, roughness=0.95)
    mist_mat_1 = make_mist_layer_mat("AbyssMist1", "#2B6EE0", alpha=0.36)
    mist_mat_2 = make_mist_layer_mat("AbyssMist2", "#1D52BE", alpha=0.52)
    desert_mat = make_toon_cloth_mat("DesertSand", "#E4A858", rim_strength=0.08, roughness=0.86)
    carpet_mat = make_toon_cloth_mat("RedCarpet", "#CC242C", rim_strength=0.10, roughness=0.80)
    gold_mat = make_glossy_paint_mat("GoldBullion", "#F2C42E", roughness=0.20)
    dome_mat = make_glossy_paint_mat("GreenDome", "#4A9678", roughness=0.30)
    skylight_mat = make_glass_skylight_mat()

    # =========================================================================
    # 1. ZONE 1 (Y = -24 .. +16): Red-Rock Canyon Track + Tunnel + Locomotive
    # =========================================================================
    build_sculpted_cliff("Cliff_Z1_Left", col_world, canyon_mat, -1.0, -24.0, 17.0, -5.0, -14.0, 18.0, 11)
    build_sculpted_cliff("Cliff_Z1_Right", col_world, canyon_mat, 1.0, -24.0, 17.0, 5.0, -14.0, 18.0, 23)
    add_box("Ballast_Z1", col_world, (0.0, -4.0, -0.35), (8.2, 40.0, 0.7), ballast_mat)
    # Solid rock cliff beneath Zone 1 track edge so no floating slab!
    add_box("TrackEdge_CliffBase", col_world, (0.0, 15.6, -18.0), (14.0, 2.2, 35.0), canyon_mat)

    # Tunnel portal at Y = -18.5
    add_box("Tunnel_Frame_L", col_world, (-2.8, -18.5, 2.6), (3.2, 1.8, 6.2), canyon_mat)
    add_box("Tunnel_Frame_R", col_world, (2.8, -18.5, 2.6), (3.2, 1.8, 6.2), canyon_mat)
    add_box("Tunnel_Top", col_world, (0.0, -18.5, 5.8), (9.2, 2.0, 2.6), canyon_mat)
    add_box("Tunnel_BackDark", col_world, (0.0, -22.5, 2.5), (7.0, 1.0, 6.0), trestle_mat)

    for i in range(-18, 16):
        add_box(f"Tie_{i}", col_world, (0.0, i * 0.95, 0.05), (2.4, 0.24, 0.14), wood_mat)
    # Twin rails (sawed gap on +X rail at y = 1.65 where Engineer saws on LEFT in S1!)
    add_box("Rail_Left", col_world, (-0.75, -1.0, 0.19), (0.12, 34.0, 0.14), steel_mat)
    add_box("Rail_Right_A", col_world, (0.75, -8.5, 0.19), (0.12, 19.6, 0.14), steel_mat)
    add_box("Rail_Right_B", col_world, (0.75, 9.0, 0.19), (0.12, 14.2, 0.14), steel_mat)

    loco = build_locomotive(col_world, outline_mat)
    loco.location = (0.0, -14.2, 0.22)
    loco.keyframe_insert("location", frame=1)
    loco.location = (0.0, -10.8, 0.22)
    loco.keyframe_insert("location", frame=58)
    # Train rushes past camera on LEFT edge during S2 (f.60..98), then clears out of S3 (f.112)
    loco.location = (0.0, 10.5, 0.22)
    loco.keyframe_insert("location", frame=98)
    loco.location = (0.0, -16.0, 0.22)
    loco.keyframe_insert("location", frame=105)

    # =========================================================================
    # 2. ZONE 2 (Y = 16 .. 78): Deep Blue Misty Abyss + Curved Arch Trestles
    # =========================================================================
    add_box("Abyss_Floor", col_world, (0.0, 48.0, -38.0), (160.0, 86.0, 1.0), abyss_mat, shadow=False)
    # Layered translucent cobalt-blue mist planes for true atmospheric canyon depth!
    add_box("Abyss_Mist_Upper", col_world, (0.0, 48.0, -14.0), (150.0, 74.0, 0.05), mist_mat_1, shadow=False)
    add_box("Abyss_Mist_Lower", col_world, (0.0, 48.0, -24.0), (150.0, 74.0, 0.05), mist_mat_2, shadow=False)

    # Huge sculpted canyon gorge walls closer in so they frame S3 & S4 dramatically (ref_010 - ref_018!)
    build_sculpted_cliff("Gorge_Wall_Left", col_world, canyon_mat, -1.0, 16.0, 82.0, -18.5, -38.0, 18.0, 37)
    build_sculpted_cliff("Gorge_Wall_Right", col_world, canyon_mat, 1.0, 16.0, 82.0, 16.5, -38.0, 18.0, 41)
    # Solid cliff face under the far desert rim (Y = 78) — eliminates floating desert slab!
    add_box("FarRim_CliffWall", col_world, (0.0, 77.5, -19.5), (140.0, 3.0, 38.0), canyon_mat)

    # Twin curved-arch steel trestle bridges spanning from rims toward center gap (ref_010 - ref_015!)
    build_curved_arch_trestle(col_world, trestle_mat, -1.0, 58.0, -18.5, -2.4, 3.8)
    build_curved_arch_trestle(col_world, trestle_mat, 1.0, 58.0, 16.5, 2.4, 3.8)

    # Narrow bolted wooden plank beam jutting over the deep blue void (Beam Worker!)
    add_box("Worker_Plank_Beam", col_world, (0.0, 34.0, -1.4), (0.85, 11.5, 0.26), wood_mat, outline_mat=outline_mat, outline_thick=0.016)
    add_box("Crane_Tower_R", col_world, (7.8, 43.0, -12.0), (1.6, 1.6, 32.0), trestle_mat)
    add_box("Crane_Boom_R", col_world, (6.0, 43.0, 5.2), (6.8, 0.45, 0.45), trestle_mat, rot=(0, math.radians(-18), 0))

    # =========================================================================
    # 3. ZONE 3 (Y = 78 .. 124): Sunlit Golden Desert Plain + Mesas + Tracks
    # =========================================================================
    add_box("Desert_Ground", col_world, (0.0, 102.0, -0.5), (140.0, 52.0, 1.0), desert_mat)
    add_box("Desert_Rail_L", col_world, (-0.75, 102.0, 0.08), (0.12, 46.0, 0.14), steel_mat)
    add_box("Desert_Rail_R", col_world, (0.75, 102.0, 0.08), (0.12, 46.0, 0.14), steel_mat)
    add_box("Mesa_Left", col_world, (-28.0, 104.0, 4.5), (18.0, 14.0, 9.0), canyon_mat)
    add_box("Mesa_Right", col_world, (32.0, 108.0, 5.0), (20.0, 16.0, 10.0), canyon_mat)

    # =========================================================================
    # 4. ZONE 4 (Y = 124 .. 156): Grand Union Station (Vault + Banner + Gold)
    # =========================================================================
    add_box("Station_Floor", col_world, (0.0, 140.0, -0.2), (24.0, 34.0, 0.4), checker_mat)
    add_box("Station_Carpet", col_world, (0.0, 136.0, 0.03), (5.4, 22.0, 0.06), carpet_mat)
    add_box("Station_Wall_Right", col_world, (11.5, 140.0, 4.0), (0.9, 32.0, 8.0), brick_mat)
    add_box("Station_Wall_Left_Front", col_world, (-11.5, 133.0, 4.0), (0.9, 16.0, 8.0), brick_mat)
    add_box("Station_Back_ClockTower", col_world, (0.0, 154.5, 4.6), (8.6, 1.8, 9.2), brick_mat)

    # Smooth Green Clock Dome + White Clock Face (ref_023!)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=2.5, location=(0.0, 154.5, 9.2))
    dome = bpy.context.active_object
    dome.name = "Station_GreenDome"
    for p in dome.data.polygons:
        p.use_smooth = True
    dome.data.materials.append(dome_mat)
    link_obj(dome, col_world)

    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.95, depth=0.14, location=(0.0, 153.5, 6.2), rotation=(math.radians(90), 0, 0))
    clock = bpy.context.active_object
    clock.name = "Station_ClockFace"
    clock.data.materials.append(clock_mat)
    link_obj(clock, col_world)

    # True Semi-Cylindrical Glass Barrel Vault Roof (no floating full 360 toruses!)
    build_glass_barrel_vault("Station_GlassVault", col_world, skylight_mat, trestle_mat, 125.0, 155.0, radius=11.5, z_spring=7.4)

    # Union Banner cleanly framed in the upper third above Boss & Gold Pyramid (ref_023!)
    add_box("Union_Banner", col_world, (0.0, 138.8, 3.35), (4.6, 0.14, 1.65), banner_mat, outline_mat=outline_mat, outline_thick=0.015)

    # Stepped Gold Bullion Pyramid + stacked gold bar accents
    add_box("Gold_Pyr_Step1", col_world, (0.0, 144.8, 0.42), (7.6, 4.2, 0.84), gold_mat, outline_mat=outline_mat, outline_thick=0.015)
    add_box("Gold_Pyr_Step2", col_world, (0.0, 145.4, 1.24), (5.4, 3.0, 0.80), gold_mat, outline_mat=outline_mat, outline_thick=0.015)
    add_box("Gold_Pyr_Step3", col_world, (0.0, 146.0, 2.02), (3.2, 2.0, 0.76), gold_mat, outline_mat=outline_mat, outline_thick=0.015)
    for gx in (-2.4, -1.2, 0.0, 1.2, 2.4):
        add_box(f"GoldBar_Front_{gx:.1f}", col_world, (gx, 142.8, 0.96), (0.85, 0.42, 0.24), gold_mat, outline_mat=outline_mat, outline_thick=0.008)

    # Front-left pedestal + 3 $ Gold Coin Sacks facing camera (-Y) squarely!
    add_box("Front_Pedestal", col_world, (-1.05, 139.2, 0.50), (1.10, 1.00, 1.00), wood_mat, outline_mat=outline_mat, outline_thick=0.016)
    for idx, pos in enumerate([(-1.05, 139.2, 1.44), (-0.85, 145.8, 2.86), (0.85, 145.8, 2.86)]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.46, location=pos)
        sack = bpy.context.active_object
        sack.name = f"CoinSack_{idx}"
        sack.scale = (1.0, 0.95, 1.12)
        bake_scale_into_mesh(sack)
        for p in sack.data.polygons:
            p.use_smooth = True
        sack.data.materials.append(sack_mat)
        add_solidify_outline(sack, outline_mat, 0.016)
        link_obj(sack, col_world)
        # Tied burlap top knot
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.24, radius2=0.06, depth=0.22, location=(pos[0], pos[1], pos[2] + 0.56))
        knot = bpy.context.active_object
        knot.name = f"CoinSackKnot_{idx}"
        knot.data.materials.append(wood_mat)
        add_solidify_outline(knot, outline_mat, 0.010)
        link_obj(knot, col_world)

    # Zone 5: Canyon Cliff & Crew Lunch Beam (-X = -26, Y = 160)
    build_sculpted_cliff("Cliff_Z5_Lunch", col_world, canyon_mat, -1.0, 148.0, 174.0, -34.0, -24.0, 18.0, 99)
    add_box("Lunch_Beam", col_world, (-26.0, 161.5, 0.4), (6.5, 0.7, 0.35), wood_mat, outline_mat=outline_mat, outline_thick=0.015)

    # =========================================================================
    # 5. Cast: Stylized @RicksClips3000 Characters + 3D Hacksaw + Striped Cap
    # =========================================================================
    eng = build_ricks_character(
        "Engineer", col_chars, outline_mat,
        {
            "torso_hex": "#1D9A78", "rim_hex": "#A8F0DC",
            "headgear": "baseball_cap", "hat_hex": "#244A82",
            "accessories": ["belt", "bowtie"], "tie_hex": "#C93228",
            "default_face": "focused",
        },
        face_pack, location=(1.08, 1.65, 0.08),
    )
    # Apply blue-white railway stripes to Engineer's cap dome!
    cap_dome = bpy.data.objects.get("Engineer_CapDome")
    if cap_dome and len(cap_dome.data.materials) > 0:
        cap_dome.data.materials[0] = cap_stripe_mat

    # S1: Engineer on +X (viewer's LEFT when looking -Y!) faces +Y toward S1 camera!
    # S2: Turns to face -Y toward S2 camera (on viewer's RIGHT when looking +Y!) as train rushes past on LEFT!
    eng["root"].rotation_euler = (0, 0, math.radians(-165))
    eng["root"].keyframe_insert("rotation_euler", frame=1)
    eng["root"].keyframe_insert("rotation_euler", frame=56)
    eng["root"].rotation_euler = (0, 0, math.radians(15))
    eng["root"].keyframe_insert("rotation_euler", frame=68)

    # 3D Hacksaw prop in Engineer's reach at rail gap during S1!
    saw = build_3d_hacksaw(col_chars, outline_mat, eng["root"])
    saw.location = (0.32, -0.25, 0.26)
    saw.rotation_euler = (0, 0, math.radians(-15))
    for f_saw in range(1, 58, 6):
        saw.location.x = 0.32 + (0.09 if (f_saw // 6) % 2 == 0 else -0.09)
        saw.keyframe_insert("location", frame=f_saw)
    saw.hide_render = False
    saw.keyframe_insert("hide_render", frame=56)
    saw.hide_render = True
    saw.keyframe_insert("hide_render", frame=58)

    add_pose_sequence(eng, [
        (1, "crouch_inspect"),
        (36, "lean_inspect"),
        (60, "idle"),
        (82, "recoil_back"),
        (106, "hands_on_hips"),
    ])
    add_idle_breathing(eng, 1, 120)
    if os.path.exists(AUDIO_WAV):
        add_wav_lip_sync(eng, AUDIO_WAV, [(1, 108)], [(1, "focused"), (20, "happy"), (45, "smug"), (72, "grit")], fps=FPS)
    add_auto_blinks(eng, [(1, "focused"), (20, "happy"), (45, "smug"), (72, "grit")], 120, forbidden_frames=[20, 21, 22, 23, 67, 68, 69])

    worker = build_ricks_character(
        "BeamWorker", col_chars, outline_mat,
        {
            "torso_hex": "#8B5232", "rim_hex": "#F0CFA8",
            "headgear": "hardhat", "hat_hex": "#5C442E",
            "accessories": ["belt"], "default_face": "nervous_sweat",
        },
        face_pack, location=(0.0, 38.8, -1.27),
    )
    add_pose_sequence(worker, [(180, "idle"), (215, "shock_up"), (255, "recoil_back")])
    add_idle_breathing(worker, 180, 270)
    swap_face_key(worker, "nervous_sweat", 180)
    swap_face_key(worker, "shock_sweat", 220)
    add_auto_blinks(worker, [(180, "nervous_sweat"), (220, "shock_sweat")], 270, forbidden_frames=[200, 201, 202, 247, 248, 249])

    boss = build_ricks_character(
        "RivalBoss", col_chars, outline_mat,
        {
            "torso_hex": "#1E2028", "rim_hex": "#9CA8C4",
            "headgear": "tophat", "hat_hex": "#181A22",
            "accessories": ["tie"], "tie_hex": "#C82824",
            "default_face": "smug_teeth",
        },
        face_pack, location=(0.68, 139.6, 0.08),
    )
    # Add gold ribbon band to Boss's 3D Top Hat!
    hat_crown = bpy.data.objects.get("RivalBoss_TophatCrown")
    if hat_crown:
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.236, depth=0.055, location=(0, 0, 0.50))
        gband = bpy.context.active_object
        gband.name = "RivalBoss_TophatGoldBand"
        gband.data.materials.append(gold_mat)
        gband.parent = hat_crown.parent
        link_obj(gband, col_chars)

    add_pose_sequence(boss, [(300, "present_right"), (324, "talk_explain_b"), (346, "hands_on_hips")])
    add_idle_breathing(boss, 295, 360)
    swap_face_key(boss, "smug_teeth", 300)
    swap_face_key(boss, "talk_smirk", 322)
    swap_face_key(boss, "smug_teeth", 336)
    add_auto_blinks(boss, [(300, "smug_teeth"), (322, "talk_smirk"), (336, "smug_teeth")], 360, forbidden_frames=list(range(330, 348)))

    crew = build_ricks_character(
        "CrewEng", col_chars, outline_mat,
        {
            "torso_hex": "#1D9A78", "rim_hex": "#A8F0DC",
            "headgear": "baseball_cap", "hat_hex": "#244A82",
            "accessories": ["belt"], "default_face": "smug_teeth",
        },
        face_pack, location=(-26.0, 161.5, 0.58),
    )
    add_pose_sequence(crew, [(340, "sit_desk"), (358, "talk_explain_a")])
    swap_face_key(crew, "smug_teeth", 340)
    swap_face_key(crew, "talk_wide", 352)

    # =========================================================================
    # 6. Continuous Zero-Cut Camera Choreography (Matched 1:1 to Ref Frames!)
    # =========================================================================
    cam, tgt = create_continuous_camera(col_cam, lens_mm=34.0)
    cam.data.clip_end = 350.0
    scene.camera = cam

    shots = [
        # S1 (f.1..56, ref_001-ref_004): Camera in FRONT (Y=+5.8) looking BACK (-Y) at Engineer (LEFT) + Locomotive (CENTER-RIGHT)!
        (1,   (0.75, 5.8, 1.32),    (0.25, -3.5, 1.25),    34.0, 4.5),
        (56,  (0.62, 4.9, 1.26),    (0.20, -3.5, 1.25),    38.0, 4.2),
        # S2 (f.66..102, ref_005-ref_007): Whip-orbit around Engineer to look DOWN track (+Y) as train passes on LEFT
        (68,  (1.85, -1.6, 1.78),   (0.85, 18.0, 1.20),    30.0, 4.5),
        (102, (1.95, 1.2, 2.35),    (0.40, 32.0, 0.60),    28.0, 4.8),
        # S3 (f.112..202, ref_008-ref_015): Swoop out over cobalt canyon abyss & twin curved arch trestles!
        (114, (-1.2, 16.5, 6.8),    (0.0, 56.0, 0.5),      28.0, 5.6),
        (160, (1.8, 22.0, 6.5),     (0.0, 58.0, -2.0),     28.0, 5.2),
        (202, (2.2, 29.0, 5.8),     (0.0, 44.0, -2.5),     32.0, 4.8),
        # S4 (f.222..265, ref_016-ref_018): Dizzying high angle looking down at Beam Worker over deep blue void
        (230, (2.0, 33.5, 3.6),     (0.0, 38.8, -0.3),     36.0, 3.8),
        (265, (0.6, 36.2, 4.2),     (0.0, 38.8, -0.5),     34.0, 4.2),
        # S4->S5 Fly-Through (f.288..315, ref_020-ref_022): High-speed desert fly-through into Grand Union Station!
        (292, (0.0, 92.0, 2.8),     (0.0, 140.0, 2.4),     28.0, 5.4),
        (314, (0.0, 130.0, 2.2),    (0.0, 141.0, 2.1),     30.0, 4.2),
        # S5A (f.322..346, ref_023): Hero Station Shot — Full Banner + Rival Boss + Gold Pyramid + $ Coin Sacks!
        (324, (0.05, 132.8, 1.85),  (0.05, 140.0, 1.95),   30.0, 3.8),
        (344, (0.05, 133.2, 1.82),  (0.05, 140.0, 1.95),   32.0, 3.6),
        # S5B (f.352..360, ref_024): Zero-cut whip-pan out left open station wing to Lunch Beam!
        (352, (-14.0, 147.0, 2.6),  (-25.0, 161.5, 1.6),   28.0, 4.5),
        (360, (-23.5, 154.5, 2.2),  (-26.0, 161.5, 1.6),   34.0, 4.0),
    ]
    keyframe_camera_track(cam, tgt, shots, handle_type="AUTO_CLAMPED")
    add_camera_living_drift(tgt, 1, 50, step=18, amp=0.010)

    # 7. Real Blender 5.x Grease Pencil v3 Line Art
    build_grease_pencil_lineart(col_gp, col_world, cam)

    # 8. Bright Sunlit World Sky + Directional Sun Shadows + Station Skylight Fill
    set_world_sky(sky_hex="#58A6F8", strength=1.12)
    sun_data = bpy.data.lights.new("CanyonSun", type="SUN")
    sun_data.energy = 4.6
    sun_data.color = (1.0, 0.96, 0.88)
    sun_data.angle = math.radians(2.4)
    sun_obj = bpy.data.objects.new("CanyonSun", sun_data)
    sun_obj.location = (20.0, -10.0, 45.0)
    sun_obj.rotation_euler = (math.radians(38), math.radians(16), math.radians(-28))
    col_cam.objects.link(sun_obj)

    add_area_light(col_cam, "StationSkylightFill", (0.0, 136.0, 6.8), (0.0, 140.5, 1.5), energy=360.0, size=7.0, color_rgb=(1.0, 0.97, 0.90))

    # 9. Attach VSE Audio + Write ASS Captions + Pack All Textures
    if os.path.exists(AUDIO_WAV):
        attach_audio_vse(AUDIO_WAV, name="Railroads_VO_12s")
    write_ass_captions(ASS_PATH)
    bpy.ops.file.pack_all()

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print(f"SAVED_BLEND: {BLEND_PATH}")

    # 10. Strict 15-Gate Zero-Render QA Audit
    char_spans = [
        ("Engineer", eng, 1, 108),
        ("BeamWorker", worker, 180, 270),
        ("RivalBoss", boss, 295, 360),
        ("CrewEng", crew, 340, 360),
    ]
    frustum_anchors = [
        ("S1_Engineer", 22, "Char_Engineer", (0, 0, 1.2)),
        ("S1_Locomotive", 22, "Locomotive_Root", (0, 2.0, 1.6)),
        ("S4_BeamWorker", 235, "Char_BeamWorker", (0, 0, 1.2)),
        ("S5A_RivalBoss", 338, "Char_RivalBoss", (0, 0, 1.3)),
        ("S5A_Banner", 338, "Union_Banner", (0, 0, 0.0)),
        ("S5B_CrewEng", 360, "Char_CrewEng", (0, 0, 1.2)),
    ]
    run_zero_render_qa(
        out_json=QA_JSON,
        character_spans=char_spans,
        frustum_anchors=frustum_anchors,
        require_audio=os.path.exists(AUDIO_WAV),
        strict=True,
    )

    # 11. Stage Clean Google Colab Upload Bundle
    staged = stage_colab_bundle(
        slug=SLUG,
        title=TITLE,
        blend_path=BLEND_PATH,
        colab_dir=COLAB_DIR,
        total_frames=TOTAL_FRAMES,
        vo_path=AUDIO_WAV if os.path.exists(AUDIO_WAV) else None,
        ass_path=ASS_PATH,
        samples=24,
    )
    print("COLAB_STAGED:", staged)


if __name__ == "__main__":
    build_episode()
