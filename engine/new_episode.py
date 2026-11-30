"""Create an isolated per-topic episode subfolder with complete Pre-Production Planning docs."""

import argparse
import json
import os
import re
import sys
from datetime import datetime

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(THIS_DIR)
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from engine.timing_and_vo import estimate_pre_vo_timeline, format_elevenlabs_prompts, generate_ass_captions


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:48] or "episode"


def make_unique_episode_dirs(episodes_root: str, colab_root: str, raw_slug: str, use_date: bool = True):
    """Return isolated, non-colliding episode_dir & colab_dir for a topic request."""
    base = slugify(raw_slug)
    prefix = f"{datetime.now().strftime('%Y-%m-%d')}_" if use_date else ""
    candidate = f"{prefix}{base}"
    idx = 2
    while os.path.exists(os.path.join(episodes_root, candidate)):
        candidate = f"{prefix}{base}-v{idx}"
        idx += 1
    ep_dir = os.path.join(episodes_root, candidate)
    colab_dir = os.path.join(colab_root, candidate)
    return candidate, ep_dir, colab_dir


def default_skeleton_beats(topic: str) -> list:
    """Eight-beat @RicksClips3000 viral arc template ready to fill after research."""
    return [
        {
            "beatId": "B01_HOOK",
            "zone": "ZoneA",
            "text": f"TODO: State the wildest true odd act about {topic} as an undeniable fact.",
            "tagV3": "[deadpan]",
            "pauseKind": "micro",
            "heroNoun": "object",
            "cameraMove": "Establishing crane-down into medium hero shot (f/4.2)",
            "visualAction": "Hero already mid-action on physical prop; consequence visible within 3s.",
            "sfx": "Crisp impact / prop Foley at frame 8",
        },
        {
            "beatId": "B02_CONTEXT",
            "zone": "ZoneA",
            "text": "TODO: Give the exact historical year, place, and why they tried it.",
            "tagV3": "[flatly]",
            "pauseKind": "micro",
            "heroNoun": "year",
            "cameraMove": "Smooth 24f lateral glide to wall note / placard insert (f/2.8)",
            "visualAction": "Reveal paper note/blueprint or contextual prop with dark outline.",
            "sfx": "Paper snap / room tone",
        },
        {
            "beatId": "B03_MOCKERY",
            "zone": "ZoneA",
            "text": "TODO: A doubter mocks the idea with one funny quoted line.",
            "tagV3": "[sarcastically]",
            "pauseKind": "beat",
            "heroNoun": "doubter",
            "cameraMove": "Whip pan (18f) to secondary character smirking",
            "visualAction": "Doubter swaps to smirk/skeptic face, shakes head, gestures.",
            "sfx": "Soft whoosh + muffled chuckle",
        },
        {
            "beatId": "B04_HERO_REPLY",
            "zone": "ZoneB",
            "text": "TODO: The stubborn hero replies short and doubles down.",
            "tagV3": "[deliberate]",
            "pauseKind": "micro",
            "heroNoun": "hero",
            "cameraMove": "Zero-cut pass-through glide into Zone B (28f)",
            "visualAction": "Hero leans forward, commits to action without hesitating.",
            "sfx": "Prop clank / heavy footstep",
        },
        {
            "beatId": "B05_ESCALATION",
            "zone": "ZoneB",
            "text": "TODO: Early signs seem to prove the doubter right as tension ticks up.",
            "tagV3": "[rushed]",
            "pauseKind": "micro",
            "heroNoun": "meter",
            "cameraMove": "Creeping push-in (0.35%/f) tightening on gauge/prop",
            "visualAction": "Physical stress, wobble, liquid/spark escalation on beat.",
            "sfx": "Rising mechanical tick / creak",
        },
        {
            "beatId": "B06_DISASTER",
            "zone": "ZoneB",
            "text": "TODO: The sudden physical turn or ironic disaster lands squarely on the doubter.",
            "tagV3": "[excited]",
            "pauseKind": "pivot",
            "heroNoun": "disaster",
            "cameraMove": "Snap push-in (12f) + slight dutch tilt (4 deg) on hit",
            "visualAction": "Swap face to shock/wide eyes; physical reaction lands 2f before noun.",
            "sfx": "Heavy slam / splash / comic thud (-6 dB)",
        },
        {
            "beatId": "B07_SCIENCE",
            "zone": "ZoneC",
            "text": "TODO: You see, explain the real physics or science with one real number and an everyday analogy.",
            "tagV3": "[calmly]",
            "pauseKind": "micro",
            "heroNoun": "analogy",
            "cameraMove": "Overhead / macro transition (24f, f/2.2 shallow DOF) lighting cools to night-blue",
            "visualAction": "Visual cutaway or kitchen/everyday analogy prop demonstrating the mechanism.",
            "sfx": "Subtle chime + cool synth pad swell",
        },
        {
            "beatId": "B08_LOOP",
            "zone": "ZoneC",
            "text": "TODO: Callback twist cut cleanly mid-thought so it loops straight back into Beat 1...",
            "tagV3": "[deadpan]",
            "pauseKind": "none",
            "heroNoun": "twist",
            "cameraMove": "Fast whip-pull back to match Beat 1 framing for seamless loop",
            "visualAction": "Final deadpan expression hold into last frame.",
            "sfx": "Clean tail cut at -14 LUFS",
        },
    ]


def build_master_direction_template(topic: str, ep_name: str, timeline: dict) -> dict:
    """Build the Leader Director's single-source-of-truth production bible (`00_master_direction.json`)."""
    cast_bible = [
        {
            "id": "hero",
            "role": "Main protagonist driving the central action",
            "spec": {
                "torso_hex": "#233C64",
                "rim_hex": "#98C8FF",
                "headgear": "hair_swoosh",
                "hair_hex": "#4D2614",
                "hat_hex": "#223454",
                "accessories": ["belt", "buckle"],
                "mustache": "none",
                "default_face": "focused",
            },
        },
        {
            "id": "doubter",
            "role": "Skeptical foil reacting to the hero",
            "spec": {
                "torso_hex": "#7A342E",
                "rim_hex": "#FFD0B8",
                "headgear": "baseball_cap",
                "hat_hex": "#2C3E50",
                "accessories": ["tie"],
                "tie_hex": "#C89832",
                "mustache": "none",
                "default_face": "skeptic",
            },
        },
    ]

    scenes = []
    for idx, b in enumerate(timeline["beats"], start=1):
        actors = [
            {
                "id": "hero",
                "location": [0.0 if b["zone"] == "ZoneA" else (14.0 if b["zone"] == "ZoneB" else 28.0), 1.6, 0.0],
                "outfit": "Consistent with cast_bible[hero].spec",
                "headgear": "hair_swoosh",
                "accessories": ["belt", "buckle"],
                "heldProp": "Hero interactive prop matching beat noun",
                "activity": b["visualAction"] or "Continuous physical 6-part action (never static)",
                "expression": "focused" if idx < 6 else ("shock" if idx == 6 else "deadpan"),
            }
        ]
        if idx in (3, 5, 6):
            actors.append({
                "id": "doubter",
                "location": [actors[0]["location"][0] + 1.2, 1.8, 0.0],
                "outfit": "Consistent with cast_bible[doubter].spec",
                "headgear": "baseball_cap",
                "accessories": ["tie"],
                "heldProp": "Clipboard / prop for mockery reaction",
                "activity": "Gesturing, leaning, head-turning and reacting dynamically to hero",
                "expression": "smug" if idx < 6 else "shock",
            })

        scenes.append({
            "sceneId": f"SC{idx:02d}",
            "beatId": b["beatId"],
            "zone": b["zone"],
            "frameRange": [b["startFrame"], b["endFrame"]],
            "heroNounFrame": b["heroNounFrame"],
            "sceneSummary": b["text"],
            "lightingMood": "cool_moody_luma_84" if b["zone"] == "ZoneA" else ("warm_indoor_luma_114" if b["zone"] == "ZoneB" else "macro_bright_luma_157"),
            "actorCount": len(actors),
            "actors": actors,
            "surroundingAssets": {
                "foreground": ["Framing prop / floor cloth / near desk edge"],
                "midground": ["Hero workbench / interactive mechanism / wall placard"],
                "background": ["Textured wall with window cutout + gobo sun stripes + shelf/props"],
                "heroTextures": ["Bespoke PIL seam texture + crisp sign/label/note"],
            },
            "cameraDirection": b["cameraMove"],
            "sfxCue": b["sfx"],
        })

    return {
        "schemaVersion": "1.0",
        "leaderAgent": "00-leader-director",
        "episodeSlug": ep_name,
        "topic": topic,
        "status": "draft_planning",
        "continuityBible": {
            "aspect": "1080x1920",
            "fps": timeline["fps"],
            "inkOutlineHex": "#1A1416",
            "cameraRule": "Zero hard cuts; continuous open-front glides with AUTO_CLAMPED Bezier",
            "antiStatueRule": "Every actor in every scene MUST have a concrete physical activity + auto-blinks + idle breathing",
        },
        "castBible": cast_bible,
        "scenes": scenes,
        "workerDelegation": {
            "01-reference-measurer": "Verify real facts, reference RGB/luma targets, and visual references.",
            "02-story-script-director": "Finalize hook-to-loop narration, pre-VO frame timeline, and ElevenLabs v3/v2 VO scripts.",
            "03-character-rig-artist": "Build cast from castBible specs with uniform baked Solidify outlines and 6-part activities per scene.",
            "04-world-texture-artist": "Build connected open-front zones, window cutouts, surroundingAssets, and PIL hero textures.",
            "05-lighting-camera-director": "Animate zero-cut camera track, Cycles DOF, and unobstructed window gobo lights per scene lightingMood.",
            "06-caption-audio-finisher": "Reconcile ElevenLabs VO audio, generate Y=68% ASS captions, SFX cue sheet, and stage out/colab_upload/<slug>/.",
            "07-visual-qa-judge": "Run strict 8-Gate zero-render audit (qa_auditor.py) + 8-still Colab visual parity check (>= 9/10).",
        },
    }


def validate_master_direction(master: dict) -> list:
    """Validate that Leader Director filled every scene's cast, outfits, assets, and activities."""
    errors = []
    if not master.get("castBible"):
        errors.append("castBible is empty")
    if not master.get("scenes"):
        errors.append("scenes is empty")
    for sc in master.get("scenes", []):
        sid = sc.get("sceneId", "?")
        actors = sc.get("actors", [])
        if sc.get("actorCount") != len(actors) or len(actors) == 0:
            errors.append(f"{sid}: actorCount mismatch or zero actors")
        for a in actors:
            if not a.get("activity") or not a.get("outfit"):
                errors.append(f"{sid}/{a.get('id', '?')}: missing activity or outfit")
        sa = sc.get("surroundingAssets", {})
        if not sa.get("midground") or not sa.get("background"):
            errors.append(f"{sid}: missing midground/background surroundingAssets")
    for req_agent in (
        "01-reference-measurer", "02-story-script-director", "03-character-rig-artist",
        "04-world-texture-artist", "05-lighting-camera-director", "06-caption-audio-finisher", "07-visual-qa-judge",
    ):
        if req_agent not in master.get("workerDelegation", {}):
            errors.append(f"missing workerDelegation for {req_agent}")
    return errors


def format_master_direction_md(master: dict) -> str:
    """Render human-readable Leader Director Production Sheet (`00_master_direction.md`)."""
    lines = [
        f"# 00 — Leader Director Master Production Sheet: {master['topic']}",
        "",
        f"- **Orchestrator:** `{master['leaderAgent']}`",
        f"- **Episode Slug:** `{master['episodeSlug']}`",
        f"- **Continuity Rules:** `{master['continuityBible']['aspect']} @ {master['continuityBible']['fps']}fps`, ink `{master['continuityBible']['inkOutlineHex']}`, zero hard cuts, zero static actors.",
        "",
        "## Cast & Costume Bible",
    ]
    for c in master["castBible"]:
        sp = c["spec"]
        lines.append(
            f"- **`{c['id']}`** ({c['role']}): torso `{sp.get('torso_hex')}`, headgear `{sp.get('headgear')}`, "
            f"accessories `{sp.get('accessories')}`, default face `{sp.get('default_face')}`"
        )
    lines.extend(["", "## Scene-by-Scene Breakdown (Adegan, Aktor, Kostum, Aset & Aktivitas)"])
    for sc in master["scenes"]:
        lines.extend([
            f"### {sc['sceneId']} / `{sc['beatId']}` (`{sc['zone']}`, frames `{sc['frameRange'][0]}–{sc['frameRange'][1]}`, mood `{sc['lightingMood']}`)",
            f"- **Adegan:** {sc['sceneSummary']}",
            f"- **Jumlah Aktor:** `{sc['actorCount']}`",
        ])
        for a in sc["actors"]:
            lines.append(
                f"  - Aktor **`{a['id']}`** @ `{a['location']}` | Kostum: {a['outfit']}, headgear `{a['headgear']}`, aksesori `{a['accessories']}`, pegang: `{a['heldProp']}` | **Aktivitas:** {a['activity']} (ekspresi: `{a['expression']}`)"
            )
        sa = sc["surroundingAssets"]
        lines.extend([
            f"- **Aset Sekitar:** FG={sa['foreground']} | MG={sa['midground']} | BG={sa['background']} | Tekstur={sa['heroTextures']}",
            f"- **Kamera & SFX:** {sc['cameraDirection']} | SFX: {sc['sfxCue']}",
            "",
        ])
    lines.append("## Delegasi Instruksi ke Seluruh Agent")
    for ag, instr in master["workerDelegation"].items():
        lines.append(f"- **`{ag}`**: {instr}")
    return "\n".join(lines) + "\n"


def scaffold_episode(
    topic: str,
    slug: str = None,
    wpm: float = 195.0,
    fps: int = 30,
    beats: list = None,
    episodes_root: str = None,
    colab_root: str = None,
    use_date: bool = True,
) -> dict:
    """Create isolated episode + 00_planning/ + Colab folders and return created paths."""
    ep_root = episodes_root or os.path.join(ROOT_DIR, "episodes")
    co_root = colab_root or os.path.join(ROOT_DIR, "out", "colab_upload")
    os.makedirs(ep_root, exist_ok=True)
    os.makedirs(co_root, exist_ok=True)

    ep_name, ep_dir, colab_dir = make_unique_episode_dirs(ep_root, co_root, slug or topic, use_date=use_date)
    plan_dir = os.path.join(ep_dir, "00_planning")
    for sub in (plan_dir, os.path.join(ep_dir, "ref_frames"), os.path.join(ep_dir, "textures"), os.path.join(ep_dir, "audio"), colab_dir):
        os.makedirs(sub, exist_ok=True)

    beat_list = beats or default_skeleton_beats(topic)
    timeline = estimate_pre_vo_timeline(beat_list, wpm=wpm, fps=fps)
    timeline["topic"] = topic
    timeline["episodeSlug"] = ep_name

    # 00_master_direction.json & .md (Leader Director single source of truth)
    master_dir = build_master_direction_template(topic, ep_name, timeline)
    val_errs = validate_master_direction(master_dir)
    if val_errs:
        raise ValueError("Invalid master direction template: " + "; ".join(val_errs))
    with open(os.path.join(plan_dir, "00_master_direction.json"), "w", encoding="utf-8") as fh:
        json.dump(master_dir, fh, indent=2)
    with open(os.path.join(plan_dir, "00_master_direction.md"), "w", encoding="utf-8") as fh:
        fh.write(format_master_direction_md(master_dir))

    # 01_research_facts.md
    with open(os.path.join(plan_dir, "01_research_facts.md"), "w", encoding="utf-8") as fh:
        fh.write(
            f"# 01 — Research & Verified Facts: {topic}\n\n"
            f"- **Episode Folder:** `episodes/{ep_name}/`\n"
            f"- **Target Style:** `@RicksClips3000` (Blender 5.1.2 Cycles GPU, zero hard cuts, numeric parity)\n\n"
            "## Verified Primary Facts & Sources\n"
            "1. **[Date / Number / Location]:** _Fill after web / NotebookLM research._\n"
            "2. **[Physical Mechanism / Cause & Effect]:** _What physically breaks, pours, bends, or reacts on camera._\n"
            "3. **[Everyday Analogy]:** _One relatable visual object explaining the science in <1 line._\n"
            "4. **[Deadpan Double-Line Fact]:** _One ironic detail usable for 'Luckily ... / Unluckily ...'._\n"
        )

    # 02_script_narration.md
    script_lines = [f"- **{b['beatId']}** (`f.{b['startFrame']}–{b['endFrame']}`): {b['text']}" for b in timeline["beats"]]
    with open(os.path.join(plan_dir, "02_script_narration.md"), "w", encoding="utf-8") as fh:
        fh.write(
            f"# 02 — Narration Script (Story-First Arc): {topic}\n\n"
            f"**Estimated Length:** `{timeline['estimatedDurationSec']}s` (`{timeline['estimatedTotalFrames']}` frames @ `{fps}fps`, `{timeline['totalWords']}` words @ `{wpm} WPM`)\n\n"
            "## Full Script by Beat\n" + "\n".join(script_lines) + "\n"
        )

    # 03_elevenlabs_vo_prompt.md
    with open(os.path.join(plan_dir, "03_elevenlabs_vo_prompt.md"), "w", encoding="utf-8") as fh:
        fh.write(format_elevenlabs_prompts(timeline))

    # 04_beat_sheet_timeline.json
    with open(os.path.join(plan_dir, "04_beat_sheet_timeline.json"), "w", encoding="utf-8") as fh:
        json.dump(timeline, fh, indent=2)

    # 05_shot_list_and_camera.md
    shot_rows = [
        f"| {b['beatId']} | `{b['zone']}` | `{b['startFrame']}–{b['endFrame']}` | `f.{b['heroNounFrame']}` | {b['cameraMove']} | {b['visualAction']} |"
        for b in timeline["beats"]
    ]
    with open(os.path.join(plan_dir, "05_shot_list_and_camera.md"), "w", encoding="utf-8") as fh:
        fh.write(
            f"# 05 — Master Shot List & Camera Choreography: {topic}\n\n"
            "| Beat | Zone | Frames | Hero Hit | Camera / Lens / DOF | Visual Blocking |\n"
            "|---|---|---|---|---|---|\n" + "\n".join(shot_rows) + "\n"
        )

    # 06_asset_character_manifest.md
    with open(os.path.join(plan_dir, "06_asset_character_manifest.md"), "w", encoding="utf-8") as fh:
        fh.write(
            f"# 06 — Cast, World Zones & Texture Manifest: {topic}\n\n"
            "## Characters (3.5 Head-Heights, White Oval Head, #1A1416 Solidify Ink)\n"
            "- `hero`: role, outfit, headgear, swappable face expressions (`deadpan`, `focused`, `shock`, `blink`)\n"
            "- `doubter`: role, outfit, headgear, swappable face expressions (`smirk`, `wide`, `blink`)\n\n"
            "## Connected 3D Zones (Zero Hard Cuts)\n"
            "- `ZoneA` (`X=0`): _Environment, wall textures, window gobo light, foreground prop_\n"
            "- `ZoneB` (`X=14`): _Seamless match-glide pass-through target zone_\n"
            "- `ZoneC` (`X=28`): _Explainer / analogy or overhead macro area_\n\n"
            "## Bespoke PIL Textures Required\n"
            "- Wall / floor seam textures, crisp signage/placards, labels, and transparent RGBA face decals.\n"
        )

    # 07_sfx_music_cue_sheet.md
    sfx_rows = [
        f"| {b['beatId']} | `f.{b['startFrame']}` | `f.{b['heroNounFrame']}` | {b['sfx'] or '_TBD_'} |"
        for b in timeline["beats"]
    ]
    with open(os.path.join(plan_dir, "07_sfx_music_cue_sheet.md"), "w", encoding="utf-8") as fh:
        fh.write(
            f"# 07 — SFX & Audio Mix Cue Sheet: {topic}\n\n"
            "Target mix: VO `0 dB`, SFX `-6 dB` frame-locked on hero hits, bed music ducked under VO, master `-14 LUFS`.\n\n"
            "| Beat | Beat Start | Impact Frame | SFX / Foley Cue |\n"
            "|---|---|---|---|\n" + "\n".join(sfx_rows) + "\n"
        )

    # 08_qa_checklist.md
    with open(os.path.join(plan_dir, "08_qa_checklist.md"), "w", encoding="utf-8") as fh:
        fh.write(
            f"# 08 — QA Verification Checklist: {topic}\n\n"
            "## Pre-Render 15-Gate Technical Audit (`engine/qa_auditor.py`, strict=True)\n"
            "- [ ] `unpackedImages == []` (all PIL textures packed)\n"
            "- [ ] `vseAudioStrips >= 1` (`vo.wav` attached on VSE channel 1)\n"
            "- [ ] `staticCharacters == []` (walk cycles `add_walk_cycle`, action loops `add_action_loop`, articulated `add_pose_sequence`)\n"
            "- [ ] `frozenFaces == []` (dynamic expressions per narration beat + sweat/meme accents)\n"
            "- [ ] `talkFramesSampled > 0` (`add_wav_lip_sync` synced to `vo.wav` during actor speech/reaction beats)\n"
            "- [ ] `lensRangeMm >= 10.0` (interactive focus zoom in/out via `add_camera_focus_beat` / `add_camera_punch_zoom`)\n"
            "- [ ] `cameraWallCollisions == []` (zero wall/divider pass-through on continuous sweep)\n"
            "- [ ] `blockedLights == []` (every window GoboSpot shines through a real cutout & `visible_shadow=False` glass)\n"
            "- [ ] `badSolidifyScales == []` (every outlined mesh has baked `(1,1,1)` scale)\n"
            "- [ ] `eeveeOnlyNodes == []` (zero `ShaderNodeShaderToRGB` in Cycles)\n"
            "- [ ] `offscreenAnchors == []`, `earlyFaceHookOk == True`, `glareThreshold >= 2.0`, `characterFurnitureCollisions == []`\n\n"
            "## Post-Still 9/10 Visual QA Gate (Colab 8-Still Contact Sheet)\n"
            "- [ ] Mean luma matches zone mood target (cool moody ~84 / indoor ~114 / macro ~157)\n"
            "- [ ] Bold facial expressions, ink outlines, and zero cropped/photobombed actors\n"
            "- [ ] Captions at `Y≈68%` (`#FFFFFF` + thick `#000000` stroke) never obscure faces or hero text\n"
            "- [ ] Overall Visual QA score >= **9.0 / 10** before full 30fps render\n"
        )

    # 09_youtube_metadata.md (AI with CB & Saidox complete delivery package)
    with open(os.path.join(plan_dir, "09_youtube_metadata.md"), "w", encoding="utf-8") as fh:
        fh.write(
            f"# 09 — YouTube Shorts / Reels Upload Package: {topic}\n\n"
            f"- **Title (<= 55 chars, curiosity gap):** _TODO: punchy title for {topic}_\n"
            "- **Description:** _2-line hook summary + subtle CTA_\n"
            "- **Hashtags:** `#shorts #animation #history #science #storytime`\n"
            "- **Thumbnail Frame:** _Pick highest-contrast hero still from `qa_stills/` (clear face + prop)_\n"
            "- **Optional Scratch VO Note:** Test pacing with free local TTS (Kokoro / Edge-TTS) before finalizing ElevenLabs v3/v2 credits.\n"
        )

    # Pre-VO ASS captions synced to estimated timeline
    generate_ass_captions(timeline, os.path.join(ep_dir, "captions.ass"))

    # Generate starter build script cleanly wired to all upgraded engine modules
    safe_mod = ep_name.replace("-", "_")
    build_py = os.path.join(ep_dir, f"build_{safe_mod}.py")
    with open(build_py, "w", encoding="utf-8") as fh:
        fh.write(
            f'"""Blender 5.1.2 episode builder for {ep_name} ({topic})."""\n\n'
            "import json\nimport os\nimport sys\nimport bpy\n\n"
            "THIS_DIR = os.path.dirname(os.path.abspath(__file__))\n"
            "ROOT_DIR = os.path.abspath(os.path.join(THIS_DIR, '..', '..'))\n"
            "if ROOT_DIR not in sys.path:\n    sys.path.insert(0, ROOT_DIR)\n\n"
            "from engine.palette_and_shaders import clear_scene, make_collection, make_ink_outline_mat, setup_blender51_cycles_and_compositor\n"
            "from engine.procedural_textures import generate_face_pack, make_brick_texture, make_wood_plank_texture, make_paper_note_texture, make_sign_texture\n"
            "from engine.character_rig import build_ricks_character, add_auto_blinks, add_wav_lip_sync, add_walk_cycle, add_action_loop, add_pose_sequence\n"
            "from engine.world_primitives import make_uv_plane, make_uv_box, build_wall_with_window_cutout\n"
            "from engine.camera_and_lighting import create_continuous_camera, keyframe_camera_track, add_camera_focus_beat, add_camera_punch_zoom, add_camera_impulse, add_camera_living_drift, set_world_sky, attach_audio_vse\n"
            "from engine.qa_auditor import run_zero_render_qa\n"
            "from engine.colab_packager import stage_colab_bundle\n\n"
            "# Load 00_planning/vo_synced_timeline.json (or 04_beat_sheet_timeline.json), build zones + cast,\n"
            "# run run_zero_render_qa(..., strict=True), and call stage_colab_bundle(...).\n"
        )

    return {
        "episodeSlug": ep_name,
        "episodeDir": ep_dir,
        "planningDir": plan_dir,
        "colabUploadDir": colab_dir,
        "timeline": timeline,
    }


def main():
    p = argparse.ArgumentParser(description="Scaffold an isolated topic folder + 00_planning docs.")
    p.add_argument("--topic", required=True)
    p.add_argument("--slug", default=None)
    p.add_argument("--wpm", type=float, default=195.0)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--no-date", action="store_true")
    args = p.parse_args()

    res = scaffold_episode(args.topic, slug=args.slug, wpm=args.wpm, fps=args.fps, use_date=not args.no_date)
    print(f"SCAFFOLD_OK: slug={res['episodeSlug']} plan={res['planningDir']} colab={res['colabUploadDir']}")


if __name__ == "__main__":
    main()
