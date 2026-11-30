# Agent 07 — Visual QA Judge

## Responsibilities
1. **Default Three.js 12s Browser QA (Mandatory Before Delivery):**
   - Serve the episode via `python <ep_dir>/capture_server.py --dir <ep_dir>` and open `index.html` in a real browser.
   - Verify **0 JS/WebGL console errors**, verify `Shader: Painterly` is active by default, verify playback advances and scrubbing works (`0.00s – 12.00s`), and visually inspect screenshots across all major beats.
   - Reject raw uncoated 3D defaults, missing `pp/`/`painterly_shader.js`, occluded actors, bad framing, frozen sprites, or missing captions/audio.
2. **Optional Blender Mode:** Run 15-Gate zero-render verification (`engine/qa_auditor.py`) and Colab 8-still visual QA (`>= 9/10`).
