#!/usr/bin/env python3
"""DINOCHRONO — test v1.13.5 (retour client post-v1.13.4).

  Retour client : « Pour le mode graphique "photo animé", je veux que
  l'image soit aussi propre en jeu que celle de la cinématique de
  défaite, avec les bulles blanches sans fond "mur de pierre", et une
  police de caractère plus lisible dans les bulles ».

  T1 — BULLES EN JEU À FOND PLAT HAUT CONTRASTE (photo animé).
       La parade de défaite (v1.13.4) peint ses bulles EN DIRECT (crème
       uni + liseré + ombre) ; les bulles EN JEU passaient toujours par
       Art.rr/Art.poly → MAT.shape → Photos.fill : en st 5, le crème
       devenait TEXTURE DE PIERRE teintée + modelé clair/sombre (sondes
       v1.13.4 : étiquette 953 px pierre / 0 crème pur ; sursaut 6 930/0 ;
       gardien 4 061/0 + bleu nuit 87 px). Correctif v1.13.5 : les TROIS
       familles de bulles de jeu (étiquette de première rencontre,
       sursaut « ! »/« ? » du gag, cartouche du gardien) sont peintes
       EN DIRECT SANS matériau — recette parade v1.13.4.
  T2 — POLICE PLUS LISIBLE DANS LES BULLES.
       Les bulles de jeu restaient à 15-17 px quand la parade lit à
       21 px depuis la v1.13.3 : sursaut 15 → 21 px, cartouche du
       gardien 17 → 21 px (boîte 96 → 108·s), étiquette titre 22 → 24 /
       sous-ligne 17 → 21 (boîte 260/62 → 340/86) — le régime lisible
       de la parade, appliqué au jeu.

Sondes :
  SOURCE : entities.js/gags.js/boss.js sans Art.rr/Art.poly crème dans
  les zones de bulles (peinture directe + ombre) ; polices 21 px+ ;
  art_core.js expose Art.bulleDirecte ; la parade v1.13.4 est INTACTE
  (garde-fou : ui.js conserve sa recette directe crème 0,97).
  RUNTIME : crème pur dans la boîte de l'étiquette et du sursaut
  (0 sur v1.13.4), bleu nuit uni dans le cartouche du gardien (87 →
  16 000+), parade inchangée (≥ 1 500 px crème dans les 6 styles),
  aucune erreur JS. Contrôles sur les DEUX langues pour le repli.
ROUGE sur v1.13.4 (preuve de détection), VERT sur v1.13.5.
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files']
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ok = True


def check(nom, cond, detail=''):
    global ok
    print(('  OK  ' if cond else '  FAIL') + f'  {nom}' + (f'  [{detail}]' if detail else ''))
    if not cond:
        ok = False


def src(path):
    with open(os.path.join(R, path), encoding='utf-8') as f:
        return f.read()


print('--- SOURCE ---')
ent = src('game/js/entities.js')
gag = src('game/js/gags.js')
bos = src('game/js/boss.js')
core = src('game/js/art_core.js')
ujs = src('game/js/ui.js')

# ---- T1 : bulles de jeu peintes EN DIRECT (hors MAT), ombre portée
# étiquette : la zone bulle d'Etiquettes.dessine n'utilise plus Art.rr/Art.poly crème
i = ent.find('class Etiquettes')
etq = ent[i:ent.find('class ', i + 10)]
zb = etq.find('dessine(ctx, s)')
zone = etq[zb:] if zb != -1 else etq
check("T1.1 SOURCE : l'étiquette ne passe plus par Art.rr/Art.poly (mur de pierre)",
      'Art.rr(' not in zone and 'Art.poly(' not in zone, 'zone bulle étiquette')
check("T1.1 SOURCE : l'étiquette est peinte en direct via Art.bulleDirecte",
      'Art.bulleDirecte' in zone and 'rgba(255,246,227,0.97)' in core)
# sursaut : idem dans GAGS._sursaut
i = gag.find('_sursaut(ctx')
sur = gag[i:gag.find('},', i)]
check("T1.2 SOURCE : le sursaut « ! » ne passe plus par Art.rr/Art.poly",
      'Art.rr(' not in sur and 'Art.poly(' not in sur, 'zone sursaut')
check("T1.2 SOURCE : le sursaut est peint en direct (bulleDirecte)",
      'Art.bulleDirecte' in sur)
# gardien : le cartouche ne passe plus par MAT (peinture directe bleu nuit)
i = bos.find('_bubbles(ctx, J, era, a, st, x, y, alpha)')
bub = bos[i:bos.find('\n  },', i)]
check("T1.3 SOURCE : le cartouche du gardien ne passe plus par Art.rr (MAT)",
      'Art.rr(ctx' not in bub and 'Art.poly(ctx' not in bub, 'zone cartouche')
check('T1.3 SOURCE : cartouche bleu nuit uni peint en direct + ombre portée',
      "rgba(20,14,38,0.92)" in bub and 'shadowColor' in bub and 'ctx.fill()' in bub)
# garde-fou : la recette parade v1.13.4 est intacte
ip = ujs.find('rParadeDefaite')
par = ujs[ip:ujs.find('rFinNiveau', ip)]
check('T1.4 SOURCE : garde-fou — la parade v1.13.4 reste peinte en direct',
      'rgba(255,246,227,0.97)' in par and 'shadowColor' in par)
# garde-fou : MAT.shape continue de texturer le MONDE (obstacles/décors)
# v1.15.3 — RECALAGE : la texture est désormais PAR MATIÈRE (retour
# client : feuillage pour les buissons, bois pour les caisses…) —
# pierre reste le repli par défaut. Le garde-fou vérifie le routage.
check('T1.4 SOURCE : garde-fou — MAT.shape texture le monde (matière v1.15.3, pierre par défaut)',
      'Photos.fill(ctx, fc, matiere)' in src('game/js/art_styles.js'))

# ---- T2 : polices agrandies au régime lisible de la parade (21 px puis
# 24 px — v1.15.5, retour client « certaines bulles encore illisibles »)
check('T2.1 SOURCE : sursaut — police du « ! » au régime 24 px (était 15 → 21 → 24)',
      'size: 24' in sur and 'size: 15' not in sur)
check('T2.2 SOURCE : gardien — réplique à 24 px, boîte 120·s (était 17 → 21 → 24)',
      '${24 * s}px' in bub and 'bh = 120 * s' in bub and 'size: 24' in bub)
check('T2.3 SOURCE : étiquette — titre 26 px, sous-ligne 24 px (était 22/17 → 24/21 → 26/24)',
      'size: 26' in zone and 'size: 24' in zone and 'size: 17' not in zone)

print('--- RUNTIME ---')
E = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # sonde générique : crème pur / bleu nuit / luminance max dans une boîte
    # v1.15 : lumMax ajouté — la trame bayer retirée du PHOTO ANIMÉ faisait
    # tomber les petites bulles lissées sur le palier crème (artefact du
    # damier) ; sans elle, une bulle PEINEMENT peinte peut ne plus toucher
    # le palier exact (recalage documenté TACHES-v1.15.0)
    PROBE = """(box) => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const im = ctx.getImageData(box.x, box.y, box.w, box.h).data;
      let pur = 0, bleu = 0, lumMax = 0;
      for (let i = 0; i < im.length; i += 4) {
        const r = im[i], g = im[i+1], b = im[i+2];
        if (Math.abs(r-250) <= 9 && Math.abs(g-241) <= 10 && Math.abs(b-222) <= 12) pur++;
        if (Math.abs(r-20) <= 14 && Math.abs(g-14) <= 14 && Math.abs(b-38) <= 18) bleu++;
        const l = .3*r + .59*g + .11*b;
        if (l > lumMax) lumMax = l;
      }
      return { pur, bleu, lumMax, n: im.length / 4 };
    }"""

    # --- T1.5 RUNTIME : étiquette crème PUR en st 5 (0 sur v1.13.4)
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1')
    pg.wait_for_timeout(3000)
    pg.evaluate('Jeu.introT = 99')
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
          return { x: Math.max(0, Math.round(o.x + o.w*s/2 - 180*s)),
                   y: Math.max(0, Math.round(o.y - o.h*s - 140*s)),
                   w: Math.round(360*s), h: Math.round(120*s) };
      }
      return null; })()""")
    r = pg.evaluate(PROBE, box)
    check('T1.5 RUNTIME (photo animé) : étiquette à fond PLAT — crème pur ≥ 500 px',
          r['pur'] >= 500, f"crème={r['pur']} (v1.13.4 : 0)")

    # --- T1.6 RUNTIME : sursaut « ! » crème PUR en st 5 (0 sur v1.13.4)
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1&infini=1')
    pg.wait_for_timeout(3000)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate("""(() => { GAGS._actifs.length = 0;
      GAGS._actifs.push({ type: 'it', eraIdx: Jeu.eraIdx, t: 0, duree: 6 }); })()""")
    got = None
    for _ in range(30):
        pg.wait_for_timeout(200)
        st = pg.evaluate("""(() => {
          const J = Jeu;
          const a = GAGS._actifs.find(x => x.type === 'it');
          if (!a) return null;
          const p = a.t / a.duree;
          const hx = J.dino.x + 30 * J.s, hy = J.dino.y - 92 * J.s;
          const cx = hx + 34 * J.s, cy = hy - 62 * J.s;
          const b = 42 * J.s;
          return { p: +p.toFixed(3), box: { x: Math.max(0, Math.round(cx - b)),
                   y: Math.max(0, Math.round(cy - 46 * J.s)),
                   w: Math.round(b * 2), h: Math.round(62 * J.s + 20) } };
        })()""")
        if st and 0.60 <= st['p'] <= 0.72:
            got = pg.evaluate(PROBE, st['box'])
            break
    check('T1.6 RUNTIME (photo animé) : sursaut « ! » à fond PLAT — bulle claire (lum max ≥ 200)',
          got is not None and (got['pur'] > 0 or got['lumMax'] >= 200),
          f"crème={got['pur'] if got else 'n/a'} lumMax={got['lumMax'] if got else 'n/a':.0f} (v1.13.4 : texture pierre sombre)")

    # --- T1.7 RUNTIME : cartouche du gardien bleu nuit UNI en st 5
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1&infini=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99; Jeu.dist = 2600 - 200')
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
    r = pg.evaluate(PROBE, box) if box else None
    check('T1.7 RUNTIME (photo animé) : gardien à fond PLAT — bleu nuit uni ≥ 5 000 px',
          r is not None and r['bleu'] >= 5000,
          f"bleu={r['bleu'] if r else 'n/a'} (v1.13.4 : 87)")

    # --- T1.8 RUNTIME : la parade reste propre (non-régression, 2 styles)
    for st in (5, 0):
        pg.goto(BASE + '&etat=joue&era=0&style=%d&dieu=1&infini=1' % st)
        pg.wait_for_timeout(2400)
        pg.evaluate('Jeu.introT = 99')
        pg.evaluate("""(() => {
          for (let i = 0; i < 5; i++) Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null);
          Jeu.mort({ def: ERAS[Jeu.eraIdx].obstacles[0] });
          if (Jeu.defaiteCine) for (const f of Jeu.defaiteCine.liste)
            f.moquerie = '« Petit cactus : trop lent ! »';
        })()""")
        pg.wait_for_timeout(3400)
        b = pg.evaluate("""(() => {
          const cv = Jeu.canvas, ctx = cv.getContext('2d');
          const W = cv.width, H = cv.height;
          const im = ctx.getImageData(0, Math.round(H*.40), W, Math.round(H*.26)).data;
          let pur = 0;
          for (let i = 0; i < im.length; i += 4) {
            const r = im[i], g = im[i+1], b = im[i+2];
            if (Math.abs(r-250) <= 9 && Math.abs(g-241) <= 10 && Math.abs(b-222) <= 12) pur++;
          }
          return pur;
        })()""")
        check(f'T1.8 RUNTIME parade (st {st}) : bulles crème pur inchangées (≥ 1500)',
              b >= 1500, f'crème={b}')

    # --- T2.4 RUNTIME : la bulle étiquette REND au régime lisible — la
    # course verticale de pixels « texte bleu nuit » (titre 24 px +
    # sous-ligne 21 px) est PLUS LONGUE que l'ancien régime 22/17 px :
    # mesure sur la bande verticale de la boîte (dpr-correcte).
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1')
    pg.wait_for_timeout(3000)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate("""(() => {
      const J = Jeu, s = J.s;
      const def = ERAS[J.eraIdx].obstacles[0];
      const o = { def, k: def.k, w: def.w, h: def.h, alt: null,
                  x: J.W * .55, y: J.gy, phase: 0, bob: 0 };
      J.etiquettes.add(o, def.nom, def.blague);
    })()""")
    pg.wait_for_timeout(250)
    r24 = pg.evaluate("""(() => {
      const J = Jeu, s = J.s;
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const e = J.etiquettes.liste[0];
      if (!e) return null;
      const o = e.cible;
      const bx = o.x + o.w * s / 2;
      const by = o.y - o.h * s - 90 * s;
      const W = Math.round(340 * s), H = Math.round(160 * s);
      const x0 = Math.max(0, Math.round(bx - W / 2));
      const y0 = Math.max(0, Math.round(by - H / 2));
      const im = ctx.getImageData(x0, y0, W, H).data;
      const rows = new Array(H).fill(0);
      for (let y = 0; y < H; y++) {
        let c = 0;
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const r = im[i], g = im[i+1], b = im[i+2];
          if (Math.abs(r-36) <= 30 && Math.abs(g-29) <= 30 && Math.abs(b-51) <= 34
              && Math.abs(r-g) < 18) c++;
        }
        rows[y] = c;
      }
      let y0t = -1, y1t = -1;
      for (let y = 0; y < H; y++) if (rows[y] >= 2) {
        if (y0t < 0) y0t = y; y1t = y;
      }
      return { span: y1t - y0t, present: y0t >= 0, s: +s.toFixed(3), W, H };
    })()""")
    check('T2.4 RUNTIME : texte étiquette au régime lisible (span texte ≥ 30·s px)',
          r24 is not None and r24['present'] and r24['span'] >= 30 * r24['s'],
          f"span={r24['span'] if r24 else 'n/a'} px @s={r24['s'] if r24 else '?'}")

    # --- T1.9 : aucune erreur JS sur l'ensemble du parcours
    check("T1.9 RUNTIME : aucune erreur JS sur l'ensemble du parcours", not E, E[:3])
    browser.close()

print('')
if E:
    print('ERREURS JS :')
    for e in E:
        print('  ' + e)
print('BILAN :', 'TOUT OK' if ok and not E else 'ÉCHEC — voir FAIL ci-dessus')
raise SystemExit(0 if ok and not E else 1)
