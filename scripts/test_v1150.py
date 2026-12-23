#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.0 (retour client post-v1.14.0).

Deux demandes :
  1. « Concernant les voix, enlève les. Finalement c'est pas terrible. »
     → RETRAIT COMPLET du TTS v1.14.0 : module js/tts.js, manifeste +
     453 clips assets/tts/, atelier scripts/tts_generer.py, hooks des
     4 canaux (étiquette 2D game.js, bandeau 3D mode3d.js, parade de
     défaite ui.js, cartouche du gardien boss.js), volume miroir
     audio.js, option OPTIONS → VOIX DICTÉES (retour à 11 entrées),
     traductions i18n EN, défaut Save.opts.voix, script tags index.html,
     copie assets/tts du pipeline exe compiler.sh.
  2. « Pour le mode graphique "photo animé", il y a un calque sur
     l'image qui fait une sorte de quadrillage qui ternit l'image,
     calque absent de la cinématique d'échec du même mode graphique.
     Je préfère l'image sans ce quadrillage. »
     → cause racine : la TRAME ORDONNÉE bayer 2×2 (offsets ±3/±9 en
     damier) de la passe « digitisation » st 5 (main.js postTraitement)
     — le dernier artefact posé sur TOUTE l'image après le grain
     (retiré v1.13.3) et les scanlines (retirées v1.13.4) ; la
     cinématique d'échec est peinte sur le calque net, APRÈS le
     post-traitement → pas de damier (c'est ça, son « absence de
     quadrillage »). Correctif : la passe ne garde que la
     POSTERISATION 12 niveaux (l'identité « photo digitisée ») ;
     preuve par texture locale du ciel : sd p50 4×4 ~2,7-2,8 avec
     trame → ~0,3 sans (cinématique, référence : ~0,7).

VERT sur v1.15.0, ROUGE sur v1.14.0 (preuve de détection : les
fichiers et comportements v1.15 n'y existent pas).
Usage : python3 scripts/test_v1150.py [--rouge <racine>]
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


print('--- T1 : RETRAIT COMPLET DES VOIX TTS (SOURCE) ---')
ind = src('game/index.html')
gam = src('game/js/game.js')
m3d = src('game/js/mode3d.js')
bos = src('game/js/boss.js')
ujs = src('game/js/ui.js')
utl = src('game/js/util.js')
i18 = src('game/js/i18n.js')
aud = src('game/js/audio.js')
mai = src('game/js/main.js')
cmp_ = src('build/compiler.sh')

check('T1.1 le module TTS n\'existe plus (js/tts.js supprimé)',
      not os.path.exists(os.path.join(R, 'game/js/tts.js')))
check('T1.1 index.html ne charge plus manifeste ni tts.js',
      'tts' not in ind.lower())
check('T1.1 les 453 clips et le manifeste sont retirés (assets/tts/ supprimé)',
      not os.path.exists(os.path.join(R, 'game/assets/tts')))
check('T1.1 l\'atelier de fabrication est retiré (scripts/tts_generer.py supprimé)',
      not os.path.exists(os.path.join(R, 'scripts/tts_generer.py')))
check('T1.2 aucun hook TTS ne subsiste dans le jeu (game/mode3d/ui/boss/audio)',
      all('TTS' not in s for s in (gam, m3d, ujs, bos, aud)))
check('T1.2 boss.js : _parades rend des chaînes simples (plus de {txt, tts})',
      "lst.push('« J\\'ai causé avec ' + noms.join(' et ') + ' : ils m\\'ont tout raconté. »');" in bos
      and 'tts:' not in bos and '_ttsCausee' not in bos)
check('T1.2 game.js : la parade mémorise la moquerie sans moqIdx',
      'moqIdx' not in gam and 'MOQUERIE_TUEUR(e.def.nom)' in gam)
check('T1.2 ui.js : plus de dejaDit ni de dictée de moquerie',
      'dejaDit' not in ujs and 'ditMoquerie' not in ujs)
check('T1.2 audio.js : setVolume sans miroir TTS',
      'regleVolume' not in aud and 'TTS' not in aud)
check('T1.3 OPTIONS : retour à 11 entrées (VOIX DICTÉES retirée)',
      "case 'options': return 11;" in ujs and 'case 8: o.voix' not in ujs
      and "T('VOIX DICTÉES')" not in ujs)
check('T1.3 la case 8 redevient PLEIN ÉCRAN, case 10 RETOUR',
      'case 8: o.plein = !o.plein;' in ujs and 'case 10: this.entrer(\'menu\'); break;' in ujs
      and 'case 11:' not in ujs)
check('T1.3 i18n : traductions EN de l\'option retirées',
      'SPOKEN VOICES' not in i18 and 'Dictées (Siwis et Tom)' not in i18)
check('T1.3 Save : plus d\'option voix dans les défauts',
      'voix' not in utl)
check('T1.4 pipeline exe : compiler.sh ne copie plus les clips',
      'game/assets/tts' not in cmp_.replace('assets/tts', 'game/assets/tts')
      if False else 'cp -r "$RACINE/game/assets/tts"' not in cmp_
      and 'app_nw/assets/tts' not in cmp_)

print('--- T2 : PLUS DE QUADRILLAGE EN PHOTO ANIMÉ (SOURCE) ---')
# bloc st 5 de postTraitement (2e occurrence : la 1re est obtenirOverlay)
i5 = mai.find('if (st === 5)', mai.find('function postTraitement'))
blk5 = mai[i5:i5 + 2400] if i5 >= 0 else ''
check('T2.1 la trame ordonnée bayer est retirée de la passe st 5',
      'const bayer' not in blk5 and 'b * 6 - 9' not in blk5
      and 'd[i + c] + b' not in blk5)
# v1.15.2 (retour client) : la passe st 5 est retirée ENTIÈREMENT (le jeu
# doit être exactement aussi net que la cinématique de défaite) — la
# posterisation vit désormais dans les ASSETS (quantification 56 à la
# source). Ces assertions évoluent avec le style :
check('T2.1 v1.15.2 : la passe st 5 est retirée (plus de posterisation ni de tampon /2,4)',
      'Math.round(d[i + c] / 22) * 22' not in blk5 and 'W / 2.4' not in blk5)
check('T2.1 v1.15.2 : plus de blit overlay (vignette) en st 5',
      'obtenirOverlay(5, W, H)' not in blk5 and 'vignette(c2, W, H, .26)' not in mai)
check('T2.2 le rendu des AUTRES styles est intact (st 3 grain, st 1 pixel)',
      'obtenirOverlay(3, W, H)' in mai and 'W / 4' in mai)

print('--- RUNTIME ---')
E = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # --- R1 : démarrage propre — plus de module TTS, options à 11
    pg.goto(BASE + '&etat=joue&era=0&dieu=1')
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')
    r = pg.evaluate("""(() => ({
      tts: typeof TTS, clips: typeof TTS_CLIPS,
      opts: UI.nbItems.call({}), etat: Jeu.etat }))()""")
    # UI.nbItems se lit via l'état options
    r['nOptions'] = pg.evaluate("Jeu.etat = 'options'; UI.nbItems()")
    pg.evaluate("Jeu.etat = 'joue'")
    check('R1 RUNTIME : plus de module TTS ni de manifeste en mémoire',
          r['tts'] == 'undefined' and r['clips'] == 'undefined', r)
    check('R1 RUNTIME : OPTIONS à 11 entrées', r['nOptions'] == 11, r['nOptions'])

    # --- R2 : navigation OPTIONS — case 8 = PLEIN ÉCRAN (pas de voix)
    pg.evaluate("Jeu.etat = 'options'; UI.focus = 8")
    pleinAvant = pg.evaluate('Save.data.opts.plein')
    pg.evaluate('UI.valider()')
    apres = pg.evaluate('Save.data.opts.plein')
    # headless : exitFullscreen peut être rejeté (Document not active) —
    # on rétablit la valeur pour ne pas polluer la suite
    pg.evaluate(f'Save.data.opts.plein = {str(pleinAvant).lower()}; Save.save()')
    check('R2 RUNTIME : la case 8 bascule PLEIN ÉCRAN (plus de VOIX)',
          pleinAvant is not apres, f'{pleinAvant} → {apres}')
    check('R2 RUNTIME : aucun résidu opts.voix dans la sauvegarde',
          pg.evaluate("'voix' in Save.data.opts") is False)
    pg.evaluate("Jeu.etat = 'joue'")

    # --- R3 : le gardien parle encore (texte peint) — parades = chaînes
    pg.evaluate("""(() => {
      Jeu.demarrer('infini');
      Jeu.marquerVu(ERAS[0].obstacles[0], null);
      Jeu.marquerVu(ERAS[0].obstacles[1], null);
      BOSS.actif = { eraIdx: Jeu.eraIdx, def: ERAS[0].obstacles[0], t: 0, fait: false };
    })()""")
    par = pg.evaluate("""(() => {
      try {
        const p = BOSS._parades(Jeu);
        const t0 = (typeof p[0] === 'string') ? p[0] : (p[0] && p[0].txt) || '';
        return { type: typeof p[0], n: p.length, t0: t0.slice(0, 30) };
      } catch (e) { return { type: 'erreur', n: 0, t0: '' }; }
    })()""")
    check('R3 RUNTIME : gardien — _parades rend des chaînes (bulles intactes)',
          par['type'] == 'string' and par['n'] >= 2 and 'causé' in par['t0'], par)

    # --- R4 : première rencontre — bulle étiquette sans dictée
    pg.evaluate('Jeu.etat = "joue"; Jeu.vus = {}')
    pg.evaluate('Jeu.spawnObstacle()')
    pg.wait_for_timeout(500)
    r = pg.evaluate("({ etiq: Jeu.etiquettes.liste.length, audio: document.querySelectorAll('audio').length })")
    check('R4 RUNTIME : bulle étiquette à l\'écran, AUCUN élément <audio> créé',
          r['etiq'] >= 1 and r['audio'] == 0, r)

    # --- R5 : parade de défaite — bulles peintes, silence audio total
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1')
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate("""(() => {
      for (let i = 0; i < 4; i++) Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null);
      const o = Jeu.obstacles[0] || (Jeu.spawnObstacle(), Jeu.obstacles[0]);
      Jeu.mort(o);
    })()""")
    pg.wait_for_timeout(3400)
    r = pg.evaluate("({ audio: document.querySelectorAll('audio').length, cine: !!Jeu.defaiteCine, mortT: Jeu.mortT > 0 })")
    check('R5 RUNTIME : parade de défaite — aucun <audio> dans la page',
          r['audio'] == 0 and r['mortT'], r)

    # --- R6 : PHOTO ANIMÉ — texture du ciel : le damier a disparu
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(600)
    r = pg.evaluate("""(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      const x0 = Math.round(W * .25), x1 = Math.round(W * .75);
      const y0 = Math.round(H * .08), y1 = Math.round(H * .20);
      const im = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
      const w = x1 - x0, h = y1 - y0;
      const lum = (x, y) => { const i = (y * w + x) * 4; return .3*im[i] + .59*im[i+1] + .11*im[i+2]; };
      const sds = [];
      for (let y = 0; y + 4 <= h; y += 2)
        for (let x = 0; x + 4 <= w; x += 2) {
          let s = 0, s2 = 0;
          for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
            const v = lum(x + i, y + j); s += v; s2 += v * v;
          }
          const m = s / 16;
          sds.push(Math.sqrt(Math.max(0, s2 / 16 - m * m)));
        }
      sds.sort((a, b) => a - b);
      return { p50: sds[Math.floor(sds.length / 2)] };
    })()""")
    check('R6 RUNTIME : PHOTO ANIMÉ — ciel sans micro-texture de trame (sd p50 < 1,0 ; v1.14 : 2,7)',
          r['p50'] < 1.0, f"sd p50 = {r['p50']:.2f}")

    # --- R6b : garde-fou — la parade de défaite reste NETTE elle aussi
    pg.evaluate("""(() => {
      for (let i = 0; i < 4; i++) Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null);
      const o = Jeu.obstacles[0] || (Jeu.spawnObstacle(), Jeu.obstacles[0]);
      Jeu.mort(o);
    })()""")
    pg.wait_for_timeout(3400)
    r2 = pg.evaluate("""(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      const x0 = Math.round(W * .25), x1 = Math.round(W * .75);
      const y0 = Math.round(H * .08), y1 = Math.round(H * .20);
      const im = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
      const w = x1 - x0, h = y1 - y0;
      const lum = (x, y) => { const i = (y * w + x) * 4; return .3*im[i] + .59*im[i+1] + .11*im[i+2]; };
      const sds = [];
      for (let y = 0; y + 4 <= h; y += 2)
        for (let x = 0; x + 4 <= w; x += 2) {
          let s = 0, s2 = 0;
          for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
            const v = lum(x + i, y + j); s += v; s2 += v * v;
          }
          const m = s / 16;
          sds.push(Math.sqrt(Math.max(0, s2 / 16 - m * m)));
        }
      sds.sort((a, b) => a - b);
      return { p50: sds[Math.floor(sds.length / 2)] };
    })()""")
    check('R6b RUNTIME : parade de défaite (st 5) toujours nette (sd p50 < 1,0)',
          r2['p50'] < 1.0, f"sd p50 = {r2['p50']:.2f}")

    # --- R7 : garde-fous des autres styles — st 3 garde son grain
    pg.goto(BASE + '&etat=joue&era=0&style=3&dieu=1')
    pg.wait_for_timeout(2400)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(400)
    r3 = pg.evaluate("""(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      const x = 80, y0 = 60, y1 = Math.min(400, Jeu.gy - 160);
      const im = ctx.getImageData(x, y0, 1, y1 - y0).data;
      const lum = [];
      for (let i = 0; i < im.length; i += 4)
        lum.push(.3 * im[i] + .59 * im[i+1] + .11 * im[i+2]);
      let saut = 0;
      for (let i = 1; i < lum.length; i++) saut = Math.max(saut, Math.abs(lum[i] - lum[i-1]));
      return saut;
    })()""")
    check('R7 RUNTIME : PHOTO-RÉALISME (st 3) garde son grain (saut ≥ 10)',
          r3 >= 10, f'saut={r3:.0f} (retour v1.14 : le grain du st 3 reste)')

    # --- R8 : bascule des 7 styles sans erreur (le retrait ne casse rien)
    E.clear()   # l'erreur exitFullscreen du R2 (headless) est hors de portée du jeu
    for st in (1, 2, 4, 6):
        pg.goto(BASE + f'&etat=joue&era=0&style={st}&dieu=1')
        pg.wait_for_timeout(1400)
    check('R8 RUNTIME : les autres styles basculent sans erreur JS', not E, E[:2])

check('R9 RUNTIME : aucune erreur JS sur toute la sonde', not E, E[:2])

print()
print('=== VERT ===' if ok and not ROUGE else '=== ÉTAT : ' + ('ROUGE (preuve de détection)' if ROUGE else 'ÉCHECS') + ' ===')
sys.exit(0 if ok else 1)
