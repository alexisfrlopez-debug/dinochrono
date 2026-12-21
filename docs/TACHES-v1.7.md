# DINOCHRONO v1.7 — Cahier des tâches

> **Consigné le 21/12/2026 (règle permanente du client), pour reprise possible
> en cas de problème ou de recyclage du bac à sable.**
> État initial : v1.6.2 livrée et synchronisée (GitHub + Drive à jour,
> release GitHub v1.6.2, dossier « Livrables v1.6.2 »).

## Demande client (texte original)
> « je voudrais ajouter :
> - une option de jeu qui fasse une accélération progressive (comme pour le
>   jeu original)
> - une option pour jouer au jeu original
> - dans le menu, une rubrique qui liste les obstacles avec le petit texte
>   humoristique qui les décrit
> - une option pour passer le jeu en anglais car j'aimerais rendre le repo
>   git public et distribuer le jeu »

## Décisions de conception (consignées avant exécution)
- **i18n FR/EN** — nouveau module `game/js/i18n.js` chargé juste après
  `util.js` : (1) `T("texte FR")` traduit les chaînes EN LIGNE via
  dictionnaire (clé = français, retour FR par défaut) ; (2) `I18N.set()`
  MUTATION EN PLACE des données (ERAS, DINO_SKINS, ITEMS, ACH, DIFFICULTES,
  CYCLES, STYLES, RESOLUTIONS) depuis des tables EN structurées — l'instantané
  FR est mémorisé à la première bascule. Option LANGUE dans OPTIONS (11
  entrées désormais), `Save.data.opts.langue`, debug `?lang=en`. Les 41
  enseignes peintes sur les obstacles (SODA, FERMÉ, SALOON…) sont enveloppées
  `T()` — les couches pré-rendues sont reconstruites après bascule. Formats
  numériques localisés (`U.fmt` : fine espace FR / virgule EN).
- **ACCÉLÉRATION PROGRESSIVE** — option on/off (index 1 des OPTIONS) :
  `vitesseCourante()` monte la rampe de 0,78 → ×1,5 jusqu'au portail
  (×1,49 max en infini). Facteur live « accél. ×N » dans le HUD, debug
  `?accel=1`. Le JEU ORIGINAL a sa propre accélération fidèle (340 → 660
  px/s plafonnés sur 2 600 m, ratio ×1,94 — l'équivalent du 6 → 13 de 2014).
- **JEU ORIGINAL** — 11e ère (index 10, hors grille des tableaux) :
  palette gris neutres + `palNuit` inversée → `paletteNue()` bascule
  jour↔nuit nettes ; `facteurNuit()` alterné toutes les 700 points
  (transition ~35 pts) ; peintres `PeintresEpoques.original` (dômes, mesas,
  cactus lointains, ligne d'horizon nette) ; obstacles uniquement
  cactus1/cactus2/rocher/ptero, aucun item, aucune étiquette, aucune
  ambiance, pas de musique ; passe de rendu DÉDIÉE dans `main.js`
  (prioritaire sur le style : pixelisation /4 + gris + 3 niveaux +
  demi-cadence → 60 FPS à charge égale) ; record HI `originalRecord` ;
  « GAME OVER » authentique ; menu à 10 entrées ; relances (rejouer/pause)
  conservent le mode.
- **BESTIAIRE (OBSTACLES)** — état `obstacles` : une carte par obstacle
  (sol + AIR + NUIT + AIR/NUIT) avec vignette dessinée par le PEINTRE de
  l'obstacle lui-même (mise à l'échelle par `ctx.scale` — enseignes
  comprises), nom (auto-rétréci) + blague (2 lignes), badges AIR/NUIT,
  bandeau d'époque avec flèches ◀/▶ cliquables, ESPACE = époque suivante,
  grille 2 colonnes élargie (900 u). Navigation : `tap()`, `fleche()`,
  `retour()`, `valider()` et zones souris étendues.
- **Livraison** : v1.7.0 — exes recompilés (NSIS 1.7.0.0), release GitHub
  v1.7.0 + empreintes, dossier Drive « Livrables v1.7.0 », zip source
  v1.7.0, LISEZMOI + README (bilingue) + REPRISE + ce cahier.
  Ancienne copie de travail `dinochrono/` (v1.6.2 périmée) supprimée :
  le dépôt git `dinochrono-repo/` EST la référence (restauré ce jour depuis
  le bundle miroir Drive, historique complet).

## Vérification consignée (exécutée le 21/12/2026)
- **Suite dédiée `scripts/test_v17.py` : TOUS LES TESTS PASSENT** —
  i18n FR/EN (données + formats + option LANGUE à la volée) · accélération
  mesurée (facteur 1.14 OFF vs 1.48 ON à 1 200 m) + bascules persistées ·
  JEU ORIGINAL de bout en bout (lancement menu, obstacles classiques
  uniquement, zéro item, nuit alternée 100→0 / 760→1 / 1500→0, vitesse
  340→660, mort + record HI, rejouer conserve le mode) · BESTIAIRE
  10 époques × 10-11 fiches + navigation + retour menu · OPTIONS à 11
  entrées · menu à 10 entrées · zéro erreur JS.
- **Suites existantes** : `test_v15.py` TOUS LES TESTS PASSENT (attentes
  mises à jour : menu 9→10 entrées, options 10→11, RÉSOLUTION index 5) ·
  `test_nav_difficulte.py` TOUS LES TESTS PASSENT (navigation adaptée aux
  nouveaux index) · `test_dinos.py` TOUS PASS.
- **FPS 1080p (rendu logiciel)** : JEU ORIGINAL 60 à charge égale (55 à
  dist=800 en pleine action, comme le cartoon) — passe /4 + demi-cadence ·
  bestiaire 60 · 2D cartoon 60.
- **Captures + revue VLM** : menu FR 10 entrées lisible · menu EN
  (« ORIGINAL GAME — The 2014 classic: no internet, no colors ») ·
  OPTIONS EN 11 entrées avec LANGUAGE · bestiaire FR + Far West + EN
  (sprites dans les cartes, badges sans collision, blagues complètes —
  2 itérations de correction : élargissement grille + ctx.scale
  uniforme) · JEU ORIGINAL jour + NUIT monochrome pixelisé inversé
  (« classic night inversion ») · record HI visible.
- **Syntaxe** : node --check OK sur tous les fichiers touchés.

## Fichiers touchés
```
game/js/i18n.js            NOUVEAU — dictionnaire EN (~330 clés) + tables données + mutation
game/index.html            chargement de i18n.js (après util.js)
game/js/util.js            Save (langue, accel, originalRecord) + U.fmt/fmt1 localisés + DBG
game/js/main.js             I18N.set au boot + passe monochrome JEU ORIGINAL (/4, demi-cadence)
game/js/eras.js            11e ère 'original' (pal, palNuit, obstacles, morts) 
game/js/art_eras_b.js      PeintresEpoques.original (loin/mi/sol du désert 2014)
game/js/game.js            demarrer('original'), facteurNuit alterné, paletteNue inversée,
                           vitesse progressive, items/étiquettes/ambiance hors original, record HI
game/js/ui.js              menus 10 entrées, OPTIONS 11 (LANGUE, ACCÉLÉRATION), écran BESTIAIRE,
                           HUD (HI, accél. ×N), GAME OVER, rejouer conservé
game/js/mode3d.js          chaînes T() (portail, époque, étiquette face)
game/js/art_core.js        Logo.sousTitre T()
game/js/art_eras_a.js/b.js 41 enseignes enveloppées T()
build/{installateur,portable}.nsi + package.json   versions 1.7.0(.0)
scripts/sync_remotes.sh    VERSION v1.7.0, zip source, TACHES-v1.7.md → Drive
scripts/test_v17.py        NOUVEAU — suite fonctionnelle v1.7
scripts/test_v15.py        attentes v1.7 (menu 10, options 11, index RÉSOLUTION)
scripts/test_nav_difficulte.py  navigation v1.7 (5 taps OPTIONS, DIFFICULTÉ idx 2, RETOUR idx 10)
LISEZMOI.txt / build/LISEZMOI.txt   1.7.0 + nouvelles options
README.md                  fonctionnalités v1.7 + sommaire anglais
docs/REPRISE.md / docs/TACHES-v1.7.md (ce cahier)
scripts/publier_release_v170.py   release GitHub v1.7.0
```
