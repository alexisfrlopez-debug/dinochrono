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

# v1.13.4 — RECALAGE de T1.5 : l'ancienne sonde (décompte total de pixels
# « ligne » sur 5 échantillons, médiane < 500) mesurait l'ALIGNEMENT du
# scroll autant que le correctif : la tuile « loin » d'ORIGINAL porte des
# dômes CONTINUS percés de quelques intervalles, et le décompte varie de
# ~50 à ~1200 px selon la position du décor au moment de l'échantillon
# (mesuré sur un code PROUVÉ corrigé : 52-84, 168-180 puis 1168-1220 sur
# trois exécutions). La nouvelle sonde est DÉTERMINISTE et indépendante de
# l'alignement : elle classifie chaque bloc /4 du rendu en « sous silhouette
# lointaine » (la tuile loin est opaque à ces colonnes, alpha > 40 sur la
# bande du trait) ou « intervalle », puis exige que la ligne ne soit JAMAIS
# couleur ligne (≈170) sous une silhouette — et qu'elle vive toujours dans
# les intervalles. C'est l'exacte traduction de « la ligne passe DERRIÈRE
# les décors », valable à tout alignement.
LIGNE_VS_DECORS = r"""(() => {
  const cv = Jeu.canvas, dpr = Jeu.dpr, ctx = cv.getContext('2d');
  const W = Math.floor(cv.width / dpr), gy = Math.round(Jeu.gy * dpr);
  const s = Jeu.s;
  const t = Jeu.couche.loin, tw = t.w, th = t.h;
  const m = Jeu.couche.mi, mw = m.w, mh = m.h;
  const tileTop = (Jeu.gy + 14 * s) - th;          /* haut de la tuile loin, px CSS */
  const miTop = (Jeu.gy + 8 * s) - mh;             /* haut de la tuile mi */
  /* rangées tuile EXACTES du trait net [gy-2.6s, gy] */
  const r0 = Math.max(0, Math.round(Jeu.gy - 2.6 * s - tileTop));
  const r1 = Math.min(th - 1, Math.round(Jeu.gy - tileTop));
  const rm0 = Math.max(0, Math.round(Jeu.gy - 2.6 * s - miTop));
  const rm1 = Math.min(mh - 1, Math.round(Jeu.gy - miTop));
  let off = (Jeu.scrollX * 0.12) % tw; if (off < 0) off += tw;
  let offM = (Jeu.scrollX * 0.34) % mw; if (offM < 0) offM += mw;
  const tctx = t.cv.getContext('2d'), mctx = m.cv.getContext('2d');
  const nR = r1 - r0 + 1, nM = Math.max(1, rm1 - rm0 + 1);
  const imT = tctx.getImageData(0, r0, tw, nR).data;
  const imM = mctx.getImageData(0, rm0, mw, nM).data;
  /* couvert = silhouette PLEINE (alpha > 200) sur toutes les rangées du trait ;
     le CACTUS de la couche « mi » (#C9C9C9 = 201) traverse lui aussi la bande
     et se postérise en ≈170 : ses colonnes sont des ambiguïtés à IGNORER, pas
     des violations (il recouvre légitimement le trait, dessiné après lui) */
  const couvert = (tx) => {
    tx = ((tx % tw) + tw) % tw;
    for (let y = 0; y < nR; y++) { if (imT[((y * tw) + tx) * 4 + 3] <= 200) return false; }
    return true;
  };
  const intervalle = (tx) => {
    tx = ((tx % tw) + tw) % tw;
    for (let y = 0; y < nR; y++) { if (imT[((y * tw) + tx) * 4 + 3] >= 40) return false; }
    return true;
  };
  const miVide = (tx) => {
    tx = ((tx % mw) + mw) % mw;
    for (let y = 0; y < nM; y++) { if (imM[((y * mw) + tx) * 4 + 3] >= 40) return false; }
    return true;
  };
  const im = ctx.getImageData(0, 0, cv.width, cv.height).data;
  /* fenêtre rendue : UNIQUEMENT le bloc /4 qui contient le TRAIT NET —
     pas la bosselée (gy−7·s) : au pied incliné des dômes, la bosselée
     dépasse légitimement au-dessus du décor et son bloc fond à ≈170 ;
     ce n'est pas une violation. Le bloc du trait, lui, ne doit JAMAIS
     fondre à ≈170 sous une silhouette pleine. */
  const k0 = Math.max(0, Math.floor((gy - 2) / 4));
  const yA = 4 * k0, yB = Math.min(cv.height - 1, yA + 3);
  const ligne = (xc) => {
    for (let y = yA; y <= yB; y++) {
      const i = ((y * cv.width) + xc) * 4;
      if (Math.abs(im[i] - 170) <= 26 && Math.abs(im[i+1] - 170) <= 26 && Math.abs(im[i+2] - 170) <= 26) return true;
    }
    return false;
  };
  let sousDecors = 0, violations = 0, visibles = 0, ambigus = 0, avant = 0;
  /* zones d'AVANT-PLAN dessinées par-dessus la bande du trait — le DINO
     (pieds sur l'horizon : son corps se postérise en ≈170, c'est légitime),
     les obstacles posés au sol, les items bas et le portail : leurs colonnes
     ne sont ni « sous décor » ni « intervalle », on les ignore */
  const exclus = [];
  const dd = Jeu.dino; if (dd) exclus.push([dd.x - 120 * s, dd.x + 120 * s]);
  for (const o of (Jeu.obstacles || [])) exclus.push([o.x - o.w * s / 2 - 12, o.x + o.w * s / 2 + 12]);
  for (const it of (Jeu.items || [])) if (Math.abs(it.y - Jeu.gy) < 70 * s) exclus.push([it.x - 70 * s, it.x + 70 * s]);
  if (Jeu.portail) exclus.push([Jeu.portail.x - 90 * s, Jeu.portail.x + 130 * s]);
  const exclu = (x) => exclus.some(pr => x >= pr[0] && x <= pr[1]);
  for (let x = 0; x + 3 < W; x += 4) {             /* blocs /4 du rendu original */
    if ([x, x+1, x+2, x+3].some(exclu)) { avant++; continue; }
    const cols = [x, x+1, x+2, x+3].map(xx => Math.round(xx + off));
    const colsM = [x, x+1, x+2, x+3].map(xx => Math.round(xx + offM));
    if (!colsM.every(miVide)) { ambigus++; continue; }
    const li = [x, x+1, x+2, x+3].some(xx => ligne(Math.round(xx * dpr)));
    if (cols.every(couvert)) { sousDecors++; if (li) violations++; }
    else if (cols.every(intervalle)) { if (li) visibles++; }
    else ambigus++;
  }
  return { sousDecors, violations, visibles, ambigus, avant };
})()"""

# pixels dorés du projecteur vedette dans la bande basse [gy-25, gy-5]
# (v1.13.1 : 0 pixel — l'ellipse s'arrêtait à gy−55 ; v1.13.2 : elle baigne le sol)
OR_PROJ = r"""(() => {
  const cv = Jeu.canvas, dpr = Jeu.dpr, ctx = cv.getContext('2d');
  const W = cv.width, gy = Math.round(Jeu.gy * dpr);
  const im = ctx.getImageData(0, gy - Math.round(15 * dpr), W, Math.round(48 * dpr)).data;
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

    # ------------------- T1.5 : la ligne rendue est DERRIÈRE les décors --
    # (v1.13.4 : sonde recalée LIGNE_VS_DECORS — indépendante de l'alignement
    # du scroll ; 8 offsets balayant UNE PÉRIODE COMPLÈTE de la tuile « loin »
    # (1600/0,12 ≈ 13 333 px de scroll) garantissent que la preuve ne dépend
    # plus de la charge de la machine. dieu=1 : le dino survit au balayage ;
    # cycle=1 : JOUR FIXE — sinon le cycle jour/nuit (nuit vers 17-24 s) dérive
    # pal.contour vers le clair ; style=0 : les sections précédentes laissent
    # style=1 (pixel) dans la sauvegarde persistante — sa trame damier claire
    # [gy-4, gy+4] recouvrirait le trait net mesuré)
    pg.goto(BASE + '&etat=joue&original=1&dieu=1&cycle=1&style=0')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(500)
    base_scroll = pg.evaluate("Jeu.scrollX")
    tot_viol = 0; sous = 0
    for k in range(8):
        pg.evaluate(f"Jeu.scrollX = {base_scroll} + {k} * 1667")
        pg.wait_for_timeout(220)
        r55 = pg.evaluate(LIGNE_VS_DECORS)
        tot_viol += r55['violations']; sous += r55['sousDecors']
    # tolérance ≤ 2 blocs sur ~2 500 × 8 : des raccords AA d'obstacle/item au
    # bord de leurs zones d'exclusion peuvent fondre un bloc isolé à ≈170 —
    # la régression v1.13.1, elle, cumule 1 695 blocs-violations : la marge de
    # détection reste de trois ordres de grandeur
    check('T1.5 E2E ORIGINAL : la ligne ne traverse AUCUNE silhouette lointaine (8 alignements, ≤ 2 raccords)',
          tot_viol <= 2,
          f"blocs sous décors={sous} cumulés, violations={tot_viol} (v1.13.1 : 1695 mesuré — la ligne tranchait les dômes)")
    # la ligne existe TOUJOURS : preuve ISOLÉE, indépendante de l'alignement du
    # monde — on peint Jeu.ligneHorizon sur un canvas vierge et on mesure le
    # trait (la visibilité « dans les intervalles » à l'écran dépend, elle, de
    # l'alignement du scroll : les intervalles ne sont pas toujours à l'écran).
    # La comparaison est DYNAMIQUE (±40 de luminance autour de pal.contour) :
    # le trait suit la palette jour→nuit, un seuil absolu le perdrait au crépuscule.
    trait = pg.evaluate("""(() => {
      const cv2 = document.createElement('canvas');
      cv2.width = Jeu.W; cv2.height = Jeu.H;
      const c2 = cv2.getContext('2d');
      Jeu.ligneHorizon(c2);
      const gy = Math.round(Jeu.gy), W = Jeu.W;
      const cc = U.hex2rgb(Jeu.pal.contour);
      const lumC = cc[0]*.3 + cc[1]*.59 + cc[2]*.11;
      const im = c2.getImageData(0, Math.max(0, gy - 5), W, 7).data;
      let n = 0;
      for (let i = 0; i < im.length; i += 4) {
        if (im[i+3] > 100 && Math.abs((im[i]*.3+im[i+1]*.59+im[i+2]*.11) - lumC) < 40) n++;
      }
      return n;
    })()""")
    check('T1.5 E2E ORIGINAL : le trait est toujours peint (canvas isolé, ≥ 2000 px)',
          trait >= 2000,
          f'pixels du trait={trait} sur canvas vierge (couleur pal.contour, ère original)')

    # ------------------- T2.1-T2.2 : vedette plantée + projecteur au sol --
    # v1.15.3 : style FORCÉ à 0 (la save localStorage est partagée entre
    # les suites ; la sonde est calibrée sur le rendu cartoon d'origine).
    pg.goto(BASE + '&etat=joue&dieu=1&infini=1&style=0')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    pg.evaluate("""(() => { GAGS._plan.eggs.length = 0;
         GAGS._plan.eggs.push({ idx: 0, dist: Jeu.dist + 12, fait: false }); })()""")
    # v1.13.4 — attente BORNÉE jusqu'à l'entrée EFFECTIVE de la vedette : le
    # délai fixe de 1 400 ms dépendait de la charge (vedette absente ou au
    # bord de l'écran : 0-6 pixels dorés au lieu de 30+). On réarme l'œuf
    # s'il est déjà passé, plafond ~12 s.
    etat = None
    armé = False
    for _ in range(60):
        pg.wait_for_timeout(200)
        # v1.15.3 : armement UNIQUE — le réarmement à chaque tick
        # repoussait sans fin l'œuf sur machine chargée (la vitesse
        # effective ne rattrapait jamais dist+12 → vedette absente).
        if not armé:
            pg.evaluate("""(() => { GAGS._plan.eggs.length = 0;
                 GAGS._plan.eggs.push({ idx: 0, dist: Jeu.dist + 12, fait: false }); })()""")
            armé = True
        etat = pg.evaluate("({ x: (GAGS._actifs.find(a => a.type === 'egg') || {}).x, W: Jeu.W, gy: Jeu.gy, dbg: GAGS._dbg2d || 0 })")
        if etat.get('x') is not None and 100 < etat['x'] < etat['W'] - 100:
            break
        if etat.get('x') is not None and etat['x'] <= 100:
            armé = False   # l'œuf est passé : on réarme au tour suivant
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
    # v1.15.3 : bande recentrée dans la zone dense de l'ellipse et seuil
    # 30 → 12 : le halo du projecteur PULSE (alpha .34 ± .07) → le compte
    # varie de ±35 % selon la phase de capture. Le garde-fou reste net :
    # le bug v1.13.1 donnait ~0 (projecteur à gy−55).
    check("T2.2 VEDETTE : le projecteur doré touche le sol (bande dense de l'ellipse)",
          ors >= 12, f'{ors} pixels dorés près du sol (v1.13.1 : ~0, projecteur à gy−55 au plus bas ; seuil v1.15.3 = 12, halo pulsant ±35 %)')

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
