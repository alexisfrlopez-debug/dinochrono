#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.6 (retour client : « en jeu 3D et mode
graphique "image animée", la texture de la route ne donne pas un effet
réaliste, il faudrait remettre la texture d'origine ; je voudrais aussi
supprimer les textures d'ombre sous les obstacles car elles ne match pas
avec celles du sol où les ombres sont projetées »).

Ce que v1.15.6 apporte :
  • ROUTE D'ORIGINE : la piste 3D retrouve ses bandes alternées en APLAT
    (teintes pal.sol/sol2) en PHOTO ANIMÉ — la texture d'époque ne couvre
    plus la route praticable (elle reste sur le terrain autour + murets) ;
  • OMBRES DES OBSTACLES SUPPRIMÉES en 3D PHOTO ANIMÉ : plus d'ellipse
    plate sombre sous les billboards (elles tranchaient sur le sol) ;
    l'ombre de contact du DINO est conservée ; les autres styles gardent
    leur ancrage ;
  • SPRITES PHOTO RETOUCHÉS : les ombres PEINTES dans les photos sont
    effacées (rocher : tache à droite de la pointe ; caisse : bande
    droite + interstices sous la base ; tonneau : liserés autour du fond).

VERT sur v1.15.6, ROUGE sur v1.15.5 (preuve de détection).
Usage : python3 scripts/test_v1156.py [--rouge <racine>]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright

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


m3 = src('game/js/mode3d.js')
ga = src('game/js/game.js')
PH = os.path.join(R, 'game/assets/photos')

print('--- T1 : LA ROUTE REVIENT À SON RENDU D\'ORIGINE (3D PHOTO ANIMÉ) ---')
check('T1.1 les bandes de piste ne passent plus par la texture (_remplitChemin retiré de la boucle des bandes)',
      "_remplitChemin(ctx, coulB, Photos.SOL_EPOQUES[J.era.id], st, dyTex)" not in m3
      and "ctx.fillStyle = coulB; ctx.fill();" in m3)
check('T1.2 le terrain 3D reste texturé (tuile brute + voile — demande v1.15.5 intacte)',
      '_patBrut(ctx, Photos.SOL_EPOQUES[J.era.id])' in m3)
check('T1.3 les murets restent texturés (dyTex murets conservé)',
      'const dyTex = (u * 0.45) % 128;' in m3)

print('--- T2 : PLUS D\'OMBRE PLATE SOUS LES OBSTACLES (3D PHOTO ANIMÉ) ---')
check('T2.1 l\'ellipse d\'ancrage des obstacles est gardée par if (st !== 5)',
      'if (st !== 5) {' in m3 and "'rgba(8,10,26,.6)'" in m3)
check('T2.2 l\'ombre de contact du DINO est conservée (st >= 2, échelle perspective)',
      "Art.ell(ctx, pg.x, pg.y + 3 * k0, 44 * k0, 9 * k0, 'rgba(8,10,26,'" in m3)
check('T2.3 le mode 2D n\'a pas été touché (ombres obstacles st >= 2 inchangées)',
      "if (st >= 2 && !o.alt) {" in ga and "ellipse(0, -3 * s, o.w * s * .52, 8 * s" in ga)

print('--- T3 : LES SPRITES PHOTO N\'ONT PLUS D\'OMBRE PEINTE ---')
if not ROUGE and os.path.exists(os.path.join(PH, 'rocher.png')):
    from PIL import Image

    def zone_alpha(f, x0, y0, x1=None, y1=None):
        im = Image.open(os.path.join(PH, f)).convert('RGBA')
        w, h = im.size
        x1 = x1 if x1 is not None else w
        y1 = y1 if y1 is not None else h
        return sum(1 for y in range(y0, min(y1, h)) for x in range(x0, min(x1, w))
                   if im.getpixel((x, y))[3] > 25)

    n = zone_alpha('rocher.png', 250, 408)
    check('T3.1 rocher : tache d\'ombre à droite de la pointe effacée (zone 100% transparente)',
          n == 0, f'{n} px opaques restants y>=408, x>=250')

    n = zone_alpha('caisse.png', 455, 334)
    check('T3.2 caisse : bande d\'ombre à droite effacée',
          n == 0, f'{n} px opaques restants x>=455, y>=334')

    def gris_base_tonneau():
        im = Image.open(os.path.join(PH, 'tonneau.png')).convert('RGBA')
        w, h = im.size

        def sat(p):
            mx, mn = max(p[:3]), min(p[:3])
            return 0.0 if mx == 0 else (mx - mn) / mx
        return sum(1 for y in range(378, h) for x in range(w)
                   if im.getpixel((x, y))[3] > 150 and sat(im.getpixel((x, y))[:3]) < 0.13)

    n = gris_base_tonneau()
    check('T3.3 tonneau : liserés gris autour du fond effacés',
          n <= 8, f'{n} px gris opaques restants y>=378')
else:
    print('  (rouge : contrôle sprites relu sur la version testée)')
    if ROUGE and os.path.exists(os.path.join(R, 'game/assets/photos/rocher.png')):
        from PIL import Image
        im = Image.open(os.path.join(R, 'game/assets/photos/rocher.png')).convert('RGBA')
        n = sum(1 for y in range(408, im.size[1]) for x in range(250, im.size[0])
                if im.getpixel((x, y))[3] > 25)
        check('T3.1r rocher v1.15.5 : l\'ombre peinte est bien LÀ (preuve de détection)',
              n > 500, f'{n} px opaques dans la zone d\'ombre')

print('--- T4 : SONDES PIXELS ET INSTRUMENTÉES (navigateur) ---')


def sonde(p, era, style, mode3d, astuces):
    b = p.chromium.launch(args=LANCE)
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    u = f'{BASE}&style={style}&etat=joue&era={era}&dieu=1'
    if mode3d:
        u += '&mode3d=1'
    pg.goto(u)
    pg.wait_for_timeout(3200)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(600)
    for js in astuces:
        pg.evaluate(js)
    pg.wait_for_timeout(400)
    return pg, b, errs


import numpy as np
from PIL import Image as PILImage
with sync_playwright() as p:
    for era, nom in ((0, 'prehistoire'), (1, 'egypte')):
        pg, b, errs = sonde(p, era, 5, 1, ['Jeu.obstacles.length = 0; Jeu.items.length = 0; Jeu.portail = null;'])
        png = pg.screenshot()
        with open(f'/tmp/render/t_v1156_{nom}.png', 'wb') as f:
            f.write(png)
        im = np.asarray(PILImage.open(f'/tmp/render/t_v1156_{nom}.png').convert('L'), dtype=float)
        piste = im[630:690, 350:540]
        sig = sorted(piste[i].std() for i in range(piste.shape[0]))[piste.shape[0] // 2]
        terr = im[500:560, 60:200]
        sigT = terr.std()
        check(f'T4.1.{era+1} piste {nom} : APLAT (sigma/ligne <= 2)', sig <= 2.0, f'sigma={sig:.1f}')
        check(f'T4.2.{era+1} terrain {nom} : grain conserve (sigma >= 15)', sigT >= 15.0, f'sigma={sigT:.1f}')
        check(f'T4.3.{era+1} aucune erreur JS ({nom})', not errs, str(errs[:1]))
        b.close()

    for style in (5, 0):
        b = p.chromium.launch(args=LANCE)
        ctx = b.new_context(viewport={'width': 1280, 'height': 720})
        ctx.add_init_script(
            "window.__no=0; window.__nd=0;"
            "(function(){var installe=false;"
            " var crochet=function(){"
            "  if(!installe&&typeof Art!=='undefined'&&Art&&Art.ell){installe=true;"
            "   var _ell=Art.ell;"
            "   Art.ell=function(){var f=arguments[5];"
            "    if(f==='rgba(8,10,26,.6)')window.__no++;"
            "    else if(f==='rgba(8,10,26,0.22)')window.__nd++;"
            "    return _ell.apply(Art,arguments)};}"
            "  requestAnimationFrame(crochet)};"
            " requestAnimationFrame(crochet)})()")
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        u = f'{BASE}&style={style}&etat=joue&era=4&dieu=1&mode3d=1'
        pg.goto(u)
        pg.wait_for_timeout(3200)
        pg.evaluate('Jeu.introT = 99')
        pg.evaluate('window.__no=0; window.__nd=0;')
        pg.wait_for_timeout(2500)
        no, nd = pg.evaluate('[window.__no, window.__nd]')
        if style == 5:
            check("T4.4 st5 : ZERO ellipse d'ombre d'obstacle (rgba .6) sur 2,5 s de course",
                  no == 0, f'{no} ellipses obstacle')
            check("T4.6 st5 : l'ombre de contact du DINO est bien la (rgba .22 > 60 appels)",
                  nd > 60, f'{nd} appels')
        else:
            check('T4.5 st0 : ellipses d\'obstacles TOUJOURS dessinees (autres styles intacts)',
                  no > 30, f'{no} ellipses obstacle')
        check(f'T4.6bis aucune erreur JS (st{style})', not errs, str(errs[:1]))
        b.close()

print()
print('TOUS LES TESTS PASSENT' if ok else 'ECHEC : au moins un test est rouge')
sys.exit(0 if ok else 1)
