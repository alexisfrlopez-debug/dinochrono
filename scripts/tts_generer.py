#!/usr/bin/env python3
"""DINOCHRONO v1.14.0 — génération des voix TTS (retour client).

Demande : « J'aimerais que toutes les bulles de dialogue qui apparaissent
soient dictées en TTS, avec un modèle performant (Piper Siwis et Piper
Tom et des réglages différents pour chaque personnage) ».

Ce script est l'ÉTALE DE FABRICATION des voix (exécuté une fois par
livraison, jamais en jeu) :
  1. EXTRACTEUR — relit le VRAI source (eras.js, boss.js) via node vm :
     les définitions d'obstacles (nom + blague), les répliques du
     gardien. Aucun texte n'est recopié à la main : la source fait foi.
  2. SYNTHÈSE — Piper (modèles performants fr_FR-siwis-medium et
     fr_FR-tom-medium) : chaque clip est cuit AVEC SON RÉGLAGE DE
     PERSONNAGE — famille de voix (siwis/tom) attribuée de façon
     déterministe par personnage + micro-variation de débit (jitter)
     propre à chacun ; le gardien a son profil dédié (Tom posé, lent,
     solennel).
  3. CONDITIONNEMENT — WAV 16 bits → OGG Vorbis q2 22,05 kHz mono
     (~6 Ko/s), écrits dans game/assets/tts/.
  4. MANIFESTE — game/assets/tts/tts_manifest.js : durées, fichiers,
     registre personnage → clips, réglages cuits (documentation).
     Le jeu lit ce manifeste, les voix ne sont jamais refabriquées
     en jeu : rendu déterministe sur toutes les plateformes (navigateur
     comme exe NW.js), sans binaire Piper embarqué.

Usage : python3 scripts/tts_generer.py [--rapide]
  --rapide : ne fabrique qu'un échantillon (contrôle, jamais la livraison).
"""
import hashlib
import json
import os
import subprocess
import sys
import threading
import wave
from concurrent.futures import ThreadPoolExecutor

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RACINE = os.path.join(REPO, 'game')
SORTIE = os.path.join(RACINE, 'assets', 'tts')

VOIX_DIR = os.path.join(REPO, 'work_tts_voix')  # modèles .onnx (hors livraison)
if not os.path.isdir(VOIX_DIR):
    VOIX_DIR = '/home/z/my-project/work/tts/voix'   # bac à sable
VOIX_ONNX = {m: os.path.join(VOIX_DIR, f'fr_FR-{m}-medium.onnx')
             for m in ('siwis', 'tom')}

# ---------------------------------------------------------------------------
# Réglages cuits par personnage — LA spécification client :
# « Piper Siwis et Piper Tom et des réglages différents pour chaque
#   personnage ». length_scale = débit (plus grand = plus lent) ;
#   noise_scale = expressivité ; noise_w_scale = variation phonémique.
# ---------------------------------------------------------------------------
PROFILS = {
    # les obstacles parleurs : deux familles de base
    'siwis':   {'modele': 'siwis', 'ls': 1.02, 'ns': 0.55, 'nw': 0.65,
                'doc': 'obstacles (moitié féminine) — moqueuse, claire, posée'},
    'tom':     {'modele': 'tom',   'ls': 1.02, 'ns': 0.48, 'nw': 0.55,
                'doc': 'obstacles (moitié masculine) — complice, un brin grave'},
    # LE GARDIEN DE L'ÉPOQUE : Tom ralenti et solennel, expressivité
    # contenue — il domine, il ne s'excite pas.
    'gardien': {'modele': 'tom',   'ls': 1.14, 'ns': 0.33, 'nw': 0.50,
                'doc': 'le gardien — Tom posé, lent, autoritaire'},
}
JITTER_MIN, JITTER_PAS, JITTER_N = 0.93, 0.01, 15  # débit propre : ±7 %

# textes des morceaux dynamiques (miroirs EXACTS des templates du jeu ;
# test_v1140 vérifie la cohérence source ↔ manifeste au niveau runtime)
PD = "Ne saute pas : passe dessous !"        # étiquette 2D (volants hauts)
PD3D = "Arrive de face : passe dessous !"     # bandeau 3D (volants hauts)
MOQ_TUEUR = "Hé oui, c'est moi."
MOQS = [
    "Tu m'as vu arriver, quand même ?",
    "C'est lui, le grand coureur du temps ?",
    "Il a raté son propre saut.",
    "Même pas mal. Enfin si, un peu.",
    "On te l'avait dit !",
    "Réessaye… non, reste couché.",
]
FRAGS = {
    'f_causee': "J'ai causé avec",
    'f_et': "et",
    'f_raconte': "Ils m'ont tout raconté.",
    'f_decrit': "M'a décrit ta technique. C'est court.",
    'f_croises': "croisés dans cette époque, et tu t'effondres devant moi ?",
}

_EXTRACT_JS = r"""
const fs = require('fs'), vm = require('vm');
function charger(f, expose) {
  const sb = { console };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(f, 'utf8') + '; this.__out = ' + expose + ';', sb);
  return sb.__out;
}
const E = charger('game/js/eras.js', 'ERAS');
const defs = [];
E.forEach((e, i) => {
  ['obstacles', 'airs', 'obstaclesNuit', 'airsNuit'].forEach(k => {
    (e[k] || []).forEach(d => {
      if (d.nom) defs.push({ era: i, k: d.k, nom: d.nom, blague: d.blague ?? null });
    });
  });
});
const B = charger('game/js/boss.js', '({ lines: BOSS_LINES, base: BOSS_LINE_BASE })');
console.log(JSON.stringify({ defs, lines: B.lines, base: B.base }));
"""


def extraire():
    r = subprocess.run(['node', '-e', _EXTRACT_JS], cwd=REPO,
                       capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit('extraction node impossible : ' + r.stderr[:500])
    return json.loads(r.stdout)


def num_fr(n):
    """2..99 en mots français (le gardien cite le journal vusList)."""
    u = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept',
         'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze',
         'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
    d = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante',
         'soixante', 'quatre-vingt', 'quatre-vingt']
    diz, uni = divmod(n, 10)
    if n < 20:
        return u[n]
    if 70 <= n < 80 or 90 <= n < 100:
        diz, uni = diz - 1, uni + 10
    if diz == 8 and uni == 0:
        return 'quatre-vingts'
    base = d[diz]
    if uni == 0:
        return base
    if uni == 1 and diz != 8:
        return base + '-et-un'
    return base + '-' + u[uni]


def hash_def(era, k, nom):
    return int(hashlib.md5(f'{era}__{k}__{nom}'.encode()).hexdigest(), 16)


def famille_de(era, k, nom):
    """Famille de voix déterministe : 0 = siwis, 1 = tom."""
    return hash_def(era, k, nom) % 2


def jitter_de(era, k, nom):
    """Micro-débit propre au personnage (0,93 → 1,07)."""
    return round(JITTER_MIN + (hash_def(era, k, nom) >> 8) % JITTER_N * JITTER_PAS, 2)


class Ouvrier:
    """Un fil = ses propres modèles Piper (onnxruntime n'est pas garanti
    thread-safe par session partagée : chaque fil charge le sien)."""

    def __init__(self):
        self._locaux = threading.local()

    def voix(self, modele):
        if not hasattr(self._locaux, 'v'):
            from piper_tts import PiperVoice
            self._locaux.v = {m: PiperVoice.load(VOIX_ONNX[m]) for m in VOIX_ONNX}
        return self._locaux.v[modele]

    def wav(self, modele, texte, ls, ns, nw, silence=0.10):
        from piper_tts import SynthesisConfig
        conf = SynthesisConfig(length_scale=ls, noise_scale=ns,
                               noise_w_scale=nw, sentence_silence=silence)
        morc, sr = [], None
        for ch in self.voix(modele).synthesize(texte, conf):
            sr = sr or ch.sample_rate
            morc.append(ch.audio_int16_bytes if hasattr(ch, 'audio_int16_bytes')
                        else ch.audio_int16_array.tobytes())
        return sr, b''.join(morc)


def duree_wav(chemin):
    with wave.open(chemin, 'rb') as w:
        return round(w.getnframes() / w.getframerate(), 3)


def main():
    rapide = '--rapide' in sys.argv
    for chemin in VOIX_ONNX.values():
        if not os.path.exists(chemin):
            sys.exit(f'modèle absent : {chemin} (voir en-tête du script)')
    os.makedirs(SORTIE, exist_ok=True)
    data = extraire()
    defs, lines, base = data['defs'], data['lines'], data['base']

    # ----- 1. plan de fabrication : id → (texte, modèle, réglages cuits)
    plan = []   # (id, texte, modèle, ls, ns, nw, silence)

    def ajoute(cid, texte, profil, ls=None, silence=0.10):
        p = PROFILS[profil]
        plan.append((cid, texte, p['modele'],
                     round(ls if ls is not None else p['ls'], 3), p['ns'], p['nw'], silence))

    registre = {}   # clé de personnage → entrée manifeste
    for seq, d in enumerate(defs):
        fam = 'siwis' if famille_de(d['era'], d['k'], d['nom']) == 0 else 'tom'
        jit = jitter_de(d['era'], d['k'], d['nom'])
        p = PROFILS[fam]
        # le personnage se présente (étiquette de première rencontre)
        ajoute(f'd{seq:03d}_nom', d['nom'], fam, p['ls'] * jit)
        # le gardien le cite (registre gardien : c'est la bouche du
        # gardien qui parle, au débit DU gardien)
        ajoute(f'd{seq:03d}_nomg', d['nom'], 'gardien')
        if d['blague']:
            ajoute(f'd{seq:03d}_blg', d['blague'], fam, p['ls'] * jit)
        registre[f"{d['era']}__{d['k']}__{d['nom']}"] = {
            'fam': 0 if fam == 'siwis' else 1, 'jit': jit,
            'nom': f'd{seq:03d}_nom', 'nomg': f'd{seq:03d}_nomg',
            'blg': f'd{seq:03d}_blg' if d['blague'] else None}

    # « passe dessous » — générique, chaque famille à son régime ; la
    # variante 3D colle AU MOT au bandeau de M3D.spawnObstacle
    ajoute('pd_siwis', PD, 'siwis')
    ajoute('pd_tom', PD, 'tom')
    ajoute('pd3d_siwis', PD3D, 'siwis')
    ajoute('pd3d_tom', PD3D, 'tom')
    # moqueries de la parade : queues de templates (le nom les précède)
    for fam in ('siwis', 'tom'):
        ajoute(f'moqT_{fam}', MOQ_TUEUR, fam)
        for i, m in enumerate(MOQS):
            ajoute(f'moq{i}_{fam}', m, fam)
    # répliques du gardien : drapeau d'époque + repli
    for eid, txt in lines.items():
        ajoute(f'boss_{eid}', txt, 'gardien')
    ajoute('boss_base', base, 'gardien')
    for cid, txt in FRAGS.items():
        ajoute(cid, txt, 'gardien')
    # nombres 2..99 — le gardien compte le journal
    for n in range(2, 100):
        ajoute(f'num_{n}', num_fr(n), 'gardien', silence=0.02)

    if rapide:
        echant = ['d000_nom', 'd000_blg', 'moqT_siwis', 'boss_prehistoire',
                  'f_causee', 'f_croises', 'num_2', 'num_99']
        plan = [t for t in plan if t[0] in echant]

    print(f'plan : {len(plan)} clips pour {len(defs)} personnages-obstacles')

    # ----- 2. synthèse (2 fils, chacun avec SES modèles — pas de session
    # partagée entre fils : chaque personnage garde ses réglages, aucun
    # verrou global ne ralentit l'étale)
    ouvrier = Ouvrier()

    def travail(t):
        cid, texte, modele, ls, ns, nw, silence = t
        wav_c = os.path.join(SORTIE, cid + '.wav')
        ogg_c = os.path.join(SORTIE, cid + '.ogg')
        sr, pcm = ouvrier.wav(modele, texte, ls, ns, nw, silence)
        with wave.open(wav_c, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes(pcm)
        r = subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error',
                            '-i', wav_c, '-ar', '22050', '-ac', '1',
                            '-c:a', 'libvorbis', '-q:a', '2', ogg_c],
                           capture_output=True)
        if r.returncode != 0:
            sys.exit(f'ffmpeg {cid} : ' + r.stderr.decode()[:300])
        dur = duree_wav(wav_c)
        os.remove(wav_c)
        return cid, dur

    clips = {}
    with ThreadPoolExecutor(max_workers=2) as ex:
        for cid, dur in ex.map(travail, plan):
            clips[cid] = {'f': f'assets/tts/{cid}.ogg', 'd': dur}

    # ----- 3. manifeste
    manifest = (
        "/* DINOCHRONO v1.14.0 — manifeste des voix dictées (TTS).\n"
        "   GÉNÉRÉ PAR scripts/tts_generer.py — NE PAS ÉDITER À LA MAIN.\n"
        "   Voix : Piper fr_FR-siwis-medium + fr_FR-tom-medium, réglages\n"
        "   cuits par personnage (cf. TTS_VOIX). Lecture : js/tts.js. */\n"
        "'use strict';\n\n"
        "const TTS_META = " + json.dumps({
            'v': '1.14.0', 'clips': len(clips), 'personnages': len(registre),
            'modeles': ['piper fr_FR-siwis-medium', 'piper fr_FR-tom-medium'],
        }, ensure_ascii=False, indent=2) + ";\n\n"
        "const TTS_VOIX = " + json.dumps(PROFILS, ensure_ascii=False, indent=2) + ";\n\n"
        "const TTS_CLIPS = " + json.dumps(clips, ensure_ascii=False, indent=1) + ";\n\n"
        "const TTS_DEFS = " + json.dumps(registre, ensure_ascii=False, indent=1) + ";\n"
    )
    with open(os.path.join(SORTIE, 'tts_manifest.js'), 'w', encoding='utf-8') as f:
        f.write(manifest)

    tot = sum(c['d'] for c in clips.values())
    poids = sum(os.path.getsize(os.path.join(SORTIE, c))
                for c in os.listdir(SORTIE))
    print(f'OK : {len(clips)} clips, {tot / 60:.1f} min de voix, '
          f'{poids / 1e6:.1f} Mo OGG')


if __name__ == '__main__':
    main()
