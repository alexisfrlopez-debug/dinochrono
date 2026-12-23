#!/usr/bin/env python3
"""Sonde le cycle jour/nuit dans tous les modes de jeu.

Scénarios testés (cycle DYNAMIQUE) :
  1. tableau normal 2D (témoin)
  2. course infinie 2D
  3. course infinie 3D
Pour chaque scénario : lancement du run, horloge placée à 29 s (juste avant
le crépuscule), puis échantillonnage de Jeu.nuit / Jeu.cycleT / époque.
Si la nuit tombe (nuit → 1) puis se lève (nuit → 0), le cycle fonctionne.
"""
import json, sys
from playwright.sync_api import sync_playwright

BASE = "file:///home/z/my-project/work/dinochrono/game/index.html"
PAS = 3.0          # secondes entre échantillons
DUREE = 42.0        # durée d'observation après le placement de l'horloge

def sonde(page, lancer, etiquette):
    page.goto(BASE + "?cycle=0&bot=1&dieu=1")
    page.wait_for_timeout(600)
    page.evaluate(lancer)
    # attendre la fin de l'intro (2,7 s) puis placer l'horloge au crépuscule
    page.wait_for_timeout(3200)
    page.evaluate("Jeu.cycleT = 29.0")   # k=0.30 → la nuit commence à tomber
    echant = []
    t = 0.0
    while t < DUREE:
        s = page.evaluate("""() => ({
            t: Math.round(Jeu.t * 10) / 10,
            cycleT: Math.round(Jeu.cycleT * 10) / 10,
            nuit: Math.round(Jeu.nuit * 100) / 100,
            etat: Jeu.etat, era: Jeu.eraIdx,
            infini: Jeu.infini, mode3d: Jeu.mode3d,
            dist: Math.round(Jeu.dist),
            ciel: (Jeu.pal && Jeu.pal.ciel) ? Jeu.pal.ciel[0] : null,
        })""")
        s['ecart'] = round(t, 1)
        echant.append(s)
        page.wait_for_timeout(int(PAS * 1000))
        t += PAS
    print(f"=== {etiquette} ===")
    for e in echant:
        print(f"  t+{e['ecart']:5.1f}s  cycleT={e['cycleT']:6.1f}  nuit={e['nuit']:.2f}  "
              f"etat={e['etat']:<7}  era={e['era']}  dist={e['dist']}  ciel={e['ciel']}")
    nmax = max(e['nuit'] for e in echant)
    nfin = echant[-1]['nuit']
    ok = nmax >= 0.9 and nfin <= 0.15
    print(f"  → nuit max={nmax:.2f}, nuit finale={nfin:.2f}  {'CYCLE OK' if ok else 'PROBLÈME DÉTECTÉ'}\n")
    return ok

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                      '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))

    ok1 = sonde(page, "Jeu.demarrer(1)", "TABLEAU 1 NORMAL 2D (témoin)")
    ok2 = sonde(page, "Jeu.demarrer('infini')", "COURSE INFINIE 2D")
    ok3 = sonde(page, "Jeu.demarrer('infini', undefined, true)", "COURSE INFINIE 3D")

    if errs:
        print("PAGEERRORS:", errs[:10])
    browser.close()

    print(f"BILAN: témoin2D={'OK' if ok1 else 'KO'} infini2D={'OK' if ok2 else 'KO'} infini3D={'OK' if ok3 else 'KO'}")
