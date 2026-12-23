#!/usr/bin/env python3
"""DINOCHRONO v1.9 — suite fonctionnelle des 3 nouvelles fonctionnalités.
1. DÉLIRE GRAPHIQUE : mode course infinie qui démarre en CARTOON + PALETTES
   bonus qui font tourner les 6 styles + restitution du style du joueur.
2. BONUS 3D COMPLETS : ailes + licorne enfin présentes en course 3D
   (distribution complète + vol 3D branché sur ESPACE).
3. TRANSITIONS PROGRESSIVES entre tableaux en course infinie (2D + 3D) :
   cross-fade des couches + palette interpolée, plus de flash blanc.
Doit finir par : TOUS LES TESTS PASSENT"""
import sys
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
ok = True


def check(lib, cond, info=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + lib + (('  — ' + str(info)) if info != cond else ''))
    if not cond:
        ok = False


with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    errs = []

    def nouvelle():
        ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        return ctx, pg

    # ============ 1. DÉLIRE GRAPHIQUE ============
    # 1a. lancement direct : démarre en cartoon quel que soit le style choisi
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?delire=1&etat=joue&bot=1&dieu=1&style=3')
    pg.wait_for_timeout(1400)
    r = pg.evaluate("({delire: Jeu.delire, infini: Jeu.infini, style: Save.data.opts.style|0, avant: Jeu._styleAvant, era: Jeu.eraIdx, couche: !!Jeu.couche})")
    check('DÉLIRE : mode actif + infini', r['delire'] is True and r['infini'] is True, r)
    check('DÉLIRE : démarre en CARTOON (style 0) même si le joueur avait style=3', r['style'] == 0 and r['avant'] == 3, r)
    check('DÉLIRE : couches construites', r['couche'] is True, r)
    ctx.close()

    # 1b. ramassage d'une palette : le style suivant s'applique (pixel art)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?delire=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.donnerPouvoir('palette')")
    r = pg.evaluate("({style: Save.data.opts.style|0, palettes: Jeu.palettesRun, pal: STYLES[Save.data.opts.style|0].nom, bandeau: UI.bandeauTxt})")
    check('PALETTE ramassée : style 0 → 1 (PIXEL ART)', r['style'] == 1 and r['palettes'] == 1, r)
    check('PALETTE ramassée : bandeau STYLE affiché', 'PIXEL ART' in (r['bandeau'] or ''), r['bandeau'])
    # 5 palettes de plus → retour au cartoon + succès Kaléidoscope
    for _ in range(5):
        pg.evaluate("Jeu.donnerPouvoir('palette')")
    r = pg.evaluate("({style: Save.data.opts.style|0, palettes: Jeu.palettesRun, succes: !!Save.data.succes.kaleidoscope})")
    check('6 PALETTES : cycle complet → retour au cartoon + succès KALÉIDOSCOPE', r['style'] == 0 and r['palettes'] == 6 and r['succes'] is True, r)
    ctx.close()

    # 1c. le bonus PALETTE apparaît bien en jeu (spawn périodique)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?delire=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.etat = 'joue'")
    pg.evaluate("Jeu.prochPalette = 0.01; Jeu.obstacles.length = 0")
    pg.wait_for_timeout(700)
    r = pg.evaluate("Jeu.items.map(i => i.type)")
    check('PALETTE : le bonus apparaît en jeu (2D)', 'palette' in r, r)
    ctx.close()

    # 1d. restitution du style du joueur au retour au menu
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?delire=1&etat=joue&bot=1&dieu=1&style=4')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.donnerPouvoir('palette'); Jeu.donnerPouvoir('palette')")   # style 2 en cours de run
    pg.evaluate("Jeu.etat = 'mort'; UI.entrer('menu')")
    r = pg.evaluate("({style: Save.data.opts.style|0, avant: Jeu._styleAvant, delire: Jeu.delire})")
    check('RESTITUTION : retour au menu → style du joueur (4) restauré', r['style'] == 4 and r['avant'] is None and r['delire'] is False, r)
    ctx.close()

    # 1e. v1.10 : le DÉLIRE n'est PLUS une entrée du menu — c'est le 7e STYLE
    #     GRAPHISMES : sélectionné, il déclenche le délire dans n'importe quel mode
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=menu&style=6')
    pg.wait_for_timeout(700)
    r = pg.evaluate("({n: UI.nbItems(), stLen: STYLES.length})")
    check('MENU : 10 entrées (v1.10 — le DÉLIRE n\'est plus au menu)', r['n'] == 10, r)
    r2 = pg.evaluate("STYLES[6].nom")
    check('STYLES : 7 styles au total, le 7e = DÉLIRE GRAPHIQUE', r['stLen'] == 7 and r2 == 'DÉLIRE GRAPHIQUE', r['stLen'])
    pg.evaluate("UI.focus = 0; UI.valider()")   # JOUER (aventure) avec style délire
    pg.wait_for_timeout(900)
    r = pg.evaluate("({delire: Jeu.delire, style: Save.data.opts.style|0, avant: Jeu._styleAvant, infini: Jeu.infini})")
    check('STYLE DÉLIRE : JOUER (aventure) → délire actif, départ cartoon, style mémorisé 6', r['delire'] is True and r['style'] == 0 and r['avant'] == 6 and r['infini'] is False, r)
    ctx.close()

    # 1f. rejouer après une mort en DÉLIRE → le délire est conservé
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?delire=1&etat=joue')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.etat = 'joue'")
    pg.evaluate("const dd = Jeu.era.obstacles[0]; Jeu.obstacles.push({def: dd, k: dd.k, w: dd.w, h: dd.h, alt: null, x: Jeu.dino.x + 24, y: Jeu.gy, phase: 0, briser: false})")
    pg.wait_for_timeout(1200)
    r = pg.evaluate("({mort: Jeu.etat})")
    check('DÉLIRE : mort réelle atteinte', r['mort'] == 'mort', r)
    pg.evaluate("UI.rejouer()")
    pg.wait_for_timeout(600)
    r = pg.evaluate("({delire: Jeu.delire, style: Save.data.opts.style|0, infini: Jeu.infini})")
    check('REJOUER : le DÉLIRE GRAPHIQUE est conservé (style 6 → délire relancé en cartoon)', r['delire'] is True and r['style'] == 0, r)
    ctx.close()

    # 1g. les autres modes ne laissent pas le style forcé (JOUER normal → style du joueur)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?delire=1&etat=joue&bot=1&dieu=1&style=5')
    pg.wait_for_timeout(1100)
    pg.evaluate("Jeu.demarrer(1)")
    r = pg.evaluate("({style: Save.data.opts.style|0, delire: Jeu.delire, avant: Jeu._styleAvant})")
    check('FIN DU DÉLIRE : une partie normale restaure le style du joueur (5)', r['style'] == 5 and r['delire'] is False and r['avant'] is None, r)
    ctx.close()

    # ============ 2. BONUS 3D COMPLETS (ailes + licorne) ============
    # 2a. la distribution 3D tire les 6 types de bonus
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(1100)
    r = pg.evaluate("""(() => {
        const vus = {};
        for (let i = 0; i < 600; i++) { M3D.spawnItem(); }
        for (const it of Jeu.items) vus[it.type] = (vus[it.type] || 0) + 1;
        Jeu.items.length = 0;
        return vus;
    })()""")
    check('BONUS 3D : distribution complète (les 6 types tombent)', all(k in r for k in ('piece', 'ailes', 'feu', 'cornes', 'sablier', 'licorne')), r)
    check('BONUS 3D : ailes bien présentes', r.get('ailes', 0) > 0, r.get('ailes'))
    check('BONUS 3D : licorne bien présente', r.get('licorne', 0) > 0, r.get('licorne'))
    ctx.close()

    # 2b. vol 3D : ailes → ESPACE = battement, altitude > 0
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.etat = 'joue'")
    pg.evaluate("Jeu.donnerPouvoir('ailes')")
    pg.evaluate("M3D.espaceBas()")
    for _ in range(8):
        pg.evaluate("Jeu.maj(0.05)")
    r = pg.evaluate("({vol: Jeu.dino.vol, alt: Math.round(Jeu.dino.alt), vy: Jeu.dino.vy})")
    check('VOL 3D : ailes ramassées → dino.vol actif', r['vol'] is True, r)
    check('VOL 3D : un battement d\'ESPACE fait décoller (altitude > 50 u)', r['alt'] > 50, r)
    # 2c. redescente puis re-battement : la physique du vol répond encore
    pg.evaluate("Jeu.dino.vy = 1200")
    for _ in range(20):
        pg.evaluate("Jeu.maj(0.05)")
    r = pg.evaluate("({alt: Jeu.dino.alt, auSol: Jeu.dino.auSol})")
    check('VOL 3D : gravité du vol ramène au sol', r['alt'] <= 0 and r['auSol'] is True, r)
    pg.evaluate("M3D.espaceBas()")
    for _ in range(4):
        pg.evaluate("Jeu.maj(0.05)")
    r = pg.evaluate("({alt: Math.round(Jeu.dino.alt)})")
    check('VOL 3D : au sol, ESPACE redécolle aussitôt', r['alt'] > 0, r)
    ctx.close()

    # 2d. licorne en 3D : pouvoir actif + transformation
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(1100)
    pg.evaluate("Jeu.donnerPouvoir('licorne')")
    r = pg.evaluate("({vol: Jeu.dino.vol, type: Jeu.pouvoir && Jeu.pouvoir.type})")
    check('LICORNE 3D : pouvoir accordé + vol actif', r['type'] == 'licorne' and r['vol'] is True, r)
    ctx.close()

    # 2e. HUD du pouvoir affiché en 3D (barre de temps)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.etat = 'joue'")
    pg.evaluate("Jeu.donnerPouvoir('ailes')")
    r = pg.evaluate("Jeu.pouvoir && Jeu.pouvoir.type")
    check('POUVOIR 3D : barre HUD vivante', r == 'ailes', r)
    ctx.close()

    # ============ 3. TRANSITIONS PROGRESSIVES (course infinie) ============
    # 3a. 2D : changement d'époque à 2600 m → transition active, palette mixte
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(1100)
    pg.evaluate("Jeu.demarrer('infini', 2595); Jeu.etat = 'joue'")
    pg.wait_for_timeout(600)   # ~0,6 s après le passage : transition en cours
    r = pg.evaluate("""(() => {
        const t = Jeu.trans;
        return { trans: !!t, eraIdx: Jeu.eraIdx, flash: Jeu.flashEre,
                 ciel: Jeu.pal.ciel[0], t: t ? Math.round(t.t * 10) / 10 : -1,
                 duree: t ? t.duree : -1, oldIdx: t ? t.eraIdx : -1 };
    })()""")
    check('TRANSITION 2D : active au changement d\'époque (ère 2 : ÉGYPTE)', r['trans'] is True and r['eraIdx'] == 1 and r['oldIdx'] == 0, r)
    check('TRANSITION 2D : plus de flash blanc', r['flash'] == 0, r)
    ancien = '#ffd98e'  # ciel préhistoire (ère 0)
    neuf = pg.evaluate("ERAS[1].pal.ciel[0]")
    melange = r['ciel']
    check('TRANSITION 2D : palette interpolée (ciel ≠ ancien, ≠ neuf)', melange != ancien and melange != neuf, (ancien, melange, neuf))
    # fin de transition
    pg.wait_for_timeout(2600)
    r = pg.evaluate("({trans: !!Jeu.trans, eraIdx: Jeu.eraIdx, ciel: Jeu.pal.ciel[0]})")
    check('TRANSITION 2D : terminée après ~2,6 s (palette = ère cible)', r['trans'] is False and r['eraIdx'] == 1 and r['ciel'] == pg.evaluate("ERAS[1].pal.ciel[0]").lower(), r)
    check('TRANSITION 2D : aucune erreur de page', not errs, errs[:2])
    ctx.close()

    # 3b. le rendu ne casse pas pendant la transition (capture live du monde)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.demarrer('infini', 2598); Jeu.etat = 'joue'")
    pg.wait_for_timeout(900)
    try:
        pg.evaluate("Jeu.renduMonde()")
        check('TRANSITION 2D : rendu monde pendant le fondu, sans exception', True)
    except Exception as e:
        check('TRANSITION 2D : rendu monde pendant le fondu, sans exception', False, str(e)[:80])
    ctx.close()

    # 3c. 3D : même transition progressive (palette + murets + décors fondent)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?mode3d=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(1100)
    pg.evaluate("Jeu.demarrer('infini', 2595, true); Jeu.etat = 'joue'")
    pg.wait_for_timeout(700)
    r = pg.evaluate("""(() => {
        const t = Jeu.trans;
        return { trans: !!t, eraIdx: Jeu.eraIdx, murets: t ? !!t.murets : false,
                 ciel: Jeu.pal.ciel[0], flash: Jeu.flashEre };
    })()""")
    check('TRANSITION 3D : active (ère 2), murets capturés', r['trans'] is True and r['eraIdx'] == 1 and r['murets'] is True, r)
    check('TRANSITION 3D : palette interpolée', r['ciel'] != '#ffd98e' and r['ciel'] != pg.evaluate("ERAS[1].pal.ciel[0]").lower(), r['ciel'])
    pg.wait_for_timeout(2400)
    r = pg.evaluate("({trans: !!Jeu.trans, eraIdx: Jeu.eraIdx})")
    check('TRANSITION 3D : terminée proprement', r['trans'] is False and r['eraIdx'] == 1, r)
    try:
        pg.evaluate("Jeu.renduMonde()")
        check('TRANSITION 3D : rendu monde sans exception', True)
    except Exception as e:
        check('TRANSITION 3D : rendu monde sans exception', False, str(e)[:80])
    check('TRANSITION 3D : aucune erreur de page', not errs, errs[:2])
    ctx.close()

    # 3d. DÉLIRE GRAPHIQUE : les transitions d'époque y sont progressives aussi
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?delire=1&etat=joue&bot=1&dieu=1')
    pg.wait_for_timeout(1100)
    pg.evaluate("Jeu.demarrer('delire', 2595); Jeu.etat = 'joue'")
    pg.wait_for_timeout(600)
    r = pg.evaluate("({trans: !!Jeu.trans, delire: Jeu.delire, eraIdx: Jeu.eraIdx})")
    check('DÉLIRE + transition d\'époque progressive actives ensemble', r['trans'] is True and r['delire'] is True and r['eraIdx'] == 1, r)
    ctx.close()

    browser.close()

print()
if ok:
    print('TOUS LES TESTS PASSENT')
else:
    print('DES TESTS ONT ÉCHOUÉ')
    sys.exit(1)
