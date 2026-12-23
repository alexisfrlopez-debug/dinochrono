#!/usr/bin/env python3
"""Vérifie le rythme jour/nuit APRÈS correctif, sans toucher à l'horloge.
Scénarios : course infinie 2D, course infinie 3D, tableau 1 (témoin, inchangé)."""
import sys
from playwright.sync_api import sync_playwright

BASE = "file:///home/z/my-project/work/dinochrono/game/index.html"

def sonde(page, lancer, etiquette, duree=92.0):
    page.goto(BASE + "?cycle=0&bot=1&dieu=1")
    page.wait_for_timeout(600)
    page.evaluate(lancer)
    page.wait_for_timeout(3200)   # fin de l'intro (2,7 s)
    lignes, t = [], 0.0
    while t < duree:
        s = page.evaluate("""() => ({
            cycleT: Math.round(Jeu.cycleT * 10) / 10,
            nuit: Math.round(Jeu.nuit * 100) / 100,
            era: Jeu.eraIdx, dist: Math.round(Jeu.dist),
            ciel: (Jeu.pal && Jeu.pal.ciel) ? Jeu.pal.ciel[0] : null,
        })""")
        lignes.append((round(t, 1), s))
        page.wait_for_timeout(4000)
        t += 4.0
    print(f"=== {etiquette} ===")
    prem_nuit = next((tt for tt, s in lignes if s['nuit'] >= 0.5), None)
    prem_jour_retour = None
    vu_nuit = False
    for tt, s in lignes:
        if s['nuit'] >= 0.5: vu_nuit = True
        elif vu_nuit and s['nuit'] <= 0.1: prem_jour_retour = tt; break
    for tt, s in lignes:
        print(f"  t+{tt:5.1f}s  cycleT={s['cycleT']:6.1f}  nuit={s['nuit']:.2f}  era={s['era']}  dist={s['dist']:5d}  ciel={s['ciel']}")
    print(f"  → première nuit ≥0,5 à t+{prem_nuit}s ; retour du jour à t+{prem_jour_retour}s\n")
    return prem_nuit is not None

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                      '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))

    ok1 = sonde(page, "Jeu.demarrer('infini')", "COURSE INFINIE 2D (après correctif)")
    ok2 = sonde(page, "Jeu.demarrer('infini', undefined, true)", "COURSE INFINIE 3D (après correctif)")
    ok3 = sonde(page, "Jeu.demarrer(1)", "TABLEAU 1 NORMAL (témoin, rythme d'origine)", duree=60.0)

    if errs:
        print("PAGEERRORS:", errs[:10])
    browser.close()
    print(f"BILAN: infinie2D={'OK' if ok1 else 'KO'} infinie3D={'OK' if ok2 else 'KO'} tableau={'OK' if ok3 else 'KO'}")
