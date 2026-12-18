#!/usr/bin/env python3
"""Generate the site's layered hairline botanicals as reusable SVG symbols
and pre-composed arrangements. Every colour is currentColor so the same art
works on tusk-white and deep-sage surfaces through CSS tokens.
"""
from __future__ import annotations

import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "generated" / "botanicals.json"


def f(v: float) -> str:
    s = f"{v:.1f}"
    if s.endswith(".0"):
        s = s[:-2]
    if s == "-0":
        s = "0"
    return s


# ---------------------------------------------------------------- symbols ----

def sym_olive_leaf() -> str:
    body = (
        '<path d="M0 0C18-20 54-23 100-2 66 14 26 12 0 0Z" fill="currentColor" fill-opacity=".075"/>'
        '<path d="M0 0C18-20 54-23 100-2 66 14 26 12 0 0Z" fill="none" stroke="currentColor" stroke-width=".9"/>'
        '<path d="M7-1C32-8 62-8 92-2" fill="none" stroke="currentColor" stroke-width=".65" stroke-opacity=".62"/>'
        '<path d="M28-5C35-12 43-16 52-17M29-5C36 2 45 6 55 8M50-7C57-11 63-13 70-13M51-6C57-1 64 2 71 3" fill="none" stroke="currentColor" stroke-width=".5" stroke-opacity=".38"/>'
    )
    return f'<symbol id="bo-olive-leaf" viewBox="-4 -24 108 44" overflow="visible">{body}</symbol>'


def sym_euc_leaf() -> str:
    body = (
        '<path d="M0 0C5-22 27-36 49-30 68-25 76 2 59 19 41 35 11 24 0 0Z" fill="currentColor" fill-opacity=".07"/>'
        '<path d="M0 0C5-22 27-36 49-30 68-25 76 2 59 19 41 35 11 24 0 0Z" fill="none" stroke="currentColor" stroke-width=".9"/>'
        '<path d="M5-1C25-11 47-16 67-8" fill="none" stroke="currentColor" stroke-width=".65" stroke-opacity=".6"/>'
        '<path d="M22-9C25-19 33-26 43-28M28-11C31 0 38 9 49 15M45-14C50-21 56-24 62-23M45-11C50-4 55 2 61 5" fill="none" stroke="currentColor" stroke-width=".5" stroke-opacity=".36"/>'
    )
    return f'<symbol id="bo-euc-leaf" viewBox="-4 -36 84 76" overflow="visible">{body}</symbol>'


def sym_euc_slim() -> str:
    body = (
        '<path d="M0 0C14-18 46-26 88-8 58 12 22 12 0 0Z" fill="currentColor" fill-opacity=".065"/>'
        '<path d="M0 0C14-18 46-26 88-8 58 12 22 12 0 0Z" fill="none" stroke="currentColor" stroke-width=".85"/>'
        '<path d="M5-1C26-8 52-10 82-7" fill="none" stroke="currentColor" stroke-width=".55" stroke-opacity=".55"/>'
    )
    return f'<symbol id="bo-euc-slim" viewBox="-4 -28 98 44" overflow="visible">{body}</symbol>'


def sym_orchid_leaf() -> str:
    body = (
        '<path d="M0 0C22-30 76-40 142-12 96 16 36 20 0 0Z" fill="currentColor" fill-opacity=".06"/>'
        '<path d="M0 0C22-30 76-40 142-12 96 16 36 20 0 0Z" fill="none" stroke="currentColor" stroke-width="1"/>'
        '<path d="M5-1C44-17 88-21 134-12" fill="none" stroke="currentColor" stroke-width=".6" stroke-opacity=".55"/>'
        '<path d="M38-13C54-25 72-30 90-29M56-16C72-8 88-3 104-2" fill="none" stroke="currentColor" stroke-width=".5" stroke-opacity=".3"/>'
    )
    return f'<symbol id="bo-orchid-leaf" viewBox="-4 -42 154 62" overflow="visible">{body}</symbol>'


def sym_orchid() -> str:
    # centred on the column at (0,0); petals open upward (-y)
    outline = 'fill="currentColor" fill-opacity=".055" stroke="currentColor" stroke-width=".95" stroke-linejoin="round"'
    lip = 'fill="currentColor" fill-opacity=".13" stroke="currentColor" stroke-width=".95" stroke-linejoin="round"'
    vein = 'fill="none" stroke="currentColor" stroke-width=".5" stroke-opacity=".4" stroke-linecap="round"'
    dorsal = "M0-6C-9-24-13-48 0-66 13-48 9-24 0-6Z"
    lwing = "M-5-4C-20-22-48-30-62-18-74-6-58 14-22 10-14 9-8 2-5-4Z"
    rwing = "M5-4C20-22 48-30 62-18 74-6 58 14 22 10 14 9 8 2 5-4Z"
    lsepal = "M-4 0C-15 10-25 30-32 55-36 43-35 20-11-3Z"
    rsepal = "M4 0C15 10 25 30 32 55 36 43 35 20 11-3Z"
    lip_d = "M-10 4C-19 16-15 32-5 43-2 37-1 33 0 29 1 33 2 37 5 43 15 32 19 16 10 4 6 11 2 13 0 15-2 13-6 11-10 4Z"
    body = (
        f'<path d="{dorsal}" {outline}/><path d="M0-14V-57" {vein}/><path d="M-4-20C-6-34-5-46-2-54M4-20C6-34 5-46 2-54" {vein}/>'
        f'<path d="{lsepal}" {outline}/><path d="{rsepal}" {outline}/>'
        f'<path d="M-12-2C-19 9-24 24-28 40M12-2C19 9 24 24 28 40" {vein}/>'
        f'<path d="{lwing}" {outline}/><path d="{rwing}" {outline}/>'
        f'<path d="M-14-4C-28-14-42-18-54-14M-16 2C-30-4-44-6-58-4M-10 6C-24 2-38 2-50 6" {vein}/>'
        f'<path d="M14-4C28-14 42-18 54-14M16 2C30-4 44-6 58-4M10 6C24 2 38 2 50 6" {vein}/>'
        f'<path d="{lip_d}" {lip}/>'
        f'<path d="M-9 12C-14 20-12 30-6 36M9 12C14 20 12 30 6 36M0 17V36" {vein}/>'
        f'<path d="M-4 41C-9 49-5 55 0 51 5 55 9 49 4 41" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round"/>'
        f'<path d="M-5-4C-6 3-4 9 0 11 4 9 6 3 5-4 2-1-2-1-5-4Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width=".85"/>'
        f'<path d="M-3 1C-2 5-1 7 0 8 1 7 2 5 3 1" {vein}/>'
    )
    return f'<symbol id="bo-orchid" viewBox="-78 -72 156 134" overflow="visible">{body}</symbol>'


def sym_jasmine() -> str:
    outline = 'fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-width=".85" stroke-linejoin="round"'
    vein = 'fill="none" stroke="currentColor" stroke-width=".45" stroke-opacity=".42" stroke-linecap="round"'
    petals = []
    # back ring, slightly larger and fainter
    for i, ang in enumerate((18, 90, 162, 234, 306)):
        petals.append(
            f'<g transform="rotate({ang})"><path d="M0-3C-7-11-9-25 0-35 9-25 7-11 0-3Z" fill="currentColor" fill-opacity=".04" stroke="currentColor" stroke-width=".85" stroke-linejoin="round"/>'
            f'<path d="M0-10V-29" {vein}/></g>'
        )
    # front ring, rotated 36 degrees
    for i, ang in enumerate((54, 126, 198, 270, 342)):
        petals.append(
            f'<g transform="rotate({ang})"><path d="M0-2C-7-10-10-22 0-32 10-22 7-10 0-2Z" {outline}/>'
            f'<path d="M0-9V-26" {vein}/></g>'
        )
    centre = (
        '<circle r="4.2" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width=".8"/>'
        '<path d="M-2.2 1.6 0 5 2.2 1.6M0-5V-1M-4.4-1.2-1.6-2.6M4.4-1.2 1.6-2.6" fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round"/>'
    )
    body = "".join(petals) + centre
    return f'<symbol id="bo-jasmine" viewBox="-40 -40 80 80" overflow="visible">{body}</symbol>'


def sym_jasmine_bud() -> str:
    body = (
        '<path d="M0 0C4-11 14-18 24-15 30-13 33-7 32 0 28 8 18 10 8 7 4 5 1 3 0 0Z" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-width=".85"/>'
        '<path d="M4 2C11-4 20-8 29-5M4 3C12 0 21-1 30-2" fill="none" stroke="currentColor" stroke-width=".5" stroke-opacity=".45"/>'
        '<path d="M0 0C1-5 2-9 5-11M0 0C-3-5-6-8-9-9M0 0C-3-2-7-2-10-1" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round"/>'
    )
    return f'<symbol id="bo-jasmine-bud" viewBox="-12 -20 48 32" overflow="visible">{body}</symbol>'


def sym_olive_fruit() -> str:
    body = (
        '<ellipse cx="0" cy="0" rx="7.5" ry="11" fill="currentColor" fill-opacity=".09" stroke="currentColor" stroke-width=".85"/>'
        '<path d="M-3-5C-1-8 2-8 4-6" fill="none" stroke="currentColor" stroke-width=".55" stroke-opacity=".45" stroke-linecap="round"/>'
    )
    return f'<symbol id="bo-olive-fruit" viewBox="-10 -13 20 26" overflow="visible">{body}</symbol>'


def sym_sprig() -> str:
    # a small three-leaf filler
    body = (
        f'<use href="#bo-olive-leaf" transform="rotate(-34) scale(.42)"/><use href="#bo-olive-leaf" transform="rotate(22) scale(.36)"/>'
        f'<use href="#bo-euc-slim" transform="rotate(-78) scale(.34)"/><use href="#bo-euc-slim" transform="rotate(64) scale(.3)"/>'
    )
    return f'<symbol id="bo-sprig" viewBox="-30 -30 64 64" overflow="visible">{body}</symbol>'


def symbols() -> str:
    import re
    raw = "".join(
        [sym_olive_leaf(), sym_euc_leaf(), sym_euc_slim(), sym_orchid_leaf(), sym_orchid(), sym_jasmine(), sym_jasmine_bud(), sym_olive_fruit(), sym_sprig()]
    )
    # Plain groups in <defs> (not <symbol>) keep <use> free of nested viewports.
    raw = re.sub(r'<symbol id="([^"]+)"[^>]*>', r'<g id="\1">', raw)
    return raw.replace("</symbol>", "</g>")


# --------------------------------------------------------------- geometry ----

def cubic(p0, p1, p2, p3, t):
    u = 1 - t
    x = u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0]
    y = u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]
    dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0])
    dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])
    return x, y, math.degrees(math.atan2(dy, dx))


def curve_d(p0, p1, p2, p3):
    return f"M{f(p0[0])} {f(p0[1])}C{f(p1[0])} {f(p1[1])} {f(p2[0])} {f(p2[1])} {f(p3[0])} {f(p3[1])}"


def use(sym, x, y, rot=0, s=1.0, cls="", extra=""):
    sy = s
    if isinstance(s, tuple):
        s, sy = s
    tr = f"translate({f(x)} {f(y)}) rotate({f(rot)}) scale({s:.3f} {sy:.3f})"
    c = f' class="{cls}"' if cls else ""
    return f'<use href="#{sym}" transform="{tr}"{c}{extra}/>'


def wire_spray(p0, p1, p2, p3, leaves, sym="bo-olive-leaf", seed=1, size0=0.72, size1=0.36, start=0.12, end=0.94, spread=(34, 58), stalk=True, cls="", jitter=0.0):
    rng = random.Random(seed)
    out = []
    if stalk:
        out.append(f'<path d="{curve_d(p0, p1, p2, p3)}" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>')
    for i in range(leaves):
        t = start + (end - start) * (i / max(1, leaves - 1))
        x, y, ang = cubic(p0, p1, p2, p3, t)
        side = -1 if i % 2 == 0 else 1
        off = (spread[0] + (spread[1] - spread[0]) * rng.random()) * side
        sc = size0 + (size1 - size0) * (t - start) / max(0.001, end - start)
        sc *= 0.92 + 0.16 * rng.random()
        out.append(use(sym, x, y, ang + off + rng.uniform(-6, 6), sc, cls))
    return "".join(out)


def olive_branch(p0, p1, p2, p3, leaves=10, seed=1, size0=0.8, size1=0.38, fruit=True, cls="", flip=False):
    rng = random.Random(seed)
    d = curve_d(p0, p1, p2, p3)
    out = [f'<path d="{d}" fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round"/>']
    for i in range(leaves):
        t = 0.1 + 0.84 * (i / max(1, leaves - 1))
        x, y, ang = cubic(p0, p1, p2, p3, t)
        side = -1 if i % 2 == 0 else 1
        off = side * (36 + 24 * rng.random())
        sc = size0 + (size1 - size0) * t
        sc *= 0.9 + 0.2 * rng.random()
        out.append(use("bo-olive-leaf", x, y, ang + off + rng.uniform(-5, 5), sc, cls))
    if fruit:
        for t, side, sc in ((0.28, 1, 0.95), (0.42, -1, 0.82), (0.58, 1, 0.78)):
            x, y, ang = cubic(p0, p1, p2, p3, t)
            out.append(use("bo-olive-fruit", x + side * 13, y + 14, ang + side * 20, sc, cls))
    return "".join(out)


def eucalyptus_spray(p0, p1, p2, p3, leaves=9, seed=1, size0=0.82, size1=0.42, sym="bo-euc-leaf", cls=""):
    rng = random.Random(seed)
    out = [f'<path d="{curve_d(p0, p1, p2, p3)}" fill="none" stroke="currentColor" stroke-width=".95" stroke-linecap="round"/>']
    for i in range(leaves):
        t = 0.1 + 0.86 * (i / max(1, leaves - 1))
        x, y, ang = cubic(p0, p1, p2, p3, t)
        side = -1 if i % 2 == 0 else 1
        off = side * (48 + 38 * rng.random())
        sc = size0 + (size1 - size0) * t
        sc *= 0.88 + 0.22 * rng.random()
        out.append(use(sym, x, y, ang + off + rng.uniform(-8, 8), sc, cls))
    return "".join(out)


def jasmine_vine(p0, p1, p2, p3, flowers=4, seed=1, size0=0.86, size1=0.5, cls="", leaves=True):
    rng = random.Random(seed)
    out = [f'<path d="{curve_d(p0, p1, p2, p3)}" fill="none" stroke="currentColor" stroke-width=".95" stroke-linecap="round"/>']
    ts = [0.28, 0.5, 0.7, 0.88][:flowers]
    if flowers == 3:
        ts = [0.34, 0.62, 0.86]
    for i, t in enumerate(ts):
        x, y, ang = cubic(p0, p1, p2, p3, t)
        sc = size0 + (size1 - size0) * t
        out.append(use("bo-jasmine", x + rng.uniform(-5, 5), y + rng.uniform(-4, 4), rng.uniform(0, 72), sc, cls))
        if leaves and i < len(ts) - 1:
            lx, ly, la = cubic(p0, p1, p2, p3, min(0.98, t + 0.1))
            out.append(use("bo-olive-leaf", lx, ly, la + (60 if i % 2 else -60), 0.46 + 0.08 * rng.random(), cls))
    x, y, ang = cubic(p0, p1, p2, p3, 0.99)
    out.append(use("bo-jasmine-bud", x, y, ang, 0.9, cls))
    return "".join(out)


def orchid_spray(spine, blooms, buds=3, leaves=None, cls="", seed=3, scale0=0.9, scale1=0.5, leaf_cls=""):
    """spine: (p0,p1,p2,p3); blooms: list of t values along the spine."""
    p0, p1, p2, p3 = spine
    rng = random.Random(seed)
    out = [f'<path d="{curve_d(p0, p1, p2, p3)}" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/>']
    for i, t in enumerate(blooms):
        x, y, ang = cubic(p0, p1, p2, p3, t)
        frac = i / max(1, len(blooms) - 1)
        sc = (scale0 + (scale1 - scale0) * frac) * (0.95 + 0.1 * rng.random())
        side = -1 if i % 2 == 0 else 1
        # blooms hang toward the outside of the arch and tilt down slightly
        rot = ang + side * 56 + rng.uniform(-8, 8)
        bx = x + side * 10
        by = y + 8
        out.append(f'<path d="M{f(x)} {f(y)}L{f(bx)} {f(by)}" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round"/>')
        out.append(use("bo-orchid", bx, by, rot, sc, cls))
    for i in range(buds):
        t = 0.93 + 0.015 * i
        x, y, ang = cubic(p0, p1, p2, p3, min(1.0, t))
        side = -1 if (i + len(blooms)) % 2 == 0 else 1
        out.append(use("bo-jasmine-bud", x, y, ang + side * 34 + 18, 0.95 - 0.12 * i, cls))
    if leaves:
        for (x, y, rot, s) in leaves:
            out.append(use("bo-orchid-leaf", x, y, rot, s, leaf_cls or cls))
    return "".join(out)


def curly_tendril(x, y, rot=0, s=1.0, cls=""):
    d = "M0 0C12-4 20 4 18 14 16 24 4 26 2 18 0 12 8 10 10 14"
    return f'<g transform="translate({f(x)} {f(y)}) rotate({rot}) scale({s})" class="{cls}"><path d="{d}" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round"/></g>'


# ------------------------------------------------------------ arrangements ----

def arch_svg(vb_w, vb_h, arch_x0, arch_x1, top, apex, base, inner=15):
    cx = (arch_x0 + arch_x1) / 2
    return (
        f'<path class="arch__fill" d="M{f(arch_x0)} {f(base)}V{f(top + 140)}C{f(arch_x0)} {f(top + 40)} {f(cx - (cx - arch_x0) * 0.42)} {f(apex + 52)} {f(cx)} {f(apex)} '
        f'C{f(cx + (arch_x1 - cx) * 0.42)} {f(apex + 52)} {f(arch_x1)} {f(top + 40)} {f(arch_x1)} {f(top + 140)}V{f(base)}Z"/>'
        f'<path class="arch__line" d="M{f(arch_x0)} {f(base)}V{f(top + 140)}C{f(arch_x0)} {f(top + 40)} {f(cx - (cx - arch_x0) * 0.42)} {f(apex + 52)} {f(cx)} {f(apex)} '
        f'C{f(cx + (arch_x1 - cx) * 0.42)} {f(apex + 52)} {f(arch_x1)} {f(top + 40)} {f(arch_x1)} {f(top + 140)}V{f(base)}"/>'
        f'<path class="arch__line arch__line--inner" d="M{f(arch_x0 + inner)} {f(base)}V{f(top + 144)}C{f(arch_x0 + inner)} {f(top + 56)} {f(cx - (cx - arch_x0 - inner) * 0.42)} {f(apex + 68)} {f(cx)} {f(apex + 20)} '
        f'C{f(cx + (cx - arch_x0 - inner) * 0.42)} {f(apex + 68)} {f(arch_x1 - inner)} {f(top + 56)} {f(arch_x1 - inner)} {f(top + 144)}V{f(base)}"/>'
        f'<path class="arch__line arch__line--plinth" d="M{f(arch_x0 - 26)} {f(base)}H{f(arch_x1 + 26)}M{f(arch_x0 - 12)} {f(base + 12)}H{f(arch_x1 + 12)}"/>'
        f'<path class="arch__line arch__line--keystone" d="M{f(cx)} {f(apex - 14)}l7 10-7 10-7-10Z"/>'
    )


def hero_garden() -> str:
    W, H = 640, 860
    back = []
    mid = []
    front = []
    # arch structure (the geometric rosette is layered behind this SVG in CSS)
    art = [arch_svg(W, H, 138, 502, 150, 74, 842)]
    # BACK depth: tall silver eucalyptus outside the arch, airy
    back.append(eucalyptus_spray((128, 842), (54, 640), (44, 470), (118, 262), leaves=11, seed=11, size0=0.82, size1=0.46))
    back.append(eucalyptus_spray((514, 842), (596, 654), (606, 488), (542, 310), leaves=10, seed=12, size0=0.78, size1=0.42, sym="bo-euc-slim"))
    back.append(eucalyptus_spray((470, 838), (550, 672), (558, 572), (516, 492), leaves=7, seed=13, size0=0.66, size1=0.36))
    # MID depth: olive branches hugging the arch line
    mid.append(olive_branch((144, 842), (118, 640), (128, 420), (206, 226), leaves=12, seed=21, size0=0.8, size1=0.4))
    mid.append(olive_branch((500, 842), (532, 700), (520, 506), (462, 344), leaves=10, seed=22, size0=0.76, size1=0.4))
    mid.append(olive_branch((160, 812), (200, 690), (284, 598), (356, 596), leaves=7, seed=23, size0=0.58, size1=0.32, fruit=False))
    # main orchid spray, rising along the inside left of the arch and arcing to the top
    mid.append(
        orchid_spray(
            ((176, 842), (166, 650), (210, 396), (334, 250)),
            blooms=[0.34, 0.49, 0.63, 0.76, 0.88],
            buds=3,
            leaves=[(166, 842, -150, 1.08), (172, 842, -108, 0.96), (180, 842, -62, 0.88)],
            seed=31,
            scale0=1.0,
            scale1=0.58,
            cls="",
        )
    )
    # secondary small orchid spray at right base
    mid.append(
        orchid_spray(
            ((494, 842), (526, 742), (540, 650), (512, 560)),
            blooms=[0.3, 0.52, 0.74],
            buds=2,
            leaves=[(500, 842, -28, 0.82)],
            seed=32,
            scale0=0.74,
            scale1=0.52,
            cls="",
        )
    )
    # FRONT depth: jasmine clusters, buds and tendrils
    front.append(jasmine_vine((150, 836), (184, 742), (170, 652), (214, 566), flowers=3, seed=41, size0=0.92, size1=0.66))
    front.append(jasmine_vine((472, 300), (428, 258), (392, 236), (352, 208), flowers=3, seed=42, size0=0.7, size1=0.48))
    front.append(jasmine_vine((520, 838), (550, 760), (556, 704), (528, 648), flowers=2, seed=43, size0=0.68, size1=0.55, leaves=False))
    front.append(curly_tendril(206, 570, -28, 1.15))
    front.append(curly_tendril(338, 238, 24, 0.95))
    front.append(curly_tendril(524, 648, 70, 0.9))

    layers = (
        f'<g class="botanical__layer botanical__layer--back" data-depth="0.45">{"".join(back)}</g>'
        f'<g class="botanical__layer botanical__layer--mid" data-depth="0.8">{"".join(mid)}</g>'
        f'<g class="botanical__layer botanical__layer--front" data-depth="1.2">{"".join(front)}</g>'
    )
    return (
        f'<svg class="botanical botanical--hero" viewBox="0 0 {W} {H}" role="img" aria-label="Ilustrasi taman hairline dengan anggrek putih, melati, zaitun, dan eukaliptus di dalam lengkung mihrab">'
        f'<g class="botanical__art">{art[0]}{layers}</g></svg>'
    )


def mempelai_garden() -> str:
    W, H = 1000, 640
    back, mid, front = [], [], []
    # left cluster anchored around (170, 590) flowing up and inward
    back.append(eucalyptus_spray((116, 610), (58, 452), (70, 302), (184, 196), leaves=10, seed=71, size0=0.82, size1=0.42))
    back.append(eucalyptus_spray((476, 624), (438, 520), (360, 426), (256, 398), leaves=8, seed=72, size0=0.64, size1=0.34, sym="bo-euc-slim"))
    mid.append(olive_branch((188, 608), (212, 464), (296, 342), (424, 300), leaves=10, seed=73, size0=0.72, size1=0.36))
    mid.append(olive_branch((154, 600), (138, 512), (180, 420), (258, 358), leaves=8, seed=74, size0=0.62, size1=0.32, fruit=False))
    mid.append(
        orchid_spray(((126, 614), (160, 498), (238, 382), (372, 340)), blooms=[0.3, 0.47, 0.64, 0.8], buds=2,
                     leaves=[(120, 618, -166, 0.86), (126, 618, -126, 0.78)], seed=75, scale0=0.88, scale1=0.54)
    )
    front.append(jasmine_vine((214, 596), (286, 548), (346, 510), (414, 482), flowers=3, seed=76, size0=0.8, size1=0.56))
    front.append(jasmine_vine((150, 590), (116, 538), (140, 476), (196, 436), flowers=2, seed=77, size0=0.7, size1=0.56, leaves=False))
    front.append(curly_tendril(414, 480, 12, 1.0))

    # right cluster mirrored in spirit, not geometry
    back.append(eucalyptus_spray((884, 610), (942, 452), (930, 302), (816, 196), leaves=10, seed=81, size0=0.82, size1=0.42))
    back.append(eucalyptus_spray((524, 624), (562, 520), (640, 426), (744, 398), leaves=8, seed=82, size0=0.64, size1=0.34, sym="bo-euc-slim"))
    mid.append(olive_branch((812, 608), (788, 464), (704, 342), (576, 300), leaves=10, seed=83, size0=0.72, size1=0.36))
    mid.append(olive_branch((846, 600), (862, 512), (820, 420), (742, 358), leaves=8, seed=84, size0=0.62, size1=0.32, fruit=False))
    mid.append(
        orchid_spray(((874, 614), (840, 498), (762, 382), (628, 340)), blooms=[0.3, 0.47, 0.64, 0.8], buds=2,
                     leaves=[(880, 618, -14, 0.86), (874, 618, -54, 0.78)], seed=85, scale0=0.88, scale1=0.54)
    )
    front.append(jasmine_vine((786, 596), (714, 548), (654, 510), (586, 482), flowers=3, seed=86, size0=0.8, size1=0.56))
    front.append(jasmine_vine((850, 590), (884, 538), (860, 476), (804, 436), flowers=2, seed=87, size0=0.7, size1=0.56, leaves=False))
    front.append(curly_tendril(586, 480, 168, 1.0))

    layers = (
        f'<g class="botanical__layer botanical__layer--back" data-depth="0.4">{"".join(back)}</g>'
        f'<g class="botanical__layer botanical__layer--mid" data-depth="0.75">{"".join(mid)}</g>'
        f'<g class="botanical__layer botanical__layer--front" data-depth="1.05">{"".join(front)}</g>'
    )
    # central arch/ring for the monogram, drawn as hairline geometry
    centre = (
        '<g class="mem-ring">'
        '<circle cx="500" cy="282" r="188" fill="none" stroke="currentColor" stroke-width=".8" stroke-opacity=".5"/>'
        '<circle cx="500" cy="282" r="204" fill="none" stroke="currentColor" stroke-width=".7" stroke-opacity=".28" stroke-dasharray="1 7"/>'
        '<path d="M500 36V62M500 502V528M254 282H280M720 282H746" fill="none" stroke="currentColor" stroke-width=".8" stroke-opacity=".5"/>'
        '</g>'
    )
    return (
        f'<svg class="botanical botanical--mempelai" viewBox="0 0 {W} {H}" role="img" aria-label="Ilustrasi hairline anggrek, melati, zaitun, dan eukaliptus mengapit lingkaran kaligrafi mawaddah">'
        f'<g class="botanical__art">{centre}{layers}</g></svg>'
    )


def side_sprig_short() -> str:
    # small corner sprig, 320x320, anchored bottom-right or flipped by CSS
    back = eucalyptus_spray((28, 300), (34, 214), (72, 142), (154, 96), leaves=8, seed=91, size0=0.7, size1=0.4, sym="bo-euc-slim")
    mid = olive_branch((20, 304), (56, 230), (118, 176), (214, 148), leaves=8, seed=92, size0=0.64, size1=0.34, fruit=False)
    front = jasmine_vine((62, 288), (116, 230), (156, 196), (234, 176), flowers=3, seed=93, size0=0.74, size1=0.48)
    return (
        '<svg class="botanical botanical--sprig" viewBox="0 0 280 330" aria-hidden="true">'
        f'<g class="botanical__layer botanical__layer--back" data-depth="0.4">{back}</g>'
        f'<g class="botanical__layer botanical__layer--mid" data-depth="0.7">{mid}</g>'
        f'<g class="botanical__layer botanical__layer--front" data-depth="1">{front}</g></svg>'
    )


def footer_garden_left() -> str:
    back = eucalyptus_spray((26, 250), (44, 172), (96, 104), (184, 62), leaves=8, seed=101, size0=0.72, size1=0.38)
    mid = olive_branch((18, 254), (62, 182), (124, 128), (224, 108), leaves=8, seed=102, size0=0.62, size1=0.34, fruit=False)
    front = orchid_spray(((36, 254), (96, 206), (154, 166), (232, 150)), blooms=[0.34, 0.62, 0.86], buds=1,
                          leaves=[(30, 256, -160, 0.7)], seed=103, scale0=0.72, scale1=0.46)
    return (
        '<svg class="botanical botanical--footer" viewBox="0 0 300 280" aria-hidden="true">'
        f'<g class="botanical__layer botanical__layer--back" data-depth="0.4">{back}</g>'
        f'<g class="botanical__layer botanical__layer--mid" data-depth="0.7">{mid}</g>'
        f'<g class="botanical__layer botanical__layer--front" data-depth="1">{front}</g></svg>'
    )


def covenant_vine() -> str:
    """One long climbing vine for the pinned covenant, drawn in two cubic spans."""
    # viewBox 0 0 190 1000; draws top to bottom as the guest scrolls
    spans = [((48, -24), (128, 150), (-12, 336), (78, 506)), ((78, 506), (164, 678), (18, 830), (94, 1024))]
    stems = "".join(curve_d(*s) for s in spans)
    leaves = []
    rng = random.Random(121)
    idx = 0
    for si, sp in enumerate(spans):
        count = 9 if si == 0 else 9
        for i in range(count):
            t = 0.06 + 0.88 * (i / (count - 1))
            x, y, ang = cubic(*sp, t)
            side = -1 if idx % 2 == 0 else 1
            if si == 0 and i == 0:
                continue
            sym = "bo-olive-leaf" if idx % 3 != 1 else "bo-euc-slim"
            sc = 0.62 - 0.16 * ((si * 0.5) + 0.5 * t) + rng.uniform(-0.04, 0.04)
            leaves.append(
                f'<g class="vine__leaf">{use(sym, x, y, ang + side * (56 + 16 * rng.random()), sc)}</g>'
            )
            idx += 1
    flowers = (
        f'<g class="vine__leaf">{use("bo-jasmine", 72, 780, 20, 0.56)}</g>'
        f'<g class="vine__leaf">{use("bo-jasmine", 92, 878, 48, 0.48)}</g>'
        f'<g class="vine__leaf">{use("bo-jasmine-bud", 84, 690, 78, 0.8)}</g>'
    )
    return (
        '<svg class="vine" viewBox="0 0 190 1000" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'
        f'<path class="vine__stem" d="{stems}" pathLength="1" fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round"/>'
        f'{"".join(leaves)}{flowers}</svg>'
    )


def dark_vine() -> str:
    # light, hanging jasmine for the top corners of the deep-sage wishes band
    a = eucalyptus_spray((20, 18), (52, 76), (100, 112), (172, 150), leaves=7, seed=111, size0=0.62, size1=0.36, sym="bo-euc-slim")
    b = jasmine_vine((42, 12), (66, 72), (98, 144), (104, 212), flowers=3, seed=112, size0=0.7, size1=0.44)
    c = olive_branch((16, 20), (54, 62), (92, 92), (142, 106), leaves=6, seed=113, size0=0.52, size1=0.3, fruit=False)
    return (
        '<svg class="botanical botanical--hang" viewBox="0 0 230 250" aria-hidden="true">'
        f'<g class="botanical__layer botanical__layer--back" data-depth="0.4">{a}</g>'
        f'<g class="botanical__layer botanical__layer--mid" data-depth="0.7">{c}</g>'
        f'<g class="botanical__layer botanical__layer--front" data-depth="1">{b}</g></svg>'
    )


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    data = {
        "symbols": symbols(),
        "hero": hero_garden(),
        "mempelai": mempelai_garden(),
        "sprig": side_sprig_short(),
        "footer": footer_garden_left(),
        "hang": dark_vine(),
        "vine_left": covenant_vine(),
        "vine_right": covenant_vine(),
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    for k, v in data.items():
        print(f"{k:10s} {len(v):6d} bytes")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
