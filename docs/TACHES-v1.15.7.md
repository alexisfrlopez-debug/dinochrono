# DINOCHRONO v1.15.7 — Retour client (jeu original 2014) : « concernant le jeu original de 2014, je veux les véritables graphismes du jeu original et qu'ils ne soient pas affectés par le choix du mode graphique »

## Diagnostic (audit code + planche de sprites itérée au contrôle vision ×3 + sondes pixel)

1. **CE QUE LE JEU ORIGINAL RENDAIT (avant v1.15.7)** : le classique reprenait les
   PEINTRES DE L'ÉPOQUE ET DU STYLE (cartoon, pixel art, réalisme, photo-réalisme,
   dessin d'enfant, photo animé) puis maquillait le tout d'une passe plein écran
   (réduction /4 + niveaux de gris + posterisation, main.js `postTraitement`) :
   - la SILHOUETTE changeait AVEC le style : dino photo « photo animé », gribouillis
     tremblants en dessin d'enfant, ombres de contact en réalisme… le classique
     n'avait jamais ses propres formes ;
   - la posterisation 4 niveaux (247→255) falsifiait même les couleurs de la
     palette « original » ;
   - le HUD restait DINOCHRONO (POINTS/DISTANCE/pièces/vitesse·style) — le classique
     n'affichait, en 2014, que le score et son « HI ».
2. **CE QUE LE CLIENT VEUT** : LES VÉRITABLES GRAPHISMES DE 2014 — les vraies
   formes du classique — SANS AUCUNE incidence du mode graphique choisi.

## Corrections v1.15.7 (JEU ORIGINAL uniquement — les autres modes strictement inchangés)

- **NOUVEAU MODULE DÉDIÉ `game/js/art_original.js` (ORIG2014)** — de VRAIS SPRITES
  PIXEL recréés fidèlement à 2014 : T-Rex 44×47 comme l'original (tête rectangulaire
  au museau en retrait, œil 2×2, bras minuscule, queue en coin ; courses A/B
  alternées à 9 Hz, pose de saut jambes fléchies, MORT = œil en croix 5×5, et
  CLIN D'ŒIL périodique à l'arrêt comme l'original), cactus petit/moyen/grand
  (tronc + deux bras soudés, joints 4 px), PTÉRODACTYLE à deux battements AU MÊME
  CORPS (seule l'aile bouge), ROCHER (l'ajout Dinochrono, dessiné DANS le style
  2014), NUAGES à trois bosses qui dérivent, LUNE pixel avec ses mers, ÉTOILES qui
  scintillent la nuit (12, dont croix), LIGNE D'HORIZON épaisse et ses CAILLOUX
  déterministes, et POLICE PIXEL 5×7 pour le score.
- **`renduMonde` bifurque vers `ORIG2014.monde(ctx, J)` AVANT toute lecture de
  style** (avant `StylesArt.ciel`, peintres d'époque, MAT, Photos) : aucun des
  7 modes graphiques — ni le DÉLIRE — ne peut plus toucher au désert monochrome.
  La nuit (inversion toutes les 700 points) traverse un fondu encre jour #535353 →
  encre nuit #E8E8E8 sur papier #F7F7F7 → #161616.
- **BOÎTES DE COLLISION INCHANGÉES** : chaque sprite est dessiné à la taille de SA
  boîte existante ; le museau du T-Rex s'aligne sur le bord droit de la boîte du
  dino (d.x + 49·s) — la mort arrive EXACTEMENT quand le nez touche. Zéro réglage
  de gameplay touché (vitesse, saut, espacement, records).
- **L'ANCIENNE PASSE de pixelisation est RETIRÉE** de main.js : elle ne servait
  qu'à maquiller les peintres de style et ne ferait plus que flouter les sprites
  fidèles (downscale lissé + quantification 4 niveaux). Le fond redevient l'EXACT
  #F7F7F7 du classique.
- **HUD 2014** : en JEU ORIGINAL, `rHUD` bifurque vers `ORIG2014.hud` — « HI 00000 »
  + score en police pixel, en haut à droite, dans l'encre du classique (inversée la
  nuit) ; plus POINTS/DISTANCE/pièces/pouvoir/vitesse·style.
- **SUCCÈS INVISIBLE en classique** (épuré par principe) : toujours débloqués et
  sauvegardés, mais sans toast Dinochrono (dont les matériaux suivent le style
  choisi) ni sonorerie — le désert de 2014 reste muet et net.

## Preuves

- **test_v1157 (22 contrôles)** : VERT sur v1.15.7 — monde **100 % monochrome avec
  chacun des 7 styles choisis (saturation mesurée 0,0)** ; fond EXACT #F7F7F7
  (posterisation partie) ; dino monochrome dur dans sa colonne (≤ 4 familles de
  gris) ; nuit inversée (fond 22,22,22) + lune (luminance 232) + étoiles ; **zéro
  appel Art.txt en jeu** (plus AUCUN texte Dinochrono — sonde instrumentée) ; score
  pixel gravé en haut à droite ; **aucun toast** après un déblocage (saturation 0,0
  dans la zone toast) ; le Far West cartoon hors classique reste COLORÉ (sat 195 —
  non-régression).
- **ROUGE sur v1.15.6** (preuve de détection : module absent, passe de posterisation
  encore là, HUD Dinochrono).
- **Planche de sprites au contrôle vision ×3 itérations** : T-Rex « instantly
  recognizable », queue en pointe, œil 2×2, courses alternées ; ptéro à deux
  cadres au même corps ; cactus soudés (contrôle ASCII des grilles en prime) ;
  lune et nuages validés ; la police « legible, chunky, matches ».
- **Scène finale (jour + nuit) au contrôle vision : PASS les deux** — « no stray
  colors anywhere », lune à cratères, étoiles, score inversé la nuit ; pterosaure
  nocturne authentique.
- **RÉGRESSIONS** : test_v17 (suite fonctionnelle complète, JEU ORIGINAL compris)
  TOUS LES TESTS PASSENT ; test_v1156 (route 3D photo animé + ombres obstacles)
  TOUS LES TESTS PASSENT ; test_v1155 (matières 3D, bonus magie, bulles) VERT ;
  aucune erreur JS sur toutes les sondes.

Version 1.15.7.0 (package.json, NSI ×2, LISEZMOI ×2, REPRISE). Les autres modes
(aventure, course infinie, délire, course 3D, tous styles) sont strictement
inchangés — seuls le JEU ORIGINAL et son rendu sont concernés.
