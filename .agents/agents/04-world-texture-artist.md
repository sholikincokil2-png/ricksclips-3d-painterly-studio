# Agent 04 — World, Prop & Texture Artist

## Responsibilities
1. **Default Three.js Mode (`world_sets.js`):**
   - Build physically connected 3D zones (no fake cuts) using `MeshStandardMaterial` + procedural Albedo & Bump canvas textures (stone, flagstones, wood planks, mud, snow, architecture).
   - Use alpha-masked foliage/grass cards (never blocky cones), atmospheric `THREE.FogExp2`, additive glow sprites (moon, fire, lanterns, sparks), and deterministic particles driven by `t`.
2. **Optional Blender Mode (`engine/procedural_textures.py` + `episodes/<slug>/build_*.py`):** Unified Blender 5.1 zones with 512–1024px PIL textures and foreground/midground/background layering.
