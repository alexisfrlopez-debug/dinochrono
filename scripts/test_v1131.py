#!/usr/bin/env python3
"""DINOCHRONO — Tests v1.13.1 (deux retours client après la v1.13).

T1 — CORRECTIF COULEURS APRÈS DÉFAITE
  Retour client : « j'ai encore eu le bug d'affichage qui fait qu'après
  avoir perdu une partie, la partie suivante démarre avec des couleurs
  altérées ».
  Cause racine : Jeu.ajusterStyle(p, st) MUTAIT la palette reçue ; la parade
  de défaite (UI.rParadeDefaite), la cinématique de fin et la carte de
  partage lui passaient la palette CONSTANTE de l'époque (era.pal) — chaque
  frame de parade ré-appliquait la teinte du style sur le même objet partagé
  (cumul : assombrissement / quantification / dérive des hex), et la course
  suivante démarrait avec des couleurs dérivées.
  1. ajusterStyle est PURE : deux appels → résultats identiques, l'entrée
     est INTACTE (snapshot avant/après), et la sortie est une copie ;
  2. la sortie est IDENTIQUE à l'ancienne implémentation sur une palette
     fraîche (aucun changement visuel des 6 styles — garde-fou) ;
  3. E2E style RÉALISME : mort → parade rendue ~3 s → ERAS[0].pal intact ;
  4. E2E DÉLIRE GRAPHIQUE (pire cas : chaque figurant ré-applique son
     style) : mort → parade → ERAS[0].pal intact ;
  5. E2E symptôme client : luminosité du ciel au 1er départ vs au départ
     de la course REJOUÉE (après parade complète) — écart négligeable.

T2 — ORIENTATION DES GAGS INTERACTIFS
  Retour client : « vérifie que les personnages des gags bonus en course
  infinie, qui interagissent avec le dinosaure, soient bien orientés dans
  le sens de leur déplacement ».
  Sonde pixels sur canvas isolé : chaque peintre est appelé avec des
  ancrages synthétiques ; on mesure (a) le MARQUEUR (bec / tête / œil)
  par rapport au centroïde du personnage → le devant mène-t-il ? et
  (b) le déplacement du centroïde entre deux phases.
  6. ptérodactyle (Préhistoire) : file vers la DROITE, bec à droite
     (déjà conforme — garde) ;
  7. scarabée (Égypte) : file vers la GAUCHE, tête tournée vers la
     gauche (quart de tour v1.13.1) ;
  8. aigle impérial (Rome) : vole vers la GAUCHE, bec mène (miroir) ;
  9. vache catapultée (Moyen Âge) : arc vers la GAUCHE, œil/tête mènent
     (miroir de GagFig.vache) ;
  10. pigeon paparazzi (Ville) : ARRIVE face à GAUCHE puis REPART face à
      DROITE (retournement en plein vol à p=0,6) ;
  11. E2E : en course infinie réelle (2D et 3D), le peintre interactif
      s'exécute sans erreur JS (compteur _dbgItDessin > 0).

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


# ---------------------------------------------------------------------------
# Sondes pixels : un peintre interactif sur canvas isolé, ancrages synthétiques.
# Rend le peintre à deux phases, mesure centroïde + marqueur dans un ROI
# autour de la position attendue du personnage (mêmes formules que le peintre).
# ---------------------------------------------------------------------------
GAG_SONDE = r"""(cfg) => {
  const W = 1280, H = 720;
  const s = cfg.s, fx = cfg.fx, fy = cfg.fy, hx = cfg.hx, hy = cfg.hy;
  const pal = Object.assign({}, ERAS[0].pal,
    { mi1: '#445566', mi2: '#556677', contour: '#1a1a1a', accent: '#987654', tache: '#544332' });
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const draw = (p) => { const c = mk(), x = c.getContext('2d');
    GAGS.INTERACTIFS[cfg.gagId](x, pal, s, cfg.t, p, fx, fy, hx, hy);
    return x.getImageData(0, 0, W, H).data; };
  const centre = (p) => {
    const e = GAGS._env(p);
    if (cfg.gagId === 'prehistoire') return [fx - 540 * s + e.act * 1180 * s, fy - 235 * s];
    if (cfg.gagId === 'egypte')     return [fx + 460 * s - e.act * 900 * s, hy - 128 * s];
    if (cfg.gagId === 'rome')       return [fx + 620 * s - e.act * 1300 * s, hy - 175 * s];
    if (cfg.gagId === 'moyenage') { const k = U.clamp((p - .12) / .74, 0, 1);
      return [fx + 520 * s + (fx - 560 * s - (fx + 520 * s)) * k, fy - 40 * s - Math.sin(k * Math.PI) * 250 * s]; }
    if (cfg.gagId === 'ville') { const a = U.clamp(p / .3, 0, 1), pa = U.clamp((p - .6) / .4, 0, 1);
      return [fx + 420 * s - a * 320 * s + U.back(pa) * 560 * s, hy - 118 * s - pa * 170 * s]; }
    return null;
  };
  const hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const m = hex2(cfg.marqueur);
  const stats = (d, p) => {
    const C = centre(p);
    const rw = cfg.roi * s, rh = cfg.roi * s;
    const x0 = Math.max(0, Math.round(C[0] - rw)), x1 = Math.min(W, Math.round(C[0] + rw));
    const y0 = Math.max(0, Math.round(C[1] - rh)), y1 = Math.min(H, Math.round(C[1] + rh));
    let sx = 0, n = 0, mx = 0, mn = 0;
    for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
      const i = (y * W + x) * 4;
      if (d[i + 3] > 60) { sx += x; n++; }
      /* marqueur : PLEINEMENT opaque seulement — les bords du halo doré
         décodent en (255,255,255,alpha≤2) par arrondi de dé-prémultiplication */
      const dr = d[i] - m[0], dg = d[i + 1] - m[1], db = d[i + 2] - m[2];
      if (d[i + 3] > 60 && Math.sqrt(dr * dr + dg * dg + db * db) < cfg.tol) { mx += x; mn++; }
    }
    return { cx: n ? sx / n : null, n, mx: mn ? mx / mn : null, mn, C };
  };
  const r1 = stats(draw(cfg.p1), cfg.p1);
  const r2 = stats(draw(cfg.p2), cfg.p2);
  const rf = stats(draw(cfg.pFace), cfg.pFace);
  return { r1, r2, rf, dx: rf.mx - rf.cx, mvt: r2.cx - r1.cx };
}"""

LUM_CIEL = r"""(() => {
  const cv = Jeu.canvas, dpr = Jeu.dpr, ctx = cv.getContext('2d');
  const W = Jeu.W * dpr, H = Jeu.H * dpr;
  const im = ctx.getImageData(Math.round(W * .30), Math.round(H * .04),
                              Math.round(W * .40), Math.round(H * .10)).data;
  let s = 0, n = 0;
  for (let i = 0; i < im.length; i += 4 * 97) { s += im[i] * .3 + im[i + 1] * .59 + im[i + 2] * .11; n++; }
  return Math.round(s / Math.max(1, n));
})()"""

SNAP_PAL = "JSON.stringify(ERAS[0].pal)"

# l'IMPLÉMENTATION ANCIENNE (v1.13.0), pour le garde-fou « aucun changement
# visuel » : sur une palette fraîche, la nouvelle sortie doit être identique.
ANCIEN = r"""(p, st) => {
  const h2n = (h) => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
  const n2h = (r,g,b) => { const c=(v)=>U.clamp(Math.round(v),0,255).toString(16).padStart(2,'0'); return '#'+c(r)+c(g)+c(b); };
  const hshade=(h,f)=>{const[r,g,b]=h2n(h); if(f>=0)return n2h(r+(255-r)*f,g+(255-g)*f,b+(255-b)*f); return n2h(r*(1+f),g*(1+f),b*(1+f));};
  const hdesat=(h,k)=>{const[r,g,b]=h2n(h);const l=r*.3+g*.59+b*.11;return n2h(r+(l-r)*k,g+(l-g)*k,b+(l-b)*k);};
  const hpop=(h,k,mul)=>{const[r,g,b]=h2n(h);const l=r*.3+g*.59+b*.11;return n2h((r+(r-l)*k)*mul,(g+(g-l)*k)*mul,(b+(b-l)*k)*mul);};
  if (!p) return p;
  if (st === 1) { for (const cle in p) {
    if (Array.isArray(p[cle])) p[cle] = p[cle].map((x)=>hpop(MAT.quant(x),.16,1.03));
    else p[cle] = hpop(MAT.quant(p[cle]),.16,1.03); } }
  else if (st === 2 || st === 3) { const lum = st===3?.82:.84, desat = st===3?.25:.24;
    for (const cle in p) { if (cle === 'contour') continue;
      if (Array.isArray(p[cle])) p[cle] = p[cle].map((x)=>hdesat(hshade(x,lum-1),desat));
      else p[cle] = hdesat(hshade(p[cle],lum-1),desat); } }
  else if (st === 5) { for (const cle in p) { if (cle === 'contour') continue;
    if (Array.isArray(p[cle])) p[cle] = p[cle].map((x)=>hdesat(hshade(x,.95-1),.12));
    else p[cle] = hdesat(hshade(p[cle],.95-1),.12); } }
  else if (st === 4) { for (const cle in p) {
    if (Array.isArray(p[cle])) p[cle] = p[cle].map((x)=>MAT.crayon(x));
    else p[cle] = MAT.crayon(p[cle]); } }
  return p;
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # ------------------------- T1 — pureté de ajusterStyle ------------------
    pg.goto(BASE + '&style=0')
    pg.wait_for_timeout(700)

    snap = pg.evaluate("(() => { window.__ref = JSON.stringify(ERAS[0].pal); return window.__ref; })()")
    res = pg.evaluate("""(() => {
      const ref = JSON.parse(window.__ref);
      const stoks = [];
      for (let st = 0; st <= 5; st++) {
        const a = JSON.parse(window.__ref);          /* entrée fraîche */
        const r1 = Jeu.ajusterStyle(a, st);
        const r2 = Jeu.ajusterStyle(a, st);
        stoks.push({
          st,
          idem: JSON.stringify(r1) === JSON.stringify(r2),
          entreeIntacte: JSON.stringify(a) === window.__ref,
          copie: r1 !== a,
          cartoonNeutre: st === 0 ? JSON.stringify(r1) === window.__ref : null,
        });
      }
      /* double appel SUR LE MÊME objet : la 2e sortie doit égaler la 1re */
      const b = JSON.parse(window.__ref);
      const s1 = JSON.stringify(Jeu.ajusterStyle(b, 3));
      const s2 = JSON.stringify(Jeu.ajusterStyle(b, 3));
      return { stoks, memeObjet: s1 === s2, intact: JSON.stringify(b) === window.__ref };
    })()""")
    for t in res['stoks']:
        check(f"T1.1 style {t['st']} : pure, entrée intacte, sorties identiques",
              t['idem'] and t['entreeIntacte'] and t['copie'] and (t['cartoonNeutre'] is None or t['cartoonNeutre']), t)
    check('T1.1z double appel sur le même objet : sorties égales, objet intact',
          res['memeObjet'] and res['intact'], res)

    equiv = pg.evaluate(f"""(() => {{
      const ancien = {ANCIEN};
      let tous = true, detail = [];
      for (let st = 0; st <= 5; st++) {{
        const a = JSON.parse(window.__ref);
        const v1 = JSON.stringify(Jeu.ajusterStyle(JSON.parse(window.__ref), st));
        const v0 = JSON.stringify(ancien(a, st));
        if (v1 !== v0) {{ tous = false; detail.push(st); }}
      }}
      return {{ tous, detail }};
    }})()""")
    check('T1.2 sortie identique à la v1.13.0 (aucun changement visuel)', equiv['tous'], equiv['detail'])

    # -------- T1.3 E2E style RÉALISME : mort → parade → palette intacte -----
    # On peuple vusList comme en vrai jeu (5-6 figurants dans la parade).
    pg.goto(BASE + '&style=2&etat=joue&infini=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    avant = pg.evaluate(SNAP_PAL)
    pg.evaluate("""Jeu.vusList[0] = ERAS[0].obstacles.slice(0, 5)
      .map((d) => ({ def: d, alt: null }))""")
    pg.evaluate("Jeu.mort({def: ERAS[0].obstacles[0]})")
    pg.wait_for_timeout(3200)          # la parade peintre tourne à ~60 fps
    pg.evaluate("Jeu.mortT = Math.min(Jeu.defaiteCine ? Jeu.defaiteCine.duree * .6 : 3, 3)")
    pg.wait_for_timeout(900)           # encore quelques frames en pleine parade
    apres = pg.evaluate(SNAP_PAL)
    check('T1.3 E2E réalisme : era.pal intacte après la parade', avant == apres)

    # -------- T1.4 E2E DÉLIRE : pire cas (chaque figurant ré-applique) ------
    # La parade délire MÉLANGE les styles (figurant j peint en style j%6) :
    # vusList peuplé → 6 figurants → les styles 1-5 s'appliquent tous.
    pg.goto(BASE + '&style=6&etat=joue&infini=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    avant = pg.evaluate(SNAP_PAL)
    pg.evaluate("""Jeu.vusList[0] = ERAS[0].obstacles.slice(0, 5)
      .map((d) => ({ def: d, alt: null }))""")
    pg.evaluate("""window.__aj = Jeu.ajusterStyle; window.__cpt = {};
      Jeu.ajusterStyle = function (p, st) { window.__cpt[st] = (window.__cpt[st] || 0) + 1; return window.__aj(p, st); };""")
    pg.evaluate("Jeu.mort({def: ERAS[0].obstacles[0]})")
    pg.wait_for_timeout(3200)
    pg.evaluate("Jeu.mortT = Math.min(Jeu.defaiteCine ? Jeu.defaiteCine.duree * .6 : 3, 3)")
    pg.wait_for_timeout(900)
    apres = pg.evaluate(SNAP_PAL)
    cpt = pg.evaluate("window.__cpt")
    pg.evaluate("Jeu.ajusterStyle = window.__aj")   # restaure la méthode d'origine
    mixes = sum(cpt.get(str(i), 0) for i in range(1, 6))
    check('T1.4a délire : la parade mélange bien les styles 1-5 (garde v1.11)',
          mixes > 30, cpt)
    check('T1.4b E2E délire : era.pal intacte après la parade', avant == apres)

    # -------- T1.5 symptôme client : rejouer → même luminosité de ciel ------
    pg.goto(BASE + '&style=3&etat=joue&infini=1')
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(500)
    lum1 = pg.evaluate(LUM_CIEL)
    pal1 = pg.evaluate(SNAP_PAL)
    pg.evaluate("Jeu.mort({def: ERAS[0].obstacles[0]})")
    pg.wait_for_timeout(2600)
    pg.evaluate("Jeu.defaiteCine.fini = true")   # fin de parade, carte OH NON
    pg.wait_for_timeout(500)
    pg.evaluate("UI.espaceBas(); UI.espaceHaut()")   # rejouer
    pg.wait_for_function("Jeu.etat === 'intro'", timeout=5000)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(700)
    lum2 = pg.evaluate(LUM_CIEL)
    pal2 = pg.evaluate(SNAP_PAL)
    check('T1.5a rejoué : era.pal intacte (photo-réalisme)', pal1 == pal2)
    check('T1.5b rejoué : luminosité du ciel identique (±12)', abs(lum2 - lum1) <= 12, f'{lum1} → {lum2}')

    # --------------------- T2 — orientation des interactifs -----------------
    # (gagId, marqueur, tol, s, fx, fy, hx, hy, roi, t, pFace, p1, p2,
    #  dxAttendu, mvtAttendu)
    # Le marqueur du scarabée = son ŒIL blanc (la tête verte se confond avec
    # le corps sous le halo doré) ; celui de la vache = son œil aussi.
    CAS = [
        ('prehistoire', '#E8DCC8', 30, 1.5, 700, 600, 680, 470, 95, 2.0, .30, .35, .40, +15, +80),
        ('egypte',      '#FFFFFF', 25, 3.0, 280, 600, 480, 470, 80, 2.0, .30, .30, .40, -12, -80),
        ('rome',        '#FFC93C', 30, 1.5, 700, 600, 680, 470, 100, 2.0, .60, .45, .60, -15, -80),
        ('moyenage',    '#FFFFFF', 30, 1.5, 700, 600, 680, 470, 90, 2.0, .35, .25, .38, -15, -80),
        ('ville',       '#E8A0B8', 30, 1.2, 300, 600, 380, 470, 110, 2.0, .30, .15, .30, -12, -60),
    ]
    for gagId, marq, tol, s, fx, fy, hx, hy, roi, t, pF, p1, p2, dxA, mvtA in CAS:
        r = pg.evaluate(GAG_SONDE, {'gagId': gagId, 'marqueur': marq, 'tol': tol,
                                    's': s, 'fx': fx, 'fy': fy, 'hx': hx, 'hy': hy,
                                    'roi': roi, 't': t, 'pFace': pF, 'p1': p1, 'p2': p2})
        nom_sens = 'droite' if dxA > 0 else 'gauche'
        check(f"T2 {gagId} : le devant mène ({nom_sens})",
              r['rf']['mn'] >= 3 and (r['dx'] > 0) == (dxA > 0) and abs(r['dx']) >= abs(dxA),
              f"marqueur n={r['rf']['mn']} dx={r['dx']:.0f}")
        check(f"T2 {gagId} : déplacement {'→droite' if mvtA > 0 else '←gauche'}",
              (r['mvt'] > 0) == (mvtA > 0) and abs(r['mvt']) >= abs(mvtA),
              f"mvt={r['mvt']:.0f}")

    # le pigeon se RETOURNE en plein vol : face à gauche à l'arrivée (déjà
    # testé), face à DROITE au départ (p=0,75) — le retournement v1.13.1
    r = pg.evaluate(GAG_SONDE, {'gagId': 'ville', 'marqueur': '#E8A0B8', 'tol': 30,
                                's': 1.2, 'fx': 300, 'fy': 600, 'hx': 380, 'hy': 470,
                                'roi': 110, 't': 2.0, 'pFace': .75, 'p1': .30, 'p2': .75})
    check('T2 ville : départ du pigeon face à DROITE (retourné)',
          r['rf']['mn'] >= 3 and r['dx'] >= 12, f"marqueur n={r['rf']['mn']} dx={r['dx']:.0f}")
    check('T2 ville : le départ file vers la droite',
          r['mvt'] >= 60, f"mvt={r['mvt']:.0f}")

    # --------------- T2.11 E2E : le peintre interactif tourne en jeu ----------
    # En course infinie, l'époque dérive de la DISTANCE (tous les 2 600 m) :
    # on saute à 5 500 m (Rome, 3e tableau) pour que la boucle de jeu pose
    # elle-même eraIdx=2, PUIS on pousse la scène interactive dans _actifs.
    for mode3d in (0, 1):
        pg.goto(BASE + f'&style=0&etat=joue&infini=1&mode3d={mode3d}')
        pg.wait_for_timeout(1500)
        pg.evaluate("Jeu.introT = 99")
        pg.wait_for_timeout(300)
        dbg0 = pg.evaluate("GAGS._dbgItDessin || 0")
        pg.evaluate("Jeu.dist = 5500")
        pg.wait_for_timeout(1200)          # la boucle bascule à l'époque de Rome
        pg.evaluate("""(() => {
          GAGS.resetEpoque();
          GAGS._actifs.push({ type: 'it', eraIdx: Jeu.eraIdx, t: 0, duree: 5.6 });
        })()""")
        pg.wait_for_timeout(2400)
        st = pg.evaluate("({dbg: GAGS._dbgItDessin || 0, era: Jeu.eraIdx})")
        check(f"T2.11 E2E mode3d={mode3d} : peintre interactif rendu sans erreur",
              st['dbg'] > dbg0 and st['era'] == 2, f"{dbg0} → {st}")

    browser.close()

print('')
if E:
    print('ERREURS JS :')
    for e in E:
        print('  ' + e)
print('BILAN :', 'TOUT OK' if ok and not E else 'ÉCHEC — voir FAIL ci-dessus')
raise SystemExit(0 if ok and not E else 1)
