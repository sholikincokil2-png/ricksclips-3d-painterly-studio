---
name: ricksclips-blender
description: Produce RicksClips3000-style 9:16 3D cartoon shorts in Blender 5.1.2 (Cycles GPU) with continuous zero-cut worlds, numeric reference matching, word-level VO sync, 7 file-owned specialist agents, and automated Google Colab G4/L4 GPU staging.
---

# RicksClips Blender 5.1 Studio Workflow

Synthesized from `@RicksClips3000` reference breakdowns (`HxqtHI62otM`), `mromidev/claude-animated-shorts`, `thuann-vn/claude-3d-animated-shorts`, and `AI with CB` numeric calibration rules.

## Core Rules
1. **Measure First, Never Guess:** Run numeric/frame measurement against `@RicksClips3000` clips (mean RGB/luma, camera motion px/s, shot cadence, outline scale, word timestamps) before writing scene code.
2. **Blender Continuous 3D World:** Build all connected zones inside one persistent Blender 5.1.2 scene (`CYCLES`, GPU-configured for Google Colab G4/L4) so camera sweeps, push-ins, and zone pass-throughs are physically seamless with zero hard cuts.
3. **Never Render Locally on Weak Laptops:** Local execution runs `blender.exe -b -P ...` strictly for `.blend` construction, texture packing (`bpy.ops.file.pack_all()`), VSE audio attachment, and **zero-render QA telemetry**. Pixel rendering runs on Google Colab GPU via `out/colab_upload/<slug>/`.
4. **File Ownership Across Agents:** Split jobs AND files so specialist agents never overwrite each other's modules.
5. **Fast 8-Still QA Loop Before Full Render:** Always render 8 evenly spaced QA keyframes (`--frames 15,45,75,...`) on Colab first (~10s), compare side-by-side against reference frames, score >= `9/10`, fix gaps, then run full `30fps` render + FFmpeg caption/audio muxing.

## Standard Pipeline (Topic-Only Input Supported — Leader-Worker Hierarchy)
1. **Isolated Folder & Leader Director Master Sheet (`00-leader-director` via `engine/new_episode.py`)**: For every new topic request, immediately initialize a unique subfolder `episodes/<yyyy-mm-dd>_<slug>/` + `out/colab_upload/<slug>/` containing `00_planning/`:
   - `00_master_direction.json` & `00_master_direction.md` (**Leader Director's Single Source of Truth**: per-scene adegan, actor count, outfits/headgear/accessories, surrounding FG/MG/BG assets, concrete ongoing actor activities, and explicit instructions for Agents `01`–`07`), validated via `validate_master_direction()`.
   - `01_research_facts.md`, `02_script_narration.md`, `03_elevenlabs_vo_prompt.md`, `04_beat_sheet_timeline.json`, `05_shot_list_and_camera.md`, `06_asset_character_manifest.md`, `07_sfx_music_cue_sheet.md`, `08_qa_checklist.md`.
2. **Research & Script + Pre-VO Frame Timing (`01-reference-measurer` & `02-story-script-director`)**: Gather verified facts, write the `@RicksClips3000` paradox-hook narration, run `engine/timing_and_vo.py` (`195 WPM`, `30fps`) so **every line already has exact predicted `startFrame..endFrame` & `heroNounFrame` BEFORE VO audio is generated**, and hand the user ready-to-paste **ElevenLabs v3** (`[tags]`, `[pause]`) + **v2** (`<break>` SSML) scripts.
3. **Post-VO Re-Lock & Captions**: Once ElevenLabs `vo.wav` / `vo.mp3` arrives in `episodes/<slug>/audio/`, run `python engine/timing_and_vo.py --reconcile ...` to snap frame timings to exact audio length and generate word-level `captions.ass`.
4. **Shared Engine Modules (`engine/`) — Use These, Never Reinvent Inline:**
   - `palette_and_shaders.py`: `make_flat_head_mat`, `make_face_decal_mat` (brightness-matched pure-alpha), `make_ink_outline_mat`, `add_solidify_outline` (auto-bakes `(1,1,1)` scale so outlines never squash), `make_window_glow_mat` (shadow-free sky glass), `make_toon_cloth_mat`, `make_glossy_paint_mat`, `setup_blender51_cycles_and_compositor`.
   - `procedural_textures.py`: Universal `make_brick_texture`, `make_wood_plank_texture`, `make_sign_texture`, `make_paper_note_texture`, `make_lcd_texture`, `make_cutting_mat_texture`, `make_tape_strip_texture`, and 17-expression pure-alpha `generate_face_pack` (including `talk_open`, `talk_wide`, `talk_smirk`, `smug_teeth`, `nervous_sweat`, `shock_sweat`, `shout`).
   - `character_rig.py` (`03-character-rig-artist`): Universal `build_ricks_character(char_id, col, outline_mat, spec, face_pack)` (bold `0.68` face patch) + `add_walk_cycle` (zero floor sliding), `add_action_loop` (`paint_wall`, `rattle_bars`, `talk_gestures`, `nod_listen`), `add_pose_sequence` (15 articulated knee/elbow poses), `add_wav_lip_sync` (real `vo.wav` RMS mouth-flaps + speech head-nods), and `add_auto_blinks`.
   - `world_primitives.py` (`04-world-texture-artist`): `make_uv_plane`, `make_uv_box`, `make_labeled_can`, and `build_wall_with_window_cutout` (guarantees physical window opening + unobstructed gobo Spot + optional god-ray).
   - `camera_and_lighting.py` (`05-lighting-camera-director`): `create_continuous_camera`, `keyframe_camera_track` (`AUTO_CLAMPED` zero overshoot), `add_camera_focus_beat` (interactive zoom in/out onto key props/faces), `add_camera_punch_zoom`, `add_camera_impulse`, `add_camera_living_drift`, `set_world_sky`, `attach_audio_vse`.
   - `qa_auditor.py` (`07-visual-qa-judge`): Strict 15-Gate `run_zero_render_qa(..., strict=True)` catching unpacked images, missing VSE audio, static characters, **frozen character faces**, **missing lip-sync frames**, **flat camera zoom (`lensRangeMm < 10mm`)**, **camera wall collisions**, **blocked window gobo lights**, **non-uniform Solidify scales**, EEVEE-only `ShaderToRGB` nodes, early face hook, milky-haze glare, furniture collisions, and offscreen anchors.
   - `colab_packager.py`, `colab_render.py`, `timing_and_vo.py`, `new_episode.py`: Pre-VO timing + dual ElevenLabs v3/v2 scripts + ASS caption generator + automatic `out/colab_upload/<slug>/` staging.
5. **Episode Builder (`episodes/<slug>/build_<slug>.py`)** (`04-world-texture-artist`): Assembles connected 3D zones, animates props & cast, packs textures, attaches VSE audio, saves `out/colab_upload/<slug>/<slug>_colab.blend`, writes `qa_telemetry.json`.
6. **Colab Staging (`06-caption-audio-finisher`) & 9/10 Visual QA Gate (`07-visual-qa-judge`)**: Stage ONLY `<slug>_colab.blend`, `colab_render.py`, `vo*.wav`, `captions*.ass`, and `render_<slug>_colab.ipynb`, render 8 QA stills (~10s), iterate to `>= 9/10`, then full `30fps` MP4 export.
