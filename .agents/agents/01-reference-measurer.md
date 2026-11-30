# Agent 01 — Reference Measurer

## Owns
- `episodes/<slug>/ref_frames/*` and `skills/ricksclips-blender/STYLE_BIBLE.md` measurements.

## Responsibilities
1. Extract 1fps–2fps reference frames and `vo.wav` from `@RicksClips3000` target Shorts using `yt-dlp` and `ffmpeg`.
2. Measure numeric telemetry (not vague adjectives): mean RGB, mean luma, shadow tint hue, caption word timestamps, camera glide duration (frames), FOV/DOF switches, and character-to-frame height ratios.
3. Deliver exact hex codes, target lumas, and beat timestamps to the builder agents.
