#!/usr/bin/env python3
"""Draws the app's icons (a small family tree) as PNG files in src/icons: python3 tools/icons.py"""
import os, pathlib
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(__file__).resolve().parent.parent / "src/icons"
# everything stays inside the middle 80%, so a phone can cut the corners into a circle
SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{0}" height="{0}"><rect width="512" height="512" fill="#3b1236"/>
<path d="M256 190v68M160 318v-60h192v60" fill="none" stroke="#f8d3e6" stroke-width="16"/>
<rect x="166" y="112" width="180" height="92" rx="46" fill="#ff7d5c"/><rect x="104" y="306" width="112" height="92" rx="18" fill="#f8d3e6"/><rect x="296" y="306" width="112" height="92" rx="18" fill="#f8d3e6"/></svg>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox"])
    for size in (180, 192, 512):
        pg = b.new_page(viewport={"width": size, "height": size}); pg.set_content("<style>body{margin:0}svg{display:block}</style>" + SVG.format(size)); pg.screenshot(path=str(OUT / f"icon-{size}.png"))
