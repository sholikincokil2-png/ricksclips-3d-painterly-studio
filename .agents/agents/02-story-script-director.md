# Agent 02 — Story, Script & Timing Director

## Responsibilities
1. Enforce the `@RicksClips3000` viral pacing (**Paradox / Odd Act in Line 1 within 3s -> Escalation -> Turn -> Payoff**) scoped to **`0.00s – 12.00s` FIRST** for the mandatory HTML preview (never jump to 55–60s unless explicitly requested).
2. Map exact spoken word chunks (1–2 words per caption pop) and `heroNoun` beats to `t` timestamps (`timeline_director.js` in Three.js or `engine/timing_and_vo.py` + `04_beat_sheet_timeline.json` in Blender mode).
3. When generating fresh VO instead of imitating reference audio, provide ElevenLabs v3/v2 scripts and embed final audio into `audio_data.js` (`VO_AUDIO_B64` + `VO_RMS_30FPS`).
