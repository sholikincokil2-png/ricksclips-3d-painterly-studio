"""Google Colab GPU Cycles render helper tuned for G4/L4/A100/T4 + 8-still QA sheets."""

import argparse
import os
import sys
import time
import bpy


def configure_gpu():
    """Enable OptiX (preferred for G4/L4/T4 RT cores) or CUDA GPU devices in Cycles."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences

    for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            gpu_devs = [d for d in prefs.devices if d.type != "CPU"]
            if gpu_devs:
                for d in prefs.devices:
                    d.use = d.type != "CPU"
                scene.cycles.device = "GPU"
                print(f"COLAB_CYCLES_BACKEND: {backend} ({[d.name for d in gpu_devs]})")
                return backend
        except Exception:
            continue

    scene.cycles.device = "CPU"
    print("COLAB_CYCLES_BACKEND: CPU (no GPU detected — pastikan runtime Colab bukan CPU/TPU!)")
    return "CPU"


def apply_cycles_tuning(backend: str, res_x: int, res_y: int, samples: int):
    """Apply fast high-contrast Cycles GPU settings with safe OIDN/OptiX denoiser fallback."""
    scene = bpy.context.scene
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    if hasattr(scene.cycles, "use_auto_tile"):
        scene.cycles.use_auto_tile = False

    has_optix_weights = (sys.platform != "linux") or os.path.exists("/usr/share/nvidia/nvoptix.bin")
    if backend == "OPTIX" and has_optix_weights:
        try:
            scene.cycles.denoiser = "OPTIX"
            scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        except Exception:
            scene.cycles.denoiser = "OPENIMAGEDENOISE"
    else:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        if hasattr(scene.cycles, "denoising_use_gpu"):
            try:
                scene.cycles.denoising_use_gpu = (backend in ("OPTIX", "CUDA"))
            except Exception:
                pass

    print(f"COLAB_CYCLES_DENOISER: {scene.cycles.denoiser}")
    scene.render.image_settings.file_format = "PNG"


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--out-dir", default="/content/frames")
    p.add_argument("--start", type=int, default=1)
    p.add_argument("--end", type=int, default=None)
    p.add_argument("--frames", default=None, help="Optional comma-separated still frames for fast QA")
    p.add_argument("--samples", type=int, default=24)
    p.add_argument("--res", default="1080x1920")
    p.add_argument("--no-resume", action="store_true")
    args = p.parse_args(argv)

    os.makedirs(args.out_dir, exist_ok=True)
    backend = configure_gpu()

    scene = bpy.context.scene
    end_frame = args.end if args.end is not None else int(scene.frame_end)
    res_x, res_y = (int(v) for v in args.res.lower().split("x"))
    apply_cycles_tuning(backend, res_x, res_y, args.samples)

    if args.frames:
        frame_list = [int(x.strip()) for x in args.frames.split(",") if x.strip()]
    else:
        frame_list = list(range(args.start, end_frame + 1))

    t0 = time.time()
    rendered = 0
    for f in frame_list:
        out_path = os.path.join(args.out_dir, f"frame_{f:04d}.png")
        if not args.no_resume and os.path.exists(out_path) and os.path.getsize(out_path) > 1024:
            continue
        scene.frame_set(f)
        scene.render.filepath = out_path
        try:
            bpy.ops.render.render(write_still=True)
        except RuntimeError as exc:
            if scene.cycles.denoiser != "OPENIMAGEDENOISE" and "denoiser" in str(exc).lower():
                print(f"WARN {exc} -> falling back to OPENIMAGEDENOISE")
                scene.cycles.denoiser = "OPENIMAGEDENOISE"
                bpy.ops.render.render(write_still=True)
            else:
                raise
        rendered += 1
        if rendered == 1 or rendered % 30 == 0 or args.frames:
            elapsed = time.time() - t0
            sec_per_f = elapsed / max(rendered, 1)
            remaining = max(0, len(frame_list) - rendered)
            eta_min = (remaining * sec_per_f) / 60.0
            print(
                f"PROGRESS frame {f}/{end_frame} (rendered={rendered}/{len(frame_list)}, "
                f"{sec_per_f:.2f}s/frame, ETA={eta_min:.1f}m, elapsed={elapsed:.1f}s)"
            )

    print(f"DONE rendered={rendered} frames in {time.time() - t0:.1f}s -> {args.out_dir}")


if __name__ == "__main__":
    main()
