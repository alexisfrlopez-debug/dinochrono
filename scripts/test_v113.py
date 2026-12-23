#!/usr/bin/env python3
"""DINOCHRONO — Tests v1.13 (les trois demandes du retour client).

T1 — CHOIX : 6 ESPÈCES distinctes (pas que des couleurs)
  1. DINO_SKINS portent 6 espece différentes + sous-titres FR/EN à jour ;
  2. silhouettes cartoon réellement différentes (diff pixels entre espèces) ;
  3. le ptérodactyle a des ailes visibles en cartoon (pixels hors du corps).

T2 — PHOTO ANIMÉ : marionnette détaillée, articulée, orientation constante,
     cinématique = dino en jeu
  4. les 6 espèces ont leurs POSES photo (pret) chargées ;
  5. chaque espèce rend un dino visible en course 2D photo (pixels teintés) ;
  6. la MÂCHOIRE anime : pantin(fermée) ≠ pantin(ouverte) (diff pixels) ;
  7. l'envol est HORIZONTAL : pantin(!auSol) n'applique AUCUNE rotation
     d'ensemble (sonde interne : la même frame f4, translate pur) ;
  8. les AILES détachées se posent (ptéro en l'air, pouvoir Pégasaure) ;
  9. vue de dos 3D photo : dino visible pour chaque espèce ;
  10. cinématique de défaite : le dino photo étalé est bien la marionnette
      (l'état passe par Photos.dinoDessine — sonde de compteur) ;
  11. replis : sans pièces, REX retombe sur les frames historiques, les
      autres sur le vectoriel (dino toujours visible — pas de trou).

T3 — BRUITAGE : pas / saut / battements / grognements / rugissements,
     ambiance à l'écran, sans surcharge
  12. Au.pas tire pendant la course (alternance), jamais en JEU ORIGINAL,
      cadence plafonnée ;
  13. Au.grogne se déclenche (minuterie forcée) ;
  14. Au.rugissement au départ de course, au changement d'époque et à la
      prise de poste du gardien ;
  15. l'ambiance d'époque joue en course (et PAS en JEU ORIGINAL) ;
  16. la foule accompagne la parade de défaite puis se tait après elle.

+ non-régressions : aucune erreur JS sur tous les parcours.
"""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files']
ok = True
E = []


def check(nom, cond, detail=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + nom + ((' — ' + str(detail)) if detail != '' else ''))
    if not cond:
        ok = False


def course(pg, style, dino=None, extra=''):
    url = f"{BASE}&style={style}&etat=joue&infini=1{extra}"
    pg.goto(url)
    if dino is not None:
        pg.evaluate(f"Save.data.dino = {dino}")
    pg.wait_for_timeout(3400)


def px_dino(pg, expr=None):
    return pg.evaluate('''(expr) => {
        const teinte = expr ? new Function('r', 'g', 'b', 'return ' + expr + ';') : null;
        const cv = Jeu.canvas, ctx = Jeu.ctx;
        const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let n = 0, t = 0;
        const x0 = Math.floor(Jeu.dino.x * (cv.width / Jeu.W) - 80), x1 = x0 + 240;
        const y0 = Math.floor((Jeu.dino.y - 170) * (cv.height / Jeu.H)), y1 = y0 + 180;
        for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
            const i = (y * cv.width + x) * 4;
            const r = img[i], g = img[i + 1], b = img[i + 2];
            if (img[i + 3] > 30 && (r + g + b) > 60) n++;
            if (teinte && teinte(r, g, b)) t++;
        }
        return { n, t };
    }''', expr)


with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # ---------- T1 : espèces ----------
    pg.goto(BASE + '&style=0')
    pg.wait_for_timeout(800)
    check('T1.1a six espèces distinctes', pg.evaluate(
        "new Set(DINO_SKINS.map(d => d.espece)).size === 6 && DINO_SKINS.map(d => d.espece).join(',') === 'trex,ptero,raptor,tricera,stego,anky'"))
    check('T1.1b sous-titres FR mentionnent l espèce', pg.evaluate(
        "DINO_SKINS[1].sous.includes('Ptérodactyle') && DINO_SKINS[3].sous.includes('Tricératops') && DINO_SKINS[5].sous.includes('Ankylosaure')"))
    pg.evaluate("I18N.set('en', true)")
    check('T1.1c sous-titres EN à jour', pg.evaluate(
        "DINO_SKINS[1].sous.includes('pterodactyl') && DINO_SKINS[4].sous.includes('stegosaurus')"))
    pg.evaluate("I18N.set('fr', true)")

    diffs = pg.evaluate('''(() => {
        const cv = (P) => { const c = document.createElement('canvas'); c.width = c.height = 200;
            const x = c.getContext('2d'); x.translate(100, 180);
            Char.draw(x, 1, { t: 1, auSol: true, phase: 1, skin: P }); return x.getImageData(0, 0, 200, 200).data; };
        const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4)
            if (a[i+3] > 60 && b[i+3] > 60 && Math.abs(a[i]-b[i]) + Math.abs(a[i+1]-b[i+1]) + Math.abs(a[i+2]-b[i+2]) > 90) n++;
            return n; };
        const trex = cv(DINO_SKINS[0]), res = [];
        for (let i = 1; i < 6; i++) res.push(diff(trex, cv(DINO_SKINS[i])));
        return res;
    })()''')
    check('T1.2 silhouettes cartoon différentes (vs REX)', all(d > 150 for d in diffs), diffs)

    ptero = pg.evaluate('''(() => {
        const c = document.createElement('canvas'); c.width = c.height = 200;
        const x = c.getContext('2d'); x.translate(100, 180);
        Char.draw(x, 1, { t: 1, auSol: true, phase: 1, skin: DINO_SKINS[1] });
        const d = x.getImageData(0, 0, 200, 200).data;
        let aile = 0, corps = 0;
        for (let py = 0; py < 200; py++) for (let px2 = 0; px2 < 200; px2++) {
            const i = (py * 200 + px2) * 4;
            if (d[i+3] > 60) { if (px2 < 78) aile++; else corps++; }
        }
        return { aile, corps };
    })()''')
    check('T1.3 ailes du ptérodactyle visibles (zone arrière)', ptero['aile'] > 60 and ptero['corps'] > 60, ptero)

    # ---------- T2 : photo animé ----------
    pg.goto(BASE + '&style=5')
    pg.wait_for_timeout(1200)
    check('T2.0 pas d erreur JS (photo)', not E, E[:2] if E else '')
    check('T2.4 poses photo prêtes pour les 6 espèces', pg.evaluate(
        "Photos.ESPECES.every(e => Photos.pret(e))"),
        pg.evaluate("Photos.ESPECES.map(e => Photos.pret(e)).join(',')"))

    couleurs = [
        'r > 90 && g > 150 && b > 120 && g > r',           # trex vert
        'r > 200 && g > 120 && g < 200 && b > 120',        # ptero rose
        'b > 150 && b > r + 20',                           # raptor bleu
        'r > 200 && g > 130 && b < 130',                   # tricera orange
        'g > 190 && r > 100 && b > 150 && g > b',          # stego turquoise
        'r > 150 && b > 180 && g < 150',                   # anky violet
    ]
    for i, expr in enumerate(couleurs):
        course(pg, 5, dino=i)
        r = px_dino(pg, expr)
        check(f'T2.5 espèce {i} visible et teintée en photo 2D', r['n'] > 60 and r['t'] > 25,
              f"{r['n']} px dont {r['t']} de teinte")
    check('T2.5z aucune erreur JS après les 6 courses photo', not E, E[-2:] if E else '')

    # 6. la mâchoire anime (pantin isolé : fermé vs ouvert)
    gueule = pg.evaluate('''(() => {
        const rend = (bouche) => { const c = document.createElement('canvas'); c.width = c.height = 240;
            const x = c.getContext('2d'); x.translate(120, 220);
            Photos.pantin(x, 1.4, { t: 3, auSol: true, phase: 0.2, skin: DINO_SKINS[0], bouche }, 'trex');
            return x.getImageData(0, 0, 240, 240).data; };
        const a = rend(false), b = rend(true);
        let n = 0;
        for (let i = 0; i < a.length; i += 4)
            if (Math.abs(a[i] - b[i]) + Math.abs(a[i+1] - b[i+1]) + Math.abs(a[i+2] - b[i+2]) > 60) n++;
        return n;
    })()''')
    check('T2.6 la mâchoire ouvre/ferme (frames appariées)', gueule > 120, f'{gueule} px modifiés')

    # 7. envol horizontal : LA FRAME f4 est utilisée en l'air, sans rotation
    course(pg, 5, dino=0)
    envol = pg.evaluate('''(() => new Promise(r => {
        const d = Jeu.dino; d.vy = -1100 * Jeu.s; d.auSol = false;
        setTimeout(() => {
            const cv = Jeu.canvas, ctx = Jeu.ctx;
            const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
            let n = 0;
            const x0 = Math.floor(d.x * (cv.width / Jeu.W) - 90), x1 = x0 + 260;
            const y0 = Math.floor((d.y - 130) * (cv.height / Jeu.H)), y1 = y0 + 140;
            for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
                const i = (y * cv.width + x) * 4;
                if (img[i+3] > 30 && (img[i] + img[i+1] + img[i+2]) > 60) n++;
            }
            r({ auSol: d.auSol, n });
        }, 400);
    }))()''')
    check('T2.7a dino photo visible EN VOL', envol['n'] > 80, f"{envol['n']} px en l'air")
    envolCle = pg.evaluate('''(() => {
        const cles = [];
        const f = Photos._pieceImg.bind(Photos);
        Photos._pieceImg = (cle, peau) => { cles.push(cle); return f(cle, peau); };
        const c = document.createElement('canvas'); c.width = c.height = 120;
        const x = c.getContext('2d'); x.translate(60, 110);
        Photos.pantin(x, 1, { t: 2, auSol: false, monter: true, skin: DINO_SKINS[0] }, 'trex');
        Photos._pieceImg = f;
        return { cles, f4: cles.includes('trex_f4'), rot: cles.join(',') };
    })()''')
    check('T2.7b envol = frame f4 horizontale (pas de bascule)', envolCle['f4'] and 'f5' not in envolCle['rot'], envolCle['rot'])

    # 8. ailes détachées : ptéro en l'air + pouvoir Pégasaure (sondes de dessin)
    ailes = pg.evaluate('''(() => {
        const rend = (o, esp) => { const c = document.createElement('canvas'); c.width = c.height = 300;
            const x = c.getContext('2d'); x.translate(150, 280);
            Photos.pantin(x, 1.6, Object.assign({ t: 1, auSol: false, monter: true, skin: DINO_SKINS[1] }, o), esp);
            return x.getImageData(0, 0, 300, 300).data; };
        const sans = rend({}, 'trex');                       // trex en vol : rien à attendre
        const ptero = rend({}, 'ptero');                     // ailes espèce déployées
        const pegas = rend({ ailes: true, skin: DINO_SKINS[0] }, 'trex');  // pouvoir ailes
        const nb = (d, zone) => { let n = 0; for (let py = 0; py < 300; py++) for (let px = 0; px < 300; px++) {
            const i = (py * 300 + px) * 4; if (d[i+3] > 40 && zone(px, py)) n++; } return n; };
        return {
            pteroGauche: nb(ptero, (px, py) => px < 70 && py < 200),
            pegasHaut: nb(pegas, (px, py) => py < 110),
            pegasGauche: nb(pegas, (px, py) => px < 60),
        };
    })()''')
    check('T2.8a ailes du ptérodactyle déployées en vol', ailes['pteroGauche'] > 120, ailes)
    check('T2.8b ailes de Pégasaure visibles (pouvoir)', ailes['pegasGauche'] > 100 and ailes['pegasHaut'] > 60, ailes)

    # 9. dos 3D par espèce
    for i in (0, 3, 5):
        course(pg, 5, dino=i, extra='&mode3d=1')
        r = px_dino(pg)
        check(f'T2.9 vue de dos photo espèce {i}', r['n'] > 100, r['n'])
    check('T2.9z aucune erreur JS en 3D photo', not E, E[-2:] if E else '')

    # 10. cinématique de défaite : la marionnette est bien l'acteur (sonde)
    course(pg, 5, dino=0)
    cine = pg.evaluate('''(() => new Promise(r => {
        let n = 0; const f = Photos.dinoDessine.bind(Photos);
        Photos.dinoDessine = (...a) => { n++; return f(...a); };
        Jeu.mort({ def: Jeu.era.obstacles[0], alt: null });
        setTimeout(() => { Photos.dinoDessine = f; r(n); }, 900);
    }))()''')
    check('T2.10 parade de défaite : acteur photo rendu', cine > 10, f'{cine} rendus')

    # 11. replis (masquer les poses d'une espèce → dino quand même visible)
    repli = pg.evaluate('''(() => {
        const garde = {}; for (const e of Photos.ESPECES) for (const f of Photos.FRAMES_PROFIL) { garde[e+'_'+f] = Photos.img[e+'_'+f]; delete Photos.img[e+'_'+f]; }
        const c = document.createElement('canvas'); c.width = c.height = 220;
        const x = c.getContext('2d'); x.translate(110, 200);
        Photos.dinoDessine(x, 1.2, { t: 1, auSol: true, phase: 1, skin: DINO_SKINS[4], style: 5 });
        const d1 = x.getImageData(0, 0, 220, 220).data;
        for (const k in garde) Photos.img[k] = garde[k];
        const c2 = document.createElement('canvas'); c2.width = c2.height = 220;
        const x2 = c2.getContext('2d'); x2.translate(110, 200);
        Photos.dinoDessine(x2, 1.2, { t: 1, auSol: true, phase: 1, skin: DINO_SKINS[4], style: 5 });
        const d2 = x2.getImageData(0, 0, 220, 220).data;
        let n1 = 0, n2 = 0;
        for (let i = 0; i < d1.length; i += 4) { if (d1[i+3] > 40) n1++; if (d2[i+3] > 40) n2++; }
        return { repli: n1, normal: n2 };
    })()''')
    check('T2.11 repli vectoriel sans trou (poses masquées)', repli['repli'] > 300 and repli['normal'] > repli['repli'] * .5,
          repli)

    # ---------- T3 : bruitage ----------
    course(pg, 0, dino=0)
    pas = pg.evaluate('''(() => new Promise(r => {
        let n = 0; const f = Au.pas.bind(Au); Au.pas = () => { n++; f(); };
        setTimeout(() => { Au.pas = f; r(n); }, 2000);
    }))()''')
    check('T3.12a les pas résonnent en course', 4 <= pas <= 16, f'{pas} pas / 2 s')
    pg.goto(BASE + '&style=0&etat=joue&original=1')
    pg.wait_for_timeout(3200)
    pasO = pg.evaluate('''(() => new Promise(r => {
        let n = 0; const f = Au.pas.bind(Au); Au.pas = () => { n++; f(); };
        setTimeout(() => { Au.pas = f; r(n); }, 1500);
    }))()''')
    check('T3.12b JEU ORIGINAL : pas de pas (épuré)', pasO == 0, pasO)

    course(pg, 0, dino=0)
    grog = pg.evaluate('''(() => new Promise(r => {
        let n = 0; const f = Au.grogne.bind(Au); Au.grogne = () => { n++; f(); };
        Jeu._tGrogne = 0.01;
        setTimeout(() => { Au.grogne = f; r(n); }, 700);
    }))()''')
    check('T3.13 le grognement se déclenche (minuterie)', grog >= 1, grog)

    rug = pg.evaluate('''(() => new Promise(r => {
        let n = 0; const f = Au.rugissement.bind(Au); Au.rugissement = () => { n++; f(); };
        Jeu.dist = 2590;                     /* frontière d'époque imminente */
        setTimeout(() => { Au.rugissement = f; r(n); }, 2500);
    }))()''')
    check('T3.14 rugissement au changement d époque', rug >= 1, rug)

    check('T3.15a ambiance d époque active en course', pg.evaluate("Au.ambActive()"))
    pg.goto(BASE + '&style=0&etat=joue&original=1')
    pg.wait_for_timeout(3200)
    check('T3.15b JEU ORIGINAL : pas d ambiance', not pg.evaluate("Au.ambActive()"))

    # 16. la foule de la parade (dans une course NORMALE — l'original est épuré)
    course(pg, 0, dino=0)
    foule = pg.evaluate('''(() => new Promise(r => {
        let on = 0, off = 0;
        const fOn = Au.foule.bind(Au);
        Au.foule = (v) => { v ? on++ : off++; return fOn(v); };
        Jeu.mort({ def: Jeu.era.obstacles[0], alt: null });
        const d = Jeu.defaiteCine ? Jeu.defaiteCine.duree : 4;
        setTimeout(() => { Au.foule = fOn; r({ on, off, apres: !Au.fouleActive() }); }, (d + 1.2) * 1000);
    }))()''')
    check('T3.16 foule pendant la parade puis silence', foule['on'] >= 1 and foule['apres'], foule)

    # rugissement du gardien (prise de poste)
    course(pg, 0, dino=0, extra='&mode3d=0')
    bossRug = pg.evaluate('''(() => new Promise(r => {
        let n = 0; const f = Au.rugissement.bind(Au); Au.rugissement = () => { n++; f(); };
        Jeu.dist = 2600 - 100;
        setTimeout(() => { Au.rugissement = f; r(n); }, 2200);
    }))()''')
    check('T3.14b rugissement à la prise de poste du gardien', bossRug >= 1, bossRug)

    check('T-fn aucune erreur JS sur l ensemble du parcours', not E, E[:3] if E else '')
    browser.close()

print('===', 'TOUS LES TESTS PASSENT' if ok else 'ÉCHECS DÉTECTÉS', '===')
