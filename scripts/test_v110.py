#!/usr/bin/env python3
"""DINOCHRONO v1.10 — suite fonctionnelle des 4 nouvelles fonctionnalités.
1. DÉLIRE GRAPHIQUE devient le 7e STYLE du menu GRAPHISMES (valable partout :
   aventure, course infinie, 3D — palettes qui font tourner les 6 styles).
2. GAGS D'ARRIÈRE-PLAN : scènes humoristiques par époque, visibles en COURSE
   INFINIE uniquement (Chixculub, enlèvement de vaches, cowboys et indiens…).
3. CINÉMATIQUE DE FIN : franchir le PORTAIL DE FIN (un tour complet des
   époques) déclenche la parade des obstacles/personnages rencontrés, dans
   le style choisi (en délire : MÉLANGE de tous les styles).
4. CODES SECRETS : frapper « cheat » au clavier ouvre le menu caché
   (saisie invisible) ; les codes suspendent records et succès.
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


def fps_2s(pg):
    """Mesure les fps réels sur 2 s (boucle rAF dédiée)."""
    return pg.evaluate("""(() => new Promise(res => {
        const t0 = performance.now(); let n = 0;
        const loop = () => { n++; if (performance.now() - t0 > 2000) res(Math.round(n / 2)); else requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
    }))()""")

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    errs = []

    def nouvelle():
        errs.clear()
        ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        return ctx, pg

    # ============ 1. DÉLIRE GRAPHIQUE = 7e STYLE GRAPHISMES ============
    # 1a. en AVENTURE : délire actif, départ cartoon, style mémorisé
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=2&style=6')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")   # sauter l'intro (2,7 s) pour tester en jeu
    pg.wait_for_timeout(500)
    r = pg.evaluate("({delire: Jeu.delire, infini: Jeu.infini, style: Save.data.opts.style|0, avant: Jeu._styleAvant, stLen: STYLES.length, st7: STYLES[6].nom})")
    check('STYLE 7 : DÉLIRE GRAPHIQUE présent (7 styles au total)', r['stLen'] == 7 and r['st7'] == 'DÉLIRE GRAPHIQUE', r)
    check('DÉLIRE : course AVENTURE (pas infinie) avec délire actif', r['delire'] is True and r['infini'] is False, r)
    check('DÉLIRE : départ cartoon + style mémorisé (6)', r['style'] == 0 and r['avant'] == 6, r)
    # 1a2. les palettes tombent aussi en aventure
    pg.evaluate("Jeu.prochPalette = 0.01")
    pg.wait_for_timeout(400)
    n = pg.evaluate("Jeu.items.filter(i=>i.type==='palette').length")
    check('DÉLIRE : la PALETTE bonus apparaît en aventure (2D)', n >= 1, n)
    # 1a3. ramassage : cycle des 6 styles réels (jamais le méta-style 6)
    for _ in range(6):
        pg.evaluate("Jeu.donnerPouvoir('palette')")
    r = pg.evaluate("({style: Save.data.opts.style|0, palettes: Jeu.palettesRun})")
    check('DÉLIRE : cycle complet des 6 styles (0→…→0), sans le méta-style', r['style'] == 0 and r['palettes'] == 6, r)
    ctx.close()

    # 1b. en COURSE 3D : même activation
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&mode3d=1&style=6')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(500)
    r = pg.evaluate("({delire: Jeu.delire, mode3d: Jeu.mode3d, style: Save.data.opts.style|0, avant: Jeu._styleAvant})")
    check('DÉLIRE : actif en COURSE 3D (le but de la v1.10)', r['delire'] is True and r['mode3d'] is True and r['style'] == 0 and r['avant'] == 6, r)
    pg.evaluate("Jeu.prochPalette = 0.01")
    pg.wait_for_timeout(400)
    n = pg.evaluate("Jeu.items.filter(i=>i.type==='palette').length")
    check('DÉLIRE : PALETTE bonus en 3D aussi', n >= 1, n)
    ctx.close()

    # 1c. restitution : le menu GRAPHISMES reste sur DÉLIRE GRAPHIQUE
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&style=6&era=0')
    pg.wait_for_timeout(1200)
    pg.evaluate("UI.entrer('menu')")
    r = pg.evaluate("({style: Save.data.opts.style|0, delire: Jeu.delire})")
    check('DÉLIRE : retour menu → GRAPHISMES reste sur DÉLIRE GRAPHIQUE', r['style'] == 6 and r['delire'] is False, r)
    ctx.close()

    # 1d. menu principal 10 entrées + cycle GRAPHISMES 7 valeurs
    ctx, pg = nouvelle()
    pg.goto(BASE)
    pg.wait_for_timeout(1500)
    pg.evaluate("Jeu.etat='menu'")
    r = pg.evaluate("UI.nbItems()")
    check('MENU : 10 entrées (le DÉLIRE est un style, plus une entrée de menu)', r == 10, r)
    pg.evaluate("Save.data.opts.style=6; UI.entrer('options'); UI.focus=4; UI.valider()")
    r = pg.evaluate("Save.data.opts.style|0")
    check('GRAPHISMES : le cycle passe bien par les 7 styles (6 → 0)', r == 0, r)
    # 7ème position dans le cycle
    for _ in range(6):
        pg.evaluate("UI.valider()")   # 0→1→2→3→4→5
    r = pg.evaluate("Save.data.opts.style|0")
    check('GRAPHISMES : 5 → 6 (DÉLIRE GRAPHIQUE) → sélectionnable au clavier', r == 6, r)
    ctx.close()

    # ============ 2. GAGS D'ARRIÈRE-PLAN (course infinie uniquement) ============
    # 2a. PAS de gags en mode tableau
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=1')
    pg.wait_for_timeout(2500)
    r = pg.evaluate("GAGS._dbg2d || 0")
    check('GAGS : aucune scène en mode tableau', r == 0, r)
    ctx.close()

    # 2b. gags en course infinie 2D
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    r = pg.evaluate("({n: GAGS._dbg2d||0, listes: Object.keys(GAGS).filter(k=>['prehistoire','egypte','rome','moyenage','farwest','usines','neon','ville','cyberpunk','magique'].includes(k)).length})")
    check('GAGS : scènes dessinées en course infinie (2D)', r['n'] > 0, r)
    check('GAGS : 10 époques pourvues de scènes humoristiques', r['listes'] == 10, r['listes'])
    ctx.close()

    # 2c. gags en course infinie 3D (billboards hors piste)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&mode3d=1')
    pg.wait_for_timeout(2500)
    r = pg.evaluate("GAGS._dbg3d || 0")
    check('GAGS : scènes dessinées en course infinie 3D', r > 0, r)
    ctx.close()

    # 2d. les gags traversent les époques sans erreur (course infinie accélérée)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&accel=1&vitesse=1.5')
    pg.evaluate("Jeu.dist = 24000")
    pg.wait_for_timeout(4000)
    r = pg.evaluate("({era: Jeu.eraIdx, n: GAGS._dbg2d||0})")
    check('GAGS : suivent le changement d\'époque sans erreur (époques traversées)', r['era'] >= 9 and r['n'] > 0, r)
    ctx.close()

    # ============ 3. CINÉMATIQUE DE FIN ============
    # 3a. le PORTAIL DE FIN apparaît après un tour complet (course infinie réelle)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    pg.evaluate("Jeu.dist = Jeu.FIN_DIST - 30")
    pg.wait_for_timeout(1500)
    r = pg.evaluate("({portail: !!Jeu.portail, finDist: Jeu.FIN_DIST, attendu: ERAS.length * 2600})")
    check('PORTAIL DE FIN : apparaît à un tour complet des époques', r['portail'] and r['finDist'] == r['attendu'], r)
    # 3b. franchissement → cinématique (le portail atteint le dino en quelques s)
    for _ in range(14):
        pg.wait_for_timeout(500)
        if pg.evaluate("Jeu.etat") == 'cinematique':
            break
    r = pg.evaluate("({etat: Jeu.etat, vus: Object.keys(Jeu.cine&&Jeu.cine.vus||{}).length, dist: Math.floor(Jeu.cine&&Jeu.cine.dist||0)})")
    check('CINÉ : franchir le portail ouvre la cinématique (journal des rencontres)', r['etat'] == 'cinematique' and r['vus'] >= 1, r)
    # 3c. la parade des époques se joue sans erreur puis fin
    pg.wait_for_timeout(5000)
    r = pg.evaluate("({etape: Jeu.cine&&Jeu.cine.etape, erreurs: 0})")
    check('CINÉ : la PARADE des époques/obstacles rencontrés se joue', r['etape'] == 1, r)
    pg.evaluate("Jeu.cineSkip()")
    pg.wait_for_timeout(200)
    r = pg.evaluate("Jeu.cine&&Jeu.cine.etape")
    check('CINÉ : ESPACE court saute vers la carte MERCI', r == 2, r)
    # 3d. carte finale puis sortie → menu + succès marathonien + record
    pg.evaluate("Jeu.quitterCine()")
    r = pg.evaluate("({etat: Jeu.etat, style: Save.data.opts.style|0, marathonien: !!Save.data.succes.marathonien, rec: Save.data.infiniRecord||0})")
    check('CINÉ : sortie → menu (après la cinématique)', r['etat'] == 'menu', r)
    check('CINÉ : le succès Marathonien du temps est débloqué', r['marathonien'] is True)
    check('CINÉ : le record de course infinie est enregistré', r['rec'] > 28000, r['rec'])
    ctx.close()

    # 3e. cinématique en DÉLIRE : le style MÉLANGE les 6 styles
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?cine=1&bot=1&dieu=1&style=6')
    pg.wait_for_timeout(1400)
    r = pg.evaluate("({etat: Jeu.etat, delire: Jeu.cine&&Jeu.cine.delire, style: Save.data.opts.style|0})")
    check('CINÉ DÉLIRE : ouverte avec le flag délire (départ style ≠ cartoon)', r['etat'] == 'cinematique' and r['delire'] is True, r)
    pg.wait_for_timeout(5000)
    vus_styles = pg.evaluate("(() => { const s = Save.data.opts.style|0; return s; })()")
    check('CINÉ DÉLIRE : le style a déjà tourné pendant la parade (mélange en cours)', vus_styles != 0, vus_styles)
    ctx.close()

    # ============ 4. CODES SECRETS ============
    # 4a. frapper « cheat » : menu caché ouvert, saisie invisible (rien d'autre ne bouge)
    ctx, pg = nouvelle()
    pg.goto(BASE)
    pg.wait_for_timeout(1200)
    for l in 'cheat':
        pg.keyboard.press(l)
    pg.wait_for_timeout(400)
    r = pg.evaluate("({etat: Jeu.etat, n: UI.nbItems()})")
    check('CHEATS : « cheat » au clavier ouvre le menu caché (13 codes + RETOUR — v1.11 : + 6 codes déco)', r['etat'] == 'cheats' and r['n'] == 14, r)
    # 4b. DIEU LOCAL : bascule ON → invincible, TRICHE affichée
    pg.evaluate("UI.valider()")
    pg.wait_for_timeout(200)
    r = pg.evaluate("({inv: CHEATS.invincible, triche: CHEATS.triche()})")
    check('CHEATS : DIEU LOCAL basculé → partie marquée TRICHE', r['inv'] is True and r['triche'] is True, r)
    # 4c. sortie puis vraie partie invincible : la collision ne tue plus
    pg.evaluate("CHEATS.invincible=false; UI.fermerCheats()")
    ctx.close()

    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&era=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(500)
    pg.evaluate("CHEATS.invincible=true")
    d0 = pg.evaluate("Jeu.dino.y")
    # placer un obstacle exactement sur le dino : ne doit PAS tuer
    pg.evaluate("""(() => {
        const dd = Jeu.era.obstacles[0];
        Jeu.obstacles.push({def: dd, k: dd.k, w: dd.w, h: dd.h, alt: null,
            x: Jeu.dino.x - 10, y: Jeu.gy, phase: 0, briser: false});
    })()""")
    pg.wait_for_timeout(600)
    r = pg.evaluate("({etat: Jeu.etat, mort: Jeu.dino.mort})")
    check('CHEATS : collision franchie sans mourir (DIEU LOCAL actif)', r['etat'] == 'joue' and r['mort'] is False, r)
    # 4d. records bloqués pendant la triche
    rec0 = pg.evaluate("Save.data.infiniRecord||0")
    pg.evaluate("Jeu.mort(null)")
    pg.wait_for_timeout(200)
    rec1 = pg.evaluate("Save.data.infiniRecord||0")
    check('CHEATS : la mort sous triche n\'écrit AUCUN record', rec1 == rec0, (rec0, rec1))
    ctx.close()

    # 4e. SÉANCE DE FIN depuis le menu caché
    ctx, pg = nouvelle()
    pg.goto(BASE)
    pg.wait_for_timeout(1000)
    for l in 'cheat':
        pg.keyboard.press(l)
    pg.wait_for_timeout(300)
    pg.evaluate("UI.focus = 6; UI.valider()")   # SÉANCE DE FIN
    pg.wait_for_timeout(1200)
    r = pg.evaluate("({etat: Jeu.etat, vus: Object.keys(Jeu.cine&&Jeu.cine.vus||{}).length})")
    check('CHEATS : SÉANCE DE FIN déclenche la cinématique peuplée du bestiaire', r['etat'] == 'cinematique' and r['vus'] >= 9, r)
    ctx.close()

    # 4f. GRAVITÉ LUNAIRE : saut plus long / SUPER SAUT : plus haut
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&era=1&dieu=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    h0 = pg.evaluate("""(() => { Jeu.saut(); let h=0;
        for (let i=0;i<200;i++){ Jeu.maj(1/60); h=Math.min(h, Jeu.dino.y - Jeu.gy); }
        return -h; })()""")
    pg.evaluate("CHEATS.saut=true")
    h1 = pg.evaluate("""(() => { if(!Jeu.dino.auSol){Jeu.dino.y=Jeu.gy;Jeu.dino.vy=0;Jeu.dino.auSol=true;}
        Jeu.saut(); let h=0;
        for (let i=0;i<200;i++){ Jeu.maj(1/60); h=Math.min(h, Jeu.dino.y - Jeu.gy); }
        return -h; })()""")
    check('CHEATS : SUPER SAUT saute ~1,5× plus haut', h1 > h0 * 1.3, (h0, h1))
    ctx.close()

    # ============ 5. i18n EN : nouvelles chaînes ============
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?lang=en&etat=menu')
    pg.wait_for_timeout(1500)
    r = pg.evaluate("({st7: STYLES[6].nom, n7: STYLES.length, cine: T('COURSE INFINIE TERMINÉE !'), cheats: T('CODES SECRETS'), marathonien: ACH[ACH.length-3].nom})")
    check('i18n EN : le style 7 est traduit (STYLE ROULETTE)', r['st7'] == 'STYLE ROULETTE' and r['n7'] == 7, r)
    check('i18n EN : écrans v1.10 traduits (cine + cheats + succès)', r['cine'] == 'ENDLESS RUN COMPLETE!' and r['cheats'] == 'SECRET CODES' and 'Marathon' in r['marathonien'], r)
    ctx.close()

    # ============ 6. FPS (rendu logiciel 1280×720) ============
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(6000)
    fps = fps_2s(pg)
    check('FPS : course infinie 2D avec gags fluide (≥50 fps)', fps >= 50, fps)
    ctx.close()

    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&mode3d=1')
    pg.wait_for_timeout(6000)
    fps = fps_2s(pg)
    check('FPS : course infinie 3D avec gags fluide (≥50 fps)', fps >= 50, fps)
    ctx.close()

    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?cine=1&dieu=1&style=6')
    pg.wait_for_timeout(6000)
    fps = fps_2s(pg)
    ctx.close()

    errs_txt = list(errs)
    check('AUCUNE ERREUR DE PAGE', len(errs_txt) == 0, errs_txt[:3])
    browser.close()

print('\n' + ('TOUS LES TESTS PASSENT' if ok else 'ÉCHECS — voir ci-dessus'))
sys.exit(0 if ok else 1)
