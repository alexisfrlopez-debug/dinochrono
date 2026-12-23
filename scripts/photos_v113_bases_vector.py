#!/usr/bin/env python3
"""Rend VECTORIELLEMENT les bases ptéro/anky (anatomie exacte par construction)
pour l'img2img : le modèle d'édition transforme le dessin en photo de jouet
plutôt que d'inventer l'espèce (échecs répétés de la génération libre)."""
import base64

from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
OUT = '/home/z/my-project/work/dinochrono/photos_v113/poses'

JS = '''(() => {
  const res = {};
  const rend = (nom, skin, ailesSol) => {
    const cv = document.createElement('canvas');
    cv.width = 1152; cv.height = 864;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1152, 864);
    ctx.translate(560, 790);
    ctx.scale(4.6, 4.6);
    Char.draw(ctx, 1, { t: .8, auSol: true, phase: 0, skin: skin, style: 0 });
    res[nom] = cv.toDataURL('image/png');
  };
  rend('vector_ptero', DINO_SKINS[1]);
  rend('vector_anky', DINO_SKINS[5]);
  return res;
})()'''

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                      '--allow-file-access-from-files'])
    pg = browser.new_context(viewport={'width': 900, 'height': 700}).new_page()
    pg.goto(BASE + '&style=0')
    pg.wait_for_timeout(900)
    res = pg.evaluate(JS)
    for nom, data in res.items():
        with open(f'{OUT}/{nom}.png', 'wb') as f:
            f.write(base64.b64decode(data.split(',')[1]))
        print('OK', nom)
    browser.close()
print('=== BASES VECTORIELLES PRÊTES ===')
