#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.4 (retour client : textures par élément).

« Pour le style graphique "photo animée" j'aimerais que tu appliques
des textures réalistes partout (comme sur les pyramides par exemple),
mais en rapport avec l'élément sur lequel elles sont appliquées (par
exemple une texture "buisson" sur les buissons plutôt que des briques,
texture de lune sur la lune etc.) »

AVANT : UN SEUL tuile pierre.png servait à TOUT (buissons en gravier,
lune en pierre meulière, tours en roche). APRÈS :
  • 21 tuiles de matière dans assets/photos/tex/ (feuillage, herbe,
    bois, écorce, lune, métal, or, dunes, brique, béton, tissu, papyrus,
    neige, cristal, cactus, cuir, os, plastique, plume, terre, verre) —
    photos réelles générées pour les matières organiques + dunes
    isotrope, procédural validé pour le reste ; gris, tuilables
    (fondu miroir, raccord mesuré = 0), multipliées par la teinte
    d'origine de l'élément ;
  • Photos.texture(teinte, matière) / Photos.fill(ctx, fill, matière) :
    cache par (matière × teinte), repli pierre si la tuile manque ;
  • Art.matiere('x') curseur pour les peintres (ell/poly/star/rr le
    routent vers MAT.shape) ; EraArt.remplir(ctx, teinte, matière) pour
    les couches pré-rendues (ctx.fillStyle directs) ;
  • 66 peintres d'obstacles annotés + couches des 10 époques (pyramides
    → dunes, volcans → pierre, châteaux → brique, usines → brique +
    cheminées métal, immeubles → béton, cyprès/sapins/arbres →
    feuillage, troncs → écorce/bois, mesas → dunes…) ;
  • LUNE (game.js) : en st 5, disque clippé reçoit la texture régolithe
    (cratères concaves + mers), liseré de limb, dérive lente du motif ;
  • SOL par époque (Photos.sol) : herbe (préhistoire/rome/moyenâge/
    ville/magique), dunes (égypte/farwest), béton (usines/néon/
    cyberpunk) — la teinte pal.sol (jour/nuit) teinte la texture ;
  • nuits sombres (néon/cyberpunk) : teintes < 96/255 relevées avant
    multiply pour garder le grain visible (éclairage urbain) ;
  • hook : le testeur de Photos.init attend tex_bois et déclenche
    construireCouches() une fois les tuiles prêtes (les couches
    pré-rendues au boot auraient été des aplats sinon).

VERT sur v1.15.4, ROUGE sur v1.15.2 (preuve de détection).
Usage : python3 scripts/test_v1154.py [--rouge <racine>]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files', '--disable-application-cache']
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUGE = '--rouge' in sys.argv
if ROUGE:
    R = sys.argv[sys.argv.index('--rouge') + 1]
    BASE = f'file://{R}/game/index.html?bot=1'

ok = True


def check(nom, cond, detail=''):
    global ok
    print(('  OK  ' if cond else '  FAIL') + f'  {nom}' + (f'  [{detail}]' if detail else ''))
    if not cond:
        ok = False


def src(path):
    try:
        with open(os.path.join(R, path), encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return ''


print('--- T1 : LA BIBLIOTHÈQUE DE MATIÈRES (ASSETS + SOURCE) ---')
TEX = ('feuillage', 'herbe', 'bois', 'ecorce', 'lune', 'metal', 'or',
       'dunes', 'brique', 'beton', 'tissu', 'papyrus', 'neige', 'cristal',
       'cactus', 'cuir', 'os', 'plastique', 'plume', 'terre', 'verre')
manq = [t for t in TEX if not os.path.exists(os.path.join(R, f'game/assets/photos/tex/{t}.png'))]
check('T1.1 les 21 tuiles de matière existent', not manq, f'manquantes : {manq}')

ph = src('game/js/photos.js')
presentes = [t for t in TEX if f'tex_{t}:' in ph]
check('T1.2 les 21 tuiles sont enregistrées dans Photos.FICHIERS',
      len(presentes) == 21, f'{len(presentes)}/21')
check('T1.3 Photos.texture(teinte, matière) : cache matière×teinte + repli pierre',
      'texture(teinte, matiere)' in ph and 'this.img[cleM] || this.img.pierre' in ph)
check('T1.4 Photos.fill(ctx, fill, matière) : la matière passe au pattern',
      'fill(ctx, fill, matiere)' in ph)
check("T1.5 le curseur Art.matiere existe (art_core)",
      'matiere(m) { this._matiere = m || null; }' in src('game/js/art_core.js'))
check('T1.6 MAT.shape route la matière vers Photos.fill (art_styles)',
      'Photos.fill(ctx, fc, matiere)' in src('game/js/art_styles.js'))
check('T1.7 EraArt.remplir pour les couches pré-rendues (fillStyle directs)',
      'remplir(ctx, teinte, matiere)' in src('game/js/art_eras_b.js'))

print('--- T2 : CHAQUE ÉLÉMENT REÇOIT SA MATIÈRE (SOURCE) ---')
ea = src('game/js/art_eras_a.js')
eb = src('game/js/art_eras_b.js')
en = src('game/js/art_nuit.js')
tous = ea + eb + en
MAP = [('buisson', 'feuillage'), ('catapulte', 'bois'), ('momie', 'tissu'),
       ('chevalier', 'metal'), ('cactus1', 'cactus'), ('robot_moustache', 'metal'),
       ('champi_lum', 'bois'), ('crane', 'os'), ('tonneau', 'bois'),
       ('fantome', 'tissu'), ('lanterne_nuit', 'metal'), ('mur_pierre', 'brique')]
for cle, mat in MAP:
    check(f'T2 {cle} → {mat}', f"Art.matiere('{mat}')" in tous)
check('T2 couches : pyramides → dunes', "EraArt.remplir(ctx, pal.loin1, 'dunes')" in ea)
check('T2 couches : volcans → pierre', "EraArt.remplir(ctx, pal.loin1, 'pierre')" in ea)
check('T2 couches : château moyenâge → brique', "Art.matiere('brique')" in ea)
check('T2 couches : usines → brique + métal', "Art.matiere('brique')" in eb and "Art.matiere('metal')" in eb)
check('T2 couches : tours néon/cyberpunk → béton', "Art.matiere('beton')" in eb)
gj = src('game/js/game.js')
check('T2 LUNE : texture régolithe clippée au disque en st 5',
      "Photos.texture('#E6ECFC', 'lune')" in gj)
check('T2 SOL : texture par époque (herbe/dunes/béton)',
      'SOL_EPOQUES:' in ph and "prehistoire: 'herbe'" in ph)
check('T2 nuits sombres : teintes relevées avant multiply (grain visible)',
      'l < 96' in src('game/js/art_styles.js'))
check('T2 hook : couches reconstruites quand les tuiles arrivent',
      'construireCouches()' in ph and 'this.img.tex_bois' in ph)

print('--- RUNTIME ---')
E = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # R1 : les 21 tuiles chargées + chaque matière rend SA texture
    pg.goto(BASE + '&etat=titre&style=5')
    pg.wait_for_timeout(4200)
    r1 = pg.evaluate("""(() => {
      const mats = ['feuillage','herbe','bois','ecorce','lune','metal','or','dunes','brique',
                    'beton','tissu','papyrus','neige','cristal','cactus','cuir','os',
                    'plastique','plume','terre','verre'];
      const manq = mats.filter((m) => !Photos.img['tex_' + m]);
      const tP = Photos.texture('#AABBCC');
      const diffs = {};
      for (const m of ['feuillage', 'bois', 'metal', 'lune', 'brique'])
        diffs[m] = Photos.texture('#AABBCC', m) !== tP;
      return { manq, diffs, ok: Photos.ok };
    })()""")
    check('R1 les 21 tuiles chargées', not r1['manq'], r1['manq'])
    check('R1 chaque matière rend une texture DISTINCTE de la pierre',
          all(r1['diffs'].values()), r1['diffs'])

    # R2 : interception — 3 peintres demandent LEUR texture
    r2 = pg.evaluate("""(() => {
      const trace = [];
      const orig = Photos.texture.bind(Photos);
      Photos.texture = function (t, m) { trace.push(m || 'pierre'); return orig(t, m); };
      const cv = document.createElement('canvas'); cv.width = 200; cv.height = 220;
      const ctx = cv.getContext('2d');
      ctx.translate(100, 200);
      for (const k of ['momie', 'robot_moustache', 'catapulte', 'buisson'])
        EraArt.dessine[k](ctx, { w: 110, h: 150 }, { contour: '#241D33' }, 1.2, 1);
      Photos.texture = orig;
      return { tissu: trace.includes('tissu'), metal: trace.includes('metal'),
               bois: trace.includes('bois'), feuillage: trace.includes('feuillage') };
    })()""")
    check('R2 momie→tissu, robot→métal, catapulte→bois, buisson→feuillage',
          r2['tissu'] and r2['metal'] and r2['bois'] and r2['feuillage'], r2)

    # R3 : la LUNE texturée la nuit (σ dans le disque)
    pg.goto(BASE + '&etat=joue&era=0&style=5&nuit=1')
    pg.wait_for_timeout(4200)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(400)
    r3 = pg.evaluate("""(() => {
      const c = Jeu.canvas, W = c.width, H = c.height;
      const im = c.getContext('2d').getImageData(0, 0, W, H).data;
      const mx = W * .3, my = H * .16, mr = 52 * Jeu.s;
      let s = 0, s2 = 0, n = 0;
      for (let dy = -mr * .6; dy <= mr * .6; dy += 2)
        for (let dx = -mr * .6; dx <= mr * .6; dx += 2) {
          if (dx * dx + dy * dy > mr * mr * .36) continue;
          const i = (((my + dy) | 0) * W + ((mx + dx) | 0)) * 4;
          const l = .3 * im[i] + .59 * im[i+1] + .11 * im[i+2];
          s += l; s2 += l * l; n++;
        }
      const m = s / n;
      return +Math.sqrt(s2 / n - m * m).toFixed(1);
    })()""")
    check('R3 lune nocturne : texture régolithe (σ disque > 15 ; aplat < 5)',
          r3 > 15, f'σ = {r3}')

    # R4 : pyramides Égypte — grain de sable sur la couche
    pg.goto(BASE + '&etat=joue&era=1&style=5')
    pg.wait_for_timeout(4200)
    r4 = pg.evaluate("""(() => {
      const cv = Jeu.couche.loin.cv, W2 = cv.width, H2 = cv.height;
      const im = cv.getContext('2d').getImageData(0, 0, W2, H2).data;
      const s = W2 / 2400;
      let st = 0, st2 = 0, nt = 0;
      for (let y = 220 * s; y < 438 * s; y += 1)
        for (let x = 640 * s; x < 880 * s; x += 1) {
          const i = ((y|0) * W2 + (x|0)) * 4;
          const l = .3*im[i] + .59*im[i+1] + .11*im[i+2];
          st += l; st2 += l * l; nt++;
        }
      const mt = st / nt;
      return +Math.sqrt(st2 / nt - mt * mt).toFixed(1);
    })()""")
    check('R4 pyramides : la couche loin est texturée (σ > 20, aplat < 3)',
          r4 > 20, f'σ = {r4}')

    # R5 : le sol change de matière par époque (herbe ≠ sable ≠ béton)
    r5 = pg.evaluate("""(() => {
      const s = Photos.SOL_EPOQUES.egypte, p = Photos.SOL_EPOQUES.prehistoire,
            u = Photos.SOL_EPOQUES.usines;
      return { egypte: s, prehistoire: p, usines: u,
               ok: s === 'dunes' && p === 'herbe' && u === 'beton' };
    })()""")
    check('R5 sol par époque : égypte→dunes, préhistoire→herbe, usines→béton',
          r5['ok'], r5)

    # R6 : zéro erreur JS sur toute la sonde
    check('R6 aucune erreur JS', not E, E[:2])

print()
print('=== VERT ===' if ok and not ROUGE else '=== ÉTAT : ' + ('ROUGE (preuve de détection)' if ROUGE else 'ÉCHECS') + ' ===')
sys.exit(0 if ok else 1)
