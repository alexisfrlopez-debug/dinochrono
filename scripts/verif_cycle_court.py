#!/usr/bin/env python3
"""Vérification compacte du correctif jour/nuit v1.5.1 :
- course infinie 2D : cycle resserré (64 s) + départ proche crépuscule
- tableau normal : rythme d'origine (96 s) préservé"""
from playwright.sync_api import sync_playwright

BASE = "file:///home/z/my-project/work/dinochrono/game/index.html"

def sonde(page, lancer, duree, pas):
    page.goto(BASE + "?cycle=0&bot=1&dieu=1")
    page.wait_for_timeout(600)
    page.evaluate(lancer)
    page.wait_for_timeout(3200)   # fin intro
    lignes, t = [], 0.0
    while t < duree:
        s = page.evaluate("() => ({cycleT: Math.round(Jeu.cycleT*10)/10, nuit: Math.round(Jeu.nuit*100)/100, era: Jeu.eraIdx})")
        lignes.append((round(t, 1), s))
        page.wait_for_timeout(int(pas * 1000))
        t += pas
    return lignes

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))

    print("=== COURSE INFINIE 2D (cycle attendu : 64 s, nuit vers 15-25 s) ===")
    lignes = sonde(page, "Jeu.demarrer('infini')", 70, 5)
    for tt, s in lignes:
        print(f"  t+{tt:5.1f}s  cycleT={s['cycleT']:6.1f}  nuit={s['nuit']:.2f}  era={s['era']}")
    nuit_min = min(s['nuit'] for _, s in lignes)
    nuit_max = max(s['nuit'] for _, s in lignes)
    prem_nuit = next((tt for tt, s in lignes if s['nuit'] >= 0.5), None)
    # période observée : écart de cycleT entre deux passages de nuit=0...
    print(f"  → nuit max={nuit_max:.2f}, première nuit≥0,5 à t+{prem_nuit}s")
    ok1 = prem_nuit is not None and prem_nuit <= 30

    print("=== TABLEAU 1 NORMAL (rythme d'origine : nuit vers ~30 s) ===")
    lignes2 = sonde(page, "Jeu.demarrer(1)", 50, 5)
    for tt, s in lignes2:
        print(f"  t+{tt:5.1f}s  cycleT={s['cycleT']:6.1f}  nuit={s['nuit']:.2f}")
    prem_nuit2 = next((tt for tt, s in lignes2 if s['nuit'] >= 0.5), None)
    print(f"  → première nuit≥0,5 à t+{prem_nuit2}s (attendu ≈ 25-35 s)")
    ok2 = prem_nuit2 is not None and 20 <= prem_nuit2 <= 40

    if errs:
        print("PAGEERRORS:", errs[:10])
    browser.close()
    print(f"BILAN: infinie2D={'OK' if ok1 else 'KO'} tableau={'OK' if ok2 else 'KO'}")
