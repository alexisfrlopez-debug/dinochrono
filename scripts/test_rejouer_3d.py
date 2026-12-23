#!/usr/bin/env python3
"""v1.5.3 — vérifie que rejouer / recommencer / niveau suivant / victoire→infini
conservent le mode 3D (bug : après une défaite 3D, la partie repartait en 2D)."""
import json
from playwright.sync_api import sync_playwright

URL = "file:///home/z/my-project/work/dinochrono/game/index.html?era=0&etat=joue&mode3d=1&dist=300"

def presse_espace_court(page):
    page.evaluate("UI.espaceBas()")
    page.wait_for_timeout(120)   # < 0.42 s => tap court
    page.evaluate("UI.espaceHaut()")

resultats = {}

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL)

    # 1) départ : la partie doit être en 3D
    page.wait_for_function("Jeu.etat === 'intro'", timeout=5000)
    dep = page.evaluate("({etat: Jeu.etat, mode3d: Jeu.mode3d, niveau: Jeu.niveau})")
    resultats['depart'] = dep
    assert dep['mode3d'] is True, f"depart: la partie devrait etre en 3D: {dep}"

    # 2) attendre la mort (pas de bot, le dino se cogne tout seul)
    page.wait_for_function("Jeu.etat === 'mort'", timeout=120000)
    page.wait_for_function("Jeu.mortT >= 0.9", timeout=5000)

    # 3) ESPACE court sur l'écran de mort => rejouer() => doit rester en 3D
    #    v1.11 : le 1er tap court PASSE la mini-parade de défaite (skippable),
    #    le 2e tap relance la partie (comportement inchangé depuis).
    presse_espace_court(page)
    page.wait_for_timeout(300)
    presse_espace_court(page)
    page.wait_for_timeout(300)
    rej = page.evaluate("({etat: Jeu.etat, mode3d: Jeu.mode3d, camX: M3D.camX, infini: Jeu.infini, niveau: Jeu.niveau})")
    resultats['apres_mort_rejouer'] = rej
    assert rej['mode3d'] is True, f"BUG rejouer: la nouvelle partie devrait etre en 3D: {rej}"
    assert rej['etat'] == 'intro', f"etat inattendu apres rejouer: {rej}"
    assert rej['camX'] == 0, f"camX devrait etre reinitialisee: {rej}"

    # 4) pause -> RECOMMENCER doit rester en 3D
    page.evaluate("Jeu.etat = 'pause'; UI.focus = 1; UI.valider()")
    page.wait_for_timeout(200)
    pause = page.evaluate("({etat: Jeu.etat, mode3d: Jeu.mode3d})")
    resultats['apres_pause_recommencer'] = pause
    assert pause['mode3d'] is True, f"BUG pause/recommencer: devrait rester 3D: {pause}"
    assert pause['etat'] == 'intro', f"etat inattendu apres recommencer: {pause}"

    # 5) niveau suivant (finNiveau) doit rester en 3D
    page.evaluate("Jeu.demarrer(3, 0, true); UI.niveauSuivant()")
    page.wait_for_timeout(200)
    suivant = page.evaluate("({etat: Jeu.etat, mode3d: Jeu.mode3d, niveau: Jeu.niveau})")
    resultats['apres_niveau_suivant'] = suivant
    assert suivant['mode3d'] is True, f"BUG niveauSuivant: devrait rester 3D: {suivant}"
    assert suivant['niveau'] == 4, f"niveau attendu 4: {suivant}"

    # 6) victoire -> course infinie doit rester en 3D
    page.evaluate("Jeu.etat = 'victoire'; UI.tap()")
    page.wait_for_timeout(200)
    vict = page.evaluate("({etat: Jeu.etat, mode3d: Jeu.mode3d, infini: Jeu.infini})")
    resultats['apres_victoire_infini'] = vict
    assert vict['mode3d'] is True, f"BUG victoire->infini: devrait rester 3D: {vict}"
    assert vict['infini'] is True, f"devrait etre en course infinie: {vict}"

    # contre-épreuve : depuis le MENU, l'entrée AVENTURE (focus 0) lance bien en 2D
    page.evaluate("Jeu.etat = 'menu'; UI.focus = 0; UI.valider()")
    page.wait_for_timeout(200)
    menu = page.evaluate("({etat: Jeu.etat, mode3d: Jeu.mode3d})")
    resultats['menu_aventure_2d'] = menu
    assert menu['mode3d'] is False, f"le menu AVENTURE doit lancer en 2D: {menu}"

    if errs:
        resultats['PAGEERRORS'] = errs[:10]

    browser.close()

print(json.dumps(resultats, indent=1, ensure_ascii=False))
print("OK — le mode 3D est conservé après une défaite (rejouer), une pause (recommencer), un niveau suivant et une victoire (infini).")
