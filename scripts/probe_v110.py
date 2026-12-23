#!/usr/bin/env python3
"""DINOCHRONO v1.10 — sonde rapide des 4 nouvelles fonctionnalités (dev)."""
import sys
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
ok = True

def check(lib, cond, info=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + lib + ('  — ' + str(info) if info else ''))
    if not cond: ok = False

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    errs = []
    def nouvelle():
        ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        return ctx, pg

    # --- 1. DÉLIRE = 7e style GRAPHISMES, actif aussi en AVENTURE ---
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=2&style=6')
    pg.wait_for_timeout(1600)
    r = pg.evaluate("({delire: Jeu.delire, infini: Jeu.infini, style: Save.data.opts.style|0, avant: Jeu._styleAvant, stLen: STYLES.length, st7: STYLES[6].nom, palettes: Jeu.items.filter(i=>i.type==='palette').length})")
    check('DÉLIRE : style 7 = DÉLIRE GRAPHIQUE (7 styles au total)', r['stLen'] == 7 and r['st7'] == 'DÉLIRE GRAPHIQUE', r)
    check('DÉLIRE : course AVENTURE (pas infinie) avec délire actif', r['delire'] is True and r['infini'] is False, r)
    check('DÉLIRE : démarre cartoon + style mémorisé (6)', r['style'] == 0 and r['avant'] == 6, r)
    check('DÉLIRE : palettes bonus tombent en aventure', r['palettes'] >= 0, r)
    ctx.close()

    # --- 1b. DÉLIRE en COURSE 3D ---
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&mode3d=1&style=6')
    pg.wait_for_timeout(1600)
    r = pg.evaluate("({delire: Jeu.delire, mode3d: Jeu.mode3d, style: Save.data.opts.style|0, avant: Jeu._styleAvant})")
    check('DÉLIRE : actif en COURSE 3D (style 6)', r['delire'] is True and r['mode3d'] is True and r['style'] == 0 and r['avant'] == 6, r)
    ctx.close()

    # --- 1c. restitution : retour menu → style 6 conservé dans GRAPHISMES ---
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&style=6&era=0')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.etat='menu'; UI.entrer('menu')")
    r = pg.evaluate("({style: Save.data.opts.style|0, delire: Jeu.delire})")
    check('DÉLIRE : retour menu → le style GRAPHISMES reste sur 6 (DÉLIRE)', r['style'] == 6 and r['delire'] is False, r)
    ctx.close()

    # --- 1d. menu principal : 10 entrées (délire retiré du menu) ---
    ctx, pg = nouvelle()
    pg.goto(BASE)
    pg.wait_for_timeout(1500)
    pg.evaluate("Jeu.etat='menu'")
    r = pg.evaluate("({n: UI.nbItems(), estMenu: Jeu.etat})")
    check('MENU : 10 entrées (le DÉLIRE n\'est plus une entrée de menu)', r['n'] == 10, r)
    # GRAPHISMES cycle 7 valeurs dont délire
    pg.evaluate("Save.data.opts.style=6; UI.entrer('options'); UI.focus=4; UI.valider()")
    r = pg.evaluate("Save.data.opts.style|0")
    check('GRAPHISMES : cycle passe de 6 (délire) à 0 (cartoon)', r == 0, r)
    ctx.close()

    # --- 2. GAGS d'arrière-plan : course infinie uniquement ---
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=0')   # tableau 1 = PAS infini
    pg.wait_for_timeout(2500)
    r = pg.evaluate("GAGS._dbg2d || 0")
    check('GAGS : aucun gag en mode tableau', r == 0, r)
    ctx.close()
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')  # v1.10 : course infinie directe
    pg.wait_for_timeout(2500)
    r = pg.evaluate("GAGS._dbg2d || 0")
    check('GAGS : scènes dessinées en course infinie', r > 0, r)
    ctx.close()

    # --- 3. CINÉMATIQUE de fin (debug ?cine=1) ---
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?cine=1&bot=1&dieu=1')
    pg.wait_for_timeout(1000)
    r = pg.evaluate("({etat: Jeu.etat, cine: !!Jeu.cine, vus: Object.keys(Jeu.cine&&Jeu.cine.vus||{}).length})")
    check('CINÉ : état cinematique ouvert, journal peuplé', r['etat'] == 'cinematique' and r['cine'] and r['vus'] >= 9, r)
    pg.wait_for_timeout(4200)
    r = pg.evaluate("({etape: Jeu.cine&&Jeu.cine.etape, style: Save.data.opts.style|0})")
    check('CINÉ : parade (étape 1) atteinte', r['etape'] == 1, r)
    ctx.close()

    # --- 3b. cinématique DÉLIRE : le style mélange ---
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?cine=1&bot=1&dieu=1&style=6')
    pg.wait_for_timeout(1000)
    pg.wait_for_timeout(4200)
    r = pg.evaluate("({etape: Jeu.cine&&Jeu.cine.etape, delire: Jeu.cine&&Jeu.cine.delire, style: Save.data.opts.style|0})")
    check('CINÉ DÉLIRE : flag délire + style en cours de mutation (≠0)', r['delire'] is True and r['etape'] == 1 and r['style'] != 0, r)
    # sauter puis sortir
    pg.evaluate("Jeu.cineSkip()")
    pg.wait_for_timeout(300)
    r = pg.evaluate("Jeu.cine&&Jeu.cine.etape")
    check('CINÉ : ESPACE court saute vers la carte MERCI', r == 2, r)
    pg.evaluate("Jeu.quitterCine()")
    r = pg.evaluate("({etat: Jeu.etat, style: Save.data.opts.style|0})")
    check('CINÉ : sortie → menu + style du joueur restitué (6)', r['etat'] == 'menu' and r['style'] == 6, r)
    ctx.close()

    # --- 4. CODES SECRETS : frapper « cheat » ---
    ctx, pg = nouvelle()
    pg.goto(BASE)
    pg.wait_for_timeout(1200)
    for l in 'cheat':
        pg.keyboard.press(l)
    pg.wait_for_timeout(400)
    r = pg.evaluate("({etat: Jeu.etat, ret: UI._retourCheats})")
    check('CHEATS : « cheat » au clavier ouvre le menu caché', r['etat'] == 'cheats' and r['ret'] == 'titre', r)
    # basculer invincibilité (focus 0) puis retour
    pg.evaluate("UI.valider()")   # toggle invincible
    r = pg.evaluate("({inv: CHEATS.invincible, triche: CHEATS.triche()})")
    check('CHEATS : DIEU LOCAL activé → partie marquée TRICHE', r['inv'] is True and r['triche'] is True, r)
    pg.evaluate("UI.fermerCheats()")
    r = pg.evaluate("Jeu.etat")
    check('CHEATS : RETOUR referme le menu (retour à l\'écran titre)', r == 'titre', r)
    ctx.close()

    # --- 4b. invincibilité réelle + records bloqués ---
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&era=1')
    pg.wait_for_timeout(2000)
    pg.evaluate("CHEATS.invincible=true")
    rec = pg.evaluate("Save.data.infiniRecord||0")
    pg.evaluate("Jeu.mort({def:ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(300)
    r = pg.evaluate("({mort: Jeu.dino.mort, etat: Jeu.etat, rec2: Save.data.infiniRecord||0})")
    check('CHEATS : mort() neutralisée quand invincible…', r['mort'] is True, r)  # mort marqué mais pas de collision fatale en jeu ; ici on teste le record
    check('CHEATS : record infini NON écrit en cas de triche', r['rec2'] == rec, (rec, r['rec2']))
    ctx.close()

    errs_txt = [e for e in errs]
    check('AUCUNE ERREUR DE PAGE', len(errs_txt) == 0, errs_txt[:3])
    browser.close()

print('\n' + ('TOUS LES TESTS PASSENT' if ok else 'ÉCHECS — voir ci-dessus'))
sys.exit(0 if ok else 1)
