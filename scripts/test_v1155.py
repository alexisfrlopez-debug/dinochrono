#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.5 (retour client 1.txt : « en mode photo animée,
il manque encore des textures réalistes à certains endroits (surtout en
mode 3D) ; les bonus ont une texture "mur de pierre", je voudrais plutôt
quelque chose qui fasse plus lumineux ou "pouvoir magique" ; certaines
bulles sont encore illisibles (police trop petite et/ou trop grasse) ;
en mode 3D, encore des bugs d'affichage de dinos qui n'apparaissent pas
toujours de dos »).

Ce que v1.15.5 apporte :
  • TUILE MAGIE (étoiles à 4 branches + halo, fond clair 192) pour les
    BONUS et le PORTAIL — la bulle, la pièce (or), les ailes (plume),
    le sablier (verre), la palette (bois), feu/cornes/licorne
    (magie/cristal) : plus de repli « mur de pierre » sur les pouvoirs ;
  • TEXTURES 3D : terrain + bandes de piste + murets par matière
    (Photos.SOL_EPOQUES / DECORS3D.MURETS), soleil photosphère + lune
    régolithe en 3D, ~20 peintres DECORS3D annotés (pyramide→dunes,
    colisée→pierre, château→brique, tour néon→béton, bonbons→cristal…),
    aqueduc 3D REMPLI (piles + anneau), cache des sprites 3D invalidé
    quand les textures arrivent (pyramides plates avant) ;
  • BULLES LISIBLES : étoiles « PLOP !/MEUH ! » peintes EN DIRECT
    (l'aplat jaune ne devient plus TEXTURE DE PIERRE) avec police 19 px
    et étoile qui GRANDIT (fs plancher 13, était 12 rétréci jusqu'à 6) ;
    étiquettes 26/24, parade/gardien/sursaut 24 px (était 21), boîtes
    à l'échelle ;
  • FRAMES DE DOS 3D : tricera_d1 + ptero_d1 régénérées (diagnostic
    vision 4 passes croisées : museau/œil visibles ; les 16 autres
    conformes).

VERT sur v1.15.5, ROUGE sur v1.15.4 (preuve de détection).
Usage : python3 scripts/test_v1155.py [--rouge <racine>]
"""
import os
import sys
import subprocess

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


print('--- T1 : LA TUILE « MAGIE » (retour client : bonus = pouvoir magique) ---')
check('T1.1 la tuile magie existe (512², gris clair)', os.path.exists(os.path.join(R, 'game/assets/photos/tex/magie.png')))
ph = src('game/js/photos.js')
check('T1.2 la tuile est enregistrée dans Photos.FICHIERS', 'tex_magie:' in ph)
if os.path.exists(os.path.join(R, 'game/assets/photos/tex/magie.png')) and not ROUGE:
    from PIL import Image
    import numpy as np
    t = np.asarray(Image.open(os.path.join(R, 'game/assets/photos/tex/magie.png')).convert('L'), dtype=float)
    racc = max(np.abs(t[:, 0] - t[:, -1]).max(), np.abs(t[0] - t[-1]).max()) / 255
    check('T1.3 tuilage parfait (raccord ≤ 0.02) et LUMINEUX (luma ≥ 180)',
          racc <= .02 and t.mean() >= 180, f'raccord {racc:.3f}, luma {t.mean():.0f}')

print('--- T2 : LES BONUS RECEVVENT LEUR MATIÈRE (plus de « mur de pierre ») ---')
ac = src('game/js/art_core.js')
check('T2.1 bulle du bonus → matière MAGIE', "Art.matiere('magie')" in ac)
MAP = [('pièce', 'or', 'piece'), ('ailes', 'plume', 'ailes'), ('feu', 'magie', 'feu'),
       ('cornes', 'magie', 'cornes'), ('licorne', 'cristal', 'licorne'),
       ('sablier', 'verre', 'sablier'), ('palette', 'bois', 'palette')]
for nom, mat, _ in MAP:
    check(f'T2.2 icône {nom} → {mat}', f"Art.matiere('{mat}')" in ac)
check('T2.3 le PORTAIL reçoit la matière magie en PHOTO ANIMÉ',
      "Photos.texture(era.pal.accent, 'magie')" in ac)
check('T2.4 les panneaux des mots cachés → BOIS', "Art.matiere('bois')" in src('game/js/secrets.js'))

print('--- T3 : TEXTURES DU MODE 3D (le « surtout en mode 3D » du retour) ---')
d3 = src('game/js/decor3d.js')
m3 = src('game/js/mode3d.js')
for peintre, mat in [('pyramide', 'dunes'), ('colisee', 'pierre'), ('chateauForts', 'brique'),
                     ('usineFumee', 'brique'), ('tourNeon', 'beton'), ('megatour', 'beton'),
                     ('immeubleFen', 'beton'), ('chateauBonbon', 'cristal'), ('cactusSil', 'cactus'),
                     ('caissesPile', 'bois'), ('meuleFoin', 'terre'), ('sucetteGuimauve', 'cristal')]:
    check(f'T3.1 décor 3D {peintre} → {mat}', f"Art.matiere('{mat}')" in d3)
check('T3.2 aqueduc 3D REMPLI (anneau + piles, plus de traits nus)',
      'arc(0, -170 * sc, 108 * sc, 0, Math.PI, true)' in d3)
check('T3.3 les MURETS portent leur matière (DECORS3D.MURETS .mat)',
      "mat: 'pierre' }" in d3 and "type: 'bois', mat: 'bois' }" in d3
      and "type: 'metal', mat: 'metal' }" in d3 and "mat: 'cristal' }" in d3)
check('T3.4 M3D._remplitChemin : remplissage matière des quads projetés (multiply clair / tuile brute + voile sombre)',
      '_remplitChemin(ctx, coul, matiere, st, dy)' in m3 and '_patBrut(ctx, matiere, dy)' in m3)
check('T3.5 terrain 3D texturé (tuile brute + voile, comme le sol 2D)',
      '_patBrut(ctx, Photos.SOL_EPOQUES[J.era.id])' in m3)
check('T3.6 bandes de piste texturées + motif qui COULE (dyTex)',
      'dyTex = (u * 0.45) % 128' in m3)
check('T3.7 soleil 3D → photosphère en PHOTO ANIMÉ', "Photos.texture(pal.soleil, 'soleil')" in m3)
check('T3.8 lune 3D → régolithe en PHOTO ANIMÉ', "Photos.texture('#E6ECFC', 'lune')" in m3)
check('T3.9 cache des sprites 3D invalidé quand les textures arrivent (pyramides plates avant)',
      "? '|T' : ''" in d3 and 'DECORS3D._cache.clear()' in ph)
check('T3.10 museau 1re personne → CUIR', "Art.matiere('cuir')" in m3)

print('--- T4 : BULLES LISIBLES (police trop petite → régime lisible) ---')
ga = src('game/js/gags.js')
check('T4.1 étoile _bang peinte EN DIRECT (aplat #FFD23F, pas de MAT)',
      "ctx.fillStyle = '#FFD23F';" in ga)
check('T4.2 _bang : police 19 px (était 12 rétréci jusqu’à 6)',
      'let fs = 19;' in ga)
check('T4.3 _bang : plancher de police 13 px + étoile qui grandit (plafond 88·s)',
      'fs > 13' in ga and 'Math.min(88 * s' in ga)
check('T4.4 BULLE_FS porté à 24', 'BULLE_FS: 24' in ac)
en = src('game/js/entities.js')
check('T4.5 étiquettes 26/24 (était 24/21), boîte 380/96', 'size: 26' in en and 'size: 24' in en)
ui = src('game/js/ui.js')
check('T4.6 parade 24 px (était 21), boîtes 86/118', '700 ${24 * s}px' in ui)
bo = src('game/js/boss.js')
check('T4.7 cartouche du gardien 24 px (était 21), boîte 120', '700 ${24 * s}px' in bo and 'size: 24' in bo)
check('T4.8 sursaut « ! » 24 px, boîte 30', 'Art.bulleDirecte(ctx, -15, -38, 30, 30, 9, true)' in ga
      and 'size: 24' in ga)

print('--- T5 : FRAMES DE DOS 3D régénérées ---')
for esp in ('tricera', 'ptero'):
    # RECALAGE v1.15.6 : le contrôle « binaire ≠ HEAD » était propre à la
    # livraison v1.15.5 (frames régénérées ce jour-là) ; inchangées depuis,
    # on vérifie leur présence (la hauteur suit en T5.2).
    f = os.path.join(R, f'game/assets/photos/pieces/{esp}_d1.png')
    check(f'T5.1 {esp}_d1 présente (régénérée en v1.15.5, inchangée depuis)',
          os.path.exists(f))
    if os.path.exists(f):
        from PIL import Image
        check(f'T5.2 {esp}_d1 : hauteur 340 px (pipeline v1.15.1)',
              Image.open(f).height == 340)

print('--- RUNTIME ---')
E = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # R1 : la tuile magie charge + rend une texture DISTINCTE et LUMINEUSE
    pg.goto(BASE + '&etat=titre&style=5')
    pg.wait_for_timeout(4200)
    r1 = pg.evaluate("""(() => {
      if (!Photos.ok) return { ok: false };
      const tP = Photos.texture('#FFFFFF');
      const tM = Photos.texture('#FFFFFF', 'magie');
      const c = tM.getContext('2d');
      const im = c.getImageData(0, 0, 128, 128).data;
      let s = 0;
      for (let i = 0; i < im.length; i += 4) s += .3*im[i] + .59*im[i+1] + .11*im[i+2];
      return { ok: true, charge: !!Photos.img.tex_magie,
               distincte: tM !== tP, luma: s / (128*128) };
    })()""")
    check('R1 tuile magie chargée, distincte de la pierre et LUMINEUSE (luma ≥ 170)',
          r1['ok'] and r1['charge'] and r1['distincte'] and r1['luma'] >= 170,
          f"luma {r1.get('luma', 0):.0f}" if r1['ok'] else 'Photos !ok')

    # R2 : interception — la bulle bonus demande la matière MAGIE, la pièce OR
    r2 = pg.evaluate("""(() => {
      const trace = [];
      const orig = Photos.texture.bind(Photos);
      Photos.texture = function (t, m) { trace.push(m || 'pierre'); return orig(t, m); };
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 160;
      const ctx = cv.getContext('2d');
      ctx.translate(80, 80);
      ItemsArt.bulle(ctx, 'feu', 1, 1);
      ctx.translate(-80, -80); ctx.clearRect(0, 0, 160, 160);
      ctx.translate(80, 80);
      ItemsArt.icone(ctx, 'piece', 1, 1);
      Photos.texture = orig;
      return { magie: trace.includes('magie'), or: trace.includes('or'),
               pierre: trace.includes('pierre') };
    })()""")
    check('R2 bonus feu → MAGIE, pièce → OR (plus de pierre sur les bonus)',
          r2['magie'] and r2['or'] and not r2['pierre'], r2)

    # R3 : le MODE 3D texturé — le sol, les murets et les décors demandent
    # leur matière pendant le rendu d'une vraie frame 3D
    pg.goto(BASE + '&etat=joue&era=1&style=5&mode3d=1')
    pg.wait_for_timeout(4200)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(900)
    r3 = pg.evaluate("""(() => {
      const trace = [];
      const orig = Photos.texture.bind(Photos);
      Photos.texture = function (t, m) { trace.push(m || 'pierre'); return orig(t, m); };
      return new Promise(res => requestAnimationFrame(() => { Photos.texture = orig; res(trace); }));
    })()""")
    has_pierre = 'pierre' in r3          # murets égypte (mat pierre) + colisée
    # RECALAGE v1.15.6 (retour client « remettre la texture d'origine ») :
    # la PISTE est revenue en bandes aplat → « dunes » n'est plus tracé par
    # les bandes (le terrain texturé passe par _patBrut → img direct, et son
    # grain est sondé par test_v1156 T4.2) ; les MURETS restent texturés.
    check('R3 course 3D : murets (pierre) texturés — piste revenue en aplat v1.15.6',
          has_pierre, {'pierre': has_pierre})

    # R4 : le soleil 3D reçoit sa photosphère (σ du disque)
    r4 = pg.evaluate("""(() => {
      const c = Jeu.canvas, W = c.width, H = c.height;
      const im = c.getContext('2d').getImageData(0, 0, W, H).data;
      const sx = W * .74, sy = H * .17, r = 64 * Jeu.s;
      let s = 0, s2 = 0, n = 0;
      for (let dy = -r * .6; dy <= r * .6; dy += 2)
        for (let dx = -r * .6; dx <= r * .6; dx += 2) {
          if (dx * dx + dy * dy > r * r * .36) continue;
          const i = (((sy + dy) | 0) * W + ((sx + dx) | 0)) * 4;
          const l = .3 * im[i] + .59 * im[i+1] + .11 * im[i+2];
          s += l; s2 += l * l; n++;
        }
      const m = s / n;
      return +Math.sqrt(s2 / n - m * m).toFixed(1);
    })()""")
    check('R4 soleil 3D texturé (σ disque > 10 ; aplat < 5)', r4 > 10, f'σ = {r4}')

    # R5 : l'étoile _bang porte un texte LARGE (pixels sombres du texte)
    r5 = pg.evaluate("""(() => {
      const cv = document.createElement('canvas'); cv.width = 240; cv.height = 160;
      const c = cv.getContext('2d');
      GAGS._bang(c, 120, 80, 1, 'PLOP !', 1);
      const im = c.getImageData(0, 0, 240, 160).data;
      let n = 0;
      for (let i = 0; i < im.length; i += 4)
        if (im[i] < 90 && im[i+1] < 90) n++;      // le texte #241D33
      return n;
    })()""")
    check('R5 texte de l’étoile assez GRAND (≥ 500 px sombres ; fs 19)', r5 >= 500, f'{r5} px')

    # R6 : zéro erreur JS sur toute la sonde
    check('R6 aucune erreur JS', not E, E[:2])

print()
print('=== VERT ===' if ok and not ROUGE else '=== ÉTAT : ' + ('ROUGE (preuve de détection)' if ROUGE else 'ÉCHECS') + ' ===')
sys.exit(0 if ok else 1)
