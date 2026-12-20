#!/usr/bin/env python3
"""Test v1.6 — style PHOTO ANIMÉ (5) : 2D, 3D, nuit, sélection menu OPTIONS,
sprites photo réellement blittés, zéro erreur de page."""
import sys
from playwright.sync_api import sync_playwright

JEU = 'file:///home/z/my-project/dinochrono/game/index.html'
echecs = 0

with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                '--autoplay-policy=no-user-gesture-required',
                                '--allow-file-access-from-files'])
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()

    def charger(params, ms=4200):
        errs = []
        h = lambda e: errs.append(str(e)); pg.on('pageerror', h)
        pg.goto(JEU + '?' + params)
        pg.wait_for_timeout(ms)
        pg.remove_listener('pageerror', h)
        return errs

    # ---------- 1. jeu 2D, style 5, préhistoire (cactus + rochers visibles)
    errs = charger('era=0&etat=joue&bot=1&dieu=1&style=5', 4500)
    ok_etat = pg.evaluate("() => Jeu.etat === 'joue'")
    photos_ok = pg.evaluate("() => typeof Photos !== 'undefined' && Photos.ok")
    dino_img = pg.evaluate("() => !!(Photos.img && Photos.img.dino && Photos.img.dino.complete && Photos.img.dino.naturalWidth > 0)")
    cactus_img = pg.evaluate("() => !!(Photos.img && Photos.img.cactus && Photos.img.cactus.complete)")
    obstacles = pg.evaluate("() => Jeu.obstacles.map(o => o.k).join(',')")
    fps = pg.evaluate("""() => { let n=0; const t0=performance.now();
        return new Promise(res=>{const cnt=()=>{n++; if(performance.now()-t0<1000) requestAnimationFrame(cnt); else res(n);}; requestAnimationFrame(cnt);}); }""")
    pg.screenshot(path='/tmp/v16-style5-2d-prehistoire.png')
    print(f"1. 2D préhistoire style 5 : errs={errs} état_joue={ok_etat} Photos.ok={photos_ok} "
          f"dino_img={dino_img} cactus_img={cactus_img} obstacles=[{obstacles}] ~{fps} FPS")
    if errs or not ok_etat or not photos_ok or not dino_img:
        echecs += 1; print('   *** ÉCHEC')

    # ---------- 2. nuit + époque 3 (Moyen Âge) — textures photo sur obstacles
    errs = charger('era=3&etat=joue&bot=1&dieu=1&style=5&nuit=0.85', 4200)
    pg.screenshot(path='/tmp/v16-style5-nuit.png')
    nuit_v = pg.evaluate("() => Jeu.nuit")
    print(f"2. nuit Moyen Âge style 5 : errs={errs} nuit={round(nuit_v, 2)}")
    if errs: echecs += 1; print('   *** ÉCHEC')

    # ---------- 3. mode 3D + style 5
    errs = charger('era=0&etat=joue&bot=1&dieu=1&style=5&mode3d=1', 4200)
    m3d = pg.evaluate("() => Jeu.mode3d === true")
    pg.screenshot(path='/tmp/v16-style5-3d.png')
    print(f"3. course 3D style 5 : errs={errs} mode3d={m3d}")
    if errs or not m3d: echecs += 1; print('   *** ÉCHEC')

    # ---------- 4. époque 8 (Néo-City / moderne) — MAT photo-textures denses
    errs = charger('era=7&etat=joue&bot=1&dieu=1&style=5', 4200)
    pg.screenshot(path='/tmp/v16-style5-neocity.png')
    print(f"4. Néo-City style 5 : errs={errs}")
    if errs: echecs += 1; print('   *** ÉCHEC')

    # ---------- 5. sélection du style depuis le menu OPTIONS (parcours réel)
    errs = charger('style=0', 1200)
    pg.keyboard.press('Space')          # titre -> menu
    pg.wait_for_timeout(400)
    for _ in range(4):                  # focus -> OPTIONS (5e entrée)
        pg.keyboard.press('ArrowDown')
        pg.wait_for_timeout(150)
    pg.keyboard.press('Enter')          # valider -> écran options
    pg.wait_for_timeout(600)
    for _ in range(3):                  # focus -> GRAPHISMES (4e option)
        pg.keyboard.press('ArrowDown')
        pg.wait_for_timeout(150)
    for _ in range(5):                  # 5 validations : cartoon -> ... -> PHOTO ANIMÉ
        pg.keyboard.press('Enter')
        pg.wait_for_timeout(350)
    st_final = pg.evaluate("() => Save.data.opts.style")
    nom_style = pg.evaluate("() => STYLES[Save.data.opts.style].nom")
    pg.screenshot(path='/tmp/v16-options-style5.png')
    print(f"5. sélection OPTIONS -> GRAPHISMES x5 : style={st_final} ({nom_style})")
    if st_final != 5: echecs += 1; print('   *** ÉCHEC (le style 5 doit être sélectionnable)')

    # ---------- 6. compteur de blits photo pendant le JEU (style 5 actif)
    errs = charger('era=0&etat=joue&bot=1&dieu=1&style=5', 4500)
    blits = pg.evaluate("""() => {
        const cv = document.getElementById('ecran');
        const c = cv.getContext('2d');
        const orig = c.drawImage.bind(c); let n = 0;
        c.drawImage = function (im, ...a) {
          if (im instanceof HTMLImageElement && Photos.img
              && (im === Photos.img.dino || im === Photos.img.cactus || im === Photos.img.rocher
              || im === Photos.img.pierre || im === Photos.img.sable || im === Photos.img.ciel
              || im === Photos.img.nuage0 || im === Photos.img.nuage1 || im === Photos.img.nuage2)) n++;
          return orig(im, ...a);
        };
        return new Promise(res => { const t0 = performance.now();
          const boucle = () => { if (performance.now() - t0 > 800) res(n); else requestAnimationFrame(boucle); };
          requestAnimationFrame(boucle); });
      }""")
    print(f"6. blits photo en 0,8 s de jeu : {blits}")
    if not blits: echecs += 1; print('   *** ÉCHEC (aucun sprite photo dessiné)')

    # ---------- 7. repli propre : assets renommés -> style 5 doit rester jouable
    pg.evaluate("() => { Photos.ok = false; }")   # simulation de fichiers absents
    errs = []
    h = lambda e: errs.append(str(e)); pg.on('pageerror', h)
    pg.evaluate("() => { Jeu.etat='pause'; Jeu.etat='options'; }")
    pg.goto(JEU + '?era=0&etat=joue&bot=1&dieu=1&style=5')
    pg.evaluate("() => { Photos.ok = false; Photos.img = {}; }")  # avant les rendus suivants
    pg.wait_for_timeout(3000)
    pg.screenshot(path='/tmp/v16-style5-repli.png')
    pg.remove_listener('pageerror', h)
    print(f"7. repli sans assets : errs={errs}")
    if errs: echecs += 1; print('   *** ÉCHEC')

    b.close()

print()
print('RÉSULTAT :', 'TOUT OK' if echecs == 0 else f'{echecs} ÉCHEC(S)')
sys.exit(1 if echecs else 0)
