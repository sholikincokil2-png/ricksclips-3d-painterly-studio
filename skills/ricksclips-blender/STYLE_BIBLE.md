# RicksClips3000 Blender 5.1 Studio — Numeric Style Bible (v2 Overhaul)

Synthesized from direct frame measurements of `@RicksClips3000` (`HxqtHI62otM`) plus **8 analyzed YouTube production breakdowns** (`AI with CB` x3: `nBMbi-mf_a8`, `SUwjrFwmYbE`, `22bcsjYrqQc`; `Version Six`: `Vjdgm0IPBAw`; `Mr omi` x2: `OtbLL6OBNE4`, `_fIoJ_ywGfY`; `Saidox AI Flow`: `Lq6LL0zBb1w`; `The Wealthy AI`: `rzxeaKXTiQA`) and open-source repos (`mromidev/claude-animated-shorts`, `thuann-vn/claude-3d-animated-shorts`).

## 1. Lighting, Shadow Coverage & Anti-Haze Law (`Version Six`, `Saidox`, `Mr omi`)
- **Aspect & Grade:** `1080x1920` (or fast `720x1280` -> `1080x1920` Lanczos upscale), `30 fps`, `AgX - Medium High Contrast`, **`exposure = 0.0`** (never burn brick/wood albedos to white in direct sun).
- **Shadow Coverage ~23%:** Rooms and streets MUST cast real long shadows across floors/tables (`build_wall_with_window_cutout`); never flood-light everything flat at one level. Shadows are deep cool blue-slate (`#162838`) or sunset violet (`#2E2650`), NEVER pure black `#000000` and NEVER muddy brown.
- **Zero Milky Haze:** Blender 5.1 `CompositorNodeGlare` (`Fog Glow`) MUST use **`Threshold >= 2.4`** (`Strength ~0.28`) so ONLY HDR windows (`Strength = 9+`) and lamps bloom — white character heads NEVER get fuzzy white halos.
- **Measured Reference Luma Targets (`HxqtHI62otM`):**
  - Cool Moody Prison Interior: `meanLuma ~84` (`meanRGB [63, 90, 106]`)
  - Warm Sunlit Indoor Shop: `meanLuma ~114` (`meanRGB [112, 115, 112]`)
  - Bright Overhead Macro Desk: `meanLuma ~157` (`meanRGB [152, 160, 149]`)
- **Cycles Light-Tree Speed Law (`Mr omi`):** Call `disable_light_tree_emission(mat)` (`emission_sampling = 'NONE'`) on all non-lighting emissive meshes (outlines, heads, god-rays, dust motes, decals) for ~2x faster GPU renders with zero visual loss.

## 2. Character Silhouette, Brush Outline & Wedge Eyebrow Spec (`Version Six`, `thuann-vn`)
- **Proportions (`~3.5 head-heights`):** Big round/oval head (`R=0.315`, ~1/3 visual weight), capsule pill torso, ultra-thin dark noodle limbs (`radius=0.025m`).
- **Variable-Width Brush Outline (`add_brush_outline`):** 34/38 measured `@RicksClips3000` heads have a **thick bottom-right, thin top-left** brush-like ink stroke (`#1A1416`, never pure black, uniform uniform-baked mesh scale `(1,1,1)`).
- **Spherical Warm-Gray Face Shading (`make_flat_head_mat`):** Center stays pure crisp white `#FFFFFF`, bottom edge falls off softly into **warm gray `#DCD7D2`** (NEVER a flat white disc, NEVER purple shade, NEVER darkened by crowd AO).
- **Tapered Wedge Eyebrows (`procedural_textures.py`):** Every eyebrow is a heavy tapered polygon wedge narrowing to a crisp outer point — never flat uniform lines. Pure-alpha RGBA decals (`make_face_decal_mat`) matched 1:1 to `FlatWhiteHead` brightness.

## 3. Film Grammar, Motion, Lip-Sync & 15-Gate Automated QA (`AI with CB`, `Bookshelf`, `@RicksClips3000` Shorts)
- **Early Face Hook:** First character face MUST appear inside frame within the **first 2.0 seconds (`<= frame 60`)**.
- **Interactive Camera (Travel -> Settle -> Punch-In):** Wide lens (`28–36mm`) close to actors; camera glides cleanly without hard cuts (`AUTO_CLAMPED` Bezier, low 3rd-derivative jerk), lands calmly on the hero noun, and executes reactive focal-length zoom-ins/outs (`add_camera_punch_zoom`, `>= 6–8mm` lens range) plus micro-impulses (`add_camera_impulse`) on physical impacts — NEVER keep a character half-cropped at the frame edge or photobombing a prop close-up.
- **Articulated Acting & Beat Holds:** Use `add_pose_sequence()` with bent knees/hips (`hipL/R`, `kneeL/R`), clean elbow bends (`armR` outward = `-Y`, `armL` outward = `+Y`), and a subtle `-0.022m` landing settle, then **hold cleanly** (NO constant robotic sine-wobble). Every speaking/reacting character changes pose on narrative beats (`>= 4` poses per scene).
- **Dynamic Expressions & Lip-Sync Dubbing:** Switch facial expressions per emotional beat (including `smug_teeth`, `nervous_sweat`, `shock_sweat`, `shout`), and call `add_lip_sync()` whenever narration quotes, implies speech, or focuses on an explaining/reacting actor (`talk_open`, `talk_wide`, `talk_smirk`). **NEVER blink within ±10 frames of `heroNounFrame` or inside `speech_windows`**.
- **Audio Layering:** Always pair `vo.wav` with beat-synced SFX (`07_sfx_music_cue_sheet.md`) and subtle background music under narration.
- **15-Gate Strict Verification (`engine/qa_auditor.py`):** Every `.blend` MUST pass all 15 zero-render checks (`unpacked=0`, `vse>=1`, `static=[]`, `frozenFaces=[]`, `talkSample>0`, `lensRng>=6mm`, `wallHits=0`, `blockedLights=0`, `badSolidify=0`, `eeveeNodes=0`, `offscreen=[]`, `earlyFace=True`, `glareThr>=2.0`, `furnHits=0`, low `maxJerk`), followed by Colab **8-Still Contact Sheet (`>= 9/10`)** before full render + `09_youtube_metadata.md` delivery.

## 4. Direct Frame-by-Frame `@RicksClips3000` Validation (`7dGWuCeZ8Ic` + `R-mWVMM-LAs` Three.js 2.5D Painterly Parity)
Validated via storyboard extraction and canonical live WebGL2 Painterly template (`out/2026-11-29_samurai-flying-thunder_threejs/`, see `skills/ricksclips-threejs/SKILL.md`; legacy prototype in `out/ricksclips_threejs_replica/`):
- **Expressive Silhouette & Squash-Stretch:** Chubby orange/wardrobe egg torso (`1.12 × 1.08 × 0.84`) with thin dark stick limbs (`radius ~0.026`), big white head + dark hair cap + pointy cowlick tuft, crisp inverted-hull ink outlines (`#161414`), exaggerated squash-and-stretch (`scaleY 0.70–1.24`), and 3D morph gags (e.g., inflating 3D puffed cheeks during strain beats).
- **Rapid Beat Swaps (`0.2–0.6s`):** Swap bold high-contrast expressions on every physical or narrative beat (8–11 distinct face textures) paired with 3D debris/dust bursts and damped impact camera shakes.
- **True Connected Cutaway Pull-Out:** Build interior hero rooms physically inside the macro cutaway diorama so the camera pulls straight out from interior close-up to the full street + underground strata panorama without a fake cut, keeping deep lower backdrop coverage so sky never leaks at the bottom edge.
- **Anti-Washout Exposure & Live Visual QA:** Keep Three.js toon exposure at `0.88` with balanced lighting (`Ambient ~0.44 + Directional ~0.58`) so rich orange/gold/teal colors never blow out; always verify real screenshots across all shots before delivery.
