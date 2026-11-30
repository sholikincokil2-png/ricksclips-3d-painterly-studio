"""Pre-VO frame-by-frame timing estimator, ElevenLabs v3/v2 prompt formatter, and audio reconciler."""

import json
import math
import os
import re
import subprocess
import wave


DEFAULT_PAUSE_SEC = {
    "none": 0.0,
    "micro": 0.15,
    "beat": 0.30,
    "pivot": 0.45,
}


def count_words(text: str) -> int:
    clean = re.sub(r"\[[^\]]+\]", " ", text)
    clean = re.sub(r"<[^>]+>", " ", clean)
    return len(re.findall(r"[A-Za-z0-9'-]+", clean))


def estimate_pre_vo_timeline(beats: list, wpm: float = 195.0, fps: int = 30) -> dict:
    """Compute exact frame-by-frame start/end timings per line BEFORE ElevenLabs audio exists.

    Baseline @RicksClips3000 fast narration is 185-210 WPM (~3.1-3.5 words/sec) with zero dead air.
    """
    wps = max(1.0, float(wpm) / 60.0)
    cur_sec = 0.0
    timeline = []

    for idx, b in enumerate(beats, start=1):
        text = b["text"].strip()
        n_words = max(1, count_words(text))
        # Extra slight weight for multi-digit numbers or hyphenated terms
        speech_sec = max(0.45, n_words / wps)
        pause_sec = float(b.get("pauseAfterSec", DEFAULT_PAUSE_SEC.get(b.get("pauseKind", "micro"), 0.15)))

        start_sec = cur_sec
        end_speech_sec = start_sec + speech_sec
        end_sec = end_speech_sec + pause_sec

        start_f = int(round(start_sec * fps)) + 1
        end_speech_f = max(start_f + 2, int(round(end_speech_sec * fps)))
        end_f = max(end_speech_f, int(round(end_sec * fps)))

        # Compute exact predicted frame where heroNoun is spoken
        hero_noun = b.get("heroNoun", "").strip()
        noun_ratio = 0.55
        if hero_noun:
            words_lower = [w.lower().strip(".,!?\"'") for w in text.split()]
            target = hero_noun.lower().split()[0]
            for wi, w in enumerate(words_lower):
                if target in w:
                    noun_ratio = (wi + 0.35) / max(1, len(words_lower))
                    break
        noun_f = min(end_speech_f, max(start_f, start_f + int(round((end_speech_f - start_f) * noun_ratio))))

        timeline.append({
            "beatId": b.get("beatId", f"B{idx:02d}"),
            "zone": b.get("zone", "ZoneA"),
            "text": text,
            "wordCount": n_words,
            "tagV3": b.get("tagV3", "[deadpan]"),
            "heroNoun": hero_noun,
            "heroNounFrame": noun_f,
            "cameraMove": b.get("cameraMove", "creeping push-in (0.25%/f)"),
            "visualAction": b.get("visualAction", ""),
            "sfx": b.get("sfx", ""),
            "startSec": round(start_sec, 3),
            "speechEndSec": round(end_speech_sec, 3),
            "endSec": round(end_sec, 3),
            "pauseAfterSec": round(pause_sec, 3),
            "startFrame": start_f,
            "speechEndFrame": end_speech_f,
            "endFrame": end_f,
            "durationFrames": end_f - start_f + 1,
        })
        cur_sec = end_sec

    total_frames = timeline[-1]["endFrame"] if timeline else 1
    return {
        "fps": fps,
        "targetWpm": wpm,
        "estimatedDurationSec": round(cur_sec, 3),
        "estimatedTotalFrames": total_frames,
        "totalWords": sum(x["wordCount"] for x in timeline),
        "beats": timeline,
    }


def format_elevenlabs_prompts(plan: dict, voice_profile: str = "Deadpan American Male Storyteller") -> str:
    """Render ready-to-paste ElevenLabs v3/v4 and Multilingual v2 prompts + per-frame table."""
    v3_chunks = []
    v2_chunks = []
    rows = []

    for b in plan["beats"]:
        tag = b["tagV3"].strip()
        tag_prefix = f"{tag} " if tag else ""
        pause = b["pauseAfterSec"]

        # Eleven v3: inline audio tags, NO SSML <break> tags
        v3_pause = " [long pause]" if pause >= 0.40 else (" [pause]" if pause >= 0.22 else "")
        v3_chunks.append(f"{tag_prefix}{b['text']}{v3_pause}")

        # Multilingual v2 / Flash v2.5: SSML <break>, no [bracket] tags
        v2_pause = f' <break time="{pause:.2f}s" />' if pause >= 0.18 else ""
        v2_chunks.append(f"{b['text']}{v2_pause}")

        rows.append(
            f"| {b['beatId']} | `{b['startFrame']}–{b['endFrame']}` ({b['durationFrames']}f) "
            f"| `f.{b['heroNounFrame']}` (`{b['heroNoun'] or '-'}`) | `{tag or '-'}` "
            f"| {b['text']} | {b['cameraMove']} |"
        )

    v3_script = "\n".join(v3_chunks)
    v2_script = "\n".join(v2_chunks)

    return "\n".join([
        "# ElevenLabs VO Script & Pre-VO Frame-by-Frame Timing",
        "",
        f"- **Target Voice Archetype:** {voice_profile} (clear, dry, mid-low chest tone, conversational fast)",
        f"- **Estimated Duration:** `{plan['estimatedDurationSec']}s` (`{plan['estimatedTotalFrames']}` frames @ `{plan['fps']}fps`)",
        f"- **Pacing Target:** `{plan['targetWpm']} WPM` (`{plan['totalWords']}` words total, zero dead air)",
        "- **Recommended ElevenLabs Settings:** `Speed = 1.12x`, `Stability = 0.38–0.45` (expressive without drifting), `Similarity = 0.80`, `Style = 0.15`",
        "",
        "---",
        "",
        "## Option A — Eleven v3 / v4 Ready-to-Paste Prompt (Uses Audio Tags, NO SSML)",
        "```text",
        v3_script,
        "```",
        "",
        "## Option B — Multilingual v2 / Flash v2.5 Prompt (Uses SSML `<break>`, NO `[tags]`)",
        "```text",
        v2_script,
        "```",
        "",
        "---",
        "",
        "## Frame-by-Frame Timing Breakdown (Pre-VO `@ 30fps`)",
        "Use `heroNounFrame` to land the camera push-in / prop reveal within ±2 frames of the spoken noun.",
        "",
        "| Beat | Frames (`30fps`) | Noun Hit | Tone Tag | Spoken Line | Camera / Motion Cue |",
        "|---|---|---|---|---|---|",
        *rows,
        "",
        "---",
        "",
        "## Post-VO Sync Workflow",
        "Once ElevenLabs outputs `vo.wav` or `vo.mp3`, save it under `audio/vo.wav` (or `audio/vo.mp3`) and run:",
        "```powershell",
        "python engine/timing_and_vo.py --reconcile <episode_dir>/00_planning/04_beat_sheet_timeline.json <episode_dir>/audio/vo.wav",
        "```",
        "This scales every beat's frame range proportionally to the real audio duration (`ffprobe`/`wave`) and writes `vo_synced_timeline.json`.",
        "",
    ])


def get_audio_duration_sec(audio_path: str) -> float:
    """Measure exact duration of WAV via stdlib wave, falling back to ffprobe for MP3/other."""
    ext = os.path.splitext(audio_path)[1].lower()
    if ext == ".wav":
        with wave.open(audio_path, "rb") as wf:
            return wf.getnframes() / float(wf.getframerate())
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", audio_path],
        capture_output=True, text=True, check=True,
    )
    return float(res.stdout.strip())


def _ass_ts(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60.0
    return f"{h}:{m:02d}:{s:05.2f}"


def generate_ass_captions(plan: dict, out_ass_path: str, max_words: int = 2) -> str:
    """Generate @RicksClips3000 bold white pop-in 1-2 word ASS captions at Y=68%."""
    header = [
        "[Script Info]",
        f"Title: {plan.get('topic', 'RicksClips Short')} Captions",
        "ScriptType: v4.00+",
        "PlayResX: 1080",
        "PlayResY: 1920",
        "WrapStyle: 2",
        "ScaledBorderAndShadow: yes",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: RicksWord,Arial Black,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,9,3,2,40,40,560,1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    events = []
    for b in plan["beats"]:
        clean = re.sub(r"\[[^\]]+\]", "", b["text"]).strip()
        words = clean.split()
        if not words:
            continue
        chunks = [" ".join(words[i:i + max_words]) for i in range(0, len(words), max_words)]
        t0 = float(b["startSec"])
        t1 = float(b.get("speechEndSec", b["endSec"]))
        span = max(0.25, t1 - t0)
        dt = span / len(chunks)
        for ci, ch in enumerate(chunks):
            cs = t0 + ci * dt
            ce = t0 + (ci + 1) * dt
            events.append(
                f"Dialogue: 0,{_ass_ts(cs)},{_ass_ts(ce)},RicksWord,,0,0,0,,{{\\fscx108\\fscy108\\t(0,60,\\fscx100\\fscy100)}}{ch}"
            )
    os.makedirs(os.path.dirname(os.path.abspath(out_ass_path)), exist_ok=True)
    with open(out_ass_path, "w", encoding="utf-8") as fh:
        fh.write("\n".join(header + events) + "\n")
    return out_ass_path


def reconcile_vo_audio(timeline_json: str, audio_path: str, out_json: str = None, out_ass: str = None) -> dict:
    """Scale pre-VO predicted beat frames cleanly to match actual ElevenLabs audio duration."""
    with open(timeline_json, "r", encoding="utf-8") as fh:
        plan = json.load(fh)
    actual_sec = get_audio_duration_sec(audio_path)
    est_sec = max(0.1, float(plan["estimatedDurationSec"]))
    ratio = actual_sec / est_sec
    fps = int(plan["fps"])

    synced_beats = []
    for b in plan["beats"]:
        s_sec = b["startSec"] * ratio
        sp_sec = b["speechEndSec"] * ratio
        e_sec = b["endSec"] * ratio
        s_f = int(round(s_sec * fps)) + 1
        e_f = max(s_f + 2, int(round(e_sec * fps)))
        n_f = int(round((b["heroNounFrame"] - 1) * ratio)) + 1
        nb = dict(b)
        nb.update({
            "startSec": round(s_sec, 3),
            "speechEndSec": round(sp_sec, 3),
            "endSec": round(e_sec, 3),
            "startFrame": s_f,
            "endFrame": e_f,
            "heroNounFrame": max(s_f, min(e_f, n_f)),
            "durationFrames": e_f - s_f + 1,
        })
        synced_beats.append(nb)

    out = dict(plan)
    out["actualAudioSec"] = round(actual_sec, 3)
    out["scaleRatio"] = round(ratio, 4)
    out["estimatedTotalFrames"] = synced_beats[-1]["endFrame"] if synced_beats else 1
    out["beats"] = synced_beats

    target = out_json or os.path.join(os.path.dirname(timeline_json), "vo_synced_timeline.json")
    with open(target, "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=2)
    ass_target = out_ass or os.path.join(os.path.dirname(os.path.dirname(timeline_json)), "captions.ass")
    generate_ass_captions(out, ass_target)
    return out


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser()
    p.add_argument("--reconcile", nargs=2, metavar=("TIMELINE_JSON", "AUDIO_PATH"))
    p.add_argument("--out", default=None)
    args = p.parse_args()
    if args.reconcile:
        synced = reconcile_vo_audio(args.reconcile[0], args.reconcile[1], args.out)
        print(f"VO_RECONCILED: actualSec={synced['actualAudioSec']} totalFrames={synced['estimatedTotalFrames']} scale={synced['scaleRatio']}")
