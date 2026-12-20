# DINOCHRONO v1.6 — Cahier des tâches

> **Consigné le 21/12/2026 AVANT exécution (règle permanente du client), pour
> reprise possible en cas de problème ou de recyclage du bac à sable.**
> État initial : v1.5.3 livrée et synchronisée (GitHub + Drive à jour,
> dossier « Livrables v1.5.3 »).

## Demande client (texte original)
> « est-ce que tu peux faire un mode graphique "photo animé" dans le style du
> jeu "mortal kombat" en récupérant des photos des différents
> personnages/obstacles/textures sur internet ? »

## Règle permanente (rappel)
`bash scripts/sync_remotes.sh` après **chaque** tâche terminée.
Ce fichier est poussé sur le Drive (racine du dossier projet) dès sa
rédaction, AVANT toute implémentation.

## Décisions de conception (consignées avant exécution)
- **6e style « PHOTO ANIMÉ »** (index 5, après DESSIN D'ENFANT) dans
  OPTIONS > GRAPHISMES. Style « digitisé » façon Mortal Kombat (acteurs
  filmés puis réduits en palette limitée) — AUCUN asset MK : uniquement
  l'esthétique « photo découpée + posterisation + animation à frames
  limitées ». Photos réelles récupérées sur internet, retravaillées
  hors-ligne (PIL) en sprites PNG : jouet T-Rex (personnage), cactus
  saguaro et rocher (obstacles), texture de sable (sol), ciel + nuages
  (ciel), texture de pierre (remplissages MAT). Fichiers dans
  `game/assets/photos/`, chargés par un nouveau module `game/js/photos.js`.
- **Personnage** : le dino devient un SPRITE PHOTO découpé, animé « à
  l'ancienne » (4 frames de course synthétisées par resampling + oscillation
  d'inclinaison, pose de saut, pose de mort) — rendu via la passe sprite
  isolée existante (lumière zénithale) ; ombre de contact ; nuit appliquée
  par le voile existant. Peau choisie ignorée dans ce style (c'est une
  photo), idem licorne/ailes (garde-fou : retombe sur le dessin vectoriel
  pour la licorne volante).
- **Obstacles** : cactus1/cactus2/rocher blittent leurs sprites photo ;
  tous les autres obstacles + décors passent par `MAT.shape` st 5 =
  remplissage TEXTURE PIERRE teintée par la couleur d'origine (canvas
  cache par teinte) + contour sombre appuyé façon sprite découpé.
  Ciel photo étiré + teinté, nuages = sprites photo, sol = texture sable.
  `TraitementTuiles` st 5 : posterisation (rampe 5 niveaux) + grain.
- **Post-traitement écran (main.js)** : posterisation 4 bits/canal sur
  tampon réduit (comme pixel art mais lissé), + overlay statique scanlines
  CRT + vignettage + grain argentique → look borne d'arcade 1992.
- **Compatible partout** : 2D, COURSE 3D (billboards), 10 époques, cycle
  jour/nuit (teintes photo), anachronismes ; repli vectoriel si un asset
  photo manque (le jeu ne doit jamais dépendre d'un fichier).
- **Livraison** : version v1.6.0, exes recompilés (NSIS), release GitHub,
  dossier Drive « Livrables v1.6 », LISEZMOI + REPRISE mis à jour.

## Vérification prévue
`scripts/test_styles_v16.py` (Playwright) : style 5 sélectionnable dans
le menu, sprites photo effectivement blittés en 2D et en 3D (comptage de
drawImage des assets), zéro erreur console, toutes tailles d'écran.

## État final
| Tâche | État |
| --- | --- |
| Assets photo (7 recherches web, découpe/quantisation) | ✔ fait (dino, saguaro, rocher, sable, pierre, ciel, 3 nuages) |
| Module game/js/photos.js + chargement tolérant | ✔ fait |
| MAT.shape / trait / tuiles / ciel / sol / nuages st 5 | ✔ fait |
| Dino photo 2D + billboard 3D + obstacles photo 2D/3D | ✔ fait |
| Post-traitement digitisé (posterisation + scanlines + vignette + grain) | ✔ fait |
| STYLES[5] + OPTIONS GRAPHISMES (6 styles) + repli vectoriel | ✔ fait |
| Test scripts/test_styles_v16.py | ✔ TOUT OK (7/7, ~61 FPS, zéro erreur page) |
| Livraison (exes NSIS v1.6.0, release GitHub, Drive « Livrables v1.6 ») | ✔ fait |
