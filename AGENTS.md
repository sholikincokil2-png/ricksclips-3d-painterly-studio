# RicksClips3000 2.5D Painterly & Blender 5.1 Studio (`AGENTS.md`)

Studio produksi animasi vertikal **9:16 (`@RicksClips3000` style)** dengan arsitektur utama **Three.js 2.5D Hybrid + Live GLSL Painterly Shader** (`skills/ricksclips-threejs/SKILL.md`) dan jalur opsional **Blender 5.1.2 + Google Colab GPU** (`skills/ricksclips-blender/SKILL.md`).

## 1. MANDATORY STUDIO LAWS (READ FIRST — APPLY TO EVERY EPISODE)
1. **MANDATORY 12-SECOND HTML PREVIEW FIRST (`0.00s – 12.00s`):**
   - **NEVER** build or render a full-duration (55–60s) video on the first pass unless the user explicitly overrides this rule.
   - Every new episode MUST start as a playable **12-second (`0.00s – 12.00s`) 9:16 interactive HTML preview** in its own isolated folder `out/<yyyy-mm-dd>_<slug>_threejs/index.html` (scaffolded via `python engine/new_threejs_episode.py --topic "<Topic>" [--ref-url "<URL>"]`) so the user can review pacing, acting, camera, and shader look immediately before approving full duration.
2. **MANDATORY THREE.JS 2.5D HYBRID + LIVE GLSL PAINTERLY SHADER COAT (DEFAULT PIPELINE):**
   - **NEVER** deliver raw uncoated 3D primitives (`Raw 3D` only) as the default view.
   - Every Three.js episode MUST follow `skills/ricksclips-threejs/SKILL.md` and clone the canonical template (`out/2026-11-29_samurai-flying-thunder_threejs/`):
     - **3D Base World (`world_sets.js`):** PBR `MeshStandardMaterial` + bump maps + `PCFSoftShadowMap` + atmospheric `FogExp2` + alpha-masked foliage + volumetric glow sprites + connected continuous 3D camera travel/pull-out (no fake cuts).
     - **2D Hand-Drawn `12fps` Flipbook Characters (`sprites_2d.js`):** Curved rubber-hose limbs with feet, thick brush-ink outlines, smear arcs, and rapid `0.2–0.6s` facial expression swaps quantized at `12fps` (*on twos*) inside the 60fps 3D world.
     - **Live GLSL Painterly Post-Processing Coat (`pp/` UMD `EffectComposer` + `painterly_shader.js`):** Kuwahara painterly brush filter + ink-protect + Sobel ink contours + warm highlight lift + `12fps` canvas grain active **BY DEFAULT** (`Shader: Painterly`, with toggle to `Shader: Raw 3D`).
     - **100% Offline `file://` Ready:** Local UMD `three.min.js` + local `pp/` postprocessing scripts + embedded Base64 VO & 30fps RMS (`audio_data.js`).
     - **Forbidden Shortcuts:** Do **NOT** use EbSynth (causes texture smearing/bleeding on motion) and do **NOT** use ToonCrafter (ignores 3D camera motion and requires heavy Colab VRAM).
3. **Mandatory Live Browser Visual QA:**
   - Before declaring any episode done, serve it locally (`capture_server.py` with HTTP 206 Range support), open `index.html` in a real browser, verify **0 JS/WebGL console errors**, verify live playback advances, and visually inspect screenshots across all major beats in `Shader: Painterly` mode. Fix any framing/occlusion/shader defects before delivery.
4. **Zero Local Blender Rendering (`Intel HD 4000`):**
   - If the user specifically requests the Blender + Colab pipeline, never invoke `bpy.ops.render.render` locally. Local Blender 5.1.2 runs strictly in `-b` headless mode to build `.blend` scenes (Blender 5.1 API safe: `scene.compositing_node_group`, slotted channelbags, no `ShaderNodeShaderToRGB`), pack textures (`bpy.ops.file.pack_all()`), pass **15-Gate Zero-Render QA**, and stage clean uploads in `out/colab_upload/<episode-slug>/`.
5. **Isolated Per-Topic Folders:**
   - Never overwrite prior episodes. Always create `out/<yyyy-mm-dd>_<slug>_threejs/` (Three.js) or `episodes/<yyyy-mm-dd>_<slug>/` (Blender).

## 2. Studio Hierarchy — 1 Leader Director + 7 File-Owned Specialists
0. **`00-leader-director` (Showrunner / Orchestrator)** — Owns `00_master_direction.json` & `.md`, enforces the 12-second preview law and routes QA fixes.
1. `01-reference-measurer` — Reference extraction via `/watch` + `skills/ricksclips-blender/STYLE_BIBLE.md`
2. `02-story-script-director` — Planning, timing, VO scripts (`engine/timing_and_vo.py`)
3. `03-character-rig-artist` — `sprites_2d.js` (2D 12fps flipbook) / `engine/character_rig.py`
4. `04-world-texture-artist` — `world_sets.js` (PBR 3D worlds) / `engine/procedural_textures.py`
5. `05-lighting-camera-director` — `painterly_shader.js`, `timeline_director.js` / `engine/camera_and_lighting.py`
6. `06-caption-audio-finisher` — `audio_data.js`, captions, `capture_server.py` / `engine/colab_packager.py`
7. `07-visual-qa-judge` — Live WebGL2 browser screenshot QA & `engine/qa_auditor.py`
