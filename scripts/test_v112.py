#!/usr/bin/env python3
"""DINOCHRONO v1.12 — suite fonctionnelle des 3 correctifs client.
1. TABLEAU LUMINEUX APRÈS ÉCHEC : plus de voile sombre sur la parade de
   défaite — la scène de l'époque garde ses couleurs vives, même si la
   mort a eu lieu de nuit.
2. PARADE DES VAINQUEURS PLUS LENTE : durée dynamique (~3 s de lecture
   par bulle), toujours skippable d'un tap.
3. GAGS PREMIUM EN COURSE INFINIE : 1 GAG INTERACTIF garanti par tableau
   (interagit directement avec le dino) + 2 EASTER EGGS rares (~45 %)
   et voyants (halo doré, fanion « GAG ! », échelle ×1,45) ; le tapis
   de jour disparaît, le folklore nocturne v1.11 reste.
Doit finir par : TOUS LES TESTS PASSENT"""
import sys
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html'
ok = True


def check(lib, cond, info=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + lib + (('  — ' + str(info)) if info != cond else ''))
    if not cond:
        ok = False


LUM_CIEL_JS = """(() => {
  const cv = Jeu.canvas, dpr = Jeu.dpr, ctx = cv.getContext('2d');
  const W = Jeu.W * dpr, H = Jeu.H * dpr;
  const im = ctx.getImageData(Math.round(W*.30), Math.round(H*.03), Math.round(W*.40), Math.round(H*.10)).data;
  let s = 0, n = 0;
  for (let i = 0; i < im.length; i += 4*97) { s += im[i]*.3+im[i+1]*.59+im[i+2]*.11; n++; }
  return Math.round(s/Math.max(1,n));
})()"""

FPS_JS = """(() => new Promise(res => {
    const t0 = performance.now(); let n = 0;
    const loop = () => { n++; if (performance.now() - t0 > 2000) res(Math.round(n / 2)); else requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
}))()"""


with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    errs = []

    def nouvelle(dl=False):
        errs.clear()
        ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1, accept_downloads=dl)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        return ctx, pg

    # ============ 1. TABLEAU LUMINEUX APRÈS ÉCHEC (fin du voile) ============
    # 1a. mort de JOUR (3D délire, tableau 1) : la parade reste VIVE
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&mode3d=1&style=6&era=0')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(700)
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(2600)   # la parade tourne (mortT ~2.6+0.85)
    lum = pg.evaluate(LUM_CIEL_JS)
    check('LUMINEUX : parade de défaite SANS voile sombre (ciel vif, mort de jour)', lum >= 150, lum)
    ctx.close()

    # 1b. mort de NUIT : la parade repeint l'époque en palette JOUR
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&mode3d=1&style=6&era=0')
    pg.wait_for_timeout(2200)
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate("Jeu.cycleT = 96 * 0.62")   # nuit profonde
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(2600)
    lum = pg.evaluate(LUM_CIEL_JS)
    check('LUMINEUX : parade éclairée même après une mort de NUIT (palette jour)', lum >= 150, lum)
    # 1c. le rejouer reste lumineux (non-régression, cf. sonde dédiée)
    pg.evaluate("Jeu.defaiteCine.fini = true")
    pg.wait_for_timeout(700)
    pg.evaluate("UI.tap()")
    pg.wait_for_timeout(1400)
    lum2 = pg.evaluate(LUM_CIEL_JS)
    check('LUMINEUX : rejouer le tableau reste une matinée claire', lum2 >= 150, lum2)
    check('LUMINEUX : aucune erreur JS sur le flux échec → parade → rejouer', not errs, errs[:2])
    ctx.close()

    # ============ 2. PARADE DES VAINQUEURS PLUS LENTE ============
    # 2a. la durée est DYNAMIQUE et assez longue pour LIRE
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(500)
    for i in range(5):
        pg.evaluate(f"Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[{i}], null)")
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    r = pg.evaluate("""(() => {
      const c = Jeu.defaiteCine; if (!c) return null;
      const n = c.liste.length, s = Jeu.s, W = Jeu.W;
      const esp = Math.max(230 * s, (W - W * .34) / Math.max(1, n - 1));
      const voyage = W + 320 * s + (n - 1) * esp - W * .1;
      const vx = voyage / (c.duree - .8);
      const lisible = (W - 340 * s) / vx;   /* largeur de la zone lisible / vitesse */
      return { n, duree: +c.duree.toFixed(2), lisible: +lisible.toFixed(2), vx: Math.round(vx) };
    })()""")
    check('PARADE : se construit avec les obstacles croisés', r and r['n'] >= 1, r)
    check('PARADE : durée dynamique ≥ 6 s (au lieu de 5,4 fixes)', r and r['duree'] >= 6, r)
    check('PARADE : ~4,5 s de LECTURE par bulle (retour client, ex ~2,7 s)', r and 4 <= r['lisible'] <= 6, r)
    # 2b. 6 figurants → parade en conséquence (~11 s)
    check('PARADE : 6 figurants → défilé long et lisible (duree ≥ 9 s)', r['n'] >= 5 and r['duree'] >= 9 and r['duree'] <= 15, r)
    # 2c. toujours skippable
    pg.evaluate("UI.tap()")
    pg.wait_for_timeout(200)
    r = pg.evaluate("({fini: Jeu.defaiteCine && Jeu.defaiteCine.fini, etat: Jeu.etat})")
    check('PARADE : skippable d\'un tap (non-régression)', r['fini'] is True and r['etat'] == 'mort', r)
    check('PARADE : rendu sans pageerror', not errs, errs[:2])
    ctx.close()

    # 2d. JEU ORIGINAL : toujours aucune parade (non-régression v1.11)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&original=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(1200)
    r = pg.evaluate("({cine: Jeu.defaiteCine})")
    check('PARADE : JEU ORIGINAL épuré — aucune parade', r['cine'] is None, r)
    ctx.close()

    # ============ 3. GAGS PREMIUM (course infinie) ============
    # 3a. mode tableau : AUCUN événement gag (interdit hors course infinie)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=0')
    pg.wait_for_timeout(3500)
    r = pg.evaluate("({plan: GAGS._plan, it: GAGS._dbgIt || 0, egg: GAGS._dbgEgg || 0})")
    check('GAGS : aucun événement en mode tableau (plan vide, rien déclenché)', r['plan'] is None and r['it'] == 0 and r['egg'] == 0, r)
    ctx.close()

    # 3b. course infinie : un plan par époque (1 interactif garanti + 0-2 eggs)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(900)
    r = pg.evaluate("""(() => {
      const p = GAGS._plan; if (!p) return null;
      const debut = Math.floor(p.interact.dist / 2600) * 2600;
      const eggs = p.eggs.map(e => e.dist - debut);
      return { era: p.eraIdx, interact: p.interact.dist - debut,
               eggs, bornes: eggs.every(d => d >= 450 && d <= 1650),
               interactDansEpoque: p.interact.dist - debut >= 320 && p.interact.dist - debut <= 1450 };
    })()""")
    check('GAGS : le plan de l\'époque se construit (1 interactif garanti)', r and r['interactDansEpoque'], r)
    check('GAGS : 0 à 2 easter eggs tirés (~45 % chacun), dans l\'époque', r and len(r['eggs']) <= 2 and r['bornes'], r)

    # 3c. l'interactif : 1 SEULE fois par tableau — et il est DESSINÉ
    pg.evaluate("Jeu.dist = Math.max(Jeu.dist, GAGS._plan.interact.dist + 5)")
    pg.wait_for_timeout(1100)
    r1 = pg.evaluate("({it: GAGS._dbgIt||0, dessin: GAGS._dbgItDessin||0, actifs: GAGS._actifs.map(a=>a.type)})")
    pg.evaluate("Jeu.dist = GAGS._plan.interact.dist + 300")   # on repousse dans la MÊME époque
    pg.wait_for_timeout(1500)
    r2 = pg.evaluate("({it: GAGS._dbgIt||0, dist: Math.floor(Jeu.dist)})")
    check('GAGS : l\'interactif se déclenche (sonde + rendu au-dessus du dino)', r1['it'] == 1 and r1['dessin'] > 30 and 'it' in r1['actifs'], (r1, r2['dist']))
    check('GAGS : 1 FOIS PAR TABLEAU seulement (pas de second tir dans l\'époque)', r2['it'] == 1, r2)
    check('GAGS : interactif sans aucune erreur JS', not errs, errs[:2])
    ctx.close()

    # 3d. changement d'époque : nouveau plan, l'interactif POUR CHAQUE époque
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.dist = GAGS._plan.interact.dist + 5")   # époque 1 : interactif
    pg.wait_for_timeout(1100)
    pg.evaluate("Jeu.dist = 2650")                          # époque suivante (2 : ÉGYPTE)
    pg.wait_for_timeout(2600)                               # transition ~2,6 s + marge
    r = pg.evaluate("""(() => {
      const p = GAGS._plan; if (!p) return null;
      return { era: p.eraIdx, itFait: p.interact && p.interact.fait, dbgIt: GAGS._dbgIt||0,
               actifs: GAGS._actifs.map(a=>a.type), dist: Math.floor(Jeu.dist) };
    })()""")
    check('GAGS : le plan se RE-ébauche à chaque époque traversée', r and r['era'] == 1, r)
    check('GAGS : l\'interactif de la 2e époque attend son tour (1 par tableau)', r and r['itFait'] is False and r['dbgIt'] == 1, r)
    pg.evaluate("Jeu.dist = Math.max(Jeu.dist, (GAGS._plan && GAGS._plan.interact ? GAGS._plan.interact.dist : 0) + 5)")
    pg.wait_for_timeout(1100)
    r = pg.evaluate("({dbgIt: GAGS._dbgIt||0, dessin: GAGS._dbgItDessin||0})")
    check('GAGS : 2e époque → son interactif aussi (sonde cumulée = 2)', r['dbgIt'] == 2 and r['dessin'] > 30, r)
    check('GAGS : traversée d\'époque sans pageerror', not errs, errs[:2])
    ctx.close()

    # 3e. l'époque JEU ORIGINAL (dans la rotation infinie) : pas de gag
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2200)
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate("Jeu.dist = 26100")   # époque 11 = JEU ORIGINAL
    pg.wait_for_timeout(3200)
    r = pg.evaluate("""(() => {
      const p = GAGS._plan;
      return { era: Jeu.eraIdx, id: Jeu.era.id,
               sansIt: !p || !p.interact, sansEggs: !p || p.eggs.length === 0,
               dbg2d: GAGS._dbg2d||0 };
    })()""")
    check('GAGS : l\'époque JEU ORIGINAL reste épurée (aucun événement planifié)', r['id'] == 'original' and r['sansIt'] and r['sansEggs'], r)
    ctx.close()

    # 3f. le tapis de JOUR disparaît (place aux événements) ; la NUIT garde son folklore
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(600)
    r = pg.evaluate("({listeJour: GAGS._liste(5, Jeu), nuit: Jeu.nuit})")
    check('GAGS : plus de tapis de jour (_liste → null le jour)', r['nuit'] < .5 and r['listeJour'] is None, r)
    pg.evaluate("Jeu.cycleT = 64 * 0.62")   # nuit en course infinie (cycle 64 s)
    pg.wait_for_timeout(1400)
    r = pg.evaluate("({nuit: +Jeu.nuit.toFixed(2), listeNuit: !!GAGS._liste(5, Jeu), dbgNuit: GAGS._dbgNuit2d||0})")
    check('GAGS : le folklore NOCTURNE v1.11 défile toujours (non-régression)', r['nuit'] >= .5 and r['listeNuit'] and r['dbgNuit'] > 0, r)
    ctx.close()

    # 3g. easter egg « vedette » : se déclenche, se dessine, puis S'EN VA
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(900)
    r = pg.evaluate("""(() => {
      /* on force le tir des DEUX eggs de l'époque pour la licence de test */
      const p = GAGS._plan;
      p.eggs.length = 0;
      p.eggs.push({ idx: 0, dist: Jeu.dist + 20, fait: false });
      p.eggs.push({ idx: 1, dist: Jeu.dist + 50, fait: false });
      return { n: p.eggs.length };
    })()""")
    pg.wait_for_timeout(1800)
    r1 = pg.evaluate("({egg: GAGS._dbgEgg||0, actifs: GAGS._actifs.map(a=>a.type)})")
    # une fois passés hors écran, ils s'en vont (départ forcé, sinon ~12 s d'écran)
    pg.evaluate("GAGS._actifs.forEach(a => { if (a.type === 'egg') a.x = -700 * Jeu.s; })")
    pg.wait_for_timeout(500)
    r2 = pg.evaluate("({actifs: GAGS._actifs.filter(a=>a.type==='egg').length})")
    check('GAGS : les 2 easter eggs « vedette » se déclenchent (halo + fanion)', r1['egg'] >= 2 and 'egg' in r1['actifs'], r1)
    check('GAGS : les easter eggs repartent après leur passage (temporaires)', r2['actifs'] == 0, r2)
    check('GAGS : easter eggs sans pageerror', not errs, errs[:2])
    ctx.close()

    # 3h. interactif en course 3D (vue écluse du client)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&style=6&mode3d=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.dist = Math.max(Jeu.dist, GAGS._plan.interact.dist + 5)")
    pg.wait_for_timeout(1200)
    r = pg.evaluate("({it: GAGS._dbgIt||0, dessin: GAGS._dbgItDessin||0})")
    check('GAGS : interactif dessiné en 3D aussi (ancré sur le dino)', r['it'] == 1 and r['dessin'] > 30, r)
    fps = pg.evaluate(FPS_JS)
    check('FPS : course infinie 3D délire avec gags active (≥50 fps)', fps >= 50, fps)
    check('GAGS : 3D sans pageerror', not errs, errs[:2])
    ctx.close()

    # 3i. la parade de défaite ne dessine plus PAR-DESSUS les gags figés :
    # après la mort pendant un interactif, la parade couvre l'écran (sans résidu)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(900)
    pg.evaluate("Jeu.dist = Math.max(Jeu.dist, GAGS._plan.interact.dist + 5)")
    pg.wait_for_timeout(900)   # l'interactif est en plein milieu
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(2400)
    lum = pg.evaluate(LUM_CIEL_JS)
    check('COHÉSION : mort pendant un interactif → parade propre et lumineuse', lum >= 150 and not errs, (lum, errs[:1]))
    ctx.close()

    # 3j. intégrité : gags purement cosmétiques (aucune clé de triche, records intacts)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    r = pg.evaluate("""(() => {
      const avant = Save.data.infiniRecord || 0;
      GAGS._actifs.push({ type: 'it', eraIdx: Jeu.eraIdx, t: 0, duree: 6 });
      return { triche: CHEATS.triche(), record: avant };
    })()""")
    pg.wait_for_timeout(2500)
    r2 = pg.evaluate("({record: Save.data.infiniRecord || 0, dbgDessin: GAGS._dbgItDessin||0})")
    check('INTÉGRITÉ : les gags n\'activent AUCUNE triche (records/succès valides)', r['triche'] is False, r)
    check('INTÉGRITÉ : les gags ne touchent NI les records NI la sauvegarde', r2['record'] == r['record'], (r, r2))
    ctx.close()

    # 3k. le son du gag + l'i18n FR/EN des nouveaux textes
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?lang=en&etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2200)
    r = pg.evaluate("""(() => ({
      gag: typeof Au.gag === 'function',
      plop: T('PLOP !'), conforme: T('CONFORME'), gagne: T('GAGNÉ !'),
      refuse: T('REFUSÉ !'), tada: T('TA-DA !'), manqe: T('MANQUÉ !'),
      fanion: T('GAG !'), cli: T('CLIC !'), toc: T('TOC !'), cling: T('CLING !'),
      triomphe: T('IO TRIOMPHE !'),
    }))()""")
    check('AUDIO : le « boing » du gag existe (Au.gag, distinct du gameplay)', r['gag'], r)
    check('I18N : EN complet des onomatopées v1.12', r['plop'] == 'SPLAT!' and r['conforme'] == 'PASSED'
          and r['gagne'] == 'WINNER!' and r['refuse'] == 'REFUSED!' and r['tada'] == 'TA-DAA!'
          and r['manqe'] == 'MISSED!' and r['fanion'] == 'GAG!' and r['cli'] == 'CLICK!'
          and r['toc'] == 'THUNK!' and r['cling'] == 'DING!' and r['triomphe'] == 'IO TRIUMPH!', r)
    ctx.close()

    browser.close()

print()
print('TOUS LES TESTS PASSENT' if ok else '*** DES TESTS ÉCHOUENT ***')
sys.exit(0 if ok else 1)
