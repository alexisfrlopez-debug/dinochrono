# 🦖 DINOCHRONO — Journal des tâches v1.13.4

**23/12/2026 — livraison v1.13.4.** Trois retours client consécutifs à la
v1.13.3 : « joue au mode photo animé pour confirmer la netteté, et à la
parade de défaite pour la lisibilité — ce n'est toujours pas assez net ni
lisible. **je veux retirer les scanlines** » et « en jeu 2D, je vois
toujours le calque "ligne d'horizon" passer par-dessus les volcans au lieu
d'être derrière ». Diagnostic par sondes pixel + revue VLM sur captures,
correctifs prouvés par `scripts/test_v1134.py` (ROUGE sur v1.13.3, VERT sur
v1.13.4).

## T1 — SCANLINES CRT RETIRÉES DU MODE PHOTO ANIMÉ ✔

**Demande** : « ce n'est toujours pas assez net… je veux retirer les
scanlines » — v1.13.3 avait retiré le grain mais conservé les scanlines
(« identité borne d'arcade », retrait proposé « en une ligne »).

**Cause** : le calque premier plan `obtenirOverlay(5)` (main.js) posait
1 ligne sombre sur 3 (`rgba(6,8,20,.16)`) sur TOUTE l'image de jeu —
amplitude de modulation **15,4** mesurée dans le ciel (0,2 en cartoon).

**Correctif** : la boucle de scanlines est SUPPRIMÉE ; il ne reste du
calque que le VIGNETTAGE d'objectif (.26). La digitisation (posterisation
12 niveaux + trame ordonnée sur tampon /2,4) vit dans `postTraitement` :
le style reste « photo digitisée », mais plus RIEN ne se pose entre
l'image et l'œil. Garde-fous : le grain du PHOTO-RÉALISME (st 3) est
conservé.

**Preuves** (test_v1134) : source — plus de boucle `y += 3` ni de
`rgba(6,8,20` dans le bloc st 5, vignette .26 et grain st 3 intacts ;
runtime — amplitude mod 3 du ciel st 5 : **15,6 → 0,2** ; revue VLM
avant/après à l'échelle de jeu : « scanlines gone… much cleaner »,
**4/10 → 8/10** (« the intentional dither remains but nothing reads as
an artifact » — la trame 2×2 fait partie du style, distincte des
scanlines).

## T2 — « LIGNE D'HORIZON » PAR-DESSUS LES VOLCANS : LE VRAI COUPABLE ÉTAIT LA BRUME ✔

**Demande** : « en jeu 2D, je vois toujours le calque "ligne d'horizon"
passer par-dessus les volcans au lieu d'être derrière » — v1.13.2 avait
déplacé les TRAITS (net + bosselée + traits de style) AVANT la couche
« loin », mais le client voyait TOUJOURS une coupe franche sur les cônes.

**Cause racine** (sonde pixel sur colonne de volcan, Préhistoire) : le
bord supérieur RECTILIGNE de la **BANDE DE BRUME** — `fillRect` de 150·s
de haut à alpha plat .25, tracé APRÈS la couche « loin » — tranchait les
silhouettes à gy−150·s : saut de luminance **22 à 29** d'une rangée à
l'autre ((138,90,122) → (167,117,132) sur le volcan, dans les 6 styles).
Le trait, lui, était bien derrière depuis v1.13.2.

**Correctif** (game.js `renduMonde`) : la brume est peinte DÉSORMAIS
**AVANT `defile('loin')`** — derrière toutes les silhouettes, comme la
ligne — en **FONDU VERTICAL** (gradient alpha 0 au bord supérieur → .25
au ras du sol) : plus AUCUN bord franc, ni sur les volcans ni dans le
ciel. Effet secondaire bénéfique : gags, panneaux de mots cachés et boss
ne sont plus voilés (ils restent nets et lisibles).

**Preuves** (test_v1134) : source — gradient `addColorStop(0, …0)` /
`addColorStop(1, ….25)` peint avant `defile('loin')`, l'ancien `fillRect`
plat a disparu ; runtime — profil du volcan (colonne du volcan 2,
[gy−110, gy−6]) : cartoon **saut 25,7 → 0, écart total 0** (volcan
PARFAITEMENT uniforme jusqu'à l'horizon), photo animé **29,2 → 6,8**
(résidu = trame bayer, seuil 9) ; revue VLM sur bande recadrée puis à
l'échelle de jeu : « the purple hills ridge correctly passes BEHIND both
volcano cones… no line breaking across them ».

## T3 — BULLES DE LA PARADE : FOND PLAT HAUT CONTRASTE + ÉTAGEMENT CORRIGÉ ✔

**Demande** : « à la parade de défaite pour la lisibilité — ce n'est
toujours pas… lisible ».

**Cause racine n° 1** (revue VLM v1.13.3 : **3/10**) : `Art.rr` passe par
`MAT.shape` — en PHOTO ANIMÉ le crème des bulles devenait une TEXTURE DE
PIERRE teintée + modelé clair/sombre, et le texte bleu nuit s'y noyait ;
en réalisme/photo le modelé clippé striait la boîte, en feutre les
hachures recouvraient le texte. Seul le cartoon était propre.

**Correctif n° 1** (ui.js `rParadeDefaite`) : boîte et queue sont peintes
EN DIRECT — crème uni `rgba(255,246,227,0.97)`, liseré `#241D33` 3·s,
OMBRE PORTÉE douce — AUCUN matériau de style : contraste identique dans
les 6 styles. Polices 21 px et repli deux lignes de la v1.13.3 :
INCHANGÉS (le repli FR/EN 423/424 ≤ 426 est re-vérifié par la
non-régression v1133).

**Cause racine n° 2** (revue VLM v1.13.4 : « text is cut off ») : les
boîtes agrandies en v1.13.3 (78/108·s de haut, 313·s de large à 720p)
dépassaient l'espacement des figurants (~211·s) : l'étagement ±30·s de
la v1.12 ne séparait plus rien — une bulle TRONQUAIT le texte de sa
voisine.

**Correctif n° 2** : étagement **±30·s → ±90·s** — même le pire cas
(voisin plus haut de 38·s + boîte deux lignes de 62·s) reste séparé :
38+90 = 128·s > 46+62 = 108·s. Plus aucune bulle n'en recouvre une autre.

**Preuves** (test_v1134) : source — plus d'appel `Art.rr(`/`Art.poly(`
dans la zone bulle, remplissage direct + `shadowColor`/`shadowBlur`,
liseré + 21 px conservés ; runtime — pixels crème PUR (250,241,222)±dans
la zone des bulles : photo animé **~25 → 40 092**, cartoon 42 172
(non-régression) ; revue VLM : **3/10 → 8-9/10** « dark navy on cream is
high-contrast, comfortable… bubbles pop cleanly ».

## Recalages de suites (documentés, sans affaiblissement)

- **test_v1133 T1.1** : le garde-fou exigeait la CONSERVATION des
  scanlines (état v1.13.3) — re calé : il vérifie désormais que le retrait
  est PROPRE (vignette conservée, scanlines ET grain absents du calque).
- **test_v1132 T1.5** : l'ancienne sonde (décompte de pixels « ligne »,
  médiane < 500 sur 5 échantillons) mesurait l'ALIGNEMENT du scroll
  autant que le correctif — mesures 52-84, 168-180 puis 1168-1220 sur
  trois exécutions d'un code prouvé fixe (la tuile « loin » d'ORIGINAL
  porte des dômes continus percés d'intervalles étroits). Nouvelle sonde
  **LIGNE_VS_DECORS**, déterministe à tout alignement : classification de
  chaque bloc /4 du rendu contre l'ALPHA des tuiles « loin » (rangées
  exactes du trait net) et « mi » (le cactus #C9C9C9 se postérise en
  ≈170 : colonnes ambiguës ignorées), exclusions des zones d'avant-plan
  (dino pieds sur l'horizon, obstacles, items bas, portail), fenêtre
  limitée au bloc-pixel du trait (la bosselée dépasse légitimement au
  pied des dômes), balayage de 8 offsets par période complète de tuile.
  Résultats : violations **0-2** tolérés (raccords AA) contre **1 695**
  sur v1.13.1 (preuve rouge par worktree git) ; preuve ISOLÉE que le
  trait est toujours peint (≥ 2 000 px sur canvas vierge, comparaison
  DYNAMIQUE à `pal.contour` — la version à seuil absolu se perdait au
  crépuscule du cycle jour/nuit ; cycle=1 JOUR FIXE et style=0 forcé —
  les sections précédentes laissent style=1 dans la sauvegarde persistante
  et sa trame damier recouvre le trait mesuré).
- **test_v1132 T2.1/T2.2** : l'entrée de la vedette attendait un délai
  fixe de 1 400 ms (0-6 pixels dorés selon la charge au lieu de 30+) —
  attente BORNÉE jusqu'à l'entrée effective à l'écran, avec réarmement
  de l'œuf si déjà passé.

## Non-régressions

`scripts/test_v1134.py` (19 contrôles) VERT sur v1.13.4, ROUGE sur
v1.13.3 (12 échecs — preuve de détection) + régressions complètes TOUT
OK : v1133, v1132 (3 exécutions consécutives), v1131, v113, v112, v111,
v110, v19, v17, v15, styles_v14, styles_v16, dinos, nav_difficulte,
antiplantage, saut, i18n, rejouer_3d, difficulte (19 suites, aucune
erreur JS).

## Livraison

- NSI / package.json : **1.13.4.0** ; exes recompilés (règle v1.9 :
  > 140 Mo, nw.dll 333 043 200 o) ;
- release GitHub **v1.13.4** (exes + LISEZMOI + zip source + SHA-256) ;
- Drive : dossier « Dinochrono - Livrables v1.13.4 » + miroir bundle/zip
  + REPRISE + TACHES-v1.13.4 ; ANCIENNES VERSIONS ARCHIVÉES
  (Livrables v1.13.3 → ARCHIVE/Livrables, TACHES-v1.13.3.md →
  ARCHIVE/TACHES, zip source v1.13.3 → ARCHIVE/Sources).
