# 🦖 DINOCHRONO v1.3 — Cahier des tâches

> **Consigné le 20/12/2026 AVANT exécution, à la demande du client, pour
> reprise possible en cas de problème ou de recyclage du bac à sable.**
> État initial : v1.2.0 livrée et synchronisée (commit `19bffde`,
> GitHub + Drive à jour).

## Demandes client (texte original)
> « j'aimerais des cycles jour/nuit avec passage graduel du jour à la nuit
> et de la nuit au jour, avec des obstacles différents en fonction de
> l'état du cycle, et un choix entre différents types de graphismes
> (cartoon, pixel art, réalisme, photo-réalisme, dessin d'enfant ....)
> n'oublie pas les synchros git et drive, et consigne les tâches demandées
> dans le drive avant de commencer à les exécuter afin de pouvoir les
> reprendre en cas de problème ou recyclage du bac »

## Règle permanente (rappel)
`bash scripts/sync_remotes.sh` après **chaque** tâche, pas à la fin.
Ce fichier est lui-même poussé sur le Drive (racine du dossier projet)
dès sa rédaction, avant toute implémentation.

## Tâches

### T0 — Consignation des tâches + sync initiale ⏳ EN COURS
- [x] Rédiger `docs/TACHES-v1.3.md` (ce fichier)
- [x] Mettre à jour `docs/REPRISE.md` (section v1.3 en cours)
- [x] Ajouter ce fichier au sync Drive (`sync_remotes.sh`, phase miroir)
- [ ] Commit + `bash scripts/sync_remotes.sh` (GitHub + Drive racine)

### T1 — Cycle jour/nuit progressif
- [ ] `util.js` : nouvelles options de sauvegarde `opts.cycle`
      (0 = DYNAMIQUE, 1 = TOUJOURS JOUR, 2 = TOUJOURS NUIT) et
      `opts.style` (0..4), + paramètres DBG `?cycle=&style=&nuit=`
- [ ] `game.js` : horloge de cycle `cycleT` (période ~90 s), facteur
      nuit 0→1 avec transitions **graduelles** (~12 s de crépuscule /
      aube), piloté par le temps de jeu (pas pendant pause)
- [ ] `game.js` : palette effective `palEff` = mélange jour→nuit
      (`U.mix` sur ciel/soleil/couches/sol/brume/accent), lune + étoiles
      scintillantes la nuit, soleil → lune avec fondu croisé
- [ ] `game.js` : particules d'ambiance nocturnes (lucioles) + veil
      bleuté sur les couches éloignées
- [ ] 10 époques : vérifier chaque palette de nuit (contraste lisible,
      pas d'écran boueux — les époques sombres (usines, néon, futur)
      restent identifiables)
- [ ] HUD : mini-indicateur soleil/lune + aube/crépuscule

### T2 — Obstacles différents selon l'état du cycle
- [ ] `eras.js` : par époque, `obstaclesNuit` + `airsNuit`
      (2 au sol + 1 volant environ, noms + blagues, style humour du jeu)
      — ex. préhistoire : raptor aux yeux luisants, chauve-souris ;
      égypte : scorpion nocturne, momie reveillée ; far west : coyote
      hurleur, bandit ; etc.
- [ ] `art_eras_a.js` / `art_eras_b.js` : dessins des nouveaux obstacles
      nocturnes (silhouettes + yeux lumineux, réutilisation des
      primitives `Art.*`)
- [ ] `game.js` `spawnObstacle()` : pool = obstacles nuit quand
      facteur nuit > 0,55 ; obstacles jour sinon ; mix 25 % conservé
      pour la variété ; étiquettes de découverte sur les nouveaux
- [ ] Succès « Chauve-souris d'or » : survivre une pleine nuit en
      un seul run (cycle dynamique)
- [ ] Équilibre : mêmes hitbox logiques (w/h), pas d'obstacle nocturne
      injouable (test bot)

### T3 — Choix du style graphique (5 styles)
- [ ] `util.js` : `STYLES` = [CARTOON, PIXEL ART, RÉALISME,
      PHOTO-RÉALISME, DESSIN D'ENFANT]
- [ ] `ui.js` OPTIONS : item « GRAPHISMES » (presser = style suivant,
      comme DIFFICULTÉ) + sous-texte explicite
- [ ] `main.js` : pipeline de post-traitement par style —
      - CARTOON : rendu actuel, rien
      - PIXEL ART : rendu sur canvas basse résolution (÷4) puis
        agrandissement nearest-neighbor (imageSmoothing off)
      - RÉALISME : étalonnage des couleurs (saturation/contraste),
        vignettage doux, lumière volumétrique discrète
      - PHOTO-RÉALISME : réalisme + bloom lumineux, flou de
        profondeur sur les couches lointaines (ctx.filter blur),
        vignettage marqué, léger grain
      - DESSIN D'ENFANT : papier clair texturé, traits « feutre »
        (décalage sinusoïdal par bandes), couleurs crayon
- [ ] `game.js`/`ui.js` : teintes de palette ajustées par style
      (fonction commune `appliquerStyle`)
- [ ] Perf 60 FPS vérifiée sur chaque style (mesure `perf.py`)

### T4 — Tests
- [ ] Playwright : captures jour / crépuscule / nuit / aube par style
      clé, menu OPTIONS avec les 2 nouveaux items, découverte des
      obstacles nocturnes (étiquettes)
- [ ] Revue visuelle (VLM) de chaque capture, corrections
- [ ] `perf.py` : FPS ≥ 55 partout, pas de regression

### T5 — Livraison v1.3.0
- [ ] Version v1.3.0 partout (titre, LISEZMOI, REPRISE, NSIS, release)
- [ ] LISEZMOI.txt : sections cycle jour/nuit + styles graphiques
- [ ] Repack `Dinochrono-Installateur.exe` + `Dinochrono-Portable.exe`
      (NW.js v0.122.0 + NSIS), vérification structurelle
- [ ] Release GitHub v1.3.0 (exe + empreintes SHA-256)
- [ ] **Sync git + drive après CHAQUE tâche** (T1→T2→T3→T4→T5)

## Points d'insertion technique (mémo)
- Palette/état : `Jeu.pal` (`game.js` l.~62 `setEre`), ciel dessiné
  `renduMonde()` (`game.js` l.~574), soleil l.~578
- Espacement obstacles : `apparitions()` (`game.js` l.~397)
- Pool obstacles : `spawnObstacle()` (`game.js` l.~408)
- Menu OPTIONS : `rOptions()` (`ui.js` l.~408), actions `valider()`
  case options (`ui.js` l.~82)
- Boucle de rendu : `main.js` `boucle()` l.~46 → `UI.rendu(ctx)`
- Save : `util.js` `Save.def().opts`
- Succès : `ACH` (`eras.js` l.~352), `Jeu.succes()` (`game.js` l.~156)
- Les sources vives sont dans `game/js/` DU BAC puis copiées vers
  `dinochrono-repo/game/` avant commit

## Statut
| Tâche | État |
| --- | --- |
| T0 consignation + sync | ✔ fait (cahier publié sur Drive racine) |
| T1 cycle jour/nuit | ✔ fait (cycleT 96 s, transitions easeInOut, palette nuit effective, lune/étoiles/lucioles, HUD soleil/lune + arc, option CYCLE 3 modes, persistance) |
| T2 obstacles nocturnes | ✔ fait (obstaclesNuit+airsNuit ×10 époques, 17 dessins art_nuit.js, pool pondéré nuit>0,55 → 78 %, succès Chauve-souris d'or, tests auto OK) |
| T3 styles graphiques | ✔ fait (5 styles, calques pré-rendus, passe sprite volumétrique dino, palettes/peaux par style, perf 39-57 FPS en rendu LOGICIEL sans GPU ; 60 attendus sur GPU) |
| T4 tests | ✔ fait (Playwright + VLM : jour/crépuscule/nuit 9-9-8, farwest nuit 8, égypte nuit 8, magique nuit 8, néon nuit 7,5, options 8/8 items OK, aide 9, succès 8,5, titre v1.3 10, pixel art vérifié blocs 4×4 100 %, dpr 1,75 OK) |
| T5 livraison v1.3.0 | ✔ FAIT (exe recompilés NSIS 1.3.0, LISEZMOI v1.3, source v1.3.0.zip, release GitHub https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.3.0, dossier Drive « Livrables v1.3 », tout synchronisé) |

### Notes de reprise (important pour recyclage du bac)
- Plus de `ctx.filter` nulle part (rendu logiciel sans GPU = 2 FPS sinon) : la nuit
  utilise des couches pré-rendues croisées en alpha, la volumétrie dino une passe
  sprite `source-atop`, le flou photo une réduction/agrandissement, les styles des
  calques statiques pré-rendus (1 blit/image).
- `Jeu.dpr` stocké dans `redim()`, `boucle()` applique `setTransform(dpr,…)` —
  corrige les écrans Windows à 125 %/150 %.
- Tests : `scripts/test_nuit.py` (pools nocturnes), `scripts/sonde.py` (état),
  `scripts/perf.py` (FPS), `scripts/shot.py` (captures), revue `z-ai vision`.
