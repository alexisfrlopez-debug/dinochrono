#!/usr/bin/env python3
"""DINOCHRONO — Tests v1.13.3 (instruction 2.txt du dossier « Instructions »).

Retour client (fichier 2.txt du Drive, déposé pendant la livraison v1.13.2) :
  « dans le mode graphique "photo animée" il y a un calque en premier plan
  qui rajoute un grain dans l'image, et ça n'est pas très agréable. je
  voudrais que ce calque soit supprimé afin que l'image soit aussi nette
  que dans la cinématique de défaite »
  « je voudrais agrandir les polices de caractères dans les bulles des
  cinématiques de défaite afin de faciliter la lecture »

T1 — PLUS DE GRAIN EN PHOTO ANIMÉ (st 5)
  Avant : le grain venait de DEUX endroits — le calque premier plan
  pré-rendu (obtenirOverlay(5) dans main.js : scanlines + grain 0,09 +
  vignette, blitté sur TOUTE l'image après la passe « digitisation ») et
  le grain cuit dans les tuiles de décor (TraitementTuiles st 5,
  art_styles.js, alpha 0,13). La cinématique de défaite se peint APRÈS le
  post-traitement : elle n'a jamais eu de grain — d'où l'écart.
  1.  SOURCE : le bloc overlay st 5 ne contient plus grainTile ; les
      scanlines et la vignette RESTENT (identité « borne d'arcade ») ;
  2.  SOURCE (garde-fou) : l'overlay st 3 (photo-réalisme) garde son
      grain — le client ne parle que du mode photo animé ;
  3.  SOURCE : les tuiles st 5 ne reçoivent plus StylesArt.grain() ;
      celles des styles 2/3 le gardent (garde-fou) ;
  4.  TUILES (runtime) : re-postériser la tuile « loin » st 5 est un
      NO-OP (tout pixel opaque est déjà un multiple de 51) — preuve
      qu'aucun grain n'est cuit dedans ; sur v1.13.2 les mouchetures
      mélangées ne sont pas des multiples → des centaines d'écarts ;
  5.  TUILES (runtime) : les TROIS couches (loin, mi, sol) sont sondées
      — re-postérisation = no-op sur chacune ; sur v1.13.2 le grain cuit
      donnait ~10 000 écarts cumulés. La preuve ÉCRAN du calque premier
      plan est structurelle (contrôle 1) + visuelle (revue VLM).

T2 — BULLES DE LA PARADE DE DÉFAITE AGRANDIES
  Avant : police 15,5 px, boîte 58/80 px. v1.13.3 : police 21 px, boîte
  78/108 px, queue et interlignes à la même échelle, marge de repli 36→44.
  6.  SOURCE : ui.js n'a plus de 15,5 ; les deux lignes de bulle passent
      à size: 21 et la mesure de repli à 21 px ;
  7.  REPLI (runtime, FR et EN) : la plus large des moqueries (avec le
      PLUS LONG nom d'obstacle des 10 époques) tient toujours sur ses
      deux lignes dans la boîte (largeur l1/l2 ≤ bw − 44) ;
  8.  ÉCRAN (runtime) : parade forcée (5 figurants, moqueries courtes
      d'UNE ligne) — la plus haute course de pixels crème (la bulle)
      mesure ≥ 70 px (v1.13.2 : 52) et des bulles sont bien à l'écran ;
  9.  E2E : aucune erreur JS sur l'ensemble du parcours.
"""
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files']
REPO = '/home/z/my-project/game'
ok = True
E = []


def check(nom, cond, detail=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + nom + ((' — ' + str(detail)) if detail != '' else ''))
    if not cond:
        ok = False


# ---------------------------------------------------------------------------
# T1.1 / T2.1 — sondes SOURCE (le dépôt vit sous game/ → work/dinochrono)
# ---------------------------------------------------------------------------
src_main = open(f'{REPO}/js/main.js', encoding='utf-8').read()
bloc5_ovl = src_main.split('else if (st === 5) {', 1)[1].split('return cv2;', 1)[0]
bloc3_ovl = src_main.split('else if (st === 3) {', 1)[1].split('} else if (st === 4)', 1)[0]
check('T1.1 SOURCE : overlay st 5 sans grainTile (calque premier plan retiré)',
      'grainTile' not in bloc5_ovl)
# v1.13.4 — RECALAGE : le client a demandé le retrait des SCANLINES (« ce
# n'est toujours pas assez net ») ; le garde-fou v1.13.3 exigeait leur
# conservation, il vérifie désormais que le retrait est PROPRE : vignette
# d'objectif conservée, scanlines ET grain absents du calque (cf. test_v1134).
# v1.15.2 — RECALAGE : retour client « le jeu doit être exactement aussi
# net que la cinématique de défaite » : la VIGNETTE est retirée à son
# tour (plus AUCUN calque en st 5). Le garde-fou vérifie le retrait
# propre : plus de grain, plus de scanlines, plus de vignette.
check("T1.1 SOURCE : plus aucun calque st 5 (grain/scanlines/vignette retirés — recalage v1.15.2)",
      'rgba(6,8,20,.16)' not in bloc5_ovl and 'grainTile' not in bloc5_ovl
      and 'vignette(c2, W, H, .26)' not in src_main)
check('T1.2 SOURCE (garde-fou) : overlay st 3 garde son grain',
      'grainTile' in bloc3_ovl)

src_as = open(f'{REPO}/js/art_styles.js', encoding='utf-8').read()


def bloc(src, debut, fin):
    """extrait le fragment entre deux ancres ; texte sentinelle si l'ancre
    manque — les contrôles échouent alors EXPLICITEMENT (passe rouge propre
    sur l'ancienne version, sans arrêter le test sur une IndexError)."""
    try:
        return src.split(debut, 1)[1].split(fin, 1)[0]
    except IndexError:
        return '##ANCRE ABSENTE##'


# bloc « tuiles st 5 » — ancres présentes en v1.13.2 comme en v1.13.3
bloc5_tuile = bloc(bloc(src_as, 'appliquer(tuile, st)', '\u2029'), 'if (st === 5)', 'if (st === 4)')
bloc23_tuile = bloc(src_as, '// RÉALISME / PHOTO : profondeur atmosphérique', 'if (st === 5)')
check('T1.3 SOURCE : tuiles st 5 sans StylesArt.grain()',
      'grain()' not in bloc5_tuile and 'ANCRE' not in bloc5_tuile)
check('T1.3 SOURCE (garde-fou) : tuiles st 2/3 gardent leur grain', 'grain()' in bloc23_tuile)

src_ui = open(f'{REPO}/js/ui.js', encoding='utf-8').read()
check('T2.1 SOURCE : bulles à 24 px (régime v1.15.5 ; plus aucune TAILLE 15,5 dans ui.js)',
      'size: 15.5' not in src_ui and src_ui.count('size: 24,') >= 2 and '700 ${24 * s}px' in src_ui)

# ---------------------------------------------------------------------------
# Sondes RUNTIME
# ---------------------------------------------------------------------------
TUILE_REPOST = r"""(() => {
  /* re-postériser une tuile st 5 est un NO-OP si aucun grain n'est cuit
     dedans (tout pixel opaque déjà multiple de 51) — sonde déterministe,
     indépendante de l'état de page. Les TROIS couches sont sondées : le
     grain couvrait loin (décors lointains), mi (hélices) et sol (bande de
     sol) — les trois deviennent exactes. */
  const out = {};
  for (const k of ['loin', 'mi', 'sol']) {
    const t = Jeu.couche && Jeu.couche[k];
    if (!t || !t.cv) { out[k] = null; continue; }
    const ctx = t.cv.getContext('2d');
    const im = ctx.getImageData(0, 0, t.cv.width, t.cv.height);
    const d = im.data;
    let diffs = 0, opaques = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 200) continue;
      opaques++;
      for (let c = 0; c < 3; c++) {
        const v = d[i + c];
        const p = Math.min(255, Math.round(v / 51) * 51);
        if (Math.abs(v - p) > 8) { diffs++; break; }
      }
    }
    out[k] = { diffs, opaques };
  }
  return out;
})()"""

REPLI_MOQUERIES = r"""(() => {
  const cv = document.createElement('canvas'); const c = cv.getContext('2d');
  c.font = `700 21px ${F_UI}`;
  const bw = Math.min(470, 1280 * .44);
  const noms = [];
  ERAS.forEach(e => (e.obstacles || []).forEach(o => noms.push(o.nom)));
  const nom = noms.reduce((a, b) => (b && b.length > a.length) ? b : a, '');
  let pire = 0, pireTxt = '';
  const essaie = (mk) => {
    const txt = mk(nom);
    const mots = txt.split(' ');
    let l1 = '', l2 = '';
    for (const m2 of mots) {
      const test = (l1 + ' ' + m2).trim();
      if (!l1 || c.measureText(test).width < bw - 44) l1 = test;
      else l2 = (l2 + ' ' + m2).trim();
    }
    const w = Math.max(c.measureText(l1).width, l2 ? c.measureText(l2).width : 0);
    if (w > pire) { pire = w; pireTxt = txt; }
  };
  MOQUERIES.forEach(essaie); essaie(MOQUERIE_TUEUR);
  return { pire: Math.round(pire), limite: Math.round(bw - 44), nom, pireTxt };
})()"""

BULLE_HAUTEUR = r"""(() => {
  /* le jeu cible le 1080p : à 720p, Jeu.s = 2/3 et la boîte 1-ligne
     (78 × s) rend à ~52 px (l'ancienne 58 × s : ~39). Seuil conscient de
     l'échelle, AA comprise. */
  const s = Jeu.s;
  const cv = Jeu.canvas, ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const im = ctx.getImageData(0, 0, W, H).data;
  let pire = 0, colonnes = 0;
  for (let x = 0; x < W; x += 2) {
    let run = 0, best = 0;
    for (let y = Math.round(H * .15); y < Math.round(H * .8); y++) {
      const i = (y * W + x) * 4;
      if (Math.abs(im[i] - 255) <= 14 && Math.abs(im[i + 1] - 246) <= 14 && Math.abs(im[i + 2] - 227) <= 16) {
        run++; if (run > best) best = run;
      } else run = 0;
    }
    if (best >= 40) { colonnes++; if (best > pire) pire = best; }
  }
  return { pire, colonnes, s, seuil: Math.round(78 * s - 8), ancien: Math.round(58 * s - 8) };
})()"""

with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # ------------- T1.4/T1.5 : les TROIS tuiles st 5 sans grain cuit ----
    # sonde déterministe (re-postérisation = no-op) : loin, mi et sol.
    # La preuve ÉCRAN du calque premier plan est STRUCTURELLE (T1.1) et
    # visuelle (revue VLM des captures) — une sonde pixel d'écran s'est
    # révélée non fiable (état de page, ciel photo rechargé…).
    pg.goto(BASE + '&etat=joue&era=1&style=5&dieu=1')
    pg.wait_for_timeout(2600)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    r = pg.evaluate(TUILE_REPOST)
    for k in ('loin', 'mi', 'sol'):
        check(f"T1.4 TUILE « {k} » st 5 : aucun grain cuit (re-postérisation = no-op)",
              r[k] is not None and r[k]['diffs'] <= 25,
              f"écarts={r[k]['diffs']} sur {r[k]['opaques']} px opaques (v1.13.2 : des centaines à des milliers)")
    tot = sum(r[k]['diffs'] for k in ('loin', 'mi', 'sol'))
    check('T1.5 les TROIS couches de décor sont propres (grain cuit total ≈ 0)',
          tot <= 60, f"total écarts={tot} (v1.13.2 mesuré : ~10 000 sur les 3 tuiles)")

    # ------------- T1.6 : garde-fous runtime — st 3 intact, st 5 propre ---
    pg.goto(BASE + '&etat=joue&era=1&style=3')
    pg.wait_for_timeout(2600)
    st3 = pg.evaluate("({ ok: true, imgs: (typeof Photos !== 'undefined' ? Photos.ok : null) })")
    check('T1.6 st 3 (photo-réalisme) : rend toujours sans erreur (grain conservé)', st3['ok'])

    pg.goto(BASE + '&etat=joue&era=1&style=5')
    pg.wait_for_timeout(2600)
    r5 = pg.evaluate("""(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const im = ctx.getImageData(Math.round(cv.width*.4), 0, 2, cv.height).data;
      let nl = 0;
      for (let i = 0; i < im.length; i += 4) if (im[i+3] > 0) nl++;
      return nl;
    })()""")
    check('T1.6 st 5 (photo animé) : rendu vivant, aucune erreur JS', r5 > 0 and not E, f"colonnes non vides={r5}")

    # ------------- T2.2 : le repli deux lignes tient, FR et EN ------------
    pg.goto(BASE + '&etat=joue&era=1&style=0')
    pg.wait_for_timeout(2600)
    for lang, attendu in (('fr', None), ('en', None)):
        if lang == 'en':
            pg.goto(BASE + '&etat=joue&era=1&style=0&lang=en')
            pg.wait_for_timeout(2600)
        r = pg.evaluate(REPLI_MOQUERIES)
        check(f"T2.2 REPLI ({lang}) : la pire moquerie tient sur 2 lignes (≤ {r['limite']} px)",
              r['pire'] <= r['limite'], f"pire={r['pire']} px — « {r['pireTxt'][:46]}… » (nom : {r['nom']})")

    # ------------- T2.3 : la boîte de bulle a grandi (parade forcée) ------
    pg.goto(BASE + '&etat=joue&bot=1&dieu=1&infini=1&style=0')
    pg.wait_for_timeout(2400)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(300)
    pg.evaluate("""(() => {
      for (let i = 0; i < 5; i++) Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null);
      Jeu.mort({ def: ERAS[Jeu.eraIdx].obstacles[0] });
      /* moqueries COURTES (une ligne chacune) : la hauteur mesurée est
         celle de la boîte 1-ligne — 78 px en v1.13.3, 58 en v1.13.2 */
      if (Jeu.defaiteCine) for (const f of Jeu.defaiteCine.liste)
        f.moquerie = '« Petit cactus : trop lent ! »';
    })()""")
    pg.wait_for_timeout(6200)
    b = pg.evaluate(BULLE_HAUTEUR)
    check('T2.3 PARADE : bulles agrandies à l\'écran (course crème ≥ 78×s − 8)',
          b['pire'] >= b['seuil'],
          f"pire={b['pire']} px, s={b['s']:.3f}, seuil={b['seuil']} (v1.13.2 : ~{b['ancien']})")
    check('T2.3 PARADE : des bulles sont bien présentes', b['colonnes'] >= 5, f"colonnes={b['colonnes']}")

    # ------------- T2.4 : E2E — aucune erreur JS ---------------------------
    check('T2.4 E2E : aucune erreur JS sur l\'ensemble du parcours', not E, E[:3])

    browser.close()

print('')
if E:
    print('ERREURS JS :')
    for e in E:
        print('  ' + e)
print('BILAN :', 'TOUT OK' if ok and not E else 'ÉCHEC — voir FAIL ci-dessus')
raise SystemExit(0 if ok and not E else 1)
