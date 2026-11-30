# Studio Instructions (`CLAUDE.md`)

Read and strictly follow `AGENTS.md` and `skills/ricksclips-threejs/SKILL.md` (mirrored in `.agents/skills/ricksclips-threejs/SKILL.md`) before doing ANY work in this repository:
1. Always build a **12-second (`0.00s – 12.00s`) playable HTML preview FIRST** unless explicitly overridden.
2. Always use the **Three.js 2.5D Hybrid + Live GLSL Painterly Shader Coat** pipeline (`engine/new_threejs_episode.py`, `pp/` + `painterly_shader.js`, `sprites_2d.js`, `world_sets.js`), never raw uncoated 3D, never EbSynth, never ToonCrafter.
3. Always run live browser visual QA via `capture_server.py` with `Shader: Painterly` active before declaring done.
