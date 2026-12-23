#!/usr/bin/env python3
"""Mesure le FPS moyen du jeu en 1920x1080 sur quelques secondes."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "file:///home/z/my-project/work/dinochrono/game/index.html?etat=joue&era=6&bot=1&dieu=1"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 1920, 'height': 1080})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(url)
    page.wait_for_timeout(4500)  # attendre la fin de l'intro + un peu de jeu
    fps = page.evaluate("""() => new Promise(res => {
        let n = 0; const t0 = performance.now();
        const f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f);
                          else res(Math.round(n / ((performance.now() - t0) / 1000))); };
        requestAnimationFrame(f);
    })""")
    print(f"FPS moyen (1920x1080) : {fps}")
    if errs:
        print("Erreurs :", errs[:5])
    b.close()
