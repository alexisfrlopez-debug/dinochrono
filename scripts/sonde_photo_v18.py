#!/usr/bin/env python3
"""v1.8 — sonde : style PHOTO ANIMÉ (photos CC0).
(1) obstacles photo en jeu 2D, (2) dino photo 3D vu de dos,
(3) menu MON DINO (les 6 peaux teintent le jouet photo)."""
import sys
from playwright.sync_api import sync_playwright

BASE = "file:///home/z/my-project/work/dinochrono/game/index.html"
OUTS = ["/tmp/photo_obs.png", "/tmp/photo_3d.png", "/tmp/photo_menu.png"]
errs_all = []

with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio'])
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: errs_all.append(str(e)))

    # 1) obstacles photo + dino stop-motion en 2D
    pg.goto(f"{BASE}?era=0&etat=joue&bot=1&dieu=1&style=5&dist=400")
    pg.wait_for_timeout(1200)
    pg.evaluate("""(() => {
      Jeu.obstacles.length = 0;
      const pousse = (era, k, i, x, alt) => {
        const def = ERAS[era][i === null ? 'obstacles' : 'obstacles'][i];
        Jeu.obstacles.push({ k, def, w: def.w, h: def.h, x, y: Jeu.H * .62, alt: alt || 0, bob: 0 });
      };
      pousse(0, 'cactus1', 0, 560);
      pousse(0, 'crane', 3, 760);
      pousse(0, 'rocher', 2, 980);
      Jeu.obstacles.push({ k: 'ptero', def: ERAS[0].airs[0], w: 88, h: 40, x: 1180, y: Jeu.H * .38, alt: 90, bob: 0 });
      return Jeu.obstacles.length;
    })()""")
    pg.wait_for_timeout(500)
    pg.screenshot(path=OUTS[0])

    # 2) course 3D style photo : dino vu de dos + obstacles photo
    pg.goto(f"{BASE}?era=0&etat=joue&mode3d=1&bot=1&dieu=1&style=5&dist=500")
    pg.wait_for_timeout(1500)
    pg.evaluate("""(() => {
      Jeu.obstacles.length = 0;
      Jeu.obstacles.push({ k: 'cactus1', def: ERAS[0].obstacles[0], w: 36, h: 58, d: 380, zw: -80, x: 0, y: 0, alt: 0 });
      Jeu.obstacles.push({ k: 'ptero', def: ERAS[0].airs[0], w: 88, h: 40, d: 700, zw: 60, x: 0, y: 0, alt: 0, altW: 70 });
      return Jeu.obstacles.length;
    })()""")
    pg.wait_for_timeout(500)
    pg.screenshot(path=OUTS[1])

    # 3) menu MON DINO en style photo : 6 teintes du jouet photo
    pg.goto(f"{BASE}?etat=dinos&style=5")
    pg.wait_for_timeout(1500)
    pg.screenshot(path=OUTS[2])
    b.close()

print("OK captures:", ", ".join(OUTS), "| erreurs:", errs_all or "aucune")
