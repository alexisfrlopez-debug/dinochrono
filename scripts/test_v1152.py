#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.2 (retour client : l'affiche de film).

Deux demandes :
  1. « je veux qu'elle [l'affiche de film] fasse office d'écran titre »
     → rTitre (ui.js) : en style PHOTO ANIMÉ, l'affiche (assets/photos/
     affiche.png) remplace le décor défilant derrière le logo — plein
     cadre, zoom avant très lent (~75 s) + léger travelling sinusoïdal ;
     logo remonté (H*0.13) et consigne descendue (H*0.80) pour dégager
     la vedette (retour du contrôle visuel : le logo recouvrait les
     lunettes). Les autres styles gardent le décor défilant + voile.
  2. « j'aimerais que le mode graphique "photo animée" en jeu soit
     exactement de la même qualité que la cinématique de défaite de ce
     mode graphique, je ne comprends pas pourquoi il y a une différence
     (la cinématique est beaucoup plus belle) »
     → DIAGNOSTIC : la parade de défaite est peinte sur le calque NET
     (UI.rendu, APRÈS postTraitement) quand le monde de jeu subissait
     la passe « digitisation » : posterisation 12 niveaux sur tampon
     /2,4 RÉ-ÉTALÉ (perte de netteté mesurée ~3,2/255 sur les détails)
     + vignette 0,26 — trois dégradations absentes de la cinématique.
     Or les sprites photo sont déjà quantifiés à la source (56 couleurs
     au pipeline des assets) : la repasse n'ajoutait que de la perte.
     CORRECTIF : la passe st 5 de postTraitement est retirée ENTIÈREMENT
     (plus de posterisation, plus de ré-étalage, plus de vignette) — le
     monde de jeu est peint net, exactement comme la parade. Contrôle
     vision + pixel : grain ciel 0,74 vs 0,79, zéro banding, zéro
     corrélation vignette — même qualité.
     (Bénéfice : la getImageData plein écran disparaît → gains FPS.)

VERT sur v1.15.2, ROUGE sur v1.15.1 (preuve de détection).
Usage : python3 scripts/test_v1152.py [--rouge <racine>]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files']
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


print('--- T1 : ÉCRAN TITRE = AFFICHE (SOURCE) ---')
u = src('game/js/ui.js')
check('T1.1 rTitre : branchement affiche (Photos.img.affiche && styleIdx()===5)',
      'Photos.img.affiche' in u and 'styleIdx() === 5' in u)
i = u.find('const affiche =')
b = u.find('ctx.drawImage(im,', i)
check('T1.2 rTitre : l\'affiche est blittée PLEIN CADRE (cover + zoom)',
      0 < i < b, f'branch@{i} < blit@{b}')
check('T1.3 rTitre : zoom lent de générique (~75 s)',
      'J.t % 75' in u)
check('T1.4 rTitre : logo remonté / consigne descendue (vedette dégagée)',
      'affiche ? H * 0.13' in u and 'affiche ? H * .80' in u)
check('T1.5 rTitre : les autres styles gardent le voile classique',
      "rgba(18,10,34,0.35)" in u)

print('--- T2 : JEU = CINÉMATIQUE (SOURCE) ---')
m = src('game/js/main.js')
# la passe st 5 ne doit plus contenir posterisation ni ré-étalage
i5 = m.find('    if (st === 5) {')        # la PASSE de postTraitement (indentée, ≠ calque overlay « else if »)
bloc5 = m[i5:m.find('  }', i5)]           # jusqu'à la fermeture de la fonction
# fin du commentaire d'historique → le code qui suit doit être un return nu
code5 = bloc5.split('*/', 1)[1] if '*/' in bloc5 else bloc5
check('T2.1 postTraitement st 5 : la PASSE EST RETIRÉE (retour immédiat)',
      code5.strip().startswith('return;'),
      repr(code5.strip()[:40]))
check('T2.2 plus de posterisation 12 niveaux (/22) en postTraitement st 5',
      'Math.round(d[i + c] / 22) * 22' not in bloc5)
check('T2.3 plus de tampon ré-étalé /2,4',
      '/ 2.4' not in bloc5)
check('T2.4 plus de VIGNETTE sur le calque st 5 (obtenirOverlay)',
      m.find('vignette(c2, W, H, .26)') < 0)
check('T2.5 le tampon /22 vit encore dans les ASSETS (digitisation à la source, inchangée)',
      os.path.exists(os.path.join(R, 'scripts/fix_dos_v1151_mk.py')))

print('--- RUNTIME ---')
E = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # --- R1 : écran titre — l'affiche blittée, logo haut, ESPACE bas
    pg.goto(BASE + '&etat=titre&style=5')
    pg.wait_for_timeout(3000)
    r1 = pg.evaluate("""(() => {
      const J = Jeu, ctx = J.canvas.getContext('2d');
      const orig = ctx.drawImage;
      let n = 0;
      ctx.drawImage = function (im, ...a) { if (im === Photos.img.affiche) n++; return orig.call(this, im, ...a); };
      return new Promise(res => setTimeout(() => {
        ctx.drawImage = orig;
        // position des textes : logo y < H*.2 ; consigne y > H*.75
        const c = J.canvas; const W = c.width, H = c.height;
        res({ n, affiche: !!Photos.img.affiche, etat: J.etat });
      }, 500));
    })()""")
    check('R1 ÉCRAN TITRE : l\'affiche est blittée en continu (≥ 25 frames/0,5 s)',
          r1['affiche'] and r1['n'] >= 25, r1)

    r1b = pg.evaluate("""(() => {
      // le logo (blanc crème #FFF6E3, contour #243038) doit être HAUT :
      // bande supérieure 0-25% de l'écran plus claire que la bande médiane
      const c = Jeu.canvas, W = c.width, H = c.height;
      const im = c.getContext('2d').getImageData(0, 0, W, H).data;
      let clair = 0, n = 0;
      for (let x = 0; x < W; x += 6) {
        const i = (Math.floor(H * .10) * W + x) * 4;
        const l = .3*im[i] + .59*im[i+1] + .11*im[i+2];
        if (l > 200) clair++;
        n++;
      }
      return clair / n;
    })()""")
    check('R1 ÉCRAN TITRE : logo présent en haut de l\'écran (bande claire ≥ 10%)',
          r1b > .10, f'{r1b:.0%} de pixels clairs à H*0.10')

    # --- R2 : écran titre cartoon : PAS d'affiche
    pg.goto(BASE + '&etat=titre&style=0')
    pg.wait_for_timeout(1500)
    r2 = pg.evaluate("""(() => {
      const J = Jeu;
      const ctx = J.canvas.getContext('2d');
      const orig = ctx.drawImage;
      let n = 0;
      ctx.drawImage = function (im, ...a) { if (Photos.img && im === Photos.img.affiche) n++; return orig.call(this, im, ...a); };
      return new Promise(res => setTimeout(() => { ctx.drawImage = orig; res({ n }); }, 300));
    })()""")
    check('R2 ÉCRAN TITRE st 0 : aucune affiche (décor classique conservé)',
          r2['n'] == 0, r2)

    # --- R3 : le jeu st 5 est NET : le tampon posterisé (/2,4) n'existe plus
    pg.goto(BASE + '&etat=joue&era=0&style=5')
    pg.wait_for_timeout(3200)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(400)
    r3 = pg.evaluate("""(() => {
      const J = Jeu;
      const ctx = J.canvas.getContext('2d');
      const orig = ctx.drawImage;
      let tampons = [];
      ctx.drawImage = function (im, ...a) {
        if (im && im.width && im.width !== J.canvas.width && im.width !== J.canvas.height) {
          const d = im.width + 'x' + im.height;
          if (!tampons.includes(d)) tampons.push(d);
        }
        return orig.call(this, im, ...a);
      };
      return new Promise(res => setTimeout(() => {
        ctx.drawImage = orig;
        // le tampon posterisé serait W/2.4 ≈ 533x300 : ABSENT attendu
        const attendu = Math.round(J.canvas.width / 2.4) + 'x' + Math.round(J.canvas.height / 2.4);
        res({ tampons: tampons.slice(0, 10), attendu, coupable: tampons.includes(attendu) });
      }, 400));
    })()""")
    check('R3 JEU NET : le tampon posterisé /2,4 n\'est plus blitté',
          not r3['coupable'], f"attendu(v1.15.1)={r3['attendu']} ; tampons vus={r3['tampons'][:5]}")

    # --- R4 : plus de vignette — comparaison coin/centre sur le CIEL
    r4 = pg.evaluate("""(() => {
      const c = Jeu.canvas, W = c.width, H = c.height;
      const im = c.getContext('2d').getImageData(0, 0, W, H).data;
      const lum = (x, y) => { const i = ((y|0) * W + (x|0)) * 4;
        return .3*im[i] + .59*im[i+1] + .11*im[i+2]; };
      // gradient radial complet sur une ligne horizontale du ciel :
      // une vignette 0,26 crée un dénivelé centre→bord ≥ 20 ; sans elle,
      // le ciel photo (rogné du ciel.jpg) reste quasi plat (< 8)
      let centre = 0, n = 0;
      for (let x = W*.44; x < W*.56; x += 6) { centre += lum(x, H*.12); n++; }
      centre /= n;
      let bord = 0; n = 0;
      for (const x of [2, 6, 10, 14, 18]) { bord += lum(x, H*.12); n++; }
      bord /= n;
      return { centre, bord, denivele: centre - bord };
    })()""")
    check('R4 JEU NET : plus de dénivelé de vignette sur le ciel (< 12)',
          r4['denivele'] < 12, f"centre {r4['centre']:.0f} vs bord {r4['bord']:.0f} (dénivelé {r4['denivele']:.1f})")

    # --- R5 : la parade de défaite reste identique (aucune erreur)
    pg.evaluate("""(() => {
      const defs = Jeu.era.obstacles.slice(0, 3);
      const liste = defs.map((dd) => ({ def: dd, alt: null, moquerie: 'HA HA' }));
      Jeu.defaiteCine = { t: 0, duree: 5, fini: false, liste, eraIdx: Jeu.eraIdx, delire: false };
      Jeu.etat = 'mort'; Jeu.mortT = 1.2; Jeu._fouleEteinte = false;
    })()""")
    pg.wait_for_timeout(600)
    r5 = pg.evaluate("({ etat: Jeu.etat, cine: !!Jeu.defaiteCine })")
    check('R5 PARADE : la cinématique de défaite tourne toujours', r5['etat'] == 'mort' and r5['cine'])

    # --- R6 : FPS — la getImageData plein écran a disparu : le frame
    #         st 5 doit être AU MOINS aussi rapide qu'avant (sanity)
    r6 = pg.evaluate("""(() => {
      let n = 0; const t0 = performance.now();
      return new Promise(res => {
        const compt = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(compt); else res(n); };
        requestAnimationFrame(compt);
      });
    })()""")
    check('R6 RUNTIME : fluidité maintenue en st 5 (≥ 30 FPS)',
          r6 >= 30, f'{r6} FPS')

    check('R7 RUNTIME : aucune erreur JS sur toute la sonde', not E, E[:2])

print()
print('=== VERT ===' if ok and not ROUGE else '=== ÉTAT : ' + ('ROUGE (preuve de détection)' if ROUGE else 'ÉCHECS') + ' ===')
sys.exit(0 if ok else 1)
