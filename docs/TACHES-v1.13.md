# 🦖 DINOCHRONO — Journal des tâches v1.13.0

**22/12/2026 — livraison v1.13.0.** Les trois demandes du retour client
après la v1.12, toutes livrées avec pipeline d'assets neufs (image-to-image
par espèce), tests dédiés (`scripts/test_v113.py`) et double revue visuelle
VLM sur rendus isolés + captures en course.

## T1 — Choix du dinosaure : 6 ESPÈCES, pas 6 couleurs ✔

**Demande** : « concernant les choix de dinosaure, je veux qu'en plus des
couleurs différentes ce soient des types de dino différents ».

- `DINO_SKINS` porte un champ `espece` : REX=T-Rex, PIROLETTE=**ptérodactyle**
  (crête+bec+ailes), BLUB=**vélociraptor** (plumes, silhouette fine),
  CARAMEL=**tricératops** (collerette+3 cornes), MENTHE=**stégosaure**
  (plaques dorsales+thagomizer), NOUGAT=**ankylosaure** (bosse cuirassées+
  queue-masse). Sous-titres FR/EN réécrits (i18n).
- Cartoon (2D) : nouveau module `EspeceArt` — têtes, crêtes dorsales, bouts
  de queue et ailes PAR ESPÈCE (vue profil `Char.draw` ET vue de dos
  `Char.drawDos` pour la course 3D). La ptérodactyle bat des ailes en
  permanence (vite en l'air) et ses ailes sont à SA couleur.
- Photo animé : chaque espèce a SES photos (cf. T2).
- PUREMENT COSMÉTIQUE : la boîte de collision et la physique ne changent
  pas (testés) — les records restent honnêtes.

## T2 — PHOTO ANIMÉ : l'acteur articulé, détaillé, droit, fidèle ✔

**Demande** : « en mode graphique "photo animé", j'aimerais que le
dinosaure soit plus détaillé niveau textures, plus articulé (membres
articulés, bouche qui s'ouvre et se ferme, battements d'ailes), et qu'il
reste dans la même orientation quand il saute ou vole, et que le dino des
cinématiques soit le même que celui en jeu ».

- **6 ESPÈCES EN STOP-MOTION** : pipeline neuf (scripts/photos_v113_*:
  bases par image-to-image depuis l'art vectoriel quand la génération libre
  échouait — le ptérodactyle devenait un dragon ! — puis 9 poses par
  espèce : f0 course A bouche fermée, **f1 MÊME pose A bouche OUVERTE**
  (la paire appariée = la mâchoire CLAQUE réellement), f2 course B, f3
  course C, f4 envol HORIZONTAL, f5 épuisé ; + vues de dos d0/d1/d2
  (course 3D) + ailes détachées (ptéro, Pégasaure).
- **BOUCHE** : la paire f0/f1 anime la mâchoire en course (pant de
  course), pendant le souffle de feu, à la mort. **AILES** : le ptéro
  déploie les siennes en l'air (battements rapides), le pouvoir AILES
  bat une paire de Pégasaure photo pour toutes les espèces — visibles
  aussi en 3D (elles manquaient).
- **MEMBRES ARTICULÉS** : 4 poses de course réellement différentes
  (A/B/C/B — le choppy MK), l'envol horizontal, l'épuisé béant.
- **ORIENTATION CONSTANTE** : plus AUCUNE rotation d'ensemble au saut ni
  au vol (retour client v1.12bis) — marionnette comme frames historiques ;
  seule la mort garde son petit effondrement.
- **TEXTURES PLUS DÉTAILLÉES** : le teintage « gélatine » (multiply+screen)
  écrasait TOUTE la plage de luminance (les luma 18→165 finissaient tous
  entre ~213 et ~227 : silhouette pâteuse). Passage en **overlay** :
  ombres sombres, reflets nets, la peau teinte toute la gamme ; les
  pièces sont normalisées au régime des frames historiques (médiane luma
  ~85, p90 ~165) ; la posterisation écran passe de 6 à 12 niveaux/canal
  sur un tampon /2,4 (au lieu de /3) ; quantification assets 96 couleurs
  (au lieu de 56). Découpe renforcée (tolérance d'inondation 130 + double
  érosion) contre les halos/ombres des éditions img2img.
- **CINÉMATIQUES = DINO EN JEU** : parade de défaite, cinématique de fin
  (portail, parade du temps, carte MERCI avec les 6 espèces), carte de
  partage — toutes passent par le MÊME acteur photo quand le style
  PHOTO ANIMÉ est actif (avant : le dino vectoriel apparaissait).
- **Replis** : espèce sans photos → frames historiques T-Rex → vectoriel
  (jamais un trou à l'écran, testé).

## T3 — Bruitage : la bête s'entend (sans assommer) ✔

**Demande** : « ajouter des bruitages correspondant à ce qu'on voit sur
l'écran (mais pas trop surcharger pour que ça reste agréable) et aussi les
bruits de pas/saut/battement d'ailes/grognements/rugissements du
dinosaure ».

- **PAS** : un par demi-foulée, alternés gauche/droite (clic mat + petit
  thud), plafonnés à ~7/s — 2D comme 3D, JAMAIS en JEU ORIGINAL.
- **GROGNEMENT** : bref et discret, toutes les 11-22 s en course.
- **RUGISSEMENT** : réservé aux grands moments — départ de course, époque
  nouvelle, LE GARDIEN DE L'ÉPOQUE se dresse.
- **BATTEMENTS D'AILES** : le ptérodactyle bat un coup doux en vol (une
  fois sur deux) ; l'envol du pouvoir AILES souffle doucement ; les
  battements à l'appui du vol gardent leur son existant.
- **AMBIANCES À L'ÉCRAN** (très discrètes, lit dédié `ambGain`) : une
  table par époque — criquets (préhistoire), souffle de vent (Égypte,
  Far West), rumeur lointaine (Rome), oiseaux (Moyen Âge), clank
  d'usine, blip de borne (néon, cyberpunk), file de trafic (ville),
  étoiles pincées (magique). JEU ORIGINAL : silence (épuré).
- **FOULE** : la parade des vainqueurs ET la parade du temps ont leur
  public (rumeur + applaudissements + hourra lointain) — et il se tait
  quand la parade passe.
- Volume : tout reste sous les pieds de la musique (pics ≤ .06 pour la
  vie courante, .15-.2 pour le rugissement seul), muet si VOLUME 0.

## Vérifications

- `scripts/test_v113.py` : espèces (déclaration, i18n, silhouettes
  DIFFÉRENTES au pixel, ailes du ptéro), photo (6 poses prêtes, courses
  teintées par espèce, mâchoire animée au pixel, envol horizontal = frame
  f4, ailes ptéro/Pégasaure, dos 3D, cinématique = acteur photo, replis
  sans trou), bruitage (pas cadencés + épurés en JEU ORIGINAL, grogne,
  rugissements départ/époque/gardien, ambiance par époque, foule de
  parade), aucune erreur JS.
- Régressions : test_v112, test_v111, test_dinos, test_rejouer_3d,
  test_i18n, test_saut, test_styles_v16 — repassées.
- Revue visuelle VLM : rendus isolés par espèce (profil/dos/envol/mort/
  gueule/ailes) + captures en course — défauts remontés corrigés :
  lavage des couleurs (pipeline overlay), halos/ombres (découpe 130),
  espèces fausses ptéro/anky (bases dérivées de l'art vectoriel).

## Livraison

Source + docs + GitHub (tag **v1.13.0**) + miroir Drive. Les EXE Windows
ne sont PAS recompilés dans ce bac à sable (pas de makensis/nw.dll) :
recompiler avec `scripts/recompiler_exes_v111.sh` adapté (NSIS 1.13.0.0
en place, `build/package.json` 1.13.0). En attendant, la v1.13.0 se joue
en ouvrant `game/index.html`.
