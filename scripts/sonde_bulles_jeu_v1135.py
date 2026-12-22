#!/usr/bin/env python3
"""SONDE — bulles EN JEU en mode PHOTO ANIMÉ (style 5), avant/après correctif.

Capture 3 familles de bulles en jeu :
  A. étiquette de première rencontre (Etiquettes.dessine — Art.rr crème)
  B. bulle « ! »/« ? » du gag interactif (GAGS._sursaut — Art.rr crème)
  C. cartouche du gardien de fin d'époque (BOSS._bubbles — Art.rr sombre)

Pour chaque : sonde PIXEL de la zone — compte des pixels « crème pierre »
(texture pierre teintée : crème délavé, variance FORTE) contre « crème pur »
(±(250,241,222), variance FAIBLE), et enregistre une capture PNG zoomée
pour la revue VLM.
Usage: python3 sonde_bulles_jeu_v1135.py [--out PREFIX]
"""
import sys, os, json, argparse
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files']
OUT = '/home/z/my-project/work/captures_v1135'

# Sonde pixel exécutée DANS la page : crème pur vs texture pierre dans une
# fenêtre autour d'une bulle. La texture pierre = crème multiplié par la
# photo grise → canal R étagé 155..235 et variance intra-boîte élevée.
PROBE = """(box) => {
  const cv = Jeu.canvas, ctx = cv.getContext('2d');
  const im = ctx.getImageData(box.x, box.y, box.w, box.h).data;
  let pur = 0, pierre = 0, sombre = 0, bleu = 0;
  const lum = [];
  for (let i = 0; i < im.length; i += 4) {
    const r = im[i], g = im[i+1], b = im[i+2];
    const L = .3*r + .59*g + .11*b;
    lum.push(L);
    if (Math.abs(r-250) <= 9 && Math.abs(g-241) <= 10 && Math.abs(b-222) <= 12) pur++;
    else if (r > 150 && g > 140 && b > 120 && r < 245) pierre++;
    if (L < 60) sombre++;
    /* bleu nuit unifié du cartouche du gardien : rgba(20,14,38,0.92) */
    if (Math.abs(r-20) <= 14 && Math.abs(g-14) <= 14 && Math.abs(b-38) <= 18) bleu++;
  }
  const m = lum.reduce((a,v)=>a+v,0)/lum.length;
  const sd = Math.sqrt(lum.reduce((a,v)=>a+(v-m)*(v-m),0)/lum.length);
  return { pur, pierre, sombre, bleu, ecart: sd, n: lum.length };
}"""

def sonde(page, box):
    return page.evaluate(PROBE, box)

ap = argparse.ArgumentParser()
ap.add_argument('--out', default=OUT)
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)

res = {}
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))

    # ---- A. étiquette de première rencontre (style 5, era 0, 2D) ----
    pg.goto(BASE + '?etat=joue&era=0&style=5&dieu=1&bot=1')
    pg.wait_for_timeout(3000)
    pg.evaluate('Jeu.introT = 99')
    # étiquette posée sur un obstacle virtuel au tiers droit de l'écran
    # (comme la vraie « première rencontre », via Jeu.etiquettes.add)
    pg.evaluate("""(() => {
      const J = Jeu, s = J.s;
      const def = ERAS[J.eraIdx].obstacles[0];
      const o = { def, k: def.k, w: def.w, h: def.h, alt: null,
                  x: J.W * .55, y: J.gy, phase: 0, bob: 0 };
      J.etiquettes.add(o, def.nom, def.blague);
    })()""")
    pg.wait_for_timeout(250)
    box = pg.evaluate("""(() => {
      const J = Jeu, s = J.s;
      for (const e of J.etiquettes.liste) {
        const o = e.cible;
        if (o.x > 100 && o.x < J.W - 200)
          return { x: Math.max(0, Math.round(o.x + o.w*s/2 - 160*s)),
                   y: Math.max(0, Math.round(o.y - o.h*s - 120*s)),
                   w: Math.round(320*s), h: Math.round(110*s) };
      }
      return null; })()""")
    if box:
        res['etiquette'] = sonde(pg, box)
        pg.screenshot(path=f'{args.out}/A-etiquette-st5.png')
    print('A etiquette:', json.dumps(res.get('etiquette'), ensure_ascii=False))

    # ---- B. bulle « ! » du gag interactif : forcé directement (type 'it') ----
    pg.goto(BASE + '?etat=joue&era=0&style=5&dieu=1&bot=1&infini=1')
    pg.wait_for_timeout(3000)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate("""(() => { GAGS._actifs.length = 0;
      GAGS._actifs.push({ type: 'it', eraIdx: Jeu.eraIdx, t: 0, duree: 6 }); })()""")
    best = None
    for _ in range(30):
        pg.wait_for_timeout(200)
        st = pg.evaluate("""(() => {
          const J = Jeu;
          const a = GAGS._actifs.find(x => x.type === 'it');
          if (!a) return null;
          const p = a.t / a.duree;
          /* l'époque 0 (largage du ptérodactyle) sursaute à (hx+34s, hy-62s) */
          const hx = J.dino.x + 30 * J.s, hy = J.dino.y - 92 * J.s;
          const cx = hx + 34 * J.s, cy = hy - 62 * J.s;
          const b = 42 * J.s;   /* marge autour de la bulle 26·s + bob + queue */
          return { p: +p.toFixed(3), box: { x: Math.max(0, Math.round(cx - b)),
                   y: Math.max(0, Math.round(cy - 46 * J.s)),
                   w: Math.round(b * 2), h: Math.round(62 * J.s + 20) } };
        })()""")
        if st and 0.60 <= st['p'] <= 0.72:   # sursaut visible autour de p≈0,62
            best = sonde(pg, st['box'])
            pg.screenshot(path=f'{args.out}/B-sursaut-st5.png')
            break
    res['sursaut'] = best
    print('B sursaut:', json.dumps(best, ensure_ascii=False))

    # ---- C. cartouche du gardien (fin d'époque 0 : BOSS.actif en poste) ----
    pg.goto(BASE + '?etat=joue&era=0&style=5&dieu=1&bot=1&infini=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99; Jeu.dist = 2600 - 200')   # reste ≈ 200 < 260 → prise de poste
    # vusList non vide pour que le gardien ait un corps + une réplique journalisée
    pg.evaluate("""(() => { for (let i = 0; i < 3; i++)
        Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null); })()""")
    pg.wait_for_timeout(4000)
    box = pg.evaluate("""(() => {
      const J = Jeu, s = J.s;
      if (typeof BOSS === 'undefined' || !BOSS.actif) return null;
      const a = BOSS.actif;
      const reste = Math.max(0, (Math.floor(J.dist / 2600) + 1) * 2600 - J.dist);
      const prog = U.clamp(1 - reste / 260, 0, 1);
      const entree = U.back(U.clamp(a.t / .8, 0, 1));
      const grossit = (1.9 + prog * .8) * entree;
      const bx = J.W * (0.88 - 0.22 * prog);
      const cy = J.gy - a.def.h * s * grossit - 14 * s;
      const bw = Math.min(560 * s, J.W * .52), bh = 108 * s;
      const x0 = U.clamp(bx - 30 * s - bw / 2, 10 * s, J.W - bw - 10 * s);
      const y0 = U.clamp(cy - 12 * s - bh - 10 * s, 96 * s, J.H * .62);
      return { x: Math.round(x0), y: Math.round(y0), w: Math.round(bw), h: Math.round(bh) };
    })()""")
    if box:
        res['boss'] = sonde(pg, box)
        pg.screenshot(path=f'{args.out}/C-boss-st5.png')
    print('C boss:', json.dumps(res.get('boss'), ensure_ascii=False))

    # ---- D. référence : la parade de défaite (déjà propre en v1.13.4) ----
    pg.goto(BASE + '?etat=joue&era=0&style=5&dieu=1&bot=1&infini=1')
    pg.wait_for_timeout(2400)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate("""(() => {
      for (let i = 0; i < 5; i++) Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null);
      Jeu.mort({ def: ERAS[Jeu.eraIdx].obstacles[0] });
      if (Jeu.defaiteCine) for (const f of Jeu.defaiteCine.liste)
        f.moquerie = '« Petit cactus : trop lent ! »';
    })()""")
    pg.wait_for_timeout(3400)
    full = pg.evaluate("""(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      const im = ctx.getImageData(0, Math.round(H*.40), W, Math.round(H*.26)).data;
      let pur = 0, pierre = 0;
      for (let i = 0; i < im.length; i += 4) {
        const r = im[i], g = im[i+1], b = im[i+2];
        if (Math.abs(r-250) <= 9 && Math.abs(g-241) <= 10 && Math.abs(b-222) <= 12) pur++;
        else if (r > 150 && g > 140 && b > 120 && r < 245) pierre++;
      }
      return { pur, pierre };
    })()""")
    res['parade'] = full
    pg.screenshot(path=f'{args.out}/D-parade-st5.png')
    print('D parade (référence propre):', json.dumps(full, ensure_ascii=False))

    print('PAGEERRORS:', errs[:6] if errs else 'aucune')
    res['erreurs'] = errs[:6]
    browser.close()

with open(f'{args.out}/sonde-avant.json', 'w') as f:
    json.dump(res, f, indent=1, ensure_ascii=False)
print('résultats ->', f'{args.out}/sonde-avant.json')
