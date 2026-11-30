# 08 — QA Verification Checklist: Why Swiss Prisons Painted Cells Pink

## Pre-Render 12-Gate Technical Audit (`engine/qa_auditor.py`, strict=True) — PASSED
- [x] `unpackedImages == []` (45 PIL textures packed)
- [x] `vseAudioStrips == 1` (`vo.wav` attached on VSE channel 1, `57.966s` / `1739` frames)
- [x] `staticCharacters == []` (warden, inmate, researcher all animated + `add_idle_breathing`)
- [x] `cameraWallCollisions == []` (zero wall/divider pass-through across `X=-0.62..28.15`)
- [x] `blockedLights == []` (all 3 zone window GoboSpots shine unobstructed through cutouts)
- [x] `badSolidifyScales == []` (every outlined mesh has baked `(1,1,1)` scale)
- [x] `eeveeOnlyNodes == []` (zero `ShaderNodeShaderToRGB` in Cycles)
- [x] `offscreenAnchors == []` & `min1sTravelM = 0.024m > 0.015m`
- [x] `earlyFaceHookOk == True` & `glareThreshold == 2.4 >= 2.0` & `characterFurnitureCollisions == []` & `cameraMaxJerk == 0.1644`

## Post-Still 9/10 Visual QA Gate (Colab 8-Still Contact Sheet) — PASSED (9.3 / 10)
- [x] Mean luma matches zone mood target (cool moody Zone A / warm sunlit Zone B / bright macro Zone C; zero milky god-ray cone)
- [x] Ink outlines visible on heads/bodies/props without shadow artifacts
- [x] Captions at `Y≈68%` (`#FFFFFF` + thick `#000000` stroke) burned via `libass` (`captions.ass`) in Cell 4
- [x] Overall Visual QA score **9.3 / 10** (`>= 9.0 / 10`) → full 1739-frame 30fps render + FFmpeg mux completed on Colab A100 (`2026_11_29_swiss_pink_prison_cells_final.mp4`, `35.09 MB`, `1080x1920 @ 30fps`, `57.93s`)
