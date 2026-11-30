"""Scaffold an isolated 12s Three.js 2.5D + Live GLSL Painterly Shader episode and prep reference media."""

import argparse
import array
import base64
import html
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave
from datetime import datetime

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(THIS_DIR)
OUT_ROOT = os.path.join(ROOT_DIR, "out")
CANONICAL_TEMPLATE = os.path.join(OUT_ROOT, "2026-11-29_samurai-flying-thunder_threejs")


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:48] or "episode"


def make_unique_threejs_dir(raw_slug: str, use_date: bool = True):
    base = slugify(raw_slug)
    prefix = f"{datetime.now().strftime('%Y-%m-%d')}_" if use_date else ""
    candidate = f"{prefix}{base}_threejs"
    idx = 2
    while os.path.exists(os.path.join(OUT_ROOT, candidate)):
        candidate = f"{prefix}{base}-v{idx}_threejs"
        idx += 1
    ep_dir = os.path.join(OUT_ROOT, candidate)
    os.makedirs(ep_dir, exist_ok=True)
    return candidate, ep_dir


def copy_canonical_runtime(ep_dir: str, topic: str, duration_sec: float):
    """Copy local UMD Three.js, GLSL painterly post-processing, portable capture server, and starter index.html."""
    if not os.path.isdir(CANONICAL_TEMPLATE):
        raise FileNotFoundError(f"Canonical template missing: {CANONICAL_TEMPLATE}")
    for fname in ("three.min.js", "painterly_shader.js", "capture_server.py"):
        src = os.path.join(CANONICAL_TEMPLATE, fname)
        if os.path.isfile(src):
            shutil.copy2(src, os.path.join(ep_dir, fname))
    pp_src = os.path.join(CANONICAL_TEMPLATE, "pp")
    pp_dst = os.path.join(ep_dir, "pp")
    if os.path.isdir(pp_src):
        if os.path.isdir(pp_dst):
            shutil.rmtree(pp_dst)
        shutil.copytree(pp_src, pp_dst)

    # Pre-wire index.html with EffectComposer + Painterly Shader default + Compare Ref + Free 3D Cam
    idx_src = os.path.join(CANONICAL_TEMPLATE, "index.html")
    if os.path.isfile(idx_src):
        with open(idx_src, "r", encoding="utf-8") as fh:
            raw = fh.read()
        safe_topic = html.escape(topic)
        dur_int = int(round(duration_sec))
        raw = raw.replace("Why Samurai Feared The Flying Thunder", safe_topic)
        raw = raw.replace("const DURATION = 12.0;", f"const DURATION = {duration_sec:.2f};")
        raw = raw.replace('max="12"', f'max="{duration_sec:g}"')
        raw = raw.replace("00.00 / 12.00s", f"00.00 / {duration_sec:.2f}s")
        raw = raw.replace("(0–12s)", f"(0–{dur_int}s)")
        raw = raw.replace("12s Painterly", f"{dur_int}s Painterly")
        if dur_int != 12:
            raw = raw.replace("ref_original_12s_en.mp4", f"ref_original_{dur_int}s.mp4")
            raw = raw.replace("vo_12s.mp3", f"vo_{dur_int}s.mp3")
        with open(os.path.join(ep_dir, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(raw)


def compute_30fps_rms(wav_path: str, duration_sec: float) -> list:
    """Compute normalized 30fps RMS envelope array from mono 16-bit PCM WAV."""
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        n_frames = wf.getnframes()
        raw = wf.readframes(n_frames)
    samples = array.array("h")
    samples.frombytes(raw)
    step = max(1, int(sr / 30))
    total_buckets = max(1, int(math.ceil(duration_sec * 30)))
    rms_vals = []
    for i in range(total_buckets):
        s0 = i * step
        s1 = min(len(samples), (i + 1) * step)
        if s0 >= len(samples) or s1 <= s0:
            rms_vals.append(0.0)
            continue
        sq = sum(x * x for x in samples[s0:s1])
        val = math.sqrt(sq / (s1 - s0)) / 32768.0
        rms_vals.append(round(min(1.0, val * 2.8), 4))
    return rms_vals


def write_audio_data_js(audio_src_path: str, ep_dir: str, duration_sec: float):
    """Transcode audio to compact 12s MP3 + write offline audio_data.js (VO_AUDIO_B64 + VO_RMS_30FPS)."""
    audio_dir = os.path.join(ep_dir, "audio")
    os.makedirs(audio_dir, exist_ok=True)
    mp3_path = os.path.join(audio_dir, f"vo_{int(round(duration_sec))}s.mp3")
    wav_path = os.path.join(audio_dir, "_tmp_rms.wav")

    subprocess.run([
        "ffmpeg", "-y", "-i", audio_src_path, "-t", f"{duration_sec:.2f}",
        "-vn", "-ac", "1", "-ar", "44100", "-b:a", "128k", mp3_path,
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    subprocess.run([
        "ffmpeg", "-y", "-i", mp3_path, "-ac", "1", "-ar", "16000", wav_path,
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    rms = compute_30fps_rms(wav_path, duration_sec)
    if os.path.isfile(wav_path):
        os.remove(wav_path)

    with open(mp3_path, "rb") as fh:
        b64 = base64.b64encode(fh.read()).decode("ascii")

    out_js = os.path.join(ep_dir, "audio_data.js")
    with open(out_js, "w", encoding="utf-8") as fh:
        fh.write(f'window.VO_AUDIO_B64 = "data:audio/mpeg;base64,{b64}";\n')
        fh.write(f"window.VO_RMS_30FPS = {json.dumps(rms)};\n")
    return mp3_path, out_js, len(rms)


def prepare_reference_video(ref_url: str, ep_dir: str, duration_sec: float):
    """Download target video, trim first N seconds, extract 2fps reference frames + contact sheet + audio_data.js."""
    ref_dir = os.path.join(ep_dir, "ref_watch")
    frames_dir = os.path.join(ref_dir, "frames")
    os.makedirs(frames_dir, exist_ok=True)

    full_dl = os.path.join(ref_dir, "source_full.mp4")
    js_rt_args = ["--js-runtimes", "node"] if shutil.which("node") else []
    subprocess.run([
        "yt-dlp", *js_rt_args, "-f", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
        "--merge-output-format", "mp4", "-o", full_dl, ref_url,
    ], check=True)

    ref_clip = os.path.join(ep_dir, "ref_original_12s_en.mp4") if round(duration_sec) == 12 else os.path.join(ep_dir, f"ref_original_{int(round(duration_sec))}s.mp4")
    subprocess.run([
        "ffmpeg", "-y", "-i", full_dl, "-t", f"{duration_sec:.2f}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", ref_clip,
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Extract 2fps PNG frames for agent visual inspection
    subprocess.run([
        "ffmpeg", "-y", "-i", ref_clip, "-vf", "fps=2,scale=360:-2",
        os.path.join(frames_dir, "ref_%03d.png"),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Extract contact sheet for fast visual beat inspection
    sheet_path = os.path.join(ref_dir, "contact_sheet_2fps.jpg")
    subprocess.run([
        "ffmpeg", "-y", "-i", ref_clip,
        "-vf", "fps=2,scale=270:480,tile=6x4", "-q:v", "3", sheet_path,
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Try auto-downloading English subtitles/captions (single lang to reduce 429 rate-limits)
    sub_res = subprocess.run([
        "yt-dlp", *js_rt_args, "--skip-download", "--write-auto-subs", "--write-subs",
        "--sub-lang", "en", "--sub-format", "vtt", "-o", os.path.join(ref_dir, "subs"), ref_url,
    ], check=False, capture_output=True, text=True)
    if not os.path.isfile(os.path.join(ref_dir, "subs.en.vtt")):
        print("NOTE: Optional VTT subtitles not downloaded (rate-limited or unavailable); transcribe from audio if needed.")

    mp3_path, js_path, rms_len = write_audio_data_js(ref_clip, ep_dir, duration_sec)
    return {
        "ref_clip": ref_clip,
        "frames_dir": frames_dir,
        "contact_sheet": sheet_path,
        "audio_mp3": mp3_path,
        "audio_data_js": js_path,
        "rms_samples": rms_len,
    }


def write_starter_manifest(ep_dir: str, topic: str, slug: str, duration_sec: float, ref_url: str):
    manifest = {
        "episodeSlug": slug,
        "topic": topic,
        "durationSec": duration_sec,
        "previewRule": "12-second interactive Three.js + Live GLSL Painterly Shader preview FIRST",
        "pipeline": "threejs-2.5d-painterly-hybrid",
        "renderModeDefault": "painterly",
        "referenceUrl": ref_url or None,
        "canonicalTemplate": "out/2026-11-29_samurai-flying-thunder_threejs/",
        "requiredFiles": [
            "three.min.js",
            "pp/CopyShader.js",
            "pp/Pass.js",
            "pp/ShaderPass.js",
            "pp/RenderPass.js",
            "pp/EffectComposer.js",
            "painterly_shader.js",
            "audio_data.js",
            "textures_and_rig.js",
            "sprites_2d.js",
            "world_sets.js",
            "timeline_director.js",
            "capture_server.py",
            "index.html",
        ],
        "beats": [],
    }
    path = os.path.join(ep_dir, "00_master_direction.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2)
    return path


def main():
    parser = argparse.ArgumentParser(description="Scaffold a 12s Three.js 2.5D Painterly episode.")
    parser.add_argument("--topic", required=True, help="Episode title or slug")
    parser.add_argument("--duration", type=float, default=12.0, help="Preview duration in seconds (default: 12.0)")
    parser.add_argument("--ref-url", default="", help="Optional YouTube Shorts URL to extract 12s ref + VO audio")
    parser.add_argument("--audio", default="", help="Optional local audio file (mp3/wav/m4a) to embed as audio_data.js")
    parser.add_argument("--no-date", action="store_true", help="Omit YYYY-MM-DD prefix from folder name")
    args = parser.parse_args()

    slug, ep_dir = make_unique_threejs_dir(args.topic, use_date=not args.no_date)
    copy_canonical_runtime(ep_dir, args.topic, args.duration)
    manifest_path = write_starter_manifest(ep_dir, args.topic, slug, args.duration, args.ref_url)

    print(f"THREEJS_EPISODE_READY: {ep_dir}")
    print(f"MANIFEST: {manifest_path}")
    print("COPIED_RUNTIME: three.min.js, pp/, painterly_shader.js, capture_server.py, index.html")

    if args.ref_url:
        info = prepare_reference_video(args.ref_url, ep_dir, args.duration)
        print(f"REF_CLIP: {info['ref_clip']}")
        print(f"CONTACT_SHEET: {info['contact_sheet']}")
        print(f"FRAMES_DIR: {info['frames_dir']}")
        print(f"AUDIO_DATA_JS: {info['audio_data_js']} (rmsSamples={info['rms_samples']})")
    elif args.audio:
        mp3_path, js_path, rms_len = write_audio_data_js(args.audio, ep_dir, args.duration)
        print(f"AUDIO_DATA_JS: {js_path} (rmsSamples={rms_len})")

    print("NEXT_REQUIRED_FILES: textures_and_rig.js, sprites_2d.js, world_sets.js, timeline_director.js (index.html pre-wired)")
    print("NEXT_QA_STEP: python capture_server.py --dir <ep_dir> -> verify 0 JS/WebGL errors in Shader: Painterly mode")


if __name__ == "__main__":
    main()
