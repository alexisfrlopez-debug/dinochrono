#!/usr/bin/env python3
"""DINOCHRONO v1.15.7 — captures de contrôle : JEU ORIGINAL avec les
VÉRITABLES graphismes de 2014, identiques quel que soit le mode graphique."""
import os
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
OUT = '/tmp/render/v1157'
os.makedirs(OUT, exist_ok=True)

def lancer(p, url, nom, apres=4.0, mort=False, pause=False, styles=None):
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 1920, 'height': 1080}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(int(apres * 1000))
    if mort:
        pg.evaluate('Jeu.dino.mort = true; Jeu.etat = "mort"; Jeu.dino.auSol = true')
        pg.wait_for_timeout(700)
    if pause:
        pg.evaluate('Jeu.etat = "pause"')
        pg.wait_for_timeout(300)
    if styles is not None:
        # PREUVE d'indépendance : même frame figée, on change le style choisi
        for st in styles:
            pg.evaluate(f'Save.data.opts.style = {st}')
            pg.wait_for_timeout(250)
            pg.screenshot(path=f'{OUT}/{nom}_st{st}.png')
    else:
        pg.screenshot(path=f'{OUT}/{nom}.png')
    print(f'{nom} : {"ERR " + str(errs[:2]) if errs else "OK"}')
    b.close()

with sync_playwright() as p:
    # 1) PREUVE : JEU ORIGINAL, frame figée, 6 styles -> captures IDENTIQUES
    lancer(p, f'{BASE}?original=1&bot=1&dieu=1&etat=joue&style=0', 'original_figee',
           apres=5.0, pause=True, styles=[0, 1, 2, 3, 4, 5, 6])
    # 2) JEU ORIGINAL en course (jour, style photo animé choisi)
    lancer(p, f'{BASE}?original=1&bot=1&dieu=1&etat=joue&style=5', 'original_jour_st5', apres=6.0)
    # 3) JEU ORIGINAL la NUIT (inversion 2014 : lune, étoiles, encre claire)
    lancer(p, f'{BASE}?original=1&bot=1&dieu=1&etat=joue&style=2&nuit=1', 'original_nuit', apres=5.0)
    # 4) GAME OVER du classique (œil en croix, carte GAME OVER)
    lancer(p, f'{BASE}?original=1&bot=1&etat=joue&style=4', 'original_mort', apres=6.0, mort=True)
    # 5) RÉGRESSION : monde normal inchangé — 2D cartoon (ère 0)
    lancer(p, f'{BASE}?bot=1&dieu=1&etat=joue&era=0&style=0', 'regl_2d_cartoon', apres=5.0)
    # 6) RÉGRESSION : 3D photo animé (ère 4) — route en aplat v1.15.6 intacte
    lancer(p, f'{BASE}?bot=1&dieu=1&etat=joue&era=4&style=5&mode3d=1', 'regl_3d_photo', apres=5.0)
print('captures :', OUT)
