# 🦖 DINOCHRONO — Journal des tâches v1.13.2

**22/12/2026 — livraison v1.13.2.** L'instruction en attente du dossier
« Instructions » du Drive (fichier `1.txt`, consigné dans REPRISE.md au
moment du nettoyage) : deux corrections du rendu 2D, prouvées par sonde
rouge/vert (`scripts/test_v1132.py`, 16 contrôles) et revue visuelle VLM
sur captures zoomées.

## T1 — La ligne d'horizon passe en arrière-plan de tous les décors ✔

**Demande** : « en mode 2D, la ligne d'horizon doit passer en arrière plan
de tous les décors ».

**Cause racine** : le trait d'horizon était peint EN DERNIER, par-dessus
les silhouettes :

| élément | où il vivait | ordre de peinture |
| --- | --- | --- |
| trait net du JEU ORIGINAL (+ sa compagne bosselée) | tuile « sol » de l'époque (`art_eras_b.js`) | après couches loin/mi → **tranchait mesas et cactus** |
| trame d'horizon PIXEL (style 1) | `StylesArt.sol` | après la couche « mi » → coupait les troncs |
| arête éclairée RÉALISME/PHOTO (styles 2-3) | `StylesArt.sol` | idem |
| trait de sol CRAYON (style 4) | `StylesArt.sol` | idem |

**Correctif** : nouvelle passe `Jeu.ligneHorizon(ctx)` appelée AVANT
`defile('loin')` — la première chose peinte après le ciel. Le trait du
classique y a déménagé (la tuile sol de l'époque ORIGINAL ne garde que
les cailloux) et les traits de style ont leur propre
`StylesArt.ligneHorizon` (la moitié basse des traits est recouverte par
le remplissage du sol : chaque trait reste lisible juste au-dessus du
bord, sans jamais couper une silhouette). Les éléments VOLANTS par
nature (nuages, soleil/lune, météorite, OVNI, largage du ptérodactyle)
restent au-dessus de la ligne, dans le ciel.

**Preuves** (test_v1132, rouge sur v1.13.1 / vert sur v1.13.2) :
- ordre de rendu sondé frame par frame : `ligne` → `style-ligne` →
  `defile:loin` → `defile:mi` → `defile:sol` (la v1.13.1 n'avait pas
  de passe `ligne` du tout) ;
- tuile « sol » ORIGINAL : 506 pixels sombres en tête de tuile sur
  v1.13.1 contre **0** sur v1.13.2 ;
- E2E pixel mode original : ligne **continue 1 276-1 280 px** sur
  v1.13.1 (elle traversait tout) contre **52-84 px interrompus** sur
  v1.13.2 (médiane sur 5 frames) — elle ne court plus que dans les
  intervalles entre décors ;
- revue VLM : « the line is INTERRUPTED … silhouettes now render in
  front of the line, which matches the client instruction » (original),
  trame pixel et arête réaliste cachées derrière pyrammes/palmiers,
  trait crayon interrompu aux troncs.

## T2 — Les animations non volantes ne flottent plus ✔

**Demande** : « pour les animations d'arrière-plan, lorsqu'elles
représentent des personnages ou objets qui ne sont pas censés voler
(par leur nature ou le contexte de l'animation), fais en sorte qu'elles
ne donnent pas l'impression d'être suspendus en l'air ».

**Cause racine** : en 2D, TOUTES les scènes d'arrière-plan étaient
ancrées HAUT AU-DESSUS de l'horizon (la 3D, elle, posait déjà tout au
sol via `m3d.proj(…, 0, …)`) :

| animation | ancrage avant | ancrage v1.13.2 |
| --- | --- | --- |
| easter eggs « vedette » (jour, gags.js) | `J.gy − 190` | **`J.gy`** |
| tapis nocturne (folklore v1.11, gags.js) | `J.gy − 236` | **`J.gy`** |
| panneaux de mots cachés (secrets.js) | `J.gy − 236` | **`J.gy`** |
| gardien de fin d'époque (boss.js, 2D) | `J.gy − 140` | **`J.gy`** |
| mât du fanion « GAG ! » (gags.js `_vedette`) | suspendu à −305 | **planté au sol de la scène**, sur le côté, il ondule autour de son pied |

Les personnages posent désormais les pieds sur la ligne d'horizon ; la
bande de sol repeinte après eux masque leurs talons : ils sont « plantés »
au fond de la piste. Les éléments censés voler (OVNI, chauves-souris,
T-Rex abstait par rayon tracteur, météorite, pigeon, aigle) restent en
l'air — c'est leur nature ou le contexte de leur animation.

**Preuves** (test_v1132, interception de `ctx.translate` du canvas de
jeu — déterministe, indépendant du scroll) :
- vedette : 13 frames ancrées à `(egg.x, J.gy)`, **0** à `gy − 190` ;
  projecteur doré : 39 pixels dorés dans la bande [gy−25, gy−5] contre
  **0** sur v1.13.1 (l'ellipse s'arrêtait à gy−55) ;
- tapis nocturne : 26 ancrages à `J.gy`, 0 à `gy − 236` ;
- panneau secret : 14 ancrages à `J.gy`, 0 à `gy − 236` ;
- boss : 10 ancrages à `(bx, J.gy)`, 0 à `gy − 140` ; sonde `_dbg2d`
  inchangée (le gardien se poste et parade comme avant) ;
- revue VLM : raptors du feu de camp, panneau « CHANTIER T. REX »,
  pyramide assistée et gardien couronné — tous « planted at the
  horizon », « nothing reads as hovering ».

## Non-régressions

test_v1132 (16) + v1131, v113, v112, v111, v110, v19, v17, v15, v14
(styles_v14), styles_v16, dinos, nav_difficulte, antiplantage, saut,
i18n, rejouer_3d, difficulte : **TOUT OK** (17 suites, aucune erreur JS).

## Livraison

- NSI / package.json : **1.13.2.0** ;
- exes recompilés (règle v1.9 : > 140 Mo, nw.dll 333 043 200 o) ;
- release GitHub **v1.13.2** (exes + LISEZMOI + zip source + SHA-256) ;
- Drive : dossier « Dinochrono - Livrables v1.13.2 » + miroir bundle/zip
  + REPRISE/TACHES ; ANCIENNES VERSIONS ARCHIVÉES conformément à la
  règle du dossier « Instructions » (Livrables v1.13.1 → ARCHIVE,
  TACHES-v1.13.1.md → ARCHIVE, zip source v1.13.1 → ARCHIVE, fichier
  d'instruction 1.txt exécuté → ARCHIVE).
