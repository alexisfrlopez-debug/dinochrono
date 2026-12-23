#!/usr/bin/env python3
"""Sondes v1.13 : rendu ISOLÉ de chaque marionnette photo (fond neutre,
échelle x2, jour forcé) — matière première fiable pour la revue visuelle
et le réglage des plans de corps. Sortie : /tmp/caps-v113/iso-*.png"""
import os
import shutil

from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
OUT = '/tmp/caps-v113'
os.makedirs(OUT, exist_ok=True)

JS = '''(() => {
  const ESPECES = ['trex','ptero','raptor','tricera','stego','anky'];
  const SKINS = {};
  DINO_SKINS.forEach(d => { SKINS[d.espece] = d; });
  const res = {};
  const C = 480;
  const t = 1.35;                     // phase figée (course)
  const rend = (nom, esp, o, dos) => {
    const cv = document.createElement('canvas');
    cv.width = C; cv.height = C;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#8FA6B8';
    ctx.fillRect(0, 0, C, C);
    ctx.fillStyle = '#B8905A';       // sol de référence
    ctx.fillRect(0, C - 70, C, 70);
    ctx.translate(C * .46, C - 70);
    ctx.scale(2, 2);
    const base = { t, auSol: true, phase: t * 9, skin: SKINS[esp], style: 5 };
    if (dos) Photos.pantinDos(ctx, 1, Object.assign(base, o), esp);
    else Photos.pantin(ctx, 1, Object.assign(base, o), esp);
    res[nom] = cv.toDataURL('image/png');
  };
  for (const esp of ESPECES) {
    rend(esp + '-profil', esp, {});
    rend(esp + '-dos', esp, {}, true);
    rend(esp + '-envol', esp, { auSol: false, monter: true });
    rend(esp + '-mort', esp, { mort: true });
  }
  rend('trex-gueule', 'trex', { bouche: true });            // mâchoire ouverte
  rend('trex-pegase', 'trex', { ailes: true, auSol: false, monter: true }); // pouvoir ailes
  rend('ptero-vol', 'ptero', { auSol: false, monter: true });  // ailes déployées
  return res;
})()'''

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                      '--allow-file-access-from-files'])
    pg = browser.new_context(viewport={'width': 900, 'height': 700}).new_page()
    pg.goto(BASE + '&style=5&cycle=0')
    pg.wait_for_timeout(1500)
    res = pg.evaluate(JS)
    import base64
    for nom, data in res.items():
        with open(f'{OUT}/iso-{nom}.png', 'wb') as f:
            f.write(base64.b64decode(data.split(',')[1]))
        print('OK iso-' + nom)
    browser.close()
print('=== RENDUS ISOLÉS DANS', OUT, '===')
