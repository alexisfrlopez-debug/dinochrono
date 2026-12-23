#!/usr/bin/env python3
"""Sonde i18n v1.7 : charge le jeu en FR et EN, vérifie menus + données traduites."""
import sys
from playwright.sync_api import sync_playwright

URL_BASE = "file:///home/z/my-project/work/dinochrono/game/index.html"

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    errs = []

    resultats = {}
    for lang in ('fr', 'en'):
        page = ctx.new_page()
        page.on('pageerror', lambda e: errs.append(f'[{lang}] {e}'))
        page.goto(f"{URL_BASE}?lang={lang}&etat=menu")
        page.wait_for_timeout(1200)
        resultats[lang] = page.evaluate("""() => {
          const r = {};
          r.langue = I18N.langue;
          r.era0 = ERAS[0].nom; r.era0_obst0 = ERAS[0].obstacles[0].nom;
          r.era0_blague = ERAS[0].obstacles[0].blague;
          r.era9_nom = ERAS[9].nom;
          r.dino0 = DINO_SKINS[0].nom + ' / ' + DINO_SKINS[0].sous;
          r.diff = DIFFICULTES[0].nom;
          r.style3 = STYLES[3].nom;
          r.ach0 = ACH[0].nom;
          r.item_feu = ITEMS.feu.nom;
          r.fmt = U.fmt(1234567);
          r.fmt1 = U.fmt1(1.5);
          r.htmlLang = document.documentElement.lang;
          r.optLangue = Save.data.opts.langue;
          return r;
        }""")
        page.close()

    for k in ('fr', 'en'):
        print(k.upper(), '→', resultats[k])

    # vérifs automatiques
    ok = True
    def verif(cond, lib):
        global ok
        print(('OK ' if cond else 'ÉCHEC ') + lib)
        if not cond: ok = False

    verif(resultats['fr']['langue'] == 'fr' and resultats['en']['langue'] == 'en', 'langue appliquée')
    verif(resultats['fr']['era0'] == 'PRÉHISTOIRE' and resultats['en']['era0'] == 'PREHISTORY', 'nom époque 0 traduit')
    verif(resultats['en']['era0_obst0'] == 'Placid Cactus', 'obstacle traduit (nom)')
    verif('Cactus Placide' == resultats['fr']['era0_obst0'], 'obstacle FR intact')
    verif(resultats['en']['era9_nom'] == 'MAGIC KINGDOM', 'époque 9 traduite')
    verif('Classic T-Rex' in resultats['en']['dino0'], 'dino FR→EN')   # v1.13 : sous-titres d'espèce
    verif(resultats['en']['diff'] == 'STROLL', 'difficulté traduite')
    verif(resultats['en']['style3'] == 'PHOTOREALISM', 'style traduit')
    verif(resultats['en']['ach0'] == 'One small hop for a dino', 'succès traduit')
    verif(resultats['en']['item_feu'] == 'Pyro-Rex Breath', 'item traduit')
    verif(resultats['fr']['fmt'] == '1 234 567' and resultats['en']['fmt'] == '1,234,567', 'formats numériques')
    verif(resultats['en']['htmlLang'] == 'en', 'attribut html.lang')
    if errs:
        ok = False
        print('PAGEERRORS:', errs[:8])
    print('\n' + ('TEST I18N : PASS' if ok and not errs else 'TEST I18N : ÉCHEC'))
    browser.close()
    sys.exit(0 if ok and not errs else 1)
