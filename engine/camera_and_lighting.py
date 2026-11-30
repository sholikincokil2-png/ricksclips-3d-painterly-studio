"""Continuous camera choreography, Cycles physical DOF, window gobos, and VSE audio."""

import os
import bpy
from mathutils import Vector

from engine.character_rig import get_fcurves_for


def create_continuous_camera(col, lens_mm: float = 34.0):
    """Create a single MainCamera tracked continuously to MainCamera_Target (zero hard cuts)."""
    tgt = bpy.data.objects.new("MainCamera_Target", None)
    tgt.empty_display_type = "SPHERE"
    tgt.empty_display_size = 0.25
    col.objects.link(tgt)

    cam_data = bpy.data.cameras.new("MainCamera")
    cam_data.lens = lens_mm
    cam_data.sensor_width = 36.0
    cam_data.clip_start = 0.05
    cam_data.clip_end = 250.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = tgt
    cam_data.dof.aperture_fstop = 4.2

    cam = bpy.data.objects.new("MainCamera", cam_data)
    col.objects.link(cam)

    tr = cam.constraints.new(type="TRACK_TO")
    tr.target = tgt
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"
    return cam, tgt


def keyframe_camera_track(cam, tgt, shots: list, handle_type: str = "AUTO_CLAMPED"):
    """Keyframe (frame, cam_xyz, tgt_xyz, lens_mm, fstop) with overshoot-free smooth Bezier."""
    for frame, cpos, tpos, lens, fstop in shots:
        cam.location = cpos
        cam.keyframe_insert(data_path="location", frame=frame)
        tgt.location = tpos
        tgt.keyframe_insert(data_path="location", frame=frame)
        cam.data.lens = lens
        cam.data.keyframe_insert(data_path="lens", frame=frame)
        cam.data.dof.aperture_fstop = fstop
        cam.data.dof.keyframe_insert(data_path="aperture_fstop", frame=frame)

    # AUTO_CLAMPED prevents Bezier overshoot from pushing the camera into nearby walls!
    for id_blk in (cam, tgt, cam.data):
        for fc in get_fcurves_for(id_blk):
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = handle_type
                kp.handle_right_type = handle_type


def add_camera_punch_zoom(
    cam,
    f_in: int,
    f_peak_start: int,
    f_peak_end: int,
    f_out: int,
    base_lens: float,
    peak_lens: float,
    base_fstop: float = 4.2,
    peak_fstop: float = 3.0,
):
    """Keyframe a reactive focal-length zoom-in / hold / zoom-out beat on MainCamera."""
    points = [
        (int(f_in), base_lens, base_fstop),
        (int(f_peak_start), peak_lens, peak_fstop),
        (int(f_peak_end), peak_lens, peak_fstop),
        (int(f_out), base_lens, base_fstop),
    ]
    for f, lens, fstop in points:
        cam.data.lens = float(lens)
        cam.data.keyframe_insert(data_path="lens", frame=f)
        cam.data.dof.aperture_fstop = float(fstop)
        cam.data.dof.keyframe_insert(data_path="aperture_fstop", frame=f)
    for fc in get_fcurves_for(cam.data):
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def add_camera_impulse(tgt, frame: int, intensity: float = 0.045, duration: int = 12):
    """Add a short, damped micro-shake on MainCamera_Target for impacts (rattling bars, slams)."""
    bpy.context.scene.frame_set(int(frame))
    base = tgt.location.copy()
    tgt.keyframe_insert(data_path="location", frame=int(frame) - 2)
    offsets = [(0, 1.0, 0.4), (3, -0.75, -0.35), (6, 0.45, 0.2), (9, -0.2, -0.1), (duration, 0.0, 0.0)]
    for df, ox, oz in offsets:
        f = int(frame) + df
        tgt.location = (base.x + intensity * ox, base.y, base.z + intensity * oz)
        tgt.keyframe_insert(data_path="location", frame=f)
    for fc in get_fcurves_for(tgt):
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def add_camera_focus_beat(
    cam,
    tgt,
    f_in: int,
    f_hold_start: int,
    f_hold_end: int,
    f_out: int,
    focus_cam_xyz: tuple,
    focus_tgt_xyz: tuple,
    focus_lens: float = 48.0,
    focus_fstop: float = 2.6,
):
    """Interactive zoom-in / focus-hold / zoom-out beat on a prop or face, then smoothly returns."""
    scene = bpy.context.scene
    scene.frame_set(int(f_in))
    c_in = cam.location.copy()
    t_in = tgt.location.copy()
    l_in = float(cam.data.lens)
    fs_in = float(cam.data.dof.aperture_fstop)

    scene.frame_set(int(f_out))
    c_out = cam.location.copy()
    t_out = tgt.location.copy()
    l_out = float(cam.data.lens)
    fs_out = float(cam.data.dof.aperture_fstop)

    # Slight creeping push during the hold so the focus beat stays alive
    fx, fy, fz = focus_cam_xyz
    tx, ty, tz = focus_tgt_xyz
    hold_cam_end = (fx + (tx - fx) * 0.04, fy + (ty - fy) * 0.04, fz)

    pts = [
        (int(f_in), c_in, t_in, l_in, fs_in),
        (int(f_hold_start), (fx, fy, fz), (tx, ty, tz), float(focus_lens), float(focus_fstop)),
        (int(f_hold_end), hold_cam_end, (tx, ty, tz), float(focus_lens) + 2.0, float(focus_fstop)),
        (int(f_out), c_out, t_out, l_out, fs_out),
    ]
    for f, cpos, tpos, lens, fstop in pts:
        cam.location = cpos
        cam.keyframe_insert(data_path="location", frame=f)
        tgt.location = tpos
        tgt.keyframe_insert(data_path="location", frame=f)
        cam.data.lens = lens
        cam.data.keyframe_insert(data_path="lens", frame=f)
        cam.data.dof.aperture_fstop = fstop
        cam.data.dof.keyframe_insert(data_path="aperture_fstop", frame=f)

    for id_blk in (cam, tgt, cam.data):
        for fc in get_fcurves_for(id_blk):
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = "AUTO_CLAMPED"
                kp.handle_right_type = "AUTO_CLAMPED"


def add_camera_living_drift(tgt, f_start: int, f_end: int, step: int = 24, amp: float = 0.015):
    """Apply subtle organic handheld micro-drift on MainCamera_Target during long holds."""
    scene = bpy.context.scene
    f = int(f_start)
    idx = 0
    while f <= int(f_end):
        scene.frame_set(f)
        base = tgt.location.copy()
        dx = amp * (1.0 if idx % 2 == 0 else -1.0)
        dz = amp * 0.6 * (1.0 if (idx // 2) % 2 == 0 else -1.0)
        tgt.location = (base.x + dx, base.y, base.z + dz)
        tgt.keyframe_insert(data_path="location", frame=f)
        idx += 1
        f += step
    for fc in get_fcurves_for(tgt):
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def set_world_sky(sky_hex: str = "#1A3244", strength: float = 0.72):
    """Set cool deep ambient world light without Blender 5.1/6.0 deprecation warnings."""
    s = bpy.context.scene
    w = bpy.data.worlds.new("RicksWorld")
    s.world = w
    if getattr(w, "node_tree", None) is None:
        w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    from engine.palette_and_shaders import hex_to_linear
    bg.inputs["Color"].default_value = hex_to_linear(sky_hex)
    bg.inputs["Strength"].default_value = strength
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    return w


def add_area_light(col, name: str, location, target_pt, energy: float, size: float, color_rgb: tuple):
    ldata = bpy.data.lights.new(name=name, type="AREA")
    ldata.energy = energy
    ldata.size = size
    ldata.color = color_rgb
    lobj = bpy.data.objects.new(name, ldata)
    lobj.location = Vector(location)
    direction = (Vector(target_pt) - lobj.location).normalized()
    lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    col.objects.link(lobj)
    return lobj


def add_spot_gobo_light(col, name: str, location, target_pt, energy: float, spot_deg: float, blend: float, radius: float, color_rgb: tuple):
    """Small-radius Spot light that projects crisp window-bar shadows onto walls/tables."""
    ldata = bpy.data.lights.new(name=name, type="SPOT")
    ldata.energy = energy
    ldata.spot_size = spot_deg * 3.14159265 / 180.0
    ldata.spot_blend = blend
    ldata.shadow_soft_size = radius
    ldata.color = color_rgb
    lobj = bpy.data.objects.new(name, ldata)
    lobj.location = Vector(location)
    direction = (Vector(target_pt) - lobj.location).normalized()
    lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    col.objects.link(lobj)
    return lobj


def attach_audio_vse(wav_path: str, name: str = "NarrationVO"):
    """Attach VO WAV onto Blender VSE channel 1 cleanly."""
    s = bpy.context.scene
    if s.sequence_editor is None:
        s.sequence_editor_create()
    abs_wav = os.path.abspath(wav_path)
    if not os.path.exists(abs_wav):
        raise FileNotFoundError(f"Audio missing: {abs_wav}")
    return s.sequence_editor.strips.new_sound(name=name, filepath=abs_wav, channel=1, frame_start=1)
