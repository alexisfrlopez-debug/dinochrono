# 🦖 DINOCHRONO — Journal des tâches v1.15.1

**23/12/2026 — livraison v1.15.1.** Demande « compile les exe » + les TROIS
instructions du fichier 1.txt (dossier « Instructions » du Drive) :
1. « en mode 3D, avec le mode graphique "photo animée", certains
   dinosaures ont un problème d'animation sur certaines trames qui les
   font apparaitre de profil au lieu de rester de dos » ;
2. « dans le menu caché, si on sélectionne "grosse tete" et "chapeau",
   la taille du chapeau reste petite. vérifie s'il y a d'autres
   incohérences du genre » ;
3. « Je voudrais changer l'icone du jeu et la page d'introduction, avec
   une animation humoristique qui ferait un peu "affiche de film" dans
   le style graphique "photo animée", avec au premier plan un dinosaure
   de 3/4 face, chapeau sur la tête, baissant ses lunettes de soleil
   en souriant, et tout un éventail de décors du jeu et personnages
   rencontrés en arrière plan ayant une attitude conflictuelle à
   l'égard du dinosaure ».

## T1 — FRAMES DE DOS : FIN DES TRAMES « DE PROFIL » ✔

**Diagnostic** (sous-agent vision, 3 passes croisées sur les 18 frames
`*_d0/d1/d2` des 6 espèces) : TOUTES les frames d0 (pose A) et d2 (envol)
sont conformes ; seules **trex_d1** et **anky_d1** (pose B de course)
montraient l'œil latéral/le museau de profil — le « certaines trames,
certains dinosaures » exact du client. Le bug était dans les ASSETS, pas
dans le moteur (le cycle 3D blitte bien d0/d1 alternées, preuve R1).

**Correctif** : régénération des deux frames par image-edit DEPUIS les d0
conformes (`scripts/fix_dos_v1151.mjs` — le prompt verrouille la vue
STRICTEMENT de dos : « NO eye visible, NO side of the snout » ; noté au
passage : le CLI `z-ai image-edit` envoie `image:` alors que l'API veut
`images:[{url}]`, le .mjs passe par le SDK), puis pipeline historique
(`scripts/fix_dos_v1151_mk.py` : cutout_flood → bbox → 340 px →
quantification 56 couleurs Floyd-Steinberg, comme photos_dos_mk.py).

**Validation** : re-contrôle vision 3 passes — « DOS » unanime sur les
deux frames régénérées, couleurs cohérentes avec les d0 (trex vert
139/156/122 vs 114/130/91 ; anky violet 130/103/149 ≈ d0 127/104/143),
fond identique pixel à pixel, proportions crédibles. Livrées.

## T2 — GROSSE TÊTE + CHAPEAU + RECENSEMENT DES INCOHÉRENCES ✔

**Le bug signalé** : dans `Char.draw` (art_core.js), le melon était
dessiné APRÈS le `ctx.restore()` du bloc « grosse tête » (scale 1,5) —
il restait petit sur le crâne gonflé. **Corrigé** : le melon passe DANS
le bloc (il suit le scale 1,5) avec un facteur propre ×1,15 (un melon
un peu trop juste pour une tête pareille, c'est plus drôle).

**Recensement complet des incohérences du même genre** (demandé
explicitement) — 7 trouvées, 7 corrigées :
  • `Char.drawDos` (vue de dos, course 3D vectorielle) : le code GRRR
    n'avait AUCUN effet (pas de bloc grosse tête) → bloc scale 1,5
    ajouté, melon dedans (×1,15) ;
  • `Photos.pantin` (marionnette photo 2D) : AUCUN code déco tête
    n'était rendu en photo animé 2D → lunettes + melon + grosse tête
    (scale 1,28 autour du tiers supérieur, échelle H) ;
  • `Photos.pantinDos` (marionnette photo 3D) : idem vue de dos →
    même traitement ;
  • menu « ADOPTE TON DINO » (ui.js rDinos) : les codes déco
    n'étaient pas passés au rendu (photo ET vectoriel) → passés ;
  • parade de défaite (rParadeDefaite) : le dino étalé perdait ses
    codes → passés ;
  • carte de partage (partage.js) : la carte de record ne montrait ni
    melon ni lunettes → passés (photo ET vectoriel) ;
  • les lunettes de dos : dessinées de face dans pantinDos — ajustées
    en version arrière.
  Non corrigé (voulu) : la file des espèces de la cinématique de fin
  montre les 6 dinos de l'éventail, pas le dino du joueur — pas des
  codes déco.

**Preuves** (test_v1151 R2/R3) : aire du melon strict
`#2A2438±9` — draw : 1 343 → 3 868 px (×2,88 ≈ (1,5×1,15)² = 2,98) ;
drawDos : 1 261 → 3 661 (×2,90) ; pantinDos : melon 1 382 px +
lunettes 10 776 px présents ; pantin : melon 3 150 + lunettes 127 362.

## T3 — AFFICHE DE FILM : ICÔNE + PAGE D'INTRODUCTION ✔

**L'affiche** (`scripts/intro_affiche_v1151.mjs`) : générée en 1344×768
d'après la description du client — T-Rex jouet vert 3/4 FACE, MELON
noir, LUNETTES BAISSÉES, sourire confiant ; arc de candidats hostiles
(cactus méchant, chevaliers, ptérosaure, robots, château, char,
boombox…) sur ciel coucher-de-soleil + vortex temporel. Deux passes de
correction par image-edit (via `scripts/image_edit_v1151.mjs`, le CLI
étant cassé) : lunettes réellement BAISSÉES sur le museau (yeux libres
au-dessus) + suppression de tout texte. Contrôle vision 3 critères :
conforme. Pipeline « digitisation » du style (`intro_mk_v1151.py` :
posterisation 12 niveaux, grille 22, comme le runtime st 5) →
`game/assets/photos/affiche.png` 960×540, déclarée dans
`Photos.FICHIERS` (photos.js).

**La page d'introduction** (ui.js rIntro) : en style PHOTO ANIMÉ
(st 5, hors JEU ORIGINAL), l'intro devient une AFFICHE DE FILM —
l'affiche plein cadre, zoom avant 1.14→1.0, bandes de pellicule
haut/bas, grand logo DINOCHRONO + sous-titre par-dessus, cartouche du
tableau (objectif, aide) qui monte du bas, sortie en fondu avant le
départ. Les autres styles gardent l'intro classique (l'affiche EST une
photo du style 5 — le monde dessiné reste dessiné). Preuve R4 : 31
blits d'affiche en 0,5 s d'intro en st 5 ; R4b : 0 blit en st 0.

**L'icône** (build/icon.html réécrit) : le dino « affiche » en 512 px —
marionnette photo trex_f0 (3/4 face) par-dessus l'affiche recadrée,
vignette d'objectif, MELON sur le crâne + DEUX VERRES de lunettes
BAISSÉES reliés par la monture (repères œil/museau/crâne mesurés par
sonde vision sur la frame, cadrage vérifié pour rester dans le canvas),
éclats d'étoiles. Repli vectoriel (melon) si l'affiche manque. Rendu →
`build/icon.png` + `build/icon.ico` multi-résolutions
(16→256). `Photos` gagne une racine d'assets configurable
(`window.PHOTOS_RACINE`) posée AVANT l'auto-init pour icon.html —
aucun effet en jeu. Contrôles vision : 3/4 face ✅, melon ✅, lunettes
baissées ✅ (2 verres reliés, posés bas sur le museau — vérifié en
zoom), fond affiche hostile ✅.

## Tests — test_v1151 (28 contrôles)

VERT sur v1.15.1, ROUGE sur v1.15.0 (21 échecs — preuve de détection :
aucun des trois correctifs n'y existe). T1 sources+gabarits (9),
T2 sources du recensement (9), T3 sources affiche/intro/icône (6),
R1-R5 runtime (charges, cycles, aires du melon, blits d'affiche,
styles non photo intacts, zéro erreur JS).

## Régression + compilation

`scripts/regression_v1151.sh` : 23 suites (v1151 + v1150 + les 21
historiques). Exes : environnement RECONSTRUIT dans le bac à sable
(setup-env.sh : NSIS 3.13 des paquets Debian + NW.js v0.122.0 win-x64,
nw.dll 333 043 200 o — RÈGLE v1.9) puis `build/compiler.sh` →
Dinochrono-Portable.exe + Dinochrono-Installateur.exe, NSI 1.15.1.0,
VERSIONINFO à jour, icône nouvelle génération embarquée, assets/tts
toujours absent (v1.15). Livrés dans download/ avec SHA-256.

## Livraison

Drive : dossier « Livrables v1.15.1 » (les 2 exe + zip source v1.15.1 +
SHA-256 + LISEZMOI), miroir git bundle, REPRISE.md + TACHES-v1.15.1.md
à la racine, archivage des livrables v1.15.0 (règle permanente) ;
instruction 1.txt ARCHIVÉE (règle du dossier Instructions) ; release
GitHub v1.15.1 (exes + empreintes).
