#!/usr/bin/env python3
"""DINOCHRONO v1.10 — captures des nouveaux écrans (revue visuelle)."""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
OUT = '/tmp/cap-v110'

import os
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: print('PAGEERR:', e))

    # 1. menu principal (10 entrées)
    pg.goto(BASE)
    pg.wait_for_timeout(1600)
    pg.evaluate("Jeu.etat='menu'")
    pg.wait_for_timeout(600)
    pg.screenshot(path=f'{OUT}/01-menu-10-entrees.png')

    # 2. course infinie PRÉHISTOIRE : météorite du Chixculub en fond
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT=99; GAGS._dbg2d=0")
    pg.wait_for_timeout(2600)
    pg.screenshot(path=f'{OUT}/02-infini-prehistoire-chixculub.png')

    # 3. course infinie FAR WEST : abduction de vaches + cowboys/indiens
    pg.evaluate("Jeu.setEreProgressif(4); Jeu.dist = 4*2600+200; Jeu.trans=null; Jeu.setEre(4)")
    pg.wait_for_timeout(1800)
    pg.screenshot(path=f'{OUT}/03-infini-farwest-abduction-vaches.png')
    pg.wait_for_timeout(3500)
    pg.screenshot(path=f'{OUT}/04-infini-farwest-combat-cowboys.png')

    # 4. course infinie 3D : gags en billboards hors piste (farwest)
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&mode3d=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT=99; Jeu.setEre(4); Jeu.dist=4*2600+200; GAGS._dbg3d=0")
    pg.wait_for_timeout(2600)
    pg.screenshot(path=f'{OUT}/05-infini3d-farwest-gags.png')

    # 5. délire GRAPHIQUE en aventure 3D (style 6) — HUD délire + palettes
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=0&style=6&mode3d=1')
    pg.wait_for_timeout(1400)
    pg.evaluate("Jeu.introT=99; Jeu.prochPalette=0.05")
    pg.wait_for_timeout(2200)
    pg.screenshot(path=f'{OUT}/06-delire-3d-aventure.png')

    # 6. menu des CODES SECRETS (frapper « cheat »)
    pg.goto(BASE)
    pg.wait_for_timeout(1200)
    for l in 'cheat':
        pg.keyboard.press(l)
    pg.wait_for_timeout(500)
    pg.screenshot(path=f'{OUT}/07-codes-secrets.png')
    # activer 2 codes pour l'aperçu ON/OFF
    pg.evaluate("UI.focus=1; UI.valider()")
    pg.wait_for_timeout(150)
    pg.screenshot(path=f'{OUT}/08-codes-secrets-on-off.png')

    # 7. cinématique — étape 0 : portail de fin
    pg.goto(f'{BASE}?cine=1&dieu=1')
    pg.wait_for_timeout(1800)
    pg.screenshot(path=f'{OUT}/09-cine-portail-fin.png')

    # 8. cinématique — étape 1 : la parade (époque 1-2)
    pg.wait_for_timeout(4200)
    pg.screenshot(path=f'{OUT}/10-cine-parade-1.png')
    pg.wait_for_timeout(5000)
    pg.screenshot(path=f'{OUT}/11-cine-parade-2.png')

    # 9. cinématique DÉLIRE : parade en mélange de styles
    pg.goto(f'{BASE}?cine=1&dieu=1&style=6')
    pg.wait_for_timeout(6600)
    pg.screenshot(path=f'{OUT}/12-cine-delire-melange.png')

    # 10. cinématique — étape 2 : carte MERCI + les 6 dinos
    pg.goto(f'{BASE}?cine=1&dieu=1')
    pg.wait_for_timeout(1400)
    pg.evaluate("Jeu.cine.etape=2; Jeu.cine.t=2.5")
    pg.wait_for_timeout(600)
    pg.screenshot(path=f'{OUT}/13-cine-merci-dinos.png')

    # 11. HUD avec TRICHE + pluie de pièces
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=0')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT=99; CHEATS.invincible=true; CHEATS.pluie=true; CHEATS.prochPluie=0")
    pg.wait_for_timeout(2500)
    pg.screenshot(path=f'{OUT}/14-hud-triche-pluie.png')

    print('captures OK →', OUT)
    browser.close()
