#!/usr/bin/env python3
"""DINOCHRONO v1.15.5 — captures de contrôle : les 10 époques en PHOTO
ANIMÉ (style 5), en 2D ET en course 3D — le retour client porte sur les
textures manquantes « surtout en mode 3D » : la 3D est donc sondée
également. + 2 nuits (néon, cyberpunk)."""
import os
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
OUT = '/home/z/my-project/download/captures_v1155'
os.makedirs(OUT, exist_ok=True)

NOMS = ['prehistoire', 'egypte', 'rome', 'moyenage', 'farwest',
        'usines', 'neon', 'ville', 'cyberpunk', 'magique']

with sync_playwright() as p:
    for era in range(10):
        for mode3d, suffix in ((0, '2d'), (1, '3d')):
            b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                       '--autoplay-policy=no-user-gesture-required'])
            pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            u = f'{BASE}?bot=1&style=5&etat=joue&era={era}&dieu=1'
            if mode3d:
                u += '&mode3d=1'
            pg.goto(u)
            pg.wait_for_timeout(3800)
            pg.evaluate('Jeu.introT = 99')
            pg.wait_for_timeout(1800)
            pg.screenshot(path=f'{OUT}/era{era}_{NOMS[era]}_{suffix}.png')
            if errs:
                print(f'era{era} {suffix} : ERREURS JS {errs[:2]}')
            else:
                print(f'era{era} {NOMS[era]} {suffix} : OK')
            b.close()

    # 2 nuits (2D et 3D)
    for era, nom in ((6, 'neon'), (8, 'cyberpunk')):
        for mode3d, suffix in ((0, '2d'), (1, '3d')):
            b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                       '--autoplay-policy=no-user-gesture-required'])
            pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            u = f'{BASE}?bot=1&style=5&etat=joue&era={era}&nuit=1&dieu=1'
            if mode3d:
                u += '&mode3d=1'
            pg.goto(u)
            pg.wait_for_timeout(3800)
            pg.evaluate('Jeu.introT = 99')
            pg.wait_for_timeout(1800)
            pg.screenshot(path=f'{OUT}/nuit_{nom}_{suffix}.png')
            print(f'nuit {nom} {suffix} : {"ERREURS " + str(errs[:2]) if errs else "OK"}')
            b.close()
print('captures :', OUT)
