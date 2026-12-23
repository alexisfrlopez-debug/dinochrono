#!/usr/bin/env python3
"""DINOCHRONO v1.12 — captures pour la revue visuelle.
Parade lumineuse (jour/nuit) + bulle lisible, les 10 gags interactifs
en 3D délire (mode client), easter eggs « vedette », folklore nocturne."""
import os
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
OUT = '/home/z/my-project/download/captures_v112'
os.makedirs(OUT, exist_ok=True)

ERAS = ['prehistoire', 'egypte', 'rome', 'moyenage', 'farwest', 'usines', 'neon', 'ville', 'cyberpunk', 'magique']


def etapes(p, nom, url, steps):
    """steps = liste de (action_js|None, attente_ms) ; capture à la fin."""
    ctx = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                  '--autoplay-policy=no-user-gesture-required'])
    try:
        pg = ctx.new_context(viewport={'width': 1280, 'height': 720}).new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url)
        pg.wait_for_timeout(2300)
        pg.evaluate("Jeu.introT = 99")
        for action, attente in steps:
            if action:
                pg.evaluate(action)
            pg.wait_for_timeout(attente)
        pg.screenshot(path=f'{OUT}/{nom}.png')
        if errs:
            print(f'{nom} : ERREURS {errs[:2]}')
        ctx.close()
        print(f'{nom} : capture OK')
    except Exception as e:
        ctx.close()
        print(f'{nom} : ECHEC {e}')


def capture_era(p, nom, i, mode3d):
    """Saut à l'époque i (course infinie), force l'interactif, photographie
    son pic (a.t ≈ 2,6 s)."""
    m3d = '&mode3d=1' if mode3d else ''
    etapes(p, nom, f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6{m3d}', [
        (f"Jeu.dist = {i} * 2600 + 120", 1400),                    # époque tournée, plan bâti
        ("GAGS._plan.interact.dist = Jeu.dist + 10", 2900),        # le gag se joue (pic ~0,45)
    ])


with sync_playwright() as p:
    # --- 1. PARADE LUMINEUSE : mort de jour, puis de nuit (3D délire) ---
    etapes(p, 'parade_jour_3d', f'{BASE}?etat=joue&bot=1&dieu=1&mode3d=1&style=6&era=0', [
        ("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})", 3300),   # parade en cours
    ])
    etapes(p, 'parade_nuit_3d', f'{BASE}?etat=joue&bot=1&dieu=1&mode3d=1&style=6&era=0', [
        ("Jeu.cycleT = 96*0.62", 1100),
        ("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})", 3300),
    ])
    # milieu de parade : une bulle à lire, à hauteur d'homme
    etapes(p, 'parade_lente_bulle', f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6', [
        ("""(() => {
             for (let i = 0; i < 4; i++) Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null);
             Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]});
           })()""", 6000),
    ])

    # --- 2. LES 10 GAGS INTERACTIFS (3D délire — le mode du client) ---
    for i, era in enumerate(ERAS):
        capture_era(p, f'interactif_{era}', i, mode3d=True)

    # --- 3. EASTER EGGS « vedette » : 2D + 3D ---
    etapes(p, 'vedette_2d', f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6', [
        ("""(() => { GAGS._plan.eggs.length = 0;
             GAGS._plan.eggs.push({ idx: 0, dist: Jeu.dist + 15, fait: false }); })()""",
         4000),                                                      # à l'écran, en grand
    ])
    etapes(p, 'vedette_3d', f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6&mode3d=1', [
        ("""(() => { GAGS._plan.eggs.length = 0;
             GAGS._plan.eggs.push({ idx: 0, dist: Jeu.dist + 15, fait: false }); })()""",
         4400),                                                      # le billboard approche
    ])

    # --- 4. Folklore nocturne conservé (3D) ---
    etapes(p, 'nuit_folklore_3d', f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6&mode3d=1&nuit=1', [
        (None, 2500),
    ])

    # --- 5. Interactif en 2D délire (3 échantillons) ---
    for i in [0, 3, 9]:
        capture_era(p, f'interactif_2d_{ERAS[i]}', i, mode3d=False)
