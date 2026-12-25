#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.7 (retour client : « concernant le jeu original
de 2014, je veux les véritables graphismes du jeu original et qu'ils ne
soient pas affectés par le choix du mode graphique »).

Ce que v1.15.7 apporte :
  • LE JEU ORIGINAL REND AVEC LES VÉRITABLES GRAPHISMES DE 2014 — de vrais
    sprites pixel (T-Rex 44×47 avec courses alternées, pose de saut, œil en
    croix à la mort, clin d'œil à l'arrêt ; cactus petit/moyen/grand ;
    ptérodactyle à deux battements ; rocher ; nuages ; lune ; étoiles ;
    ligne d'horizon et cailloux ; score « HI 00000 » en police pixel),
    peints par le module dédié art_original.js AVANT toute lecture de
    style — plus AUCUNE incidence du mode graphique choisi ;
  • L'ANCIENNE PASSE de pixelisation (réduction /4 + gris + posterisation)
    est retirée de main.js : elle maquillait les peintres de style et
    flouterait les sprites fidèles ;
  • LE HUD DU CLASSIQUE : score + record HI en police pixel, en haut à
    droite — plus les habillages POINTS/DISTANCE/pièces ;
  • SUCCÈS INVISIBLE en JEU ORIGINAL (épuré par principe) : aucun toast
    Dinochrono (dont les matériaux suivent le style) sur le désert 2014.

VERT sur v1.15.7, ROUGE sur v1.15.6 (preuve de détection).
Usage : python3 scripts/test_v1157.py [--rouge <racine>]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image

BASE = 'file:///home/z/my-project/work/gitrepo/game/index.html?bot=1'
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


ao = src('game/js/art_original.js')
ga = src('game/js/game.js')
mn = src('game/js/main.js')
ui = src('game/js/ui.js')
ih = src('game/index.html')

print('--- T1 : LE MODULE DES VÉRITABLES GRAPHISMES EST EN PLACE ---')
check('T1.1 art_original.js existe et expose monde()+hud()',
      'return { monde, hud' in ao and 'const ORIG2014' in ao)
check('T1.2 chargé par index.html avant game.js',
      'js/art_original.js' in ih and ih.index('art_original.js') < ih.index('js/game.js'))
check('T1.3 renduMonde bifurque vers ORIG2014.monde AVANT tout peintre de style',
      'ORIG2014.monde(this.ctx, this)' in ga and ga.index('ORIG2014.monde') < ga.index('StylesArt.ciel'))
check('T1.4 les sprites du T-Rex font 44×47 (les proportions de 2014)',
      "grilles('trex_arret', 44, 47" in ao and "grilles('trex_mort', 44, 47" in ao
      and "grilles('trex_course_a', 44, 47" in ao and "grilles('trex_saut', 44, 47" in ao)
check('T1.5 le ptérodactyle a deux cadres au MÊME corps (bec/crête/tronc partagés)',
      'PTERO_CORPS' in ao and ao.count('PTERO_CORPS.concat') == 2)
check('T1.6 les boîtes de collision ne bougent pas (museau aligné sur le bord droit de la boîte)',
      "d.x + 49 * s - dpw" in ao)

print('--- T2 : L\'ANCIENNE PASSE DE PIXELISATION EST RETIRÉE ---')
check('T2.1 main.js : plus de réduction /4 + posterisation en JEU ORIGINAL',
      'if (Jeu.original) return;' in mn and 'Math.round(l / 85) * 85' not in mn)
check('T2.2 le monde du classique n\'est peint que par ORIG2014 (renduMonde retourne juste après)',
      ga.count('ORIG2014.monde(this.ctx, this);\n      return;') == 1)

print('--- T3 : LE HUD DU CLASSIQUE (police pixel, en haut à droite) ---')
check('T3.1 rHUD bifurque vers ORIG2014.hud en JEU ORIGINAL',
      'ORIG2014.hud(ctx, s)' in ui)
check('T3.2 la police pixel 5×7 embarque chiffres + H + I',
      "grilles('ch_' + c, 5, 7" in ao and "'H': '10001" in ao)

print('--- T4 : SONDES NAVIGATEUR — LE CLASSIQUE EST MONOCHROME, QUEL QUE SOIT LE STYLE ---')


def sonde(p, extra, script=None):
    b = p.chromium.launch(args=LANCE)
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    u = BASE + '&original=1&dieu=1&etat=joue' + extra
    pg.goto(u)
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')
    if script:
        pg.evaluate(script)
    pg.wait_for_timeout(1600)
    return pg, b, errs


def pixels(pg, x0, y0, x1, y1):
    pg.screenshot(path='/tmp/render/_t1157.png')
    im = np.asarray(Image.open('/tmp/render/_t1157.png').convert('RGB'), dtype=np.int16)
    return im[y0:y1, x0:x1]


with sync_playwright() as p:
    # T4.1 : MONOCHROME pour chaque style 0..6 (saturation nulle dans le monde,
    #        EN COURSE — sans voile de pause qui teinterait l'échantillon)
    for st in range(7):
        pg, b, errs = sonde(p, f'&style={st}')
        zone = pixels(pg, 0, 200, 1280, 620)      # monde en jeu (HUD pixel = y<150, hors zone)
        b.close()
        sat = float(np.max(np.abs(zone[:, :, 0].astype(int) - zone[:, :, 1])
                           + np.abs(zone[:, :, 1].astype(int) - zone[:, :, 2])))
        check(f'T4.1.{st} monde 100 % monochrome avec le style {st} choisi',
              sat <= 12 and not errs, f'sat max {sat:.1f}')

    # T4.2 : le fond est l'EXACT papier du classique (#F7F7F7) — preuve que
    #        l'ancienne posterisation (247 -> 255) est partie
    pg, b, errs = sonde(p, '&style=3')
    z = pixels(pg, 40, 240, 200, 300)
    b.close()
    check('T4.2 fond = #F7F7F7 pile (la posterisation 85 est bien retirée)',
          abs(int(z[0, 0][0]) - 247) <= 2 and abs(int(z[0, 0][2]) - 247) <= 2,
          f'pixel {tuple(int(v) for v in z[0, 0])}')

    # T4.3 : le T-Rex rend en PIXELS — dans sa colonne, familles de gris seules
    pg, b, errs = sonde(p, '&style=5')
    z = pixels(pg, 225, 300, 312, 592)          # bande du dino (sa course + ses sauts)
    b.close()
    coul = set()
    for ligne in z:
        for px in ligne:
            coul.add((int(px[0] // 16), int(px[1] // 16), int(px[2] // 16)))
    check('T4.3 le dino n\'a que du monochrome dur dans sa colonne (<= 4 familles de gris)',
          len(coul) <= 4 and not errs, f'{len(coul)} familles')

    # T4.4 : la NUIT s'inverse (fond sombre) — et la lune+étoiles sont là
    pg, b, errs = sonde(p, '&style=2&nuit=1')
    z = pixels(pg, 40, 240, 200, 300)
    haut = pixels(pg, 900, 60, 1250, 260)
    b.close()
    fond_sombre = int(z[0, 0][0]) <= 40
    lune_presente = bool(np.max(haut[:, :, 0]) > 160)
    check('T4.4 nuit inversée : fond sombre + encre claire',
          fond_sombre and not errs, f'fond {tuple(int(v) for v in z[0, 0])}')
    check('T4.5 la lune (et ses étoiles) éclairent le ciel de nuit',
          lune_presente, f'luminance max lune {int(np.max(haut[:, :, 0]))}')

    # T4.6 : PLUS AUCUN TEXTE Dinochrono pendant le jeu (sonde instrumentée :
    #        l'ancien HUD appelait Art.txt pour POINTS/DISTANCE/pièces/vitesse —
    #        le HUD pixel n'en appelle ZÉRO)
    pg, b, errs = sonde(p, '&style=0', '''
      (function () {
        const orig = Art.txt.bind(Art);
        window.__txt = 0;
        Art.txt = function () { window.__txt++; return orig.apply(this, arguments); };
      })(); Jeu.introT = 99;''')
    nb = pg.evaluate('window.__txt || 0')
    b.close()
    check('T4.6 zéro appel Art.txt en jeu (HUD 2014 pur, plus POINTS/DISTANCE/pièces)',
          nb == 0 and not errs, f'{nb} appels')

    # T4.7 : le score pixel « HI 00000 » est en haut à DROITE
    pg, b, errs = sonde(p, '&style=0')
    hudd = pixels(pg, 1020, 0, 1270, 150)
    b.close()
    droite_encre = float(np.min(hudd)) < 120     # glyphes d'encre sombre
    check('T4.7 le score pixel HI+00000 est gravé en haut à droite',
          droite_encre and not errs, f'min {np.min(hudd)}')

    # T4.8 : aucun toast SUCCÈS ne s'affiche en JEU ORIGINAL (épuré par principe)
    pg, b, errs = sonde(p, '&style=0', 'Jeu.succes("premier_saut")')
    z = pixels(pg, 400, 545, 900, 645)           # zone du toast (yy = H-215·s à 720p) — monochrome requis
    b.close()
    sat = float(np.max(np.abs(z[:, :, 0].astype(int) - z[:, :, 1])
                       + np.abs(z[:, :, 1].astype(int) - z[:, :, 2])))
    check('T4.8 succès débloqué en classique : AUCUN toast peint',
          sat <= 12 and not errs, f'sat max {sat:.1f}')

    # T4.9 : le monde NORMAL (hors classique) garde ses couleurs — preuve de non-régression
    b = p.chromium.launch(args=LANCE)
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '&etat=joue&era=4&dieu=1&style=0')
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(1600)
    z = pixels(pg, 100, 100, 1180, 600)
    b.close()
    sat = float(np.max(np.abs(z[:, :, 0].astype(int) - z[:, :, 1])
                       + np.abs(z[:, :, 1].astype(int) - z[:, :, 2])))
    check('T4.9 le Far West cartoon reste COLORÉ (monde normal intact)',
          sat > 60 and not errs, f'sat max {sat:.0f}')

print()
print('===  ' + ('TOUS LES TESTS PASSENT' if ok else 'ÉCHECS — VOIR CI-DESSUS') + '  ===')
sys.exit(0 if ok else 1)
