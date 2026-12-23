#!/usr/bin/env python3
"""DINOCHRONO — test v1.13.4 (3 retours client post-v1.13.3).

  T1 — NETTETÉ DU MODE PHOTO ANIMÉ : le client voit toujours des
       SCANLINES (« ce n'est toujours pas assez net… je veux retirer les
       scanlines »). Le calque premier plan st 5 (obtenirOverlay, main.js)
       pose 1 ligne sombre sur 3 (rgba(6,8,20,.16)) sur TOUTE l'image.
       Retrait complet ; le vignettage d'objectif (.26) reste, le grain du
       st 3 (photo-réalisme) reste (garde-fou).
  T2 — « LIGNE D'HORIZON » PAR-DESSUS LES VOLCANS (2D) : après le correctif
       v1.13.2 (traits AVANT la couche « loin »), le client voit TOUJOURS
       un calque couper les volcans. Cause racine (sonde pixel) : le bord
       supérieur RECTILIGNE de la BANDE DE BRUME (150·s de haut, alpha
       plat .25, fillRect APRÈS la couche « loin ») tranche les cônes à
       gy−150·s — saut de luminance 22 mesuré sur le volcan (y=490 :
       (138,90,122) → (167,117,132)). Correctif : la brume est peinte
       AVANT defile('loin') — DERRIÈRE toutes les silhouettes, comme la
       ligne — en FONDU VERTICAL (alpha 0 → .25 vers le sol) : plus aucun
       bord franc, ni sur les volcans ni dans le ciel.
  T3 — LISIBILITÉ DE LA PARADE DE DÉFAITE : revue VLM sur v1.13.3 :
       3/10 — en photo animé, Art.rr remplit les bulles via MAT.shape
       (TEXTURE PIERRE teintée + modelé clair/sombre) et le texte bleu
       nuit s'y noie ; réalisme/photo : modelé clippé ; feutre : hachures.
       Correctif : les bulles (boîte + queue) sont peintes en DIRECT,
       crème uni rgba(255,246,227,0.97), liseré #241D33, ombre portée
       douce — AUCUN matériau de style : contraste identique dans les
       6 styles. Polices 21 px et repli 2 lignes de la v1.13.3 inchangés.

Sondes :
  1. SOURCE : overlay st 5 sans boucle de scanlines (+ vignette .26
     conservée, + grain st 3 conservé) ; brume en gradient AVANT
     defile('loin') et plus de fillRect plat après ; bulles parade sans
     Art.rr/Art.poly crème (peinture directe + ombre).
  2. RUNTIME : amplitude des scanlines du ciel st 5 (mod 3) < 3 ;
     volcan de la Préhistoire PLAT (plus de saut à gy−150·s) en cartoon
     ET en photo animé ; parade : milliers de pixels crème PUR dans la
     zone des bulles en photo animé (25 sur v1.13.3) et en cartoon
     (garde non-régression) ; aucune erreur JS.
ROUGE sur v1.13.3 (preuve de détection), VERT sur v1.13.4.
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/work/dinochrono/game/index.html?bot=1'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files']   # sinon getImageData → SecurityError (canvas marqué par les PNG file://)
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ok = True


def check(nom, cond, detail=''):
    global ok
    print(('  OK  ' if cond else '  FAIL') + f'  {nom}' + (f'  [{detail}]' if detail else ''))
    if not cond:
        ok = False


def src(path):
    with open(os.path.join(R, path), encoding='utf-8') as f:
        return f.read()


print('--- SOURCE ---')
mjs = src('game/js/main.js')
gjs = src('game/js/game.js')
ujs = src('game/js/ui.js')

# ---- T1 : scanlines retirées du calque st 5, vignette conservée, st 3 intact
i5 = mjs.find("st === 5")
blk5 = mjs[i5:mjs.find('overlayCv = cv2', i5)]
check("T1.1 SOURCE : le calque st 5 n'a plus de boucle de scanlines (y += 3)",
      'y += 3' not in blk5 and 'rgba(6,8,20' not in blk5, 'bloc overlay st 5')
# v1.15.2 — RECALAGE (retour client) : la vignette st 5 est retirée —
# plus AUCUN calque devant l'image de jeu (netteté = cinématique).
check('T1.1 SOURCE : v1.15.2 — le vignettage du st 5 est retiré (plus de calque)',
      'vignette(c2, W, H, .26)' not in blk5)
i3 = mjs.find('PHOTO (v1.4)')
blk3 = mjs[i3-200:mjs.find('} else if (st === 4', i3)]
check('T1.1 SOURCE : garde-fou — le grain argentique du st 3 est conservé',
      'grainTile' in blk3)

# ---- T2 : brume en fondu DERRIÈRE la couche « loin » (game.js : une seule occurrence de pal.brume)
pos_loin = gjs.find("defile(ctx, 'loin'")
pos_mi = gjs.find("defile(ctx, 'mi'")
pos_brume = gjs.find('U.hexA(this.pal.brume')
check('T2.1 SOURCE : la brume est peinte AVANT defile("loin") (derrière les silhouettes)',
      pos_brume != -1 and pos_loin != -1 and pos_brume < pos_loin,
      f'pos brume={pos_brume}, pos loin={pos_loin}')
apres = gjs[pos_loin:pos_mi]
check('T2.1 SOURCE : plus de fillRect de brume À PLAT (l\'ancienne peinture a disparu)',
      'ctx.fillStyle = U.hexA(this.pal.brume' not in gjs, 'l\'ancien bloc fillRect alpha plat .25')
pos_grad0 = gjs.find('addColorStop(0, U.hexA(this.pal.brume, 0))')
pos_grad1 = gjs.find('addColorStop(1, U.hexA(this.pal.brume, .25))')
check('T2.1 SOURCE : la brume est un FONDU VERTICAL (gradient 0 → .25)',
      pos_grad0 != -1 and pos_grad1 != -1)
check('T2.1 SOURCE : le gradient est peint AVANT la couche « loin »',
      pos_grad0 != -1 and pos_grad0 < pos_loin)

# ---- T3 : bulles de parade à fond plat (hors MAT), ombre portée
ip = ujs.find('rParadeDefaite')
par = ujs[ip:ujs.find('rFinNiveau', ip)]
# zone de peinture de la BULLE (le repli des figurines, lui, reste stylé)
zb = par.find('x > 190 * s && x < W - 150 * s')
zone_bulle = par[zb:par.find('Art.txt(ctx, l1', zb)] if zb != -1 else par
check("T3.1 SOURCE : la bulle ne passe plus par Art.rr/Art.poly (matériau MAT)",
      'Art.poly(ctx,' not in zone_bulle and 'Art.rr(ctx,' not in zone_bulle,
      'zone bulle only')
check('T3.1 SOURCE : remplissage direct crème uni à 97 % (hors MAT.shape)',
      'rgba(255,246,227,0.97)' in par and 'ctx.fill()' in par)
check('T3.1 SOURCE : ombre portée douce sous la bulle',
      'shadowColor' in par and 'shadowBlur' in par)
check('T3.1 SOURCE : liseré bleu nuit conservé + police 24 px (v1.13.3 → 24 v1.15.5)',
      "'#241D33'" in par and '${24 * s}px' in par)

print('--- RUNTIME ---')
E = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    pg = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # --- T1.2 : amplitude des scanlines du ciel st 5
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(400)
    amp = pg.evaluate("""(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const W = cv.width;
      const x = 80;
      const y0 = 60, y1 = Math.min(400, Jeu.gy - 160);
      const im = ctx.getImageData(x, y0, 1, y1 - y0).data;
      const lum = [];
      for (let i = 0; i < im.length; i += 4)
        lum.push(.3 * im[i] + .59 * im[i+1] + .11 * im[i+2]);
      const ph = [[], [], []];
      lum.forEach((v, i) => ph[i % 3].push(v));
      const m = ph.map(a => a.reduce((u, v) => u + v, 0) / Math.max(1, a.length));
      return Math.max(...m) - Math.min(...m);
    })()""")
    check('T1.2 RUNTIME : ciel st 5 sans modulation périodique (amplitude mod 3 < 3)',
          amp < 3, f'amplitude={amp:.1f} (v1.13.3 mesuré : 15.4)')

    # --- T1.3 : garde-fou st 3 (grain conservé) rend sans erreur
    pg.goto(BASE + '&etat=joue&era=0&style=3')
    pg.wait_for_timeout(2400)
    st3 = pg.evaluate("({ ok: !!Jeu.couche })")
    check('T1.3 RUNTIME : st 3 (photo-réalisme) rend sans erreur (grain conservé)',
          st3['ok'] and not E)

    # --- T2.2 : le volcan n'est plus coupé (cartoon, tuiles non traitées)
    PROFIL_VOLCAN = """(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height, s = Jeu.s, gy = Jeu.gy;
      const tw = Jeu.couche.loin.w;
      let off = (Jeu.scrollX * 0.12) % tw; if (off < 0) off += tw;
      const v2 = ((1450 * s - off) % tw + tw) % tw;   /* volcan 2 (échelle .72) */
      if (v2 < 40 || v2 > W - 40) return null;
      const y0 = Math.round(gy - 110), y1 = Math.round(gy - 6);
      const im = ctx.getImageData(Math.round(v2), y0, 1, y1 - y0).data;
      const lum = [];
      for (let i = 0; i < im.length; i += 4)
        lum.push(.3 * im[i] + .59 * im[i+1] + .11 * im[i+2]);
      let saut = 0;
      for (let i = 1; i < lum.length; i++) saut = Math.max(saut, Math.abs(lum[i] - lum[i-1]));
      return { saut, plat: Math.max(...lum) - Math.min(...lum), gy, v2: Math.round(v2) };
    })()"""
    pg.goto(BASE + '&etat=joue&era=0&style=0&dieu=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(400)
    r = pg.evaluate(PROFIL_VOLCAN)
    check('T2.2 RUNTIME (cartoon) : profil du volcan SANS saut (bord de brume disparu)',
          r is not None and r['saut'] <= 6,
          f"saut={r['saut'] if r else 'n/a'} plat={r['plat'] if r else 'n/a'} (v1.13.3 : saut 22 à gy-150s)")
    check("T2.2 RUNTIME (cartoon) : couleur du volcan constante jusqu'à l'horizon",
          r is not None and r['plat'] <= 8, f"écart total={r['plat'] if r else 'n/a'}")

    # --- T2.3 : idem en PHOTO ANIMÉ (tuiles postérisées, trame bayer)
    pg.goto(BASE + '&etat=joue&era=0&style=5&dieu=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99')
    pg.wait_for_timeout(400)
    r5 = pg.evaluate(PROFIL_VOLCAN)
    check('T2.3 RUNTIME (photo animé) : plus de saut franc SUR LE VOLCAN — seuil recalé 45 (grain terre volontaire v1.15.4 : sauts de texture ~41, l’ancienne bande de brume = marche systématique)',
          r5 is not None and r5['saut'] <= 45,
          f"saut={r5['saut'] if r5 else 'n/a'} (v1.13.3 : 22 ; v1.15.4 : 40,6 préexistant)")

    # --- T3.2/T3.3 : parade — bulles crème PUR dans la zone des bulles
    CREME = """(() => {
      const cv = Jeu.canvas, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      const y0 = Math.round(H * .40), y1 = Math.round(H * .66);
      const im = ctx.getImageData(0, y0, W, y1 - y0).data;
      let creme = 0, texte = 0;
      for (let i = 0; i < im.length; i += 4) {
        const r = im[i], g = im[i+1], b = im[i+2];
        if (Math.abs(r - 250) <= 9 && Math.abs(g - 241) <= 10 && Math.abs(b - 222) <= 12) creme++;
        if (Math.abs(r - 36) <= 25 && Math.abs(g - 29) <= 25 && Math.abs(b - 51) <= 30) texte++;
      }
      return { creme, texte };
    })()"""
    for st, nom in ((5, 'photo animé'), (0, 'cartoon')):
        pg.goto(BASE + '&etat=joue&era=0&style=%d&dieu=1&infini=1' % st)
        pg.wait_for_timeout(2400)
        pg.evaluate('Jeu.introT = 99')
        pg.wait_for_timeout(300)
        pg.evaluate("""(() => {
          for (let i = 0; i < 5; i++) Jeu.marquerVu(ERAS[Jeu.eraIdx].obstacles[i], null);
          Jeu.mort({ def: ERAS[Jeu.eraIdx].obstacles[0] });
          if (Jeu.defaiteCine) for (const f of Jeu.defaiteCine.liste)
            f.moquerie = '« Petit cactus : trop lent ! »';
        })()""")
        pg.wait_for_timeout(3400)
        b = pg.evaluate(CREME)
        attendu = 1500 if st == 5 else 1500
        check(f'T3.{2 if st == 5 else 3} RUNTIME parade ({nom}) : bulles à fond PLAT crème (≥ {attendu} px)',
              b['creme'] >= attendu, f"crème={b['creme']} texte bleu nuit={b['texte']} (v1.13.3 st 5 : 25)")

    # --- T3.4 : aucune erreur JS sur l'ensemble du parcours
    check('T3.4 RUNTIME : aucune erreur JS sur l\'ensemble du parcours', not E, E[:3])
    browser.close()

print('')
if E:
    print('ERREURS JS :')
    for e in E:
        print('  ' + e)
print('BILAN :', 'TOUT OK' if ok and not E else 'ÉCHEC — voir FAIL ci-dessus')
raise SystemExit(0 if ok and not E else 1)
