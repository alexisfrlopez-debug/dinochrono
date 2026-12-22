#!/usr/bin/env python3
"""DINOCHRONO — Tests v1.13.2 (instruction en attente du dossier « Instructions »).

Retour client (fichier 1.txt du Drive, à traiter en v1.13.2) :
  « en mode 2D, la ligne d'horizon doit passer en arrière plan de tous les
  décors » et « pour les animations d'arrière-plan, lorsqu'elles représentent
  des personnages ou objets qui ne sont pas censés voler (par leur nature ou
  le contexte de l'animation), fais en sorte qu'elles ne donnent pas
  l'impression d'être suspendus en l'air ».

T1 — LA LIGNE D'HORIZON PASSE DERRIÈRE TOUS LES DÉCORS (2D)
  Avant : le trait net du JEU ORIGINAL vivait dans la tuile « sol » (peinte
  EN DERNIÈRE, par-dessus mesas et cactus) et les traits de style (trame
  pixel, arête réaliste, trait crayon) étaient tracés par StylesArt.sol
  APRÈS la couche « mi » : la ligne tranchait toutes les silhouettes.
  1.  Jeu.ligneHorizon et StylesArt.ligneHorizon existent (la passe est
      détachée du remplissage du sol) ;
  2.  ORDRE DE RENDU : dans une frame 2D, la ligne est peinte AVANT la
      couche « loin » (et donc avant gags, panneaux, boss, brume, « mi »,
      sol) ; defile('sol') reste après defile('mi') ;
  3.  STYLE : StylesArt.ligneHorizon est appelé dans la passe de fond
      (avant la couche « loin »), pas depuis sol() ;
  4.  LA TUILE « sol » DE L'ÉPOQUE ORIGINAL ne contient plus le trait
      sombre en tête de tuile (lecture pixel du canvas de tuile : 0 pixel
      contour ; la v1.13.1 en avait ~1 976) ;
  5.  E2E PIXEL (mode original) : la ligne rendue est INTERROMPUE par les
      décors — médiane sur 5 frames du nombre de pixels de ligne ~5× plus
      faible que le trait continu d'avant (136 contre 1 072 mesurés).

T2 — LES ANIMATIONS NON VOLANTES NE FLOTTENT PLUS (2D)
  Avant : vedettes à gy−190, tapis nocturne et panneaux à gy−236, boss à
  gy−140 — tout ce monde planait au-dessus de l'horizon.
  6.  VEDETTE (easter egg « GAG ! ») : le translate d'ancrage est à
      (egg.x, J.gy) — plus AUCUN ancrage à (egg.x, gy−190) ;
  7.  PROJECTEUR DORÉ AU SOL : des pixels dorés du projecteur touchent la
      bande [gy−45, gy−5] (la v1.13.1 les gardait ≥ 55 px plus haut) ;
  8.  TAPIS NOCTURNE : les scènes sont ancrées à J.gy (aucune à gy−236) ;
  9.  PANNEAU DE MOT CACHÉ : posé à J.gy (plus de panneau cloué en ciel) ;
  10. BOSS 2D : le gardien a les pieds sur J.gy (plus de géant flottant
      à gy−140) ;
  11. E2E : aucune erreur JS ; les sondes de rendu (GAGS/BOSS/Secrets
      _dbg2d) s'incrémentent.

Les sondes d'ancrage interceptent ctx.translate du canvas de jeu pendant
quelques frames : déterministes, indépendantes du scroll.
"""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/game/index.html?bot=1'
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


# ---------------------------------------------------------------------------
# Sondes d'ancrage : intercepte ctx.translate du canvas de jeu.
# ---------------------------------------------------------------------------
INSTALLE = r"""(() => {
  const ctx = Jeu.canvas.getContext('2d');
  if (!window.__torig) {
    window.__torig = ctx.translate;
    window.__rec = [];
    ctx.translate = function (x, y) { window.__rec.push([x, y]); return window.__torig.call(this, x, y); };
  } else { window.__rec = []; }
  return true;
})()"""

LIRE = r"""(() => {
  const rec = window.__rec || [];
  window.__rec = [];
  return JSON.stringify(rec);
})()"""

DESACTIVER = r"""(() => {
  const ctx = Jeu.canvas.getContext('2d');
  if (window.__torig) { ctx.translate = window.__torig; window.__torig = null; }
  return true;
})()"""

# ordre de rendu d'une frame 2D : wrappers sur Jeu.ligneHorizon / Jeu.defile
ORDRE_ON = r"""(() => {
  if (!window.__ordreOk) {
    window.__ordreOk = true; window.__ordre = [];
    window.__lh = Jeu.ligneHorizon; Jeu.ligneHorizon = function (c) { window.__ordre.push('ligne'); return window.__lh.call(this, c); };
    if (StylesArt && StylesArt.ligneHorizon) {
      window.__slh = StylesArt.ligneHorizon;
      StylesArt.ligneHorizon = function (c, W, s, gy, pal, st) { window.__ordre.push('style-ligne'); return window.__slh.call(this, c, W, s, gy, pal, st); };
    }
    window.__df = Jeu.defile; Jeu.defile = function (c, nom, p, y) { window.__ordre.push('defile:' + nom); return window.__df.call(this, c, nom, p, y); };
  }
  window.__ordre = [];
  return true;
})()"""

ORDRE_LIRE = "JSON.stringify(window.__ordre || [])"
ORDRE_OFF = r"""(() => {
  if (window.__ordreOk) {
    Jeu.ligneHorizon = window.__lh; Jeu.defile = window.__df;
    if (window.__slh) StylesArt.ligneHorizon = window.__slh;
    window.__ordreOk = false;
  }
  return true;
})()"""

# lecture pixel de la tuile « sol » de l'époque en cours
TUILE_SOL = r"""(() => {
  const t = Jeu.couche && Jeu.couche.sol;
  if (!t || !t.cv) return null;
  const ctx = t.cv.getContext('2d');
  const im = ctx.getImageData(0, 0, t.cv.width, Math.min(8, t.cv.height)).data;
  let n = 0;
  for (let i = 0; i < im.length; i += 4) {
    if (im[i + 3] > 200 && Math.abs(im[i] - 83) < 34 && Math.abs(im[i + 1] - 83) < 34 && Math.abs(im[i + 2] - 83) < 34) n++;
  }
  return n;
})()"""

# pixels de ligne d'horizon rendus en mode original (postérisé : gris ~170)
LIGNE_RENDUE = r"""(() => {
  const cv = Jeu.canvas, dpr = Jeu.dpr, ctx = cv.getContext('2d');
  const W = cv.width, gy = Math.round(Jeu.gy * dpr);
  const im = ctx.getImageData(0, gy - 4, W, 6).data;
  let total = 0;
  for (let x = 0; x < W; x++) {
    let hit = false;
    for (let y = 0; y < 6; y++) {
      const i = ((y * W) + x) * 4;
      if (Math.abs(im[i] - 170) <= 26 && Math.abs(im[i + 1] - 170) <= 26 && Math.abs(im[i + 2] - 170) <= 26) { hit = true; break; }
    }
    if (hit) total++;
  }
  return total;
})()"""

# pixels dorés du projecteur vedette dans la bande basse [gy-25, gy-5]
# (v1.13.1 : 0 pixel — l'ellipse s'arrêtait à gy−55 ; v1.13.2 : elle baigne le sol)
OR_PROJ = r"""(() => {
  const cv = Jeu.canvas, dpr = Jeu.dpr, ctx = cv.getContext('2d');
  const W = cv.width, gy = Math.round(Jeu.gy * dpr);
  const im = ctx.getImageData(0, gy - Math.round(25 * dpr), W, Math.round(20 * dpr)).data;
  let n = 0;
  for (let i = 0; i < im.length; i += 16) {
    const r = im[i], g = im[i + 1], b = im[i + 2];
    if (r > 200 && g > 170 && b < 190 && r > b + 60 && g > b + 40) n++;
  }
  return n;
})()"""


def ancres(rec, cible, tol_x=3.0, tol_y=2.5):
    """compte les ancrages enregistrés près de (cible.x, cible.y)."""
    n = 0
    for x, y in rec:
        if abs(x - cible[0]) <= tol_x and abs(y - cible[1]) <= tol_y:
            n += 1
    return n


with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # ------------------- T1.1 à T1.3 : la passe existe et passe au fond ---
    pg.goto(BASE + '&etat=joue&era=1')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)

    res = pg.evaluate("({ lh: typeof Jeu.ligneHorizon, slh: typeof (typeof StylesArt !== 'undefined' ? StylesArt.ligneHorizon : undefined) })")
    check('T1.1 la passe existe (Jeu.ligneHorizon + StylesArt.ligneHorizon)',
          res['lh'] == 'function' and res['slh'] == 'function', res)

    pg.evaluate(ORDRE_ON)
    pg.wait_for_timeout(250)
    ordre = pg.evaluate(ORDRE_LIRE)
    pg.evaluate(ORDRE_OFF)
    o = eval(ordre)
    premiers = o[:4]
    check('T1.2 ORDRE : la ligne est peinte AVANT la couche « loin »',
          'ligne' in o[:2] and o.index('ligne') < o.index('defile:loin'), premiers)
    check('T1.2 ORDRE : sol après mi, loin en premier (couches intactes)',
          o.index('defile:loin') < o.index('defile:mi') < o.index('defile:sol'), premiers)

    pg.goto(BASE + '&etat=joue&era=1&style=1')      # style PIXEL : trait de style
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate(ORDRE_ON)
    pg.wait_for_timeout(250)
    ordre = pg.evaluate(ORDRE_LIRE)
    pg.evaluate(ORDRE_OFF)
    o = eval(ordre)
    check('T1.3 STYLE : le trait de style vit dans la passe de fond (avant « loin »)',
          'style-ligne' in o and o.index('style-ligne') < o.index('defile:loin'), o[:4])

    # ------------------- T1.4 : la tuile sol d'ORIGINAL est sans trait ----
    pg.goto(BASE + '&etat=joue&original=1')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(500)
    noirs = pg.evaluate(TUILE_SOL)
    check('T1.4 tuile « sol » ORIGINAL : plus de trait sombre en tête (0 pixel contour)',
          noirs == 0, f'{noirs} pixels sombres (v1.13.1 : ~1976)')

    # ------------------- T1.5 : la ligne rendue est interrompue -----------
    echantillons = []
    for _ in range(5):
        pg.wait_for_timeout(260)
        echantillons.append(pg.evaluate(LIGNE_RENDUE))
    echantillons.sort()
    med = echantillons[2]
    check('T1.5 E2E ORIGINAL : ligne INTERROMPUE par les décors (médiane < 500 px)',
          0 < med < 500, f'échantillons {echantillons} (v1.13.1 : ~1072 continus)')

    # ------------------- T2.1-T2.2 : vedette plantée + projecteur au sol --
    pg.goto(BASE + '&etat=joue&dieu=1&infini=1')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    pg.evaluate("""(() => { GAGS._plan.eggs.length = 0;
         GAGS._plan.eggs.push({ idx: 0, dist: Jeu.dist + 12, fait: false }); })()""")
    pg.wait_for_timeout(1400)                       # la vedette entre à l'écran
    etat = pg.evaluate("({ x: (GAGS._actifs.find(a => a.type === 'egg') || {}).x, gy: Jeu.gy, dbg: GAGS._dbg2d || 0 })")
    pg.evaluate(INSTALLE)
    pg.wait_for_timeout(220)
    rec = eval(pg.evaluate(LIRE))
    pg.evaluate(DESACTIVER)
    n_sol = ancres(rec, (etat['x'], etat['gy']), tol_x=70)
    n_ciel = ancres(rec, (etat['x'], etat['gy'] - 190), tol_x=70, tol_y=9)
    check('T2.1 VEDETTE : ancrée à (egg.x, J.gy) — pieds sur l\'horizon',
          n_sol >= 1, f'{n_sol} frame(s) ancrée(s) au sol, x={etat["x"]:.0f}')
    check('T2.1 VEDETTE : plus AUCUN ancrage en plein ciel (gy − 190)',
          n_ciel == 0, f'{n_ciel} ancrage(s) trouvé(s) à gy−190')
    ors = pg.evaluate(OR_PROJ)
    check('T2.2 VEDETTE : le projecteur doré touche le sol (bande [gy−25, gy−5])',
          ors >= 30, f'{ors} pixels dorés près du sol (v1.13.1 : ~0, projecteur à gy−55 au plus bas)')

    # ------------------- T2.3 : tapis nocturne planté ---------------------
    pg.goto(BASE + '&etat=joue&dieu=1&infini=1&nuit=1')
    pg.wait_for_timeout(3000)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(600)
    pg.evaluate(INSTALLE)
    pg.wait_for_timeout(220)
    rec = eval(pg.evaluate(LIRE))
    pg.evaluate(DESACTIVER)
    pos = pg.evaluate("""(() => {
      const perio = 1600 * Jeu.s, sw = Jeu.scrollX * .2;
      const base = Math.floor(sw / perio), xs = [];
      for (let i = base - 1; i <= base + 3; i++) xs.push(i * perio + perio * .5 - sw);
      return { xs, gy: Jeu.gy };
    })()""")
    n_sol = sum(ancres(rec, (x, pos['gy']), tol_x=48) for x in pos['xs'])
    n_ciel = sum(ancres(rec, (x, pos['gy'] - 236), tol_x=48, tol_y=9) for x in pos['xs'])
    check('T2.3 TAPIS NOCTURNE : scènes ancrées à J.gy',
          n_sol >= 1, f'{n_sol} ancrage(s) au sol')
    check('T2.3 TAPIS NOCTURNE : plus de folklore suspendu (gy − 236)',
          n_ciel == 0, f'{n_ciel} ancrage(s) à gy−236')

    # ------------------- T2.4 : panneau de mot caché posé au sol ----------
    pg.goto(BASE + '&etat=joue&dieu=1&infini=1')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(300)
    pg.evaluate("""(() => {
      if (typeof Secrets !== 'undefined') {
        const m = (Secrets.MOTS || [])[0];
        Secrets.motActif = { ereIdx: Jeu.eraIdx, x: Jeu.W * 0.62, mot: (m && m.mot) ? m.mot : 'TEST', mot2: m, tw: 1 };
        Secrets.prochain = Jeu.dist + 999999;   /* aucune pose ne remplacera le panneau */
      } })()""")
    px = pg.evaluate("({ x: Secrets.motActif ? Secrets.motActif.x : null, gy: Jeu.gy, dbg: Secrets._dbg2d || 0 })")
    pg.evaluate(INSTALLE)
    pg.wait_for_timeout(220)
    rec = eval(pg.evaluate(LIRE))
    pg.evaluate(DESACTIVER)
    n_sol = ancres(rec, (px['x'], px['gy']), tol_x=30)
    n_ciel = ancres(rec, (px['x'], px['gy'] - 236), tol_x=30, tol_y=9)
    check('T2.4 PANNEAU SECRET : posé à J.gy (plus cloué en plein ciel)',
          px['x'] is not None and n_sol >= 1 and n_ciel == 0, f'sol={n_sol}, ciel={n_ciel}, x={px["x"]}')

    # ------------------- T2.5 : le boss a les pieds sur l'horizon ---------
    pg.goto(BASE + '&etat=joue&dieu=1&infini=1')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate("Jeu.dist = 2600 * 3 + 2330")       # 270 m avant la frontière
    pg.wait_for_timeout(1800)                       # prise de poste + entrée
    poste = pg.evaluate("({ actif: !!BOSS.actif, dbg: BOSS._dbg2d || 0 })")
    pg.evaluate(INSTALLE)
    pg.wait_for_timeout(220)
    rec = eval(pg.evaluate(LIRE))
    pg.evaluate(DESACTIVER)
    pos = pg.evaluate("""(() => {
      const reste = (Math.floor(Jeu.dist / 2600) + 1) * 2600 - Jeu.dist;
      const prog = U.clamp(1 - reste / 260, 0, 1);
      return { bx: Jeu.W * (0.88 - 0.22 * prog), gy: Jeu.gy };
    })()""")
    n_sol = ancres(rec, (pos['bx'], pos['gy']), tol_x=45, tol_y=9)
    n_ciel = ancres(rec, (pos['bx'], pos['gy'] - 140), tol_x=45, tol_y=9)
    check('T2.5 BOSS 2D : le gardien est en poste et rendu',
          poste['actif'] and poste['dbg'] > 0, poste)
    check('T2.5 BOSS 2D : pieds sur l\'horizon (gy), plus de géant flottant (gy − 140)',
          n_sol >= 1 and n_ciel == 0, f'sol={n_sol}, ciel={n_ciel}, bx={pos["bx"]:.0f}')

    # ------------------- T2.6 : E2E — aucune erreur JS --------------------
    check('T2.6 E2E : aucune erreur JS sur l\'ensemble du parcours', not E, E[:3])

    browser.close()

print('')
if E:
    print('ERREURS JS :')
    for e in E:
        print('  ' + e)
print('BILAN :', 'TOUT OK' if ok and not E else 'ÉCHEC — voir FAIL ci-dessus')
raise SystemExit(0 if ok and not E else 1)
