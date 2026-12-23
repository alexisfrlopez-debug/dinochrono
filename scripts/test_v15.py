#!/usr/bin/env python3
"""Tests v1.5 : mode 3D (10 époques + nuit), contrôles ←/→ + V, résolution,
entrée QUITTER, succès pilote_3d, régression 2D des 5 styles."""
import sys
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
ok = True

def check(nom, cond, detail=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + nom + ((' — ' + str(detail)) if detail != '' else ''))
    if not cond:
        ok = False

def marathon(browser, url, duree_ms, nom):
    """Charge une page, laisse tourner, renvoie (erreurs, sonde)."""
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(url)
    page.wait_for_timeout(duree_ms)
    sonde = page.evaluate("""() => ({
      etat: Jeu.etat, obst: Jeu.obstacles.length, dist: Math.round(Jeu.dist),
      alt: Math.round(Jeu.dino.alt), auSol: Jeu.dino.auSol, mode3d: Jeu.mode3d,
      vue: (typeof M3D !== 'undefined') ? M3D.vue : -1,
      dessinRate: Jeu._dessinRate || null,
    })""")
    page.close(); ctx.close()
    check(nom + ' — aucune erreur JS', not errs, '; '.join(errs[:3]))
    return sonde

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])

    # ---- 1. marathon mode 3D : les 10 époques, 12 s chacune (bot + dieu) ----
    noms = ['PRÉHISTOIRE', 'ÉGYPTE', 'ROME', 'MOYEN ÂGE', 'FAR WEST', 'USINES', 'NÉON', 'ÉPOQUE ACTUELLE', 'NÉO-CITY', 'MAGIQUE']
    for era in range(10):
        s = marathon(browser, f'{BASE}?era={era}&etat=joue&bot=1&dieu=1&mode3d=1&dist=300', 12000, f'3D {noms[era]}')
        if s:
            check(f'3D {noms[era]} — obstacles spawnés', s['obst'] > 0, s['obst'])
            check(f'3D {noms[era]} — altitude plausible (pas d\'envol)', 0 <= s['alt'] <= 360, f"alt={s['alt']}")

    # ---- 2. mode 3D de nuit (obstacles nocturnes) ----
    s = marathon(browser, f'{BASE}?era=2&etat=joue&bot=1&dieu=1&mode3d=1&dist=400&nuit=1', 9000, '3D ROME nuit')

    # ---- 3. contrôles clavier ←/→ + V (vue) + ESPACE (saut 3D) ----
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(f'{BASE}?era=0&etat=joue&dieu=1&mode3d=1&dist=300')   # sans bot : les flèches pilotent
    page.wait_for_timeout(4000)          # intro ~2,7 s
    page.keyboard.up('Space') if False else None
    # V : bascule de vue
    v0 = page.evaluate('M3D.vue')
    page.keyboard.press('KeyV'); page.wait_for_timeout(200)
    v1 = page.evaluate('M3D.vue')
    check('V bascule la caméra (0→1)', v0 == 0 and v1 == 1, f'{v0}→{v1}')
    # ← : déplacement latéral
    z0 = page.evaluate('Jeu.dino.zw')
    page.keyboard.down('ArrowLeft'); page.wait_for_timeout(500); page.keyboard.up('ArrowLeft')
    z1 = page.evaluate('Jeu.dino.zw')
    check('← déplace le dino à gauche', z1 < z0 - 50, f'{z0:.0f}→{z1:.0f}')
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(600); page.keyboard.up('ArrowRight')
    z2 = page.evaluate('Jeu.dino.zw')
    check('→ déplace le dino à droite', z2 > z1 + 50, f'{z1:.0f}→{z2:.0f}')
    check('dino borné à la piste', abs(z2) <= 240, f'zw={z2:.0f}')
    # ESPACE : saut en 3D (montée d'altitude)
    a0 = page.evaluate('Jeu.dino.alt')
    page.keyboard.down('Space'); page.wait_for_timeout(120); page.keyboard.up('Space')
    page.wait_for_timeout(180)
    a1 = page.evaluate('Jeu.dino.alt')
    check('ESPACE fait sauter en 3D', a1 > a0 + 10, f'alt {a0:.0f}→{a1:.0f}')
    # persistance de la vue dans la sauvegarde
    page.wait_for_timeout(400)
    vv = page.evaluate('Save.data.opts.vue3d')
    check('vue 3D persistée en sauvegarde', vv == 1, vv)
    check('contrôles 3D — aucune erreur JS', not errs, '; '.join(errs[:3]))
    page.close(); ctx.close()

    # ---- 4. succès pilote_3d (800 m en 3D) ----
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720})
    page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(f'{BASE}?era=0&etat=joue&bot=1&dieu=1&mode3d=1&dist=795')
    page.wait_for_timeout(6000)
    ach = page.evaluate("Save.data.succes.pilote_3d ? true : false")
    check('succès « Pilote du paradoxe » débloqué (800 m en 3D)', ach is True)
    page.close(); ctx.close()

    # ---- 5. résolution : ?res=2 (720p) plafonne la hauteur du canvas ----
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800})
    page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(f'{BASE}?res=2&etat=menu')
    page.wait_for_timeout(1500)
    h = page.evaluate('Jeu.canvas.height')
    check('res=720p : canvas plafonné à 720 de haut', h <= 722, f'h={h}')
    page.goto(f'{BASE}?res=0&etat=menu')
    page.wait_for_timeout(1200)
    h2 = page.evaluate('Jeu.canvas.height')
    check('res=AUTO : canvas suit la fenêtre (800)', h2 >= 798, f'h={h2}')
    # l'option est bien dans le menu OPTIONS (v1.15 : retour à 11 entrées,
    # VOIX DICTÉES retirées — recalage documenté TACHES-v1.15.0)
    st = page.evaluate("Jeu.etat = 'options'; UI.entrer('options'); UI.nbItems()")
    check('OPTIONS compte 11 entrées (v1.15 : VOIX DICTÉES retirées)', st == 11, st)
    r0 = page.evaluate('Save.data.opts.res')
    page.evaluate('UI.focus = 5; UI.valider()')  # v1.7 : RÉSOLUTION passe à l'index 5 (ACCÉLÉRATION en 1)
    page.wait_for_timeout(300)
    r1 = page.evaluate('Save.data.opts.res')
    check('valider RÉSOLUTION change la valeur (AUTO→1080p)', r0 == 0 and r1 == 1, f'{r0}→{r1}')
    page.close(); ctx.close()

    # ---- 6. menu : 8 entrées + QUITTER présent + quitterJeu définie ----
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720})
    page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(f'{BASE}?etat=menu')
    page.wait_for_timeout(1200)
    n = page.evaluate("Jeu.etat='menu'; UI.nbItems()")
    check('menu à 10 entrées (v1.10 : DÉLIRE GRAPHIQUE devient un style GRAPHISMES)', n == 10, n)
    q = page.evaluate("typeof quitterJeu === 'function'")
    check('fonction quitterJeu définie', q)
    # COURSE 3D depuis le menu : focus 1 + valider → partie en mode3d
    page.evaluate("UI.focus = 1; UI.valider()")
    page.wait_for_timeout(400)
    m = page.evaluate('Jeu.mode3d')
    st = page.evaluate('Jeu.etat')
    check('entrée COURSE 3D lance une partie 3D', m is True and st in ('intro', 'joue'), f'mode3d={m} etat={st}')
    check('menu/quitter — aucune erreur JS', not errs, '; '.join(errs[:3]))
    page.close(); ctx.close()

    # ---- 7. régression 2D : les 5 styles × 2 époques, 8 s ----
    for stl in range(5):
        s = marathon(browser, f'{BASE}?era=0&etat=joue&bot=1&dieu=1&style={stl}', 8000, f'2D style {stl}')
        s2 = marathon(browser, f'{BASE}?era=7&etat=joue&bot=1&dieu=1&style={stl}', 8000, f'2D style {stl} époque 8')

    browser.close()

print('=== ', 'TOUS LES TESTS PASSENT' if ok else 'ÉCHECS DÉTECTÉS', ' ===')
sys.exit(0 if ok else 1)
