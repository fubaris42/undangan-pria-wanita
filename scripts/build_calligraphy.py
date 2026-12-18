#!/usr/bin/env python3
"""Turn the Al-Diwani Al-Majd letterforms into phrase-specific SVG paths.

The source TTF in scripts/fonts/al-diwani-al-majd/ is a build input only.
HarfBuzz shapes each phrase once (no harakat), then fontTools records the glyph
outlines as plain SVG paths. Each phrase gets an Arabic right-to-left pen-sweep
mask and a hairline contour so the browser can draw the ink with
stroke-dashoffset physics. The bundled WOFF2 in assets/fonts/ powers live
Arabic display accents and Samt 7017 carries readable Arabic copy.
"""
from __future__ import annotations

import html
import json
import math
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VENV = Path("/tmp/opencode/venv/lib/python3.15/site-packages")
if VENV.exists():
    sys.path.insert(0, str(VENV))

import uharfbuzz as hb  # noqa: E402
from fontTools.pens.boundsPen import BoundsPen  # noqa: E402
from fontTools.pens.svgPathPen import SVGPathPen  # noqa: E402
from fontTools.pens.transformPen import TransformPen  # noqa: E402
from fontTools.ttLib import TTFont  # noqa: E402

FONT = ROOT / "scripts" / "fonts" / "al-diwani-al-majd" / "al-diwani-al-majd.ttf"
OUT = ROOT / "src" / "generated" / "calligraphy.json"

PHRASES = {
    "bismillah": {
        "text": "بسم الله الرحمن الرحيم",
        "label": "Bismillahirrahmanirrahim",
        "size": 200,
        "pad": 38,
    },
    "sakan": {
        "text": "يا سكن النفس ومأمنها",
        "label": "Ya sakanan-nafsi wa ma'manaha",
        "size": 200,
        "pad": 38,
    },
    "ayat_1": {
        "text": "ومن آياته أن خلق لكم من أنفسكم أزواجا",
        "label": "Wa min ayatihi an khalaqa lakum min anfusikum azwaja",
        "size": 200,
        "pad": 38,
    },
    "ayat_2": {
        "text": "لتسكنوا إليها وجعل بينكم مودة ورحمة",
        "label": "Litaskunu ilayha wa ja'ala baynakum mawaddatan wa rahmah",
        "size": 200,
        "pad": 38,
    },
    "barak_short": {
        "text": "بارك الله لكما",
        "label": "Barakallahu lakuma",
        "size": 200,
        "pad": 38,
    },
    "barak_full": {
        "text": "بارك الله لكما وبارك عليكما وجمع بينكما في خير",
        "label": "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fi khair",
        "size": 200,
        "pad": 38,
    },
    "sakinah": {
        "text": "السكينة",
        "label": "As-sakinah",
        "size": 260,
        "pad": 42,
    },
    "mawaddah": {
        "text": "المودة",
        "label": "Al-mawaddah",
        "size": 260,
        "pad": 42,
    },
    "rahmah": {
        "text": "الرحمة",
        "label": "Ar-rahmah",
        "size": 260,
        "pad": 42,
    },
}

HARAKAT = set(range(0x064B, 0x0660)) | {0x0670} | set(range(0x06D6, 0x06EE))


def assert_clean_arabic(text: str) -> None:
    marks = [ch for ch in text if ord(ch) in HARAKAT]
    if marks:
        raise ValueError(f"harakat found in {text!r}: {marks!r}")
    if "\u0640" in text:
        raise ValueError(f"tatweel found in {text!r}")


def fmt(v: float) -> str:
    s = f"{v:.1f}"
    if s.endswith(".0"):
        s = s[:-2]
    if s == "-0":
        s = "0"
    return s


def shape_phrase(font_path: Path, text: str, size: float, pad: float):
    blob = hb.Blob.from_file_path(str(font_path))
    face = hb.Face(blob)
    hb_font = hb.Font(face)
    hb_font.scale = (face.upem, face.upem)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    buf.direction = "rtl"
    buf.script = "arab"
    buf.language = "ar"
    hb.shape(hb_font, buf, {"kern": True, "liga": True, "calt": True, "mark": True, "mkmk": True})

    tt = TTFont(str(font_path))
    glyphs = tt.getGlyphSet()
    order = tt.getGlyphOrder()
    upem = tt["head"].unitsPerEm
    scale = size / upem

    x = 0.0
    parts = []
    bounds = []
    missing = []
    glyph_report = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        gname = order[info.codepoint]
        if gname == ".notdef":
            missing.append(info.codepoint)
            continue
        pen = SVGPathPen(glyphs, ntos=fmt)
        transform = TransformPen(pen, (scale, 0, 0, -scale, (x + pos.x_offset) * scale, -pos.y_offset * scale))
        glyphs[gname].draw(transform)
        d = pen.getCommands()
        if d:
            parts.append(d)
        bp = BoundsPen(glyphs)
        glyphs[gname].draw(bp)
        if bp.bounds:
            xmin, ymin, xmax, ymax = bp.bounds
            gx, gy = x + pos.x_offset, pos.y_offset
            gb = (gx * scale + xmin * scale, -gy * scale - ymax * scale, gx * scale + xmax * scale, -gy * scale - ymin * scale)
            bounds.append(gb)
            glyph_report.append({"glyph": gname, "x": round(gb[0], 1), "w": round(gb[2] - gb[0], 1)})
        x += pos.x_advance

    if missing:
        raise RuntimeError(f"Missing glyphs for {text!r}: {missing}")
    minx = min(b[0] for b in bounds)
    miny = min(b[1] for b in bounds)
    maxx = max(b[2] for b in bounds)
    maxy = max(b[3] for b in bounds)
    vx, vy = minx - pad, miny - pad
    vw, vh = (maxx - minx) + 2 * pad, (maxy - miny) + 2 * pad
    return {
        "d": " ".join(parts),
        "ink": {"x": minx, "y": miny, "w": maxx - minx, "h": maxy - miny},
        "viewBox": [vx, vy, vw, vh],
        "glyphs": glyph_report,
    }


def sweep_path(ink, view_box):
    """A right-to-left meandering broad-pen stroke covering the phrase."""
    x0, y0, w, h = ink["x"], ink["y"], ink["w"], ink["h"]
    right, left = x0 + w + 18, x0 - 18
    mid = y0 + h * 0.5
    amp = h * 0.035
    bend1 = mid + amp
    bend2 = mid - amp
    p1x = right - w * 0.32
    p2x = right - w * 0.68
    return (
        f"M {fmt(right)} {fmt(mid + amp * 0.4)} "
        f"C {fmt(p1x)} {fmt(bend1)}, {fmt(p1x - w * 0.08)} {fmt(bend2)}, {fmt((p1x + p2x) / 2)} {fmt(mid)} "
        f"C {fmt(p2x + w * 0.08)} {fmt(bend1)}, {fmt(p2x)} {fmt(bend2)}, {fmt(left)} {fmt(mid - amp * 0.4)}"
    )


def render_snippet(key: str, p: dict, shaped: dict) -> dict:
    vx, vy, vw, vh = shaped["viewBox"]
    ink = shaped["ink"]
    pen_d = sweep_path(ink, shaped["viewBox"])
    pen_w = ink["h"] * 1.18
    mask_id = f"cal-{key}-mask"
    cls = f"cal cal--{key}"
    label = html.escape(p["label"], quote=True)
    vb = f"{fmt(vx)} {fmt(vy)} {fmt(vw)} {fmt(vh)}"
    snippet = (
        f'<svg class="{cls}" data-cal="{key}" viewBox="{vb}" role="img" aria-label="{label}">'
        f'<defs><mask id="{mask_id}" maskUnits="userSpaceOnUse" x="{fmt(vx)}" y="{fmt(vy)}" width="{fmt(vw)}" height="{fmt(vh)}">'
        f'<path class="cal__pen" d="{pen_d}" pathLength="1" fill="none" stroke="var(--color-mask)" stroke-width="{fmt(pen_w)}" stroke-linecap="round"/>'
        f'</mask></defs>'
        f'<path class="cal__ink" d="{shaped["d"]}" fill="currentColor" mask="url(#{mask_id})"/>'
        f'<path class="cal__trace" d="{shaped["d"]}" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke" pathLength="1"/>'
        f'</svg>'
    )
    return {
        "key": key,
        "label": p["label"],
        "text": p["text"],
        "viewBox": vb,
        "font": "Al-Diwani Al-Majd",
        "width": round(vw, 1),
        "height": round(vh, 1),
        "ratio": round(vw / vh, 3),
        "penWidth": round(pen_w, 1),
        "snippet": snippet,
    }


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    out = {}
    for key, p in PHRASES.items():
        assert_clean_arabic(p["text"])
        shaped = shape_phrase(FONT, p["text"], p["size"], p["pad"])
        out[key] = render_snippet(key, p, shaped)
        print(f"{key:12s} viewBox {out[key]['viewBox']}  ratio {out[key]['ratio']}  bytes {len(out[key]['snippet'])}")
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
