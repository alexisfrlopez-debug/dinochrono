#!/usr/bin/env python3
"""Capture photo-animé : dino choisi (teinte) en jeu 2D + 3D, options."""
import sys
from playwright.sync_api import sync_playwright

B = "file:///home/z/my-project/work/dinochrono/game/index.html"

def run(url, out, dino=None, wait=4.0):
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        page = ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.goto(url)
        if dino is not None:
            page.evaluate(f"() => {{ Save.data.dino = {dino}; Save.save(); }}")
        page.wait_for_timeout(int(wait * 1000))
        page.screenshot(path=out)
        browser.close()
        return errs

# 1. jeu 2D photo-animé, dino BLUB (bleu)
e1 = run(f"{B}?style=5&etat=joue&bot=1&dieu=1&era=4&dist=300", "/tmp/probe/photo-2d-blub.png", dino=2, wait=4)
print("2D BLUB:", "OK" if not e1 else e1[:3])

# 2. course 3D photo-animé, dino BLUB
e2 = run(f"{B}?style=5&mode3d=1&etat=joue&bot=1&dieu=1&era=4&dist=300", "/tmp/probe/photo-3d-blub.png", dino=2, wait=4.5)
print("3D BLUB:", "OK" if not e2 else e2[:3])

# 3. écran OPTIONS en style 5 (lisibilité des textes)
e3 = run(f"{B}?style=5&etat=options", "/tmp/probe/photo-options.png", wait=2.5)
print("OPTIONS st5:", "OK" if not e3 else e3[:3])
