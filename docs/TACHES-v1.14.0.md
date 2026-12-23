# 🦖 DINOCHRONO — Journal des tâches v1.14.0

**23/12/2026 — livraison v1.14.0.** Retour client consécutif à la v1.13.5 :
« J'aimerais que toutes les bulles de dialogue qui apparaissent soient
dictées en TTS, avec un modèle performant (Piper Siwis et Piper Tom et
des réglages différents pour chaque personnage) ».

## T1 — LES BULLES DE DIALOGUE SONT DICTÉES ✔

**Demande** : « toutes les bulles de dialogue qui apparaissent soient
dictées en TTS » — les bulles doivent PARLER.

**Périmètre** (les familles de bulles DE DIALOGUE, au sens strict) :
  • **étiquette de première rencontre** (game.js spawnObstacle →
    entities.js) : l'obstacle se présente — « nom » puis « blague »
    (ou « Ne saute pas : passe dessous ! » pour les volants hauts) ;
  • **bandeau 3D de première rencontre** (mode3d.js) : le même
    dialogue, forme bandeau en course 3D — la queue « passe dessous »
    existe en variante 3D collant AU MOT au texte peint (« Arrive de
    face : passe dessous ! ») ;
  • **parade de défaite** (game.js mort → ui.js rParadeDefaite) : le
    tueur (« Hé oui, c'est moi. ») puis chaque figurant moqueur, quand
    SA bulle entre dans la zone lisible — le template choisi est
    mémorisé (moqIdx) : la voix dite est TOUJOURS celle du texte peint ;
  • **cartouche du gardien** (boss.js) : ses trois formes de réplique —
    citations du journal (« J'ai causé avec X et Y : ils m'ont tout
    raconté. »), compteur (« N croisés dans cette époque… ») et
    drapeau d'époque (BOSS_LINES) — chaque réplique dite UNE FOIS, en
    entier, jamais coupée par la rotation visuelle de 2,4 s.

Ne sont PAS dictés (choix documenté) : le sursaut « ! »/« ? » (une
réaction, pas une parole — le jeu a son effet sonore), les
onomatopées peintes « PLOP ! »/« HA HA » (le « HA HA » est une
caption flottante au-dessus du tueur, pas une bulle), les textes
flottants (+75, « LE GARDIEN SE DRESSE »).

**Architecture — PRÉ-FABRICATION, pas de synthèse en jeu** : les voix
sont cuites par scripts/tts_generer.py (exécution ponctuelle, jamais
embarquée) : WAV Piper → OGG Vorbis q2 22,05 kHz mono (~6 Ko/s) dans
game/assets/tts/ + manifeste tts_manifest.js (clips, durées, registre
personnage→clips, réglages cuits). Le jeu (js/tts.js) charge les
clips à la demande en ÉLÉMENTS <audio> mis en cache et les enchaîne
sur « ended » avec l'écart propre à chaque canal ; leur volume suit
le curseur VOLUME (Au.setVolume → TTS.regleVolume). Transport choisi
après le constat antiplantage : sur file:// (jeu ouvert directement
depuis le zip), fetch ET XHR sont bloqués par CORS (origin null) —
seul l'élément <audio> charge une sous-ressource locale partout, y
compris NW.js et http(s), sans erreur console. Rendu déterministe identique navigateur/exe, zéro
dépendance runtime (pas de binaire Piper embarqué), latence nulle.
File FIFO : les dictées s'enchaînent sans jamais se parler dessus ;
TTS.stop() au skip de parade, au reset du gardien, à la frontière
franchie et à chaque nouvelle course. Discipline projet : TTS ne
casse jamais la boucle — tout appel est gardé try/catch, clip
inconnu ignoré silencieusement.

## T2 — PIPER SIWIS + PIPER TOM, RÉGLAGES PAR PERSONNAGE ✔

**Demande** : « un modèle performant (Piper Siwis et Piper Tom et des
réglages différents pour chaque personnage) ».

**Modèles** : fr_FR-siwis-medium et fr_FR-tom-medium (Piper, voix
neurales de qualité « medium », les meilleures françaises du projet
Piper ; téléchargées de rhasspy/piper-voices).

**Réglages cuits par personnage** (dans le clip, par l'atelier) :
  • **famille déterministe** : chaque personnage-obstacle reçoit
    Siwis (féminine) ou Tom (masculine) par hachage stable de
    époque__k__nom — il garde SA voix partout (étiquette, parade) ;
  • **micro-débit propre (jitter)** : length_scale × 0,93..1,07 selon
    le personnage (15 débits distincts sur le registre) — deux
    personnages de la même famille ne débitent jamais pareil ;
  • **profils** : siwis (ls 1,02 / ns 0,55 — claire, moqueuse), tom
    (ls 1,02 / ns 0,48 — complice, un brin grave) et **gardien** (Tom
    ls 1,14 / ns 0,33 — posé, lent, autoritaire : il domine, il ne
    s'excite pas) ; quand le gardien CITE un obstacle, le nom est
    dit au registre gardien (clip dédié _nomg).
  • expressivité (noise_scale) et variation phonémique (noise_w)
    réglés par profil ; silence de phrase 0,10 s (0,02 s nombres).

**Preuves** (test_v1140) : manifeste TTS_VOIX = les 3 profils,
T3.3 : 2 familles + 15 débits distincts ; R8 : chaque figurant
parle dans SA famille (cohérence nom↔queue vérifiée au runtime) ;
R7 : les citations du gardien sont assemblées de ses fragments au
registre gardien.

## T3 — INTERRUPTEURS ✔

  • **OPTIONS → VOIX DICTÉES** (nouvelle entrée, ui.js case 8 —
    options à 12 entrées) : Dictées (défaut) / Coupées ;
    Save.data.opts.voix (util.js, défaut true) ;
  • **VOLUME 0** coupe la dictée comme tout le reste (discipline
    audio du jeu) ;
  • **ANGLAIS** : les voix Siwis/Tom sont FRANÇAISES — une voix
    française lisant l'anglais serait affreuse : en EN la dictée
    est coupée d'office (l'option s'affiche, les bulles écrites
    restent bilingues). Choix documenté dans js/tts.js et i18n.js ;
  • skip de parade / frontière franchie / nouvelle course : silence
    immédiat (TTS.stop).

## Recalages (consignés, jamais silencieux)

  • test_v17.py : « OPTIONS à 11 entrées » → **12** (v1.14 ajoute
    VOIX DICTÉES) ;
  • test_nav_difficulte.py : 8 → **9 taps** pour atteindre RETOUR
    (focus 10 → **11**).

## Tests

`scripts/test_v1140.py` : **64 contrôles** — VERT sur v1.14.0,
ROUGE sur v1.13.5 (21 échecs — preuve de détection ; ni module ni
manifeste ni hooks n'existent en v1.13.5). Sondes :
  • SOURCE : index.html charge manifeste+tts.js ; les 4 appels de
    dictée gardés try/catch ; _parades porte {txt, tts} ; option,
    défauts, traductions EN ;
  • FABRIQUE : 453 clips OGG présents, non vides, en-tête OggS ;
    extraction INDÉPENDANTE du vrai source (node) : les 107
    définitions + 10 drapeaux du gardien TOUS couverts ; nombres
    2..99 ; queues ×2 familles ; les textes dictés sont LES textes
    peints (13 miroirs vérifiés, y compris « réessaye » — l'orthographe
    exacte du jeu) ;
  • RUNTIME : journal de dictée (étiquette/parade/gardien), clips
    RÉELLEMENT chargés (élément <audio> prêt, durée mesurée), gardien : 3 répliques en
    ordre (citations → compteur → drapeau), parade : tueur puis
    moqueurs dans leur famille, skip = silence immédiat, VOLUME 0 /
    option coupée / ANGLAIS = aucune dictée, clip inconnu ignoré,
    aucune erreur JS.
Régression : 21 suites historiques TOUT OK (recalages ci-dessus).

Preuve de CONTENU VOCAL (transcription ASR d'échantillons) :
« Cactus Placide » (d000_nom), « Il sourit. Enfin, il essaie. »
(d000_blg, compris sémantiquement par l'ASR), « La météorite
attendra son tour : c'est MOI qui te garde la sortie. »
(boss_prehistoire), « quatre-vingt-dix-neuf » (num_99), « Crâne de
cousin » (d003_nomg, homophone rendu « coussin » par l'ASR) ;
« Réessaye… » (moq5_siwis) : prononciation prouvée par la
phonémisation Piper /ʁ e ɛ s ɛ j/ — l'ASR approxime sur voix
synthétique, les clips disent le bon texte.

## Livraison

453 clips OGG (14,2 min de voix, 5,8 Mo) ; zip source v1.14.0 ;
REPRISE.md (v1.14.0) ; TACHES-v1.14.0.md ; LISEZMOI v1.14.0 ;
commit + tag v1.14.0 ; GITHUB RESYNCHRONISÉ le
23/12/2026 — le client a déposé un PAT à jour dans le dossier
« Tokens » du Drive (token_git.txt 00:04 UTC, testé VALIDE sur
l'API ET git ; l'ancien upload/token_git.txt du bac à sable
restait périmé) : main poussé 686c38a → 907e434 + étiquettes
v1.13.5 et v1.14.0, 453 clips OGG et manifeste vérifiés sur le
dépôt distant ; MIROIR GIT DRIVE régénéré ; anciennes versions
archivées sur le Drive (règle du dossier « Instructions »).

## Exes v1.14.0 — COMPILÉS le 23/12/2026 (complément de livraison)

Demande : « compile les exe ». Environnement RECONSTRUIT dans le bac
à sable recyclé (NSIS absent au départ) : NSIS 3.13 extrait des paquets
Debian (tools/nsis/) + NW.js v0.122.0 win-x64 (build/app_nw/, nw.dll
333 043 200 o — RÈGLE v1.9) via build/setup-env.sh ; compilation par
scripts/recompiler_exes_v1140.sh (modèle v1134) → build/compiler.sh.
**CORRECTIF CRITIQUE du pipeline** : compiler.sh copiait photos mais
PAS assets/tts — les exe seraient sortis MUETS (aucune voix dictée).
Corrigé : `cp -r game/assets/tts app_nw/assets/tts` (453 clips + le
manifeste vérifiés DANS le runtime assemblé). Recalages de version :
NSI portable + installateur 1.13.5.0 → **1.14.0.0** (VIProductVersion +
!define VERSION), pied de menu en jeu v1.11.0 → **v1.14.0** (oublié
depuis 3 versions ; aucun test ne dépend de la chaîne). LISEZMOI.txt
racine restauré depuis le Drive (v1.14.0, 35 469 o — le commit TTS
l'avait livré au Drive sans le committer au dépôt, le dépôt restait
à 1.13.5).

Résultat (règles v1.9 toutes vertes) :
  • Dinochrono-Portable.exe : 172 738 562 o, SHA-256 5d11891a…a438 ;
  • Dinochrono-Installateur.exe : 172 791 384 o, SHA-256 1c688343…2df8 ;
  • versions internes (blocs VERSIONINFO) : 1.14.0.0 dans les deux ;
  • régression COMPLETE re-passée après compilation : 22 suites
    TOUT OK (v1140, v1135…v110, v19, v17, v15, styles×2, dinos, nav,
    antiplantage, saut, i18n, rejouer_3d, difficulte).

Livraison des exes : dossier Drive « Livrables v1.14.0 » (installateur
+ portable + LISEZMOI remplacés aux côtés du zip source) ; release
GitHub v1.14.0 avec les 2 exe + LISEZMOI en assets et empreintes
SHA-256 dans le corps.
