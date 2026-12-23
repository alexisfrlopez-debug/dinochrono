#!/usr/bin/env python3
"""v1.8 — sonde : obstacles DE PROFIL qui regardent le dinosaure (2D).
Force des obstacles de profil près du dino, capture, contrôle VLM."""
from playwright.sync_api import sync_playwright

URL = "file:///home/z/my-project/work/dinochrono/game/index.html?era=0&etat=joue&bot=1&dieu=1"
OUT = "/tmp/sonde_flip2d.png"

with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio'])
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL)
    pg.wait_for_timeout(1200)
    pg.evaluate("""(() => {
      Jeu.obstacles.length = 0;
      const pousse = (era, k, i, x, alt) => {
        const def = ERAS[era][k === 'dragon' ? 'airs' : 'obstacles'][i];
        Jeu.obstacles.push({ k, def, w: def.w, h: def.h, x, y: Jeu.H * .62, alt: alt || 0, bob: 0 });
      };
      pousse(2, 'lion', 3, 620);          // lion — doit regarder à GAUCHE (vers le dino)
      pousse(3, 'dragon', 0, 860, 90);     // dragon — tête vers la GAUCHE
      pousse(4, 'vautour', 0, 1040, 120); // vautour — tête vers la GAUCHE
      return { n: Jeu.obstacles.length };
    })()""")
    pg.wait_for_timeout(400)
    pg.screenshot(path=OUT)
    b.close()
print("OK sonde 2D:", OUT, "| erreurs:", errs or "aucune")
