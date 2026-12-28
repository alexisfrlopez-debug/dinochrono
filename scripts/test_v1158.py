#!/usr/bin/env python3
"""DINOCHRONO — test v1.15.8 (retour client : « le jeu plante en version 3D,
tableau western, quand on arrive au portail de fin de tableau »).

Ce que v1.15.8 apporte — FILET ANTI-PLANTAGE + JOURNAL D'INCIDENTS :
  • LA BOUCLE PRINCIPALE NE MEURT PLUS (main.js) : l'image suivante est
    demandée AVANT le travail ; l'image fautive est sautée, l'erreur est
    consignée (journal.js) et un bandeau prévient ; l'état du canvas est
    remis à zéro ; TEMPÊTE d'erreurs → retour au menu de sécurité, et si
    l'incident survit → ÉCRAN D'INCIDENT en dessin brut + ESPACE ;
  • JOURNAL (journal.js) : erreurs.log à côté de sauvegarde.json sous NW.js
    (miroir localStorage ailleurs), avec la pile ET l'état complet du jeu
    (mode 3D, tableau, distance, style, caméra, nuit, dpr, espèce, options,
    codes…) ; MARQUEURS de progression (départ, portail apparu, franchi) ;
  • FIN DE TABLEAU DÉNOUÉE D'ABORD (game.js finNiveau) : points, record,
    état et sauvegarde posés AVANT les habillages sonores/succès, chacun
    isolé — un incident ne laisse plus la partie « dans le portail » ;
  • FILETS DE RENDU 3D (mode3d.js) : le portail (seul tracé 3D sans filet),
    les bonus, l'acteur ; les filets existants consignent aussi ;
  • GARDES : particules (arc), rectangle arrondi (arcTo non fini),
    promesses Fullscreen rattrapées.

VERT sur v1.15.8, ROUGE sur v1.15.7 (preuve de detection).
Usage : python3 scripts/test_v1158.py [--rouge <racine>]
"""
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUGE = '--rouge' in sys.argv
if ROUGE:
    R = sys.argv[sys.argv.index('--rouge') + 1]
BASE = f'file://{R}/game/index.html'
LANCE = ['--force-device-scale-factor=1', '--mute-audio',
         '--autoplay-policy=no-user-gesture-required',
         '--allow-file-access-from-files', '--disable-application-cache']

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


COUNT_RAF = ("(() => { const o = window.requestAnimationFrame.bind(window); window.__f = 0;"
             "window.requestAnimationFrame = (cb) => o((ts) => { window.__f++; cb(ts); }); return 1; })()")


class Page:
    """Une page de jeu instrumentée."""

    def __init__(self, p, q, w=1280, h=720):
        self.browser = p.chromium.launch(args=LANCE)
        self.page = self.browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1).new_page()
        self.errs, self.cons = [], []
        self.page.on('pageerror', lambda e: self.errs.append(str(e)))
        self.page.on('console', lambda m: self.cons.append(m.text) if m.type == 'error' else None)
        self.page.goto(BASE + '?' + q)
        self.page.wait_for_timeout(300)
        self.page.evaluate(COUNT_RAF)

    def ev(self, code):
        return self.page.evaluate(code)

    def attendre(self, pred, maxs=60, pas=120):
        t0 = time.time()
        s = None
        while time.time() - t0 < maxs:
            s = self.page.evaluate(SNAP)
            if pred(s):
                return s, True
            self.page.wait_for_timeout(pas)
        return s, False

    def close(self):
        self.browser.close()


SNAP = """() => ({ etat: Jeu.etat, eraIdx: Jeu.eraIdx, dist: Math.round(Jeu.dist), frames: Jeu.frames || 0,
  errs: (Jeu.errsImage === undefined) ? null : Jeu.errsImage, portail: Jeu.portail ? Math.round(Jeu.portail.d ?? Jeu.portail.x) : null,
  bandeau: (typeof UI !== 'undefined') ? UI.bandeauTxt : null, alpha: Jeu.ctx.globalAlpha,
  journal: (typeof Journal !== 'undefined') ? Journal.tout() : null })"""


def lancer_3d(st=0, dist=3350):
    return f'era=4&etat=joue&bot=1&dieu=1&mode3d=1&style={st}&dist={dist}'


# ================= T1 : SOURCE =================
mn = src('game/js/main.js')
jr = src('game/js/journal.js')
ga = src('game/js/game.js')
m3 = src('game/js/mode3d.js')
en = src('game/js/entities.js')
ac = src('game/js/art_core.js')
ui = src('game/js/ui.js')
ih = src('game/index.html')
i18 = src('game/js/i18n.js')

print('--- T1 : LE FILET ANTI-PLANTAGE ET LE JOURNAL SONT EN PLACE ---')
check('T1.1 journal.js existe et expose erreur()/filet()/marqueur()/consigner()',
      'const Journal' in jr and all(k in jr for k in ['erreur(e, origine', 'filet(cle, e)', 'marqueur(txt)', 'consigner(niveau']))
check('T1.2 journal.js chargé par index.html avant i18n.js et game.js',
      'js/journal.js' in ih and ih.index('js/journal.js') < ih.index('js/game.js'))
check('T1.3 main.js : requestAnimationFrame(boucle) est demandé AVANT le travail (1re instruction de boucle)',
      'function boucle(ts) {\n    requestAnimationFrame(boucle);' in mn and mn.count('requestAnimationFrame(boucle)') == 2)
check('T1.4 main.js : le corps de boucle est protégé (try/catch → surErreur, état canvas remis, compteur errsImage)',
      'catch (e) { surErreur(e, \'boucle\');' in mn and 'function remettreCanvas()' in mn and 'Jeu.errsImage++' in mn)
check('T1.5 main.js : tempête d\'erreurs → menu de sécurité + écran d\'incident + ESPACE nouvelle chance',
      'TEMPETE_SEUIL = 24' in mn and 'function retourMenuSecurite()' in mn and 'function ecranIncident()' in mn
      and 'if (errPermanente) { nouvelleChance(); return; }' in mn)
check('T1.6 main.js : le démarrage est protégé (try autour de Jeu.init, marqueur de démarrage)',
      "try {\n      Jeu.init(canvas);" in mn and "Journal.marqueur('démarrage du jeu" in mn)
print('--- T1b : LES TRACÉS 3D NON PROTÉGÉS ONT LEUR FILET ---')
check('T1b.1 mode3d.js : le PORTAIL (seul tracé 3D sans filet) est sous try/catch + Journal.filet(\'portail3d\')',
      "try { Portail.draw(ctx, p.x, p.y, this.kObst(dP) * 1.4, J.era, J.t); }" in m3
      and "Journal.filet('portail3d', e)" in m3)
check('T1b.2 mode3d.js : les BONUS sont sous filet (item3d-<type>)',
      "try { ItemsArt.bulle(ctx, it.type, this.kObst(it.d), it.t); }" in m3 and "Journal.filet('item3d-' + it.type, e)" in m3)
check('T1b.3 mode3d.js : l\'ACTEUR est sous filet avec repli vectoriel (dino3d)',
      "Journal.filet('dino3d', e)" in m3 and 'Char.drawDos(ctx, this.pk(0), { t: J.t, skin: peauDino()' in m3)
check('T1b.4 mode3d.js : les filets existants (obstacles, grands décors) consignent AUSSI dans le journal',
      "Journal.filet('obst3d-' + o.k, e)" in m3 and "Journal.filet('granddecor-' + ent.fn, e)" in m3)
check('T1b.5 mode3d.js : marqueur d\'apparition du portail 3D (caméra 1re/3e personne)',
      "Journal.marqueur('portail de fin apparu (3D)" in m3)
print('--- T1c : LA FIN DE TABLEAU EST DÉNOUÉE D\'ABORD ---')
fin = ga[ga.index('  finNiveau() {'):ga.index('  /* v1.10 — FIN DE LA COURSE INFINIE')] if '  finNiveau() {' in ga else ''
check('T1c.1 finNiveau : état + Save.save() posés AVANT la musique/le carillon',
      0 < fin.find('Save.save()') < fin.find('Au.niveauFini()') and fin.find("this.etat = victoire ? 'victoire' : 'finNiveau'") < fin.find('Au.niveauFini()'))
check('T1c.2 finNiveau : habillages sonores et succès isolés (try/catch journalisés)',
      "catch (e) { try { Journal.erreur(e, 'finNiveau/son'); }" in fin and "Journal.erreur(e, 'finNiveau/succès')" in fin)
check('T1c.3 finNiveau : marqueur « portail de fin FRANCHI »',
      "Journal.marqueur('portail de fin FRANCHI — '" in fin)
check('T1c.4 game.js : compteurs d\'images/incidents + marqueur de départ + marqueur 2D du portail',
      'frames: 0, errsImage: 0' in ga and "Journal.marqueur('départ '" in ga and "Journal.marqueur('portail de fin apparu (2D)" in ga)
print('--- T1d : GARDES FINIES ET PROMESSES ---')
check('T1d.1 particules : ctx.arc sous garde finie', '!(tt > 0)) break;' in en and 'ctx.arc(p.x, p.y, tt, 0, 7)' in en)
check('T1d.2 rectangle arrondi : dimensions non finies dégradées (arcTo)', 'if (!isFinite(x) || !isFinite(y) || !isFinite(w) || !isFinite(h) || !isFinite(r)) {' in ac)
check('T1d.3 pleinEcran : les promesses Fullscreen sont rattrapées', 'if (p && p.catch) p.catch(() => { });' in ui and ui.count('if (p && p.catch) p.catch(() => { });') == 2)
check('T1d.4 i18n : les bandeaux d\'incident existent en FR (clé) et EN',
      "'⚠ Incident consigné : voir erreurs.log': '⚠ Incident logged: see erreurs.log'" in i18
      and "'Oups : incidents répétés': 'Oops: repeated incidents'" in i18)
check('T1d.5 journal : chemin NW.js à côté de process.execPath, cap localStorage et taille fichier',
      "'erreurs.log'" in jr and 'MAX_OCTETS: 48000' in jr and 'MAX_ENTREES: 60' in jr)

# ================= T2 : RUNTIME =================
print('--- T2 : RUNTIME — injections d\'exceptions volontaires au portail 3D du Far West ---')
with sync_playwright() as p:
    # -- T2.1 : filet du portail
    pg = Page(p, lancer_3d(0, 3350))
    pg.ev("Portail.draw = function(){ throw new Error('TEST filet portail'); }; 1")
    s, atteint = pg.attendre(lambda s: s['etat'] == 'finNiveau', 40)
    j = s['journal'] or []
    check('T2.1 portail 3D qui lève à chaque image : la course va jusqu\'à la carte (finNiveau), 0 incident de boucle',
          atteint and s['errs'] == 0, f"etat={s['etat']} errs={s['errs']}")
    check('T2.2 le filet est consigné UNE fois (FILET portail3d) avec la pile, dans le journal',
          sum(1 for l in j if 'FILET portail3d' in l) == 1 and any('TEST filet portail' in l for l in j))
    check('T2.3 aucune erreur JavaScript non interceptée', len(pg.errs) == 0, str(pg.errs[:2]))
    pg.close()

    # -- T2.4 : erreur ponctuelle dans le rendu
    pg = Page(p, lancer_3d(0, 3350))
    s, atteint = pg.attendre(lambda s: s['etat'] == 'finNiveau', 40)
    pg.page.wait_for_timeout(600)
    pg.ev("(() => { const o = Jeu.renduMonde.bind(Jeu); let n = 0; Jeu.renduMonde = function(){"
          " if (n++ === 2) { Jeu.ctx.save(); Jeu.ctx.globalAlpha = .5; throw new TypeError('TEST boucle ponctuelle'); }"
          " return o(); }; return 1; })()")
    f0 = pg.ev('Jeu.frames || 0')
    pg.page.wait_for_timeout(1200)
    s = pg.ev(SNAP)
    check('T2.4 une exception ponctuelle ne tue PAS la boucle (images 673→… : +20 en 1,2 s)',
          s['frames'] >= f0 + 15, f"frames {f0} → {s['frames']}")
    check('T2.5 l\'incident est compté (errsImage = 1) et l\'état du canvas est remis (alpha 1)',
          s['errs'] == 1 and s['alpha'] == 1, f"errs={s['errs']} alpha={s['alpha']}")
    j = s['journal'] or []
    check('T2.6 journal : ERREUR boucle avec la pile ET le contexte de jeu',
          any('ERREUR boucle | TypeError: TEST boucle ponctuelle' in l for l in j))
    try:
        ligne = next(l for l in j if 'TEST boucle ponctuelle' in l)
        cj = json.loads(ligne[ligne.index('jeu: ') + 5:])
    except Exception:
        cj = {}
    check('T2.7 le contexte journalisé décrit la scène : mode 3D, tableau 5 Far West, distance, dpr, espèce, options',
          all(k in cj for k in ['mode3d', 'niveau', 'era', 'dist', 'dpr', 'espece', 'opts', 'frames', 'canvas'])
          and cj.get('mode3d') is True and cj.get('niveau') == 5 and cj.get('era') == 'farwest' and cj.get('dpr') == 1,
          json.dumps({k: cj.get(k) for k in ['etat', 'mode3d', 'niveau', 'era', 'dist', 'dpr']}, ensure_ascii=False))
    check('T2.8 bandeau d\'incident affiché au joueur', s['bandeau'] == '⚠ Incident consigné : voir erreurs.log', str(s['bandeau']))
    check('T2.9 aucune erreur JavaScript non interceptée (2)', len(pg.errs) == 0, str(pg.errs[:2]))
    pg.close()

    # -- T2.10 : tempête → menu de sécurité → écran d'incident → ESPACE
    pg = Page(p, lancer_3d(0, 3350))
    s, _ = pg.attendre(lambda s: s['etat'] == 'finNiveau', 40)
    pg.ev("Jeu.__rmOrig = Jeu.renduMonde; Jeu.renduMonde = function(){ throw new TypeError('TEST tempête'); }; 1")
    pg.page.wait_for_timeout(800)
    s = pg.ev(SNAP)
    check('T2.10 tempête d\'erreurs → retour au MENU DE SÉCURITÉ (la partie est abandonnée, pas le jeu)',
          s['etat'] == 'menu', f"etat={s['etat']}")
    n0 = s['errs'] or 0
    pg.page.wait_for_timeout(2500)
    s = pg.ev(SNAP)
    check('T2.11 la boucle reste vivante pendant la tempête (incidents comptés) et aucune erreur non interceptée',
          (s['errs'] or 0) > n0 and len(pg.errs) == 0, f"errs {n0} → {s['errs']}")
    j = s['journal'] or []
    check('T2.12 journal : marqueur TEMPÊTE + erreurs condensées (1 ligne pour 25, pas d\'inondation)',
          any('TEMPÊTE' in l for l in j) and any('(répétée ×' in l for l in j) and len(j) <= 60, f"{len(j)} entrées")
    # écran d'incident en dessin brut (fond #140E26 au centre)
    img = pg.page.screenshot()
    import io
    from PIL import Image
    im = Image.open(io.BytesIO(img)).convert('RGB')
    check('T2.13 erreur PERMANENTE : écran d\'incident peint en dessin brut (fond 20,14,38 au centre)',
          im.getpixel((640, 650)) == (20, 14, 38), str(im.getpixel((640, 650))))
    # ESPACE = nouvelle chance (on retire l'erreur injectée : le jeu reprend)
    pg.ev("Jeu.renduMonde = Jeu.__rmOrig; 1")   # la méthode d'ORIGINE est rendue (la tempête injectée était permanente)
    pg.page.keyboard.press('Space')
    pg.page.wait_for_timeout(100)
    f0 = pg.ev('Jeu.frames || 0')
    pg.page.wait_for_timeout(800)
    s = pg.ev(SNAP)
    check('T2.14 ESPACE depuis l\'écran d\'incident : le jeu reprend (images rendues, menu, canvas propre)',
          s['frames'] > f0 and s['etat'] == 'menu' and s['alpha'] == 1, f"frames {f0} → {s['frames']} etat={s['etat']}")
    pg.close()

    # -- T2.15 : marqueurs de progression (course 3D propre)
    pg = Page(p, lancer_3d(0, 3350))
    s, atteint = pg.attendre(lambda s: s['etat'] == 'finNiveau', 40)
    j = s['journal'] or []
    check('T2.15 jalons du journal : démarrage, départ 3D tableau 5, portail apparu, portail FRANCHI',
          atteint and any('MARQUEUR | démarrage' in l for l in j) and any('départ COURSE 3D tableau 5 (farwest)' in l for l in j)
          and any('portail de fin apparu (3D)' in l for l in j) and any('portail de fin FRANCHI — 3D tableau 5 (farwest)' in l for l in j))
    check('T2.16 course propre : 0 incident de boucle, 0 erreur JS, aucune ligne ERREUR/FILET au journal',
          s['errs'] == 0 and len(pg.errs) == 0 and not any(('ERREUR' in l) or ('FILET' in l) for l in j))
    pg.close()


# -- T3 : NON-RÉGRESSION — le portail 3D du Far West se franchit dans les 7 styles
def un_style(st):
    """un style par thread : chaque thread ouvre SON Playwright synchrone"""
    with sync_playwright() as p:
        pg = Page(p, lancer_3d(st, 3350))
        s, atteint = pg.attendre(lambda s: s['etat'] == 'finNiveau', 60)
        if atteint and not pg.errs:
            pg.page.wait_for_timeout(500)
            pg.page.keyboard.press('Space')
            pg.page.wait_for_timeout(3200)
            s2 = pg.ev(SNAP)
        else:
            s2 = None
        res = {'atteint': atteint, 'errs': len(pg.errs), 'incidents': (s['errs'] if s else None),
               'suivant': bool(s2) and s2['eraIdx'] == 5 and s2['etat'] in ('intro', 'joue'), 'st': st}
        pg.close()
    return res


print('--- T3 : NON-RÉGRESSION — portail 3D du Far West dans les 7 styles + tableau suivant ---')
with ThreadPoolExecutor(max_workers=4) as ex:
    res = list(ex.map(un_style, range(7)))
for r in res:
    check(f'T3.{r["st"] + 1} style {r["st"]} : portail franchi, 0 erreur, tableau suivant (usines) lancé',
          r['atteint'] and r['errs'] == 0 and (r['incidents'] in (0, None)) and r['suivant'], json.dumps(r))

# -- T4 : 2D + fin de tableau dénouée d'abord
with sync_playwright() as p:
    pg = Page(p, 'era=4&etat=joue&bot=1&dieu=1&style=0&dist=3350')
    s, atteint = pg.attendre(lambda s: s['etat'] == 'finNiveau', 40)
    j = s['journal'] or []
    check('T4.1 2D : portail franchi sans erreur, marqueur « FRANCHI — 2D tableau 5 »',
          atteint and len(pg.errs) == 0 and any('portail de fin FRANCHI — 2D tableau 5' in l for l in j))
    pg.close()
    pg = Page(p, lancer_3d(5, 3350))
    pg.ev("Au.niveauFini = function(){ throw new Error('TEST carillon'); }; 1")
    s, atteint = pg.attendre(lambda s: s['etat'] == 'finNiveau', 40)
    j = s['journal'] or []
    check('T4.2 un carillon de fin qui lève n\'empêche PAS la carte (état posé avant) et est journalisé (finNiveau/son)',
          atteint and s['errs'] == 0 and any("ERREUR finNiveau/son | Error: TEST carillon" in l for l in j) and len(pg.errs) == 0)
    pg.close()
    pg = Page(p, lancer_3d(0, 3350))
    s, atteint = pg.attendre(lambda s: s['etat'] == 'finNiveau', 40)
    f0 = pg.ev('window.__f || 0')
    pg.page.keyboard.press('F11')
    pg.page.wait_for_timeout(600)
    check('T4.3 F11 (plein écran navigateur) : aucune promesse Fullscreen rejetée non interceptée',
          len(pg.errs) == 0 and not any('Fullscreen' in c for c in pg.cons), str(pg.errs[:1]))
    pg.close()

print()
print('TOUS LES TESTS PASSENT' if ok else 'DES TESTS ÉCHOUENT (voir FAIL ci-dessus)')
sys.exit(0 if ok else 1)
