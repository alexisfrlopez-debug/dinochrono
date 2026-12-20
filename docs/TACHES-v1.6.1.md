# DINOCHRONO v1.6.1 — Cahier des tâches

> **Consigné le 21/12/2026 (règle permanente du client), pour reprise possible
> en cas de problème ou de recyclage du bac à sable.**
> État initial : v1.6.0 livrée et synchronisée (GitHub + Drive à jour, dossier
> « Livrables v1.6.0 », release GitHub v1.6.0 avec exes re-téléversés).

## Demande client (texte original)
> « En mode 3D, il faudrait des bordures/murets pour délimiter la piste du
> décors, et en dehors de la piste je voudrais les mêmes types de décors que
> ceux qu'on voit en fond dans les modes 2D (mais vus de face, avec leur
> taille qui grandit à mesure qu'ils s'approchent de la caméra pour l'effet
> 3D) »
> « Concernant le mode photo-animé : on a du mal à lire quand des choses sont
> écrites ; en 3D, le dinosaure est de profil au lieu d'être de dos ; le ciel
> nocturne est très clair alors on distingue mal le jour de la nuit »

## Règle permanente (rappel)
`bash scripts/sync_remotes.sh` après **chaque** tâche terminée.

## Décisions de conception (consignées avant exécution)
- **MURETS de piste (mode 3D)** : deux murets bas en perspective (44 unités de
  haut, 26 d'épaisseur) qui remplacent les simples lignes de bordure —
  quadrilatères projetés par segments de 150 unités, parement ALTERNÉ
  (repère de défilement), matériau PAR ÉPOQUE (`DECORS3D.MURETS` : pierre
  taillée, bois, métal riveté, barrière à bandes jaunes, néon à liseré
  lumineux, bonbon rayé) ; détails dessinés seulement quand le segment est
  assez gros à l'écran ; couleurs mixées vers la nuit ; fondu dans la brume.
- **GRANDS DÉCORS hors piste (mode 3D)** : nouveau module `game/js/decor3d.js`
  — les silhouettes des fonds 2D (`PeintresEpoques`) refondues en peintres
  individuels « un objet par appel » : volcan, pyramide, palmier, colisée,
  arche d'aqueduc, château fort, sapins, mesa, poteau télégraphe, usine,
  caisses, tour néon, palm néon, immeuble, mégatour, tuyaux, château bonbon,
  sucette… Posés AU-DELÀ des murets en billboards à l'échelle `pk(d)` →
  ils GRANDISSENT à l'approche puis s'estompent dans la brume (fog).
  Placement haché par profondeur/côté (irrégulier), « grand » marqueur
  (300–860 u du bord) vs petit (150–390 u).
- **PERF (leçon v1.4)** : en PHOTO ANIMÉ les remplissages photo-texturés
  coûtent cher → chaque décor est PRÉ-RENDU une fois (cache par époque+style+
  nuit quantifiée en 12 pas, garde-fou 48 entrées) puis blieté à l'échelle
  exacte ; seuls les détails animés (fumées, antenne) restent en direct.
- **PHOTO ANIMÉ — dino de dos en 3D** : sprite photo ARIÈRE dédié
  `assets/photos/dino_dos.png` — le MÊME jouet T-Rex que dino.png, photographié
  de dos par retouche IA (image-to-image depuis la photo d'origine
  `photos_src/raw/dino2.jpg`), découpé/quantifié par le même pipeline que
  `photos_mk.py` (hauteur 340 px, 56 couleurs). `Photos.dinoDessineDos`
  (tangage 4 frames, pose de saut, mort basculée) ; repli vectoriel
  `Char.drawDos` si l'asset manque — JAMAIS le sprite de profil.
- **PHOTO ANIMÉ — nuit lisible** : `Photos.ciel` abaisse la photo vers un bleu
  nuit profond la nuit (voile 0,62·nuit, nuit quantifiée 8 pas dans la clé de
  cache) ; voile nocturne unifiant renforcé pour st 5 (0,30 vs 0,12) en 2D
  comme en 3D → jour/nuit enfin distincts ; les ÉTOILES passent sur le calque
  net (la posterisation 1/3 de l'écran effaçait ces points de 1–2 px).
- **PHOTO ANIMÉ — écritures lisibles** : textes flottants et étiquettes
  humour quittent le rendu du monde et passent sur un CALQUE NET dessiné
  APRÈS le post-traitement de style (`Jeu.renduTextes` appelé par main.js
  entre postTraitement et UI) — valable pour les 6 styles.
- **Livraison** : v1.6.1 — exes recompilés (NSIS 1.6.1.0, en nohup), release
  GitHub v1.6.1 + empreintes, dossier Drive « Livrables v1.6.1 », zip source
  v1.6.1, LISEZMOI + REPRISE + ce cahier.

## Vérification consignée (exécutée le 21/12/2026)
- **Captures 3D multi-époques** (0,1,3,5,7,9 + vue 1re pers. égypte) :
  murets visibles des deux côtés, matériaux par époque reconnus (pierre
  sable, métal, barrière jaune…), grands décors présents et GRANDISSANT
  vers la caméra, fumées animées, zéro glitch de géométrie (revue VLM).
- **Photo-animé** : jour vs nuit (2D + 3D) nettement distincts, lune visible,
  étoiles visibles la nuit, dino VU DE DOS en 3D (revue VLM) ; étiquette
  humour (« Crâne de cousin ») lisible sur le calque net.
- **FPS 1080p (rendu logiciel)** : cartoon 60 · pixel art 60 · enfant 60 ·
  photo 56–60 (56 sur la préhistoire, la pire époque — les murets+décors
  coûtent ≤ 4 FPS dans le pire style).
- **Suites fonctionnelles** : `test_rejouer_3d.py` OK (mode 3D conservé après
  défaite — contre-épreuve menu 2D OK) · `test_styles_v16.py` TOUT OK
  (7 vérifications photo) · `test_v15.py` TOUS LES TESTS PASSENT.
- **Syntaxe** : node --check OK sur decor3d/mode3d/game/main/photos.

## Fichiers touchés
```
game/js/decor3d.js        NOUVEAU — murets (matériaux) + peintres de décors + cache
game/js/mode3d.js         murets + grands décors + étoiles nettes + dinoDos + voile nuit photo
game/js/game.js           renduTextes (calque net) + étoiles photo nettes + voile nuit photo
game/js/main.js           appel de Jeu.renduTextes après post-traitement
game/js/photos.js         dinoDos + dinoDessineDos + ciel nocturne abaissé
game/js/ui.js             pied de page titre v1.6.1
game/index.html           <script decor3d.js>
game/assets/photos/dino_dos.png   NOUVEAU sprite photo arrière (156×340)
build/{installateur,portable}.nsi + package.json   versions 1.6.1(.0)
LISEZMOI.txt / docs/REPRISE.md / docs/TACHES-v1.6.1.md
scripts/photos_dos_genere.mjs / photos_dos_mk.py / recompiler_exes_v161.sh (bac à sable)
scripts/publier_release_v161.py (dépôt)
```
