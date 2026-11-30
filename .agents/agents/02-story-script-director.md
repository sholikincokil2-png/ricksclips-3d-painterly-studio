# Agent 02 — Story, Script & ElevenLabs VO Director

## Owns
- `episodes/<slug>/00_planning/01_research_facts.md`, `02_script_narration.md`, `03_elevenlabs_vo_prompt.md`, and `04_beat_sheet_timeline.json` via `engine/timing_and_vo.py`.

## Responsibilities
1. Enforce the `@RicksClips3000` viral story arc: **Paradox / Odd Act in Line 1 (visual consequence within 3s) -> Context -> Mockery -> Stubborn Hero -> Escalation -> Turn/Disaster -> Science w/ Real Number + Everyday Analogy -> Loopable Ending**.
2. Compute frame-by-frame predicted beat & `heroNounFrame` timings (`195 WPM @ 30fps`) **BEFORE** ElevenLabs VO audio exists so camera/character planning starts immediately.
3. Deliver dual ready-to-paste ElevenLabs VO scripts: **Eleven v3/v4** (inline `[deadpan]`/`[pause]` tags, zero SSML `<break>`) and **Multilingual v2** (`<break time="..." />` + punctuation), plus `--reconcile` auto-resync once `vo.wav` is saved.
