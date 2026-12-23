#!/usr/bin/env python3
"""Test du saut variable : le temps d'appui sur ESPACE influence la hauteur.

Protocole : lance le tableau 3 (Rome), saute l'intro, puis :
- TAP    : appui ~40 ms  -> petit bond
- MOYEN  : appui ~150 ms -> saut intermédiaire
- LONG   : appui ~500 ms -> grand saut
Mesure la hauteur d'apex (gy - y min) en px et en unités de référence (px / s).
"""
import json
from playwright.sync_api import sync_playwright

URL = 'file:///home/z/my-project/work/dinochrono/game/index.html?era=2&etat=joue&dieu=1'
ok = True

def check(nom, cond, detail=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + nom + ((' — ' + str(detail)) if detail != '' else ''))
    if not cond:
        ok = False

def attendre_sol(pg, timeout=4.0):
    import time
    t0 = time.time()
    while time.time() - t0 < timeout:
        if pg.evaluate('Jeu.dino.auSol'):
            return True
        pg.wait_for_timeout(40)
    return False

def mesurer_saut(pg, duree_ms, fenetre_ms=1400):
    """Appui de duree_ms puis échantillonnage de dino.y pendant fenetre_ms."""
    pg.keyboard.down('Space')
    pg.wait_for_timeout(duree_ms)
    pg.keyboard.up('Space')
    gy = pg.evaluate('Jeu.gy')
    y_min = gy
    pas = 20
    for _ in range(fenetre_ms // pas):
        y = pg.evaluate('Jeu.dino.y')
        if y < y_min:
            y_min = y
        pg.wait_for_timeout(pas)
    return gy - y_min  # hauteur de saut en px

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL)
    pg.wait_for_timeout(900)
    # sauter l'intro (2,7 s) : un appui espace la zappe
    pg.keyboard.press('Space')
    pg.wait_for_timeout(400)
    st = pg.evaluate('Jeu.etat')
    check('état de jeu atteint', st == 'joue', st)
    # attendre que le dino soit bien au sol
    attendre_sol(pg)
    s = pg.evaluate('Jeu.s')

    h_tap = mesurer_saut(pg, 40)
    attendre_sol(pg)
    h_moyen = mesurer_saut(pg, 150)
    attendre_sol(pg)
    h_long = mesurer_saut(pg, 500)

    u_tap, u_moyen, u_long = h_tap / s, h_moyen / s, h_long / s
    print(f'TAP   40 ms : {h_tap:6.1f} px  = {u_tap:6.1f} unités')
    print(f'MOYEN 150 ms: {h_moyen:6.1f} px  = {u_moyen:6.1f} unités')
    print(f'LONG  500 ms: {h_long:6.1f} px  = {u_long:6.1f} unités')
    print(f'rapport LONG/TAP = {h_long / h_tap:.2f}')

    check('tap < moyen < long (progressivité)', h_tap < h_moyen < h_long)
    check('rapport long/tap >= 1.8', h_long / h_tap >= 1.8, round(h_long / h_tap, 2))
    check('tap assez haut pour obstacles (>= 150 unités, max obstacle = 100)', u_tap >= 150, round(u_tap, 1))
    check('aucune erreur JS', not errs, errs[:2] if errs else '')
    browser.close()

print('=== ', 'TOUS LES TESTS PASSENT' if ok else 'ÉCHECS DÉTECTÉS', ' ===')
