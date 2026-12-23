#!/usr/bin/env python3
"""Sonde : le « quadrillage » (trame ordonnée bayer 2×2) du mode PHOTO
ANIMÉ (st 5), mesuré par texture locale du ciel.

Métrique : médiane des écarts-types de luminance sur fenêtres 4×4 d'une
zone UNIE du ciel (dégradé pur, sans nuage). La trame bayer (offsets
±3/±9 en damier sur le tampon /2,4, ré-étalée lissée) y dépose une
micro-texture périodique (sd ~2,8 en v1.14) ; la posterisation seule
n'en dépose aucune (sd ~0,3 en v1.15) — la cinématique d'échec,
peinte sur le calque net, sert de référence « sans quadrillage »
(sd ~0,7 en v1.14).

Usage : python3 scripts/sonde_damier_v115.py [--rouge <racine>]
"""
import sys

from playwright.sync_api import sync_playwright

ROUGE = '--rouge' in sys.argv
RACINE = sys.argv[sys.argv.index('--rouge') + 1] if ROUGE else \
    '/home/z/my-project/work/dinochrono'
BASE = f'file://{RACINE}/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--allow-file-access-from-files']

# médiane des écarts-types 4×4 dans le ciel (capture PIL, zone unie)
JS = r"""(() => {
  const cv = Jeu.canvas, ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const x0 = Math.round(W * .25), x1 = Math.round(W * .75);
  const y0 = Math.round(H * .08), y1 = Math.round(H * .20);
  const im = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
  const w = x1 - x0, h = y1 - y0;
  const lum = (x, y) => { const i = (y * w + x) * 4; return .3*im[i] + .59*im[i+1] + .11*im[i+2]; };
  const sds = [];
  for (let y = 0; y + 4 <= h; y += 2)
    for (let x = 0; x + 4 <= w; x += 2) {
      let s = 0, s2 = 0;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const v = lum(x + i, y + j); s += v; s2 += v * v;
      }
      const m = s / 16;
      sds.push(Math.sqrt(Math.max(0, s2 / 16 - m * m)));
    }
  sds.sort((a, b) => a - b);
  return { p50: sds[Math.floor(sds.length / 2)], n: sds.length };
})()"""

with sync_playwright() as p:
    b = p.chromium.launch(args=LANCE)
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(600)
    r = pg.evaluate(JS)
    print(f"{'v1.14 (AVANT — trame bayer)' if ROUGE else 'v1.15 (APRÈS — posterisation seule)'} : "
          f"sd locale p50 du ciel = {r['p50']:.2f} ({r['n']} fenêtres)")
    print('seuil de discrimination : v1.15 ≤ 1,0 < v1.14 (mesuré 2,84 ; '
          'cinématique d\'échec, référence « nette » : 0,68)')
    b.close()
