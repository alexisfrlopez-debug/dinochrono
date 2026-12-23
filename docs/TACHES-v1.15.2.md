# 🦖 DINOCHRONO — Journal des tâches v1.15.2

**23/12/2026 — livraison v1.15.2.** Deux retours client :
1. « l'affiche de film — je veux qu'elle fasse office d'écran titre » ;
2. « j'aimerais que le mode graphique "photo animée" en jeu soit
   exactement de la même qualité que la cinématique de défaite de ce
   mode graphique, je ne comprends pas pourquoi il y a une différence
   (la cinématique est beaucoup plus belle) ».

## T1 — L'AFFICHE DE FILM COMME ÉCRAN TITRE ✔

`rTitre` (ui.js) : en style PHOTO ANIMÉ (st 5), l'affiche de la v1.15.1
(`assets/photos/affiche.png` — le dino melon-lunettes face à son casting
hostile) remplace le décor défilant DERRIÈRE le logo :
  • plein cadre, zoom avant très lent en boucle (~75 s, 1.18 → 1.00) +
    léger travelling sinusoïdal (±10/±7 px) — effet « générique de
    bande-annonce » ;
  • composition corrigée après contrôle visuel : le logo remonte à
    H·0.13 et la consigne ESPACE descend à H·0.80 — la vedette (melon,
    lunettes baissées, museau) est entièrement dégagée (première passe :
    le logo recouvrait les lunettes) ;
  • les autres styles gardent l'écran titre classique (décor défilant +
    voile) — l'affiche EST une photo du style 5.

**Preuves** (test_v1152) : R1 affiche blittée 30 frames/0,5 s en titre
st 5 + bande claire du logo à H·0.10 (30 %) ; R2 : 0 blit d'affiche en
titre st 0. Contrôles vision : composition valide, vedette visible,
cartoon inchangé.

## T2 — JEU = CINÉMATIQUE : FIN DE L'ÉCART DE QUALITÉ ✔

**Diagnostic** (la cause exacte du « je ne comprends pas pourquoi ») :
dans la boucle de rendu, le MONDE de jeu passait par
`postTraitement()` alors que la cinématique de défaite est peinte par
`UI.rendu` sur le calque NET, APRÈS cette passe. En st 5, la passe
« digitisation » appliquait au monde : posterisation 12 niveaux sur un
tampon réduit /2,4 **ré-étalé** (perte de netteté mesurée 3,2/255 sur
les détails fins) + calque de VIGNETTE 0,26 (assombrissement des
bords). La parade de défaite ne subissait ni l'un ni l'autre — d'où
« la cinématique est beaucoup plus belle ».

**Correctif** : la passe st 5 de `postTraitement` est retirée
ENTIÈREMENT, ainsi que la vignette du calque `obtenirOverlay(5)`. Le
monde de jeu est désormais peint NET, exactement comme la cinématique.
C'est cohérent techniquement : les sprites photo sont déjà quantifiés
à LA SOURCE (56 couleurs au pipeline des assets, grille 22 identique),
le ciel photo est teinté par la palette, le sol est texturé — la
repasse plein écran n'ajoutait QUE de la dégradation. Bénéfice mesuré :
la `getImageData` plein écran disparaît → 52-54 FPS en st 5 (R6).

**Validation croisée** (sous-agent vision + mesures pixel) : ciel grain
0,74 (jeu) vs 0,79 (parade) — imperceptible ; zéro marche de banding
dans les ciels uniformes ; corrélation vignette ≈ 0 dans les DEUX
rendus ; verdict « les deux rendus ont maintenant la même qualité, la
cinématique n'est plus plus belle que le jeu ».

## Tests — test_v1152 (19 contrôles)

VERT sur v1.15.2, ROUGE sur v1.15.1 (11 échecs : aucun des deux
changements n'y existe). T1 sources écran titre (5), T2 sources
pipeline (5), R1-R7 runtime (blits d'affiche en titre, logo haut,
st 0 sans affiche, tampon posterisé absent, dénivelé vignette ciel
2,5 < 12, parade intacte, 52 FPS, zéro erreur JS).

## Régression + compilation

`scripts/regression_v1152.sh` : 24 suites (v1152 + v1151 + v1150 + les
21 historiques). Exes v1.15.2 : `build/compiler.sh` →
Dinochrono-Portable.exe + Dinochrono-Installateur.exe, NSI 1.15.2.0,
VERSIONINFO vérifié dans les binaires, SHA-256 dans download/ et la
release GitHub.

## Livraison

Drive : dossier « Livrables v1.15.2 » (2 exe + zip source + empreintes
+ LISEZMOI), miroir git bundle, REPRISE.md + TACHES-v1.15.2.md, archivage
des livrables v1.15.1 (règle permanente) ; release GitHub v1.15.2.
