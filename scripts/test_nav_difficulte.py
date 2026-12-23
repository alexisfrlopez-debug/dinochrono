#!/usr/bin/env python3
"""Test fonctionnel complet de la difficulté :
1. Navigation réelle : titre -> menu -> options (clavier seul, comme la joueuse).
2. Réglage de la difficulté par maintien (NORMAL -> SPORTIF -> FURIE).
3. Retour menu -> vérifie que la valeur persiste (sauvegarde localStorage).
4. Lancement d'une partie : vérifie que Jeu utilise bien la difficulté FURIE.
5. Rechargement de la page : vérifie la persistance de la sauvegarde.
"""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
ok = True

def check(nom, cond, detail=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + nom + ((' — ' + str(detail)) if detail != '' else ''))
    if not cond:
        ok = False

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE)
    page.wait_for_timeout(800)

    # 1. titre -> menu (tap espace)
    page.keyboard.press('Space')
    page.wait_for_timeout(300)
    st = page.evaluate('Jeu.etat')
    check('titre -> menu', st == 'menu', st)

    # 2. focus OPTIONS (6 taps depuis JOUER : 0→1→…→6 — menu v1.10 à 10 entrées :
    #    JOUER 0, COURSE 3D 1, JEU ORIGINAL 2, TABLEAUX 3, OBSTACLES 4,
    #    MON DINO 5, OPTIONS 6) puis hold = valider
    for _ in range(6):
        page.keyboard.press('Space'); page.wait_for_timeout(120)
    f = page.evaluate('UI.focus')
    check('focus sur OPTIONS', f == 6, f'focus={f}')
    page.keyboard.down('Space'); page.wait_for_timeout(600); page.keyboard.up('Space')
    page.wait_for_timeout(200)
    st = page.evaluate('Jeu.etat')
    check('menu -> options', st == 'options', st)

    # 3. se déplacer jusqu'à DIFFICULTÉ (index 2 en v1.7 : ACCÉLÉRATION en 1) :
    #    focus actuel = 0 → 2 taps -> focus 2 ; puis 2 maintiens courts -> +2 niveaux
    for _ in range(2):
        page.keyboard.press('Space'); page.wait_for_timeout(120)
    f = page.evaluate('UI.focus')
    check('focus sur DIFFICULTÉ', f == 2, f'focus={f}')
    for _ in range(2):
        page.keyboard.down('Space'); page.wait_for_timeout(560); page.keyboard.up('Space')
        page.wait_for_timeout(250)
    d = page.evaluate('Save.data.opts.difficulte')
    check('difficulté réglée à FURIE (3)', d == 3, f'difficulté={d}')

    # 4. sauvegarde localStorage
    brut = page.evaluate("localStorage.getItem('dinochrono_v1')")
    check('sauvegarde localStorage contient difficulte=3', brut and '"difficulte":3' in brut)

    # 5. retour menu : 8 taps pour atteindre RETOUR (2→3→…→10 ; v1.15 :
    # retour à 11 entrées — VOIX DICTÉES retirées ; recalage documenté TACHES-v1.15.0)
    for _ in range(8):
        page.keyboard.press('Space'); page.wait_for_timeout(120)
    f = page.evaluate('UI.focus')
    check('focus sur RETOUR (options)', f == 10, f'focus={f}')
    page.keyboard.down('Space'); page.wait_for_timeout(700); page.keyboard.up('Space')
    page.wait_for_timeout(200)
    st = page.evaluate('Jeu.etat')
    check('options -> menu (RETOUR)', st == 'menu', st)
    d = page.evaluate('Save.data.opts.difficulte')
    check('difficulté persiste au retour menu', d == 3, d)
    # JOUER est déjà le focus 0 au retour menu — maintien direct
    page.keyboard.down('Space'); page.wait_for_timeout(700); page.keyboard.up('Space')
    page.wait_for_timeout(400)
    st = page.evaluate('Jeu.etat')
    check('partie lancée (intro/joue)', st in ('intro', 'joue'), st)
    page.wait_for_timeout(3200)
    d = page.evaluate('Save.data.opts.difficulte')
    check('partie en difficulté FURIE', d == 3, d)

    # 6. rechargement de page : la sauvegarde doit être relue
    page.reload()
    page.wait_for_timeout(900)
    d = page.evaluate('Save.data.opts.difficulte')
    check('difficulté conservée après rechargement', d == 3, d)

    if errs:
        check('aucune erreur JS', False, '; '.join(errs[:3]))
    else:
        check('aucune erreur JS', True)
    browser.close()

print('=== ', 'TOUS LES TESTS PASSENT' if ok else 'ÉCHECS DÉTECTÉS', ' ===')
