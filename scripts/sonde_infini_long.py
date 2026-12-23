#!/usr/bin/env python3
"""Sonde longue du mode infini : traverse plusieurs changements d'époque
(eraIdx 0→1→2→…) en vérifiant que l'horloge jour/nuit continue de tourner
ET que la simulation reste vivante (obstacles générés, nuit évolutive)."""
import sys
from playwright.sync_api import sync_playwright

DUREE = float(sys.argv[1]) if len(sys.argv) > 1 else 100.0
MODE3D = len(sys.argv) > 2 and sys.argv[2] == '3d'

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                      '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    url = "file:///home/z/my-project/work/dinochrono/game/index.html?cycle=0&bot=1&dieu=1&vitesse=1.5"
    page.goto(url)
    page.wait_for_timeout(600)
    page.evaluate("Jeu.demarrer('infini'" + (", undefined, true" if MODE3D else "") + ")")
    page.wait_for_timeout(3200)

    samples = []
    t = 0.0
    while t < DUREE:
        s = page.evaluate("""() => ({
            cycleT: Math.round(Jeu.cycleT * 10) / 10,
            nuit: Math.round(Jeu.nuit * 100) / 100,
            era: Jeu.eraIdx, etat: Jeu.etat,
            dist: Math.round(Jeu.dist), nbObst: Jeu.obstacles.length,
            ciel: (Jeu.pal && Jeu.pal.ciel) ? Jeu.pal.ciel[0] : null,
        })""")
        samples.append((round(t, 1), s))
        page.wait_for_timeout(4000)
        t += 4.0

    for tt, s in samples:
        print(f"t+{tt:6.1f}s  cycleT={s['cycleT']:6.1f}  nuit={s['nuit']:.2f}  era={s['era']}  "
              f"dist={s['dist']:5d}  obst={s['nbObst']:2d}  etat={s['etat']:<6}  ciel={s['ciel']}")
    eras = sorted(set(s['era'] for _, s in samples))
    nuits = [s['nuit'] for _, s in samples]
    print(f"\népoques visitées: {eras} — nuit min={min(nuits)} max={max(nuits)}")
    if errs:
        print("PAGEERRORS:", errs[:10])
    browser.close()
