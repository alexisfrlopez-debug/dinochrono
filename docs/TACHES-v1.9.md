# TACHES v1.9.0 — Délire graphique + bonus 3D complets + transitions progressives

**Demandes client (21/12/2026)** :
1. « Je voudrais un mode graphique spécial, qui commence en cartoon et qui
   contient des bonus supplémentaires à ramasser qui font changer le style
   graphique. »
2. « Certains bonus semblent être absents du mode 3D (licorne ou ailes). »
3. « Je voudrais que, pour le mode "course infinie", les transitions entre les
   différents tableaux soient progressives. »

## T1 — DÉLIRE GRAPHIQUE (nouveau mode de jeu)
- `Jeu.demarrer('delire')` : course infinie + `Jeu.delire` ; démarre
  TOUJOURS en cartoon (`_styleAvant` mémorise le style du joueur, forcé à 0
  au départ, restitué au retour menu / autre partie / QUITTER —
  `Jeu.restaurerStyle()` appelé depuis `demarrer`, `UI.entrer('menu')` et
  `quitterJeu` : le cartoon ne « colle » jamais à la sauvegarde).
- Nouvel item **PALETTE** (`ITEMS.palette`, icône planchette + pâtées
  arc-en-ciel + coup de pinceau) qui apparaît périodiquement
  (`prochPalette`, spawn 2D + 3D, hors JEU ORIGINAL) : ramassée →
  `Jeu.changerStyle()` fait tourner les 6 styles (cartoon → pixel →
  réalisme → photo → enfant → photo animé → cartoon…), couches
  re-rendues + palette recalculée, bandeau « STYLE : … ! », explosion
  multicolore, HUD « STYLE : × palettes ».
- Menu principal à **11 entrées** (DÉLIRE GRAPHIQUE en position 2) ;
  rejouer/recommencer/pause conservent le mode ; i18n FR/EN complète
  (clés + ITEMS_EN + ACH_EN) ; succès **KALÉIDOSCOPE** (6 palettes en
  une course) ; AIDE + HUD + version v1.9.0.
- Debug : `?delire=1&etat=joue`.

## T2 — BONUS 3D : AILES + LICORNE enfin présentes
- Cause : `M3D.spawnItem()` (v1.5) ne tirait que pièces/feu/cornes/sablier
  (« pas d'ailes ni de licorne en v1.5 ») et le vol n'était pas branché
  (`M3D.espaceBas` ne connaissait que le saut).
- Correctif : distribution 3D = distribution 2D (les 6 bonus) ;
  `M3D.espaceBas` gère `d.vol` (battement = impulsion VOL_IMPULSION,
  étoiles + son) ; physique 3D du vol = gravité douce VOL_GRAVITE +
  plafond 560 u + retour au sol ; `donnerPouvoir` donne un coup de vol
  franc en unités monde en 3D. Licorne : étincelles/invincibilité et
  pièces aimantées déjà branchées en 3D, maintenant accessibles.

## T3 — TRANSITIONS PROGRESSIVES entre tableaux (course infinie)
- Avant : `setEre()` sec + flash blanc plein écran. Après :
  `Jeu.setEreProgressif(ei)` capture les couches/palette/murets de
  l'ancienne époque puis bascule ; pendant ~2,6 s :
  - 2D : `defile` dessine l'ancienne époque sous la nouvelle qui fond
    (alpha `easeInOut`), `paletteNue` interpole chaque couleur (ciel,
    sol, brume, accent) via `melangerPal`, cache de palette invalidé
    pendant la transition ;
  - 3D : palette interpolée (ciel/piste/brume suivent), matière des
    MURETS en fondu couleur, GRANDS DÉCORS des deux époques en deux
    passes alpha croisées (sprites pré-rendus en cache, coût nul) ;
  - plus de flash blanc (2D et 3D) ; bandeau « ÉPOQUE N : … » conservé.
- S'applique en COURSE INFINIE, en COURSE 3D infinie et en DÉLIRE
  GRAPHIQUE (même chemin de code).

## Vérifications
- `scripts/test_v19.py` (33 contrôles : lancement cartoon + style mémorisé,
  cycle des 6 styles + succès, apparition des palettes, restitution au
  menu/autre partie, menu 11 entrées, rejouer, distribution 3D des 6
  bonus, vol 3D montée/redescente/redécollage, licorne 3D, transitions
  2D/3D actives + interpolées + terminées + rendu sans exception, délire +
  transition combinés) : **TOUS LES TESTS PASSENT**.
- Régression : `test_v17`, `test_v15`, `test_nav_difficulte`, `test_dinos`,
  `test_rejouer_3d`, `test_saut`, `test_styles_v16`, `test_antiplantage`
  (14/14 OK, zéro erreur de page), `test_difficulte`, `verif_cycle_court`
  — les suites navigant dans le menu ont été recalées sur les 11 entrées
  (indices décalés d'un cran au-delà de COURSE 3D).
- Captures + revue VLM : menu 11 entrées entier et lisible ; palette
  visible en course cartoon ; pixel art / réalisme / photo animé sans
  glitch ; cross-fade préhistoire→Égypte (volcques ET pyramides
  superposés) ; 3D ailes (dino en vol avec ombre) et licorne (forme
  complète en vol) ; 3D transition aux couleurs fondues.
- FPS 1080p : délire 60 ; transitions 60 (57 à vitesse 1,5 — double blit
  de fond pendant 2,6 s, retour à 60 ensuite) ; 3D transition 59-60.

## Livraison
Version NSIS/package **1.9.0.0** ; exes recompilés en arrière-plan
(`scripts/recompiler_exes_v190.sh`, journaux `build/nsis-*.log`) ;
release GitHub **v1.9.0** + empreintes SHA-256
(`scripts/publier_release_v190.py`) ; dossier Drive
« Dinochrono - Livrables v1.9.0 » ; zip source v1.9.0 + bundle miroir ;
LISEZMOI/README (FR+EN)/REPRISE/TACHES à jour ; `sync_remotes.sh` v1.9.0.

## Correctif du 22/12/2026 — runtime incomplet (nw.dll perdue)
- **Constat client** : « pourquoi l'installeur ne fait que 59 Mo alors que
  ceux de la v1.6 faisaient 150 Mo ? » — Diagnostic : `build/app_nw` avait
  perdu **nw.dll (333 043 200 octets, 317,6 Mo — le cœur Chromium/Node de
  NW.js v0.122.0)** entre la build v1.6.2 (21/12 00:39) et la build v1.7.0
  (21/12 11:00, recyclage du bac à sable) : c'est le SEUL fichier absent
  sur 476 de la distribution officielle (552 Mo décompressés) ; les exes
  v1.7.0/v1.8.0/v1.9.0 (56-62 Mo) embarquaient un runtime amputé →
  impossible de démarrer sous Windows (« nw.dll introuvable »).
  Preuves : journal NSIS v1.6.1 (508 Mo de données installées) vs v1.9
  (178 Mo) ; listing distant du zip officiel ; node.dll importe nw.dll.
- **Correctif** : nw.dll restaurée (CRC unzip) + contenu jeu ré-assemblé
  en v1.9.0 + NSI/package/licence/LISEZMOI/LICENSE/README/docs v1.9.0
  restaurés à la racine du bac à sable + recompilation en arrière-plan
  (`scripts/recompiler_exes_v190corrige.sh`) ; exes remplacés sur Drive
  (Livrables v1.9.0) et dans la release GitHub v1.9.0 (empreintes SHA-256
  corrigées + note de correctif) ; `.sync-etat.json` à jour.
- **Règle ajoutée** : avant de publier un exe, vérifier
  `build/app_nw/nw.dll` (333 043 200 octets) ET un installateur > 140 Mo.
