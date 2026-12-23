#!/usr/bin/env python3
"""DINOCHRONO v1.9 — captures de preuve visuelle des 3 nouveautés.
Sorties dans /tmp/cap19-*.png (revue VLM ensuite)."""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'

with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1).new_page()

    # 1. menu 11 entrées
    pg.goto(f'{BASE}?etat=menu')
    pg.wait_for_timeout(900)
    pg.evaluate("UI.focus = 2")   # DÉLIRE GRAPHIQUE en surbrillance
    pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/cap19-menu.png')

    # 2. DÉLIRE : run cartoon + une palette en approche + bandeau départ
    pg.goto(f'{BASE}?delire=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.etat='joue'; UI.bandeauTxt=''; Jeu.prochPalette=0.05; Jeu.obstacles.length=0")
    pg.wait_for_timeout(700)
    pg.evaluate("Jeu.items[Jeu.items.length-1] && (Jeu.items[Jeu.items.length-1].x = Jeu.dino.x + 260)")
    pg.wait_for_timeout(160)
    pg.screenshot(path='/tmp/cap19-delire-cartoon-palette.png')

    # 3. DÉLIRE : après ramassage → PIXEL ART (style 1)
    pg.evaluate("Jeu.donnerPouvoir('palette')")
    pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/cap19-delire-pixelart.png')

    # 4. DÉLIRE : encore 2 palettes → RÉALISME puis PHOTO ANIMÉ
    pg.evaluate("Jeu.donnerPouvoir('palette')")   # réalisme
    pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/cap19-delire-realisme.png')
    pg.evaluate("Jeu.donnerPouvoir('palette')")   # photo-réalisme
    pg.wait_for_timeout(400)
    pg.evaluate("Jeu.donnerPouvoir('palette')")   # dessin d'enfant
    pg.wait_for_timeout(400)
    pg.evaluate("Jeu.donnerPouvoir('palette')")   # photo animé
    pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/cap19-delire-photoanime.png')

    # 5. TRANSITION 2D : mi-fondu préhistoire → égypte
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.demarrer('infini', 2597); Jeu.etat='joue'")
    pg.wait_for_timeout(1250)   # milieu du cross-fade
    pg.screenshot(path='/tmp/cap19-transition2d.png')
    pg.wait_for_timeout(2200)
    pg.screenshot(path='/tmp/cap19-transition2d-fin.png')

    # 6. TRANSITION 3D : mi-fondu (murets + décors + palette interpolés)
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.demarrer('infini', 2597, true); Jeu.etat='joue'")
    pg.wait_for_timeout(1250)
    pg.screenshot(path='/tmp/cap19-transition3d.png')

    # 7. VOL 3D : ailes ramassées, battement → dino en altitude
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.etat='joue'; Jeu.donnerPouvoir('ailes')")
    pg.evaluate("M3D.espaceBas()")
    for _ in range(6):
        pg.evaluate("Jeu.maj(0.05)")
    pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/cap19-vol3d-ailes.png')

    # 8. VOL 3D : licorne en vol
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.etat='joue'; Jeu.donnerPouvoir('licorne')")
    pg.evaluate("M3D.espaceBas()")
    for _ in range(5):
        pg.evaluate("Jeu.maj(0.05)")
    pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/cap19-vol3d-licorne.png')

    b.close()
print('captures OK')
