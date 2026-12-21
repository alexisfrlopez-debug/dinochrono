#!/usr/bin/env python3
"""Sonde : les étiquettes/textes s'affichent-ils toujours en 2D (calque net) ?"""
from playwright.sync_api import sync_playwright

URL = ("file:///home/z/my-project/dinochrono/game/index.html"
       "?era=0&etat=joue&bot=1&dieu=1&dist=20&style=5&difficulte=0")

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL)
    seen = []
    for i in range(14):
        page.wait_for_timeout(500)
        st = page.evaluate("""() => {
            const J = Jeu;
            return {
                etiquettes: J.etiquettes.liste.map(e => ({t: e.titre, vie: +e.vie.toFixed(2), x: Math.round(e.cible.x||-9)})),
                textes: J.textes.liste.length,
                obstacles: J.obstacles.length,
                premierX: J.obstacles.length ? Math.round(J.obstacles[0].x) : null,
                W: J.W,
            };
        }""")
        seen.append(st)
        if any(s['etiquettes'] for s in seen[:i+1]) and i >= 6:
            break
    import json
    for i, s in enumerate(seen):
        print(f"t={ (i+1)*0.5 :.1f}s etiquettes={json.dumps(s['etiquettes'], ensure_ascii=False)} textes={s['textes']} obst={s['obstacles']} xPremier={s['premierX']} W={s['W']}")
    print('PAGEERRORS:', errs[:6] if errs else 'aucune')
    browser.close()
