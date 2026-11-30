"""Auto-stage clean self-contained Google Colab upload folder (out/colab_upload/<slug>/)."""

import json
import os
import shutil

THIS_DIR = os.path.dirname(os.path.abspath(__file__))


def compute_qa_still_frames(total_frames: int, count: int = 8) -> list:
    """Return `count` evenly spaced interior frames across 1..total_frames for 8-still QA."""
    if total_frames <= count:
        return list(range(1, total_frames + 1))
    step = total_frames / float(count)
    return [max(1, min(total_frames, int(round((i + 0.5) * step)))) for i in range(count)]


def build_colab_notebook(
    slug: str,
    title: str,
    blend_name: str,
    vo_name: str,
    ass_name: str,
    total_frames: int,
    qa_frames: list,
    samples: int = 24,
) -> dict:
    """Generate a Google Colab G4/L4 GPU notebook with Cell 3 fast 8-still QA + Cell 4 full MP4."""
    qa_csv = ",".join(str(f) for f in qa_frames)
    qa_tuple = "(" + ",".join(str(f) for f in qa_frames) + ")"
    mp4_name = f"{slug.replace('-', '_')}_final.mp4"

    return {
        "cells": [
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    f"# {title} ({total_frames}f @ 30fps) — Blender 5.1.2 Colab GPU\n",
                    f"1. Upload folder **`{slug}`** ke Google Drive (`MyDrive/{slug}` atau `MyDrive/colab_upload/{slug}`), pilih **G4 GPU** atau **L4 GPU**, lalu Run.\n",
                    f"2. **Cell 3** merender **8 frame QA dulu (~10 detik)** dan membuat `qa_contact_sheet.png` untuk dicek kemiripannya (`9/10`) sebelum render penuh **{total_frames} frame** di **Cell 4**."
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "import glob, os, subprocess\n",
                    "from google.colab import drive, files\n\n",
                    "gpu = subprocess.run(['nvidia-smi', '--query-gpu=name,memory.total', '--format=csv,noheader'], capture_output=True, text=True)\n",
                    "if gpu.returncode != 0 or not gpu.stdout.strip():\n",
                    "    raise RuntimeError('GPU tidak terdeteksi! Buka Runtime -> Change runtime type -> G4 GPU atau L4 GPU.')\n",
                    "print('ACTIVE_GPU =', gpu.stdout.strip())\n\n",
                    "drive.mount('/content/drive', force_remount=False)\n",
                    "CANDIDATES = [\n",
                    f"    '/content/drive/MyDrive/{slug}',\n",
                    f"    '/content/drive/MyDrive/colab_upload/{slug}',\n",
                    f"    '/content/{slug}',\n",
                    "    '/content',\n",
                    "]\n",
                    f"WORK_DIR = next((d for d in CANDIDATES if os.path.exists(os.path.join(d, '{blend_name}'))), None)\n",
                    "if WORK_DIR is None:\n",
                    f"    matches = glob.glob('/content/drive/MyDrive/**/{blend_name}', recursive=True)\n",
                    "    if matches:\n",
                    "        WORK_DIR = os.path.dirname(matches[0])\n",
                    "if WORK_DIR is None:\n",
                    "    WORK_DIR = '/content'\n",
                    "    files.upload()\n\n",
                    "os.makedirs(os.path.join(WORK_DIR, 'frames'), exist_ok=True)\n",
                    "os.makedirs(os.path.join(WORK_DIR, 'qa_stills'), exist_ok=True)\n",
                    "print('WORK_DIR =', WORK_DIR)"
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "# Install Blender 5.1.2 + ffmpeg\n",
                    "!apt-get update -qq && apt-get install -y -qq ffmpeg libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 > /dev/null\n",
                    "if not os.path.exists('/content/blender/blender'):\n",
                    "    !wget -q --show-progress https://download.blender.org/release/Blender5.1/blender-5.1.2-linux-x64.tar.xz -O /content/blender.tar.xz\n",
                    "    !mkdir -p /content/blender && tar -xf /content/blender.tar.xz -C /content/blender --strip-components=1\n",
                    "!/content/blender/blender --version"
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "# FAST QA STILLS (~10s): Render 8 key frames & build contact sheet before full render\n",
                    f"blend_path = os.path.join(WORK_DIR, '{blend_name}')\n",
                    "script_path = os.path.join(WORK_DIR, 'colab_render.py')\n",
                    "qa_dir = os.path.join(WORK_DIR, 'qa_stills')\n\n",
                    "!/content/blender/blender -b \"{blend_path}\" -P \"{script_path}\" -- \\\n",
                    f"  --out-dir \"{{qa_dir}}\" --frames {qa_csv} --samples 20 --res 540x960 --no-resume\n\n",
                    "from PIL import Image\n",
                    f"imgs = [Image.open(os.path.join(qa_dir, f'frame_{{f:04d}}.png')) for f in {qa_tuple}]\n",
                    "sheet = Image.new('RGB', (540 * 4, 960 * 2))\n",
                    "for idx, im in enumerate(imgs):\n",
                    "    sheet.paste(im, ((idx % 4) * 540, (idx // 4) * 960))\n",
                    "sheet_path = os.path.join(WORK_DIR, 'qa_contact_sheet.png')\n",
                    "sheet.save(sheet_path)\n",
                    "print('QA_CONTACT_SHEET_READY:', sheet_path)"
                ],
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    f"# FULL {total_frames}-FRAME RENDER + VO + KINETIC CAPTIONS (set FAST_UPSCALE=True for ~2.2x faster 720->1080 Lanczos)\n",
                    "FAST_UPSCALE = False  # True renders 720x1280 then Lanczos-upscales to 1080x1920 (Mr omi speed trick)\n",
                    "render_res = '720x1280' if FAST_UPSCALE else '1080x1920'\n",
                    "frames_dir = os.path.join(WORK_DIR, 'frames')\n",
                    f"vo_path = os.path.join(WORK_DIR, '{vo_name}')\n",
                    f"ass_path = os.path.join(WORK_DIR, '{ass_name}')\n",
                    f"mp4_out = os.path.join(WORK_DIR, '{mp4_name}')\n\n",
                    "!/content/blender/blender -b \"{blend_path}\" -P \"{script_path}\" -- \\\n",
                    f"  --out-dir \"{{frames_dir}}\" --start 1 --end {total_frames} --samples {samples} --res \"{{render_res}}\"\n\n",
                    "vf_parts = []\n",
                    "if FAST_UPSCALE:\n",
                    "    vf_parts.append('scale=1080:1920:flags=lanczos')\n",
                    "if os.path.exists(ass_path):\n",
                    "    vf_parts.append(f'ass={ass_path}')\n",
                    "vf_flag = f'-vf \"{ \",\".join(vf_parts) }\"' if vf_parts else ''\n",
                    "if os.path.exists(vo_path):\n",
                    "    !ffmpeg -y -framerate 30 -i \"{frames_dir}/frame_%04d.png\" -i \"{vo_path}\" {vf_flag} -c:v libx264 -pix_fmt yuv420p -crf 17 -c:a aac -b:a 192k -shortest \"{mp4_out}\"\n",
                    "else:\n",
                    "    !ffmpeg -y -framerate 30 -i \"{frames_dir}/frame_%04d.png\" {vf_flag} -c:v libx264 -pix_fmt yuv420p -crf 17 -an \"{mp4_out}\"\n",
                    "!ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration -of default=noprint_wrappers=1 \"{mp4_out}\""
                ],
            },
        ],
        "metadata": {
            "accelerator": "GPU",
            "colab": {"gpuType": "G4", "provenance": []},
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "version": "3.10"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }


def stage_colab_bundle(
    slug: str,
    title: str,
    blend_path: str,
    colab_dir: str,
    total_frames: int,
    vo_path: str = None,
    ass_path: str = None,
    qa_frames: list = None,
    samples: int = 24,
) -> dict:
    """Stage clean self-contained out/colab_upload/<slug>/ directory."""
    os.makedirs(colab_dir, exist_ok=True)
    safe = slug.replace("-", "_")
    blend_name = f"{safe}_colab.blend"
    dst_blend = os.path.join(colab_dir, blend_name)
    if os.path.abspath(blend_path) != os.path.abspath(dst_blend):
        shutil.copy2(blend_path, dst_blend)

    shutil.copy2(os.path.join(THIS_DIR, "colab_render.py"), os.path.join(colab_dir, "colab_render.py"))

    vo_name = "vo.wav"
    if vo_path and os.path.exists(vo_path):
        vo_name = os.path.basename(vo_path)
        dst_vo = os.path.join(colab_dir, vo_name)
        if os.path.abspath(vo_path) != os.path.abspath(dst_vo):
            shutil.copy2(vo_path, dst_vo)

    ass_name = "captions.ass"
    if ass_path and os.path.exists(ass_path):
        ass_name = os.path.basename(ass_path)
        dst_ass = os.path.join(colab_dir, ass_name)
        if os.path.abspath(ass_path) != os.path.abspath(dst_ass):
            shutil.copy2(ass_path, dst_ass)

    q_frames = qa_frames or compute_qa_still_frames(total_frames, count=8)
    nb = build_colab_notebook(slug, title, blend_name, vo_name, ass_name, total_frames, q_frames, samples=samples)
    nb_path = os.path.join(colab_dir, f"render_{safe}_colab.ipynb")
    with open(nb_path, "w", encoding="utf-8") as fh:
        json.dump(nb, fh, indent=1)

    # Remove any Blender .blend1 auto-backup files so the Colab upload folder stays spotless
    for fname in os.listdir(colab_dir):
        if fname.endswith(".blend1") or fname.endswith(".blend2"):
            try:
                os.remove(os.path.join(colab_dir, fname))
            except OSError:
                pass

    return {"colabDir": colab_dir, "blend": dst_blend, "notebook": nb_path, "qaFrames": q_frames}
