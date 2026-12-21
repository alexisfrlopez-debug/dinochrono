#!/usr/bin/env python3
"""Test complet du choix du dinosaure :
1. Menu (6 entrées) -> MON DINO (focus 2) par clavier.
2. Écran d'adoption : capture, navigation vers PIROLETTE (focus 1), maintien = adoption.
3. Vérifie la sauvegarde (localStorage), RETOUR menu, lancement partie.
4. Vérifie que le dino en jeu est bien rose (échantillonne les pixels du canvas).
5. Rechargement : le choix persiste.
6. Puis sélectionne NOUGAT via clic souris et revérifie.
"""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/game/index.html'
ok = True

def check(nom, cond, detail=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + nom + ((' — ' + str(detail)) if detail != '' else ''))
    if not cond:
        ok = False

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE)
    pg.wait_for_timeout(700)

    # 1. titre -> menu
    pg.keyboard.press('Space'); pg.wait_for_timeout(250)
    check('titre -> menu', pg.evaluate('Jeu.etat') == 'menu')

    # 2. focus MON DINO = index 6 (6 taps depuis JOUER — menu v1.9 à 11 entrées :
    #    JOUER 0, COURSE 3D 1, DÉLIRE GRAPHIQUE 2, JEU ORIGINAL 3, TABLEAUX 4,
    #    OBSTACLES 5, MON DINO 6)
    for _ in range(6):
        pg.keyboard.press('Space'); pg.wait_for_timeout(100)
    check('focus sur MON DINO', pg.evaluate('UI.focus') == 6, pg.evaluate('UI.focus'))
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(200)
    check('menu -> écran dinos', pg.evaluate('Jeu.etat') == 'dinos', pg.evaluate('Jeu.etat'))
    check('focus initial = dino choisi (REX=0)', pg.evaluate('UI.focus') == 0, pg.evaluate('UI.focus'))
    pg.screenshot(path='/tmp/cap-dinos-rex.png')

    # 3. naviguer jusqu'à PIROLETTE (1 tap) puis adopter (maintien)
    pg.keyboard.press('Space'); pg.wait_for_timeout(120)
    check('focus sur PIROLETTE', pg.evaluate('UI.focus') == 1, pg.evaluate('UI.focus'))
    pg.screenshot(path='/tmp/cap-dinos-pirolette-focus.png')
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(200)
    d = pg.evaluate('Save.data.dino')
    check('PIROLETTE adoptée (dino=1)', d == 1, d)
    brut = pg.evaluate("localStorage.getItem('dinochrono_v1')")
    check('sauvegarde contient dino=1', brut and '"dino":1' in brut)
    pg.screenshot(path='/tmp/cap-dinos-pirolette-choisie.png')

    # 4. RETOUR menu (focus=6) puis lancer une partie
    for _ in range(5):  # 1->2->3->4->5->6
        pg.keyboard.press('Space'); pg.wait_for_timeout(90)
    check('focus sur RETOUR (dinos)', pg.evaluate('UI.focus') == 6, pg.evaluate('UI.focus'))
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(200)
    check('dinos -> menu', pg.evaluate('Jeu.etat') == 'menu', pg.evaluate('Jeu.etat'))
    # JOUER = focus 0 déjà
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(3400)  # intro
    st = pg.evaluate('Jeu.etat')
    check('partie lancée', st == 'joue', st)
    pg.wait_for_timeout(1200)
    pg.screenshot(path='/tmp/cap-jeu-pirolette.png')

    # 5. vérifier pixels roses du dino (zone du dino : x ~21% W, y ~ 60-78% H)
    rose = pg.evaluate('''() => {
        const cv = Jeu.canvas, ctx = Jeu.ctx;
        const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let n = 0;
        const x0 = Math.floor(Jeu.dino.x * (cv.width / Jeu.W) - 30), x1 = x0 + 90;
        const y0 = Math.floor((Jeu.dino.y - 110) * (cv.height / Jeu.H)), y1 = y0 + 110;
        for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
            const i = (y * cv.width + x) * 4, r = img[i], g = img[i+1], b = img[i+2];
            if (r > 200 && g > 100 && g < 190 && b > 130 && b < 200) n++;  // rose #FF9BB0
        }
        return n;
    }''')
    check('dino rose visible en jeu (pixels PIROLETTE)', rose > 40, f'{rose} px roses')

    # 6. rechargement : le choix persiste
    pg.reload(); pg.wait_for_timeout(800)
    check('choix conservé après rechargement', pg.evaluate('Save.data.dino') == 1,
          pg.evaluate('Save.data.dino'))

    # 7. retour au menu -> dinos -> clic souris sur NOUGAT (carte index 5)
    pg.keyboard.press('Space'); pg.wait_for_timeout(250)  # menu
    for _ in range(6):  # 0→…→6 : MON DINO (menu v1.9 à 11 entrées)
        pg.keyboard.press('Space'); pg.wait_for_timeout(90)
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(200)
    check('retour écran dinos', pg.evaluate('Jeu.etat') == 'dinos')
    # zone de la carte NOUGAT (3e ligne... index 5 = ligne 2 col 3)
    z = pg.evaluate('''() => {
        for (const zz of UI.zones) if (zz.idx === 5) return { x: zz.x, y: zz.y, w: zz.w, h: zz.h };
        return null;
    }''')
    pg.mouse.click(z['x'] + z['w'] / 2, z['y'] + z['h'] / 2)
    pg.wait_for_timeout(250)
    check('NOUGAT adopté par clic (dino=5)', pg.evaluate('Save.data.dino') == 5,
          pg.evaluate('Save.data.dino'))
    pg.screenshot(path='/tmp/cap-dinos-nougat.png')

    # 8. état du menu : l'entrée MON DINO garde la couleur du dino (violet)
    check('aucune erreur JS', not errs, errs[:2] if errs else '')
    browser.close()

print('=== ', 'TOUS LES TESTS PASSENT' if ok else 'ÉCHECS DÉTECTÉS', ' ===')
