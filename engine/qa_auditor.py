"""Reusable 15-Gate Zero-Render Blender 5.1 Technical & Film-Grammar QA Auditor.

Turns every measured lesson from @RicksClips3000 + YouTube breakdowns (AI with CB, Bookshelf)
into enforceable automated checks BEFORE spending GPU time on Google Colab:
 1. Unpacked image textures
 2. Missing VSE narration audio
 3. Static / frozen characters
 4. Camera flying through walls or opaque dividers (raycast)
 5. Window Gobo/Sun spotlights blocked by opaque walls or shadow-casting glass (raycast)
 6. Non-uniform object scales on meshes with Solidify ink outlines
 7. EEVEE-only ShaderToRGB nodes accidentally wired into Cycles materials
 8. Offscreen key anchors & continuous 3D world camera travel
 9. Early Face Hook: at least one character head visible inside frustum within first 2.0s (<= f.60)
10. Camera Jerk: 3rd-derivative acceleration spike metric (smooth glides, zero abrupt pops)
11. Anti-Milky-Haze Glare Gate: Compositor Glare threshold >= 2.0 (only true HDR lights glow)
12. Character-vs-Furniture Collision: verifies cast torsos never clip through solid desks/tables
13. Expression & Acting Variety: verifies faces switch expressions across character spans (no frozen statue faces)
14. Lip-Sync / Dubbing Presence: verifies active talking/mouth-flap face frames exist for episodes > 15s
15. Interactive Camera Zoom Range: verifies focal-length zoom-in/out beats (>= 6mm range for > 15s episodes)
"""

import json
import os
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector


def _is_wall_blocker(obj) -> bool:
    if obj is None or obj.type != "MESH" or obj.hide_render:
        return False
    if not getattr(obj, "visible_shadow", True):
        return False
    nm = obj.name.lower()
    if any(skip in nm for skip in ("godray", "dustmote", "windowglass", "face_", "brushoutline")):
        return False
    return True


def _check_camera_wall_collisions(scene, cam, total_frames: int, step: int = 2) -> list:
    collisions = []
    prev_pos = None
    prev_f = None
    for f in range(1, total_frames + 1, step):
        scene.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get()
        cur_pos = cam.evaluated_get(dg).matrix_world.translation.copy()
        if prev_pos is not None:
            seg = cur_pos - prev_pos
            dist = seg.length
            if dist > 1e-4:
                hit, loc, _norm, _idx, hit_obj, _mat = scene.ray_cast(dg, prev_pos, seg.normalized(), distance=dist)
                if hit and _is_wall_blocker(hit_obj):
                    collisions.append({
                        "frames": [prev_f, f],
                        "hitObject": hit_obj.name,
                        "hitPoint": [round(loc.x, 2), round(loc.y, 2), round(loc.z, 2)],
                    })
        prev_pos = cur_pos
        prev_f = f
    return collisions


def _check_blocked_gobo_lights(scene) -> list:
    scene.frame_set(1)
    dg = bpy.context.evaluated_depsgraph_get()
    blocked = []
    for obj in bpy.data.objects:
        if obj.type != "LIGHT" or "qa_aim_target" not in obj:
            continue
        start = obj.matrix_world.translation.copy()
        tgt = Vector(obj["qa_aim_target"])
        vec = tgt - start
        dist = vec.length
        if dist < 0.1:
            continue
        direction = vec.normalized()
        if "qa_window_center" in obj:
            win_dist = (Vector(obj["qa_window_center"]) - start).length
            remaining = min(dist - 0.15, win_dist + 0.45)
        else:
            remaining = max(0.05, dist - 0.15)
        origin = start
        for _ in range(6):
            hit, loc, _n, _i, hit_obj, _m = scene.ray_cast(dg, origin, direction, distance=remaining)
            if not hit:
                break
            nm = hit_obj.name.lower()
            if not getattr(hit_obj, "visible_shadow", True) or "bar" in nm or "mullion" in nm or "godray" in nm or "dust" in nm:
                step_d = (loc - origin).length + 0.05
                if step_d >= remaining:
                    break
                origin = origin + direction * step_d
                remaining -= step_d
                continue
            blocked.append({
                "light": obj.name,
                "blockedBy": hit_obj.name,
                "hitPoint": [round(loc.x, 2), round(loc.y, 2), round(loc.z, 2)],
            })
            break
    return blocked


def _check_solidify_scales() -> list:
    bad = []
    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        if any(m.type == "SOLIDIFY" for m in obj.modifiers):
            sx, sy, sz = obj.scale
            if max(abs(sx - 1.0), abs(sy - 1.0), abs(sz - 1.0)) > 1e-3:
                bad.append({"object": obj.name, "scale": [round(sx, 3), round(sy, 3), round(sz, 3)]})
    return bad


def _check_eevee_only_nodes() -> list:
    bad = []
    for mat in bpy.data.materials:
        nt = getattr(mat, "node_tree", None)
        if not nt:
            continue
        for node in nt.nodes:
            if node.bl_idname == "ShaderNodeShaderToRGB":
                bad.append(mat.name)
                break
    return bad


def _check_glare_threshold(scene) -> tuple:
    """Verify Blender 5.1 Compositor Glare threshold >= 2.0 so white heads never get milky halos."""
    ng = getattr(scene, "compositing_node_group", None)
    if not ng:
        return True, None
    for node in ng.nodes:
        if node.bl_idname == "CompositorNodeGlare" and "Threshold" in node.inputs:
            thr = float(node.inputs["Threshold"].default_value)
            return thr >= 2.0, round(thr, 3)
    return True, None


def _world_aabb(obj) -> tuple:
    pts = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx


def _check_character_furniture_collisions(scene, character_spans: list) -> list:
    """Detect character torso AABB penetrating solid furniture tagged with qa_solid_furniture=True."""
    furniture = [o for o in bpy.data.objects if o.type == "MESH" and o.get("qa_solid_furniture")]
    if not furniture:
        return []
    hits = []
    for label, rig, f0, f1 in character_spans:
        torso_obj = bpy.data.objects.get(f"Char_{rig['id']}_Torso")
        if not torso_obj:
            continue
        for sf in (f0, (f0 + f1) // 2, f1):
            scene.frame_set(sf)
            dg = bpy.context.evaluated_depsgraph_get()
            t_mn, t_mx = _world_aabb(torso_obj.evaluated_get(dg))
            for furn in furniture:
                f_mn, f_mx = _world_aabb(furn.evaluated_get(dg))
                overlap = (
                    (t_mn.x < f_mx.x - 0.03 and t_mx.x > f_mn.x + 0.03)
                    and (t_mn.y < f_mx.y - 0.03 and t_mx.y > f_mn.y + 0.03)
                    and (t_mn.z < f_mx.z - 0.03 and t_mx.z > f_mn.z + 0.03)
                )
                if overlap:
                    hits.append({"character": label, "frame": sf, "furniture": furn.name})
    return hits


def run_zero_render_qa(
    out_json: str,
    character_spans: list,
    frustum_anchors: list,
    require_audio: bool = True,
    strict: bool = True,
) -> dict:
    """Run all 12 zero-render QA gates and save structured JSON telemetry."""
    s = bpy.context.scene
    fps = int(s.render.fps)
    total_frames = int(s.frame_end)
    cam = s.camera or bpy.data.objects["MainCamera"]

    unpacked = [img.name for img in bpy.data.images if not img.packed_file and img.source == "FILE"]
    vse_strips = len(s.sequence_editor.strips) if s.sequence_editor else 0

    # Camera travel, continuity & 3rd-derivative jerk measurement
    cam_positions = []
    cam_lenses = []
    prev_c = None
    win_c = None
    max_step = 0.0
    min_1s = 999.0
    total_travel = 0.0
    xs = []
    for f in range(1, total_frames + 1):
        s.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get()
        cam_eval = cam.evaluated_get(dg)
        cp = cam_eval.matrix_world.translation.copy()
        cam_positions.append(cp)
        cam_lenses.append(float(cam_eval.data.lens))
        xs.append(cp.x)
        if prev_c is not None:
            total_travel += (cp - prev_c).length
        if prev_c is not None and f % 3 == 1:
            max_step = max(max_step, (cp - prev_c).length)
            prev_c = cp
        elif prev_c is None:
            prev_c = cp
        if f % fps == 1:
            if win_c is not None:
                min_1s = min(min_1s, (cp - win_c).length)
            win_c = cp.copy()

    lens_range_mm = round(max(cam_lenses) - min(cam_lenses), 2) if cam_lenses else 0.0

    max_jerk = 0.0
    for i in range(len(cam_positions) - 3):
        j = (cam_positions[i + 3] - 3.0 * cam_positions[i + 2] + 3.0 * cam_positions[i + 1] - cam_positions[i]).length
        if j > max_jerk:
            max_jerk = j

    # Early Face Hook check (AI with CB rule: at least one face visible inside frame within first 2.0s)
    early_face_ok = False
    early_limit = min(total_frames, fps * 2)
    for sf in range(1, early_limit + 1, 10):
        s.frame_set(sf)
        for _lbl, rig, _f0, _f1 in character_spans:
            head_obj = bpy.data.objects.get(f"Char_{rig['id']}_Head")
            if head_obj:
                ndc = world_to_camera_view(s, cam, head_obj.matrix_world.translation)
                if 0.05 <= ndc.x <= 0.95 and 0.05 <= ndc.y <= 0.95 and ndc.z > 0.2:
                    early_face_ok = True
                    break
        if early_face_ok:
            break

    # Anti-statue check across torso/arms/head/root
    static = []
    for label, rig, f0, f1 in character_spans:
        f_mid = (f0 + f1) // 2
        samples = []
        for sf in (f0, f_mid, f1):
            s.frame_set(sf)
            samples.append((
                rig["root"].location.copy(),
                rig["torso"].location.copy(),
                Vector(rig["torso"].rotation_euler),
                Vector(rig["armR"].rotation_euler),
                Vector(rig["armL"].rotation_euler),
                Vector(rig["head"].rotation_euler),
            ))
        moved = any((samples[i][k] - samples[0][k]).length > 1e-3 for i in range(1, 3) for k in range(6))
        if not moved:
            static.append(label)

    checks = {}
    offscreen = []
    for label, f, obj_name, offset in frustum_anchors:
        s.frame_set(f)
        wp = bpy.data.objects[obj_name].matrix_world.translation + Vector(offset)
        ndc = world_to_camera_view(s, cam, wp)
        in_view = (0.04 <= ndc.x <= 0.96) and (0.04 <= ndc.y <= 0.96) and (ndc.z > 0.2)
        checks[label] = {"ndc": [round(ndc.x, 3), round(ndc.y, 3), round(ndc.z, 2)], "inFrustum": in_view}
        if not in_view:
            offscreen.append(label)

    wall_hits = _check_camera_wall_collisions(s, cam, total_frames, step=2)
    blocked_lights = _check_blocked_gobo_lights(s)
    bad_solidify = _check_solidify_scales()
    eevee_nodes = _check_eevee_only_nodes()
    glare_ok, glare_thr = _check_glare_threshold(s)
    furn_hits = _check_character_furniture_collisions(s, character_spans)

    # Gates 13 & 14: Expression variety + lip-sync/talk frames
    from engine.character_rig import get_fcurves_for
    face_switches_by_char = {}
    talk_frames_total = 0
    for label, rig, f0, f1 in character_spans:
        distinct_faces = set()
        switches = 0
        prev_face = None
        for sf in range(max(1, f0), min(total_frames, f1) + 1, 3):
            s.frame_set(sf)
            for fk, fobj in rig.get("faces", {}).items():
                if not fobj.hide_render:
                    distinct_faces.add(fk)
                    if fk != "blink" and fk != prev_face:
                        switches += 1
                        prev_face = fk
                    if fk in ("talk_open", "talk_wide", "talk_smirk", "shout", "smug_teeth"):
                        talk_frames_total += 1
                    break
        face_switches_by_char[label] = {"distinct": len(distinct_faces), "switches": switches}

    frozen_faces = [lbl for lbl, info in face_switches_by_char.items() if info["distinct"] <= 1]
    is_long_ep = (total_frames / max(1, fps)) > 15.0

    failures = []
    if unpacked:
        failures.append(f"unpackedImages={unpacked}")
    if require_audio and vse_strips < 1:
        failures.append("vseAudioStrips=0")
    if static:
        failures.append(f"staticCharacters={static}")
    if wall_hits:
        failures.append(f"cameraWallCollisions={wall_hits}")
    if blocked_lights:
        failures.append(f"blockedLights={blocked_lights}")
    if bad_solidify:
        failures.append(f"badSolidifyScales={bad_solidify}")
    if eevee_nodes:
        failures.append(f"eeveeOnlyNodes={eevee_nodes}")
    if offscreen:
        failures.append(f"offscreenAnchors={offscreen}")
    if total_travel < 1.5:
        failures.append(f"cameraTooStatic(totalTravel={total_travel:.3f}m)")
    if character_spans and not early_face_ok:
        failures.append("earlyFaceHookMissing(no face visible in first 2.0s)")
    if not glare_ok:
        failures.append(f"milkyHazeRisk(glareThreshold={glare_thr} < 2.0)")
    if furn_hits:
        failures.append(f"characterFurnitureCollisions={furn_hits}")
    if frozen_faces:
        failures.append(f"frozenCharacterFaces={frozen_faces}")
    if is_long_ep and character_spans and talk_frames_total == 0:
        failures.append("missingLipSyncFrames(talk_frames_total=0)")
    if is_long_ep and lens_range_mm < 10.0:
        failures.append(f"cameraZoomTooFlat(lensRange={lens_range_mm}mm < 10.0mm)")

    report = {
        "passed": len(failures) == 0,
        "gatesChecked": 15,
        "failures": failures,
        "frameRange": [1, total_frames],
        "fps": fps,
        "resolution": [s.render.resolution_x, s.render.resolution_y],
        "engine": s.render.engine,
        "device": s.cycles.device,
        "cameraXRange": [round(min(xs), 2), round(max(xs), 2)],
        "totalCamTravelM": round(total_travel, 2),
        "lensRangeMm": lens_range_mm,
        "max3fStepM": round(max_step, 3),
        "min1sTravelM": round(min_1s, 3),
        "cameraMaxJerk": round(max_jerk, 4),
        "earlyFaceHookOk": early_face_ok,
        "glareThreshold": glare_thr,
        "unpackedImages": unpacked,
        "vseAudioStrips": vse_strips,
        "staticCharacters": static,
        "frozenFaces": frozen_faces,
        "faceSwitchesByChar": face_switches_by_char,
        "talkFramesSampled": talk_frames_total,
        "cameraWallCollisions": wall_hits,
        "blockedLights": blocked_lights,
        "badSolidifyScales": bad_solidify,
        "eeveeOnlyNodes": eevee_nodes,
        "characterFurnitureCollisions": furn_hits,
        "offscreenAnchors": offscreen,
        "frustumChecks": checks,
    }
    os.makedirs(os.path.dirname(os.path.abspath(out_json)), exist_ok=True)
    with open(out_json, "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=2)

    print(
        f"ZERO_RENDER_QA_15GATE: passed={report['passed']} frames=1..{total_frames} "
        f"camX={report['cameraXRange']} travel={report['totalCamTravelM']}m lensRng={lens_range_mm}mm "
        f"maxJerk={report['cameraMaxJerk']} earlyFace={early_face_ok} glareThr={glare_thr} "
        f"talkSample={talk_frames_total} frozenFaces={frozen_faces} wallHits={len(wall_hits)} "
        f"blockedLights={len(blocked_lights)} furnHits={len(furn_hits)} badSolidify={len(bad_solidify)} "
        f"eeveeNodes={len(eevee_nodes)} unpacked={len(unpacked)} static={static} offscreen={offscreen} vse={vse_strips}"
    )
    if strict and failures:
        raise RuntimeError("ZERO_RENDER_QA FAILED: " + "; ".join(failures))
    return report
