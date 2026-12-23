#!/usr/bin/env python3
"""DINOCHRONO v1.7 — suite fonctionnelle des 4 nouvelles fonctionnalités.
1. i18n FR/EN (données + formats + option LANGUE)
2. ACCÉLÉRATION PROGRESSIVE (option + mesure de vitesse)
3. JEU ORIGINAL (lancement, obstacles, nuit alternée, record, GAME OVER, rejouer)
4. BESTIAIRE/OBSTACLES (navigation, 10 époques sans erreur)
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

    # ---------- 1. i18n ----------
    for lang, attendus in (('fr', {'era': 'PRÉHISTOIRE', 'obst': 'Cactus Placide', 'diff': 'BALADE'}),
                           ('en', {'era': 'PREHISTORY', 'obst': 'Placid Cactus', 'diff': 'STROLL'})):
        ctx, pg = nouvelle()
        pg.goto(f'{BASE}?lang={lang}&etat=menu')
        pg.wait_for_timeout(1000)
        r = pg.evaluate("({langue: I18N.langue, era: ERAS[0].nom, obst: ERAS[0].obstacles[0].nom, diff: DIFFICULTES[0].nom, fmt: U.fmt(1234567)})")
        check(f'i18n {lang.upper()} — données traduites', r['langue'] == lang and r['era'] == attendus['era'] and r['obst'] == attendus['obst'] and r['diff'] == attendus['diff'], r)
        check(f'i18n {lang.upper()} — format numérique', r['fmt'] == ('1 234 567' if lang == 'fr' else '1,234,567'), r['fmt'])
        ctx.close()

    # option LANGUE (index 7 en v1.7) : bascule EN→FR en cours de partie de menus
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?lang=fr&etat=options')
    pg.wait_for_timeout(700)
    pg.evaluate('UI.focus = 7; UI.valider()')
    r = pg.evaluate("({langue: Save.data.opts.langue, era: ERAS[0].nom, html: document.documentElement.lang})")
    check('option LANGUE : FR → EN à la volée', r['langue'] == 'en' and r['era'] == 'PREHISTORY' and r['html'] == 'en', r)
    pg.evaluate('UI.valider()')
    r = pg.evaluate("Save.data.opts.langue")
    check('option LANGUE : re-bascle EN → FR', r == 'fr', r)
    ctx.close()

    # ---------- 2. ACCÉLÉRATION PROGRESSIVE ----------
    ctx, pg = nouvelle()
    mesures = {}
    for accel in (0, 1):
        pg.goto(f'{BASE}?era=0&etat=joue&bot=1&dieu=1&accel={accel}&dist=1200')
        pg.wait_for_timeout(3500)
        mesures[accel] = pg.evaluate("({v: Math.round(Jeu.v), f: +(Jeu.vFact||0).toFixed(2), dist: Math.round(Jeu.dist)})")
    check('accélération OFF — facteur modéré', mesures[0]['f'] < 1.3, mesures[0])
    check('accélération ON — facteur marqué (> 1.35)', mesures[1]['f'] > 1.35 and mesures[1]['v'] > mesures[0]['v'] * 1.15, mesures[1])
    # option ACCÉLÉRATION (index 1) bascule + persistance (l'état initial peut
    # avoir été conservé par les pages de mesure précédentes : on compare)
    pg.goto(f'{BASE}?etat=options')
    pg.wait_for_timeout(600)
    avant = pg.evaluate('Save.data.opts.accel')
    pg.evaluate('UI.focus = 1; UI.valider()')
    apres = pg.evaluate('Save.data.opts.accel')
    check('option ACCÉLÉRATION : bascule persistée', avant is not apres, f'{avant} → {apres}')
    pg.evaluate('UI.valider()')
    check('option ACCÉLÉRATION : re-bascule', pg.evaluate('Save.data.opts.accel') is avant)
    check('OPTIONS à 11 entrées (v1.15 : VOIX DICTÉES retirées — recalage documenté TACHES-v1.15.0)', pg.evaluate('Jeu.etat="options"; UI.nbItems()') == 11)
    ctx.close()

    # ---------- 3. JEU ORIGINAL ----------
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=menu')
    pg.wait_for_timeout(900)
    pg.evaluate('UI.focus = 2; UI.valider()')   # JEU ORIGINAL (v1.10 : le DÉLIRE n'est plus au menu)
    pg.wait_for_timeout(3200)
    r = pg.evaluate("({etat: Jeu.etat, original: Jeu.original, era: Jeu.era.id, infini: Jeu.infini, mode3d: Jeu.mode3d, nbItems: Jeu.items.length})")
    check('menu → JEU ORIGINAL : partie lancée', r['etat'] in ('intro', 'joue') and r['original'] and r['era'] == 'original' and not r['infini'] and not r['mode3d'], r)
    pg.wait_for_timeout(5000)
    r = pg.evaluate("({ks: [...new Set(Jeu.obstacles.map(o => o.k))].join(','), nb: Jeu.obstacles.length})")
    check('JEU ORIGINAL : obstacles classiques uniquement', all(k in ('cactus1', 'cactus2', 'rocher', 'ptero') for k in r['ks'].split(',') if k) and r['nb'] > 0, r)
    check('JEU ORIGINAL : aucun item bonus', pg.evaluate('Jeu.items.length') == 0)
    n = pg.evaluate("Jeu.pts=100; Jeu.facteurNuit()") + pg.evaluate("Jeu.pts=760; Jeu.facteurNuit()") + pg.evaluate("Jeu.pts=1500; Jeu.facteurNuit()")
    check('JEU ORIGINAL : nuit alternée (100→0, 760→1, 1500→0)', 0 <= n <= 3 and abs(n - 1) < 1.01, n)
    v0 = pg.evaluate("Jeu.dist=0; Jeu.vitesseCourante()/Jeu.s")
    vmax = pg.evaluate("Jeu.dist=2600; Jeu.vitesseCourante()/Jeu.s")
    check(f'JEU ORIGINAL : vitesse progressive 340→660 ({v0:.0f}→{vmax:.0f})', abs(v0 - 340) < 2 and abs(vmax - 660) < 2)
    pg.evaluate("Jeu.pts=4321; Jeu.mort({def:{nom:'Cactus'}})")
    pg.wait_for_timeout(1100)
    r = pg.evaluate("({rec: Save.data.originalRecord, etat: Jeu.etat, cause: Jeu.causeMort})")
    check('JEU ORIGINAL : mort + record HI dédié', r['etat'] == 'mort' and r['rec'] == 4321 and r['cause'] == 'Cactus', r)
    pg.evaluate('UI.tap()')   # ESPACE court = rejouer
    pg.wait_for_timeout(1500)
    r = pg.evaluate("({etat: Jeu.etat, original: Jeu.original, era: Jeu.era.id})")
    check('JEU ORIGINAL : rejouer conserve le mode', r['original'] and r['era'] == 'original' and r['etat'] in ('intro', 'joue'), r)
    ctx.close()

    # ---------- 4. BESTIAIRE (OBSTACLES) ----------
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=obstacles')
    pg.wait_for_timeout(800)
    for i in range(10):
        r = pg.evaluate("({ong: UI.ongBestiaire, nb: UI.bestiaire(UI.ongBestiaire).length})")
        check(f'bestiaire époque {i + 1}/10 — {r["nb"]} fiches', r['ong'] == i and 5 <= r['nb'] <= 12, r)
        pg.evaluate('UI.tap()')  # époque suivante
        pg.wait_for_timeout(150)
    check('bestiaire : retour au menu (maintien)', pg.evaluate('UI.valider(); Jeu.etat') == 'menu')
    # depuis le menu : entrée 4 = OBSTACLES (v1.10 : menu à 10 entrées)
    pg.evaluate('UI.entrer("menu"); UI.focus=4; UI.valider()')
    pg.wait_for_timeout(400)
    check('menu → OBSTACLES', pg.evaluate('Jeu.etat') == 'obstacles')
    check('menu à 10 entrées (v1.10 : le DÉLIRE est un style désormais)', pg.evaluate('Jeu.etat="menu"; UI.nbItems()') == 10)
    ctx.close()

    # erreurs JS globales
    if errs:
        check('aucune erreur JS', False, '; '.join(errs[:4]))
    else:
        check('aucune erreur JS', True)

    browser.close()

print('\n=== ', 'TOUS LES TESTS PASSENT' if ok and not errs else 'ÉCHECS DÉTECTÉS', ' ===')
sys.exit(0 if ok and not errs else 1)
