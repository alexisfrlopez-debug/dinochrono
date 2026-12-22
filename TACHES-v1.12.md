# 🦖 DINOCHRONO — Journal des tâches v1.12.0

**22/12/2026 — livraison v1.12.0.** Les trois retours du test client
en mode 3D « DÉLIRE GRAPHIQUE », tous livrés, testés (suite
`scripts/test_v112.py`, 35 contrôles, **TOUS LES TESTS PASSENT**) et
vérifiés visuellement (captures `scripts/captures_v112.py`, 19 écrans,
+ double revue VLM — défauts remontés corrigés : sol nocturne résiduel
sous la parade, bras robot et câble d'arcade qui se lisaient
« poteaux », rancher et char romain coupés ou illisibles en 3D →
redessinés en versions aériennes, texte des bangs qui débordait de
l'étoile).

## T1 — Tableau lumineux après échec ✔

**Demande** : « après un échec, le tableau redémarre avec des
couleurs sombres, je n'aime pas ça ».

- Diagnostic : le REJOUEUR reste toujours une matinée claire (sondes
  sur les 10 tableaux, 2D/3D, morts de jour comme de nuit — luminosité
  du ciel identique au premier lancement, partout). Le « sombre » vu
  par le client était la SCÈNE QUI REVIENT APRÈS LA MORT : la parade
  de défaite v1.11 repeignait l'époque sous un voile de deuil
  `rgba(12,8,26,0,45)`.
- `UI.rParadeDefaite` : **voile SUPPRIMÉ** — la parade garde les
  couleurs VIVES de l'époque ; six confettis flottent (la défaite est
  un spectacle, pas un enterrement).
- Correctif de fond découvert en revue : en cartoon,
  `StylesArt.sol` ne repeint RIEN — après une mort de NUIT en 3D, le
  bas de l'écran laissait voir le sol nocturne du monde sous-jacent.
  Le sol est désormais rempli en palette jour (comme `renduMonde`)
  avant le peintre : parade lumineuse de haut en bas, jour et nuit
  (mesuré : bande basse 71 → 181).
- La carte OH NON ! garde son voile standard (lisibilité, inchangé
  depuis la v1.5) ; le rejouer reste une matinée claire (non-régression
  vérifiée).

## T2 — Parade des vainqueurs à vitesse de lecture ✔

**Demande** : « la parade des vainqueurs défile trop rapidement, on
n'a pas le temps de lire les gags dans les bulles ».

- `Jeu.mort()` : la durée est **dynamique et calibrée sur la zone
  lisible** de `rParadeDefaite` (W − 340·s px de large) — **~4,5 s de
  lecture PAR bulle** (contre ~2,7 s avant), quelle que soit la
  taille d'écran. Total ~10-11 s pour 5-6 figurants, ~5 s pour un
  seul ; la géométrie (espacement, voyage) est la même que le rendu.
- Figurants espacés (150 → 230 px échelle) pour que les voisins ne se
  marchent pas dessus à cadence lente ; bulles moqueuses étagées
  en hauteur (alternance ±30 px) — jamais deux bulles l'une sur
  l'autre.
- Skippable d'un ESPACE court ou d'un clic (inchangé) ; pas de parade
  en JEU ORIGINAL (inchangé).

## T3 — Gags bonus : 3 par tableau, dont 1 qui touche le dino ✔

**Demande** : « pour les gags bonus d'arrière-plan en course infinie,
il en faudrait 3 différents spécifiques à chaque tableau, dont 1 qui
interagit directement avec le dinosaure (1 fois par tableau),
affichés plus rarement (pour les 2 autres) et de manière un peu plus
voyante pour un effet plus goodies/easter egg, car sinon ça se
remarque peu ».

- **Le tapis de jour est retiré** (`GAGS._liste` renvoie null le
  jour) : les petites silhouettes lointaines en alternance continue,
  c'était du papier peint. La NUIT garde son folklore v1.11
  (livraison de nuit, convoi d'OVNIS… — non-régression testée).
- **1 GAG INTERACTIF GARANTI par époque** (`GAGS.INTERACTIFS`, 10
  nouveaux peintres), planifié dans la première moitié de l'époque
  (loin du boss des 260 derniers mètres), **ancré sur le dino**
  (pieds + tête, 2D comme 3D, codes déco géant/minus suivis) :
  - préhistoire — ptérodactyle rase-mottes, largage : **PLOP !**
  - Égypte — scarabée d'or dépose un ankh : **CLING !**
  - Rome — aigle impérial et couronne de lauriers : **IO TRIOMPHE !**
  - Moyen Âge — vache catapultée au-dessus du dino : **MEUH !**
  - Far West — lasso venu de nulle part, chapeau vexé : **MANQUÉ !**
  - usines — bras robot articulé du contrôle qualité : **TOC !
    CONFORME**
  - néon — pince d'arcade refermée sur une pièce : **GAGNÉ !**
  - ville — pigeon paparazzi et son flash : **CLIC !**
  - cyberpunk — drone livreur qui se ravise : **REFUSÉ !**
  - magique — chapeau de sorcier posé sur la tête : **TA-DA !**
  Chaque gag a son entrée/sortie, sa bulle « ! »/« ? » de réaction,
  son étoile de cartoon (texte auto-ajusté à l'étoile) et le petit
  « boing » signature `Au.gag` (distinct de TOUS les sons de
  gameplay). **Purement cosmétique** : aucune boîte de collision, ni
  triche, ni record touché (tests dédiés).
- **2 EASTER EGGS par époque** (les scènes d'époque existantes),
  tirés à **~45 % chacun par passage** (bornés dans l'époque, jamais
  deux événements collés) : re-stylés « vedette » — plan rapproché
  (échelle ×2,05 en 2D, ×1,85 en 3D, proche de la piste mais jamais
  dessus), **halo doré pulsant, projecteur au sol, fanion « GAG ! »,
  pluie d'étoiles**. Rares, donc quand ça arrive, ça se VOIT.
- Ordonnanceur : `GAGS.maj(J, dt, vU)` croché dans `Jeu.majPartie`
  (2D) et `M3D.majPartie` (3D) ; plan re-bâti à chaque frontière
  d'époque ; `GAGS.resetEpoque()` au `demarrer` ; dessins via
  `GAGS.dessineInteractif` (crochet APRÈS le dino, 2D et 3D) et les
  easter eggs dans `dessine2D`/`dessine3D`. Aucun gag en mode
  tableau, ni en JEU ORIGINAL (y compris l'ère dédiée du tour
  infini) — testés.
- i18n FR/EN complet des nouvelles onomatopées et panneaux
  (« GAG ! », « PLOP ! » → « SPLAT! », « CONFORME » → « PASSED »…).

## Vérifications

- `scripts/test_v112.py` : **35 contrôles, TOUS LES TESTS PASSENT** —
  parade lumineuse (jour + nuit + rejouer, au pixel près), durée
  dynamique et ~4,5 s lisibles, skippable, JEU ORIGINAL épuré ;
  plan par époque (interactif garanti dans les bornes, eggs ≤ 2),
  1-fois-par-tableau, re-plan à chaque frontière, ère « original »
  sans événement, tapis de jour parti, folklore nocturne conservé,
  vedettes déclenchées puis parties, interactif 2D + 3D dessiné, FPS
  61 en course 3D délire avec gags actifs, cohérence mort-pendant-
  interactif, intégrité (ni triche ni record ni sauvegarde touchés),
  `Au.gag`, i18n EN.
- Régressions repassées : **test_v111** (44 contrôles), **test_v110**
  (36), **test_rejouer_3d**, **test_v19**, **test_v17**, **test_v15**
  (58), **test_i18n**, **test_saut**, **test_difficulte**,
  **test_dinos**, **test_nav_difficulte**, **test_antiplantage**,
  **test_styles_v16**, **verif_cycle_court** — tout OK (le doute
  momentané sur styles_v16 était un raté de chargement sous charge
  machine, non lié : 3/3 passes après).
- Captures (19 écrans) + revue VLM en 4 passes : parade (lumineuse,
  bulles entières et lisible), les 10 interactifs 3D (défauts remontés
  → corrigés : bras articulé, câble chainetté, ancre tête 3D,
  redessin Rome/Far West), vedettes 2D/3D (amplifiées : échelle,
  projecteur, halo, fanion), folklore nocturne conservé.

## Livraison

Source + docs + GitHub (tag **v1.12.0**) + miroir Drive. Les EXE
Windows ne sont PAS recompilés dans ce bac à sable (pas de makensis /
nw.dll) : recompiler avec `scripts/recompiler_exes_v111.sh` adapté
(version NSIS 1.12.0.0 déjà en place dans `build/*.nsi`,
`build/package.json` 1.12.0) sur une machine avec l'outillage — la
règle demeure : `build/app_nw/nw.dll` complète (~333 Mo) et
installateur > 140 Mo avant toute publication. En attendant, la
version 1.12.0 se joue en ouvrant `game/index.html` (navigateur ou
NW.js) depuis le zip source.
