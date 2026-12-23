# DINOCHRONO v1.15.5 — Retour client (1.txt) : « il manque encore des textures réalistes à certains endroits (surtout en mode 3D) ; les bonus ont une texture "mur de pierre", je voudrais plutôt quelque chose qui fasse plus lumineux ou "pouvoir magique" ; certaines bulles sont encore illisibles (police trop petite et/ou trop grasse) ; en mode 3D, encore des bugs d'affichage de dinos qui n'apparaissent pas toujours de dos »

## Diagnostic (audit code + contrôle vision 4 passes croisées sur les 18 frames de dos + sondes pixel 3D)

1. **Le mode 3D ne recevait AUCUNE matière** : les DECORS3D (billboards hors piste) passaient par Art.rr/poly/ell → repli PIERRE générique (pyramide 3D = mur de pierre) ; terrain, bandes de piste et murets = `ctx.fillStyle` purs (aplats) ; soleil et lune 3D = disques en aplat ; l'aqueduc 3D était tracé en TRAITS nus comme le 2D avant v1.15.4.
2. **Piège du cache** : les sprites DECORS3D pouvaient être pré-rendus AVANT le chargement des 81 images du style photo (clé de cache sans état des textures) → pyramides plates pour toute la session malgré l'annotation.
3. **Le multiply écrase les teintes sombres en 3D** : cyberpunk pal.sol #132438 (luma 33) → tuile × 33/255 ≈ 23 : σ mesuré 2.7 (invisible). Le sol 2D n'a jamais ce problème : il peint la TUILE BRUTE + voile translucide.
4. **Les bonus tombaient sur le repli « pierre »** (ItemsArt sans annotation) : bulles et icônes en mur de pierre — exactement le retour client.
5. **Étoiles « PLOP ! / MEUH ! » illisibles** : police démarrant à 12 px et comprimée jusqu'à 6 px, ET fond jaune routé par MAT.shape → en st 5 le remplissage devenait TEXTURE DE PIERRE × jaune (fond bruité : lisibilité 2/10 au contrôle vision).
6. **Deux frames de dos fautives** (4 passes croisées sur les 18 : trex/anky déjà conformes, confirmés) : tricera_d1 (3/4 passes : museau/frill de côté) et ptero_d1 (3/5 passes, zoom tête : œil + bec visible) — « n'apparaissent pas toujours de dos » = la pose B de course alternée d1.

## Corrections v1.15.5

- **TUILE MAGIE (22e tuile)** : étoiles à 4 branches + halo, fond gris CLAIR (192) — générée PROCÉDURALEMENT (photos générées refusées au contrôle vision : spirale→chevrons de couture, champ uniforme→bruit/rugue) avec pinceau TORIQUE (périodicité parfaite) + fondu miroir final : raccord mesuré 0.000, lecture vision « luminous magical sparkle material », sans lattice ni zone boue.
- **BONUS = POUVOIR MAGIQUE** : bulle ItemsArt→magie, pièce→or, ailes→plume, feu→magie, cornes→magie, licorne→cristal, sablier→verre, palette→bois ; le PORTAIL de fin de tableau reçoit la magie sous son dégradé (st 5) ; panneaux des mots cachés→bois. Verdict vision : « light orbs, magical power collectibles », plus aucune pierre.
- **LA 3D ENTRE DANS LA MATIÈRE** :
  - **Terrain + bandes de piste** : tuile brute de Photos.SOL_EPOQUES + voile dégradé (recette du sol 2D) — le motif COULE vers le joueur avec le défilement (CanvasPattern.setTransform, dy = u·0.45) ;
  - **Murets** : matière par époque (DECORS3D.MURETS .mat : pierre/bois/metal/béton/cristal) via M3D._remplitChemin — texture TEINTÉE par multiply pour les teintes claires, TUILE BRUTE + voile 0.45 pour les teintes sombres (nuits, néon, cyberpunk : le grain survit) ;
  - **~20 peintres DECORS3D annotés** (même matière que leur homologue 2D) : pyramide→dunes, colisée→pierre, aqueduc→PILES et ANNEAU REMPLIS (plus de traits nus), palmier→feuillage, château→brique, sapins→feuillage+bois, meule→terre, mesa→dunes, cactus→cactus, usine→brique+cheminées métal, caisses→bois, tour néon→béton, immeuble→béton+château d'eau métal, arbre→écorce+feuillage, mégatour→béton, bonbons/guimaude→cristal, volcans→terre+cratère photosphère ;
  - **Soleil photosphère + lune régolithe en 3D** (copie du traitement 2D v1.15.3/4) ;
  - **Cache des sprites invalidé** quand les textures arrivent (marqueur |T dans la clé + DECORS3D._cache.clear() dans le testeur de Photos.init) ;
  - **Museau 1re personne→cuir** (sortait du repli pierre).
- **BULLES LISIBLES** : étoiles _bang peintes EN DIRECT (aplat #FFD23F + liseré — le fond ne devient plus texture pierre), police 19 px (plancher 13), l'étoile GRANDIT pour porter le texte (plafond 88·s) ; lisibilité vision 9/10, aucun débordement. Étiquettes 26/24 (boîte 380/96), parade 24 (86/118), gardien 24 (120), sursaut 24 (boîte 30), BULLE_FS 24.
- **FRAMES DE DOS** : tricera_d1 + ptero_d1 régénérées par image-edit depuis le d0 conforme (prompt verrouillé vue arrière, pipeline cutout→340 px→quantification 56 — recette v1.15.1), contrôle vision REAR unanime.

## Preuves

- test_v1155 (48 contrôles) : **VERT** sur v1.15.5, **ROUGE** sur v1.15.4 (R1 tuile absente, R2 bonus→pierre, R3 terrain 3D non texturé : preuve de détection).
- RÉGRESSION 26 suites : TOUT OK (recalages consignés : test_v1133 T2.1 — bulles 24 px, le « 15.5 » de la v1.13.3 devient une vérification de TAILLE ; test_v1134 T3.1 — parade 24 px ; T2.3 volcan — seuil 45 : les sauts 40,6 du grain terre VOLONTAIRE v1.15.4 étaient déjà en ÉCHEC sur v1.15.4, constaté identique au stash ; test_v1135 T2.1-T2.3 — régime 24/26 px).
- Captures st 5 : 10 époques × (2D + 3D) + 2 nuits × 2 modes : 0 erreur JS. Contrôle vision 3D par époque : piste/murets/décors texturés (usines « walls and buildings unmistakably textured », moyenâge σ murets 32-36 au pixel — l'œil lit le gris clair comme plat, même catégorie qu'era7 v1.15.4 ; nuit néon σ 14-40 : grain présent).
- FPS 1920×1080 en 3D photo animé : **60** (les remplissages texturés ne coûtent rien).
- Performance sonde : muret cyberpunk σ 4.7 (multiply écrasé) → 10.4 après la voie tuile brute + voile.

Version 1.15.5.0 (package.json, NSI, LISEZMOI). Les 5 autres styles sont strictement inchangés (matières inactives hors st 5 ; étoiles _bang directes = lisibilité identique dans les 6 styles).
