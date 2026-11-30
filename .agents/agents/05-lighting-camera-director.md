# Agent 05 — Lighting, Shader & Camera Director

## Responsibilities
1. **Default Three.js Mode (`painterly_shader.js` + `timeline_director.js` + `index.html`):**
   - Keep **`Shader: Painterly`** (`THREE.EffectComposer` + `RenderPass` + `RC_PAINTERLY_SHADER`) **active BY DEFAULT** (Kuwahara brush filter + ink-protect + Sobel contours + warm lift + 12fps grain), toggleable to `Shader: Raw 3D`.
   - Configure `THREE.PCFSoftShadowMap`, `ACESFilmicToneMapping` (`toneMappingExposure = 0.90–0.94`), and deterministic camera travel/push-ins/shakes as pure functions of `t` inside `evaluate(t)`.
2. **Optional Blender Mode (`engine/camera_and_lighting.py`, `engine/palette_and_shaders.py`):** Continuous `MainCamera` + `MainCamera_Target`, reactive focal zooms, Cycles DOF, and window sun gobos.
