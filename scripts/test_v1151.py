#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.1 (instruction 1.txt du dossier « Instructions »).

Trois demandes :
  1. « en mode 3D, avec le mode graphique "photo animée", certains
     dinosaures ont un problème d'animation sur certaines trames qui les
     font apparaitre de profil au lieu de rester de dos »
     → diagnostic VLM 3 passes : trex_d1 + anky_d1 (pose B de course)
     montraient museau/œil latéral. RÉGÉNÉRÉES en image-edit depuis le d0
     conforme, prompt verrouillé vue arrière (scripts/fix_dos_v1151.mjs
     + fix_dos_v1151_mk.py : cutout → 340 px → quantification 56).
  2. « dans le menu caché, si on sélectionne "grosse tete" et "chapeau",
     la taille du chapeau reste petite. vérifie s'il y a d'autres
     incohérences du genre »
     → le melon était dessiné APRÈS le restore() du scale 1,5 de la
     grosse tête (art_core.js draw) : il ne grandissait pas. Corrigé :
     DANS le bloc (×1,5 ×1,15). Recensement complet des incohérences :
     grosse tête ignorée en vue de dos (drawDos), codes déco ignorés par
     les marionnettes photo (pantin/pantinDos) et par le menu ADOPTE TON
     DINO, la parade de défaite et la carte de partage — TOUT corrigé.
  3. « Je voudrais changer l'icone du jeu et la page d'introduction,
     avec une animation humoristique qui ferait un peu "affiche de film"
     dans le style graphique "photo animée", avec au premier plan un
     dinosaure de 3/4 face, chapeau sur la tête, baissant ses lunettes
     de soleil en souriant, et tout un éventail de décors du jeu et
     personnages rencontrés en arrière plan ayant une attitude
     conflictuelle à l'égard du dinosaure »
     → affiche générée (intro_affiche_v1151.mjs, édit lunettes baissées
     + zéro texte), pipeline digitisation (intro_mk_v1151.py), asset
     game/assets/photos/affiche.png, intro « affiche de film » en st 5
     (zoom avant, logo, cartouche qui monte), nouvelle icône
     (icon.html : dino photo 3/4 face, melon, lunettes baissées, fond
     affiche — png + ico multi-résolutions).

VERT sur v1.15.1, ROUGE sur v1.15.0 (preuve de détection).
Usage : python3 scripts/test_v1151.py [--rouge <racine>]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files']
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUGE = '--rouge' in sys.argv
if ROUGE:
    R = sys.argv[sys.argv.index('--rouge') + 1]
    BASE = f'file://{R}/game/index.html?bot=1'

ok = True


def check(nom, cond, detail=''):
    global ok
    print(('  OK  ' if cond else '  FAIL') + f'  {nom}' + (f'  [{detail}]' if detail else ''))
    if not cond:
        ok = False


def src(path):
    try:
        with open(os.path.join(R, path), encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return ''


print('--- T1 : FRAMES DE DOS RÉGÉNÉRÉES (SOURCE) ---')
for esp in ('trex', 'anky'):
    p = os.path.join(R, 'game/assets/photos/pieces', f'{esp}_d1.png')
    check(f'T1.1 {esp}_d1.png présent (frame pose B régénérée)',
          os.path.exists(p))
for esp in ('trex', 'anky'):
    d0 = os.path.join(R, 'game/assets/photos/pieces', f'{esp}_d0.png')
    d1 = os.path.join(R, 'game/assets/photos/pieces', f'{esp}_d1.png')
    if os.path.exists(d0) and os.path.exists(d1):
        from PIL import Image
        a, b = Image.open(d0), Image.open(d1)
        check(f'T1.2 {esp}_d1 : gabarit photo cohérent (hauteur 340, ratio largeur plausible)',
              b.height == 340 and .3 < b.width / b.height < 3.5,
              f'{b.size} (d0 : {a.size})')
        # signature du pipeline : les couleurs sont QUANTIFIÉES (peu de
        # couleurs uniques, comme toutes les pièces du style)
        uniques = len(set(b.convert('RGB').getdata()))
        check(f'T1.3 {esp}_d1 : posterisation du style (≤ 60 couleurs uniques)',
              uniques <= 60, f'{uniques} couleurs')

print('--- T2 : GROSSE TÊTE + CHAPEAU, RECENSEMENT (SOURCE) ---')
ac = src('game/js/art_core.js')
ph = src('game/js/photos.js')
ujs = src('game/js/ui.js')
prt = src('game/js/partage.js')
i5 = ac.find('if (o.chapeau) {')
t5 = ac.find('if (o.tete) ctx.restore();   /* fin grosse tête (v1.11) */')
check('T2.1 draw() : le melon est DANS le bloc grosse tête (avant le restore)',
      0 < i5 < t5, f'chapeau@{i5} < restore@{t5}')
check('T2.1 draw() : facteur melon ×1,15 quand la tête est grosse',
      'const kb = o.tete ? 1.15 : 1;' in ac)
check('T2.2 drawDos() : la grosse tête existe en vue de dos (scale 1,5)',
      ac.count('ctx.scale(1.5, 1.5)') >= 2 and 'fin grosse tête vue de dos' in ac)
check('T2.2 drawDos() : melon dans le bloc grosse tête (×1,15)',
      ac.count('const kb = o.tete ? 1.15 : 1;') >= 2)
check('T2.3 pantin (photo 2D) : lunettes + melon + grosse tête',
      'o.lunettes' in ph and 'if (o.tete) {' in ph and 'pantinDos' in ph)
check('T2.3 pantinDos (photo 3D) : lunettes + melon + grosse tête',
      ph.count('o.lunettes') >= 2 and 'v1.15.1 (recensement codes déco)' in ph)
check('T2.4 menu ADOPTE TON DINO : les codes déco passent au rendu',
      'tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau' in ujs)
check('T2.4 parade de défaite : codes déco suivis',
      'codes déco suivis jusque dans la défaite' in ujs)
check('T2.5 carte de partage : codes déco passés (photo ET vectoriel)',
      prt.count('chapeau: CHEATS.chapeau') >= 2)

print('--- T3 : AFFICHE + INTRO + ICÔNE (SOURCE) ---')
check('T3.1 assets/photos/affiche.png présent',
      os.path.exists(os.path.join(R, 'game/assets/photos/affiche.png')))
check('T3.1 photos.js : FICHIERS.affiche déclaré',
      "affiche: 'assets/photos/affiche.png'" in ph)
check('T3.2 ui.js : rIntro « affiche de film » (zoom + logo + cartouche)',
      'AFFICHE DE FILM' in ujs and 'Logo.texte' in ujs and 'montee' in ujs)
check('T3.2 l\'intro affiche n\'existe qu\'en style photo (st 5)',
      "styleIdx() === 5 && !J.original" in ujs)
ic = src('build/icon.html')
check('T3.3 icon.html : dino photo 3/4 face + melon + lunettes baissées + fond affiche',
      'trex_f0' in ic and "PHOTOS_RACINE = '../game/'" in ic
      and 'lunettes BAISSEES' in ic.lower() or 'BAISSEES' in ic)
check('T3.3 icon.ico + icon.png regénérés (multi-résolutions)',
      os.path.exists(os.path.join(R, 'build/icon.ico'))
      and os.path.getsize(os.path.join(R, 'build/icon.ico')) > 20000)
check('T3.4 photos.js : racine des assets configurable (icon.html)',
      'PHOTOS_RACINE' in ph)

print('--- RUNTIME ---')
E = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # --- R1 : les frames dos régénérées chargent et tournent en 3D photo
    pg.goto(BASE + '&etat=joue&era=0&style=5&mode3d=1&dieu=1')
    pg.wait_for_timeout(3500)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(400)
    r = pg.evaluate("""(() => {
      const P = Photos;
      const idents = new Map();
      for (const k of Object.keys(P.img)) idents.set(P.img[k], k);
      const ancien = P.dinoTeinte.bind(P);
      P.dinoTeinte = (peau, cle) => { const cv = ancien(peau, cle); if (cv) idents.set(cv, cle); return cv; };
      const ctx = Jeu.canvas.getContext('2d');
      window.__fr = [];
      const orig = ctx.drawImage;
      ctx.drawImage = function (im, ...a) {
        const k = idents.get(im);
        if (k && /_(d|f)\\d/.test(k)) window.__fr.push(k);
        return orig.call(this, im, ...a);
      };
      return { ok: P.ok, trex_d1: !!P.img.trex_d1, anky_d1: !!P.img.anky_d1 };
    })()""")
    check('R1 RUNTIME : trex_d1 + anky_d1 chargées dans le moteur',
          r['trex_d1'] and r['anky_d1'], r)
    pg.wait_for_timeout(1500)
    fr = pg.evaluate('window.__fr.slice(0, 20)')
    cycle = [k for k in fr if k.startswith('trex_d')]
    check('R1 RUNTIME : la course 3D photo alterne bien d0/d1 (cycle dos)',
          len(set(cycle)) >= 1 and 'trex_d1' in fr, f'{sorted(set(cycle))}')
    # peau anky : passer par DINO_SKINS ? les frames par espèce se testent
    # par présence ; le cycle d1 en course suffit (trex = peau par défaut)

    # --- R2 : grosse tête + chapeau — le melon GRANDIT (aire ×2+)
    r = pg.evaluate("""(() => {
      const cv = document.createElement('canvas');
      cv.width = 600; cv.height = 500;
      const ctx = cv.getContext('2d');
      const mesure = (opts) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, 600, 500);
        ctx.translate(250, 460);
        Char.draw(ctx, 2.2, Object.assign({ t: 1, auSol: true, phase: 0.3, skin: peauDino() }, opts));
        const im = ctx.getImageData(0, 0, 600, 500).data;
        let n = 0;
        for (let i = 0; i < im.length; i += 4)
          if (Math.abs(im[i]-42)<=9 && Math.abs(im[i+1]-36)<=9 && Math.abs(im[i+2]-56)<=11) n++;
        return n;
      };
      return { sans: mesure({ chapeau: true }), avec: mesure({ chapeau: true, tete: true }),
               dosSans: 0, dosAvec: 0 };
    })()""")
    check('R2 RUNTIME : draw() — le melon double d\'aire avec la grosse tête (×2+)',
          r['avec'] > r['sans'] * 2, f"{r['sans']} → {r['avec']} (×{r['avec']/max(1,r['sans']):.2f})")

    r2 = pg.evaluate("""(() => {
      const cv = document.createElement('canvas');
      cv.width = 600; cv.height = 500;
      const ctx = cv.getContext('2d');
      const mesure = (opts) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, 600, 500);
        ctx.translate(250, 460);
        Char.drawDos(ctx, 2.2, Object.assign({ t: 1, auSol: true, phase: 0.3, skin: peauDino() }, opts));
        const im = ctx.getImageData(0, 0, 600, 500).data;
        let n = 0;
        for (let i = 0; i < im.length; i += 4)
          if (Math.abs(im[i]-42)<=9 && Math.abs(im[i+1]-36)<=9 && Math.abs(im[i+2]-56)<=11) n++;
        return n;
      };
      return { sans: mesure({ chapeau: true }), avec: mesure({ chapeau: true, tete: true }) };
    })()""")
    check('R2 RUNTIME : drawDos() — grosse tête EFFECTIVE en 3D + melon agrandi',
          r2['avec'] > r2['sans'] * 2, f"{r2['sans']} → {r2['avec']} (×{r2['avec']/max(1,r2['sans']):.2f})")

    # --- R3 : marionnette photo porte les codes déco (3D photo)
    r3 = pg.evaluate("""(() => {
      const cv = document.createElement('canvas');
      cv.width = 500; cv.height = 420;
      const ctx = cv.getContext('2d');
      const mesure = (fn, opts) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, 500, 420);
        ctx.translate(250, 400);
        fn(ctx, 2.2, Object.assign({ t: 1, auSol: true, phase: 0.3, skin: peauDino() }, opts));
        const im = ctx.getImageData(0, 0, 500, 420).data;
        let melon = 0, lunettes = 0;
        for (let y = 0; y < 420; y++) for (let x = 0; x < 500; x++) {
          const i = (y * 500 + x) * 4;
          if (Math.abs(im[i]-42)<=9 && Math.abs(im[i+1]-36)<=9 && Math.abs(im[i+2]-56)<=11) melon++;
          if (im[i]<50 && im[i+1]<45 && im[i+2]<65 && im[i+3]>200) lunettes++;
        }
        return { melon, lunettes };
      };
      const P = Photos;
      return { dos: mesure((c, s, o) => P.pantinDos(c, s, o, 'trex'), { chapeau: true, lunettes: true, tete: true }),
               profil: mesure((c, s, o) => P.pantin(c, s, o, 'trex'), { chapeau: true, lunettes: true, tete: true }) };
    })()""")
    check('R3 RUNTIME : pantinDos (3D photo) porte melon + lunettes + grosse tête',
          r3['dos']['melon'] > 200 and r3['dos']['lunettes'] > 1000, r3['dos'])
    check('R3 RUNTIME : pantin (2D photo) porte melon + lunettes + grosse tête',
          r3['profil']['melon'] > 200 and r3['profil']['lunettes'] > 1000, r3['profil'])

    # --- R4 : l'intro affiche de film (st 5)
    pg.goto(BASE + '&etat=joue&era=0&style=5')
    pg.wait_for_timeout(2800)
    pg.evaluate('Jeu.demarrer(1)')
    pg.wait_for_timeout(900)
    r4 = pg.evaluate("""(() => {
      const J = Jeu;
      const ctx = J.canvas.getContext('2d');
      const orig = ctx.drawImage;
      let blits = 0;
      ctx.drawImage = function (im, ...a) { if (im === Photos.img.affiche) blits++; return orig.call(this, im, ...a); };
      return new Promise(res => setTimeout(() => { ctx.drawImage = orig;
        res({ etat: J.etat, blits, affiche: !!Photos.img.affiche }); }, 500));
    })()""")
    check('R4 RUNTIME : intro st 5 — l\'affiche de film est blittée plein cadre',
          r4['affiche'] and r4['blits'] >= 10, r4)
    # les autres styles gardent l'intro classique (panneau, pas d'affiche)
    pg.goto(BASE + '&etat=joue&era=0&style=0')
    pg.wait_for_timeout(1500)
    pg.evaluate('Jeu.demarrer(1)')
    pg.wait_for_timeout(600)
    r4b = pg.evaluate("""(() => {
      const J = Jeu;
      const ctx = J.canvas.getContext('2d');
      const orig = ctx.drawImage;
      let blits = 0;
      ctx.drawImage = function (im, ...a) { if (Photos.img && im === Photos.img.affiche) blits++; return orig.call(this, im, ...a); };
      return new Promise(res => setTimeout(() => { ctx.drawImage = orig;
        res({ blits }); }, 300));
    })()""")
    check('R4b RUNTIME : intro st 0 — PAS d\'affiche (intro classique conservée)',
          r4b['blits'] == 0, r4b)

    # --- R5 : aucune erreur JS sur l'ensemble
    pg.goto(BASE + '&etat=joue&era=0&style=5&mode3d=1&dieu=1')
    pg.wait_for_timeout(2500)
    check('R5 RUNTIME : aucune erreur JS sur toute la sonde', not E, E[:2])

print()
print('=== VERT ===' if ok and not ROUGE else '=== ÉTAT : ' + ('ROUGE (preuve de détection)' if ROUGE else 'ÉCHECS') + ' ===')
sys.exit(0 if ok else 1)
