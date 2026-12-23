#!/usr/bin/env python3
"""Captures v1.11 — les 5 nouvelles fonctionnalités, revue visuelle."""
import base64, os
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
OUT = '/tmp/cap111'
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files'])

    def page(params=''):
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        pg = ctx.new_page()
        pg.goto(BASE + ('?' + params if params else ''))
        pg.wait_for_timeout(2000)
        return ctx, pg

    def shot(pg, nom):
        pg.screenshot(path=f'{OUT}/{nom}.png')

    # 1. parade de défaite (le tueur + vus, bulles moqueuses)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&era=0')
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.vusList[0] = [{def: ERAS[0].obstacles[1], alt: null}, {def: ERAS[0].obstacles[2], alt: null}, {def: ERAS[0].obstacles[3], alt: null}]")
    pg.evaluate("Jeu.mort({def: ERAS[0].obstacles[0]})")
    pg.wait_for_timeout(3400)   # milieu de parade : bulles lisibles
    shot(pg, 'defaite-parade')
    ctx.close()

    # 2. parade de défaite en DÉLIRE GRAPHIQUE (styles mélangés par figurant)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&era=2&style=6')
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(2000)
    pg.evaluate("Jeu.mort({def: ERAS[2].obstacles[0]})")
    pg.wait_for_timeout(3600)
    shot(pg, 'defaite-parade-delire')
    ctx.close()

    # 3. gags nocturnes (préhistoire : raptors au coin du feu)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&era=0&nuit=1')
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(2500)
    shot(pg, 'nuit-prehistoire')
    ctx.close()

    # 3b. gags nocturnes (ville : opéra des chats) — dist forcée : l'infini part TOUJOURS de l'époque 0
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&nuit=1')
    pg.evaluate("Jeu.introT = 99; Jeu.dist = 8*2600 + 900")
    pg.wait_for_timeout(4000)
    shot(pg, 'nuit-ville')
    ctx.close()

    # 3c. gag nocturne partagé (moyen âge + livraison/convoi selon le rang)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&nuit=1')
    pg.evaluate("Jeu.introT = 99; Jeu.dist = 3*2600 + 900")
    pg.wait_for_timeout(4000)
    shot(pg, 'nuit-moyenage')
    ctx.close()

    # 4. menu CODES SECRETS : 7 codes + 6 codes déco vérouillés (cadenas)
    ctx, pg = page()
    pg.evaluate("Jeu.etat = 'cheats'")
    pg.wait_for_timeout(600)
    shot(pg, 'codes-secrets-deco')
    ctx.close()

    # 5. mot caché peint dans le décor (panneau « CHAT » du Far West)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1')
    pg.evaluate("Jeu.introT = 99; Jeu.dist = 4*2600 + 700")
    pg.wait_for_timeout(3600)
    pg.evaluate("Secrets.prochain = Jeu.dist + 5")
    pg.wait_for_timeout(1500)
    shot(pg, 'mot-cache-farwest')
    ctx.close()

    # 6. boss de fin d'époque (2D, couronne + parades personnalisées — ÉGYPTE)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1')
    pg.evaluate("Jeu.introT = 99; Jeu.dist = 2600 + 300")
    pg.evaluate("Jeu.prochObst = 0.01")
    pg.wait_for_timeout(2200)
    pg.evaluate("Jeu.dist = 2600 + 2400")
    pg.wait_for_timeout(2200)
    shot(pg, 'boss-egypte')
    ctx.close()

    # 6b. boss en course 3D (FAR WEST)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&mode3d=1')
    pg.evaluate("Jeu.introT = 99; Jeu.dist = 4*2600 + 300")
    pg.evaluate("Jeu.prochObst = 0.01")
    pg.wait_for_timeout(2200)
    pg.evaluate("Jeu.dist = 4*2600 + 2410")
    pg.wait_for_timeout(2000)
    shot(pg, 'boss-farwest-3d')
    ctx.close()

    # 7. codes déco actifs (grosse tête + lunettes + chapeau + géant, HUD propre)
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&era=0')
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate("Save.data.mots['GRRR']=true; Save.data.mots['SPHINX']=true; Save.data.mots['CHAT']=true; Save.data.mots['DRAGON']=true")
    pg.evaluate("CHEATS.tete = true; CHEATS.lunettes = true; CHEATS.chapeau = true; CHEATS.geant = true")
    pg.wait_for_timeout(1800)
    shot(pg, 'codes-deco-actifs')
    ctx.close()

    # 8. carte de partage (PNG exporté) + écran de mort avec consigne S
    ctx, pg = page('etat=joue&bot=1&dieu=1&infini=1&era=6')
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(600)
    pg.evaluate("Jeu.mort({def: ERAS[6].obstacles[0]})")
    pg.evaluate("Jeu.defaiteCine.fini = true; Jeu.mortT = 2")
    pg.wait_for_timeout(800)
    shot(pg, 'mort-conserve-partage')
    data = pg.evaluate("Partage.carteDataURL()")
    with open(f'{OUT}/carte-partage.png', 'wb') as f:
        f.write(base64.b64decode(data.split(',')[1]))
    ctx.close()

    b.close()
print('captures dans', OUT)
