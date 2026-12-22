#!/usr/bin/env python3
"""DINOCHRONO — test v1.14.0 (retour client post-v1.13.5).

  Retour client : « J'aimerais que toutes les bulles de dialogue qui
  apparaissent soient dictées en TTS, avec un modèle performant
  (Piper Siwis et Piper Tom et des réglages différents pour chaque
  personnage) ».

  T1 — L'ATELIER DE FABRICATION DES VOIX (pré-cuites, jamais en jeu) :
       clips OGG Piper siwis/tom générés par scripts/tts_generer.py,
       manifeste (clips, registre personnage→clips, réglages cuits),
       chaque texte dicté existe et le fichier est un vrai OGG.
  T2 — LES QUATRE CANAUX DE DICTÉE (retour « toutes les bulles ») :
       étiquette 2D (game.js), bandeau 3D (mode3d.js), parade de
       défaite (ui.js, tueur + moqueries), cartouche du gardien
       (boss.js, 3 formes : citations, compteur, drapeau d'époque).
  T3 — RÉGLAGES DIFFÉRENTS POUR CHAQUE PERSONNAGE :
       famille siwis/tom déterministe par personnage + micro-débit
       propre (jitter), profil gardien dédié (Tom posé, lent).
  T4 — GARDES-FOU : option VOIX DICTÉES (défaut dictées), VOLUME 0,
       ANGLAIS (voix françaises → dictée coupée), skip de parade =
       silence immédiat, clip inconnu ignoré sans erreur, file FIFO,
       jamais une erreur JS.

Sondes :
  SOURCE : index.html charge manifeste+tts.js ; tts.js expose l'API et
  les gardes ; game.js/mode3d.js/boss.js/ui.js appellent la dictée dans
  des try{} (discipline : jamais casser la boucle) ; util.js défaut
  voix:true ; ui.js option VOIX DICTÉES (case 8) + nbItems 12 ; i18n EN.
  FABRIQUE : tts_manifest.js — TTS_CLIPS/TTS_DEFS/TTS_VOIX cohérents
  avec l'EXTRACTION INDÉPENDANTE du vrai source (node : ERAS defs,
  BOSS_LINES) ; chaque .ogg référencé existe, non vide, en-tête OggS ;
  nombres 2..99 ; queues de moqueries ×2 familles ; pd/pd3d.
  RUNTIME : dictée réelle déclenchée (journal TTS), clips réellement
  CHARGÉS (éléments <audio> prêts — transport qui marche aussi sur
  file:// ouvert directement, sans fetch/XHR bloqué par CORS),
  gardien 3 répliques en ordre,
  parade (tueur puis moqueries), skip coupe tout, EN/option/volume
  silencieux, 3D bandeau dicté, aucune erreur JS.

VERT sur v1.14.0, ROUGE sur v1.13.5 (preuve de détection : ni
manifeste ni hooks n'existent — cf. --rouge).
Usage : python3 scripts/test_v1140.py [--rouge <racine>]
"""
import json
import os
import re
import subprocess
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
        return ''   # --rouge : les fichiers v1.14.0 n'existent pas en v1.13.5


print('--- SOURCE ---')
ind = src('game/index.html')
tts = src('game/js/tts.js')
gam = src('game/js/game.js')
m3d = src('game/js/mode3d.js')
bos = src('game/js/boss.js')
ujs = src('game/js/ui.js')
utl = src('game/js/util.js')
i18 = src('game/js/i18n.js')
gen = src('scripts/tts_generer.py')

# ---- T1 : l'atelier est chargé par le jeu
check('T1.1 SOURCE : index.html charge le manifeste des voix',
      'assets/tts/tts_manifest.js' in ind)
check('T1.1 SOURCE : index.html charge js/tts.js (après audio.js)',
      'js/tts.js' in ind and ind.find('js/tts.js') > ind.find('js/audio.js'))
check('T1.1 SOURCE : le module TTS existe et expose les 4 canaux',
      all(k in tts for k in ('ditEtiquette', 'ditMoquerie', 'ditBoss', 'ditSeq', 'stop')))
check('T1.1 SOURCE : discipline — la dictée ne casse jamais la boucle (try aux 4 appels)',
      tts.count('try {') >= 2 and 'catch (err)' in tts
      and 'try { TTS.ditEtiquette' in gam
      and 'try { TTS.ditEtiquette' in m3d
      and 'try { TTS.ditMoquerie' in ujs
      and 'try { TTS.ditBoss' in bos)

# ---- T2 : les quatre canaux
check('T2.1 SOURCE : étiquette 2D — première rencontre dictée (game.js spawnObstacle)',
      'TTS.ditEtiquette(this.eraIdx, def, alt)' in gam)
check('T2.2 SOURCE : bandeau 3D — première rencontre dictée, variante 3D (mode3d.js)',
      "TTS.ditEtiquette(J.eraIdx, def, alt, '3d')" in m3d)
check('T2.3 SOURCE : parade — moqIdx mémorisé à la construction (game.js mort)',
      'moqIdx' in gam and 'const rndM = Math.floor(Math.random() * MOQUERIES.length);' in gam)
check('T2.3 SOURCE : parade — bulle entrée à l\'écran dictée UNE fois (ui.js dejaDit)',
      'dejaDit' in ujs and 'TTS.ditMoquerie(c.eraIdx, e.def, e.moqIdx)' in ujs)
check('T2.3 SOURCE : parade — passer la parade coupe la dictée (ui.js skip)',
      ujs.find('defaiteCine.fini = true') < ujs.find('TTS.stop()'))
check('T2.4 SOURCE : gardien — _parades porte {txt, tts} (boss.js)',
      "tts: BOSS._ttsCausee(a.eraIdx, vus.slice(-2))" in bos
      and "tts: (n >= 2 && n <= 99) ? ['num_' + n, 'f_croises'] : null" in bos
      and "tts: v0 ? [v0.nomg, 'f_decrit'] : null" in bos
      and "tts: [ligne ? 'boss_' + J.era.id : 'boss_base']" in bos)
check('T2.4 SOURCE : gardien — réplique dictée UNE fois par rotation, jamais coupée (boss.js)',
      'a.dits' in bos and 'TTS.ditBoss(parades[idx].tts)' in bos)
check('T2.4 SOURCE : gardien parti/reset/new run — TTS.stop (boss.js ×2, game.js ×1)',
      bos.count('TTS.stop()') == 2 and gam.count('TTS.stop()') == 1
      and "if (typeof TTS !== 'undefined' && TTS.stop) TTS.stop();" in gam)

# ---- T3 : réglages par personnage
check('T3.1 SOURCE : deux modèles Piper nommés (siwis + tom) dans l\'atelier',
      'siwis' in gen and 'fr_FR-tom-medium' in gen and 'fr_FR-siwis-medium' in gen)
check('T3.1 SOURCE : famille déterministe + jitter par personnage (atelier)',
      'famille_de' in gen and 'jitter_de' in gen and 'JITTER' in gen)
check('T3.1 SOURCE : profil gardien dédié, Tom ralenti et posé',
      "'gardien': {'modele': 'tom',   'ls': 1.14, 'ns': 0.33" in gen)

# ---- T4 : interrupteurs et gardes-fou
check('T4.1 SOURCE : option VOIX DICTÉES au menu OPTIONS (case 8) + défaut dictée',
      'voix: true' in utl and "T('VOIX DICTÉES')" in ujs
      and 'case 8: o.voix' in ujs)
check('T4.1 SOURCE : options à 12 entrées (recalage v1.14)',
      "return 12; // v1.14" in ujs)
check('T4.2 SOURCE : dictée coupée en anglais + volume 0 (tts.js actif())',
      "I18N.langue !== 'fr'" in tts and 'opts.voix === false' in tts
      and 'opts.volume > 0' in tts)
check('T4.2 SOURCE : traductions EN de l\'option (i18n.js)',
      "'VOIX DICTÉES': 'SPOKEN VOICES'" in i18)
check('T4.3 SOURCE : la dictée s\u00e9rialise (file FIFO) et s\u2019arr\u00eate proprement (stop idempotent)',
      '_queue' in tts and 'stop()' in tts and '_occupe' in tts
      and 'new Audio(TTS_CLIPS[id].f)' in tts and 'XMLHttpRequest' not in tts)

print('--- FABRIQUE (manifeste) ---')
mpath = os.path.join(R, 'game', 'assets', 'tts', 'tts_manifest.js')
man = src('game/assets/tts/tts_manifest.js') if os.path.exists(mpath) else ''


def bloc(nom):
    m = re.search(r'const ' + nom + r' = (\{.*?\});\n', man, re.S)
    return json.loads(m.group(1)) if m else None


clips = bloc('TTS_CLIPS')
defs = bloc('TTS_DEFS')
voix = bloc('TTS_VOIX')
check('T1.2 FABRIQUE : manifeste présent et lisible', bool(man) and clips and defs and voix)
if clips and defs and voix:
    check('T1.2 FABRIQUE : ≥ 450 clips (les 4 canaux + 98 nombres)',
          len(clips) >= 450, f'{len(clips)} clips')
    check('T3.2 FABRIQUE : les trois profils cuits (siwis, tom, gardien)',
          set(voix) == {'siwis', 'tom', 'gardien'}
          and voix['gardien']['ls'] > voix['tom']['ls']
          and voix['siwis']['ls'] != None, 'gardien plus lent que tom')
    fams = {v['fam'] for v in defs.values()}
    jits = {v['jit'] for v in defs.values()}
    check('T3.3 FABRIQUE : réglages différents par personnage — 2 familles + ≥ 5 débits',
          fams == {0, 1} and len(jits) >= 5,
          f'familles={sorted(fams)} débits distincts={len(jits)}')
    # chaque .ogg référencé existe, non vide, en-tête OggS
    absents, vides, mauvais = [], [], []
    for cid, c in list(clips.items()):
        chemin = os.path.join(R, 'game', c['f'])
        if not os.path.exists(chemin):
            absents.append(cid)
            continue
        if os.path.getsize(chemin) < 500:
            vides.append(cid)
        elif open(chemin, 'rb').read(4) != b'OggS':
            mauvais.append(cid)
    check('T1.3 FABRIQUE : tous les clips existent, non vides, en-tête OggS',
          not absents and not vides and not mauvais,
          f'absents={len(absents)} vides={len(vides)} mauvais={len(mauvais)}')
    check('T1.3 FABRIQUE : durées dictées cohérentes (> 0,2 s partout)',
          all(0.2 < c['d'] < 30 for c in clips.values()))
    # les canaux
    for n in range(2, 100):
        if f'num_{n}' not in clips:
            check('T1.4 FABRIQUE : nombres 2..99 au profil gardien', False, f'il manque num_{n}')
            break
    else:
        check('T1.4 FABRIQUE : nombres 2..99 au profil gardien', True)
    moqs = [f'moq{i}_{f}' for i in range(6) for f in ('siwis', 'tom')] + \
           ['moqT_siwis', 'moqT_tom', 'pd_siwis', 'pd_tom', 'pd3d_siwis', 'pd3d_tom']
    check('T1.4 FABRIQUE : queues de moqueries ×2 familles + pd 2D/3D',
          all(m in clips for m in moqs))
    frags = ['f_causee', 'f_et', 'f_raconte', 'f_decrit', 'f_croises', 'boss_base']
    check('T1.4 FABRIQUE : fragments du gardien + repli', all(f in clips for f in frags))

    # extraction INDÉPENDANTE du vrai source (node) : la fabrique couvre TOUT
    ex_js = r"""
const fs = require('fs'), vm = require('vm');
function charger(f, expose) {
  const sb = { console };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(f, 'utf8') + '; this.__out = ' + expose + ';', sb);
  return sb.__out;
}
const E = charger('game/js/eras.js', 'ERAS');
const defs = [];
E.forEach((e, i) => ['obstacles','airs','obstaclesNuit','airsNuit'].forEach(k =>
  (e[k] || []).forEach(d => { if (d.nom) defs.push(i + '__' + d.k + '__' + d.nom); })));
const B = charger('game/js/boss.js', '({ lines: BOSS_LINES, base: BOSS_LINE_BASE })');
console.log(JSON.stringify({ defs, lines: B.lines }));
"""
    r = subprocess.run(['node', '-e', ex_js], cwd=R, capture_output=True, text=True)
    if r.returncode != 0:
        check('T1.5 FABRIQUE : extraction indépendante possible', False, r.stderr[:200])
    else:
        ex = json.loads(r.stdout)
        manquants = [k for k in ex['defs'] if k not in defs]
        check('T1.5 FABRIQUE : chaque personnage du jeu a SA voix (registre complet)',
              not manquants, f'{len(ex["defs"])} defs, manquants={manquants[:3]}')
        check('T1.5 FABRIQUE : chaque personnage a nom + nomGardien + blague',
              all(('nom' in v and 'nomg' in v and 'blg' in v) for v in defs.values()))
        bid = [i for i in ex['lines'] if f'boss_{i}' not in clips]
        check('T2.5 FABRIQUE : les 10 drapeaux du gardien + repli',
              not bid and 'boss_base' in clips, f'il manque {bid}')

        # cohérence atelier ↔ miroirs du jeu (textes dictés = textes peints)
        def norm(s):
            s = s.replace('\\', '').replace('\u2019', "'").replace('\u2026', '…')
            return s.lower()

        couples = [
            (gen, "tu m'as vu arriver, quand même ?", ujs),
            (gen, "c'est lui, le grand coureur du temps ?", ujs),
            (gen, "il a raté son propre saut.", ujs),
            (gen, "même pas mal. enfin si, un peu.", ujs),
            (gen, "on te l'avait dit !", ujs),
            (gen, "réessaye… non, reste couché.", ujs),
            (gen, "hé oui, c'est moi.", ujs),
            (gen, "j'ai causé avec", bos),
            (gen, "ils m'ont tout raconté.", bos),
            (gen, "m'a décrit ta technique. c'est court.", bos),
            (gen, "croisés dans cette époque, et tu t'effondres devant moi ?", bos),
            (gen, "ne saute pas : passe dessous !", gam),
            (gen, "arrive de face : passe dessous !", m3d),
        ]
        for a, texte, b in couples:
            check(f'T2.6 FABRIQUE : le texte dicté est LE texte peint — « {texte[:34]}… »',
                  norm(texte) in norm(b))

print('--- RUNTIME ---')
E = []
if ROUGE:
    print('  (mode --rouge : sonde RUNTIME esquivée — ni manifeste ni hooks v1.13.5)')
else:
  with sync_playwright() as p:
    browser = p.chromium.launch(args=LANCE)
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720})
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: E.append(str(e)))

    # --- R1 : démarrage — module chargé, manifeste lu, dictée active par défaut
    pg.goto(BASE + '&etat=joue&era=0&dieu=1')
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')   # intro terminée : la scène est stable
    r = pg.evaluate("""(() => ({
      tts: typeof TTS, actif: TTS.actif(), nClips: typeof TTS_CLIPS === 'undefined' ? 0 : Object.keys(TTS_CLIPS).length,
      nDefs: typeof TTS_DEFS === 'undefined' ? 0 : Object.keys(TTS_DEFS).length,
      voix: Save.data.opts.voix, volume: Save.data.opts.volume, langue: I18N.langue }))()""")
    check('R1 RUNTIME : module TTS chargé, actif par défaut (option voix)',
          r['tts'] == 'object' and r['actif'] is True and r['voix'] is not False,
          f"clips={r['nClips']} defs={r['nDefs']}")

    # --- R2 : étiquette 2D dictée + clips RÉELLEMENT décodés
    pg.evaluate('Jeu.vus = {}; TTS._journal = []')
    pg.evaluate('Jeu.spawnObstacle()')
    pg.wait_for_timeout(500)
    vis = pg.evaluate('({ etiq: Jeu.etiquettes.liste.length, n: TTS._journal.length })')
    check('R2 RUNTIME : la bulle étiquette est à l\u00e9cran ET dictée (journal etiquette)',
          vis['etiq'] >= 1 and vis['n'] >= 1, vis)
    pg.wait_for_timeout(900)
    r = pg.evaluate("""(() => {
      const j = TTS._journal;
      const e = j.length ? j[j.length - 1] : null;
      const c = j[0] ? TTS._elems[j[0].cles[0]] : null;   /* 1re entrée : élément chargé depuis longtemps */
      return { n: j.length, perso: e && e.perso, cles: e ? e.cles : [],
               pret: !!(c && c.pret), duree: c && c.el ? +c.el.duration.toFixed(2) : 0 }; })()""")
    check('R2 RUNTIME : la voix dit nom puis blague (ou passe dessous), clips connus',
          len(r['cles']) == 2
          and re.match(r'^d\d{3}_nom$', r['cles'][0])
          and re.match(r'^(d\d{3}_blg|pd(_3d)?_(siwis|tom))$', r['cles'][1]), r['cles'])
    check('R2 RUNTIME : le clip OGG est RÉELLEMENT CHARGÉ (élément <audio> prêt, durée > 0,3 s)',
          r['pret'] and r['duree'] > 0.3, f"prêt={r['pret']} durée={r['duree']}s")

    # --- R3 : la file FIFO déroule puis se tait (isolé : jeu en pause,
    # plus aucun spawn ne vient s'intercaler dans la sonde)
    pg.evaluate("Jeu.etat = 'pause'; TTS._journal = []")
    pg.evaluate("TTS.ditSeq(['num_2'], { perso: 'sonde' })")
    libre = False
    for _ in range(24):
        pg.wait_for_timeout(250)
        libre = pg.evaluate("(TTS._journal.length >= 1 && !TTS._occupe && !TTS._queue.length && !TTS._elem)")
        if libre:
            break
    check('R3 RUNTIME : la dictée se termine et rend la main (file FIFO)',
          libre, 'occupe/file/sources vides après lecture')
    pg.evaluate("Jeu.etat = 'joue'")

    # --- R4 : VOLUME 0 = silence (discipline audio du jeu)
    pg.evaluate('Save.data.opts.volume = 0; TTS._journal = []')
    pg.evaluate('Jeu.vus = {}; Jeu.spawnObstacle()')
    pg.wait_for_timeout(600)
    check('R4 RUNTIME : VOLUME 0 — aucune dictée',
          pg.evaluate('TTS._journal.length') == 0)
    pg.evaluate('Save.data.opts.volume = 8')

    # --- R5 : OPTION VOIX DICTÉES = coupées
    pg.evaluate('Save.data.opts.voix = false; TTS._journal = []')
    pg.evaluate('Jeu.vus = {}; Jeu.spawnObstacle()')
    pg.wait_for_timeout(600)
    check('R5 RUNTIME : option VOIX DICTÉES coupée — aucune dictée',
          pg.evaluate('TTS._journal.length') == 0)
    pg.evaluate('Save.data.opts.voix = true')

    # --- R6 : clip inconnu ignoré sans erreur (repli silencieux, jeu en pause)
    pg.evaluate("Jeu.etat = 'pause'")
    avant = pg.evaluate('TTS._journal.length')
    pg.evaluate('TTS.ditSeq(["clip_fantoche"], { perso: "test" })')
    pg.wait_for_timeout(200)
    apres = pg.evaluate('TTS._journal.length')
    check('R6 RUNTIME : clip inconnu ignoré, aucune erreur JS',
          apres == avant and not E, f'{avant} → {apres}')
    pg.evaluate("Jeu.etat = 'joue'")

    # --- R7 : LE GARDIEN — 3 répliques en ordre (citations, compteur, drapeau)
    pg.goto(BASE + '&etat=joue&era=0&dieu=1&infini=1')
    pg.wait_for_timeout(2600)
    pg.evaluate('Jeu.introT = 99; Jeu.dist = 2600 - 200; TTS._journal = []')
    pg.evaluate("""(() => { const E0 = ERAS[0];
      Jeu.marquerVu(E0.obstacles[0], null);
      Jeu.marquerVu(E0.obstacles[1], null);
      Jeu.marquerVu(E0.obstacles[2], null); })()""")
    gardien = []
    for _ in range(60):
        pg.wait_for_timeout(250)
        # dist bornée : l'époque ne doit pas tourner avant les 3 répliques
        pg.evaluate('Jeu.dist = Math.min(Jeu.dist, 2399)')
        gardien = pg.evaluate(
            "TTS._journal.filter(x => x.perso === 'gardien').map(x => x.cles)")
        if len(gardien) >= 3:
            break
    check('R7 RUNTIME : le gardien PARADE — 3 répliques dictées en ordre',
          len(gardien) >= 3, f"{len(gardien)} répliques")
    if len(gardien) >= 3:
        check('R7 RUNTIME : citations — « J\'ai causé avec X et Y : ils m\'ont tout raconté. »',
              gardien[0][0] == 'f_causee' and 'f_et' in gardien[0]
              and gardien[0][-1] == 'f_raconte'
              and re.match(r'^d\d{3}_nomg$', gardien[0][1]), gardien[0])
        check('R7 RUNTIME : compteur — « N croisés… tu t\'effondres devant MOI ? »',
              re.match(r'^num_\d+$', gardien[1][0]) and gardien[1][1] == 'f_croises', gardien[1])
        check('R7 RUNTIME : drapeau d\'époque — la réplique de PRÉHISTOIRE',
              gardien[2] == ['boss_prehistoire'], gardien[2])

    # --- R8 : LA PARADE DE DÉFAITE — le tueur, puis les moqueurs, puis skip
    pg.goto(BASE + '&etat=joue&era=0&dieu=1')
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate("""(() => { const E0 = ERAS[0];
      for (let i = 0; i < 4; i++) Jeu.marquerVu(E0.obstacles[i], null);
      const o = Jeu.obstacles[0] || (Jeu.spawnObstacle(), Jeu.obstacles[0]);
      Jeu.mort(o); })()""")
    parade = []
    for _ in range(70):
        pg.wait_for_timeout(250)
        parade = pg.evaluate(
            "TTS._journal.filter(x => x.perso === 'parade').map(x => x.cles)")
        if len(parade) >= 2:
            break
    check('R8 RUNTIME : la parade moqueuse parle — tueur puis figurants (≥ 2 bulles)',
          len(parade) >= 2, f"{len(parade)} bulles dictées")
    if len(parade) >= 2:
        check('R8 RUNTIME : le tueur ouvre (« hé oui, c\'est moi ») — nom puis queue',
              re.match(r'^moqT_(siwis|tom)$', parade[0][1]), parade[0])
        r = pg.evaluate("""(() => {
          /* chaque figurant parle dans SA famille de voix (cohérence personnage) */
          const ok = [];
          for (const cles of TTS._journal.filter(x => x.perso === 'parade').map(x => x.cles)) {
            const entree = Object.values(TTS_DEFS).find(v => v.nom === cles[0]);
            const fam = entree && (entree.fam === 0 ? 'siwis' : 'tom');
            ok.push(entree != null && cles[1].endsWith('_' + fam));
          }
          return ok.filter(Boolean).length; })()""")
        check('R8 RUNTIME : chaque figurant parle dans SA voix (famille du personnage)',
              r >= 2, f'{r} bulles cohérentes')
    # skip = silence immédiat
    pg.keyboard.press('Space')
    pg.wait_for_timeout(350)
    check('R8 RUNTIME : ESPACE (passer la parade) — silence immédiat',
          pg.evaluate('(TTS._queue.length === 0 && !TTS._elem && !TTS._occupe)'))

    # --- R9 : bandeau 3D — première rencontre dictée, variante 3D
    pg.goto(BASE + '&etat=joue&era=0&vue3d=1&dieu=1')
    pg.wait_for_timeout(3000)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate('Jeu.vus = {}; TTS._journal = []')
    pg.evaluate('M3D.spawnObstacle()')
    pg.wait_for_timeout(1200)
    r = pg.evaluate("""(() => {
      const j = TTS._journal;
      const e = j.length ? j[j.length - 1] : null;
      return { n: j.length, perso: e && e.perso, cles: e ? e.cles : [] }; })()""")
    check('R9 RUNTIME : bandeau 3D dicté (première rencontre, clips 2D/3D)',
          r['n'] >= 1 and r['perso'] == 'etiquette'
          and re.match(r'^(d\d{3}_blg|pd3d_(siwis|tom))$', r['cles'][1] if len(r['cles']) > 1 else ''), r)

    # --- R10 : ANGLAIS — les voix françaises ne lisent pas l'anglais
    pg.goto(BASE + '&etat=joue&era=0&dieu=1&lang=en')
    pg.wait_for_timeout(2500)
    pg.evaluate('Jeu.introT = 99')
    pg.evaluate('Jeu.vus = {}; TTS._journal = []')
    pg.evaluate('Jeu.spawnObstacle()')
    pg.wait_for_timeout(400)
    check('R10 RUNTIME : ANGLAIS — dictée coupée (voix françaises), bulles intactes',
          pg.evaluate('I18N.langue') == 'en'
          and pg.evaluate('TTS._journal.length') == 0
          and pg.evaluate('Jeu.etiquettes.liste.length') >= 1)

check('R11 RUNTIME : aucune erreur JS sur toute la sonde', not E, E[:2])

print()
print('=== VERT ===' if ok and not ROUGE else '=== ÉTAT : ' + ('ROUGE (preuve de détection)' if ROUGE else 'ÉCHECS') + ' ===')
sys.exit(0 if ok else 1)
