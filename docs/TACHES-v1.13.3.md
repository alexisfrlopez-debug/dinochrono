# 🦖 DINOCHRONO — Journal des tâches v1.13.3

**22/12/2026 — livraison v1.13.3.** L'instruction 2.txt du dossier
« Instructions » du Drive (déposée pendant la livraison v1.13.2, exécutée
immédiatement après) : deux corrections du confort de lecture, prouvées par
sonde rouge/vert (`scripts/test_v1133.py`, 17 contrôles) et revue visuelle
VLM sur captures.

## T1 — Plus de grain en mode PHOTO ANIMÉ ✔

**Demande** : « dans le mode graphique "photo animée" il y a un calque en
premier plan qui rajoute un grain dans l'image, et ça n'est pas très
agréable. je voudrais que ce calque soit supprimé afin que l'image soit
aussi nette que dans la cinématique de défaite ».

**Cause racine** : le grain venait de DEUX sources, toutes deux absentes
de la cinématique de défaite (qui se peint APRÈS le post-traitement,
sur le calque net) :

| source | fichier | nature |
| --- | --- | --- |
| calque premier plan pré-rendu | main.js `obtenirOverlay(5)` | grain argentique alpha 0,09 blitté sur TOUTE l'image après la passe « digitisation » |
| grain cuit dans les tuiles de décor | art_styles.js `TraitementTuiles` st 5 | `StylesArt.grain()` alpha 0,13 fondu dans loin/mi/sol |

**Correctif** : les DEUX grains sont retirés. Les scanlines CRT et le
vignettage d'objectif RESTENT : c'est l'identité « borne d'arcade 1992 »
du style (si tu les veux aussi plus discrets, dis-le — retrait en une
ligne). Le style PHOTO-RÉALISME (st 3) garde son grain : le retour ne
parle que du mode photo animé.

**Preuves** (test_v1133, rouge sur v1.13.2 / vert sur v1.13.3) :
- source : le bloc overlay st 5 ne contient plus `grainTile`, celui du
  st 3 le garde (garde-fou) ; les tuiles st 5 ne reçoivent plus
  `StylesArt.grain()`, celles des styles 2/3 la gardent (garde-fou) ;
- runtime déterministe : re-postériser les tuiles st 5 est un NO-OP
  (tout pixel opaque déjà multiple de 51) — **0 écart** sur loin/mi/sol
  contre **7 796 écarts cumulés** sur v1.13.2 (5 307 + 433 + 2 056) ;
- revue VLM des captures gameplay (Égypte, Préhistoire) : « clean image
  with no film-grain speckle/noise overlay », scanlines toujours
  visibles, HUD et scène lisibles.

## T2 — Polices agrandies dans les bulles des cinématiques de défaite ✔

**Demande** : « je voudrais agrandir les polices de caractères dans les
bulles des cinématiques de défaite afin de faciliter la lecture ».

**Correctif** (ui.js, `rParadeDefaite`) : police **15,5 → 21 px**
(×~1,35) ; boîte 58 → **78 px** (1 ligne) / 80 → **108 px** (2 lignes) ;
queue, interlignes et marge de repli (36 → 44) à la même échelle. Le
repli deux lignes absorbe les moqueries longues, FR comme EN.

**Preuves** (test_v1133) :
- source : plus aucun 15,5 dans ui.js ; les deux lignes passent à
  `size: 21` et la mesure de repli à 21 px ;
- repli (FR et EN) : la plus large des moqueries — avec le PLUS LONG
  nom d'obstacle des 10 époques (« Food truck « Wraps du Futur » » /
  « "Wraps of the Future" Truck ») — tient sur ses deux lignes
  (423/424 px ≤ 426) ;
- écran : parade forcée (5 figurants, moqueries courtes d'une ligne) —
  la plus haute course de pixels crème mesure **78×s** (50 px à 720p,
  seuil conscient de l'échelle Jeu.s=2/3) contre **58×s** avant ;
- revue VLM : textes « clearly larger and very legible », aucun
  débordement hors des bulles (cartoon et photo animé).

## Non-régressions

test_v1133 (17) + v1132, v1131, v113, v112, v111, v110, v19, v17, v15,
styles_v14, styles_v16, dinos, nav_difficulte, antiplantage, saut, i18n,
rejouer_3d, difficulte : **TOUT OK** (18 suites, aucune erreur JS).

## Livraison

- NSI / package.json : **1.13.3.0** ;
- exes recompilés (règle v1.9 : > 140 Mo, nw.dll 333 043 200 o) ;
- release GitHub **v1.13.3** (exes + LISEZMOI + zip source + SHA-256) ;
- Drive : dossier « Dinochrono - Livrables v1.13.3 » + miroir bundle/zip
  + REPRISE + TACHES ; ANCIENNES VERSIONS ARCHIVÉES (Livrables v1.13.2 →
  ARCHIVE/Livrables, TACHES-v1.13.2.md → ARCHIVE/TACHES, zip source
  v1.13.2 → ARCHIVE/Sources, instruction 2.txt exécutée → ARCHIVE/
  « Instructions exécutées »).
