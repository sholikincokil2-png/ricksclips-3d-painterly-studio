# ElevenLabs VO Script & Pre-VO Frame-by-Frame Timing

- **Target Voice Archetype:** Deadpan American Male Storyteller (clear, dry, mid-low chest tone, conversational fast)
- **Estimated Duration:** `45.808s` (`1374` frames @ `30fps`)
- **Pacing Target:** `195.0 WPM` (`144` words total, zero dead air)
- **Recommended ElevenLabs Settings:** `Speed = 1.12x`, `Stability = 0.38–0.45` (expressive without drifting), `Similarity = 0.80`, `Style = 0.15`

---

## Option A — Eleven v3 / v4 Ready-to-Paste Prompt (Uses Audio Tags, NO SSML)
```text
[deadpan] This Swiss prison painted its toughest cells pink, and guards swore furious inmates calmed down in fifteen minutes.
[flatly] In 2006, Zurich's Pfaeffikon prison rolled out Cool Down Pink, inspired by a 1979 Seattle Navy holding-cell test.
[sarcastically] One furious inmate stepped inside, glared at the pastel wall, and scoffed, 'What is this, a little girl's bedroom?' [pause]
[deliberate] The warden didn't blink. He clicked his stopwatch, locked the steel door, and waited.
[rushed] The inmate rattled the bars, then fifteen minutes later went dead silent. Soon, ten Swiss prisons painted thirty cells pink.
[excited] Guards called it mind control—until Swiss psychologists ran a real trial and proved the pink paint did nothing. [long pause]
[calmly] You see, their 2014 study measured zero drop in aggression. Like a quiet timeout corner, isolation cooled inmates down—not pink.
[deadpan] Worse, staring at pink too long actually raised irritation—which makes it hilarious that...
```

## Option B — Multilingual v2 / Flash v2.5 Prompt (Uses SSML `<break>`, NO `[tags]`)
```text
This Swiss prison painted its toughest cells pink, and guards swore furious inmates calmed down in fifteen minutes.
In 2006, Zurich's Pfaeffikon prison rolled out Cool Down Pink, inspired by a 1979 Seattle Navy holding-cell test.
One furious inmate stepped inside, glared at the pastel wall, and scoffed, 'What is this, a little girl's bedroom?' <break time="0.30s" />
The warden didn't blink. He clicked his stopwatch, locked the steel door, and waited.
The inmate rattled the bars, then fifteen minutes later went dead silent. Soon, ten Swiss prisons painted thirty cells pink.
Guards called it mind control—until Swiss psychologists ran a real trial and proved the pink paint did nothing. <break time="0.45s" />
You see, their 2014 study measured zero drop in aggression. Like a quiet timeout corner, isolation cooled inmates down—not pink.
Worse, staring at pink too long actually raised irritation—which makes it hilarious that...
```

---

## Frame-by-Frame Timing Breakdown (Pre-VO `@ 30fps`)
Use `heroNounFrame` to land the camera push-in / prop reveal within ±2 frames of the spoken noun.

| Beat | Frames (`30fps`) | Noun Hit | Tone Tag | Spoken Line | Camera / Motion Cue |
|---|---|---|---|---|---|
| B01_HOOK | `1–171` (171f) | `f.68` (`pink`) | `[deadpan]` | This Swiss prison painted its toughest cells pink, and guards swore furious inmates calmed down in fifteen minutes. | Establishing 28mm crane-down from barred high window into medium hero shot (f/4.2); warden face visible by f.24 |
| B02_CONTEXT | `172–341` (170f) | `f.239` (`Cool`) | `[flatly]` | In 2006, Zurich's Pfaeffikon prison rolled out Cool Down Pink, inspired by a 1979 Seattle Navy holding-cell test. | Smooth 22f lateral glide (32mm, f/2.8) onto pinned Cool Down Pink swatch card & 1979 Seattle spec clipboard on cell wall |
| B03_MOCKERY | `342–535` (194f) | `f.520` (`bedroom`) | `[sarcastically]` | One furious inmate stepped inside, glared at the pastel wall, and scoffed, 'What is this, a little girl's bedroom?' | Whip-glide pan (18f, 30mm, f/3.2) to doorway framing inmate stepping in and pointing mockingly at pink bunk |
| B04_HERO_REPLY | `536–669` (134f) | `f.603` (`stopwatch`) | `[deliberate]` | The warden didn't blink. He clicked his stopwatch, locked the steel door, and waited. | Zero-cut pass-through glide (26f, 28mm, f/3.5) out of Zone A doorway into sunlit Zone B observation corridor |
| B05_ESCALATION | `670–858` (189f) | `f.829` (`thirty`) | `[rushed]` | The inmate rattled the bars, then fifteen minutes later went dead silent. Soon, ten Swiss prisons painted thirty cells pink. | Creeping push-in (0.32%/f, 34mm, f/3.0) through cell bars as lighting shifts warm, sweeping toward Swiss prison map board |
| B06_DISASTER | `859–1047` (189f) | `f.1027` (`nothing`) | `[excited]` | Guards called it mind control—until Swiss psychologists ran a real trial and proved the pink paint did nothing. | Snap push-in (12f, 26mm, f/2.8) + 4-degree dutch tilt as researcher stamps big red '0% EFFECT' across warden's clipboard |
| B07_SCIENCE | `1048–1245` (198f) | `f.1195` (`isolation`) | `[calmly]` | You see, their 2014 study measured zero drop in aggression. Like a quiet timeout corner, isolation cooled inmates down—not pink. | Overhead / macro transition glide (24f, 38mm, f/2.2 shallow DOF) into bright Zone C Basel psychology lab desk |
| B08_LOOP | `1246–1374` (129f) | `f.1328` (`irritation`) | `[deadpan]` | Worse, staring at pink too long actually raised irritation—which makes it hilarious that... | Fast whip-pull zoom back across Zone C desk to match Zone A opening framing for seamless endless loop |

---

## Post-VO Sync Workflow
Once ElevenLabs outputs `vo.wav` or `vo.mp3`, save it under `audio/vo.wav` (or `audio/vo.mp3`) and run:
```powershell
python engine/timing_and_vo.py --reconcile episodes/2026-11-29_swiss-pink-prison-cells/00_planning/04_beat_sheet_timeline.json episodes/2026-11-29_swiss-pink-prison-cells/audio/vo.wav
```
This scales every beat's frame range proportionally to the real audio duration (`ffprobe`/`wave`) and writes `vo_synced_timeline.json`.
