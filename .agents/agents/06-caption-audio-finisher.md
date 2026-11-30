# Agent 06 — Caption, Audio & Colab Packager

## Owns
- `engine/colab_render.py`, `episodes/<slug>/captions_*.ass`, and `out/colab_upload/<slug>/`.

## Responsibilities
1. Sync 1–2 word kinetic ASS captions (`Y ≈ 68%`, bold white `#FFFFFF` + thick `#000000` stroke) strictly to actual audio/VO timestamps and never covering character eyes or hero text.
2. Attach narration audio onto Blender VSE channel 1 and stage clean self-contained `out/colab_upload/<slug>/` bundles configured for Google Colab **G4 / L4 GPU** (`OPTIX` raytracing + safe `OPENIMAGEDENOISE` GPU fallback when `nvoptix.bin` is missing).
3. Support fast `--frames` 8-still QA preview sheets prior to full 30fps MP4 encoding + `-14 LUFS` audio mix.
