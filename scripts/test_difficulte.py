#!/usr/bin/env python3
"""Mesure de l'espacement entre obstacles selon la difficulté + captures d'écran.

Pour chaque niveau de difficulté : lance le niveau 1 avec bot+dieu, attend ~14 s,
relève les positions des obstacles et la vitesse, en déduit l'écart moyen (px et s).
Enregistre aussi une capture pour vérification visuelle.
"""
import json
import sys
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'

def mesure(difficulte, out_png, w=1280, h=720):
    url = f'{BASE}?era=0&bot=1&dieu=1&etat=joue&difficulte={difficulte}'
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                          '--autoplay-policy=no-user-gesture-required'])
        ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
        page = ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.goto(url)
        page.wait_for_timeout(14000)  # intro ~2,7 s + ~11 s de jeu
        data = page.evaluate('''() => {
            const xs = Jeu.obstacles.map(o => o.x).sort((a,b) => a-b);
            const gaps = [];
            for (let i = 1; i < xs.length; i++) gaps.push(xs[i] - xs[i-1]);
            return {
                n: Jeu.obstacles.length,
                v: Jeu.v,
                s: Jeu.s,
                gapsPx: gaps.map(g => Math.round(g)),
                dist: Math.round(Jeu.dist),
                diff: Save.data.opts.difficulte,
            };
        }''')
        page.screenshot(path=out_png)
        browser.close()
    if errs:
        print('ERREURS PAGE:', errs[:5])
    gaps = data['gapsPx']
    v = data['v']
    if gaps:
        moy_px = sum(gaps) / len(gaps)
        # un obstacle de largeur w px occupe aussi de l'espace -> écart "jouable"
        res = {
            'difficulte': difficulte,
            'obstacles_ecran': data['n'],
            'vitesse_px_s': round(v, 1),
            'ecarts_px': gaps,
            'ecart_moyen_px': round(moy_px),
            'ecart_moyen_s': round(moy_px / v, 3),
            'ecart_min_px': min(gaps),
            'distance_m': data['dist'],
        }
    else:
        res = {'difficulte': difficulte, 'obstacles_ecran': data['n'], 'vitesse_px_s': round(v, 1),
               'ecart_moyen_px': None, 'distance_m': data['dist']}
    print(json.dumps(res))
    return res


if __name__ == '__main__':
    tous = []
    for d, nom in [(0, 'balade'), (1, 'normal'), (2, 'sportif'), (3, 'furie')]:
        r = mesure(d, f'/tmp/test-diff-{nom}.png')
        r['niveau'] = nom
        tous.append(r)
    print('=== RÉSUMÉ ===')
    for r in tous:
        print(f"{r['niveau']:8s} écran={r['obstacles_ecran']:2d} obs  "
              f"écart moyen ≈ {r.get('ecart_moyen_px')} px "
              f"({r.get('ecart_moyen_s')} s)  min={r.get('ecart_min_px')} px")
