# Agent 05 — Lighting & Camera Director

## Owns
- `engine/camera_and_lighting.py` and `engine/palette_and_shaders.py`.

## Responsibilities
1. Choreograph continuous `MainCamera` + `MainCamera_Target` Bezier (`AUTO_CLAMPED`) paths: travel -> settle/hold on key nouns, reactive focal-length zoom-in/out beats (`add_camera_punch_zoom`, `>= 6–8mm` range), and damped micro-impulses (`add_camera_impulse`) on impacts — never leave actors half-cropped or let foreground heads photobomb prop close-ups.
2. Configure Cycles physical Depth of Field (`f/2.2–f/3.0` punch-ins, `f/4.2` medium, `f/6.5–f/8.0` wide) focused dynamically on `MainCamera_Target`.
3. Light scenes to match reference luma targets (`~84` moody prison, `~114` warm paint shop, `~157` macro workbench) using cool ambient fills, sharp warm window sun gobos (no milky haze `add_godray=False`), and Blender 5.1 `FOG_GLOW` Glare (`Threshold >= 2.4`).
