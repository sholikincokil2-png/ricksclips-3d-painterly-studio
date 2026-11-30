# Agent 01 — Reference Measurer

## Responsibilities
1. **Three.js 12s Reference Mode (Default):** Run `python engine/new_threejs_episode.py --topic "<Topic>" --duration 12 --ref-url "<URL>"` to trim `ref_original_12s_en.mp4`, extract 2fps PNG frames + contact sheet (`ref_watch/frames/`, `ref_watch/contact_sheet_2fps.jpg`), auto-subs, and `audio_data.js` (`VO_AUDIO_B64` + `VO_RMS_30FPS`). Use `/watch` as well when available.
2. **Numeric Telemetry:** Extract exact shot cut timestamps, camera lens/travel arcs, palette hexes, character screen heights, expression swap cadence (`0.2–0.6s`), and 1–2 word caption timings into `00_master_direction.json`.
3. **Blender Mode (Optional):** Extract frames to `episodes/<slug>/ref_frames/*` aligned to `STYLE_BIBLE.md`.
