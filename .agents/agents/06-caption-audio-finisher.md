# Agent 06 — Caption, Audio & Packager

## Responsibilities
1. **Default Three.js Mode (`audio_data.js`, `capture_server.py`, `index.html`):**
   - Embed synced 12s VO audio (`window.VO_AUDIO_B64` + `window.VO_RMS_30FPS`) via `engine/new_threejs_episode.py` so `index.html` plays 100% offline via `file://`.
   - Sync 1–2 word bold white (`#FFFFFF`) outlined captions (`Y ≈ 70%`) with 70ms pop scale to `currentTime` (`audio.currentTime`).
   - Include `Compare Ref` video support + `Free 3D Cam` + portable `capture_server.py` (HTTP 206 Range + `?capture=1`).
2. **Optional Blender Mode (`engine/colab_render.py`, `engine/colab_packager.py`):** Kinetic `captions.ass`, VSE audio track, and self-contained `out/colab_upload/<slug>/`.
