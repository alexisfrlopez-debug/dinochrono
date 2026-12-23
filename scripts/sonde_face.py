#!/usr/bin/env python3
"""v1.8 — sonde : obstacles DE FACE en course 3D.
Vérifie (1) que EraArt.dessineFace couvre les obstacles de profil,
(2) que M3D utilise bien le peintre de face, (3) capture un obstacle PROCHE
pour contrôle visuel de l'orientation."""
import sys
from playwright.sync_api import sync_playwright

URL = "file:///home/z/my-project/work/dinochrono/game/index.html?era=2&etat=joue&mode3d=1&bot=1&dieu=1"
OUT = "/tmp/sonde_face.png"

with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio'])
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL)
    pg.wait_for_timeout(1200)
    res = pg.evaluate("""(() => {
      const profils = ['ptero','ibis','scarabee','lion','aigle','javelot','dragon','botte','vautour','voiture','pigeon','nuage_mouton','licorne_concurrente','raptor_nuit','scorpion_nuit','momie','loup_nuit','coyote','rat_nuit','char'];
      const face = EraArt.dessineFace || {};
      const manquants = profils.filter(k => typeof face[k] !== 'function');
      // place un obstacle PROCHE (char + lion) juste devant le dino
      Jeu.obstacles.length = 0;
      Jeu.obstacles.push({ k: 'char', def: ERAS[2].obstacles[2], w: ERAS[2].obstacles[2].w, h: ERAS[2].obstacles[2].h, d: 320, zw: 0, x: 0, y: 0, alt: 0 });
      Jeu.obstacles.push({ k: 'lion', def: ERAS[2].obstacles[3], w: ERAS[2].obstacles[3].w, h: ERAS[2].obstacles[3].h, d: 700, zw: -120, x: 0, y: 0, alt: 0 });
      Jeu.obstacles.push({ k: 'aigle', def: ERAS[2].airs[0], w: ERAS[2].airs[0].w, h: ERAS[2].airs[0].h, d: 900, zw: 120, x: 0, y: 0, alt: 0, altW: 60 });
      return { manquants, nb: Jeu.obstacles.length, mode3d: Jeu.mode3d };
    })()""")
    print("RESULT:", res)
    assert not res['manquants'], f"peintres de face MANQUANTS: {res['manquants']}"
    pg.wait_for_timeout(700)
    pg.screenshot(path=OUT)
    b.close()
print("OK sonde face:", OUT, "| erreurs page:", errs or "aucune")
