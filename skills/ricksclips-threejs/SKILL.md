---
name: ricksclips-threejs
description: Build playable 60fps 9:16 @RicksClips3000-style 2.5D animated shorts in standalone offline Three.js HTML (WebGL2) using a 3D PBR base world coated with a live GLSL Painterly + Sobel Ink + Paper-Grain shader (EffectComposer), 2D hand-drawn 12fps flipbook characters (rubber-hose limbs + smear frames + rapid expression swaps), synced Base64 VO + word captions, Free 3D Cam, and Compare Ref. Default to a 12-second (0-12s) HTML preview first before full duration.
---

# RicksClips3000 Three.js 2.5D Hybrid + Live GLSL Painterly Shader Skill

Canonical reference template: `out/2026-11-29_samurai-flying-thunder_threejs/` (`index.html`, `painterly_shader.js`, `pp/`, `sprites_2d.js`, `textures_and_rig.js`, `world_sets.js`, `timeline_director.js`, `audio_data.js`, `three.min.js`, `capture_server.py`).

## 0. Fast Episode Scaffold & Reference Extraction
Run the portable bootstrapper first for every new Three.js episode (works even without `/watch`):
```powershell
python engine/new_threejs_episode.py --topic "<Topic>" --duration 12 --ref-url "<YouTube_URL>"
```
This automatically creates `out/<yyyy-mm-dd>_<slug>_threejs/`, copies local `three.min.js`, `pp/`, `painterly_shader.js`, portable `capture_server.py`, and pre-wired `index.html` (`EffectComposer` + `Shader: Painterly` default), trims `ref_original_12s_en.mp4`, extracts 2fps PNG frames + contact sheet + VTT subs in `ref_watch/`, generates `audio_data.js` (`VO_AUDIO_B64` + `VO_RMS_30FPS`), and writes `00_master_direction.json`. Use `--audio <file>` instead of `--ref-url` for original scripts.

## 1. Mandatory Production Rules
1. **12-Second Preview First (`0.00s – 12.00s`):** Always build and verify the first **12 seconds** as a playable HTML preview before extending to full 55–60s duration (unless the user explicitly requests full duration immediately).
2. **3D Base + Live GLSL Painterly Shader Coat (Default Mode):**
   - Three.js provides the **3D base models, continuous camera motion, PBR lighting, soft shadows, and atmospheric fog**.
   - **Never** leave the default view as raw uncoated 3D (`Raw 3D`). Always coat the rendered scene in real-time via `THREE.EffectComposer` + `painterly_shader.js` (`Shader: Painterly` active by default, toggleable to `Shader: Raw 3D`).
   - **Do NOT use EbSynth** (bleeds/smears textures on moving characters) and **do NOT use ToonCrafter** (ignores 3D camera trajectories and needs heavy Colab GPU).
3. **Isolated Per-Episode Folder (`out/<yyyy-mm-dd>_<slug>_threejs/`):**
   - Copy local UMD `three.min.js` (`r147`) and local `pp/` (`CopyShader.js`, `Pass.js`, `ShaderPass.js`, `RenderPass.js`, `EffectComposer.js`) from `out/2026-11-29_samurai-flying-thunder_threejs/` so double-clicking `index.html` via `file://` works **100% offline with zero CORS errors**.
   - Embed VO audio in `audio_data.js` as `window.VO_AUDIO_B64 = "data:audio/mpeg;base64,..."` + `window.VO_RMS_30FPS = [...]`.

## 2. Architecture Breakdown (Copy from Canonical Template)
1. **`painterly_shader.js` (Live GLSL Coat, 60fps Local, 0 GPU Cloud):**
   - 4-quadrant **Kuwahara painterly filter** (`radius = 2`) turns smooth 3D gradients into crisp brush-painted strokes with zero temporal bleeding.
   - **Ink-Protect mask** (`smoothstep(0.06, 0.24, luma)`) preserves razor-sharp dark character outlines and eyes.
   - **Sobel Ink Contour pass** reinforces edges on 3D architecture/props (stones, wood, tents, lanterns).
   - **Warm Highlight Lift + `12fps` Paper/Canvas Grain + Subtle Vignette** unifies the 2D characters and 3D PBR world into one cohesive film look.
2. **`sprites_2d.js` (2D Hand-Drawn `12fps` Flipbook Characters):**
   - Render characters on crisp `512×680+` 2D Canvas billboard planes quantized at **`12fps` (`Math.floor(t * 12)`)** inside the 60fps 3D world, with grounded contact shadow blobs underneath.
   - Draw **curved rubber-hose stick limbs with little horizontal feet**, **variable-weight thick ink outlines (`#161214`)**, **warm-gray crescent face shading**, **2D comic smear arcs** on fast swings/throws, **glossy cyan sweat drops & 4 pulsing shock lines** on panic beats, and **rapid `0.2–0.6s` expression swaps**.
3. **`world_sets.js` (PBR Cinematic 3D World):**
   - Enable `renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;`, `ACESFilmicToneMapping`, `toneMappingExposure = 0.90–0.94`, and outdoor `THREE.FogExp2(...)` (cleared indoors).
   - Use `MeshStandardMaterial` with procedural Albedo + Bump maps (granite stones, flagstones, wood, carpet, dirt), **alpha-masked feathery grass/reed cards** (never blocky cones), volumetric additive glow sprites (moon, fire, lantern, windows), and rising smoke/ember particles.
   - Connect adjacent zones physically so camera fly-overs / pull-outs are continuous 3D motion without fake cuts.
4. **`timeline_director.js` (Deterministic `evaluate(t)`):**
   - Every camera pose, character flipbook state, prop position, particle, fog state, and word caption is a pure function of `t` (locked to `audio.currentTime` while playing) so scrubbing is 100% exact.

## 3. Mandatory Live Browser Visual QA
1. Serve `<outDir>` locally via `capture_server.py` (supports HTTP `206` Byte-Range for smooth `<video>` seeking in `Compare Ref`).
2. Open `index.html` in the browser with **`Shader: Painterly`** active, verify **0 JS/WebGL console errors** and smooth live playback.
3. Visually inspect screenshots across all major beats (`0.05s`, mid-shots, transitions, climax), fix any occlusion/framing/shader issue, and re-verify before delivery.
