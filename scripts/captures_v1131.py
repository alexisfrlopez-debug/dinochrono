#!/usr/bin/env python3
"""DINOCHRONO v1.13.1 — captures pour la revue visuelle des deux correctifs.

1. PARADE → REJOUER en style RÉALISME et en DÉLIRE (le pire cas) : la partie
   qui suit la défaite doit garder les couleurs de l'époque — paire de
   captures (parade en cours / partie rejouée) pour comparaison visuelle.
2. Les gags interactifs RETOURNÉS dans le sens de leur déplacement :
   scarabée (Égypte), aigle (Rome), vache (Moyen Âge), pigeon arrivée ET
   départ (Ville) + ptérodactyle (référence déjà conforme) + aigle en 3D."""
import os
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
OUT = '/home/z/my-project/download/captures_v1131'
os.makedirs(OUT, exist_ok=True)


def lance(p):
    ctx = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                  '--autoplay-policy=no-user-gesture-required'])
    pg = ctx.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    return ctx, pg, errs


def sortie(ctx, nom, errs, extra=''):
    if errs:
        print(f'{nom} : ERREURS JS {errs[:2]}')
    print(f'{nom} : capture OK{extra}')
    ctx.close()


with sync_playwright() as p:

    # ---------- 1. parade de défaite → partie rejouée (couleurs intactes) ----
    for style, nom in ((2, 'style2'), (6, 'delire')):
        ctx, pg, errs = lance(p)
        pg.goto(f'{BASE}?bot=1&style={style}&etat=joue&infini=1')
        pg.wait_for_timeout(1500)
        pg.evaluate("Jeu.introT = 99")
        pg.wait_for_timeout(300)
        pg.evaluate("""Jeu.vusList[0] = ERAS[0].obstacles.slice(0, 5)
          .map((d) => ({ def: d, alt: null }))""")
        pg.evaluate("Jeu.mort({def: ERAS[0].obstacles[0]})")
        pg.wait_for_timeout(3400)                      # parade en plein défilé
        pg.screenshot(path=f'{OUT}/parade_{nom}_avant.png')
        pg.evaluate("Jeu.defaiteCine.fini = true")
        pg.wait_for_timeout(400)
        pg.evaluate("UI.espaceBas(); UI.espaceHaut()")  # rejouer
        pg.wait_for_function("Jeu.etat === 'intro'", timeout=5000)
        pg.evaluate("Jeu.introT = 99")
        pg.wait_for_timeout(900)
        pg.screenshot(path=f'{OUT}/rejoue_{nom}_apres.png')
        sortie(ctx, f'parade+rejoue {nom}', errs)

    # ---------- 2. les gags interactifs orientés (course infinie 2D) ----------
    GAGS_2D = [
        ('scarabee_egypte', 1, 2800),
        ('aigle_rome', 2, 3100),
        ('vache_moyenage', 3, 2700),
        ('pigeon_arrivee_ville', 7, 1700),
        ('pigeon_depart_ville', 7, 4400),
        ('ptero_prehistoire', 0, 2500),
    ]
    for nom, i, attente in GAGS_2D:
        ctx, pg, errs = lance(p)
        pg.goto(f'{BASE}?bot=1&etat=joue&infini=1&style=0')
        pg.wait_for_timeout(1400)
        pg.evaluate("Jeu.introT = 99")
        pg.wait_for_timeout(200)
        pg.evaluate(f"Jeu.dist = {i} * 2600 + 200")
        pg.wait_for_timeout(1300)                      # l'époque tournée est posée
        pg.evaluate("GAGS._plan.interact.dist = Jeu.dist + 5")
        pg.wait_for_timeout(attente)
        pg.screenshot(path=f'{OUT}/gag_{nom}.png')
        sortie(ctx, f'gag {nom}', errs)

    # ---------- 3. l'aigle de Rome en 3D (vue de dos, miroir conservé) --------
    ctx, pg, errs = lance(p)
    pg.goto(f'{BASE}?bot=1&etat=joue&infini=1&style=0&mode3d=1')
    pg.wait_for_timeout(1400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(200)
    pg.evaluate("Jeu.dist = 2 * 2600 + 200")
    pg.wait_for_timeout(1300)
    pg.evaluate("GAGS._plan.interact.dist = Jeu.dist + 5")
    pg.wait_for_timeout(3100)
    pg.screenshot(path=f'{OUT}/gag_aigle_rome_3d.png')
    sortie(ctx, 'gag aigle 3D', errs)

print('terminé.')
