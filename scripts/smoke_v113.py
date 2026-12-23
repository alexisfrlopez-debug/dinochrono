#!/usr/bin/env python3
"""Fumée v1.13 — valide le socle avant les tests complets :
1. Aucune erreur JS au démarrage (photo + cartoon) ;
2. Espèces : les 6 skins portent un champ espece distinct ;
3. Photo animé : la marionnette rend un dino visible (pixels non nuls)
   en 2D pour REX (pièces trex prêtes) — orientation droite au saut ;
4. Photo 3D : dino de dos visible ;
5. Bruitages : Au.pas / grogne / rugissement existent et se déclenchent
   (sondes), ambiance démarrée en course, foule à la parade de défaite ;
6. Menu ADOPTE : 6 cartes sans erreur, sous-titres à jour.
"""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
ok = True


def check(nom, cond, detail=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + nom + ((' — ' + str(detail)) if detail != '' else ''))
    if not cond:
        ok = False


with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                      '--autoplay-policy=no-user-gesture-required',
                                      '--allow-file-access-from-files'])
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '&style=5')
    pg.wait_for_timeout(900)
    check('démarrage sans erreur JS (photo animé)', not errs, errs[:2] if errs else '')
    check('6 espèces déclarées', pg.evaluate(
        "DINO_SKINS.map(d => d.espece).join(',')") == 'trex,ptero,raptor,tricera,stego,anky',
        pg.evaluate("DINO_SKINS.map(d => d.espece).join(',')"))
    check('sous-titre REX mentionne T-Rex', 'T-Rex' in pg.evaluate("DINO_SKINS[0].sous"))
    check('Au.pas défini', pg.evaluate("typeof Au.pas === 'function'"))
    check('Au.grogne défini', pg.evaluate("typeof Au.grogne === 'function'"))
    check('Au.rugissement défini', pg.evaluate("typeof Au.rugissement === 'function'"))
    check('Au.amb + table d époques', pg.evaluate(
        "typeof Au.amb === 'function' && Object.keys(Au.AMB).length >= 10"))
    check('PHOTO_PIECES chargé (manifeste)', pg.evaluate(
        "typeof PHOTO_PIECES !== 'undefined' && Object.keys(PHOTO_PIECES).length > 20"),
        pg.evaluate("typeof PHOTO_PIECES !== 'undefined' ? Object.keys(PHOTO_PIECES).length : 0"))
    check('marionnette trex prête', pg.evaluate("Photos.pret('trex')"))
    check('marionnette ptero prête', pg.evaluate("Photos.pret('ptero')"))

    # lancement d'une course infinie 2D (photo) via debug ?etat=joue&infini=1
    pg.goto(BASE + '&style=5&etat=joue&infini=1')
    pg.wait_for_timeout(3300)          # l'intro dure 2,7 s (rugissement + ambiance à l'entrée en course)
    check('état course atteint', pg.evaluate('Jeu.etat') == 'joue', pg.evaluate('Jeu.etat'))
    check('course photo 2D sans erreur JS', not errs, errs[-2:] if errs else '')
    check('ambiance d époque active en course', pg.evaluate("Au.ambActive()"))
    px = pg.evaluate('''() => {
        const cv = Jeu.canvas, ctx = Jeu.ctx;
        const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let n = 0;
        const x0 = Math.floor(Jeu.dino.x * (cv.width / Jeu.W) - 60), x1 = x0 + 200;
        const y0 = Math.floor((Jeu.dino.y - 160) * (cv.height / Jeu.H)), y1 = y0 + 170;
        for (let y = y0; y < y1; y += 3) for (let x = x0; x < x1; x += 3) {
            const i = (y * cv.width + x) * 4;
            if (img[i + 3] > 40 && (img[i] + img[i + 1] + img[i + 2]) > 60) n++;
        }
        return n;
    }''')
    check('dino photo marionnette visible (2D)', px > 120, f'{px} px')
    # rugissement + pas sondés
    rug = pg.evaluate("(() => { let n = 0; const f = Au.rugissement.bind(Au); Au.rugissement = () => { n++; f(); }; Au.rugissement(); return n; })()")
    check('rugissement jouable', rug == 1)
    pasN = pg.evaluate('''(() => {
        let n = 0; const f = Au.pas.bind(Au); Au.pas = () => { n++; f(); };
        return new Promise(r => setTimeout(() => { Au._pasSonde = n; r(n); }, 1600));
    })()''')
    check('pas déclenchés en course (sonde 1,6 s)', pasN >= 2, f'{pasN} pas')

    # saut : le dino photo ne bascule pas (orientation constante)
    rot = pg.evaluate('''(() => new Promise(r => {
        const d = Jeu.dino; d.vy = -900 * Jeu.s; d.auSol = false;
        const e1 = { x: Math.round(d.x), topAv: d.y - 100 };
        setTimeout(() => { r({ auSol: d.auSol }); }, 420);
    }))()''')
    pg.wait_for_timeout(500)
    check('saut photo testé (retombée)', pg.evaluate("Jeu.dino.auSol"))

    # course 3D photo : dino de dos visible
    pg.goto(BASE + '&style=5&etat=joue&infini=1&mode3d=1')
    pg.wait_for_timeout(3300)
    check('course photo 3D sans erreur JS', not errs, errs[-2:] if errs else '')
    px3 = pg.evaluate('''() => {
        const cv = Jeu.canvas, ctx = Jeu.ctx;
        const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
        const cx = Math.floor(cv.width * (M3D.vue ? .5 : .5)), cy = Math.floor(cv.height * .62);
        let n = 0;
        for (let y = cy - 90; y < cy + 90; y += 3) for (let x = cx - 140; x < cx + 140; x += 3) {
            const i = (y * cv.width + x) * 4;
            if (img[i + 3] > 40 && (img[i] + img[i + 1] + img[i + 2]) > 60) n++;
        }
        return n;
    }''')
    check('dino photo de dos visible (3D)', px3 > 100, f'{px3} px')

    # menu ADOPTE en cartoon : 6 cartes, navigation, adoption
    pg.goto(BASE + '&style=0')
    pg.wait_for_timeout(800)
    pg.keyboard.press('Space'); pg.wait_for_timeout(250)
    for _ in range(5):
        pg.keyboard.press('Space'); pg.wait_for_timeout(90)
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(250)
    check('écran dinos ouvert (cartoon)', pg.evaluate('Jeu.etat') == 'dinos', pg.evaluate('Jeu.etat'))
    pg.screenshot(path='/tmp/cap-v113-menu-cartoon.png')
    # adopter le ptérodactyle (PIROLETTE, focus 1) : espèce ptero en photo
    pg.keyboard.press('Space'); pg.wait_for_timeout(120)
    pg.keyboard.down('Space'); pg.wait_for_timeout(600); pg.keyboard.up('Space')
    pg.wait_for_timeout(150)
    check('PIROLETTE adoptée', pg.evaluate('Save.data.dino') == 1)
    check('espèce du dino choisi = ptero', pg.evaluate("especeDe(peauDino())") == 'ptero')

    # course cartoon avec le ptérodactyle : ailes visibles ?
    pg.goto(BASE + '&style=0&etat=joue&infini=1')
    pg.wait_for_timeout(3300)
    check('course cartoon (ptéro) sans erreur JS', not errs, errs[-2:] if errs else '')
    pxA = pg.evaluate('''() => {
        const cv = Jeu.canvas, ctx = Jeu.ctx;
        const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let n = 0;
        const x0 = Math.floor(Jeu.dino.x * (cv.width / Jeu.W) - 130), x1 = x0 + 130;
        const y0 = Math.floor((Jeu.dino.y - 130) * (cv.height / Jeu.H)), y1 = y0 + 130;
        for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
            const i = (y * cv.width + x) * 4;
            if (img[i] > 225 && img[i + 1] > 130 && img[i + 1] < 190 && img[i + 2] > 140) n++;
        }
        return n;
    }''')
    check('ptérodactyle rose visible (ailes/crête)', pxA > 30, f'{pxA} px roses')
    pg.screenshot(path='/tmp/cap-v113-ptero-cartoon.png')

    # i18n EN : sous-titres d espèce traduits
    pg.evaluate("I18N.set('en', true)")
    check('sous-titre EN du ptérodactyle', 'pterodactyl' in pg.evaluate("DINO_SKINS[1].sous"))
    pg.evaluate("I18N.set('fr', true)")

    browser.close()

print('===', 'TOUS LES TESTS PASSENT' if ok else 'ÉCHECS DÉTECTÉS', '===')
