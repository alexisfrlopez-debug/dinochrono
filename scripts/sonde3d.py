#!/usr/bin/env python3
"""Sonde l'état interne du jeu (mode 3D) : positions dino/caméra/obstacles."""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "file:///home/z/my-project/work/dinochrono/game/index.html?era=0&etat=joue&bot=1&dieu=1&mode3d=1&dist=500"
DUREE = float(sys.argv[2]) if len(sys.argv) > 2 else 3.5

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_timeout(int(DUREE * 1000))
    etat = page.evaluate("""() => {
      const J = Jeu;
      const obst = J.obstacles.slice(0, 6).map(o => ({k: o.k, d: Math.round(o.d), zw: Math.round(o.zw), altW: o.altW || 0, w: o.w, h: o.h}));
      const p3 = (typeof M3D !== 'undefined') ? M3D.proj(J.dino.zw, J.dino.alt, 0) : null;
      return {
        etat: J.etat, mode3d: J.mode3d, vue: (typeof M3D !== 'undefined') ? M3D.vue : -1,
        camX: Math.round(M3D.camX), u: Math.round(M3D.u),
        dinoZw: Math.round(J.dino.zw), dinoAlt: Math.round(J.dino.alt), auSol: J.dino.auSol,
        dinoEcran: p3 ? {x: Math.round(p3.x), y: Math.round(p3.y)} : null,
        horizon: Math.round(M3D.horizon()), camD: M3D.camD(), camH: Math.round(M3D.camH()),
        W: J.W, H: J.H, s: J.s.toFixed(3),
        nbObst: J.obstacles.length, obst,
        nbItems: J.items.length,
        dist: Math.round(J.dist), pts: J.pts,
        dessinRate: J._dessinRate || null,
      };
    }""")
    import json
    print(json.dumps(etat, indent=1, ensure_ascii=False))
    if errs:
        print("PAGEERRORS:", errs[:10])
    browser.close()
