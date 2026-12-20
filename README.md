# 🦖 DINOCHRONO — Le paradoxe temporel du dinosaure

Jeu **Windows autonome** (10/11 ×64, aucune dépendance à installer) inspiré du
dinosaure de Chrome, en version enrichie : une seule touche, 10 époques
décalées, des pouvoirs absurdes et beaucoup d'humour.

## Fonctionnalités
- **Une seule touche : ESPACE** (saut à hauteur variable : appui court = petit
  bond, appui long = grand saut — étincelles de charge pendant le maintien ;
  avec les ailes ou en licorne : coup d'aile). Menus 1 bouton : appui court = défiler,
  appui maintenu 0,42 s = valider. Souris, flèches, P (pause), Échap, F11 en bonus.
- **10 tableaux** : Préhistoire, Égypte, Rome, Moyen Âge, Far West, Belle
  Vapeur, Années Néon, Époque actuelle, Néo-City 2199, Royaume magique —
  puis **Course infinie** débloquée à la fin de l'aventure.
- **6 dinosaures jouables (v1.2)** : REX, PIROLETTE, BLUB, CARAMEL, MENTHE et
  NOUGAT à adopter dans Menu > MON DINO (étoile dorée sur le compagnon choisi,
  sauvegarde automatique).
- **Pouvoirs bonus** : pièces (+50/+100), ailes de Pégasaure (vol, 8 s),
  souffle de Pyro-Rex (boules de feu, 8 s), cornes de Dracosaure (brise les
  obstacles, 8 s), transformation en licorne volante (vol + invincible +
  pièces aimantées, 10 s), Chrono-Sieste (temps ralenti, 6 s).
- **Humour & anachronismes** : bandeaux « anachronisme détecté », obstacles
  étiquetés à leur première rencontre, morts et faux faits historiques, 13 succès.
- **Difficulté réglable (v1.1)** : BALADE / NORMAL / SPORTIF / FURIE — pilote directement
  l'espacement entre les obstacles (de ~1,8 s à ~0,6 s d'intervalle).
- **Réglages sauvegardés** : vitesse de défilement ×0,5 → ×1,5,
  volume, plein écran, remise à zéro. Records par tableau + mode infini + pièces.
- **Technique** : 100 % dessin vectoriel au canvas (aucune image externe),
  musiques et bruitages 100 % synthétisés en WebAudio (un thème par époque),
  60 FPS en 1080p, sauvegarde localStorage + `sauvegarde.json` à côté de
  l'exécutable (idéal en mode portable / clé USB).

## Structure
```
├── game/               # le jeu : index.html + js/ (9 modules) + assets/ (polices)
├── build/              # packaging : setup-env.sh, compiler.sh, *.nsi, icônes, licence
├── scripts/            # tests navigateur (shot.py, perf.py, test_*.py) + outils Drive + sync_remotes.sh
├── tools/makensis.sh    # wrapper NSIS local (aucun sudo requis)
├── docs/REPRISE.md      # guide de reprise complet (miroir du fichier à la racine du Drive)
├── LISEZMOI.txt         # mode d'emploi du jeu (fourni avec les exe)
└── README.md
```

## Construire (Linux, sans sudo)
```bash
bash build/setup-env.sh   # NSIS local + NW.js v0.122.0 win-x64 + polices + libs Python
bash build/compiler.sh    # -> download/Dinochrono-{Portable,Installateur}.exe
```

## Synchroniser (règle permanente)
Toute modification du projet est publiée immédiatement via :
```bash
bash scripts/sync_remotes.sh
```
GitHub (main + étiquettes) + miroir Drive (bundle, zip source, REPRISE.md) +
livrables Drive (« Dinochrono - Livrables vX »). Idempotent : ne renvoie que ce
qui a changé. Chaque étiquette vX.Y.0 reçoit une release GitHub avec les exe.

## Tester dans un navigateur
```bash
python3 scripts/shot.py --url "file://$PWD/game/index.html" --out /tmp/t.png
python3 scripts/perf.py "file://$PWD/game/index.html?etat=joue&era=6&bot=1&dieu=1"   # FPS
```
Paramètres d'URL : `?era=0..9` · `?etat=titre|menu|niveaux|options|succes|aide` ·
`?bot=1` (autopilote) · `?dieu=1` (invincible) ·
`?pouvoir=licorne|feu|ailes|cornes|sablier` · `?dist=2000` · `?vitesse=1.5`

## Crédits & licences
Runtime [NW.js v0.122.0](https://nwjs.io) (Chromium/Node.js, MIT/BSD) —
installateur [NSIS](https://nsis.sourceforge.io) — polices
[Luckiest Guy](https://fonts.google.com/specimen/Luckiest+Guy) et
[Baloo 2](https://fonts.google.com/specimen/Baloo+2) (Google Fonts, SIL OFL).
Tous les faits historiques présentés dans le jeu sont rigoureusement faux.
En cas de doute : sautez.
