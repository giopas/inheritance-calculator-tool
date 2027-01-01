#!/usr/bin/env python3
"""Retakes the README pictures from dist/index.html: npm run build && python3 tools/shots.py"""
import os, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 1100, "height": 760}, locale="en").new_page()
    pg.goto((ROOT / "dist/index.html").as_uri()); pg.select_option("#pJ", "IT"); pg.select_option("#langA", "en"); pg.wait_for_timeout(300)
    pg.screenshot(path=str(ROOT / "screenshots/01-start.png"))
    pg.click("#ppriv"); pg.select_option("#langB", "en"); pg.select_option("#cb", "3"); pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(300)
    pg.screenshot(path=str(ROOT / "screenshots/02-family.png"))
    pg.evaluate("[...document.querySelectorAll('#cmp > div')].find(x=>x.querySelector('h3').textContent==='Finland').scrollIntoView()"); pg.screenshot(path=str(ROOT / "screenshots/03-all-laws.png"))
