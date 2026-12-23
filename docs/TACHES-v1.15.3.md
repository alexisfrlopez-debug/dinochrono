# 🦖 DINOCHRONO — Journal des tâches v1.15.3

**23/12/2026 — livraison v1.15.3.** Retour client : « Pour le style
graphique "photo animée" j'aimerais que tu appliques des textures
réalistes partout (comme sur les pyramides par exemple), mais en rapport
avec l'élément sur lequel elles sont appliquées (par exemple une texture
"buisson" sur les buissons plutôt que des briques, texture de lune sur
la lune etc.) ».

## AVANT : une seule texture pour tout

En style photo animée, TOUT élément vectoriel passait par
`Photos.fill` → la même tuile **pierre.png** teintée : buissons en
gravier, tours en roche, murs de château en pierre meulière. Les
pyramides étaient de simples aplats de couleur (l'exemple du client
pointait le CONTRASTE entre obstacles photo détaillés et décors plats).

## T1 — 21 textures de MATIÈRE ✔

`assets/photos/tex/` : feuillage, herbe, bois, écorce, lune, métal, or,
dunes, brique, béton, tissu, papyrus, neige, cristal, cactus, cuir, os,
plastique, plume, terre, verre. Tuiles grises 512×512 multipliées par
la teinte d'origine de l'élément (mécanique éprouvée de pierre.png) ;
tuilage parfait par fondu miroir (raccord mesuré 0,0/255 sur les 21) ;
**photos réelles générées** pour les matières organiques (feuillage,
herbe, écorce, bois, neige, dunes, cactus, cuir, os, plastique, plume,
terre, verre — le procédural restait en retrait au contrôle vision),
procédural validé pour le reste (brique, métal, béton, tissu…).
Contrôle vision indépendant de chaque matière avant intégration.

## T2 — chaque élément reçoit SA texture ✔

• **Plomberie** : `Photos.texture(teinte, matière)` (cache matière ×
  teinte, repli pierre), `Photos.fill(ctx, fill, matière)`, curseur
  `Art.matiere('x')` pour les peintres (routé par ell/poly/star/rr),
  `EraArt.remplir` pour les couches pré-rendues (fillStyle directs).
• **66 peintres d'obstacles annotés** : catapulte/hache/javelot/tonneau/
  caisses → bois, momie/fantôme → tissu, robots/drones/bornes → métal,
  cactus → cactus, crâne → os, scarabée → or, guichet → papyrus,
  chevalier → métal, mur → brique, distributeurs/engrenages/tuyaux →
  métal, etc.
• **Couches des 10 époques** : pyramides ET dunes → sable granuleux
  (photo isotrope : le procédural ondulé passait mal la posterisation),
  volcans/colisée/aqueduc → pierre, châteaux moyenâgeux + usines →
  brique (+ cheminées métal), immeubles néon/ville/cyberpunk → béton,
  mesas du Far West → grès, cyprès/sapins/arbres → feuillage, troncs →
  écorce, château bonbon → cristal, collines → herbe.
• **LUNE** (l'exemple du client) : en st 5, le disque reçoit la vraie
  texture **régolithe** (cratères concaves à lèvre éclairée + mers
  sombres, photo validée) clippée au cercle, liseré de limb, dérive
  lente du motif ; les autres styles gardent la lune vectorielle.
• **SOL par époque** (`Photos.sol`) : herbe (préhistoire, rome,
  moyenâge, ville, magique), sable (égypte, far west), béton (usines,
  néon, cyberpunk) — teinté par pal.sol (cycle jour/nuit conservé).
• **Nuits urbaines** : les teintes < 96/255 sont relevées avant le
  multiply, sinon le grain disparaissait dans le noir (éclairage urbain
  qui révèle la matière — VLM : tours cyberpunk « TEXTURÉ » après fix).
• **Hook de chargement** : le testeur de Photos.init attend la 1re
  tuile de matière et déclenche une reconstruction des couches — sinon
  les couches pré-rendues au boot restaient des aplats.

## Preuves (test_v1153, 34 contrôles)

T1 assets + plomberie (7), T2 matières par élément (21), runtime (6) :
21/21 tuiles chargées, chaque matière rend une texture distincte de la
pierre ; interception du pipeline : momie→tissu, robot→métal,
catapulte→bois, buisson→feuillage ; lune nocturne σ disque 30,5 (aplat
< 5) ; pyramides σ 56,8 (aplat < 3) ; sol par époque confirmé ; zéro
erreur JS. **VERT v1.15.3, ROUGE v1.15.2 (30 échecs)**.

Mesures complémentaires hors suite : volcan +21 % de variance vs
v1.15.2 ; motif briques du mur d'usie autocorrélation 0,98 ; balayage
vision des 10 époques — 10/10 TEXTURÉ après correctifs (rome validée
par mesures : colisée σ 70,9, aqueduc σ 15,2, illisible seulement sur
les planches réduites).

## Régression + compilation

`scripts/regression_v1153.sh` : 25 suites (v1153 + v1152 + v1151 +
v1150 + v1135… + 21 historiques). Exes v1.15.3 (compiler.sh) :
VERSIONINFO 1.15.3.0 vérifié, SHA-256 dans download/ + release.

## Livraison

Drive « Livrables v1.15.3 » (2 exe + zip source + empreintes +
LISEZMOI), miroir git, REPRISE.md + TACHES-v1.15.3.md, archivage des
livrables v1.15.2 (règle permanente), release GitHub v1.15.3.
