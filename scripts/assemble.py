#!/usr/bin/env python3
"""Assemble the static invitation from src/index.html and generated vector art."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "index.html"
OUT = ROOT / "index.html"
GEN = ROOT / "src" / "generated"


def main():
    template = SRC.read_text(encoding="utf-8")
    cal = json.loads((GEN / "calligraphy.json").read_text(encoding="utf-8"))
    bot = json.loads((GEN / "botanicals.json").read_text(encoding="utf-8"))

    def replace_cal(m):
        key = m.group(1)
        if key not in cal:
            raise KeyError(f"unknown calligraphy key {key}")
        return cal[key]["snippet"]

    def replace_bot(m):
        key = m.group(1)
        if key not in bot:
            raise KeyError(f"unknown botanical key {key}")
        return bot[key]

    html = re.sub(r"\{\{cal:([a-z0-9_]+)\}\}", replace_cal, template)
    html = re.sub(r"\{\{bot:([a-z0-9_]+)\}\}", replace_bot, html)

    leftovers = re.findall(r"\{\{[^}]+\}\}", html)
    if leftovers:
        raise SystemExit(f"unresolved tokens: {sorted(set(leftovers))}")
    OUT.write_text(html, encoding="utf-8")
    print(f"wrote {OUT} ({len(html):,} bytes)")


if __name__ == "__main__":
    main()
