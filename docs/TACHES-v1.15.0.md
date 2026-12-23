# 🦖 DINOCHRONO — Journal des tâches v1.15.0

**23/12/2026 — livraison v1.15.0.** Retour client consécutif à la v1.14.0,
deux demandes :
1. « Concernant les voix, enlève les. Finalement c'est pas terrible. »
2. « Pour le mode graphique "photo animé", il y a un calque sur l'image
   qui fait une sorte de quadrillage qui ternit l'image, calque absent
   de la cinématique d'échec du même mode graphique. Je préfère
   l'image sans ce quadrillage, elle est plus nette et plus agréable. »

## T1 — RETRAIT COMPLET DES VOIX DICTÉES (TTS) ✔

**Demande** : enlever les voix — la v1.14.0 (toutes les bulles de
dialogue dictées en Piper Siwis + Piper Tom) est ANNULÉE.

**Périmètre du retrait (tout ce que la v1.14.0 avait ajouté)** :
  • `game/js/tts.js` — le module de lecture (file FIFO, éléments
    `<audio>`, cache, journal) : SUPPRIMÉ ;
  • `game/assets/tts/` — le manifeste `tts_manifest.js` + les 453 clips
    OGG Vorbis (~5,8 Mo) : SUPPRIMÉS ;
  • `scripts/tts_generer.py` — l'atelier de fabrication des voix :
    SUPPRIMÉ ;
  • les hooks des QUATRE canaux : étiquette 2D (game.js
    spawnObstacle), bandeau 3D (mode3d.js), parade de défaite (ui.js
    rParadeDefaite — bloc `dejaDit`), cartouche du gardien (boss.js —
    `_ttsCausee`, `ditIdx`/`dits`, deux `TTS.stop()`), tous RETIRÉS ;
  • `game.js` : le journal `moqIdx` de la parade (mémoire du template
    pour la dictée) retrouve sa forme v1.13.5 (moquerie tirée au
    hasard à la construction) ; le `TTS.stop()` de démarrage de
    course disparaît ;
  • `audio.js` : `setVolume` redevient simple (plus de miroir de
    volume vers les éléments `<audio>`) ;
  • `util.js` : plus d'option `voix` dans les défauts de sauvegarde
    (une sauvegarde v1.14 avec `opts.voix` charge sans heurt — clé
    ignorée) ;
  • `i18n.js` : les 4 traductions EN de l'option retirées
    (VOIX DICTÉES / SPOKEN VOICES, etc.) ;
  • `ui.js` : OPTIONS retrouve SES 11 ENTRÉES (case 8 = PLEIN ÉCRAN,
    case 9 = AMNÉSIE, case 10 = RETOUR) ;
  • `index.html` : les deux `<script>` (manifeste + tts.js) retirés ;
  • `build/compiler.sh` : le pipeline exe ne copie plus assets/tts
    (correctif v1.14.0 du pipeline conservé sous forme de commentaire
    d'historique) ;
  • registre de régression : `test_v1140` RETIRÉ (la fonctionnalité
    qu'il vérifiait n'existe plus) — remplacé par `test_v1150` ;
    `scripts/publier_release_v1140.py`, `recompiler_exes_v1140.sh`,
    `livraison_v1140.sh`, `mk_zip_v1140.sh` et `regression_v1140.sh`
    retirés au profit de leurs équivalents v1150.

**Ce qui reste INTACT** : toutes les bulles de dialogue ÉCRITES
(étiquettes, bandeaux 3D, parade moqueuse, cartouche du gardien),
la musique, les effets sonores, les rugissements, les pas, les
ambiances d'époque — le retrait ne touche QUE la dictée vocale.

## T2 — FIN DU « QUADRILLAGE » DU MODE PHOTO ANIMÉ ✔

**Demande** : « un calque sur l'image qui fait une sorte de quadrillage
qui ternit l'image, calque absent de la cinématique d'échec ».

**Cause racine** (établie par sondes pixel) : la TRAME ORDONNÉE
bayer 2×2 de la passe « digitisation » du style 5 (main.js
postTraitement) — `bayer[(py&1)*2+(px&1)]*6-9` pose sur TOUTE l'image
un damier d'offsets −9/−3/+3/+9 avant la posterisation. C'est le
DERNIER artefact plaqué sur l'image après le grain argentique
(retiré v1.13.3) et les scanlines CRT (retirées v1.13.4) ; la
CINÉMATIQUE D'ÉCHEC est peinte sur le calque UI, APRÈS le
post-traitement → jamais de damier : c'est exactement la différence
que le client voyait entre le jeu et la cinématique.

**Correctif** : la passe st 5 ne garde que la POSTERISATION
12 niveaux (`Math.round(v/22)*22` sur le tampon /2,4) — l'identité
« photo digitisée » du style reste (les paliers d'impression
imprimée), mais plus AUCUN motif ne se pose entre l'image et l'œil.
La vignette d'objectif (.26, calque overlay) reste ; le grain du
photo-réalisme (st 3) reste (le retour ne visait que le photo
animé).

**Preuves** (scripts/sonde_damier_v115.py — médiane des écarts-types
de luminance sur fenêtres 4×4 d'une zone unie du ciel, la signature
de la micro-texture du damier) :
  • v1.14.0 (avec trame) : **sd p50 = 2,69-2,84** ;
  • v1.15.0 (sans trame) : **sd p50 = 0,28-0,33** ;
  • cinématique d'échec (référence « nette » du client, v1.14) :
    **sd p50 = 0,68** — v1.15 s'aligne sur elle.
  Garde-fous : la parade de défaite reste nette (0,60), le
  photo-réalisme garde son grain (saut de luminance 13-14 mesuré).

**Recalage documenté — test_v1135 T1.6** : la sonde « sursaut à fond
PLAT » comptait les pixels crème PUR (250±9, 241±10, 222±12). En
v1.14, la trame bayer POUSSAIT les pixels du petit sursaut (17×17 px
à l'écran, 7×7 dans le tampon /2,4) sur le palier crème : les
29-35 px « purs » qu'elle trouvait étaient un ARTEFACT DU DAMIER.
Sans trame, le lissage fond la bulle avec le décor (luminance max
~229-238, palier exact non atteint). La bulle est TOUJOURS peinte en
direct (preuves : renduMonde brut = 180 px crème ; le « ! » bleu
nuit intact) — la sonde mesure désormais son CONTRASTE
(`lumMax ≥ 200`, mesuré 237) en repli du palier exact. v1.13.4
(texture pierre sombre) resterait ROUGE (la pierre ne dépasse pas
200 de luminance locale).

## Tests — test_v1150 (30 contrôles)

VERT sur v1.15.0, ROUGE sur v1.14.0 (21 échecs — preuve de détection :
ni le retrait TTS ni l'absence de damier n'y existent).
  • T1 SOURCE (14) : fichiers supprimés, plus de hook, OPTIONS à 11,
    i18n/Save/compiler.sh propres ;
  • T2 SOURCE (4) : bayer retiré, posterisation/tampon/vignette
    conservés, autres styles intacts ;
  • R1-R9 RUNTIME (12) : plus de module ni de manifeste en mémoire,
    case 8 = PLEIN ÉCRAN, gardien à chaînes, AUCUN `<audio>` créé
    (étiquette comme parade), ciel photo animé sd p50 = 0,28
    (< 1,0 ; v1.14 : 2,69), parade nette (0,60), grain st 3 conservé,
    les 7 styles basculent sans erreur JS.

**Recalages des suites historiques** (tous documentés ici) :
  • test_v17 : OPTIONS 12 → **11 entrées** ;
  • test_v15 : OPTIONS 12 → **11 entrées** ;
  • test_nav_difficulte : RETOUR à **8 taps / focus 10** ;
  • test_v111 : sonde `_parades` — retour aux chaînes directes ;
  • test_v1135 : T1.6 sur `lumMax` (cf. ci-dessus).

## Régression

`scripts/regression_v1150.sh` : 22 suites (test_v1150 + les 21
historiques). test_v1135 recalé (T1.6) : VERT 3 exécutions consécutives
puis aux DEUX passages complets. test_v1132 : T2.1 « vedette » échoue
par FOYERS sous charge (~1 essai sur 10 en isolation il passe : 21/22
OK aux deux passages avec 13/14 et 8/8 OK en runs isolés) — FAUX
POSITIF préexistant documenté : la fenêtre de tol_x=70 autour de l'œuf
capte parfois l'ancrage d'une étiquette de première rencontre
(~gy−140·s−h·s ≈ gy−190) quand un obstacle franchit la même zone ; les
v1132 T2.1 PASS montrent la vedette correctement ancrée à (egg.x, gy).
Aucun recalage nécessaire : le retrait TTS et le retrait bayer ne
touchent AUCUN ctx.translate (aucun ancrage v1.13.2 modifié).

## Livraison

Version 1.15.0.0 partout : package.json, NSI (VIProductVersion +
!define VERSION), pied de menu v1.15.0. Exes : NON recompilés dans
ce bac à sable (pas d'environnement NSIS/NW.js) — recompiler via le
pipeline documenté (compiler.sh ne copie plus assets/tts ; règle
nw.dll 333 043 200 o) ; en attendant, jouer via game/index.html ou
le zip source. Zip source v1.15.0 + SHA-256, miroir git bundle
(main + tag v1.15.0), dossier Drive « Livrables v1.15.0 », archives
des anciennes versions (règle permanente du dossier Instructions).
