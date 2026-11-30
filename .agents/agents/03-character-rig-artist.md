# Agent 03 — Character Rig & Animation Artist

## Owns
- `engine/character_rig.py` and character face decal definitions in `engine/procedural_textures.py`.

## Responsibilities
1. Build RicksClips-proportioned 3D characters: crisp `#FFFFFF` oval heads (`~3.5` head-heights tall), Solidify `#1A1416` inverted-hull ink outlines, flush-curved 2D face decals with 17 expressions (`smug_teeth`, `nervous_sweat`, `shock_sweat`, `shout`, `talk_open`, `talk_wide`, `talk_smirk`, etc.), matte pill torsos with rim highlight + role accessories, and articulated `#1F1418` noodle limbs with knee/elbow joints.
2. Animate every character per narration beat using `add_pose_sequence()` (bent knees/hips, landing settle, clean holds — no robotic continuous wobble) and `add_lip_sync()` during character speech/dubbing/reaction windows, with `add_auto_blinks()` strictly outside speech and hero punchlines.
