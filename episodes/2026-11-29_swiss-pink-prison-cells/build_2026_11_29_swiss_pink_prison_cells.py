"""Blender 5.1.2 continuous 3-zone episode builder: Why Swiss Prisons Painted Cells Pink.

Built strictly from:
- 00_planning/00_master_direction.json (Leader Director production bible)
- 00_planning/vo_synced_timeline.json (Reconciled ElevenLabs audio timing @ 30fps)
- Shared engine/ modules (Cycles GPU, variable-width brush outlines, window cutouts,
  12-Gate Zero-Render QA auditor, and automated Google Colab staging).
"""

import argparse
import json
import math
import os
import sys
import bpy
from PIL import Image, ImageDraw

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(THIS_DIR, "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from engine.palette_and_shaders import (
    add_solidify_outline,
    bake_scale_into_mesh,
    clear_scene,
    link_obj,
    make_collection,
    make_glossy_paint_mat,
    make_ink_outline_mat,
    make_textured_pbr_mat,
    make_toon_cloth_mat,
    setup_blender51_cycles_and_compositor,
)
from engine.procedural_textures import (
    _load_font,
    generate_face_pack,
    make_brick_texture,
    make_cutting_mat_texture,
    make_paper_note_texture,
    make_sign_texture,
    make_wood_plank_texture,
)
from engine.character_rig import (
    add_action_loop,
    add_auto_blinks,
    add_pose_sequence,
    add_walk_cycle,
    add_wav_lip_sync,
    build_ricks_character,
    get_fcurves_for,
)
from engine.world_primitives import (
    build_wall_with_window_cutout,
    make_labeled_can,
    make_uv_box,
    make_uv_plane,
)
from engine.camera_and_lighting import (
    add_area_light,
    add_camera_focus_beat,
    add_camera_impulse,
    add_camera_living_drift,
    add_camera_punch_zoom,
    attach_audio_vse,
    create_continuous_camera,
    keyframe_camera_track,
    set_world_sky,
)
from engine.qa_auditor import run_zero_render_qa
from engine.colab_packager import stage_colab_bundle

EP_SLUG = "2026-11-29_swiss-pink-prison-cells"
SAFE_SLUG = EP_SLUG.replace("-", "_")


def _set_constant_fcurves(obj):
    for fc in get_fcurves_for(obj):
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT"


def _key_visibility(obj, schedule: list):
    """Keyframe (frame, visible_bool) with CONSTANT interpolation."""
    for f, vis in schedule:
        hide = not vis
        obj.hide_render = hide
        obj.hide_viewport = hide
        obj.keyframe_insert(data_path="hide_render", frame=f)
        obj.keyframe_insert(data_path="hide_viewport", frame=f)
    _set_constant_fcurves(obj)


def _key_pose(rig: dict, frame: int, pose: dict):
    for bone, degs in pose.items():
        rig[bone].rotation_euler = tuple(math.radians(a) for a in degs)
        rig[bone].keyframe_insert(data_path="rotation_euler", frame=frame)


# ---------------------------------------------------------------------------
# Bespoke PIL Hero Textures for This Episode
# ---------------------------------------------------------------------------

def _make_pink_can_label(out_path: str) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 512), (242, 182, 198))
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 0, 1024, 92], fill=(224, 42, 54))
    dr.rectangle([0, 428, 1024, 512], fill=(26, 30, 38))
    # Swiss cross emblem
    dr.rectangle([62, 16, 126, 76], fill=(224, 42, 54), outline=(255, 255, 255), width=4)
    dr.rectangle([86, 24, 102, 68], fill=(255, 255, 255))
    dr.rectangle([72, 38, 116, 54], fill=(255, 255, 255))
    dr.text((155, 20), "SWISS CORRECTIONS SPEC", font=_load_font(48, True), fill=(255, 255, 255))
    dr.text((130, 155), "COOL DOWN", font=_load_font(104, True), fill=(24, 20, 26))
    dr.text((290, 275), "PINK", font=_load_font(118, True), fill=(196, 26, 94))
    dr.text((210, 444), "PFAEFFIKON 2006  |  CALM-15", font=_load_font(38, True), fill=(242, 244, 248))
    im.save(out_path)
    return out_path


def _make_clock_face(out_path: str) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (512, 512), (238, 242, 246))
    dr = ImageDraw.Draw(im)
    dr.ellipse([16, 16, 496, 496], fill=(246, 248, 250), outline=(24, 26, 30), width=16)
    # 15-minute calming wedge (top-right quarter)
    dr.pieslice([40, 40, 472, 472], start=270, end=360, fill=(242, 154, 180))
    for i in range(12):
        ang = math.radians(i * 30)
        x0 = 256 + int(math.sin(ang) * 185)
        y0 = 256 - int(math.cos(ang) * 185)
        x1 = 256 + int(math.sin(ang) * 218)
        y1 = 256 - int(math.cos(ang) * 218)
        dr.line([x0, y0, x1, y1], fill=(22, 24, 28), width=10 if i % 3 == 0 else 5)
    dr.line([256, 256, 256, 108], fill=(20, 22, 26), width=14)
    dr.line([256, 256, 396, 256], fill=(204, 28, 52), width=12)
    dr.ellipse([240, 240, 272, 272], fill=(20, 22, 26))
    dr.text((285, 130), "15m", font=_load_font(54, True), fill=(168, 18, 58))
    im.save(out_path)
    return out_path


def _make_swiss_map_board(out_path: str) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 720), (206, 168, 122))
    dr = ImageDraw.Draw(im)
    dr.rectangle([16, 16, 1008, 704], outline=(76, 48, 26), width=22)
    # Paper map pinned to corkboard
    dr.rectangle([74, 90, 950, 646], fill=(238, 236, 228), outline=(40, 44, 52), width=6)
    # Stylized Switzerland polygon
    ch_poly = [
        (170, 390), (245, 290), (370, 235), (510, 210), (655, 225),
        (780, 285), (845, 365), (765, 445), (650, 485), (540, 535),
        (430, 515), (320, 525), (210, 470),
    ]
    dr.polygon(ch_poly, fill=(224, 48, 58), outline=(30, 24, 28))
    # Subtle white cross inside Switzerland
    dr.rectangle([476, 305, 536, 445], fill=(252, 252, 252))
    dr.rectangle([436, 345, 576, 405], fill=(252, 252, 252))
    # 10 bright pink pushpins across Swiss cantons
    pins = [
        (560, 255), (470, 295), (375, 330), (275, 405), (645, 290),
        (715, 355), (585, 425), (420, 455), (330, 445), (505, 235),
    ]
    for px, py in pins:
        dr.ellipse([px - 18, py - 18, px + 18, py + 18], fill=(255, 138, 178), outline=(24, 18, 22), width=5)
        dr.ellipse([px - 6, py - 6, px + 4, py + 4], fill=(255, 232, 242))
    dr.rectangle([104, 108, 920, 194], fill=(28, 36, 48))
    dr.text((140, 122), "10 SWISS PRISONS  |  30 PINK CELLS", font=_load_font(44, True), fill=(255, 198, 216))
    im.save(out_path)
    return out_path


def _make_clipboard_sheet(out_path: str, stamped: bool = False) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (640, 840), (242, 244, 246))
    dr = ImageDraw.Draw(im)
    dr.rectangle([18, 18, 622, 822], outline=(34, 38, 46), width=8)
    dr.rectangle([50, 52, 590, 146], fill=(242, 182, 198), outline=(34, 38, 46), width=5)
    dr.text((92, 74), "PINK = CALM?", font=_load_font(62, True), fill=(26, 22, 28))
    # Simple bar chart
    dr.line([95, 620, 555, 620], fill=(32, 36, 42), width=8)
    dr.line([95, 250, 95, 620], fill=(32, 36, 42), width=8)
    dr.rectangle([155, 310, 275, 620], fill=(96, 114, 130), outline=(24, 26, 30), width=6)
    dr.rectangle([345, 540, 465, 620], fill=(242, 152, 184), outline=(24, 26, 30), width=6)
    dr.text((155, 642), "GRAY", font=_load_font(42, True), fill=(36, 42, 48))
    dr.text((352, 642), "PINK", font=_load_font(42, True), fill=(182, 28, 86))
    dr.text((115, 725), "WARDEN REPORT: 15 MIN", font=_load_font(34, True), fill=(48, 54, 62))
    if stamped:
        stamp = Image.new("RGBA", (640, 840), (0, 0, 0, 0))
        sd = ImageDraw.Draw(stamp)
        sd.rounded_rectangle([62, 310, 578, 512], radius=20, fill=(224, 24, 36, 42), outline=(212, 18, 32, 255), width=18)
        sd.text((92, 340), "0% EFFECT", font=_load_font(86, True), fill=(212, 18, 32, 255))
        sd.text((135, 444), "BASEL TRIAL 2014", font=_load_font(38, True), fill=(192, 18, 32, 255))
        stamp = stamp.rotate(14, resample=Image.BICUBIC, expand=False)
        im = Image.alpha_composite(im.convert("RGBA"), stamp).convert("RGB")
    im.save(out_path)
    return out_path


def _make_basel_lcd_chart(out_path: str) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 640), (20, 34, 42))
    dr = ImageDraw.Draw(im)
    dr.rectangle([16, 16, 1008, 624], outline=(110, 224, 194), width=10)
    dr.text((54, 42), "2014 BASEL CONTROLLED STUDY", font=_load_font(52, True), fill=(166, 245, 220))
    dr.text((54, 114), "INMATE AGGRESSION SCORE — ZERO DIFFERENCE", font=_load_font(34, True), fill=(235, 246, 250))
    dr.line([120, 495, 900, 495], fill=(160, 210, 200), width=6)
    # Two identical bars showing zero difference between gray isolation and pink cell
    dr.rectangle([210, 235, 410, 495], fill=(138, 158, 174), outline=(240, 248, 250), width=6)
    dr.rectangle([590, 235, 790, 495], fill=(242, 162, 188), outline=(240, 248, 250), width=6)
    dr.line([170, 235, 830, 235], fill=(255, 84, 96), width=8)
    dr.text((228, 514), "GRAY BOX", font=_load_font(38, True), fill=(214, 228, 236))
    dr.text((604, 514), "PINK CELL", font=_load_font(38, True), fill=(255, 198, 218))
    dr.text((425, 170), "0% DROP", font=_load_font(50, True), fill=(255, 96, 108))
    im.save(out_path)
    return out_path


def generate_episode_textures(tex_dir: str) -> dict:
    os.makedirs(tex_dir, exist_ok=True)
    return {
        "cell_brick": make_brick_texture(os.path.join(tex_dir, "cell_brick.png"), "#3D5566", "#18242E", rows=8, cols=4, seed=101),
        "pink_cell_brick": make_brick_texture(os.path.join(tex_dir, "pink_cell_brick.png"), "#F2B6C6", "#B67C8E", rows=8, cols=4, seed=102),
        "corridor_brick": make_brick_texture(os.path.join(tex_dir, "corridor_brick.png"), "#C6BEB0", "#7E7466", rows=9, cols=5, seed=103),
        "lab_wood": make_wood_plank_texture(os.path.join(tex_dir, "lab_wood.png"), "#C89452", "#3A2210", planks=8, seed=104),
        "cutting_mat": make_cutting_mat_texture(os.path.join(tex_dir, "cutting_mat.png")),
        "can_pink": _make_pink_can_label(os.path.join(tex_dir, "can_cool_down_pink.png")),
        "clock_face": _make_clock_face(os.path.join(tex_dir, "clock_15min.png")),
        "note_spec": make_paper_note_texture(
            os.path.join(tex_dir, "note_1979_2006_spec.png"),
            header="P-618 PINK",
            lines=["2006 PFAEFFIKON", "1979 SEATTLE TEST", "15-MINUTE CALM?"],
            emphasis="TRIAL #1",
            swatch_hex="#F2B6C6",
            tape_hex="#1D54C4",
        ),
        "sign_unit4": make_sign_texture(os.path.join(tex_dir, "sign_zurich_unit4.png"), "ZURICH UNIT 4", "#F2F4F7", "#1B2430", "#22344A"),
        "swiss_map": _make_swiss_map_board(os.path.join(tex_dir, "swiss_map_pink_cells.png")),
        "clip_clean": _make_clipboard_sheet(os.path.join(tex_dir, "clipboard_clean.png"), stamped=False),
        "clip_stamped": _make_clipboard_sheet(os.path.join(tex_dir, "clipboard_stamped.png"), stamped=True),
        "lcd_basel": _make_basel_lcd_chart(os.path.join(tex_dir, "lcd_basel_2014.png")),
        "paper_basel": make_paper_note_texture(
            os.path.join(tex_dir, "paper_genschow_2014.png"),
            header="BASEL 2014",
            lines=["GENSCHOW & NOLL", "CONTROLLED TRIAL", "TIMEOUT != PINK"],
            emphasis="0% EFFECT",
            swatch_hex="#9AA4AE",
            tape_hex="#C6323E",
        ),
        "faces_warden": generate_face_pack(tex_dir, prefix="warden", mustache="cop"),
        "faces_inmate": generate_face_pack(tex_dir, prefix="inmate", mustache="none"),
        "faces_researcher": generate_face_pack(tex_dir, prefix="researcher", mustache="none"),
    }


# ---------------------------------------------------------------------------
# 3 Connected Open-Front 3D Zones (Zero Hard Cuts)
# ---------------------------------------------------------------------------

def build_zone_a_pfaeffikon_cell(col_world, col_lights, tex: dict, outline_mat, b01_end: int):
    """Zone A (X=0): Cool moody Pfaeffikon holding cell being rolled with Cool Down Pink."""
    wall_mat = make_textured_pbr_mat("ZoneA_CellBrickMat", tex["cell_brick"], roughness=0.74, bump_strength=0.20, uv_scale=(2.4, 1.6))
    floor_mat = make_toon_cloth_mat("ZoneA_FloorMat", "#1F3644", rim_strength=0.0, roughness=0.82)
    ceil_mat = make_toon_cloth_mat("ZoneA_CeilMat", "#254050", rim_strength=0.0, roughness=0.88)
    cloth_mat = make_toon_cloth_mat("ZoneA_DropClothMat", "#C4CDD2", rim_strength=0.04, roughness=0.92)
    metal_dark = make_toon_cloth_mat("ZoneA_MetalDarkMat", "#242A32", rim_strength=0.14, roughness=0.40, specular=0.48)
    tray_mat = make_toon_cloth_mat("ZoneA_TrayMat", "#5B6D75", rim_strength=0.08, roughness=0.46)
    pink_gloss = make_glossy_paint_mat("CoolDownPinkGloss", "#F2B6C6", roughness=0.16, coat=0.65)
    blanket_mat = make_toon_cloth_mat("ZoneA_BlanketMat", "#4D5C68", rim_strength=0.06, roughness=0.88)
    wood_stool = make_toon_cloth_mat("ZoneA_StoolWood", "#7A5230", rim_strength=0.05, roughness=0.70)

    # Open front at Y < -1.1 so continuous camera glides never collide with walls
    make_uv_plane("ZoneA_BackWall", 7.0, 4.0, (-0.3, 3.0, 2.0), (math.radians(90), 0, 0), wall_mat, col_world)
    make_uv_plane("ZoneA_LeftWall", 4.4, 4.0, (-3.6, 1.0, 2.0), (math.radians(90), 0, math.radians(90)), wall_mat, col_world)
    make_uv_plane("ZoneA_Floor", 7.2, 6.4, (-0.2, 0.2, 0.0), (0, 0, 0), floor_mat, col_world)
    make_uv_plane("ZoneA_Ceiling", 7.2, 6.4, (-0.2, 0.2, 3.9), (math.radians(180), 0, 0), ceil_mat, col_world)

    # Right wall with TRUE physical barred window cutout + crisp GoboSpot shadows (no milky cone!)
    build_wall_with_window_cutout(
        prefix="ZoneARight", axis="X", wall_coord=2.9,
        span_min=-1.1, span_max=3.0, z_min=0.0, z_max=3.9,
        win_u_min=0.0, win_u_max=1.35, win_z_min=2.15, win_z_max=3.12,
        wall_mat=wall_mat, bar_mat=metal_dark, col_world=col_world, col_lights=col_lights,
        v_bars=3, h_bars=2,
        spot_target=(-0.3, 2.95, 1.95), spot_energy=3400.0, spot_color=(0.94, 0.98, 1.0),
        spot_deg=42.0, window_glow_color=(0.88, 0.95, 1.0), add_godray=False, godray_motes=True,
    )

    add_area_light(col_lights, "ZoneA_CoolFill", (-2.2, -1.8, 2.6), (0.1, 1.6, 1.4), 160.0, 3.2, (0.60, 0.84, 1.0))
    make_uv_box("ZoneA_FluorescentFixture", 1.5, 0.34, 0.12, (-0.1, 0.9, 3.78), metal_dark, col_world, outline_mat)
    add_area_light(col_lights, "ZoneA_FluorescentLight", (-0.1, 0.9, 3.58), (0.0, 1.5, 0.6), 110.0, 1.2, (0.80, 0.92, 1.0))

    # Drop cloth, paint tray + glossy Cool Down Pink pool
    make_uv_plane("ZoneA_DropCloth", 3.1, 1.6, (0.0, 1.65, 0.008), (0, 0, math.radians(-8)), cloth_mat, col_world, outline_mat)
    make_uv_box("ZoneA_PaintTray", 0.44, 0.56, 0.08, (-0.78, 1.10, 0.045), tray_mat, col_world, outline_mat)
    make_uv_plane("ZoneA_TrayPinkPool", 0.36, 0.32, (-0.78, 1.12, 0.088), (0, 0, 0), pink_gloss, col_world)

    # Stool + labeled 'COOL DOWN PINK' can
    make_uv_box("ZoneA_Stool", 0.46, 0.46, 0.48, (1.15, 2.35, 0.24), wood_stool, col_world, outline_mat)
    can_mat = make_textured_pbr_mat("ZoneA_PinkCanMat", tex["can_pink"], roughness=0.30, bump_strength=0.04)
    make_labeled_can("ZoneA_PinkPaintCan", 0.15, 0.32, (1.15, 2.35, 0.64), can_mat, metal_dark, col_world, outline_mat)

    # Metal cell cot along left wall (tagged solid furniture, clear of actors)
    cot = make_uv_box("ZoneA_CotFrame", 0.95, 1.75, 0.44, (-2.85, 2.05, 0.22), metal_dark, col_world, outline_mat)
    cot["qa_solid_furniture"] = True
    make_uv_box("ZoneA_CotMattress", 0.86, 1.66, 0.14, (-2.85, 2.05, 0.51), blanket_mat, col_world, outline_mat)

    # Animated Cool Down Pink painted wall band rolling top-to-bottom on BackWall (frames 1..b01_end)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.15, 2.97, 2.85))
    stripe = bpy.context.active_object
    stripe.name = "ZoneA_PinkStripe"
    for v in stripe.data.vertices:
        v.co.z -= 0.5
    stripe.scale = (0.72, 0.02, 0.22)
    stripe.data.materials.append(pink_gloss)
    link_obj(stripe, col_world)
    stripe.keyframe_insert(data_path="scale", frame=1)
    stripe.scale = (0.72, 0.02, 2.35)
    stripe.keyframe_insert(data_path="scale", frame=min(150, b01_end))

    # Taped 2006 Pfaeffikon / 1979 Seattle P-618 spec note on BackWall
    note_mat = make_textured_pbr_mat("ZoneA_SpecNoteMat", tex["note_spec"], roughness=0.80, bump_strength=0.04, use_alpha=True)
    make_uv_plane("ZoneA_SpecNote", 0.84, 1.12, (0.92, 2.96, 1.88), (math.radians(90), 0, 0), note_mat, col_world)

    # Wall clock with red 15-minute calming wedge
    clock_mat = make_textured_pbr_mat("ZoneA_ClockMat", tex["clock_face"], roughness=0.45, bump_strength=0.02)
    make_uv_plane("ZoneA_WallClock", 0.54, 0.54, (-1.45, 2.96, 2.55), (math.radians(90), 0, 0), clock_mat, col_world, outline_mat, thickness=0.010)

    # Backstage light baffle between Zone A and Zone B (stops at Y=-0.1 so Y=-2.45 sweep is 100% clear)
    baffle_mat = make_toon_cloth_mat("ZoneBaffleDarkMat", "#141B22", rim_strength=0.0)
    make_uv_box("Baffle_A_to_B", 0.35, 4.2, 4.6, (6.8, 2.0, 2.2), baffle_mat, col_world)


def build_zone_b_corridor_and_pink_cell(col_world, col_lights, tex: dict, outline_mat, b04_start: int):
    """Zone B (X=14): Warm sunlit Zurich corridor, sliding-bar pink holding cell & Swiss map board."""
    cx = 14.0
    corr_mat = make_textured_pbr_mat("ZoneB_CorridorMat", tex["corridor_brick"], roughness=0.70, bump_strength=0.14, uv_scale=(2.8, 1.8))
    pink_wall_mat = make_textured_pbr_mat("ZoneB_PinkBrickMat", tex["pink_cell_brick"], roughness=0.66, bump_strength=0.16, uv_scale=(2.0, 1.5))
    floor_mat = make_toon_cloth_mat("ZoneB_FloorMat", "#3A4E58", rim_strength=0.0, roughness=0.72)
    ceil_mat = make_toon_cloth_mat("ZoneB_CeilMat", "#D8D2C6", rim_strength=0.0, roughness=0.86)
    steel_mat = make_toon_cloth_mat("ZoneB_SteelMat", "#2C353D", rim_strength=0.18, roughness=0.36, specular=0.55)
    pink_cot_mat = make_toon_cloth_mat("ZoneB_PinkCotMat", "#E89EB4", rim_strength=0.08, roughness=0.62)
    sign_mat = make_textured_pbr_mat("ZoneB_SignMat", tex["sign_unit4"], roughness=0.55, bump_strength=0.02, emission_strength=0.15)
    map_mat = make_textured_pbr_mat("ZoneB_SwissMapMat", tex["swiss_map"], roughness=0.68, bump_strength=0.05)
    can_mat = make_textured_pbr_mat("ZoneB_PinkCanMat", tex["can_pink"], roughness=0.30, bump_strength=0.04)

    # Back wall with TRUE physical paned window cutout on left/corridor side (X=10.8..12.3)
    build_wall_with_window_cutout(
        prefix="ZoneBBack", axis="Y", wall_coord=3.4,
        span_min=cx - 4.0, span_max=cx + 4.4, z_min=0.0, z_max=4.1,
        win_u_min=cx - 3.05, win_u_max=cx - 1.65, win_z_min=1.65, win_z_max=3.18,
        wall_mat=corr_mat, bar_mat=steel_mat, col_world=col_world, col_lights=col_lights,
        outline_mat=outline_mat, v_bars=3, h_bars=3,
        spot_target=(cx - 0.5, 1.35, 0.95), spot_energy=5400.0, spot_color=(1.0, 0.94, 0.80),
        spot_deg=48.0, window_glow_color=(1.0, 0.98, 0.92), add_godray=False,
    )
    make_uv_plane("ZoneB_LeftWall", 4.4, 4.1, (cx - 4.0, 1.2, 2.05), (math.radians(90), 0, math.radians(90)), corr_mat, col_world)
    make_uv_plane("ZoneB_RightWall", 4.4, 4.1, (cx + 4.4, 1.2, 2.05), (math.radians(90), 0, math.radians(-90)), pink_wall_mat, col_world)
    make_uv_plane("ZoneB_Floor", 8.8, 6.8, (cx + 0.2, 0.4, 0.0), (0, 0, 0), floor_mat, col_world)
    make_uv_plane("ZoneB_Ceiling", 8.8, 6.8, (cx + 0.2, 0.4, 4.1), (math.radians(180), 0, 0), ceil_mat, col_world)

    add_area_light(col_lights, "ZoneB_WarmFill", (cx - 1.0, -1.9, 2.8), (cx + 0.2, 1.5, 1.35), 340.0, 3.6, (0.98, 0.95, 0.90))
    add_area_light(col_lights, "ZoneB_PinkCellLight", (cx + 1.4, 2.35, 3.65), (cx + 1.4, 2.35, 0.5), 185.0, 1.4, (1.0, 0.88, 0.93))

    # Recessed Pink Holding Cell interior backdrop (X=14.1..18.3, Y=1.40..3.34)
    make_uv_plane("ZoneB_PinkBackBackdrop", 4.2, 3.9, (cx + 2.2, 3.34, 1.95), (math.radians(90), 0, 0), pink_wall_mat, col_world)
    make_uv_plane("ZoneB_PinkCellDivider", 1.95, 3.9, (cx + 0.12, 2.38, 1.95), (math.radians(90), 0, math.radians(90)), pink_wall_mat, col_world)
    pink_cot = make_uv_box("ZoneB_PinkCot", 1.45, 0.78, 0.44, (cx + 2.45, 2.82, 0.22), pink_cot_mat, col_world, outline_mat)
    pink_cot["qa_solid_furniture"] = True

    # Animated sliding steel cell gate at Y=1.42 (slides shut across X=14.2..16.2 on B04!)
    gate_piv = bpy.data.objects.new("ZoneB_CellGatePivot", None)
    gate_piv.location = (cx + 1.85, 1.42, 0.0)
    link_obj(gate_piv, col_world)
    make_uv_box("ZoneB_GateTopRail", 2.10, 0.07, 0.08, (0.0, 0.0, 2.45), steel_mat, col_world, outline_mat).parent = gate_piv
    make_uv_box("ZoneB_GateBotRail", 2.10, 0.07, 0.08, (0.0, 0.0, 0.14), steel_mat, col_world, outline_mat).parent = gate_piv
    for bi in range(8):
        bx = -0.95 + bi * (1.90 / 7.0)
        bar = make_uv_box(f"ZoneB_GateBar_{bi}", 0.036, 0.036, 2.32, (bx, 0.0, 1.30), steel_mat, col_world, outline_mat, thickness=0.006)
        bar.parent = gate_piv
    # Open before B04, slams shut early in B04
    gate_piv.location = (cx + 2.55, 1.42, 0.0)
    gate_piv.keyframe_insert(data_path="location", frame=max(1, b04_start - 10))
    gate_piv.location = (cx + 1.15, 1.42, 0.0)
    gate_piv.keyframe_insert(data_path="location", frame=b04_start + 35)

    # Corridor placard & Swiss prison map corkboard on left-back corridor wall (clear of window cutout!)
    make_uv_plane("ZoneB_SignUnit4", 1.32, 0.38, (cx - 0.85, 3.35, 3.12), (math.radians(90), 0, 0), sign_mat, col_world, outline_mat)
    make_uv_plane("ZoneB_SwissMapBoard", 1.56, 1.10, (cx - 0.85, 3.34, 2.02), (math.radians(90), 0, 0), map_mat, col_world, outline_mat)

    # Stacked extra Cool Down Pink paint cans by corridor skirting
    make_labeled_can("ZoneB_CanStack1", 0.13, 0.28, (cx - 2.95, 2.95, 0.14), can_mat, steel_mat, col_world, outline_mat)
    make_labeled_can("ZoneB_CanStack2", 0.13, 0.28, (cx - 2.65, 2.95, 0.14), can_mat, steel_mat, col_world, outline_mat)
    make_labeled_can("ZoneB_CanStack3", 0.13, 0.28, (cx - 2.80, 2.95, 0.42), can_mat, steel_mat, col_world, outline_mat)

    # Backstage light baffle between Zone B and Zone C (stops at Y=-0.1 so Y=-2.45 track is 100% clear)
    baffle_mat = make_toon_cloth_mat("ZoneBaffleDarkMat2", "#141B22", rim_strength=0.0)
    make_uv_box("Baffle_B_to_C", 0.35, 4.2, 4.6, (21.2, 2.0, 2.2), baffle_mat, col_world)


def build_zone_c_basel_lab(col_world, col_lights, tex: dict, outline_mat, b07_start: int, b08_start: int, total_frames: int):
    """Zone C (X=28): Bright macro Basel psychology lab desk with gray vs pink diorama boxes & LCD."""
    cx = 28.0
    wall_mat = make_toon_cloth_mat("ZoneC_LabWallMat", "#DFE6EC", rim_strength=0.02, roughness=0.78)
    floor_mat = make_toon_cloth_mat("ZoneC_FloorMat", "#6A7A86", rim_strength=0.0, roughness=0.72)
    wood_mat = make_textured_pbr_mat("ZoneC_DeskWoodMat", tex["lab_wood"], roughness=0.44, bump_strength=0.14)
    mat_grid = make_textured_pbr_mat("ZoneC_CuttingMat", tex["cutting_mat"], roughness=0.56, bump_strength=0.04)
    steel_mat = make_toon_cloth_mat("ZoneC_SteelMat", "#44525E", rim_strength=0.16, roughness=0.35, specular=0.52)
    lcd_mat = make_textured_pbr_mat("ZoneC_LcdBaselMat", tex["lcd_basel"], roughness=0.22, bump_strength=0.0, emission_strength=1.45)
    paper_mat = make_textured_pbr_mat("ZoneC_PaperBaselMat", tex["paper_basel"], roughness=0.78, bump_strength=0.03, use_alpha=True)
    gray_box_mat = make_toon_cloth_mat("ZoneC_GrayBoxMat", "#8E9AA4", rim_strength=0.14, roughness=0.60)
    pink_box_mat = make_toon_cloth_mat("ZoneC_PinkBoxMat", "#F2A8BE", rim_strength=0.16, roughness=0.52)
    orange_mini = make_toon_cloth_mat("ZoneC_MiniInmateMat", "#C85A28", rim_strength=0.20, roughness=0.65)
    white_mini = make_toon_cloth_mat("ZoneC_MiniHeadMat", "#F8F8F8", rim_strength=0.12, roughness=0.55)
    brass_mat = make_toon_cloth_mat("ZoneC_BrassMat", "#D4A642", rim_strength=0.22, roughness=0.32, metallic=0.60)

    # Back wall with bright frosted daylight lab window cutout
    build_wall_with_window_cutout(
        prefix="ZoneCBack", axis="Y", wall_coord=3.4,
        span_min=cx - 4.0, span_max=cx + 4.4, z_min=0.0, z_max=4.1,
        win_u_min=cx - 1.2, win_u_max=cx + 1.2, win_z_min=1.75, win_z_max=3.25,
        wall_mat=wall_mat, bar_mat=steel_mat, col_world=col_world, col_lights=col_lights,
        outline_mat=outline_mat, v_bars=2, h_bars=2,
        spot_target=(cx, 0.85, 0.96), spot_energy=4800.0, spot_color=(0.96, 0.99, 1.0),
        spot_deg=54.0, window_glow_color=(0.98, 1.0, 1.0), add_godray=False,
    )
    make_uv_plane("ZoneC_LeftWall", 4.4, 4.1, (cx - 4.0, 1.2, 2.05), (math.radians(90), 0, math.radians(90)), wall_mat, col_world)
    make_uv_plane("ZoneC_RightWall", 4.4, 4.1, (cx + 4.4, 1.2, 2.05), (math.radians(90), 0, math.radians(-90)), wall_mat, col_world)
    make_uv_plane("ZoneC_Floor", 8.8, 6.8, (cx + 0.2, 0.4, 0.0), (0, 0, 0), floor_mat, col_world)
    make_uv_plane("ZoneC_Ceiling", 8.8, 6.8, (cx + 0.2, 0.4, 4.1), (math.radians(180), 0, 0), wall_mat, col_world)

    add_area_light(col_lights, "ZoneC_MacroTopFill", (cx, 0.2, 3.0), (cx, 0.9, 0.95), 480.0, 3.2, (0.98, 0.99, 1.0))
    add_area_light(col_lights, "ZoneC_FrontFill", (cx - 1.0, -1.8, 2.4), (cx, 1.3, 1.35), 260.0, 3.0, (0.95, 0.97, 1.0))

    # Macro psychology workbench (top Z=0.95, tagged qa_solid_furniture=True)
    bx, by = cx, 0.88
    desk = make_uv_box("ZoneC_LabDeskTop", 2.65, 1.12, 0.08, (bx, by, 0.91), wood_mat, col_world, outline_mat)
    desk["qa_solid_furniture"] = True
    for lx in (-1.20, 1.20):
        for ly in (-0.46, 0.46):
            make_uv_box(f"ZoneC_DeskLeg_{lx:.1f}_{ly:.1f}", 0.09, 0.09, 0.90, (bx + lx, by + ly, 0.45), steel_mat, col_world)

    # Cutting mat + Basel 2014 paper note + upright LCD monitor
    make_uv_plane("ZoneC_CuttingMatPlane", 1.36, 0.78, (bx, by - 0.04, 0.954), (0, 0, 0), mat_grid, col_world)
    make_uv_plane("ZoneC_BaselPaper", 0.36, 0.48, (bx - 0.92, by - 0.06, 0.957), (0, 0, math.radians(7)), paper_mat, col_world)

    make_uv_box("ZoneC_MonitorHousing", 0.78, 0.08, 0.50, (bx + 0.44, by + 0.34, 1.24), steel_mat, col_world, outline_mat)
    make_uv_box("ZoneC_MonitorStand", 0.14, 0.16, 0.14, (bx + 0.44, by + 0.34, 0.99), steel_mat, col_world)
    make_uv_plane("ZoneC_MonitorScreen", 0.72, 0.44, (bx + 0.44, by + 0.294, 1.24), (math.radians(90), 0, 0), lcd_mat, col_world)

    # Brass desk lamp on left edge
    make_uv_box("ZoneC_LampBase", 0.22, 0.22, 0.04, (bx - 1.05, by + 0.32, 0.97), brass_mat, col_world, outline_mat)
    make_uv_box("ZoneC_LampStem", 0.04, 0.04, 0.52, (bx - 1.05, by + 0.32, 1.23), brass_mat, col_world)

    # Miniature diorama Box 1 (Gray Timeout Box) sliding into center-left on B07
    gray_piv = bpy.data.objects.new("ZoneC_GrayBoxPivot", None)
    gray_piv.location = (bx - 0.72, by - 0.05, 0.955)
    link_obj(gray_piv, col_world)
    make_uv_box("ZoneC_GrayBoxFloor", 0.34, 0.30, 0.02, (0, 0, 0.01), gray_box_mat, col_world, outline_mat, thickness=0.006).parent = gray_piv
    make_uv_box("ZoneC_GrayBoxBack", 0.34, 0.02, 0.26, (0, 0.14, 0.14), gray_box_mat, col_world, outline_mat, thickness=0.006).parent = gray_piv
    make_uv_box("ZoneC_GrayBoxSideL", 0.02, 0.30, 0.26, (-0.16, 0, 0.14), gray_box_mat, col_world, outline_mat, thickness=0.006).parent = gray_piv
    make_uv_box("ZoneC_GrayBoxSideR", 0.02, 0.30, 0.26, (0.16, 0, 0.14), gray_box_mat, col_world, outline_mat, thickness=0.006).parent = gray_piv
    gray_piv.location = (bx - 0.68, by - 0.06, 0.955)
    gray_piv.keyframe_insert(data_path="location", frame=b07_start)
    gray_piv.location = (bx - 0.28, by - 0.06, 0.955)
    gray_piv.keyframe_insert(data_path="location", frame=b07_start + 95)

    # Miniature diorama Box 2 (Pink Cell Box) + vibrating miniature inmate figurine (B08)
    pink_piv = bpy.data.objects.new("ZoneC_PinkBoxPivot", None)
    pink_piv.location = (bx + 0.62, by - 0.06, 0.955)
    link_obj(pink_piv, col_world)
    make_uv_box("ZoneC_PinkBoxFloor", 0.34, 0.30, 0.02, (0, 0, 0.01), pink_box_mat, col_world, outline_mat, thickness=0.006).parent = pink_piv
    make_uv_box("ZoneC_PinkBoxBack", 0.34, 0.02, 0.26, (0, 0.14, 0.14), pink_box_mat, col_world, outline_mat, thickness=0.006).parent = pink_piv
    make_uv_box("ZoneC_PinkBoxSideL", 0.02, 0.30, 0.26, (-0.16, 0, 0.14), pink_box_mat, col_world, outline_mat, thickness=0.006).parent = pink_piv
    make_uv_box("ZoneC_PinkBoxSideR", 0.02, 0.30, 0.26, (0.16, 0, 0.14), pink_box_mat, col_world, outline_mat, thickness=0.006).parent = pink_piv

    # Mini figurine inside pink box (shakes irritably during B08!)
    mini_piv = bpy.data.objects.new("ZoneC_MiniInmate", None)
    mini_piv.location = (0.0, 0.0, 0.02)
    mini_piv.parent = pink_piv
    link_obj(mini_piv, col_world)
    make_uv_box("ZoneC_MiniBody", 0.08, 0.06, 0.11, (0, 0, 0.06), orange_mini, col_world, outline_mat, thickness=0.004).parent = mini_piv
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.055, location=(0, 0, 0.16))
    mhead = bpy.context.active_object
    mhead.name = "ZoneC_MiniHead"
    mhead.data.materials.append(white_mini)
    add_solidify_outline(mhead, outline_mat, thickness=0.005)
    mhead.parent = mini_piv
    link_obj(mhead, col_world)

    pink_piv.location = (bx + 0.56, by - 0.06, 0.955)
    pink_piv.keyframe_insert(data_path="location", frame=b07_start)
    pink_piv.location = (bx + 0.16, by - 0.06, 0.955)
    pink_piv.keyframe_insert(data_path="location", frame=b07_start + 95)

    # Irritated vibration of mini figurine across B08
    for f in range(b08_start, total_frames + 1, 6):
        sgn = 1.0 if ((f // 6) % 2 == 0) else -1.0
        mini_piv.location = (0.018 * sgn, 0.0, 0.02 + (0.012 if sgn > 0 else 0.0))
        mini_piv.rotation_euler = (0.0, math.radians(8.0 * sgn), math.radians(10.0 * sgn))
        mini_piv.keyframe_insert(data_path="location", frame=f)
        mini_piv.keyframe_insert(data_path="rotation_euler", frame=f)


# ---------------------------------------------------------------------------
# Cast Animation & Held Hero Props (Zero Static Actors, Synced to VO Beats)
# ---------------------------------------------------------------------------

def animate_all_cast(warden: dict, inmate: dict, researcher: dict, col_props, tex: dict, outline_mat, beats: dict, total_frames: int, vo_path: str = "", fps: int = 30):
    b1, b2, b3 = beats["B01_HOOK"], beats["B02_CONTEXT"], beats["B03_MOCKERY"]
    b4, b5, b6 = beats["B04_HERO_REPLY"], beats["B05_ESCALATION"], beats["B06_DISASTER"]
    b7, b8 = beats["B07_SCIENCE"], beats["B08_LOOP"]

    forbidden = [b["heroNounFrame"] for b in beats.values()]

    metal_mat = make_toon_cloth_mat("PropMetalMat", "#687680", rim_strength=0.18, roughness=0.34)
    pink_roller_mat = make_toon_cloth_mat("PropPinkRollerMat", "#F2A0B8", rim_strength=0.12, roughness=0.55)
    wood_mat = make_toon_cloth_mat("PropWoodMat", "#7C4D28", rim_strength=0.08, roughness=0.65)
    red_rubber = make_toon_cloth_mat("PropRedRubberMat", "#CC202E", rim_strength=0.12, roughness=0.50)
    clock_mat = make_textured_pbr_mat("PropStopwatchFaceMat", tex["clock_face"], roughness=0.35, bump_strength=0.02)
    clip_clean_mat = make_textured_pbr_mat("PropClipCleanMat", tex["clip_clean"], roughness=0.72, bump_strength=0.02)
    clip_stamp_mat = make_textured_pbr_mat("PropClipStampMat", tex["clip_stamped"], roughness=0.72, bump_strength=0.02)

    # --- Warden Held Prop 1: Paint Roller (visible in Zone A: B01..B03) ---
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.018, depth=1.25, location=(0, 0, 0.55))
    pole = bpy.context.active_object
    pole.name = "Warden_RollerPole"
    pole.data.materials.append(metal_mat)
    add_solidify_outline(pole, outline_mat, thickness=0.006)
    pole.parent = warden["handR"]
    link_obj(pole, col_props)

    # Local offset relative to pole center (depth=1.25 -> tip at local z=+0.63) so roller head stays firmly attached!
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.048, depth=0.25, location=(0.0, 0.0, 0.63), rotation=(0, math.radians(90), 0))
    rhead = bpy.context.active_object
    rhead.name = "Warden_RollerHead"
    rhead.data.materials.append(pink_roller_mat)
    add_solidify_outline(rhead, outline_mat, thickness=0.008)
    rhead.parent = pole
    link_obj(rhead, col_props)
    _key_visibility(pole, [(1, True), (b4["startFrame"], False)])
    _key_visibility(rhead, [(1, True), (b4["startFrame"], False)])

    # --- Warden Held Prop 2: Oversized Silver Stopwatch (dual-faced so 15m dial always faces camera!) ---
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.14, depth=0.045, location=(0.0, -0.06, -0.02), rotation=(math.radians(90), 0, 0))
    sw_body = bpy.context.active_object
    sw_body.name = "Warden_Stopwatch"
    sw_body.data.materials.append(metal_mat)
    add_solidify_outline(sw_body, outline_mat, thickness=0.008)
    sw_body.parent = warden["handR"]
    link_obj(sw_body, col_props)
    sw_face_f = make_uv_plane("Warden_StopwatchFaceF", 0.24, 0.24, (0.0, -0.088, -0.02), (math.radians(90), 0, 0), clock_mat, col_props)
    sw_face_f.parent = warden["handR"]
    sw_face_b = make_uv_plane("Warden_StopwatchFaceB", 0.24, 0.24, (0.0, -0.032, -0.02), (math.radians(-90), 0, 0), clock_mat, col_props)
    sw_face_b.parent = warden["handR"]
    _key_visibility(sw_body, [(1, False), (b4["startFrame"], True), (b6["startFrame"], False)])
    _key_visibility(sw_face_f, [(1, False), (b4["startFrame"], True), (b6["startFrame"], False)])
    _key_visibility(sw_face_b, [(1, False), (b4["startFrame"], True), (b6["startFrame"], False)])

    # --- Warden Held Prop 3: Clipboard (dual-faced so '0% EFFECT' always faces camera at chest height!) ---
    clip_board = make_uv_box("Warden_Clipboard", 0.36, 0.024, 0.46, (0.0, -0.10, -0.02), wood_mat, col_props, outline_mat, thickness=0.006)
    clip_board.parent = warden["handL"]
    clip_a_f = make_uv_plane("Warden_ClipCleanF", 0.32, 0.42, (0.0, -0.115, -0.02), (math.radians(90), 0, 0), clip_clean_mat, col_props)
    clip_a_f.parent = warden["handL"]
    clip_a_b = make_uv_plane("Warden_ClipCleanB", 0.32, 0.42, (0.0, -0.085, -0.02), (math.radians(-90), 0, math.radians(180)), clip_clean_mat, col_props)
    clip_a_b.parent = warden["handL"]
    clip_b_f = make_uv_plane("Warden_ClipStampedF", 0.32, 0.42, (0.0, -0.115, -0.02), (math.radians(90), 0, 0), clip_stamp_mat, col_props)
    clip_b_f.parent = warden["handL"]
    clip_b_b = make_uv_plane("Warden_ClipStampedB", 0.32, 0.42, (0.0, -0.085, -0.02), (math.radians(-90), 0, math.radians(180)), clip_stamp_mat, col_props)
    clip_b_b.parent = warden["handL"]
    stamp_f = b6["heroNounFrame"]
    _key_visibility(clip_board, [(1, False), (b6["startFrame"], True), (b7["startFrame"], False)])
    _key_visibility(clip_a_f, [(1, False), (b6["startFrame"], True), (stamp_f, False)])
    _key_visibility(clip_a_b, [(1, False), (b6["startFrame"], True), (stamp_f, False)])
    _key_visibility(clip_b_f, [(1, False), (stamp_f, True), (b7["startFrame"], False)])
    _key_visibility(clip_b_b, [(1, False), (stamp_f, True), (b7["startFrame"], False)])

    # --- Researcher Held Prop: Heavy Red Rubber Stamp (visible in B06) ---
    stamp_base = make_uv_box("Researcher_StampBlock", 0.16, 0.09, 0.05, (0.0, -0.06, -0.02), red_rubber, col_props, outline_mat, thickness=0.005)
    stamp_base.parent = researcher["handR"]
    stamp_handle = make_uv_box("Researcher_StampHandle", 0.05, 0.05, 0.13, (0.0, -0.06, 0.06), wood_mat, col_props, outline_mat, thickness=0.005)
    stamp_handle.parent = researcher["handR"]
    _key_visibility(stamp_base, [(1, False), (b6["startFrame"], True), (b7["startFrame"], False)])
    _key_visibility(stamp_handle, [(1, False), (b6["startFrame"], True), (b7["startFrame"], False)])

    # -----------------------------------------------------------------------
    # 1. WARDEN animation (Zone A f.1..677 -> Zone B f.678..1324)
    # -----------------------------------------------------------------------
    warden["root"].location = (0.48, 1.72, 0.0)
    warden["root"].rotation_euler = (0, 0, math.radians(22))
    warden["root"].keyframe_insert(data_path="location", frame=1)
    warden["root"].keyframe_insert(data_path="rotation_euler", frame=1)
    warden["root"].keyframe_insert(data_path="location", frame=b1["endFrame"])
    # Real walk cycle stepping left of ZoneA_SpecNote (X=0.92) during B02 (zero floor sliding!)
    add_walk_cycle(warden, b2["startFrame"], b2["startFrame"] + 38, (0.48, 1.72), (-0.95, 1.85), yaw_deg=-24)
    warden["root"].keyframe_insert(data_path="location", frame=b2["endFrame"])
    # Walk cleanly right of Zone A during B03 inmate mockery
    add_walk_cycle(warden, b3["startFrame"], b3["startFrame"] + 34, (-0.95, 1.85), (1.35, 1.95), yaw_deg=42)
    warden["root"].keyframe_insert(data_path="location", frame=b3["endFrame"] - 4)

    # Relocate to Zone B corridor cleanly during offscreen transition
    warden["root"].location = (13.15, 1.20, 0.0)
    warden["root"].rotation_euler = (0, 0, math.radians(-10))
    warden["root"].keyframe_insert(data_path="location", frame=b4["startFrame"])
    warden["root"].keyframe_insert(data_path="rotation_euler", frame=b4["startFrame"])
    warden["root"].keyframe_insert(data_path="location", frame=b4["endFrame"])
    # Walk to LEFT side of ZoneB_SwissMapBoard (X=13.15) on B05 so map is 100% clear!
    add_walk_cycle(warden, b5["startFrame"] + 15, b5["startFrame"] + 60, (13.15, 1.20), (12.05, 1.95), yaw_deg=-26)
    warden["root"].keyframe_insert(data_path="location", frame=b5["endFrame"])
    # Walk back to center-left corridor presenting clipboard on B06
    add_walk_cycle(warden, b6["startFrame"], b6["startFrame"] + 28, (12.05, 1.95), (13.20, 1.32), yaw_deg=-10)
    warden["root"].keyframe_insert(data_path="location", frame=b6["endFrame"])

    warden_exprs = [
        (1, "focused"),
        (b1["heroNounFrame"], "smug_teeth"),
        (b2["startFrame"], "smug"),
        (b3["startFrame"], "deadpan"),
        (b4["startFrame"], "focused"),
        (b5["startFrame"] + 80, "happy"),
        (b6["startFrame"], "smug_teeth"),
        (b6["heroNounFrame"] - 18, "nervous_sweat"),
        (b6["heroNounFrame"], "shock_sweat"),
    ]
    warden_speech = [
        (35, 175, "smug"),
        (b2["startFrame"] + 42, b2["endFrame"] - 20, "explain"),
        (b4["startFrame"] + 20, b4["endFrame"] - 12, "explain"),
        (b5["heroNounFrame"] - 25, b5["endFrame"] - 10, "explain"),
        (b6["startFrame"] + 32, b6["heroNounFrame"] - 24, "smug"),
    ]
    add_auto_blinks(
        warden,
        warden_exprs,
        f_end=b6["endFrame"],
        seed=11,
        forbidden_frames=forbidden,
        speech_windows=warden_speech,
    )
    add_wav_lip_sync(warden, vo_path, warden_speech, warden_exprs, fps=fps, step_frames=3)
    add_pose_sequence(warden, [
        (1, "present_right"),
        (b2["heroNounFrame"], "present_right"),
        (b3["startFrame"] + 45, "hands_on_hips"),
        (b4["startFrame"] + 15, "talk_explain_b"),
        (b4["heroNounFrame"], "present_left"),
        (b5["startFrame"] + 90, "point_right"),
        (b6["startFrame"] + 35, "talk_explain_a"),
        (b6["heroNounFrame"], "recoil_back"),
        (b6["endFrame"], "shock_up"),
    ], transition_frames=7)
    # Continuous active painting & speaking gestures so Warden NEVER stands frozen
    add_action_loop(warden, 1, 165, action="paint_wall", cycle_frames=16)
    add_action_loop(warden, b4["startFrame"] + 22, b4["endFrame"] - 18, action="talk_gestures", cycle_frames=18)
    add_action_loop(warden, b6["startFrame"] + 36, b6["heroNounFrame"] - 22, action="talk_gestures", cycle_frames=16)

    # -----------------------------------------------------------------------
    # 2. INMATE animation (Zone A mockery B03 -> Zone B pink cell B04..B06)
    # -----------------------------------------------------------------------
    # Parked out of camera view during B01..B02, stomps/walks into Zone A in B03
    inmate["root"].location = (-2.6, 0.35, 0.0)
    inmate["root"].rotation_euler = (0, 0, math.radians(-18))
    inmate["root"].keyframe_insert(data_path="location", frame=1)
    inmate["root"].keyframe_insert(data_path="rotation_euler", frame=1)
    inmate["root"].keyframe_insert(data_path="location", frame=b3["startFrame"] - 6)
    add_walk_cycle(inmate, b3["startFrame"], b3["startFrame"] + 48, (-2.6, 0.35), (-0.85, 1.48), yaw_deg=-12, stride_frames=8, step_height=0.055)
    inmate["root"].keyframe_insert(data_path="location", frame=b3["endFrame"] - 4)

    # Inside Zone B pink holding cell behind bars (X=15.1, Y=1.92)
    inmate["root"].location = (15.10, 1.92, 0.0)
    inmate["root"].rotation_euler = (0, 0, math.radians(6))
    inmate["root"].keyframe_insert(data_path="location", frame=b4["startFrame"])
    inmate["root"].keyframe_insert(data_path="rotation_euler", frame=b4["startFrame"])
    inmate["root"].keyframe_insert(data_path="location", frame=b5["startFrame"] + 95)
    add_walk_cycle(inmate, b5["startFrame"] + 96, b5["startFrame"] + 130, (15.10, 1.92), (15.20, 2.08), yaw_deg=-4)
    inmate["root"].keyframe_insert(data_path="location", frame=b6["endFrame"])

    inmate_exprs = [
        (1, "angry"),
        (b3["startFrame"] + 50, "smug_teeth"),
        (b4["startFrame"], "shout"),
        (b5["startFrame"], "grit"),
        (b5["startFrame"] + 100, "nervous_sweat"),
        (b5["startFrame"] + 135, "deadpan"),
    ]
    inmate_speech = [
        # Direct quote: "What is this, a little girl's bedroom?"
        (b3["startFrame"] + 58, b3["endFrame"] - 14, "smug"),
        # Rattling bars shouting
        (b5["startFrame"] + 4, b5["startFrame"] + 88, "shout"),
    ]
    add_auto_blinks(
        inmate,
        inmate_exprs,
        f_end=b6["endFrame"],
        seed=23,
        forbidden_frames=forbidden,
        speech_windows=inmate_speech,
    )
    add_wav_lip_sync(inmate, vo_path, inmate_speech, inmate_exprs, fps=fps, step_frames=3)
    add_pose_sequence(inmate, [
        (b3["startFrame"] + 50, "talk_explain_b"),
        (b3["heroNounFrame"], "shrug"),
        (b4["startFrame"] + 30, "lean_inspect"),
        (b5["startFrame"] + 132, "crouch_inspect"),
        (b6["endFrame"], "crossed_arms"),
    ], transition_frames=7)
    add_action_loop(inmate, b3["startFrame"] + 58, b3["heroNounFrame"] - 10, action="talk_gestures", cycle_frames=16)
    add_action_loop(inmate, b5["startFrame"] + 4, b5["startFrame"] + 90, action="rattle_bars", cycle_frames=10)

    # -----------------------------------------------------------------------
    # 3. RESEARCHER animation (Zone B stamp hit B06 -> Zone C Basel lab B07..B08)
    # -----------------------------------------------------------------------
    researcher["root"].location = (16.2, 0.55, 0.0)
    researcher["root"].rotation_euler = (0, 0, math.radians(24))
    researcher["root"].keyframe_insert(data_path="location", frame=1)
    researcher["root"].keyframe_insert(data_path="location", frame=b6["startFrame"] + 60)
    # Real walk cycle stepping in beside warden for B06 stamp slam!
    add_walk_cycle(researcher, b6["startFrame"] + 65, b6["heroNounFrame"] - 22, (16.2, 0.55), (13.98, 1.32), yaw_deg=22, stride_frames=8)
    researcher["root"].keyframe_insert(data_path="location", frame=b6["endFrame"] - 2)

    # Relocate cleanly to Zone C macro lab desk (Y=1.82 behind desk Y=0.88 -> zero furniture collision!)
    researcher["root"].location = (27.85, 1.82, 0.0)
    researcher["root"].rotation_euler = (0, 0, math.radians(-6))
    researcher["root"].keyframe_insert(data_path="location", frame=b7["startFrame"] + 10)
    researcher["root"].keyframe_insert(data_path="rotation_euler", frame=b7["startFrame"] + 10)
    researcher["root"].keyframe_insert(data_path="location", frame=total_frames)

    researcher_exprs = [
        (1, "deadpan"),
        (b6["heroNounFrame"] - 20, "focused"),
        (b7["startFrame"], "skeptic"),
        (b7["heroNounFrame"], "smug"),
        (b8["startFrame"], "nervous_sweat"),
        (b8["heroNounFrame"], "smug_teeth"),
    ]
    researcher_speech = [
        (b6["heroNounFrame"] - 28, b6["endFrame"] - 10, "explain"),
        (b7["startFrame"] + 30, b7["endFrame"] - 10, "explain"),
        (b8["startFrame"] + 12, total_frames - 12, "smug"),
    ]
    add_auto_blinks(
        researcher,
        researcher_exprs,
        f_end=total_frames,
        seed=37,
        forbidden_frames=forbidden,
        speech_windows=researcher_speech,
    )
    add_wav_lip_sync(researcher, vo_path, researcher_speech, researcher_exprs, fps=fps, step_frames=3)
    add_pose_sequence(researcher, [
        (b6["startFrame"], "present_left"),
        (b6["heroNounFrame"] - 14, "shock_up"),
        (b6["heroNounFrame"], "lean_inspect"),
        (b7["startFrame"] + 25, "present_left"),
        (b7["heroNounFrame"], "point_right"),
        (b8["startFrame"] + 20, "talk_explain_b"),
        (b8["heroNounFrame"], "shrug"),
        (total_frames, "crossed_arms"),
    ], transition_frames=7)
    add_action_loop(researcher, b7["startFrame"] + 35, b7["heroNounFrame"] - 14, action="talk_gestures", cycle_frames=16)
    add_action_loop(researcher, b7["heroNounFrame"] + 18, b8["heroNounFrame"] - 16, action="talk_gestures", cycle_frames=18)


def main():
    p = argparse.ArgumentParser()
    p.add_argument(
        "--save-blend",
        default=os.path.join(ROOT_DIR, "out", "colab_upload", EP_SLUG, f"{SAFE_SLUG}_colab.blend"),
    )
    p.add_argument("--qa-json", default=os.path.join(THIS_DIR, "qa_telemetry.json"))
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args = p.parse_args(argv)

    # Load reconciled VO timeline + locked Leader Director Master Direction
    plan_dir = os.path.join(THIS_DIR, "00_planning")
    synced_path = os.path.join(plan_dir, "vo_synced_timeline.json")
    timeline_path = synced_path if os.path.exists(synced_path) else os.path.join(plan_dir, "04_beat_sheet_timeline.json")
    with open(timeline_path, "r", encoding="utf-8") as fh:
        timeline = json.load(fh)
    with open(os.path.join(plan_dir, "00_master_direction.json"), "r", encoding="utf-8") as fh:
        master = json.load(fh)

    fps = int(timeline["fps"])
    total_frames = int(timeline["estimatedTotalFrames"])
    beats = {b["beatId"]: b for b in timeline["beats"]}
    cast_specs = {c["id"]: c["spec"] for c in master["castBible"]}

    tex = generate_episode_textures(os.path.join(THIS_DIR, "textures"))

    clear_scene()
    setup_blender51_cycles_and_compositor(res_x=1080, res_y=1920, fps=fps, samples=24)
    bpy.context.scene.frame_start = 1
    bpy.context.scene.frame_end = total_frames

    col_world = make_collection("RicksWorld")
    col_cast = make_collection("RicksCast")
    col_cam = make_collection("CameraAndLights")
    outline_mat = make_ink_outline_mat()

    set_world_sky("#1A3544", strength=0.66)

    b1 = beats["B01_HOOK"]
    b2 = beats["B02_CONTEXT"]
    b3 = beats["B03_MOCKERY"]
    b4 = beats["B04_HERO_REPLY"]
    b5 = beats["B05_ESCALATION"]
    b6 = beats["B06_DISASTER"]
    b7 = beats["B07_SCIENCE"]
    b8 = beats["B08_LOOP"]

    build_zone_a_pfaeffikon_cell(col_world, col_cam, tex, outline_mat, b1["endFrame"])
    build_zone_b_corridor_and_pink_cell(col_world, col_cam, tex, outline_mat, b4["startFrame"])
    build_zone_c_basel_lab(col_world, col_cam, tex, outline_mat, b7["startFrame"], b8["startFrame"], total_frames)

    warden = build_ricks_character("warden", col_cast, outline_mat, spec=cast_specs["warden"], face_pack=tex["faces_warden"])
    inmate = build_ricks_character("inmate", col_cast, outline_mat, spec=cast_specs["inmate"], face_pack=tex["faces_inmate"])
    researcher = build_ricks_character("researcher", col_cast, outline_mat, spec=cast_specs["researcher"], face_pack=tex["faces_researcher"])

    vo_wav = os.path.join(THIS_DIR, "audio", "vo.wav")
    vo_mp3 = os.path.join(THIS_DIR, "audio", "vo.mp3")
    vo_path = vo_wav if os.path.exists(vo_wav) else vo_mp3

    animate_all_cast(warden, inmate, researcher, col_world, tex, outline_mat, beats, total_frames, vo_path=vo_path, fps=fps)

    # Single continuous MainCamera gliding seamlessly ZoneA (X=0) -> ZoneB (X=14) -> ZoneC (X=28)
    # Every inter-zone sweep travels cleanly in front open stage (Y=-2.45) for ZERO wall collisions
    cam, tgt = create_continuous_camera(col_cam, lens_mm=30.0)
    bpy.context.scene.camera = cam

    keyframe_camera_track(cam, tgt, [
        # B01_HOOK: Establishing medium shot showing warden rolling pink stripe + window god-ray (face visible <= f.24)
        (1,                        (0.18, -1.78, 1.48),  (0.25, 2.05, 1.50),  29.0, 4.2),
        (b1["heroNounFrame"],      (0.28, -1.32, 1.44),  (0.32, 2.25, 1.56),  32.0, 3.6),
        (b1["endFrame"],           (0.45, -1.05, 1.52),  (0.42, 2.35, 1.62),  34.0, 3.4),

        # B02_CONTEXT: Clean framing onto P-618 spec sheet (warden stepped left to X=-0.95 -> zero photobomb!)
        (b2["heroNounFrame"],      (0.92, 0.28, 1.84),   (0.92, 2.95, 1.88),  36.0, 2.8),
        (b2["endFrame"],           (0.92, 0.42, 1.84),   (0.92, 2.95, 1.88),  44.0, 2.6),

        # B03_MOCKERY: Smooth pan over to inmate stomping into Zone A cell mocking the pink walls
        (b3["startFrame"] + 36,    (-0.55, -1.55, 1.48), (-0.65, 1.55, 1.46), 30.0, 3.4),
        (b3["heroNounFrame"],      (-0.78, -1.08, 1.48), (-0.85, 1.50, 1.44), 34.0, 3.0),
        (b3["endFrame"] - 14,      (0.30, -2.45, 1.66),  (3.20, 1.60, 1.54),  29.0, 4.8),

        # B04_HERO_REPLY: Open-front continuous glide into Zone B observation corridor (warden + stopwatch + steel bars)
        (b4["startFrame"] + 24,    (12.20, -2.45, 1.58), (13.45, 1.40, 1.44), 30.0, 4.2),
        (b4["heroNounFrame"],      (13.35, -1.35, 1.46), (13.40, 1.35, 1.42), 42.0, 2.8),
        (b4["endFrame"],           (14.55, -1.25, 1.48), (15.10, 1.92, 1.46), 34.0, 3.2),

        # B05_ESCALATION: Center inmate cleanly behind pink bars -> sweep to unobstructed Swiss prison map board
        (b5["startFrame"] + 70,    (15.05, -1.05, 1.48), (15.10, 1.92, 1.46), 38.0, 2.8),
        (b5["heroNounFrame"],      (13.28, -0.88, 1.88), (13.15, 3.30, 2.02), 34.0, 3.0),
        (b5["endFrame"],           (13.55, -1.55, 1.62), (13.45, 1.85, 1.52), 30.0, 3.4),

        # B06_DISASTER: Frame BOTH warden (shock face + red-stamped clipboard) AND researcher (stamp) cleanly!
        (b6["startFrame"] + 45,    (13.68, -1.85, 1.48), (13.60, 1.32, 1.42), 29.0, 3.4),
        (b6["heroNounFrame"],      (13.65, -1.52, 1.46), (13.58, 1.32, 1.42), 26.0, 3.0),
        (b6["endFrame"] - 14,      (15.40, -2.45, 1.66), (19.50, 1.45, 1.50), 30.0, 4.8),

        # B07_SCIENCE: Open-front sweep into bright Zone C Basel lab (full researcher head + both boxes + full LCD!)
        (b7["startFrame"] + 28,    (26.40, -2.45, 1.78), (27.85, 1.20, 1.32), 32.0, 4.0),
        (b7["startFrame"] + 85,    (28.02, -1.42, 1.74), (28.05, 1.15, 1.32), 32.0, 3.2),
        (b7["heroNounFrame"],      (28.06, -1.05, 1.86), (28.06, 1.05, 1.24), 31.0, 2.6),
        (b7["endFrame"],           (28.12, -0.92, 1.80), (28.12, 1.08, 1.24), 32.0, 2.4),

        # B08_LOOP: Focus vibrating mini pink box, full LCD & researcher's wide open deadpan shrug -> loop pull-out
        (b8["heroNounFrame"],      (28.05, -1.25, 1.66), (28.05, 1.25, 1.34), 36.0, 2.8),
        (total_frames,             (27.85, -2.02, 1.54), (28.00, 1.75, 1.46), 29.0, 4.0),
    ])

    # Interactive RicksClips3000 focus zoom-in/out beats synced to EVERY key narration focus moment!
    # B01: Zoom IN on warden rolling pink stripe + smug face -> pull out to wall clock
    add_camera_punch_zoom(cam, 62, 82, 112, 138, 29.0, 44.0, 4.2, 2.8)
    # B02: Tight zoom IN on P-618 PINK / 2006 Pfaeffikon / 1979 Seattle note -> pull out
    add_camera_punch_zoom(cam, b2["heroNounFrame"] - 22, b2["heroNounFrame"], b2["heroNounFrame"] + 45, b2["endFrame"] - 10, 36.0, 50.0, 2.8, 2.4)
    # B03: Punch IN onto inmate's mocking lip-sync face ("What is this, a little girl's bedroom?")
    add_camera_punch_zoom(cam, b3["heroNounFrame"] - 45, b3["heroNounFrame"] - 18, b3["heroNounFrame"] + 8, b3["endFrame"] - 22, 32.0, 48.0, 3.2, 2.5)
    # B04: Punch IN onto warden's stopwatch click -> pull out to steel gate
    add_camera_punch_zoom(cam, b4["heroNounFrame"] - 20, b4["heroNounFrame"], b4["heroNounFrame"] + 26, b4["endFrame"] - 16, 34.0, 50.0, 3.4, 2.4)
    # B05: Punch IN onto 10 Swiss Prisons | 30 Pink Cells map board
    add_camera_punch_zoom(cam, b5["heroNounFrame"] - 18, b5["heroNounFrame"], b5["heroNounFrame"] + 22, b5["endFrame"] - 10, 34.0, 46.0, 3.0, 2.5)
    # B06: Dramatic snap zoom IN on "did nothing" red 0% EFFECT stamp hit!
    add_camera_punch_zoom(cam, b6["heroNounFrame"] - 14, b6["heroNounFrame"], b6["heroNounFrame"] + 16, b6["endFrame"] - 18, 28.0, 44.0, 3.2, 2.4)
    # B07: Focus zoom IN onto Basel 0% DROP LCD & gray vs pink miniature boxes
    add_camera_punch_zoom(cam, b7["heroNounFrame"] - 18, b7["heroNounFrame"], b7["heroNounFrame"] + 34, b7["endFrame"] - 10, 31.0, 46.0, 3.2, 2.4)
    # B08: Focus zoom IN onto vibrating irritated mini inmate, then pull back to researcher shrug
    add_camera_punch_zoom(cam, b8["heroNounFrame"] - 22, b8["heroNounFrame"] - 4, b8["heroNounFrame"] + 18, total_frames - 18, 30.0, 45.0, 3.0, 2.4)

    # Impact camera impulses (steel gate slam, bar rattling x2, red stamp slam!)
    add_camera_impulse(tgt, b4["startFrame"] + 35, intensity=0.04, duration=10)
    add_camera_impulse(tgt, b5["startFrame"] + 22, intensity=0.045, duration=10)
    add_camera_impulse(tgt, b5["startFrame"] + 58, intensity=0.045, duration=10)
    add_camera_impulse(tgt, b6["heroNounFrame"], intensity=0.055, duration=10)

    # Attach sample-accurate WAV audio to VSE channel 1
    attach_audio_vse(vo_path, name="SwissPinkVO")

    bpy.ops.file.pack_all()

    blend_out = os.path.abspath(args.save_blend)
    os.makedirs(os.path.dirname(blend_out), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=blend_out)

    # Strict 12-Gate Zero-Render QA Audit
    run_zero_render_qa(
        out_json=args.qa_json,
        character_spans=[
            ("warden", warden, 1, b6["endFrame"]),
            ("inmate", inmate, b3["startFrame"], b6["endFrame"]),
            ("researcher", researcher, b6["startFrame"], total_frames),
        ],
        frustum_anchors=[
            ("sc01_warden_hook", 45, "Char_warden", (0, 0, 1.50)),
            ("sc02_spec_note", b2["heroNounFrame"], "ZoneA_SpecNote", (0, 0, 0)),
            ("sc03_inmate_mock", b3["heroNounFrame"], "Char_inmate", (0, 0, 1.50)),
            ("sc04_warden_watch", b4["heroNounFrame"], "Char_warden", (0, 0, 1.50)),
            ("sc05_swiss_map", b5["heroNounFrame"], "ZoneB_SwissMapBoard", (0, 0, 0)),
            ("sc06_stamp_hit", b6["heroNounFrame"], "Char_warden", (0, 0, 1.48)),
            ("sc07_basel_desk", b7["heroNounFrame"], "ZoneC_CuttingMatPlane", (0, 0, 0.05)),
            ("sc08_researcher_loop", b8["heroNounFrame"], "Char_researcher", (0, 0, 1.50)),
        ],
        require_audio=True,
        strict=True,
    )

    # Stage spotless Google Colab GPU bundle in out/colab_upload/<slug>/
    qa_frames = [
        45,
        b2["heroNounFrame"],
        b3["heroNounFrame"],
        b4["heroNounFrame"],
        b5["heroNounFrame"],
        b6["heroNounFrame"],
        b7["heroNounFrame"],
        b8["heroNounFrame"],
    ]
    stage_colab_bundle(
        slug=EP_SLUG,
        title="Why Swiss Prisons Painted Cells Pink (30fps)",
        blend_path=blend_out,
        colab_dir=os.path.dirname(blend_out),
        total_frames=total_frames,
        vo_path=vo_path,
        ass_path=os.path.join(THIS_DIR, "captions.ass"),
        qa_frames=qa_frames,
        samples=24,
    )
    print(f"COLAB_STAGE_OK: dir={os.path.dirname(blend_out)} qaFrames={qa_frames}")


if __name__ == "__main__":
    main()
