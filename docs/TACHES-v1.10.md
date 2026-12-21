# 🦖 DINOCHRONO — Journal des tâches v1.10.0

**22/12/2026 — livraison v1.10.0.** Quatre demandes client + un correctif
latent, toutes livrées, testées (suite `scripts/test_v110.py`, 36 contrôles)
et vérifiées visuellement (14 captures + revue VLM).

## T1 — « Délire graphique » devient le 7e STYLE GRAPHISMES ✔

**Demande** : « le mode délire graphique doit être sélectionnable seulement
dans le menu des styles graphiques, de façon à pouvoir l'avoir aussi en
mode 3D ».

- `STYLES[6] = DÉLIRE GRAPHIQUE` (7e entrée, `util.js`) ; le menu
  GRAPHISMES (OPTIONS) cycle donc les 7 valeurs — plus d'entrée dédiée au
  menu principal : **retour à 10 entrées**.
- Nouveau `styleIdx()` (`util.js`) : le style EFFECTIF de rendu — le
  méta-style 6 rend exactement comme le cartoon (palette, MAT, photos,
  post-traitement). Toutes les lectures graphiques (game.js, mode3d.js,
  main.js, ui.js, art_styles.js `MAT.st()`) passent par lui : jamais de 6
  dans les peintres.
- `Jeu.demarrer()` : le délire s'active si `niv==='delire'` (debug) OU si
  le style sélectionné est 6 — dans TOUS les modes (aventure, infini, 3D)
  sauf JEU ORIGINAL. `_styleAvant` mémorise 6 : au retour menu, GRAPHISMES
  reste sur DÉLIRE GRAPHIQUE d'une partie à l'autre.
- `changerStyle()` ne traverse que les 6 styles réels (`% 6`).
- `rejouer()`/RECOMMENCER relaient le run délire (branche 'delire' pour le
  debug, réactivation par style sinon).
- i18n : `STYLES_EN` + clés ; `?infini=1` ajouté au debug.
- Suites recalées sur le menu 10 entrées : test_v19 (délire/style, rejouer),
  test_v17 (JEU ORIGINAL idx 2, OBSTACLES idx 4), test_v15, test_dinos
  (MON DINO idx 5), test_nav_difficulte (OPTIONS 6 taps).

## T2 — Gags d'arrière-plan en course infinie ✔

**Demande** : « des scènes humoristiques d'arrière plan, visibles seulement
en mode course infinie : combat cowboys et indiens, abductions de vaches,
la météorite du Chixculub et autres trucs marrants ayant plus ou moins
rapport avec l'époque ».

- Nouveau module `game/js/gags.js` (~500 lignes) : **20 scènes** (2 par
  époque) + figurines partagées (dino, vache, OVNI, cheval, panneau).
  - préhistoire : **météorite du Chixculub** (3 dinos horrifiés + « ! ») ;
    **abduction de T-Rex** ratée (la soucoupe sue).
  - égypte : OVNI qui pose les blocs de la pyramide ; le **chat géant du
    pharaon** (il dort, on ne le réveille pas).
  - rome : **combat de gladiateurs arbitré par un lion** (« PAUSE ») ;
    Vésuve en éruption + toges qui fuient.
  - moyen âge : **catapulte à vaches** (visée : le donjon) ; la princesse
    promène son dragon.
  - far west : **grand combat de cowboys et d'indiens** (chevaux au
    galop, flèches, bangs) ; **enlèvement de vaches par OVNI** (+ le
    troupeau indifférent, « MEUH ! »).
  - usines : robots en grève (« PAUSE SIRÈNE ») ; la roue échappée et son
    contremaître. néon : battle de cassettes ; OVNI boîte de nuit.
  - ville : pigeon à la baguette (béret compris) ; troupeau de
    trottinettes sauvages. futur : livraison par drone + chat clandestin ;
    chat hacker. royaume : rodéo de licorne ; magicien qui rate son sort
    (lapin géant).
- Placement 2D : entre la couche « loin » et la brume, parallaxe 0,2, une
  scène tous les 1 600 px, alternance A/B ; cross-fade pendant les
  transitions d'époque ; atténuées la nuit.
- Placement 3D : billboards hors piste derrière les murets (tous les
  1 100 u, côtés alternés, échelle `pk(d)`, brume) — `GAGS.dessine3D`.
- **Gating strict** : `Jeu.infini && !Jeu.original && era.id !== 'original'
  && etat ∈ {joue, intro, pause, mort}` — aucun gag au menu, ni en
  tableaux, ni en JEU ORIGINAL.
- i18n des petits textes peints (PAUSE, MEUH !, PIZZA…).

## T3 — Cinématique de fin de course infinie ✔

**Demande** : « une cinématique de fin incluant tous les personnages et
obstacles rencontrés si la course infinie est terminée, dans le style
graphique choisi ; si le style est délire, la cinématique mélange un peu
tous les styles ».

- **Fin de course définie** : `Jeu.FIN_DIST = ERAS.length × 2 600 = 28 600 m`
  (un TOUR COMPLET des époques). Passé ce seuil, le PORTAIL DE FIN
  apparaît (2D et 3D) ; le franchir → `finCourseInfinie()`.
- Journal de course `Jeu.vusList` (par époque, 2D+3D via
  `marquerVu(def, alt)`) : la parade montre « tous les personnages et
  obstacles rencontrés ».
- 3 étapes (`Jeu.cine`, `majCine`, `UI.rCinematique`) :
  0) carte d'ouverture — le dino court vers le portail en gloire ;
  1) **LA PARADE DU TEMPS** — vignette par époque (nom, obstacles
  rencontrés dessinés par leurs peintres, regardant le dino), musique
  d'époque, confettis ;
  2) carte MERCI — les 6 dinos + la licorne traversent en file.
- **Mélange délire** : à chaque vignette, `majCine` fait tourner
  `Save.data.opts.style` (pixel → réalisme → photo → enfant → photo animé
  → cartoon…) — post-traitement et palettes suivent : la cinématique
  mélange réellement tous les styles ; style du joueur restitué à la
  sortie (`quitterCine`).
- ESPACE court : passer ; ESPACE maintenu : menu. Succès
  « MARATHONIEN DU TEMPS » + record. Debug `?cine=1`.
- Polish suite revue VLM : points recalculés (28 600, plus jamais 0),
  défilé des dinos espacé (vitesse 330, espacement 170), bandeau/toasts
  supprimés pendant la cinématique, 3e ligne d'ouverture contrastée.

## T4 — Codes secrets (menu caché « cheat ») ✔

**Demande** : « un menu caché de cheat codes, qui s'affiche si on saisit
le mot cheat au clavier (aucune lettre ne s'affiche durant la saisie) ».

- `main.js` : tampon glissant des 5 dernières lettres, **silencieux** (les
  lettres n'ont aucun autre effet dans le jeu) → « cheat » ouvre l'écran
  CODES SECRETS ; une partie en cours passe d'abord en pause.
- 7 codes (`CHEATS`, `util.js` + `CHEATS_LIB`, `ui.js`) :
  DIEU LOCAL (invincible), GRAVITÉ LUNAIRE, SUPER SAUT, RALENTI,
  PLUIE DE PIÈCES (toutes les 0,55 s), POUVOIRS INFINIS,
  SÉANCE DE FIN (déclenche la cinématique immédiatement).
- **Intégrité** : `CHEATS.triche()` → records ET succès suspendus, pièces
  non bancaires, pastille « TRICHE » au HUD ; codes de session, jamais
  sauvegardés.
- Hooks 2D+3D : gravité, saut, vitesse, invincibilité (toutes les
  branches de collision), pluie, pouvoirs inépuisables.

## Correctif latent (découvert par les tests)

Course infinie au-delà de 26 000 m : l'époque JEU ORIGINAL (11e, sans
`musique` ni `anachros`) faisait planter `_ordonnancer` (bpm null) et le
bandeau d'anachronisme (`.length` sur undefined). Garde-fous dans
`audio.js` (silence si pas de thème) + `game.js`/`mode3d.js` (pas de popup
sans anachros).

## Vérifications

- `scripts/test_v110.py` : **36 contrôles, TOUS LES TESTS PASSENT**
  (styles/délire 2D+3D, gags 2D+3D + gating, portail de fin réel,
  cinématique complète + mélange, cheats au clavier + effets + intégrité,
  i18n EN, FPS 61 partout).
- Régression complète : test_v19, test_v17, test_v15, test_i18n,
  test_nav_difficulte, test_dinos, test_rejouer_3d, test_saut,
  test_difficulte, test_antiplantage, test_styles_v14, test_styles_v16,
  verif_cycle_court — tout OK (chemins obsolètes `dinochrono-repo/`
  corrigés au passage dans test_i18n, verif_cycle_v151, v17_lisezmoi,
  v17_options, capture_photo162).
- Captures + revue VLM (14 écrans) : menu 10 entrées ; Chixculub +
  dinos ; abduction de vaches + cowboys/indiens ; gags 3D ; CODES
  SECRETS ; cinématique 3 étapes ; mélange photo-animé confirmé ;
  TRICHE + pluie de pièces. Défauts remontés → corrigés (voir T3).

## Livraison

Ex : NSIS 1.10.0.0, exes recompilés (~155 Mo, runtime complet — règle
`nw.dll` + installateur > 140 Mo respectée), release GitHub v1.10.0,
dossier Drive « Livrables v1.10.0 », zip source v1.10.0, LISEZMOI +
README à jour, sync immédiate (`scripts/sync_remotes.sh`).
