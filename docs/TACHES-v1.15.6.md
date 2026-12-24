# DINOCHRONO v1.15.6 — Retour client (course 3D, style photo animé) : « la texture de la route ne donne pas un effet réaliste, il faudrait remettre la texture d'origine ; je voudrais aussi supprimer les textures d'ombre sous les obstacles car elles ne match pas avec celles du sol où les ombres sont projetées »

## Diagnostic (audit code + comparaison de captures v1.15.4 / v1.15.5 + contrôle vision sur zooms à grille + sondes pixel)

1. **LA ROUTE couverte de « broussaille »** : le correctif v1.15.5 « textures 3D » appliquait
   la tuile de SOL de l'époque (herbe/dunes/béton) sur les BANDES DE PISTE en 3D photo animé
   (`M3D._remplitChemin` + motif qui coule) — au contrôle vision la piste se lit comme un
   tapis de VÉGÉTATION (verdict : « ressemble à de l'herbe sèche / broussaille, pas à une
   route praticable »), pas comme la route stylisée lisible d'avant v1.15.5 (bandes alternées
   en aplat). C'est la « texture de la route [qui] ne donne pas un effet réaliste ».
2. **DEUX sources d'« ombres » sous les obstacles** :
   - le moteur dessine une ELLIPSE plate sombre `rgba(8,10,26,.6)` sous chaque billboard
     d'obstacle 3D (v1.5.2, tous styles) : sur le sol d'époque texturé elle tranche —
     c'est le « ne match pas avec celles du sol où les ombres sont projetées » ;
   - des ombres PEINTES DANS LES PHOTOS : contrôle vision sur planche + zooms à grille —
     rocher (tache grise étalée à droite de la pointe, y≥392), caisse (bande grise à
     droite x≈440-545 + interstices sous la base), tonneau (liserés gris autour du fond),
     amphore (aucune — confirmée propre), cactus/palmier/colonne/crâne/champi/ptéro : propres.
3. **Le TERRAIN autour de la piste, lui, plaît** (demande initiale v1.15.5 « il manque des
   textures réalistes surtout en mode 3D ») : décision validée avec le client — terrain et
   murets gardent leur matière, SEULE la piste revient à son rendu d'origine, et les ombres
   d'obstacles disparaissent en photo animé (l'ombre de CONTACT DU DINO reste, les autres
   styles ne changent pas).

## Corrections v1.15.6 (3D photo animé uniquement — les 5 autres styles et le 2D strictement inchangés)

- **ROUTE D'ORIGINE** : la boucle des bandes de piste repeint en APLAT
  (`ctx.fillStyle = coulB`) — la tuile d'époque ne couvre plus la route praticable ;
  le TERRAIN garde sa tuile brute + voile (recette sol 2D) et les MURETS leur matière
  (demande v1.15.5 intacte : sondes σ terrain 25,4/16,7 mesurées AVANT/APRÈS identiques).
- **PLUS D'ELLIPSE D'OMBRE SOUS LES OBSTACLES** : le dessin v1.5.2 est gardé par
  `if (st !== 5)` — en photo animé les billboards se posent sans tache plate ;
  l'ombre de contact du DINO (rgba 0.22) est conservée ; en st 0 la sonde instrumentée
  compte toujours ~110 ellipses d'obstacles (preuve que les autres styles gardent leur ancrage).
- **SPRITES RETOUCHÉS (chirurgie pixel, sauvegardes .bak côté atelier)** :
  - rocher.png : 6 525 px d'ombre effacés (y≥408 & x≥250), puis coupe finale de la
    pénombre (lignes ≥424 + gris clair 408-423 : la pointe ROCHEUSE sombre est gardée,
    l'ombre gris clair lisse partie — distinction grain/contour validée au zoom 3x) ;
  - caisse.png : 17 256 px (bande droite y≥334/x≥455, interstices gris sous la base
    y≥390, tout sous la dernière planche y≥416) + 123 px (passe 2 variance+flood-fill
    pour les gris légèrement chauds) + 556 parasites semi-transparents ;
  - tonneau.png : 4 982 px (liserés gris sat<0.13 autour du fond y≥378 + tout sous
    le fond du bois y≥430 — bois et cerclages saturés jamais touchés) ;
  - amphore.png : RIEN (aucune ombre visible — confirmé au zoom) ;
  - contrôle vision final par sprite : ombre étalée = non / objet intact = oui
    (rocher : simple liseré sombre de contact ; tonneau : franges de détourage
    d'ORIGINE, invisibles à l'échelle du jeu).

## Preuves

- **test_v1156 (19 contrôles)** : VERT sur v1.15.6, ROUGE sur v1.15.5 — piste APLAT
  (σ/ligne 0,0 contre 30,9/21,6 — sondes prehistoire + Égypte), ZERO ellipse
  d'obstacle en st 5 (0 contre 103), dino toujours là (151 appels rgba 0.22),
  terrain grain conservé (σ 25,4), sprites propres (zones d'ombre 100% transparentes
  contre 6 348 px), st 0 intact (114 ellipses), aucune erreur JS.
- **RÉGRESSION 27 suites** : TOUT OK après RECALAGES consignés —
  - test_v1155 T5.1 : le contrôle « binaire ≠ HEAD » était propre à la livraison
    v1.15.5 (frames de dos régénérées CE jour-là, inchangées depuis) → devient
    vérification de PRÉSENCE ;
  - test_v1155 R3 : « dunes » n'apparaît plus dans la trace Photos.texture car
    la piste est revenue en aplat (le terrain passe par _patBrut → image directe,
    son grain est sondé par test_v1156 T4.2) → R3 vérifie désormais les MURETS
    (pierre) texturés, la piste aplat étant couverte par test_v1156.
- Captures v1.15.6 : 10 époques 3D photo animé + 2D + 3D st 0 : 0 erreur JS ;
  contrôle vision : route « bandes alternées plates, lisible comme une route
  stylisée », terrain « garde bien sa texture contrastant correctement avec la
  route lisse ».
- Pied de menu rattrapé v1.15.3 → v1.15.6 (oublié sur 3 versions, comme en v1.14.0).

Version 1.15.6.0 (package.json, NSI ×2, LISEZMOI ×2, REPRISE). Les 5 autres
styles et le mode 2D sont strictement inchangés.
