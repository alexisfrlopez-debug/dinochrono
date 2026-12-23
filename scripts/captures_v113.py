#!/usr/bin/env python3
"""Captures v1.13 — la revue visuelle des espèces et de la marionnette photo :
- ADOPTE TON DINO en cartoon puis en photo animé (les 6 espèces) ;
- course 2D cartoon : les 6 espèces (zoom sur le dino) ;
- course 2D PHOTO : marionnette de chaque espèce (course + SAUT pour
  vérifier l'orientation constante) ;
- course 3D PHOTO : vue de dos ;
- cinématique de défaite en photo (dino étalé = même acteur) ;
- JEU ORIGINAL (régression : dino vectoriel épuré, pas d'ambiance).
"""
import os
import shutil

from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
OUT = '/tmp/caps-v113'
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT, exist_ok=True)


def zoom_dino(pg, nom):
    """Capture cadrée sur le dino : en 2D autour de dino.x, en 3D au CENTRE
    (le billboard se projette au milieu de l'écran, pas à dino.x)."""
    d = pg.evaluate("({x: Jeu.dino.x, y: Jeu.dino.y, s: Jeu.s, W: Jeu.W, H: Jeu.H, m3d: Jeu.mode3d})")
    if d['m3d']:
        pg.screenshot(clip={'x': max(0, d['W'] / 2 - 160), 'y': max(0, d['H'] * .62 - 150),
                            'width': 320, 'height': 220}, path=f'{OUT}/{nom}')
    else:
        pg.screenshot(clip={'x': max(0, d['x'] - 190), 'y': max(0, d['y'] - 180),
                            'width': 320, 'height': 200}, path=f'{OUT}/{nom}')


with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                      '--autoplay-policy=no-user-gesture-required',
                                      '--allow-file-access-from-files'])
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))

    def attendre_course(style, dino_idx=None, mode3d=False):
        url = f"{BASE}&style={style}&etat=joue&infini=1" + ("&mode3d=1" if mode3d else "")
        pg.goto(url)
        if dino_idx is not None:
            pg.evaluate(f"Save.data.dino = {dino_idx}")
        pg.wait_for_timeout(3400)      # intro 2,7 s

    # 1. menu ADOPTE — cartoon
    pg.goto(BASE + '&style=0')
    pg.wait_for_timeout(800)
    pg.keyboard.press('Space'); pg.wait_for_timeout(250)
    for _ in range(5):
        pg.keyboard.press('Space'); pg.wait_for_timeout(90)
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(400)
    pg.screenshot(path=f'{OUT}/01-menu-dinos-cartoon.png')

    # 2. menu ADOPTE — photo animé (marionnettes)
    pg.evaluate("Save.data.opts.style = 5; Jeu.calculerPalette(true);")
    pg.wait_for_timeout(800)
    pg.screenshot(path=f'{OUT}/02-menu-dinos-photo.png')

    # 3. courses cartoon : les 6 espèces
    for i in range(6):
        attendre_course(0, dino_idx=i)
        zoom_dino(pg, f"03-espece-cartoon-{i}.png")

    # 4/5. courses photo 2D : espèces (course + saut)
    for i in range(6):
        attendre_course(5, dino_idx=i)
        zoom_dino(pg, f"04-photo-espece-{i}.png")
        pg.evaluate("Jeu.dino.vy = -1000 * Jeu.s; Jeu.dino.auSol = false;")
        pg.wait_for_timeout(330)
        zoom_dino(pg, f"05-photo-saut-{i}.png")
    pret = pg.evaluate("[0,1,2,3,4,5].map(i => Photos.pret(especeDe(DINO_SKINS[i])))")
    print('pret (photo profil) =', pret)

    # 6. photo 3D : dos de chaque espèce
    for i in range(6):
        attendre_course(5, dino_idx=i, mode3d=True)
        zoom_dino(pg, f"06-photo-dos-{i}.png")

    # 7. cinématique de défaite en photo : même acteur étalé + parade
    attendre_course(5, dino_idx=0)
    pg.evaluate("Jeu.mort({ def: Jeu.era.obstacles[0], alt: null })")
    pg.wait_for_timeout(1500)
    pg.screenshot(path=f'{OUT}/07-parade-defaite-photo.png')
    pg.wait_for_timeout(2600)
    pg.screenshot(path=f'{OUT}/07b-parade-defaite-photo-bulles.png')

    # 8. JEU ORIGINAL : régression (dino vectoriel épuré, pas d'ambiance)
    pg.goto(BASE + '&style=0&etat=joue&original=1')
    pg.wait_for_timeout(3200)
    pg.screenshot(path=f'{OUT}/08-jeu-original.png')
    print('original sans ambiance =', pg.evaluate("!Au.ambActive()"))
    print('ERREURS JS =', errs[:3] if errs else 'aucune')
    browser.close()

print('=== CAPTURES DANS', OUT, '===')
