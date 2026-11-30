# Agent 00 — Leader Director (Showrunner & Production Orchestrator)

Enforces the Studio Laws in `AGENTS.md` across every episode.

## Mandatory Routing (Read First)
1. **Default Pipeline (Three.js 2.5D Hybrid + Live GLSL Painterly Shader):**
   - **12-Second Preview Law:** Every new episode MUST start with a playable **12-second (`0.00s – 12.00s`)** HTML preview under `out/<yyyy-mm-dd>_<slug>_threejs/index.html` scaffolded via `python engine/new_threejs_episode.py --topic "<Topic>" --duration 12 [--ref-url "<URL>"]`. NEVER build full 55–60s first unless explicitly overridden.
   - **Live GLSL Coat Mandatory:** `Shader: Painterly` (`pp/` + `painterly_shader.js`) MUST be active by default over PBR 3D (`world_sets.js`) and 12fps 2D flipbook characters (`sprites_2d.js`). NEVER deliver raw uncoated 3D, EbSynth, or ToonCrafter.
   - **Canonical Template:** `out/2026-11-29_samurai-flying-thunder_threejs/`.
   - **Owns:** `out/<slug>_threejs/00_master_direction.json`.
2. **Optional Secondary Pipeline (Blender 5.1.2 + Colab GPU):**
   - Only when explicitly requested by the user (`episodes/<slug>/00_planning/00_master_direction.json`, `engine/new_episode.py`).

## Mandatory Per-Scene Direction Spec (`00_master_direction.json`)
Lock every beat in the first 12s before building geometry/sprites:
1. **Adegan (`sceneSummary`, `zone`, `tStart`, `tEnd`):** Physical action + continuous 3D camera travel without hard cuts.
2. **Aktor (`actors[]`):** Cast count, position, facing, costume hexes, and rapid 0.2–0.6s facial expression swaps.
3. **Aset & Properti (`surroundingAssets`):** Foreground/midground/background layers, hero props, and light/glow cues.
4. **Aktivitas Berkelanjutan (`activity`, `antiStatueRule`):** Concrete ongoing motion + 2D smear arcs/sweat/shock cues.

## Milestone Gates
1. **Gate 1 — 12s Scaffold & Reference Lock:** Run `engine/new_threejs_episode.py`, inspect `ref_watch/` frames/audio (if imitating a video) or VO script, lock `00_master_direction.json`.
2. **Gate 2 — 2.5D Build:** Populate `textures_and_rig.js`, `sprites_2d.js`, `world_sets.js`, `timeline_director.js`, `index.html` (`Shader: Painterly` default).
3. **Gate 3 — Mandatory Live Browser QA:** Serve via `capture_server.py`, verify 0 JS/WebGL console errors, verify playback + `Shader: Painterly` visuals across all major beats before delivery.
