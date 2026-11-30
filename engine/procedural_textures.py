"""Universal PIL procedural textures, signage, labels, LCDs, and pure-alpha RGBA face library."""

import math
import os
import random
from PIL import Image, ImageDraw, ImageFont


def _hex_rgb(hex_str: str) -> tuple:
    h = hex_str.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _load_font(size: int, bold: bool = True):
    candidates = (
        ["C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/calibrib.ttf"]
        if bold
        else ["C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/segoeui.ttf"]
    )
    for fp in candidates:
        if os.path.exists(fp):
            try:
                return ImageFont.truetype(fp, size)
            except Exception:
                pass
    return ImageFont.load_default()


# ---------------------------------------------------------------------------
# Universal reusable architectural & prop texture generators (for ANY topic)
# ---------------------------------------------------------------------------

def make_brick_texture(
    out_path: str,
    block_hex: str = "#366C80",
    mortar_hex: str = "#142832",
    rows: int = 8,
    cols: int = 4,
    gap: int = 7,
    variance: int = 7,
    seed: int = 42,
) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 1024), _hex_rgb(mortar_hex))
    dr = ImageDraw.Draw(im)
    rng = random.Random(seed)
    br, bg, bb = _hex_rgb(block_hex)
    bw, bh = 1024 // cols, 1024 // rows
    for r in range(rows):
        off = (bw // 2) if (r % 2 == 1) else 0
        for c in range(-1, cols + 1):
            x0 = c * bw + off + gap // 2
            y0 = r * bh + gap // 2
            x1 = x0 + bw - gap
            y1 = y0 + bh - gap
            dv = rng.randint(-variance, variance)
            col = (max(0, min(255, br + dv)), max(0, min(255, bg + dv)), max(0, min(255, bb + dv)))
            dr.rectangle([x0, y0, x1, y1], fill=col)
            hi = tuple(min(255, v + 14) for v in col)
            lo = tuple(max(0, v - 18) for v in col)
            dr.line([x0, y0, x1, y0], fill=hi, width=2)
            dr.line([x0, y1, x1, y1], fill=lo, width=2)
    im.save(out_path)
    return out_path


def make_wood_plank_texture(
    out_path: str,
    wood_hex: str = "#C48A3E",
    seam_hex: str = "#2A180C",
    planks: int = 8,
    seed: int = 19,
) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 1024), _hex_rgb(seam_hex))
    dr = ImageDraw.Draw(im)
    rng = random.Random(seed)
    wr, wg, wb = _hex_rgb(wood_hex)
    pw = 1024 // planks
    for c in range(planks):
        x0, x1 = c * pw + 4, (c + 1) * pw - 4
        dv = rng.randint(-9, 9)
        base = (max(0, min(255, wr + dv)), max(0, min(255, wg + dv)), max(0, min(255, wb + dv // 2)))
        dr.rectangle([x0, 0, x1, 1024], fill=base)
        grain = tuple(max(0, v - 22) for v in base)
        for _ in range(18):
            gx = rng.randint(x0 + 5, x1 - 5)
            dr.line([gx, 0, gx, 1024], fill=grain, width=2)
    im.save(out_path)
    return out_path


def make_sign_texture(out_path: str, title: str, bg_hex: str = "#EBF0F4", text_hex: str = "#161A20", border_hex: str = "#1E232A") -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 320), _hex_rgb(bg_hex))
    dr = ImageDraw.Draw(im)
    dr.rectangle([10, 10, 1014, 310], outline=_hex_rgb(border_hex), width=14)
    f_sign = _load_font(124 if len(title) <= 12 else 88, bold=True)
    bbox = dr.textbbox((0, 0), title, font=f_sign)
    dr.text(((1024 - (bbox[2] - bbox[0])) // 2, (320 - (bbox[3] - bbox[1])) // 2 - 12), title, font=f_sign, fill=_hex_rgb(text_hex))
    im.save(out_path)
    return out_path


def make_paper_note_texture(
    out_path: str,
    header: str,
    lines: list,
    emphasis: str = "",
    swatch_hex: str = None,
    tape_hex: str = "#1448BC",
) -> str:
    """Create a taped ruled-paper note with transparent margin outside paper/tape."""
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGBA", (768, 1024), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    px0, py0, px1, py1 = 44, 60, 724, 980
    dr.rectangle([px0, py0, px1, py1], fill=(226, 232, 238, 255), outline=(42, 48, 56, 255), width=5)
    for y in range(py0 + 280, py1 - 30, 62):
        dr.line([px0 + 18, y, px1 - 18, y], fill=(176, 186, 198, 255), width=2)
    if swatch_hex:
        sr, sg, sb = _hex_rgb(swatch_hex)
        dr.rectangle([156, 106, 612, 274], fill=(sr, sg, sb, 255), outline=(120, 70, 95, 255), width=3)
    tr, tg, tb = _hex_rgb(tape_hex)
    dr.polygon([(14, 42), (170, 28), (176, 98), (18, 114)], fill=(tr, tg, tb, 255))
    dr.polygon([(598, 28), (754, 46), (748, 116), (590, 96)], fill=(tr, tg, tb, 255))

    f_big = _load_font(84, bold=True)
    f_mid = _load_font(44, bold=True)
    f_sm = _load_font(40, bold=True)
    f_red = _load_font(66, bold=True)

    y_cur = 315 if swatch_hex else 170
    bbox = dr.textbbox((0, 0), header, font=f_big)
    dr.text(((768 - (bbox[2] - bbox[0])) // 2, y_cur), header, font=f_big, fill=(20, 22, 26, 255))
    y_cur += 120
    for idx, line in enumerate(lines):
        font = f_mid if idx == 0 else f_sm
        bbox = dr.textbbox((0, 0), line, font=font)
        dr.text(((768 - (bbox[2] - bbox[0])) // 2, y_cur), line, font=font, fill=(26, 28, 34, 255))
        y_cur += 92 if idx == 0 else 78
    if emphasis:
        bbox = dr.textbbox((0, 0), emphasis, font=f_red)
        tw = bbox[2] - bbox[0]
        dr.text(((768 - tw) // 2, max(y_cur + 25, 745)), emphasis, font=f_red, fill=(192, 28, 48, 255))
        dr.line([(768 - tw) // 2, max(y_cur + 102, 822), (768 + tw) // 2, max(y_cur + 98, 818)], fill=(192, 28, 48, 255), width=8)
    im.save(out_path)
    return out_path


def make_lcd_texture(out_path: str, value_text: str, bg_hex: str = "#92E0C6", fg_hex: str = "#193E32") -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (512, 192), _hex_rgb(bg_hex))
    dr = ImageDraw.Draw(im)
    f_lcd = _load_font(124, bold=True)
    bbox = dr.textbbox((0, 0), value_text, font=f_lcd)
    dr.text(((512 - (bbox[2] - bbox[0])) // 2, 28), value_text, font=f_lcd, fill=_hex_rgb(fg_hex))
    im.save(out_path)
    return out_path


def make_cutting_mat_texture(out_path: str) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 1024), (42, 146, 114))
    dr = ImageDraw.Draw(im)
    step = 1024 // 12
    for i in range(13):
        pos = i * step
        dr.line([pos, 0, pos, 1024], fill=(185, 232, 212), width=3 if i % 2 == 0 else 1)
        dr.line([0, pos, 1024, pos], fill=(185, 232, 212), width=3 if i % 2 == 0 else 1)
    f_num = _load_font(24, bold=True)
    for n in range(1, 21):
        dr.text((942, 48 + (n - 1) * 46), str(n), font=f_num, fill=(225, 248, 238))
    im.save(out_path)
    return out_path


def make_tape_strip_texture(out_path: str, text: str) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    im = Image.new("RGB", (1024, 160), (228, 218, 178))
    dr = ImageDraw.Draw(im)
    dr.text((28, 48), text, font=_load_font(54, bold=True), fill=(28, 24, 20))
    im.save(out_path)
    return out_path


# ---------------------------------------------------------------------------
# Universal Pure-Alpha RGBA Face Library (zero opaque white masking boxes!)
# ---------------------------------------------------------------------------

def _erase_above_y(img: Image.Image, y_cut: int):
    """Clear alpha to 0 above y_cut so half-lidded eyes have zero white rectangular artifacts."""
    px = img.load()
    w, h = img.size
    for y in range(max(0, min(h, y_cut))):
        for x in range(w):
            px[x, y] = (0, 0, 0, 0)


def _draw_wedge_brow(fd, p_thick: tuple, p_tip: tuple, half_w: float = 11.0, fill=(28, 18, 14, 255)):
    """Draw a tapered @RicksClips3000 wedge eyebrow (heavy base tapering to sharp tip)."""
    x0, y0 = p_thick
    x1, y1 = p_tip
    dx, dy = x1 - x0, y1 - y0
    length = max(1.0, math.hypot(dx, dy))
    nx, ny = -dy / length, dx / length
    poly = [
        (x0 + nx * half_w, y0 + ny * half_w),
        (x0 - nx * half_w, y0 - ny * half_w),
        (x1 - nx * 2.2, y1 - ny * 2.2),
        (x1 + nx * 2.2, y1 + ny * 2.2),
    ]
    fd.polygon(poly, fill=fill)


def generate_face_pack(out_dir: str, prefix: str = "face", mustache: str = "none") -> dict:
    """Generate 10 reusable @RicksClips3000 pure-alpha RGBA face decals w/ tapered wedge brows."""
    os.makedirs(out_dir, exist_ok=True)
    ink = (18, 16, 20, 255)
    brow_col = (28, 18, 14, 255)
    stache_col = (68, 38, 24, 255)
    white = (255, 255, 255, 255)
    paths = {}

    def draw_mustache(fd):
        if mustache == "cop":
            fd.chord([184, 258, 328, 314], 180, 360, fill=stache_col, outline=(22, 14, 12, 255), width=6)
        elif mustache == "handlebar":
            fd.chord([170, 260, 342, 318], 180, 360, fill=stache_col, outline=(22, 14, 12, 255), width=6)

    def draw_sweat_drop(fd):
        """Cartoon blue sweat drop on upper-right temple (as seen in @RicksClips3000)."""
        drop = [(386, 134), (408, 174), (404, 198), (386, 206), (368, 198), (364, 174)]
        fd.polygon(drop, fill=(108, 204, 255, 255), outline=ink, width=7)
        fd.line([378, 168, 376, 186], fill=white, width=5)

    modes = [
        "deadpan", "focused", "grit", "smug", "happy", "shock", "worried", "angry", "skeptic", "blink",
        "talk_open", "talk_wide", "talk_smirk", "smug_teeth", "nervous_sweat", "shock_sweat", "shout",
    ]
    for mode in modes:
        fp = os.path.join(out_dir, f"{prefix}_{mode}.png")
        fim = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        fd = ImageDraw.Draw(fim)

        if mode == "blink":
            fd.line([168, 232, 234, 236], fill=ink, width=14)
            fd.line([278, 236, 344, 232], fill=ink, width=14)
            draw_mustache(fd)
            fd.line([228, 314, 284, 314], fill=ink, width=12)

        elif mode in ("deadpan", "focused"):
            eye_layer = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
            ed = ImageDraw.Draw(eye_layer)
            ed.ellipse([176, 196, 234, 248], fill=ink)
            ed.ellipse([278, 196, 336, 248], fill=ink)
            _erase_above_y(eye_layer, 214)
            fim.alpha_composite(eye_layer)
            fd.line([172, 214, 238, 214], fill=ink, width=8)
            fd.line([274, 214, 340, 214], fill=ink, width=8)
            if mode == "deadpan":
                _draw_wedge_brow(fd, (240, 178), (156, 166), half_w=10.5, fill=brow_col)
                _draw_wedge_brow(fd, (272, 178), (356, 162), half_w=10.5, fill=brow_col)
                draw_mustache(fd)
                fd.ellipse([238, 304, 274, 326], fill=ink)
            else:
                _draw_wedge_brow(fd, (242, 194), (158, 174), half_w=11.0, fill=brow_col)
                _draw_wedge_brow(fd, (270, 194), (354, 174), half_w=11.0, fill=brow_col)
                draw_mustache(fd)
                fd.line([226, 316, 286, 316], fill=ink, width=11)

        elif mode == "grit":
            fd.ellipse([172, 188, 240, 258], fill=white, outline=ink, width=9)
            fd.ellipse([272, 188, 340, 258], fill=white, outline=ink, width=9)
            fd.ellipse([204, 212, 226, 234], fill=ink)
            fd.ellipse([286, 212, 308, 234], fill=ink)
            _draw_wedge_brow(fd, (248, 200), (148, 158), half_w=12.0, fill=brow_col)
            _draw_wedge_brow(fd, (264, 200), (364, 158), half_w=12.0, fill=brow_col)
            draw_mustache(fd)
            fd.rounded_rectangle([196, 300, 316, 364], radius=18, fill=white, outline=ink, width=8)
            fd.line([196, 332, 316, 332], fill=ink, width=6)
            for tx in (226, 256, 286):
                fd.line([tx, 302, tx, 362], fill=ink, width=5)

        elif mode == "smug":
            eye_layer = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
            ed = ImageDraw.Draw(eye_layer)
            ed.ellipse([172, 196, 238, 256], fill=white, outline=ink, width=9)
            ed.ellipse([274, 196, 340, 256], fill=white, outline=ink, width=9)
            ed.ellipse([198, 222, 218, 242], fill=ink)
            ed.ellipse([292, 222, 312, 242], fill=ink)
            _erase_above_y(eye_layer, 218)
            fim.alpha_composite(eye_layer)
            fd.line([168, 218, 242, 218], fill=ink, width=9)
            fd.line([270, 218, 344, 218], fill=ink, width=9)
            _draw_wedge_brow(fd, (240, 204), (158, 186), half_w=10.5, fill=brow_col)
            _draw_wedge_brow(fd, (272, 204), (354, 186), half_w=10.5, fill=brow_col)
            draw_mustache(fd)
            fd.arc([218, 294, 294, 344], 15, 165, fill=ink, width=10)

        elif mode == "happy":
            fd.arc([172, 196, 238, 250], 180, 360, fill=ink, width=13)
            fd.arc([274, 196, 340, 250], 180, 360, fill=ink, width=13)
            _draw_wedge_brow(fd, (238, 174), (160, 184), half_w=9.0, fill=brow_col)
            _draw_wedge_brow(fd, (274, 174), (352, 184), half_w=9.0, fill=brow_col)
            draw_mustache(fd)
            fd.arc([208, 282, 304, 352], 10, 170, fill=ink, width=12)

        elif mode == "shock":
            fd.ellipse([166, 176, 244, 264], fill=white, outline=ink, width=10)
            fd.ellipse([268, 176, 346, 264], fill=white, outline=ink, width=10)
            fd.ellipse([198, 212, 214, 228], fill=ink)
            fd.ellipse([298, 212, 314, 228], fill=ink)
            _draw_wedge_brow(fd, (242, 146), (156, 168), half_w=10.0, fill=brow_col)
            _draw_wedge_brow(fd, (270, 146), (356, 168), half_w=10.0, fill=brow_col)
            draw_mustache(fd)
            fd.ellipse([226, 292, 286, 368], fill=ink)

        elif mode == "worried":
            fd.ellipse([174, 194, 238, 256], fill=white, outline=ink, width=9)
            fd.ellipse([274, 194, 338, 256], fill=white, outline=ink, width=9)
            fd.ellipse([200, 218, 220, 238], fill=ink)
            fd.ellipse([292, 218, 312, 238], fill=ink)
            _draw_wedge_brow(fd, (242, 164), (158, 192), half_w=10.5, fill=brow_col)
            _draw_wedge_brow(fd, (270, 164), (354, 192), half_w=10.5, fill=brow_col)
            draw_mustache(fd)
            fd.arc([218, 308, 294, 362], 195, 345, fill=ink, width=11)

        elif mode == "angry":
            fd.ellipse([174, 196, 238, 256], fill=white, outline=ink, width=9)
            fd.ellipse([274, 196, 338, 256], fill=white, outline=ink, width=9)
            fd.ellipse([204, 218, 224, 238], fill=ink)
            fd.ellipse([288, 218, 308, 238], fill=ink)
            _draw_wedge_brow(fd, (248, 202), (150, 158), half_w=12.5, fill=brow_col)
            _draw_wedge_brow(fd, (264, 202), (362, 158), half_w=12.5, fill=brow_col)
            draw_mustache(fd)
            fd.arc([214, 306, 298, 360], 190, 350, fill=ink, width=12)

        elif mode == "skeptic":
            fd.ellipse([176, 196, 234, 246], fill=ink)
            fd.ellipse([278, 196, 336, 246], fill=ink)
            _draw_wedge_brow(fd, (242, 182), (158, 182), half_w=10.5, fill=brow_col)
            _draw_wedge_brow(fd, (272, 156), (354, 174), half_w=10.5, fill=brow_col)
            draw_mustache(fd)
            fd.line([224, 322, 290, 308], fill=ink, width=11)

        elif mode == "talk_open":
            fd.ellipse([176, 194, 234, 248], fill=ink)
            fd.ellipse([278, 194, 336, 248], fill=ink)
            _draw_wedge_brow(fd, (242, 174), (158, 168), half_w=10.5, fill=brow_col)
            _draw_wedge_brow(fd, (270, 174), (354, 168), half_w=10.5, fill=brow_col)
            draw_mustache(fd)
            fd.ellipse([226, 298, 286, 344], fill=(164, 36, 48, 255), outline=ink, width=9)
            fd.rectangle([238, 300, 274, 314], fill=white)

        elif mode == "talk_wide":
            fd.ellipse([172, 188, 238, 254], fill=white, outline=ink, width=9)
            fd.ellipse([274, 188, 340, 254], fill=white, outline=ink, width=9)
            fd.ellipse([200, 212, 220, 232], fill=ink)
            fd.ellipse([292, 212, 312, 232], fill=ink)
            _draw_wedge_brow(fd, (242, 162), (156, 168), half_w=11.0, fill=brow_col)
            _draw_wedge_brow(fd, (270, 162), (356, 168), half_w=11.0, fill=brow_col)
            draw_mustache(fd)
            fd.rounded_rectangle([208, 296, 304, 362], radius=22, fill=(164, 36, 48, 255), outline=ink, width=9)
            fd.rectangle([222, 298, 290, 318], fill=white)

        elif mode == "talk_smirk":
            eye_layer = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
            ed = ImageDraw.Draw(eye_layer)
            ed.ellipse([172, 196, 238, 256], fill=white, outline=ink, width=9)
            ed.ellipse([274, 196, 340, 256], fill=white, outline=ink, width=9)
            ed.ellipse([198, 222, 218, 242], fill=ink)
            ed.ellipse([292, 222, 312, 242], fill=ink)
            _erase_above_y(eye_layer, 218)
            fim.alpha_composite(eye_layer)
            fd.line([168, 218, 242, 218], fill=ink, width=9)
            fd.line([270, 218, 344, 218], fill=ink, width=9)
            _draw_wedge_brow(fd, (240, 200), (158, 184), half_w=10.5, fill=brow_col)
            _draw_wedge_brow(fd, (272, 200), (354, 184), half_w=10.5, fill=brow_col)
            draw_mustache(fd)
            fd.chord([214, 294, 298, 348], 0, 180, fill=(164, 36, 48, 255), outline=ink, width=9)

        elif mode == "smug_teeth":
            eye_layer = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
            ed = ImageDraw.Draw(eye_layer)
            ed.ellipse([172, 196, 238, 256], fill=ink)
            ed.ellipse([274, 196, 340, 256], fill=ink)
            _erase_above_y(eye_layer, 214)
            fim.alpha_composite(eye_layer)
            fd.line([168, 214, 242, 214], fill=ink, width=9)
            fd.line([270, 214, 344, 214], fill=ink, width=9)
            _draw_wedge_brow(fd, (240, 184), (156, 174), half_w=11.0, fill=brow_col)
            _draw_wedge_brow(fd, (272, 174), (354, 188), half_w=11.0, fill=brow_col)
            draw_mustache(fd)
            fd.chord([202, 282, 310, 356], 0, 180, fill=white, outline=ink, width=9)
            fd.line([206, 318, 306, 318], fill=ink, width=5)

        elif mode == "nervous_sweat":
            eye_layer = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
            ed = ImageDraw.Draw(eye_layer)
            ed.ellipse([174, 196, 238, 256], fill=ink)
            ed.ellipse([274, 196, 338, 256], fill=ink)
            _erase_above_y(eye_layer, 214)
            fim.alpha_composite(eye_layer)
            fd.line([170, 214, 240, 214], fill=ink, width=8)
            fd.line([272, 214, 342, 214], fill=ink, width=8)
            _draw_wedge_brow(fd, (240, 176), (158, 184), half_w=10.5, fill=brow_col)
            _draw_wedge_brow(fd, (272, 160), (354, 182), half_w=10.5, fill=brow_col)
            draw_mustache(fd)
            fd.chord([212, 294, 300, 344], 0, 180, fill=ink, outline=ink, width=8)
            draw_sweat_drop(fd)

        elif mode == "shock_sweat":
            fd.ellipse([166, 176, 244, 264], fill=white, outline=ink, width=10)
            fd.ellipse([268, 176, 346, 264], fill=white, outline=ink, width=10)
            fd.ellipse([198, 212, 214, 228], fill=ink)
            fd.ellipse([298, 212, 314, 228], fill=ink)
            _draw_wedge_brow(fd, (242, 146), (156, 168), half_w=10.0, fill=brow_col)
            _draw_wedge_brow(fd, (270, 146), (356, 168), half_w=10.0, fill=brow_col)
            draw_mustache(fd)
            fd.ellipse([226, 292, 286, 368], fill=(164, 36, 48, 255), outline=ink, width=9)
            draw_sweat_drop(fd)

        elif mode == "shout":
            fd.ellipse([172, 188, 240, 258], fill=white, outline=ink, width=9)
            fd.ellipse([272, 188, 340, 258], fill=white, outline=ink, width=9)
            fd.ellipse([204, 212, 226, 234], fill=ink)
            fd.ellipse([286, 212, 308, 234], fill=ink)
            _draw_wedge_brow(fd, (248, 200), (148, 154), half_w=12.5, fill=brow_col)
            _draw_wedge_brow(fd, (264, 200), (364, 154), half_w=12.5, fill=brow_col)
            draw_mustache(fd)
            fd.rounded_rectangle([196, 294, 316, 368], radius=22, fill=(164, 36, 48, 255), outline=ink, width=9)
            fd.rectangle([210, 296, 302, 316], fill=white)

        fim.save(fp)
        paths[mode] = fp
    return paths


def generate_pink_cell_textures(out_dir: str) -> dict:
    """Generate all textures for the 8-second Pink Prison Cell replica using universal helpers."""
    os.makedirs(out_dir, exist_ok=True)
    paths = {
        "cinderblock": make_brick_texture(os.path.join(out_dir, "tex_cinderblock.png"), "#366C80", "#142832", rows=8, cols=4, gap=7, seed=42),
        "p618_note": make_paper_note_texture(
            os.path.join(out_dir, "tex_p618_note.png"),
            header="P-618",
            lines=["BAKER-MILLER PINK", "1 PINT RED", "+ 1 GALLON WHITE"],
            emphasis="EXACTLY!",
            swatch_hex="#E47AA5",
        ),
        "paint_shop_brick": make_brick_texture(os.path.join(out_dir, "tex_paint_shop_brick.png"), "#D6DAD2", "#B2B6AE", rows=16, cols=6, gap=5, variance=6, seed=77),
        "workbench_wood": make_wood_plank_texture(os.path.join(out_dir, "tex_workbench_wood.png"), "#C48A3E", "#2A180C", planks=8, seed=19),
        "paint_shop_sign": make_sign_texture(os.path.join(out_dir, "tex_paint_shop_sign.png"), "PAINT SHOP"),
        "cutting_mat": make_cutting_mat_texture(os.path.join(out_dir, "tex_cutting_mat.png")),
        "masking_tape_formula": make_tape_strip_texture(os.path.join(out_dir, "tex_masking_tape_formula.png"), "P-618 = 1 PT RED + 1 GAL WHITE"),
        "lcd_0697": make_lcd_texture(os.path.join(out_dir, "tex_lcd_0697.png"), "0.697"),
        "lcd_1000": make_lcd_texture(os.path.join(out_dir, "tex_lcd_1000.png"), "1.000"),
    }

    # White 1-Gallon & Red Pint paint can labels
    p = os.path.join(out_dir, "tex_can_white.png")
    im = Image.new("RGB", (1024, 512), (235, 238, 242))
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 32, 1024, 72], fill=(28, 74, 152))
    dr.rectangle([0, 440, 1024, 480], fill=(28, 74, 152))
    dr.text((340, 165), "WHITE", font=_load_font(96, bold=True), fill=(22, 32, 48))
    dr.text((310, 290), "1 GALLON (3.78 L)", font=_load_font(38, bold=True), fill=(40, 50, 68))
    im.save(p)
    paths["can_white"] = p

    p = os.path.join(out_dir, "tex_can_red.png")
    im = Image.new("RGB", (1024, 512), (238, 238, 240))
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 28, 1024, 90], fill=(198, 26, 36))
    dr.rectangle([380, 145, 644, 380], fill=(215, 24, 34))
    dr.text((230, 42), "STATE CORRECTIONAL SUPPLY", font=_load_font(34, bold=True), fill=(255, 255, 255))
    dr.text((150, 220), "RED", font=_load_font(96, bold=True), fill=(22, 24, 28))
    im.save(p)
    paths["can_red"] = p

    # Glossy swirling red-into-white paint disc
    p = os.path.join(out_dir, "tex_paint_swirl.png")
    im = Image.new("RGB", (512, 512), (244, 245, 248))
    dr = ImageDraw.Draw(im)
    cx, cy = 256, 256
    pts = [(cx + (18 + k * 0.92) * math.cos(k * 0.14), cy + (18 + k * 0.92) * math.sin(k * 0.14)) for k in range(220)]
    for i in range(len(pts) - 1):
        dr.line([pts[i], pts[i + 1]], fill=(224, 30, 48), width=max(8, 34 - i // 8))
    dr.ellipse([cx - 64, cy - 64, cx + 64, cy + 64], fill=(224, 30, 48))
    im.save(p)
    paths["paint_swirl"] = p

    # Pure-alpha character face packs (guard w/ cop mustache, scientist clean-shaven)
    paths["faces_guard"] = generate_face_pack(out_dir, prefix="face_guard", mustache="cop")
    paths["faces_scientist"] = generate_face_pack(out_dir, prefix="face_scientist", mustache="none")
    return paths
