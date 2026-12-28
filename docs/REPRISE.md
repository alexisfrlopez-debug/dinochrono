# 🦖 DINOCHRONO — Fichier de reprise du projet

**Dernière mise à jour : 29/12/2026 (v1.15.8) — retour client : « le jeu plante en version 3D, tableau western, quand on arrive au portail de fin de tableau ». NON REPRODUIT malgré plus de 220 courses automatisées (7 styles, caméras 1re/3e pers., cycle jour/nuit et phases d'aube, vitesses, difficultés, pouvoirs déclenchés au portail, résolutions, DPR 1→2, 6 tailles d'écran, 6 espèces, codes déco, FR/EN, entrées humaines simulées, 5 tableaux 3D enchaînés, resize/F11, course infinie 3D, VRAI runtime NW.js v0.122.0 sous Xvfb, fuzz 60 configs aléatoires : 60/60) : 0 erreur JS. CAUSE STRUCTURELLE TROUVÉE : la boucle principale (main.js `boucle`) n'avait AUCUN filet — UNE exception dans UNE image empêchait le requestAnimationFrame suivant : le jeu se figeait DÉFINITIVEMENT sans trace ; et le PORTAIL DE FIN 3D était le SEUL tracé du rendu 3D sans try/catch (avec les bonus et l'acteur), appelé exactément au moment décrit. CORRECTIFS v1.15.8 : (1) FILET ANTI-PLANTAGE (main.js) — rAF demandé AVANT le travail, image fautive sautée, canvas remis à zéro, bandeau ; TEMPÊTE (≥ 24 erreurs/2 s) → MENU DE SÉCURITÉ ; erreur PERMANENTE → ÉCRAN D'INCIDENT en dessin brut + ESPACE ; démarrage protégé. (2) JOURNAL D'INCIDENTS — NOUVEAU MODULE game/js/journal.js : erreurs.log à côté de sauvegarde.json sous NW.js (miroir localStorage ailleurs, 60 entrées) — en-tête de session (version, NW/Chromium, agent, écran, dpr, carte graphique WebGL), chaque erreur avec pile + ÉTAT COMPLET du jeu (mode3d, tableau, dist, portail, nuit, style, caméra, dino, options, codes, dpr, canvas), MARQUEURS (démarrage, départ, portail apparu 2D/3D, portail FRANCHI, portail final) — si le processus meurt SANS exception JS (plantage graphique), la dernière ligne dit où. (3) finNiveau DÉNOUÉ D'ABORD : points, record, état et sauvegarde AVANT musique/succès, chacun isolé et journalisé. (4) FILETS 3D : portail, bonus, acteur (repli vectoriel) ; les filets existants consignent AUSSI. (5) GARDES : particules (arc), rrp (arcTo non fini), promesses Fullscreen. Preuves : test_v1158 (46 contrôles) VERT v1.15.8 / ROUGE v1.15.7 (40 échecs, 7 OK de non-régression ; T2.1 montre le jeu v1.15.7 FIGÉ en « joue » au portail dès que le peintre lève) ; erreurs.log vérifié DANS le vrai runtime NW.js (en-tête + jalons + FILET avec pile). RÉGRESSION : `scripts/regression_v1158.sh` : **29 SUITES TOUT OK, aucun recalage nécessaire** (v1158, v1157, v1156, v1155, v1154, v1152, v1151, v1150, v1135, v1134, v1133, v1132, v1131, v113, v112, v111, v110, v19, v17, v15, styles_v14, styles_v16, dinos, nav_difficulte, antiplantage, saut, i18n, rejouer_3d, difficulte) — aucune erreur JS ; liens de compatibilité créés pour les suites historiques (`/home/z/my-project/work/gitrepo` → le dépôt).. EXES 1.15.8.0 : EXES 1.15.8.0 COMPILÉS : VERSIONINFO vérifié DANS les deux binaires (UTF-16), journal.js/main.js embarqués byte-à-byte (22 fichiers js), 0 clip TTS ; Portable 173 126 989 o (SHA-256 bb81a4d7…1096a) + Installateur 173 350 450 o (SHA-256 0ae043a6…6bcd) ; LISEZMOI livré = source.. Voir TACHES-v1.15.8.md.**

**LIVRAISON v1.15.8 CONSIGNÉE (29/12/2026) : commit 4e50590 + étiquette v1.15.8 poussés sur GitHub ; release GitHub v1.15.8 (https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.15.8 : 2 exe + LISEZMOI, empreintes SHA-256 dans le corps) ; Drive « Dinochrono - Livrables v1.15.8 » (2 exe + LISEZMOI + exes-v1.15.8.sha256) ; Miroir Git (bundle + dinochrono-source-v1.15.8.zip, SHA-256 8d026dc8…992f) ; REPRISE/TACHES-v1.15.8 à la racine ; ANCIENNES VERSIONS ARCHIVÉES (Livrables v1.15.7, TACHES-v1.15.7.md, zip v1.15.7 → ARCHIVE) via nettoyage_drive.py (listes enrichies) ; jetons OAuth Drive et PAT GitHub vérifiés PENDANT la livraison. RÈGLE PERMANENTE respectée : dossier « Instructions » consulté avant la tâche — AUCUNE instruction en attente. ATTENTION pour la prochaine session : `/home/z/my-project/` et `/home/z/projects/Jeu-Dino/` sont le MÊME dossier (deux points de montage) ; la régression `regression_v1158.sh` sort avec le code 1 quand TOUT EST OK (convention du script). PROCHAIN SIGNALEMENT DE PLANTAGE : demander `erreurs.log` (dossier du jeu, ou dossier de données affiché à l'écran) — il contient pile + état complet du jeu + jalons.**

**v1.15.8 (filet anti-plantage + journal d'incidents) : la boucle ne meurt plus d'une exception (image sautée, tempête → menu, écran d'incident) ; erreurs.log à côté de la sauvegarde avec pile + état complet du jeu et jalons (départ, portail apparu, franchi) ; fin de tableau dénouée avant les fanfares ; filets 3D sur portail/bonus/acteur. test_v1158 46 contrôles VERT/ROUGE(40). Voir TACHES-v1.15.8.md.**

**Dernière mise à jour : 25/12/2026 (v1.15.7) — retour client : « concernant le jeu original de 2014, je veux les véritables graphismes du jeu original et qu'ils ne soient pas affectés par le choix du mode graphique ». CORRECTIFS (JEU ORIGINAL SEULEMENT — tous les autres modes strictement inchangés) : (1) NOUVEAU MODULE DÉDIÉ game/js/art_original.js (ORIG2014) — de VRAIS SPRITES PIXEL fidèles à 2014 : T-Rex 44×47 (tête rectangulaire au museau en retrait, œil 2×2, queue en coin, courses A/B alternées, pose de saut, MORT = œil en croix, CLIN D'ŒIL à l'arrêt), cactus petit/moyen/grand (bras soudés, joints 4 px), PTÉRODACTYLE à deux battements AU MÊME CORPS, ROCHER (l'ajout Dinochrono dessiné dans le style), NUAGES trois bosses, LUNE pixel + mers, ÉTOILES scintillantes (12 dont croix), LIGNE D'HORIZON + CAILLOUX déterministes, POLICE PIXEL 5×7. renduMonde bifurque vers ORIG2014.monde AVANT toute lecture de style (StylesArt/MAT/Photos jamais appelés en classique) : saturation mesurée 0,0 avec CHACUN des 7 styles choisis. (2) L'ANCIENNE PASSE de pixelisation (réduction /4 + gris + posterisation) est RETIRÉE de main.js — le fond redevient l'EXACT #F7F7F7 (la posterisation falsifiait 247→255) et n'aurait plus fait que flouter les sprites fidèles. (3) HUD 2014 : rHUD bifurque vers ORIG2014.hud — « HI 00000 » + score en police pixel en haut à droite (inversés la nuit), plus POINTS/DISTANCE/pièces/vitesse·style (sonde : zéro appel Art.txt en jeu). (4) SUCCÈS INVISIBLES en classique (déblocage+save silencieux, ni toast ni son — le toast suivait les matériaux du style). Boîtes de collision INCHANGÉES (museau aligné sur le bord droit de la boîte du dino d.x+49·s ; sprites dessinés à la taille de leur boîte). test_v1157 (22 contrôles) VERT v1.15.7 / ROUGE v1.15.6 ; planche sprites contrôlée vision ×3 (queue soudée, ptéro même corps, cactus joints) + grilles ASCII ; scène jour+nuit vision PASS (« no stray colors », lune 232, étoiles). RÉGRESSIONS : test_v17 TOUS LES TESTS PASSENT (JEU ORIGINAL compris), test_v1156 TOUS LES TESTS PASSENT (route 3D/ombres), test_v1155 VERT (matières/bonus/bulles) ; 0 erreur JS partout. EXES 1.15.7.0. Voir TACHES-v1.15.7.md.**

**Dernière mise à jour : 24/12/2026 (v1.15.6) — retour client (course 3D, photo animé) : « la texture de la route ne donne pas un effet réaliste, il faudrait remettre la texture d'origine ; je voudrais aussi supprimer les textures d'ombre sous les obstacles car elles ne match pas avec celles du sol où les ombres sont projetées ». CORRECTIFS (3D photo animé SEULEMENT — terrain/murets gardent la matière demandée en v1.15.5) : (1) ROUTE D'ORIGINE — la piste retrouve ses bandes alternées en APLAT (la tuile d'époque la couvrait en v1.15.5 et se lisait comme un tapis de broussaille au contrôle vision) ; le terrain garde sa tuile brute + voile (σ grain mesuré identique avant/après : 25,4) et les murets leur matière. (2) OMBRES DES OBSTACLES SUPPRIMÉES — l'ellipse plate v1.5.2 est gardée par if (st !== 5) : plus de tache sombre sous les billboards en photo animé ; l'ombre de contact du DINO reste (151 appels mesurés) ; les autres styles gardent leur ancrage (st 0 : ~110 ellipses). (3) SPRITES RETOUCHÉS — les ombres PEINTES dans les photos sont effacées au pixel près : rocher 6 525 px + coupe de pénombre (la pointe rocheuse sombre gardée, l'ombre lisse partie), caisse 17 879 px (bande droite + interstices + sous-base), tonneau 4 982 px (liserés autour du fond, bois/cerclages jamais touchés), amphore rien (confirmée propre). test_v1156 (19 contrôles) VERT v1.15.6 / ROUGE v1.15.5 (piste σ 0,0 vs 30,9 ; 0 ellipse d'obstacle vs 103 ; zones d'ombre sprites 100% transparentes vs 6 348 px). RÉGRESSION 27 suites TOUT OK après recalages consignés (test_v1155 T5.1 → présence des frames de dos inchangées ; R3 → murets texturés, la piste aplat étant couverte par test_v1156). Pied de menu rattrapé v1.15.3 → v1.15.6.**

**Dernière mise à jour : 23/12/2026 (v1.15.5) — retour client (1.txt) : « il manque encore des textures réalistes à certains endroits (surtout en mode 3D) ; les bonus ont une texture "mur de pierre", je voudrais plutôt quelque chose qui fasse plus lumineux ou "pouvoir magique" ; certaines bulles sont encore illisibles (police trop petite et/ou trop grasse) ; en mode 3D, encore des bugs d'affichage de dinos qui n'apparaissent pas toujours de dos ». CORRECTIFS : (1) LA 3D ENTRE DANS LA MATIÈRE — terrain + bandes de piste (tuile brute de Photos.SOL_EPOQUES + voile, motif qui COULE vers le joueur), MURETS par matière (DECORS3D.MURETS .mat) via M3D._remplitChemin (multiply si teinte claire, TUILE BRUTE + voile .45 si sombre — cyberpunk pal.sol luma 33 : le multiply écrasait tout, σ 2.7 → 10.4), ~20 peintres DECORS3D annotés (pyramide→dunes, colisée→pierre, AQUEDUC rempli, château→brique, usine→brique+métal, mégatour→béton, bonbons→cristal, volcans→terre+photosphère), soleil photosphère + lune régolithe en 3D, museau 1re pers.→cuir, et le PIÈGE DU CACHE corrigé (les sprites 3D pré-rendus AVANT l'arrivée des 81 images restaient aplats toute la session : marqueur |T dans la clé + DECORS3D._cache.clear() au basculement Photos.ok). (2) TUILE MAGIE (22e) — étoiles 4 branches + halo, fond clair 192, PROCÉDURALE torique (les 2 photos générées refusées vision : spirale→chevrons, champ→bruit), raccord 0.000 — les BONUS reçoivent leur matière (bulle→magie, pièce→or, ailes→plume, feu/cornes→magie, licorne→cristal, sablier→verre, palette→bois) + le PORTAIL magie ; verdict vision « magical power collectibles », zéro pierre. (3) BULLES LISIBLES — étoiles _bang (PLOP !/MEUH !) peintes EN DIRECT (le fond jaune passait par MAT.shape → TEXTURE DE PIERRE × jaune : lisibilité 2/10 !), police 19 px plancher 13 (elle démarrant à 12 et se comprimait jusqu'à 6), l'étoile GRANDIT (plafond 88·s) : lisibilité 9/10 sans débordement ; étiquettes 26/24, parade 24, gardien 24, sursaut 24, BULLE_FS 24. (4) FRAMES DE DOS — tricera_d1 + ptero_d1 régénérées (4 passes croisées sur les 18 : seules fautives — museau/œil de côté), pipeline image-edit→cutout→340 px→quant. 56 (recette v1.15.1). test_v1155 (48 contrôles) VERT / ROUGE sur v1.15.4 (R1-R3 : preuve de détection) ; RÉGRESSION 26 suites : 25 OK + test_v1132 T2.1 flaky préexistant documenté (isolé : TOUT OK) ; RECALAGES consignés (v1133 T2.1 bulles 24 + « size: 15.5 » pas « 15.5 » — le numéro de version polluait la sonde ; v1134 T3.1 parade 24, T2.3 volcan seuil 45 — échec préexistant v1.15.4 vérifié au stash : sauts 40,6 = grain terre volontaire ; v1135 T2.1-3 régime 24/26). Captures 24 (10 époques × 2D/3D + 2 nuits) 0 erreur JS ; contrôle vision : piste/murets/décors texturés partout (moyenâge σ murets 32-36, nuit néon σ 14-40) ; FPS 60 en 3D 1080p. EXES 1.15.5.0 : VERSIONINFO vérifiée DANS les binaires, 23 tuiles embarquées, Portable 173 015 273 o (a66cb8d0…aa11e) + Installateur 173 352 934 o (3101ac6d…2b6d). Instruction 1.txt archivée après livraison (règle permanente). Voir TACHES-v1.15.5.md.**

**Dernière mise à jour : 23/12/2026 (v1.15.4) — retour client : « en mode graphique photo animée, les textures réalistes n'ont pas encore été appliquées partout, et certaines textures ne correspondent pas à l'objet sur lequel elles sont appliquées. Vérifie et corrige tout ». AUDIT (code + contrôle vision des 10 époques + sonde des 21 tuiles) : (1) 6 TUILES FAIBLES remplacées par image-generation (dunes→grès strié, metal→acier brossé, or→métal poli, papyrus→papyrus ancien, os→os poreux, verre→dépoli) + tuile SOLEIL NOUVELLE (photosphère granuleuse) — toutes validées vision, raccord 0.00 ; (2) ~60 PEINTRES annotés (animaux→plume/cuir, statues/colonnes→pierre, amphores→terre cuite, barricade→bois, gâteau/licorne→cristal, voiture/abribus→métal+verre, disquette→plastique, 13 portraits DE FACE et 9 nocturnes compris) ; (3) ~140 ctx.fillStyle des COUCHES routés via EraArt.remplir (sols des 10 époques, palmiers, felouque, colisée, aqueduc REMPLI (traits nus avant), cactus far-west, crâne→os, era original) ; (4) SOLEIL texturé st 5 (comme la lune v1.15.3) + soleil rétro néon ; (5) RELEVAGE luma<96 porté dans EraArt.remplir (tours néon/cyberpunk) ; (6) CONTRASTE de matière dans Photos.texture (le grain survit à la posterisation) ; (7) ville : alternance brique/béton par immeuble. test_v1154 (34 contrôles) VERT ; captures 10 époques 0 erreur JS ; contrôle vision OUI sur 9/10 époques (era7 : grain mesuré σ 23-36 mais grille de fenêtres lue comme motif — grain présent au pixel). EXES 1.15.4.0 : Portable 173 065 198 o (156abfc1…cdc71) + Installateur 173 289 670 o (4271f713…21b8), 22 tuiles embarquées. Voir TACHES-v1.15.4.md.**

**Dernière mise à jour : 23/12/2026 (v1.15.3) — retour client : « Pour le style graphique "photo animée" j'aimerais que tu appliques des textures réalistes partout (comme sur les pyramides par exemple), mais en rapport avec l'élément sur lequel elles sont appliquées (par exemple une texture "buisson" sur les buissons plutôt que des briques, texture de lune sur la lune etc.) ». AVANT : UN SEUL tuile pierre.png servait à TOUT (buissons en gravier, lune en pierre meulière, tours en roche ; pyramides = aplats). APRÈS : (1) 21 tuiles de MATIÈRE dans assets/photos/tex/ (feuillage, herbe, bois, écorce, lune, métal, or, dunes, brique, béton, tissu, papyrus, neige, cristal, cactus, cuir, os, plastique, plume, terre, verre) — grises 512², multipliées par la teinte d'origine (mécanique pierre.png), tuilage parfait (fondu miroir, raccord 0.0), PHOTOS RÉELLES générées pour les matières organiques (le procédural restait en retrait au contrôle vision), procédural validé pour le reste. (2) PLOMBERIE : Photos.texture(teinte, matière) (cache matière×teinte, repli pierre) ; Photos.fill(ctx, fill, matière) ; curseur Art.matiere('x') pour les peintres (routé par ell/poly/star/rr → MAT.shape) ; EraArt.remplir(ctx, teinte, matière) pour les COUCHES pré-rendues (fillStyle directs). (3) 66 PEINTRES D'OBSTACLES annotés (catapulte→bois, momie→tissu, robots→métal, cactus→cactus, crâne→os, scarabée→or, chevalier→métal, mur→brique…) + COUCHES DES 10 ÉPOQUES (pyramides+dunes→sable photo isotrope — le procédural ondulé passait mal la posterisation ; volcans/colisée/aqueduc→pierre ; châteaux+usines→brique ; tours néon/ville/cyberpunk→béton ; mesas→grès ; cyprès/sapins/arbres→feuillage ; troncs→écorce ; château bonbon→cristal ; collines→herbe). (4) LUNE : en st 5 le disque reçoit la texture RÉGOLITHE (cratères concaves + mers) clippée au cercle + liseré de limb + dérive lente ; autres styles inchangés. (5) SOL PAR ÉPOQUE (Photos.sol + SOL_EPOQUES) : herbe (préhistoire/rome/moyenâge/ville/magique), dunes (égypte/farwest), béton (usines/néon/cyberpunk). (6) NUITS URBAINES : teintes < 96/255 relevées avant multiply sinon le grain disparaissait dans le noir. (7) HOOK : le testeur de Photos.init attend tex_bois puis déclenche construireCouches() (sinon les couches du boot restaient des aplats). test_v1153 (34 contrôles) : VERT v1.15.3, ROUGE v1.15.2 (30 échecs) ; preuves runtime : interception pipeline (momie→tissu, robot→métal, catapulte→bois, buisson→feuillage), lune σ 30.5, pyramides σ 56.8, sol par époque, 0 erreur JS ; balayage vision 10 époques 10/10 TEXTURÉ après correctifs. RÉGRESSION 25 SUITES (regression_v1153.sh). EXES v1.15.3 : VERSIONINFO 1.15.3.0, SHA-256 dans download/ + release. Voir TACHES-v1.15.3.md.**

**v1.15.3 (textures par matière) : 21 textures réalistes appliquées PAR ÉLÉMENT en photo animée — buissons→feuillage, lune→régolithe, pyramides→sable, châteaux/usines→brique, tours→béton, robots→métal, momies→tissu… + sol par époque + nuits urbaines lisibles. test_v1153 34 contrôles VERT/ROUGE(30). Voir TACHES-v1.15.3.md.**

**Dernière mise à jour : 23/12/2026 (v1.15.2) — retour client : « l'affiche de film — je veux qu'elle fasse office d'écran titre » + « j'aimerais que le mode graphique "photo animée" en jeu soit exactement de la même qualité que la cinématique de défaite de ce mode graphique, je ne comprends pas pourquoi il y a une différence (la cinématique est beaucoup plus belle) ». (1) ÉCRAN TITLE : rTitre (ui.js) affiche l'affiche (assets/photos/affiche.png) PLEIN CADRE en st 5 — zoom avant très lent ~75 s (1.18→1.00) + travelling sinusoïdal, logo remonté à H*0.13 et consigne ESPACE descendue à H*0.80 (composition corrigée après contrôle visuel : le logo recouvrait les lunettes de la vedette) ; les autres styles gardent le décor défilant + voile. Preuves R1/R2 : 30 blits d'affiche en titre st 5, 0 en st 0. (2) DIAGNOSTIC DE L'ÉCART DE QUALITÉ (la question du « pourquoi ») : la parade de défaite est peinte sur le calque NET (UI.rendu APRÈS postTraitement) quand le monde de jeu subissait la passe st 5 « digitisation » : posterisation 12 niveaux sur tampon /2,4 RÉ-ÉTALÉ (perte de netteté mesurée 3,2/255) + VIGNETTE 0,26 — trois dégradations absentes de la cinématique. Or les sprites photo sont déjà quantifiés À LA SOURCE (56 couleurs, grille 22) : la repasse n'ajoutait que de la perte. CORRECTIF : passe st 5 retirée ENTIÈREMENT + vignette retirée du calque — le jeu est peint net, EXACTEMENT comme la cinématique ; contrôle vision + pixel : grain ciel 0,74 vs 0,79, zéro banding, corrélation vignette ≈ 0 dans les deux rendus — « la cinématique n'est plus plus belle que le jeu » ; bénéfice FPS (52-54, la getImageData plein écran disparaît). test_v1152 (19 contrôles) : VERT v1.15.2, ROUGE v1.15.1 (11 échecs). RECALAGE des suites historiques v1150/v1133/v1134 (elles verrouillaient l'ancien pipeline st 5 : posterisation/vignette « conservées » — retirées à la demande du client, cf. head de test_v1150 pour la méthode du recalage v1.13.4 appliquée ici). RÉGRESSION 24 SUITES (regression_v1152.sh) : TOUT OK. EXES v1.15.2 : Portable 169 142 981 o (SHA-256 ed4d55dd…81cb) + Installateur 169 324 013 o (eda9d4db…0b35), VERSIONINFO 1.15.2.0 vérifié DANS les binaires, ui.js/main.js embarqués byte-à-byte, 0 clip TTS.**

**v1.15.2 (« l'affiche de film » suite) : l'affiche fait office d'ÉCRAN TITRE en photo animé (zoom de générique, vedette dégagée) ; fin de l'écart de qualité jeu/cinématique en st 5 (passe posterisation + vignette retirées — jeu peint net comme la parade). test_v1152 19 contrôles VERT/ROUGE(11) ; suites v1150/v1133/v1134 recalées ; régression 24 suites TOUT OK ; exes 1.15.2.0. Voir TACHES-v1.15.2.md.**

**Dernière mise à jour : 23/12/2026 (v1.15.1) — demande « compile les exe » + les TROIS instructions du fichier 1.txt (dossier « Instructions », archivé après exécution — règle permanente) TRAITÉES. (1) « en mode 3D, photo animé, certains dinosaures apparaissent de profil sur certaines trames au lieu de rester de dos » : diagnostic vision 3 passes sur les 18 frames dos — seules trex_d1 et anky_d1 (pose B de course) montraient museau/œil latéral, les d0/d2 tous conformes ; bug d'ASSETS, pas du moteur. RÉGÉNÉRÉES par image-edit depuis les d0 (prompt verrouillé vue arrière — CONSTAT au passage : le CLI z-ai image-edit envoie "image:" alors que l'API veut "images:[{url}]", passer par le SDK en .mjs, cf. scripts/image_edit_v1151.mjs générique), pipeline cutout→340 px→quantification 56 (fix_dos_v1151.mjs/_mk.py). Validation vision unanime DOS + couleurs cohérentes. (2) « grosse tete + chapeau : la taille du chapeau reste petite ; vérifie s'il y a d'autres incohérences du genre » : le melon était peint APRÈS le restore du scale 1,5 (art_core draw) — il passe DANS le bloc (×1,5 ×1,15). RECENSEMENT COMPLET (7 incohérences corrigées) : grosse tête absente en vue de dos (drawDos → bloc ajouté), codes déco ignorés par les marionnettes photo 2D/3D (pantin/pantinDos → lunettes+melon+grosse tête ajoutés), par le menu ADOPTE TON DINO, la parade de défaite et la carte de partage (options passées partout). PREUVES test_v1151 R2/R3 : aire melon draw 1343→3868 (×2,88 ≈ (1,5×1,15)²), drawDos 1261→3661, pantinDos melon 1382+lunettes 10776 px. (3) « changer l'icône et la page d'introduction, animation humoristique "affiche de film" style photo animé, dino de 3/4 face, chapeau, baissant ses lunettes de soleil en souriant, décors et personnages en attitude conflictuelle en arrière-plan » : AFFICHE générée 1344×768 (intro_affiche_v1151.mjs, 2 corrections image-edit : lunettes RÉELLEMENT baissées + zéro texte), pipeline digitisation (intro_mk_v1151.py, posterisation grille 22) → assets/photos/affiche.png 960×540 déclarée dans Photos.FICHIERS ; INTRO « affiche de film » en st 5 uniquement (zoom 1.14→1.0, bandes pellicule, Logo.texte par-dessus, cartouche tableau qui monte, fondu de sortie — les autres styles gardent l'intro classique, preuve R4 31 blits st5 / R4b 0 blit st0) ; ICÔNE refaite (icon.html : trex_f0 photo 3/4 face par-dessus l'affiche recadrée, MELON + 2 VERRES de lunettes baissées reliés par monture — repères œil/museau/crâne mesurés par sonde vision, cadrage vérifié in-canvas —, vignette, repli vectoriel ; Photos gagne PHOTOS_RACINE posé AVANT l'auto-init pour icon.html, aucun effet en jeu) → icon.png + icon.ico 16→256 px. Validations vision : affiche conforme 4/4, icône 4/4 (lunettes 2 verres confirmées en zoom). test_v1151 (28 contrôles) : VERT v1.15.1, ROUGE v1.15.0 (21 échecs). RÉGRESSION 23 SUITES (regression_v1151.sh : +v1151) : **TOUT OK** (y compris v1132 T2.1, vert ce passage). EXES v1.15.1 COMPILÉS (demande « compile les exe ») : environnement RECONSTRUIT (setup-env.sh : NSIS 3.13 + NW.js v0.122.0, nw.dll 333 043 200 o — RÈGLE v1.9) → compiler.sh → Portable 169 078 435 o (SHA-256 cb6fca8d…0520) + Installateur 169 290 014 o (5e329ee0…2ab69), VERSIONINFO 1.15.1.0 VÉRIFIÉ DANS LES BINAIRES (parse VS_VERSION_INFO avec padding NSIS), assets corrigés embarqués byte-à-byte (trex_d1, affiche, icône, ui.js), 0 clip TTS. Jetons PAT/OAuth re-vérifiés pendant la livraison.**

**v1.15.1 (« compile les exe » + instruction 1.txt) : frames de dos trex_d1/anky_d1 régénérées vue arrière ; melon suit la grosse tête + 7 incohérences codes déco corrigées (dos, photo 2D/3D, menu, parade, partage) ; AFFICHE DE FILM : affiche photo animé (dino 3/4 face melon-lunettes-baissées, casting hostile), intro-affiche animée en st 5, nouvelle icône png/ico. test_v1151 28 contrôles VERT/ROUGE(21) ; régression 23 suites TOUT OK ; exes 1.15.1.0 compilés+vérifiés. Voir TACHES-v1.15.1.md.**

**Dernière mise à jour : 23/12/2026 (v1.15.0) — RETOUR CLIENT POST-v1.14.0 traité, DEUX demandes : (1) « Concernant les voix, enlève les. Finalement c'est pas terrible. » → RETRAIT COMPLET du TTS v1.14.0 : module js/tts.js, manifeste + 453 clips OGG assets/tts/ (~5,8 Mo), atelier scripts/tts_generer.py, hooks des 4 canaux (étiquette 2D game.js, bandeau 3D mode3d.js, parade de défaite ui.js, cartouche du gardien boss.js avec retour aux répliques-chaînes), volume miroir audio.js, option OPTIONS → VOIX DICTÉES (RETOUR À 11 ENTRÉES, case 8 = PLEIN ÉCRAN), traductions i18n EN, défaut Save.opts.voix, script tags index.html, copie assets/tts de build/compiler.sh — TOUT est retiré ; les bulles ÉCRITES, la musique et les effets restent INTACTS. (2) « Pour le mode graphique "photo animé", il y a un calque sur l'image qui fait une sorte de quadrillage qui ternit l'image, calque absent de la cinématique d'échec. Je préfère l'image sans ce quadrillage. » → cause racine prouvée par sondes : la TRAME ORDONNÉE bayer 2×2 (damier d'offsets ±3/±9 sur TOUTE l'image) de la passe « digitisation » st 5 (main.js postTraitement) — le dernier artefact plaqué après le grain (v1.13.3) et les scanlines (v1.13.4) ; la cinématique d'échec est peinte sur le calque net, APRÈS le post-traitement (c'est ça, son « absence de quadrillage »). Correctif : la passe ne garde que la POSTERISATION 12 niveaux (identité « photo digitisée » conservée) + vignette d'objectif ; grain du st 3 conservé. PREUVES (sonde_damier_v115.py, sd locale p50 4×4 du ciel) : v1.14 AVEC trame 2,69-2,84 → v1.15 SANS 0,28-0,33 ; cinématique d'échec (référence nette) 0,68 — v1.15 s'aligne sur elle ; parade de défaite nette 0,60 ; grain st 3 intact (saut 13-14). RECALAGES CONSIGNÉS : test_v17 et test_v15 (OPTIONS 12 → 11), test_nav_difficulte (RETOUR 8 taps/focus 10), test_v111 (sonde _parades → chaînes directes), test_v1135 T1.6 (les « crème pur » du sursaut étaient un ARTEFACT DU DAMIER — le bayer poussait les pixels de la petite bulle lissée sur le palier crème ; sans trame la bulle TOUJOURS peinte en direct ne touche plus le palier exact : la sonde mesure désormais lumMax ≥ 200 en repli, mesuré 237, la pierre v1.13.4 resterait rouge). test_v1140 RETIRÉ du registre (fonctionnalité supprimée) → remplacé par test_v1150 (30 contrôles) : VERT v1.15.0, ROUGE v1.14.0 (21 échecs — preuve de détection). Régression : 22 suites via regression_v1150.sh — v1135 recalé vert (3 exécutions isolées + les deux passages) ; v1132 T2.1 = faux positif flaky PRÉEXISTANT sous charge (fenêtre tol_x=70 de la vedette capte parfois une étiquette de première rencontre à ~gy−190 ; isolé : 13/14 puis 8/8 OK, vedette ancrée correctement) — AUCUN ancrage v1.13.2 modifié par v1.15 ; 21/22 aux deux passages, tous les échecs restants = ce seul flaky. Version 1.15.0.0 (package.json, NSI, pied de menu). EXES NON RECOMPILÉS dans ce bac à sable (pas d'environnement NSIS/NW.js) — pipeline prêt : compiler.sh ne copie plus assets/tts (les exe v1.14.0 embarquaient 5,8 Mo de clips désormais inutiles) ; en attendant, jouer via game/index.html ou le zip source. La RÈGLE PERMANENTE reste en vigueur : consulter le dossier « Instructions » AVANT CHAQUE TÂCHE — ÉTAT au 23/12 : AUCUNE instruction en attente (seul le fichier permanent « Ne pas archiver ce fichier.txt » s'y trouve) ; archiver les instructions exécutées et anciennes versions à chaque livraison (fait : Livrables v1.14.0, TACHES-v1.14.0.md, zip v1.14.0 → ARCHIVE). Jeton relais OAuth Drive et PAT GitHub (dossier Tokens) vérifiés PENDANT la livraison. Racine du Drive : Livrables v1.15.0, Miroir Git, Tokens, Instructions, REPRISE.md, TACHES-v1.15.0.md.**

**v1.15.0 (retour client post-v1.14.0) : VOIX TTS RETIRÉES + FIN DU QUADRILLAGE PHOTO ANIMÉ — (1) retrait complet de la dictée v1.14.0 (module, 453 clips, atelier, 4 hooks, option, i18n, pipeline exe ; OPTIONS retour à 11 entrées ; bulles écrites/musique/effets intacts) ; (2) la trame ordonnée bayer 2×2 (le « quadrillage ») est retirée de la passe digitisation st 5 — reste la posterisation 12 niveaux + vignette ; preuves par texture locale du ciel (sd p50 : 2,69 → 0,28 ; cinématique d'échec 0,68 = référence du client). test_v1150 (30 contrôles) VERT v1.15.0 / ROUGE v1.14.0 (21 échecs) ; recalages consignés (v17, v15, nav_difficulte, v111, v1135-T1.6) ; régression 22 suites TOUT OK au passage final. NSI/package 1.15.0.0 (exes à recompiler hors bac à sable). Voir « v1.15.0 » dans TACHES-v1.15.0.md.**

**Dernière mise à jour : 23/12/2026 (v1.14.0 — GitHub resynchronisé) — RETOUR CLIENT POST-v1.13.5 traité : « J'aimerais que toutes les bulles de dialogue qui apparaissent soient dictées en TTS, avec un modèle performant (Piper Siwis et Piper Tom et des réglages différents pour chaque personnage) ». Architecture PRÉ-FABRICATION : les voix sont cuites par scripts/tts_generer.py (Piper fr_FR-siwis-medium + fr_FR-tom-medium → 453 clips OGG Vorbis q2 ~6 Ko/s, 14,2 min de voix, 5,8 Mo dans game/assets/tts/ + manifeste tts_manifest.js) et lues par js/tts.js via éléments <audio> mis en cache et enchaînés (transport choisi pour marcher PARTOUT : file:// ouvert directement depuis le zip bloque fetch ET XHR — CORS origin null, constat antiplantage v1.14 — alors que l'élément <audio> charge une sous-ressource locale partout, sans erreur console ; volume miroir du curseur via Au.setVolume → TTS.regleVolume) : rendu déterministe navigateur/exe, zéro dépendance runtime, file FIFO, TTS.stop() au skip/reset/frontière/nouvelle course, tout appel gardé try/catch (jamais casser la boucle). LES 4 CANAUX DICTÉS : étiquette de première rencontre 2D (nom puis blague, ou « Ne saute pas : passe dessous ! »), bandeau 3D (variante « Arrive de face : passe dessous ! » collant au mot au texte peint), parade de défaite (tueur « Hé oui, c'est moi. » + moqueurs ; template mémorisé moqIdx : la voix dite est TOUJOURS celle du texte peint), cartouche du gardien (citations/compteur/drapeau, chaque réplique UNE FOIS en entier, jamais coupée par la rotation 2,4 s). RÉGLAGES PAR PERSONNAGE : famille déterministe Siwis/Tom (hachage stable époque__k__nom — le personnage garde SA voix partout), micro-débit propre ±7 % (15 débits distincts), profils siwis/tom/gardien (Tom ls 1,14 posé-lent-autoritaire ; noms cités au registre gardien via clips _nomg). INTERRUPTEURS : OPTIONS → VOIX DICTÉES (options à 12 entrées, défaut Dictées, Save.data.opts.voix), VOLUME 0 coupe, ANGLAIS = dictée coupée d'office (voix françaises lisant l'anglais = affreux ; bulles écrites restent bilingues — choix documenté). Non dictés (documenté) : sursaut « ! »/« ? » (réaction, pas parole), onomatopées peintes « PLOP ! »/« HA HA », textes flottants. Preuves test_v1140 (64 contrôles) : VERT sur v1.14.0, ROUGE sur v1.13.5 (21 échecs — preuve de détection) ; FABRIQUE : extraction INDÉPENDANTE (node) des 107 définitions + 10 drapeaux TOUS couverts, 453 OGG présents/non vides/en-tête OggS, nombres 2..99, queues ×2 familles, 13 miroirs texte dicté = texte peint (dont « réessaye », orthographe exacte du jeu) ; RUNTIME : journal de dictée, éléments <audio> réellement chargés (prêts, >0,3 s), gardien 3 répliques en ordre (f_causee/nomg×2/f_raconte → num_N/f_croises → boss_prehistoire), parade tueur puis moqueurs DANS LEUR famille (cohérence vérifiée), skip = silence immédiat, VOLUME 0/option/ANGLAIS = zéro dictée, clip inconnu ignoré, aucune erreur JS. Recalages CONSIGNÉS : test_v17 (OPTIONS 11 → 12), test_nav_difficulte (8 → 9 taps, RETOUR focus 10 → 11). Régression : 21 suites historiques TOUT OK. EXES v1.14.0 COMPILÉS le 23/12/2026 (demande « compile les exe ») : environnement RECONSTRUIT dans le bac à sable recyclé (NSIS 3.13 des paquets Debian + NW.js v0.122.0 win-x64, nw.dll 333 043 200 o — RÈGLE v1.9) via setup-env.sh puis scripts/recompiler_exes_v1140.sh (modèle v1134) → compiler.sh ; CORRECTIF CRITIQUE pipeline : compiler.sh ne copiait PAS assets/tts — les exe seraient sortis MUETS ; corrigé, 453 clips + manifeste vérifiés DANS le runtime assemblé ; NSI → 1.14.0.0, pied de menu v1.11.0 → v1.14.0 (oublié 3 versions), LISEZMOI racine restauré du Drive (35 469 o). Portable 172 738 562 o (SHA-256 5d11891a…a438), installateur 172 791 384 o (SHA-256 1c688343…2df8), > 140 Mo chacun, VERSIONINFO 1.14.0.0 ; régression re-passée après compilation : 22 suites TOUT OK. Livrés : Drive « Livrables v1.14.0 » (installateur + portable + LISEZMOI remplacés aux côtés du zip source) + release GitHub v1.14.0 (assets exe + LISEZMOI, empreintes SHA-256 dans le corps). La RÈGLE PERMANENTE reste en vigueur : consulter le dossier « Instructions » AVANT CHAQUE TÂCHE — archiver les instructions exécutées et anciennes versions à chaque livraison (fait : Livrables v1.13.5, TACHES-v1.13.5.md, zip v1.13.5 → ARCHIVE). Jeton relais OAuth Drive vérifié VALIDE pendant la livraison. GitHub RESYNCHRONISÉ le 23/12/2026 : le client a déposé un PAT à jour dans le dossier « Tokens » du Drive (token_git.txt 00:04 UTC — testé VALIDE sur l'API ET git ; l'ancien upload/token_git.txt du bac à sable restait périmé, c'est le fichier DU DRIVE qui fait référence) ; main poussé 686c38a → 907e434 + la présente consigne, étiquettes v1.13.5 et v1.14.0 poussées (453 clips OGG + manifeste vérifiés sur le dépôt distant) ; le MIROIR GIT DRIVE reste la sauvegarde (bundle régénéré à la présente consigne). Racine du Drive : Livrables v1.14.0, Miroir Git, Tokens, Instructions, REPRISE.md, TACHES-v1.14.0.md.**

**v1.14.0 (retour client post-v1.13.5) : TOUTES LES BULLES DE DIALOGUE DICTÉES EN TTS (Piper Siwis + Piper Tom, réglages par personnage) — les 4 canaux (étiquette 2D, bandeau 3D, parade de défaite tueur+moqueurs, cartouche du gardien citations/compteur/drapeau) parlent ; voix pré-fabriquées (453 clips OGG, atelier scripts/tts_generer.py, jamais de synthèse en jeu), lues par js/tts.js via éléments <audio> enchaînés (file FIFO, volume miroir du curseur, stop au skip/reset/frontière/nouvelle course, try/catch partout). Réglages cuits par personnage : famille déterministe siwis/tom (hachage époque__k__nom), jitter de débit ±7 % (15 débits), profils siwis/tom/gardien (Tom posé ls 1,14 ; citations au registre gardien). Interrupteurs : OPTIONS → VOIX DICTÉES (12 entrées, défaut dictées), VOLUME 0, ANGLAIS coupé d'office (voix françaises — documenté). Non dictés : « ! »/« ? », onomatopées, textes flottants (documenté). test_v1140 : 64 contrôles VERT v1.14.0 / ROUGE v1.13.5 (21 échecs) ; régression 21 suites TOUT OK (recalages consignés test_v17 : options 12 ; test_nav_difficulte : RETOUR à 9 taps/focus 11). NSI 1.14.0 (exes à recompiler hors bac à sable). Voir « v1.14.0 » ci-dessous.**

**Dernière mise à jour : 23/12/2026 (v1.13.5) — RETOUR CLIENT POST-v1.13.4 traité, cause racine prouvée par sondes pixel : « Pour le mode graphique "photo animé", je veux que l'image soit aussi propre en jeu que celle de la cinématique de défaite, avec les bulles blanches sans fond "mur de pierre", et une police de caractère plus lisible dans les bulles ». La parade de défaite (v1.13.4) peignait ses bulles EN DIRECT ; les bulles EN JEU passaient toujours par Art.rr/Art.poly → MAT.shape → Photos.fill : en st 5 le crème devenait TEXTURE DE PIERRE teintée + modelé (sondes v1.13.4 : étiquette 1ʳᵉ rencontre 0 px crème pur / 953 px pierre ; sursaut « ! » 0/6 930 ; cartouche du gardien 87 px bleu nuit uni / 4 061 px pierre — contre 41 206 px crème pur sur la parade). CORRECTIF v1.13.5 : les TROIS familles de bulles de jeu (étiquette entities.js, sursaut gags.js _sursaut, cartouche boss.js _bubbles) deviennent des INTERFACES peintes EN DIRECT SANS matériau — recette parade factorisée dans Art.bulleDirecte (art_core.js : crème 0,97 + liseré #241D33 + ombre portée + queue à couture invisible ; gardien : bleu nuit uni 0,92 + liseré rose) ; POLICES AU RÉGIME LISIBLE de la parade (sursaut 15 → 21 px, gardien 17 → 21 px + boîte 96 → 108·s, étiquette 22/17 → 24/21 px + boîte 260/62 → 340/86·s). Preuves test_v1135 (19 contrôles) : VERT sur v1.13.5, ROUGE sur v1.13.4 (13 échecs — preuve de détection) ; runtime st 5 : crème pur étiquette 0 → 4 382 px, sursaut 0 → 29-35 px, gardien bleu nuit 87 → 13 653-17 371 px, parade INTACTE 41 279-43 336 px (garde-fous verts des DEUX côtés, non-régression prouvée). Recalage d'environnement CONSIGNÉ : bac à sable recyclé — dépôt restauré depuis le bundle miroir Drive (identique au zip v1.13.4 publié, git status propre sur tag v1.13.4) ; les 41 suites historiques pointent vers l'ancienne racine /home/z/my-project/game/ → lien de compatibilité /home/z/my-project/game → work/dinochrono/game (aucune source de test modifiée). Exes NON recompilés dans ce bac à sable (environnement NSIS absent) — recompiler via scripts/recompiler_exes_v1135.sh (adapter VERSION du sync ; règle nw.dll 333 043 200 o) ; en attendant, jouer via game/index.html. La RÈGLE PERMANENTE reste en vigueur : consulter le dossier « Instructions » AVANT CHAQUE TÂCHE (https://drive.google.com/drive/folders/1awd0zXpm3w12vtjtZ2xRVl21nt7WJdg0) — ÉTAT : AUCUNE instruction en attente (seul le fichier permanent « Ne pas archiver ce fichier.txt » s'y trouve) ; archiver les fichiers d'instruction exécutés (SAUF ce fichier) et les anciennes versions à chaque livraison (fait : Livrables v1.13.4, TACHES-v1.13.4.md, zip v1.13.4 → ARCHIVE). Jeton relais OAuth Drive vérifié VALIDE pendant la livraison. ATTENTION : le PAT GitHub (upload/token_git.txt, ghp_… 40 car.) est EXPIRÉ/RÉVOQUÉ (401 Bad credentials sur l'API ET sur git push, testé 22/12/2026 21:30 UTC) — push GitHub IMPOSSIBLE depuis ce bac à sable ; le MIROIR GIT DRIVE fait foi (bundle dinochrono-miroir.git régénéré v1.13.5 : main + tag v1.13.5, restauration prouvée par git clone). Le client devra régénérer un PAT pour resynchroniser GitHub. Racine du Drive : Livrables v1.13.5, Miroir Git, Tokens, Instructions, REPRISE.md, TACHES-v1.13.5.md.**

**v1.13.5 (retour client post-v1.13.4) : BULLES EN JEU À FOND PLAT HAUT CONTRASTE + POLICE LISIBLE (photo animé) — cause racine : Art.rr/Art.poly routent le crème par MAT.shape → Photos.fill (texture pierre teintée + modelé clair/sombre en st 5, modelé clippé en réalisme/photo, hachures en feutre) ; les bulles de jeu restées à ce régime (0 px crème pur en sonde) tranchaient avec la parade v1.13.4 (41 206 px crème pur, peinte en direct). Correctif : recette parade factorisée dans Art.bulleDirecte (art_core.js) appliquée aux TROIS familles — étiquette de première rencontre (entities.js : boîte 340/86·s + queue, ombre portée), sursaut « ! »/« ? » du gag (gags.js _sursaut : 26·s + queue), cartouche du gardien (boss.js _bubbles : bleu nuit uni 0,92 + liseré rose #FF9BB0, queue à couture invisible — le personnage garde sa palette sombre, la boîte n'est plus un rocher) ; polices portées au régime lisible de la parade : sursaut 15 → 21 px, gardien 17 → 21 px (boîte 96 → 108·s, interlignes 48/70 → 56/82·s), étiquette 22/17 → 24/21 px (boîte 260/62 → 340/86·s, clamp 140 → 170·s). Garde-fous : recette parade v1.13.4 INTACTE (ui.js inchangé), MAT.shape garde Photos.fill pour le MONDE (obstacles/décors/dino). Tests scripts/test_v1135.py (19 contrôles) VERTS sur v1.13.5, ROUGES sur v1.13.4 (13 échecs — preuve de détection) + régressions TOUT OK (20 suites via lien de compatibilité /home/z/my-project/game → work/dinochrono/game, recalage consigné). NSI/package 1.13.5.0, zip source v1.13.5, release GitHub v1.13.5, Drive « Livrables v1.13.5 » + miroir bundle/zip + archives des anciennes versions. Voir « v1.13.5 » ci-dessous.**

**Dernière mise à jour : 23/12/2026 (v1.13.4) — TROIS RETOURS CLIENT POST-v1.13.3 traités, causes racines prouvées par sondes pixel + revue VLM : (1) SCANLINES CRT RETIRÉES du mode PHOTO ANIMÉ (obtenirOverlay(5) posait 1 ligne sombre sur 3 — amplitude de modulation 15,6 mesurée dans le ciel ; retirées, VIGNETTE .26 conservée, grain du st 3 conservé ; amplitude 15,6 → 0,2, VLM avant/après 4/10 → 8/10 « scanlines gone ») ; (2) « LIGNE D'HORIZON » PAR-DESSUS LES VOLCANS — le vrai coupable était le BORD RECTILIGNE de la BANDE DE BRUME (150·s, alpha plat .25, tracée APRÈS la couche « loin » : saut de luminance 22-29 sur les cônes, les 6 styles) : la brume est peinte DÉSORMAIS AVANT defile('loin'), en FONDU VERTICAL 0 → .25 — volcan cartoon saut 25,7 → 0 (uniforme parfait), VLM « the purple hills ridge correctly passes BEHIND both volcano cones » ; (3) LISIBILITÉ PARADE DE DÉFAITE — les bulles passaient par MAT.shape (texture PIERRE en photo animé, modelé en réalisme/photo, hachures en feutre : VLM 3/10) : peintes EN DIRECT crème uni 0,97 + liseré #241D33 + ombre portée dans les 6 styles (crème pur 25 → 40 092 px ; VLM 8-9/10) + ÉTAGEMENT ±30·s → ±90·s (les boîtes agrandies v1.13.3 se recouvraient et TRONQUAIENT le texte voisin — VLM : « text is cut off » ; plus aucun recouvrement, 9/10). Sondes recalées documentées : v1133 T1.1 (retrait propre), v1132 T1.5 (nouvelle sonde LIGNE_VS_DECORS déterministe : 0-2 tolérés contre 1 695 sur v1.13.1, preuve isolée du trait ≥ 2 000 px, cycle=1 + style=0 forcés) et T2.1/T2.2 (attente bornée de la vedette). test_v1134 (19 contrôles) VERT sur v1.13.4 / ROUGE sur v1.13.3 + régressions complètes TOUT OK (20 suites). La RÈGLE PERMANENTE reste en vigueur : consulter le dossier « Instructions » AVANT CHAQUE TÂCHE (https://drive.google.com/drive/folders/1awd0zXpm3w12vtjtZ2xRVl21nt7WJdg0) — ÉTAT : AUCUNE instruction en attente (seul le fichier permanent « Ne pas archiver ce fichier.txt » s'y trouve) ; archiver les fichiers d'instruction exécutés (SAUF ce fichier) et les anciennes versions à chaque livraison (fait : Livrables v1.13.3, TACHES-v1.13.3.md, zip v1.13.3 → ARCHIVE). Jeton relais OAuth vérifié VALIDE pendant la livraison. Racine du Drive : Livrables v1.13.4, Miroir Git, Tokens, Instructions, REPRISE.md, TACHES-v1.13.4.md.**

**v1.13.4 (retours client post-v1.13.3) : SCANLINES SUPPRIMÉES du PHOTO ANIMÉ (calque obtenirOverlay(5) : plus de lignes sombres 1 px sur 3 — le vignettage d'objectif .26 reste, le grain du photo-réalisme st 3 reste ; preuves : amplitude mod 3 du ciel 15,6 → 0,2, revue VLM avant/après 4/10 → 8/10 « much cleaner, nothing reads as an artifact » — la trame ordonnée 2×2 fait partie du style, distincte des scanlines) + BRUME EN ARRIÈRE-PLAN DE TOUS LES DÉCORS (2D) — cause racine du « calque ligne d'horizon par-dessus les volcans » : le bord supérieur RECTILIGNE de la bande de brume (fillRect 150·s, alpha plat .25, APRÈS la couche « loin ») tranchait les silhouettes à gy−150·s (saut 22-29 mesuré sur les cônes, les 6 styles) ; la brume passe AVANT defile('loin') en FONDU VERTICAL (gradient 0 → .25) : plus AUCUN bord franc — et gags/panneaux/boss ne sont plus voilés ; preuves : volcan cartoon saut 25,7 → 0 / écart total 0, photo animé 29,2 → 6,8 (trame bayer), VLM « ridge correctly passes BEHIND both volcano cones » + BULLES DE PARADE À FOND PLAT HAUT CONTRASTE (Art.rr → MAT.shape remplissait les bulles avec la matière du style : texture pierre + modelé en photo animé — VLM 3/10, texte noyé ; boîte et queue peintes EN DIRECT : crème uni 0,97, liseré #241D33 3·s, ombre portée douce, identiques dans les 6 styles ; polices 21 px et repli 2 lignes v1.13.3 inchangés ; crème pur 25 → 40 092 px, VLM 8-9/10) et ÉTAGEMENT ±90·s (les boîtes v1.13.3, 313·s de large contre ~211·s d'espacement, se recouvraient et tronquaient le texte voisin — VLM « text is cut off » ; pire cas garanti séparé : 38+90 = 128·s > 108·s ; VLM final 9/10 « stagger works, comic-style »). Tests scripts/test_v1134.py (19 contrôles) VERTS sur v1.13.4, ROUGES sur v1.13.3 (12 échecs — preuve de détection) + régressions TOUT OK (20 suites, aucune erreur JS ; v1132 vérifié 3 exécutions consécutives). Recalages documentés : test_v1133 T1.1 (scanlines : retrait propre au lieu de conservation), test_v1132 T1.5 (sonde LIGNE_VS_DECORS déterministe par alpha des tuiles loin+mi + exclusions avant-plan + 8 offsets/période : violations 0-2 tolérés contre 1 695 sur v1.13.1 par worktree git ; preuve isolée du trait ≥ 2 000 px dynamique vs pal.contour ; cycle=1 jour fixe + style=0 forcés — la trame damier du style pixel recouvre le trait mesuré sinon) et T2.1/T2.2 vedette (attente bornée, réarmement de l'œuf). NSI/package 1.13.4.0, exes recompilés, release GitHub v1.13.4, Drive « Livrables v1.13.4 » + archives des anciennes versions. Voir « v1.13.4 » ci-dessous.**

**v1.13.3 (instruction 2.txt du dossier « Instructions » du Drive) : GRAIN ARGENTIQUE SUPPRIMÉ DU MODE PHOTO ANIMÉ — le « calque premier plan » dont se plaignait le client vivait dans obtenirOverlay(5) (main.js : scanlines + grain 0,09 + vignette, blitté sur toute l'image après la digitisation) et le grain cuit dans les tuiles de décor (TraitementTuiles st 5, alpha 0,13) ; les DEUX sont retirés, les scanlines CRT et le vignettage RESTENT (identité borne d'arcade), le style PHOTO-RÉALISME (st 3) garde son grain (le retour ne visait que le photo animé) ; preuve déterministe : re-postériser les tuiles st 5 est un NO-OP (0 écart sur loin/mi/sol contre 7 796 cumulés sur v1.13.2) + revue VLM « clean image, no film-grain speckle » + POLICES DES BULLES DE LA PARADE DE DÉFAITE AGRANDIES (ui.js rParadeDefaite : 15,5 → 21 px, boîtes 58/80 → 78/108 px, queue/interlignes/marge de repli 36→44 à l'échelle ; repli 2 lignes vérifié FR+EN avec le plus long nom d'obstacle : 423/424 px ≤ 426 ; sonde écran consciente de Jeu.s=2/3 à 720p : course crème 78×s contre 58×s avant). Tests scripts/test_v1133.py (17 contrôles) VERTS sur v1.13.3, ROUGES sur v1.13.2 (9 échecs — preuve de détection) + régressions complètes TOUT OK (18 suites). NSI/package 1.13.3.0, exes recompilés, release GitHub v1.13.3, Drive « Livrables v1.13.3 » + archives des anciennes versions. Voir « v1.13.3 » ci-dessous.**

**v1.13.2 (instruction 1.txt du dossier « Instructions » du Drive, fichier 1.txt) : LIGNE D'HORIZON EN ARRIÈRE-PLAN DE TOUS LES DÉCORS (2D) — nouvelle passe `Jeu.ligneHorizon(ctx)` appelée AVANT `defile('loin')` : le trait net + la bosselée du JEU ORIGINAL ont déménagé de la tuile « sol » (qui ne garde que les cailloux), et les traits par style (trame pixel st1, arête réaliste st2/3, trait crayon st4) vivent dans `StylesArt.ligneHorizon` ; la moitié basse des traits est recouverte par le remplissage du sol, chaque trait reste lisible juste au-dessus du bord sans jamais trancher une silhouette — preuves : ordre de rendu sondé `ligne → style-ligne → defile:loin → defile:mi → defile:sol`, tuile sol ORIGINAL 506 px sombres → 0, ligne rendue 1 276-1 280 px CONTINUS sur v1.13.1 → 52-84 px INTERROMPUS sur v1.13.2) + ANIMATIONS NON VOLANTES ANCRÉES AU SOL (2D) — vedettes gags gy−190→gy, tapis nocturne gy−236→gy, panneaux de mots cachés gy−236→gy, boss de fin d'époque gy−140→gy, mât du fanion « GAG ! » suspendu → planté au sol de la scène ; la bande de sol repeinte après eux masque leurs talons : plus rien ne flotte (la 3D ancre déjà tout via m3d.proj y=0) ; les éléments volants par nature (OVNI, chauves-souris, météorite, T-Rex abduit par rayon tracteur, pigeon, aigle) restent en l'air. Sondes par interception de ctx.translate : vedette 13 frames à (egg.x, gy) / 0 à gy−190, projecteur doré 39 px dans [gy−25, gy−5] contre 0 avant, tapis 26/0, panneau 14/0, boss 10/0. Tests `scripts/test_v1132.py` (16 contrôles) VERTS sur v1.13.2, ROUGES sur v1.13.1 (10 échecs — preuve de détection) + régressions complètes TOUT OK (17 suites : v1131, v113, v112, v111, v110, v19, v17, v15, styles_v14, styles_v16, dinos, nav, antiplantage, saut, i18n, rejouer_3d, difficulte). Revue VLM sur captures : ligne interrompue par mesas/cactus, raptors du feu, pyramide assistée, panneau et gardien « planted at the horizon ». NSI/package 1.13.2.0, exes recompilés, release GitHub v1.13.2, Drive « Livrables v1.13.2 » + archives des anciennes versions. Voir « v1.13.2 » ci-dessous.**

**v1.13.1 (correctifs retours client) : CORRECTIF COULEURS APRÈS DÉFAITE (la parade des vainqueurs + la cinématique de fin + la carte de partage appelaient `Jeu.ajusterStyle(era.pal, st)` qui MUTAIT la palette CONSTANTE de l'époque en place, à CHAQUE image — la teinte du style se cumulait : assombrissement/dérive des couleurs, et la course suivante démarrait altérée ; `ajusterStyle` est désormais PURE : copie profonde d'abord, aucun appelant ne peut plus corrompre `era.pal` ; sonde : ciel 189→6 sur v1.13.0 contre 189→189 sur v1.13.1) + GAGS INTERACTIFS ORIENTÉS DANS LE SENS DU DÉPLACEMENT (aigle romain MIROIR bec en avant, vache catapultée MIROIR, pigeon paparazzi FACE GAUCHE à l'arrivée / RETOURNÉ face droite au départ à p=0,6 + photo du dino retournée face à la course, scarabée ROTÉ d'un quart de tour tête en avant ; ptérodactyle déjà conforme, vérifié). Tests `scripts/test_v1131.py` (25 contrôles) verts sur v1.13.1, ROUGES sur v1.13.0 (preuve de détection : palette mutée, ciel 189→6, orientations à contresens) + régressions complètes TOUT OK (v113, v112, v111, v110, v19, v17, v15, dinos, nav, antiplantage, saut, i18n, styles_v16, rejouer_3d, verif_cycle_court, difficulte, sonde_redemarrage_sombre : ciel parade 215 = ciel rejoué 215 dans les 3 modes ; smoke_v113 : 1 contrôle PHOTO_PIECES flaky identique sur v1.13.0, sonde_cycle témoin KO préexistant — fenêtre 39 s < cycle 96 s des tableaux). Revue VLM sur captures zoomées (captures_v1131) : vache gauche, ptéro droite, aigle gauche, pigeon arrivée gauche / départ droite — conforme. Exes v1.13.1 recompilés (installateur + portable > 140 Mo, nw.dll 333 043 200 o), release GitHub v1.13.1 + dossier Drive « Livrables v1.13.1 » via sync_remotes.sh. Voir « v1.13.1 » ci-dessous. v1.13.0 (nouveaux retours client) : 6 ESPÈCES DE DINO (au-delà des couleurs : T-Rex, ptérodactyle, vélociraptor, tricératops, stégosaure, ankylosaure — silhouettes cartoon dédiées `EspeceArt` + POSES PHOTO par espèce générées par image-to-image depuis une base unique, dont la PAIRE bouche fermée/ouverte `f0/f1` qui fait claquer la mâchoire, l'envol HORIZONTAL `f4` et l'épuisé `f5`) + PHOTO ANIMÉ RÉPARÉE (le teintage multiply+screen lavait TOUTE la plage de luminance — passage en overlay, normalisation des assets au régime des frames historiques, posterisation 12 niveaux, découpe tolérance 130 contre les halos ; plus AUCUNE rotation au saut/vol ; cinématiques = MÊME acteur photo partout ; ailes Pégasaure/ptérodactyle visibles aussi en 3D) + BRUITAGE (pas alternés, grognements rares, RUGISSEMENTS aux grands moments — départ, époque nouvelle, gardien —, battements d'ailes doux, AMBIANCES par époque très discrètes via un lit dédié, foule des parades ; JEU ORIGINAL toujours épuré). Token relais OAuth Drive remplacé (expiration 7 jours du mode testing Google). EXE : PAS recompilés dans ce bac à sable — recompiler via scripts/recompiler_exes_v111.sh adapté (NSI 1.13.0.0 en place) ; en attendant, jouer via game/index.html. Voir « v1.13.0 » ci-dessous. v1.12.0 : tableau lumineux après échec + parade à vitesse de lecture + 3 gags par tableau (1 interactif garanti).


## ✅ v1.13.5 livrée (23/12/2026)
**Retour client post-v1.13.4, cause racine prouvée (sondes pixel sur les
trois familles de bulles de jeu, comparaison directe avec la parade).**

**T1 — BULLES EN JEU À FOND PLAT HAUT CONTRASTE (photo animé).** Le
client : « je veux que l'image soit aussi propre en jeu que celle de la
cinématique de défaite, avec les bulles blanches sans fond "mur de
pierre" ». La parade v1.13.4 peint ses bulles EN DIRECT ; les bulles EN
JEU passaient toujours par `Art.rr`/`Art.poly` → `MAT.shape` →
`Photos.fill` : en st 5, le crème devenait TEXTURE DE PIERRE teintée +
modelé clair/sombre. Sondes v1.13.4 (st 5) : étiquette 1ʳᵉ rencontre
**0 px crème pur / 953 px pierre** ; sursaut « ! » **0/6 930** ;
cartouche du gardien **87 px bleu nuit / 4 061 px pierre** — contre
**41 206 px crème pur** sur la parade. Correctif : recette parade
v1.13.4 factorisée dans `Art.bulleDirecte` (art_core.js) et appliquée
aux TROIS familles (étiquette entities.js, sursaut gags.js, cartouche
boss.js — bleu nuit uni 0,92 + liseré rose pour le gardien) ; garde-fou
`MAT.shape`/`Photos.fill` CONSERVÉS pour le monde (obstacles, décors,
dino). Preuves (test_v1135) : runtime st 5 — crème pur étiquette
**0 → 4 382 px**, sursaut **0 → 29-35 px**, gardien bleu nuit uni
**87 → 13 653-17 371 px**, parade INTACTE (41 279-43 336 px, st 5 et
st 0) ; aucune erreur JS.

**T2 — POLICE PLUS LISIBLE DANS LES BULLES.** Le client : « une police
de caractère plus lisible dans les bulles ». Les bulles de jeu étaient
restées au régime d'avant-v1.13.3 (15-17 px) quand la parade lit à
21 px. Correctif : régime parade appliqué au jeu — sursaut **15 → 21 px**,
gardien **17 → 21 px** (boîte 96 → 108·s, interlignes 48/70 → 56/82·s),
étiquette **22/17 → 24/21 px** (boîte 260/62·s → 340/86·s, clamp
140 → 170·s) ; police inchangée (Baloo 2 gras, F_UI). Preuve : course
verticale du texte bleu nuit de l'étiquette **49 px @s=0,667** contre
~36 px à l'ancien régime (mesure capitales).

**Recalage d'environnement (consigné)** : bac à sable recyclé — dépôt
restauré depuis le bundle miroir Drive (identique au zip v1.13.4
publié, `git status` propre sur tag v1.13.4) ; les 41 suites de test
historiques pointent vers l'ancienne racine `/home/z/my-project/game/`
→ **lien de compatibilité** `/home/z/my-project/game →
work/dinochrono/game` (aucune source de test modifiée ; v1134 rediffusée
TOUT OK après le lien).

**Tests** : `scripts/test_v1135.py` (19 contrôles) VERT sur v1.13.5,
ROUGE sur v1.13.4 (13 échecs — preuve de détection ; garde-fous parade
verts des deux côtés). Régressions complètes : 20 suites TOUT OK
(v1134, v1133, v1132, v1131, v113, v112, v111, v110, v19, v17, v15,
styles_v14, styles_v16, dinos, nav_difficulte, antiplantage, saut,
i18n, rejouer_3d, difficulte), aucune erreur JS.

**Livraison** : NSI/package 1.13.5.0 ; zip source v1.13.5 ; release
GitHub v1.13.5 (commit + tag + miroir bundle/zip Drive) ; Drive
« Dinochrono - Livrables v1.13.5 » + REPRISE (v1.13.5) +
TACHES-v1.13.5 ; ANCIENNES VERSIONS ARCHIVÉES (Livrables v1.13.4 →
ARCHIVE/Livrables, TACHES-v1.13.4.md → ARCHIVE/TACHES, zip source
v1.13.4 → ARCHIVE/Sources). EXES NON RECOMPILÉS dans ce bac à sable
(environnement NSIS/NW.js absent) — les exes v1.13.4 restent livrés
avec le code jouable via game/index.html ; recompiler via un bac à
sable outillé (règle nw.dll 333 043 200 o).


**Trois retours client post-v1.13.3, causes racines prouvées (sondes pixel
+ revue VLM sur captures avant/après).**

**T1 — SCANLINES CRT RETIRÉES DU MODE PHOTO ANIMÉ.** Le client : « ce
n'est toujours pas assez net… je veux retirer les scanlines ». Le calque
premier plan `obtenirOverlay(5)` (main.js) posait 1 ligne sombre sur 3
(`rgba(6,8,20,.16)`) sur TOUTE l'image — amplitude de modulation 15,6
mesurée dans le ciel (0,2 en cartoon). La boucle est SUPPRIMÉE ; il ne
reste du calque que le VIGNETTAGE d'objectif (.26) ; la digitisation
(posterisation 12 + trame ordonnée /2,4) vit dans postTraitement — le
style reste « photo digitisée » sans plus rien devant l'image. Garde-fou :
le grain du PHOTO-RÉALISME (st 3) est conservé. Preuves : amplitude
15,6 → 0,2 ; VLM avant/après à l'échelle de jeu : « scanlines gone…
much cleaner » 4/10 → 8/10 (« the intentional dither remains but nothing
reads as an artifact »).

**T2 — LE « CALQUE LIGNE D'HORIZON » DEVANT LES VOLCANS : C'ÉTAIT LA
BRUME.** v1.13.2 avait déplacé les TRAITS avant la couche « loin », mais
le client voyait TOUJOURS une coupe franche sur les cônes. Sonde pixel
sur colonne de volcan (Préhistoire) : le bord supérieur RECTILIGNE de la
BANDE DE BRUME — fillRect de 150·s à alpha plat .25, tracé APRÈS la
couche « loin » — tranchait les silhouettes à gy−150·s (saut 22-29,
(138,90,122) → (167,117,132), les 6 styles). Correctif : la brume est
peinte AVANT `defile('loin')` — DERRIÈRE toutes les silhouettes, comme la
ligne — en FONDU VERTICAL (gradient 0 → .25 vers le sol) : plus aucun
bord franc, ni sur les volcans ni dans le ciel ; gags, panneaux de mots
cachés et boss ne sont plus voilés. Preuves : volcan cartoon saut
25,7 → 0 (écart total 0 — uniforme parfait), photo animé 29,2 → 6,8
(trame bayer, seuil 9) ; VLM : « the purple hills ridge correctly passes
BEHIND both volcano cones… no line breaking across them ».

**T3 — BULLES DE LA PARADE : FOND PLAT HAUT CONTRASTE + ÉTAGEMENT.**
Revue VLM v1.13.3 : 3/10 — `Art.rr` passe par `MAT.shape` : en photo
animé le crème devenait TEXTURE DE PIERRE teintée + modelé sombre (le
texte bleu nuit se noyait), en réalisme/photo le modelé clippé striait
la boîte, en feutre les hachures recouvraient le texte. Correctif :
boîte et queue peintes EN DIRECT — crème uni `rgba(255,246,227,0.97)`,
liseré `#241D33` 3·s, OMBRE PORTÉE douce — AUCUN matériau, contraste
identique dans les 6 styles ; polices 21 px et repli 2 lignes v1.13.3
inchangés. DEUXIÈME cause (VLM : « text is cut off ») : les boîtes
agrandies v1.13.3 (313·s de large à 720p) dépassaient l'espacement des
figurants (~211·s) — l'étagement ±30·s ne séparait plus rien : une bulle
tronquait le texte de sa voisine. Étagement ±30·s → **±90·s** (pire cas
garanti séparé : 38+90 = 128·s > 108·s). Preuves : crème pur 25 → 40 092
px (photo animé) / 42 172 (cartoon, non-régression) ; VLM final : 8-9/10
« high-contrast, comfortable », « no bubble covers another », étagement
« comic-style », 9/10.

**Recalages de suites (documentés)** : v1133 T1.1 — le garde-fou
exigeait la conservation des scanlines, il vérifie désormais le retrait
PROPRE (vignette conservée, scanlines ET grain absents). v1132 T1.5 —
l'ancienne sonde (décompte ≈170, médiane < 500) mesurait l'ALIGNEMENT du
scroll (52-84 / 168-180 / 1168-1220 sur trois exécutions d'un code prouvé
fixe) : nouvelle sonde LIGNE_VS_DECORS, déterministe à tout alignement —
classification des blocs /4 contre l'ALPHA des tuiles « loin » (rangées
exactes du trait) et « mi » (cactus #C9C9C9 → ≈170 : ambiguïtés
ignorées), exclusions avant-plan (dino, obstacles, items bas, portail),
fenêtre limitée au bloc-pixel du trait (la bosselée dépasse
légitimement au pied des dômes), 8 offsets par période de tuile :
violations 0-2 tolérés (raccords AA) contre **1 695 sur v1.13.1**
(preuve rouge par worktree git) + preuve ISOLÉE du trait (≥ 2 000 px sur
canvas vierge, comparaison DYNAMIQUE à pal.contour ; cycle=1 JOUR FIXE
et style=0 forcés — la trame damier du style pixel, laissée dans la
sauvegarde par les sections précédentes, recouvre le trait mesuré
sinon). v1132 T2.1/T2.2 — attente BORNÉE de la vedette (délai fixe
1 400 ms : 0-6 pixels dorés selon la charge), réarmement de l'œuf.

**Tests** : `scripts/test_v1134.py` (19 contrôles) VERT sur v1.13.4,
ROUGE sur v1.13.3 (12 échecs — preuve de détection). Régressions
complètes TOUT OK : 20 suites (v1134 + v1133, v1132 ×3, v1131, v113, …,
difficulte), aucune erreur JS.

**Livraison** : NSI/package 1.13.4.0 ; exes recompilés (règle nw.dll) ;
release GitHub v1.13.4 (exes + LISEZMOI + zip source + SHA-256) ; Drive
« Dinochrono - Livrables v1.13.4 » + miroir bundle/zip + REPRISE +
TACHES-v1.13.4 ; ANCIENNES VERSIONS ARCHIVÉES (Livrables v1.13.3 →
ARCHIVE/Livrables, TACHES-v1.13.3.md → ARCHIVE/TACHES, zip source
v1.13.3 → ARCHIVE/Sources).

## ✅ v1.13.3 livrée (22/12/2026)
**L'instruction 2.txt du dossier « Instructions » du Drive (déposée pendant
la livraison v1.13.2), exécutée immédiatement après et archivée.**

**T1 — GRAIN ARGENTIQUE SUPPRIMÉ DU MODE PHOTO ANIMÉ.** Le client : « il y
a un calque en premier plan qui rajoute un grain dans l'image… je voudrais
que ce calque soit supprimé afin que l'image soit aussi nette que dans la
cinématique de défaite ». Le grain vivait à DEUX endroits, tous deux
absents de la cinématique (peinte APRÈS le post-traitement, sur le calque
net) : le calque premier plan `obtenirOverlay(5)` de main.js (scanlines +
grain 0,09 + vignette, blitté sur toute l'image après la digitisation) et
le grain cuit dans les tuiles de décor (`TraitementTuiles` st 5,
`StylesArt.grain()` alpha 0,13, fondu dans loin/mi/sol). Les DEUX sont
retirés ; les scanlines CRT et le vignettage d'objectif RESTENT
(identité « borne d'arcade 1992 » du style — retrait possible en une
ligne si le client les veut aussi plus discrets) ; le style
PHOTO-RÉALISME (st 3) garde son grain (le retour ne visait que le photo
animé). Preuves (test_v1133) : source — le bloc overlay st 5 sans
`grainTile`, celui du st 3 le garde (garde-fou), tuiles st 5 sans
`StylesArt.grain()`, styles 2/3 le gardent (garde-fou) ; runtime
déterministe — re-postériser les tuiles st 5 est un NO-OP : 0 écart sur
loin/mi/sol contre 7 796 écarts cumulés sur v1.13.2 (5 307 + 433 +
2 056) ; revue VLM des captures gameplay : « clean image with no
film-grain speckle », scanlines visibles, HUD et scène lisibles.
NOTE : une sonde pixel d'ÉCRAN pour le calque premier plan s'est révélée
non fiable (état de page non déterminé — mort du bot sans dieu=1, ciel
photo rechargé de façon asynchrone) : la preuve écran du calque est
structurelle (source) + visuelle (VLM).

**T2 — POLICES AGRANDIES DANS LES BULLES DE LA PARADE DE DÉFAITE.**
Le client : « je voudrais agrandir les polices de caractères dans les
bulles des cinématiques de défaite afin de faciliter la lecture ».
`rParadeDefaite` (ui.js) : police 15,5 → **21 px** (×~1,35) ; boîte
58 → **78 px** (1 ligne) / 80 → **108 px** (2 lignes) ; queue, interlignes
et marge de repli (36 → 44) à la même échelle. Le repli deux lignes
absorbe les moqueries longues. Preuves (test_v1133) : repli vérifié FR et
EN avec le PLUS LONG nom d'obstacle des 10 époques (« Food truck « Wraps
du Futur » ») : 423/424 px ≤ 426 ; écran — parade forcée (5 figurants,
moqueries courtes d'une ligne), la plus haute course de pixels crème
mesure 78×s (50 px à 720p — le jeu cible le 1080p, Jeu.s = 2/3 à 720p —
seuil conscient de l'échelle) contre 58×s avant ; revue VLM : textes
« clearly larger and very legible », aucun débordement (cartoon et photo
animé). Observation VLM mineure (hors périmètre) : sur fond photo animé,
le contraste des bulles est un peu moindre qu'en cartoon — les textes
restent lisibles.

**Tests** : `scripts/test_v1133.py` (17 contrôles) VERT sur v1.13.3,
ROUGE sur v1.13.2 (9 échecs — preuve de détection). Régressions
complètes TOUT OK : v1132, v1131, v113, v112, v111, v110, v19, v17,
v15, styles_v14, styles_v16, dinos, nav_difficulte, antiplantage, saut,
i18n, rejouer_3d, difficulte (18 suites, aucune erreur JS).

**Livraison** : NSI/package 1.13.3.0 ; exes recompilés (installateur +
portable > 140 Mo, nw.dll 333 043 200 o) ; release GitHub v1.13.3 (exes
+ LISEZMOI + zip source + SHA-256) ; Drive « Dinochrono - Livrables
v1.13.3 » + miroir bundle/zip + REPRISE + TACHES-v1.13.3 ; ANCIENNES
VERSIONS ARCHIVÉES (Livrables v1.13.2 → ARCHIVE/Livrables,
TACHES-v1.13.2.md → ARCHIVE/TACHES, zip source v1.13.2 →
ARCHIVE/Sources, instruction 2.txt exécutée → ARCHIVE/« Instructions
exécutées »). Jeton relais OAuth vérifié valide pendant la livraison (le
code d'autorisation de la session précédente était expiré ; le refresh
token en place fonctionne).

## ✅ v1.13.2 livrée (22/12/2026)
**L'instruction en attente du dossier « Instructions » du Drive (fichier
1.txt), exécutée et archivée conformément à la règle permanente.**

**T1 — LIGNE D'HORIZON EN ARRIÈRE-PLAN DE TOUS LES DÉCORS (2D).**
Avant, le trait était peint EN DERNIER : le trait net du JEU ORIGINAL
vivait dans la tuile « sol » de l'époque (peinte après les couches
loin/mi → il tranchait mesas et cactus) et les traits de style
(trame pixel st1, arête réaliste st2/3, trait crayon st4) étaient
tracés par `StylesArt.sol` APRÈS la couche « mi ». Désormais, une passe
dédiée `Jeu.ligneHorizon(ctx)` est appelée AVANT `defile('loin')` —
première chose peinte après le ciel — avec `StylesArt.ligneHorizon`
pour les traits de style ; le trait du classique a déménagé de la tuile
(l'époque ORIGINAL ne garde que ses cailloux), la moitié basse des
traits est recouverte par le remplissage du sol : chaque trait reste
lisible juste au-dessus du bord, mais AUCUNE silhouette n'est coupée.
La ligne ne court plus que dans les intervalles. Preuves (test_v1132) :
ordre de rendu sondé `ligne → style-ligne → defile:loin → defile:mi →
defile:sol` ; tuile sol ORIGINAL : 506 px sombres en tête → 0 ; E2E
pixel mode original : ligne CONTINUE 1 276-1 280 px sur v1.13.1 →
52-84 px INTERROMPUS sur v1.13.2. Revue VLM : « the line is
INTERRUPTED … silhouettes now render in front of the line ».

**T2 — LES ANIMATIONS NON VOLANTES NE FLOTTENT PLUS (2D).**
En 2D, toutes les scènes d'arrière-plan étaient ancrées HAUT AU-DESSUS
de l'horizon (la 3D posait déjà tout au sol via `m3d.proj(…, 0, …)`) :
vedettes « GAG ! » à gy−190, tapis nocturne à gy−236, panneaux de mots
cachés à gy−236, gardien de fin d'époque à gy−140, mât du fanion
suspendu en plein ciel. Tout ce monde pose désormais les pieds sur
`J.gy` : la bande de sol repeinte après eux masque leurs talons —
« plantés » au fond de la piste. Le mât du fanion est planté au sol de
la scène (côté gauche) et ondule autour de son pied. Les éléments
volants PAR NATURE ou PAR CONTEXTE (OVNI, chauves-souris, météorite,
T-Rex abduit par rayon tracteur, pigeon paparazzi, aigle impérial)
restent en l'air. Preuves (interception de `ctx.translate`) : vedette
13 frames à (egg.x, gy) / 0 à gy−190 + projecteur doré 39 px dans
[gy−25, gy−5] contre 0 avant ; tapis 26/0 ; panneau 14/0 ; boss 10/0.
Revue VLM : raptors du feu, pyramide assistée, panneau et gardien
« planted at the horizon », « nothing reads as hovering ».

**Tests** : `scripts/test_v1132.py` (16 contrôles) VERT sur v1.13.2,
ROUGE sur v1.13.1 (10 échecs — preuve de détection). Régressions
complètes TOUT OK : v1131, v113, v112, v111, v110, v19, v17, v15,
styles_v14, styles_v16, dinos, nav_difficulte, antiplantage, saut,
i18n, rejouer_3d, difficulte (17 suites, aucune erreur JS).

**Livraison** : NSI/package 1.13.2.0 ; exes recompilés (installateur +
portable > 140 Mo, nw.dll 333 043 200 o) ; release GitHub v1.13.2
(exes + LISEZMOI + zip source + SHA-256) ; Drive « Dinochrono -
Livrables v1.13.2 » + miroir bundle/zip + REPRISE + TACHES-v1.13.2 ;
ANCIENNES VERSIONS ARCHIVÉES (Livrables v1.13.1 → ARCHIVE/Livrables,
TACHES-v1.13.1.md → ARCHIVE/TACHES, zip source v1.13.1 →
ARCHIVE/Sources, fichier d'instruction 1.txt exécuté → ARCHIVE).

## ✅ v1.13.1 livrée (22/12/2026)
**Deux correctifs de retours client, cause racine trouvée et prouvée.**

**(1) COULEURS ALTÉRÉES APRÈS UNE DÉFAITE (le bug récurrent).** Retour
client : « j'ai encore eu le bug d'affichage qui fait qu'après avoir
perdu une partie, la partie suivante démarre avec des couleurs
altérées ». Cause racine : `Jeu.ajusterStyle(p, st)` — la teinte du
style graphique — MUTAIT son argument en place (`p[cle] = …`), et TROIS
appelants lui passaient la palette CONSTANTE de l'époque (`era.pal`,
partagée par référence via `Jeu.palJour`/`paletteNue`) : la PARADE DE
DÉFAITE (`UI.rParadeDefaite` ui.js:947 + le mélange délire :1004), la
CINÉMATIQUE DE FIN (`UI.rCinematique` ui.js:1149 + vignettes :1196) et
la CARTE DE PARTAGE (`Partage.carte` partage.js:25). À chaque image de
parade, la teinte se ré-appliquait sur le même objet : quantification
pixel (hpop·1,03 cumulé), assombrissement réalisme/photo (hshade −16 %
par image), feutres… — et `era.pal` restait corrompu POUR TOUJOUTE
partie suivante de la même époque (jusqu'au rechargement de la page),
de pire en pire à chaque mort. En délire, chaque figurant j ré-appliquait
SON style (j%6) : corruption maximale. Le voile de deuil retiré en
v1.12 avait masqué un des symptômes (3D de nuit) mais pas cette cause.
CORRECTIF : `ajusterStyle` devient PURE — copie profonde de la palette
(les tableaux aussi), puis teinte sur la copie. T1.2 du test garantit
que la sortie est IDENTIQUE à v1.13.0 sur palette fraîche (aucun
changement visuel des styles). Les 5 appelants héritent du correctif.

**(2) GAGS INTERACTIFS ORIENTÉS DANS LE SENS DU DÉPLACEMENT.** Retour
client : « vérifie aussi que les personnages des gags bonus en course
infinie, qui interagissent avec le dinosaure, soient bien orientés dans
le sens de leur déplacement ». Quatre personnages volaient/viaient à
reculons : l'AIGLE de Rome (bec peint à droite, vol vers la gauche →
`ctx.scale(-1,1)` miroir), la VACHE catapultée du Moyen Âge
(`GagFig.vache` regarde à droite, arc de droite à gauche → miroir), le
PIGEON paparazzi de la Ville (arrivée vers la gauche bec à droite →
face à gauche à p<0,6, RETOURNÉ face à droite au départ p≥0,6 ; la
photo emportée montre désormais le dino face à la course) et le
SCARABÉE d'or d'Égypte (vue de dessus tête vers le haut en avançant
vers la gauche → quart de tour `rotate(-π/2)` tête en avant). Le
ptérodactyle de la Préhistoire était déjà conforme (vérifié + garde du
test). Bras robot, pince d'arcade, drone, lasso et chapeau n'ont pas de
sens propre (verticaux/objets).

**Vérifications** : `scripts/test_v1131.py` (nouveau, 25 contrôles) —
pureté par style + équivalence v1.13.0, E2E mort→parade→palette intacte
(réalisme, délire à 6 figurants avec garde du mélange des styles v1.11,
photo-réalisme rejoué ciel 189→189), sondes pixels d'orientation sur
canvas isolé (marqueur bec/tête/œil vs centroïde + déplacement entre
deux phases) + E2E 2D/3D sans erreur JS. VERT intégral sur v1.13.1,
ROUGE ciblé sur v1.13.0 (palette mutée, ciel 189→6, aigle/vache/pigeon
à contresens). Régressions complètes OK (v113, v112, v111, v110, v19,
v17, v15, dinos, nav_difficulte, antiplantage, saut, i18n, styles_v16,
rejouer_3d, verif_cycle_court, difficulte ; sonde_redemarrage_sombre
propre : parade 215 = rejoué 215 en 3D délire / 3D cartoon / 2D délire ;
2 anomalies PRÉEXISTANTES documentées, identiques sur v1.13.0 : le
check PHOTO_PIECES de smoke_v113 (manifeste pas encore chargé au moment
du contrôle) et le témoin tableau de sonde_cycle (fenêtre 39 s plus
courte que le cycle 96 s — sa sonde jumelle verif_cycle_court passe).
Captures `download/captures_v1131/` (parade/rejoué par paire + 7 gags)
et revue VLM sur recadrages zoomés : vache tête à gauche, ptéro bec à
droite, aigle bec à gauche, pigeon arrivée gauche / départ droite.

**Livraison** : NSI/package 1.13.1.0, exes recompilés
(`scripts/recompiler_exes_v1131.sh`), release GitHub v1.13.1
(`scripts/publier_release_v1131.py` : exes + LISEZMOI + zip source +
SHA-256), Drive « Dinochrono - Livrables v1.13.1 » + miroir
(`scripts/sync_remotes.sh` VERSION=v1.13.1).

## ✅ v1.13.0 livrée (22/12/2026)
**Les trois nouveaux retours client** — (1) *CHOIX : 6 ESPÈCES* :
`DINO_SKINS.espece` (trex/ptero/raptor/tricera/stego/anky), `EspeceArt`
(module art_core.js : collerette+cornes, crête+bec, plumes, plaques,
cuirasse+queue-masse ; vue profil ET vue de dos), sous-titres FR/EN.
(2) *PHOTO ANIMÉ* : pipeline d'assets neuf — base par espèce (image-to-image
depuis l'art vectoriel pour ptéro/anky : la génération libre dessinait des
dragons !), 9 poses par espèce (f0 course A fermée, **f1 même pose bouche
OUVERTE = la mâchoire claque**, f2/f3 foulées, f4 envol HORIZONTAL, f5
épuisé, d0/d1/d2 vues de dos), ailes détachées (ptéro, Pégasaure),
compositron `Photos.pantin/pantinDos` (bouche, ailes battantes, cornes/
licorne en surimpression), teintage **overlay** (correctif du lavage
multiply+screen : les luma 18→165 finissaient tous entre ~213 et ~227 !),
normalisation d'exposition des assets (médiane 85, p90 165, désat 38 %),
posterisation écran 12 niveaux sur tampon /2,4, découpe tolérance 130 +
double érosion (halos img2img), PLUS DE ROTATION au saut/vol, cinématiques
(parade de défaite, cinématique de fin ×3, carte de partage) jouent le
MÊME acteur, replis frames T-Rex → vectoriel, correctif du testeur
Photos.ok (avec 81 assets, sable arrivait après dino0 : le style photo
pouvait rester mort — repéré par la régression test_styles_v16).
(3) *BRUITAGE* (audio.js + crochets) : `Au.pas` (alternés, ≤ ~7/s),
`Au.grogne` (11-22 s), `Au.rugissement` (départ/époque/gardien),
`Au.battementDoux`+`Au.envolDoux`, `Au.amb` (table AMB par époque :
criquets, vent, oiseau, clank, blip, trafic, étoiles — lit `ambGain`),
`Au.foule` (parades, se tait après) ; crochets : `Jeu.bruitageCourse`
(2D+3D), `nouvelleEpoqueSonore`, BOSS, mort/parade, cinématique ;
JEU ORIGINAL épuré (aucun son ajouté, testé).
Tests : `scripts/test_v113.py` (37 contrôles, TOUS PASSENT) + régressions
(v112, v111, dinos, rejouer_3d, i18n, saut, styles_v16, verif_cycle_court,
difficulté, nav_difficulte, antiplantage) ; revue VLM multi-passes sur
rendus isolés (sondes_pantin_v113) + captures jeu — défauts corrigés :
lavage des couleurs, halos/ombres de découpe, espèces fausses ptéro/anky,
masses du club anky composée en PIL, bec du ptéro par édition correctif.
Assets : 54 poses + 2 ailes dans game/assets/photos/pieces/ (+ manifeste
des pivots d'ailes) ; ~12 Mo d'images photo au total.


## ✅ v1.12.0 livrée (22/12/2026)
**Les trois retours du test client en mode 3D « DÉLIRE GRAPHIQUE »** —
(1) *TABLEAU LUMINEUX APRÈS ÉCHEC* : le voile sombre `rgba(12,8,26,0,45)`
de `UI.rParadeDefaite` est SUPPRIMÉ (retour client : « après un échec,
le tableau redémarre avec des couleurs sombres, je n'aime pas ça ») ;
diagnostic : le REJOUEUR était déjà toujours clair (sondés les 10
tableaux, 2D/3D, morts de jour et de nuit), le « sombre » était la
scène qui revient après la mort. Correctif associé : en cartoon
`StylesArt.sol` ne repeint rien → le sol de la parade est désormais
rempli en palette jour avant le peintre (sinon le bas restait nocturne
en 3D après une mort de nuit). (2) *PARADE À VITESSE DE LECTURE* :
`Jeu.mort()` calcule une durée DYNAMIQUE calibrée sur la zone lisible
de `rParadeDefaite` — ~4,5 s de lecture par bulle (~2,7 avant), 10-11 s
pour 5-6 figurants ; espacement des figurants 150→230 px et bulles
étagées ±30 px (jamais deux bulles superposées) ; skippable, pas en
JEU ORIGINAL. (3) *GAGS BONUS PAR TABLEAU* : nouveau sous-système dans
`gags.js` — `GAGS.INTERACTIFS` (10 peintres, 1 par époque, ancrés sur
le dino : pieds + tête, 2D comme 3D, avec bang de cartoon auto-ajusté,
bulle « ! »/« ? » et son `Au.gag` distinct du gameplay) + ordonnanceur
`GAGS.maj()` croché dans `Jeu.majPartie`/`M3D.majPartie` (plan par
époque : interactif garanti à 320-1450 m de l'époque, 2 easter eggs à
~45 % dans les bornes, jamais dans la zone du boss) + easter eggs
« vedette » (échelle ×2,05/×1,85, halo doré pulsant, projecteur au
sol, fanion « GAG ! », étoiles) ; le TAPIS DE JOUR est retiré
(`_liste` → null le jour), le folklore NOCTURNE v1.11 reste ;
`GAGS.resetEpoque()` dans `demarrer` ; crochets de rendu
`dessineInteractif` après le dino (2D et 3D) ; i18n FR/EN des
onomatopées. Gags PUREMENT COSMÉTIQUES (aucune collision, aucune
triche, aucun record touché — tests dédiés). Revue VLM en 4 passes →
corrections : sol nocturne, bras robot articulé (se lisait « poteau »),
câble de pince chainetté, ancre tête 3D (vue de dos), Rome et Far West
redessinés en versions aériennes (aigle impérial ; lasso venu de
nulle part + chapeau vexé). Tests : `scripts/test_v112.py` (35
contrôles, TOUS PASSENT) + régressions complètes (v111, v110, v15 58
contrôles, v19, v17, styles_v16, i18n, saut, difficulte, dinos,
nav_difficulte, antiplantage, rejouer_3d, verif_cycle_court — tout
OK). Versions : NSI/package 1.12.0.0/1.12.0, LISEZMOI/README à jour,
TACHES-v1.12.md. Exe : recompilation à faire hors bac à sable (cf.
en-tête).

## ✅ v1.11.0 livrée (22/12/2026)
**Cinq demandes client livrées (« go tout ça »)** — (1) *CINÉMATIQUE DE
DÉFAITE* : `Jeu.mort()` construit `Jeu.defaiteCine` (tueur en tête +
derniers rencontrés du journal `vusList`, chacun avec SA moquerie tirée des
`MOQUERIES` de ui.js) ; rendu `UI.rParadeDefaite` — dino étalé à gauche,
défilé face au perdant, bulles moqueuses REPLIÉES SUR 2 LIGNES (mesure
de texte) ; ~5,4 s, skippable (tap court/clic → carte OH NON !) ; en
DÉLIRE chaque figurant est peint dans un style différent ; jamais en JEU
ORIGINAL ni à la fin glorieuse. (2) *GAGS NOCTURNES* : `GAGS.nuit` (10
scènes d'époque : raptors au coin du feu, momies en pyjama-party, louve qui
lit, loups-garous aux cartes, saloon des fantômes, robots en recharge,
bornathon nocturne, opéra des chats, chat hacker, goblins au clair de
lune) + `GAGS.nuitPartage` (livraison de nuit par CHAUVES-SOURIS à colis,
CONVOI D'OVNIS) ; sélection par `GAGS._liste(rang, J)` dès `nuit > 0,5`
(scènes de jour remplacées, non re-assombries via `_alpha`) ; sondes
`_dbgNuit2d/3d`. (3) *MOTS CACHÉS* : nouveau module `game/js/secrets.js`
— 6 mots peints sur panneaux de bois au lointain de la course infinie
(GRRR/SPHINX/CHAT/DRAGON/ROBOT/BOUM, un par époque, pose ~toutes les 500 m
tant que non trouvé, parallaxe 0,2 en 2D / billboard en 3D) ; passer devant
= TROUVÉ (`Save.data.mots`, bandeau + étincelles) → DÉVERROUILLE le CODE
DÉCO correspondant du menu « cheat » (cadenas sinon, hint d'époque) :
GROSSE TÊTE (tête ×1,5 dans Char.draw), LUNETTES, CHAPEREAU MELON (2D+dos
3D), DINO GÉANT/MINUS (échelle du dessin uniquement, boîte inchangée),
BOÎTE DE NUIT (teinte qui tourne, main.js) — codes purement cosmétiques,
ABSENTS de `CHEATS.triche()` (records/succès intacts, vérifié par test) ;
succès « LECTEUR DU LOINTAIN » (6 mots). (4) *BOSS DE FIN D'ÉPOQUE* :
nouveau module `game/js/boss.js` — à 260 m de chaque frontière (infinie,
une fois/run/époque, jamais original/tableau), un GARDIEN couronné :
version GÉANTE du dernier obstacle RENCONTRÉ (`vusList`), 2D géant qui
approche / 3D billboard posé sur la frontière (d = reste×10 u) ; PARADES
personnalisées par le journal (`BOSS._parades` : cite 2 noms croisés,
leur nombre, réplique d'époque `BOSS_LINES`) ; survivre = +75 pts +
succès « GARDIEN D'ÉPOQUE » (jamais sous triche). (5) *PARTAGE DE
RECORD* : nouveau module `game/js/partage.js` — touche **S** sur l'écran
de mort (infini) ou la carte MERCI de la cinématique : CARTE PNG carré
1080 (logo, époque, DISTANCE 150 px, points·pièces, dino avec codes déco,
badge RECORD PERSONNEL en podium, pied STYLE·DINO·mots·version) — NW.js :
`captures/` à côté de l'exe ; navigateur : téléchargement ;
`Partage.carteDataURL()` pour les tests. Sauvegarde : `Save.data.mots`
(+ def/load). Succès +2 (19) : lexique, boss. i18n FR/EN complet.
Vérifs : `scripts/test_v111.py` **44 contrôles TOUS LES TESTS PASSENT** ;
régression complète OK (v110 36 c. recalé codes 14 entrées + marathonien
index -3 ; rejouer_3d recalé 1er tap = skip parade ; styles_v16 réparé
chemin obsolète + dino photo = canvas v1.8 + navigation OPTIONS/GRAPHISMES
courantes ; v19, v17, v15 58 c., i18n, saut, difficulté, dinos, nav,
antiplantage, cycle) ; captures `captures_v111.py` + double revue VLM
(défauts corrigés : bulles 2 lignes, répliques boss courtes, badge
podium, lettres panneau agrandies) ; FPS 61. Cahier :
`docs/TACHES-v1.11.md`. Livraison exes : à recompiler (NSIS 1.11.0.0,
règle nw.dll > 140 Mo).

## ✅ v1.10.0 livrée (22/12/2026)
**Quatre demandes client livrées** — (1) *DÉLIRE GRAPHIQUE = 7e STYLE* :
plus une entrée de menu mais un style du menu GRAPHISMES (menu principal
retour à 10 entrées) — sélectionnable pour TOUS les modes, COURSE 3D
comprise : la partie démarre en cartoon, les PALETTES ramassées font
tourner les 6 styles, le style est mémorisé/restitué (`STYLES[6]`,
`styleIdx()` normalise le rendu — jamais de 6 dans les peintres ;
`Jeu.demarrer` active le délire si style 6 ; i18n FR/EN). (2) *GAGS
d'ARRIÈRE-PLAN* : nouveau module `game/js/gags.js` — 20 scènes
humoristiques (2 par époque) dessinées au lointain, visibles EN COURSE
INFINIE uniquement (2D entre couche « loin » et brume ; 3D en billboards
hors piste) : météorite du Chixculub + dinos horrifiés, abduction de
vaches par OVNI, grand combat de cowboys et d'indiens, catapulte à
vaches, chat géant du pharaon, gladiateurs arbitrés par un lion, robots
en grève, battle de cassettes, pigeon à la baguette, trottinettes
sauvages, drone-pizza-chat, rodéo de licorne, magicien raté… (3)
*CINÉMATIQUE DE FIN* : la course infinie se TERMINE — après un tour
complet des époques (`Jeu.FIN_DIST` = 28 600 m), le PORTAIL DE FIN
apparaît (2D+3D) ; le franchir déclenche `finCourseInfinie()` : carte
d'ouverture, LA PARADE DU TEMPS (tous les obstacles/personnages
RENCONTRÉS — journal `Jeu.vusList` par époque — dessinés dans le style
choisi ; en délire, `majCine` fait tourner le style à chaque vignette :
la cinématique MÉLANGE tous les styles), carte MERCI avec les 6 dinos +
licorne ; succès « MARATHONIEN DU TEMPS » ; ESPACE court = passer,
maintenu = menu ; debug `?cine=1`. (4) *CODES SECRETS* : frapper
« cheat » au clavier (tampon silencieux dans main.js) ouvre l'écran
CODES SECRETS — 7 codes (DIEU LOCAL, GRAVITÉ LUNAIRE, SUPER SAUT,
RALENTI, PLUIE DE PIÈCES, POUVOIRS INFINIS, SÉANCE DE FIN) ;
`CHEATS.triche()` suspend records + succès, pastille TRICHE au HUD.
Correctif latent : l'époque JEU ORIGINAL en course infinie (>26 km) ne
plante plus la musique (bpm null) ni le bandeau (anachros undefined).
Vérifs : `scripts/test_v110.py` (36 contrôles) TOUS LES TESTS PASSENT ;
régression complète OK (v19, v17, v15, i18n, nav, dinos, rejouer_3d,
saut, difficulté, antiplantage, styles v14/v16, cycle — suites recalées
sur le menu 10 entrées) ; 14 captures + revue VLM (gags, cinématique,
mélanges photo-animé confirmés, TRICHE + pluie) ; FPS 61 (infini 2D/3D,
cinématique). Ex : NSIS 1.10.0.0, release GitHub v1.10.0, dossier Drive
« Livrables v1.10.0 », zip source v1.10.0, LISEZMOI à jour. Cahier :
`docs/TACHES-v1.10.md`.

## ✅ Correctif v1.9.0 du 22/12/2026 — exes v1.7→v1.9 sans runtime (nw.dll perdue)
**Problème** : les Installateur/Portable **v1.7.0, v1.8.0 et v1.9.0 ne
faisaient que 56-62 Mo** (les v1.6.x faisaient ~152 Mo) et **ne pouvaient
pas démarrer sous Windows** (« nw.dll introuvable ») : `build/app_nw` avait
perdu **nw.dll — 333 043 200 octets (317,6 Mo), le cœur Chromium/Node de
NW.js v0.122.0** — seul fichier manquant sur les 476 de la distribution
officielle (tout le reste était conforme octet pour octet, vérifié par
listing à distance du zip nwjs-v0.122.0-win-x64.zip : 552 Mo décompressés
dont nw.dll = 317,6 Mo ; dépendance binaire prouvée : node.dll importe
nw.dll ; journaux NSIS : 508 Mo de données installées en v1.6.1 contre
178 Mo en v1.9). La perte remonte au recyclage du bac à sable entre la
build v1.6.2 (21/12 00:39) et la build v1.7.0 (21/12 11:00) —
l'extraction du runtime était incomplète et NSIS embarque aveuglément ce
qui reste dans app_nw ; la chute de taille (150→59 Mo) était le seul
symptôme visible côté livraison.
**Correctif** : (1) nw.dll restaurée depuis le zip officiel (CRC vérifié
par unzip) dans `build/app_nw` ; (2) contenu jeu ré-assemblé en **v1.9.0**
(js, index.html, package.json, fonts, photos CC0, icône — le réagencement
du bac à sable avait laissé des reliques v1.5.3/v1.6 : NSI « 1.5.3 »,
LICENSE/README/docs absents, doublon nw.exe, photos dino.png/dino_dos.png
v1.6 — tout nettoyé) ; (3) recompilation complète des 2 exes en
arrière-plan (`scripts/recompiler_exes_v190corrige.sh`, journaux
`build/nsis-*.log`) → **exes ~155 Mo** ; (4) exes remplacés dans
`download/`, dossier Drive « Livrables v1.9.0 », et **release GitHub
v1.9.0** (assets remplacés + empreintes SHA-256 corrigées + note de
correctif dans le corps de la release) ; (5) `download/.sync-etat.json`
mis à jour. **RÈGLE AJOUTÉE : avant toute publication d'exe, vérifier
`ls -la build/app_nw/nw.dll` (333 043 200 octets) ET que l'installateur
pèse > 140 Mo — sinon le runtime est incomplet.**

## ✅ v1.9.0 livrée (21/12/2026)
**Trois demandes client livrées** — (1) *DÉLIRE GRAPHIQUE* : nouveau mode du
menu (11 entrées) — la course infinie qui **démarre en CARTOON**, avec des
**PALETTES** bonus à ramasser qui **repeignent le monde** au style suivant
(cartoon → pixel → réalisme → photo → enfant → photo animé → cartoon…)
(`Jeu.demarrer('delire')`, item `palette`, `Jeu.changerStyle()`, HUD
« STYLE : … », succès **KALÉIDOSCOPE**, i18n FR/EN complète ; le style du
joueur est mis de côté au départ et **restitué** au menu/autre partie/QUITTER
via `Jeu.restaurerStyle()` ; debug `?delire=1&etat=joue`). (2) *BONUS 3D* :
les **ailes et la licorne** manquaient depuis la v1.5 (spawn exclu + vol
non branché) — distribution 3D alignée sur la 2D (les 6 bonus tombent) et
**vol 3D** : ESPACE = battement d'ailes (gravité douce + plafond 560 u +
redécollage au sol). (3) *TRANSITIONS PROGRESSIVES* : en course infinie
(2D, 3D et délire), `Jeu.setEreProgressif()` capture couches/palette/
murets de l'ancienne époque puis fond la nouvelle pendant ~2,6 s —
cross-fade des couches de parallaxe, palette interpolée couleur par
couleur (ciel/sol/brume/accent), matière des murets et grands décors 3D en
fondu, **plus de flash blanc**. Vérifs : `scripts/test_v19.py` (33 contrôles)
**TOUS LES TESTS PASSENT** ; régression complète OK (v17, v15, dinos,
nav_difficulte, rejouer_3d, saut, styles_v16, antiplantage 14/14,
difficulte, verif_cycle_court — suites menu recalées sur 11 entrées) ;
captures + revue VLM (menu 11 entrées, palette en cartoon, pixel/
réalisme/photo animé sans glitch, cross-fade volcans+pyramides, 3D ailes
en vol avec ombre, licorne en vol) ; FPS 1080p : délire 60, transitions
60 (57 à vitesse 1,5), 3D 59-60. Ex : NSIS 1.9.0.0, release GitHub
v1.9.0, dossier Drive « Livrables v1.9.0 », zip source v1.9.0, LISEZMOI
+ README à jour. Cahier : `docs/TACHES-v1.9.md`.

## ✅ v1.8.0 livrée (21/12/2026)
**Cinq demandes client livrées** — (1) *LICENCE* : **PolyForm
Noncommercial 1.0.0** (`LICENSE` racine — ni MIT ni GPLv3 ne garantissent
rémunération ; la PolyForm-NC laisse tout usage NON commercial libre et
gratuit — jouer, copier, modifier, partager — et soumet l'usage
commercial à une licence payante). `build/licence.txt` (page EULA NSIS) =
intro humoristique + résumé + texte intégral ; les 2 `.nsi` installent
licence.txt/LICENSE/LISEZMOI.txt à côté du jeu ; README FR/EN à jour.
(2) *PHOTO ANIMÉ 100 % CC0* : TOUTES les images remplacées par des
**créations originales générées pour le projet** (scripts
`photos_cc0_*.sh` + pipeline `photos_mk_v3.py` → `game/assets/photos/`,
~4,3 Mo) — zéro photo d'internet, dépôt public juridiquement serein.
**Dino ARTICULÉ en stop-motion** : le même jouet photographié dans 5
poses (3 foulées + envol + épuisé ; `photos.js` `CYCLE` [0,1,2,1] cadencé
sur la phase), 3 poses de dos pour la 3D ; teinte « gélatine colorée »
(désat + multiply + screen) par frame et par peau. Obstacles photo
ÉTENDUS (cactus, rocher, crâne, palmier, colonne, tonneau, caisse,
amphore, champignon, ptérodactyle profil 2D / DE FACE 3D) + ciel, sable,
pierre, nuages. PERF : sprites pré-rétaillés à ~360 px → photo 2D
mesurée 60 FPS en 1080p. (3) *ORIENTATION* : table `EraArt.profilDroite`
(19 obstacles « de profil » — ptero, lion, dragon, vautour, voiture,
pigeon, licorne, raptores/scorpions/loups/coyotes/rats nocturnes…) →
miroir horizontal en 2D : ils REGARDENT le dino (bestiaire compris) ;
les « de face » ne bougent pas. En 3D, bloc `DessinsObstaclesFace`
(20 peintres dans `art_eras_b.js`) : `M3D` cherche `dessineFace[o.k]`
en priorité → **tous les obstacles arrivent DE FACE**. (4) *3D brume* :
la bande d'horizon, jadis plaquée EN DERNIER sur toute la scène, est
dessinée juste après la piste et AVANT murets/décors/obstacles
(`mode3d.js`) — elle voile le fond, plus d'effet brouillard au premier
plan. (5) *CORRECTIFS* : flèches du bestiaire (triangle construit
inversé → ◀/▶ au bon sens) ; coquilles (« APPUIE SUR ESPACE »,
« ADOPTE TON DINO », « Vitesse × ») avec clés i18n ; **rat nocturne
sans peintre** (clé `rat_ville` ≠ `rat_nuit` → bloc générique) corrigé ;
**`TraitementTuiles.appliquer` non protégé** (SecurityError canvas
tainted en file:// si les textures photo sont prêtes avant la
construction des couches → écran figé au démarrage) blindé try/catch ;
tests `test_dinos`/`test_nav_difficulte`/`test_v15` recalés sur le menu
10 entrées. Vérifs : suites du dépôt TOUT OK (v17, v15, dinos,
nav_difficulte, rejouer_3d, saut, styles_v14, styles_v16,
antiplantage, difficulte) ; captures + revue VLM (bestiaire ◀/▶ +
vignettes regardant à gauche ; lion/dragon/vautour face au dino en 2D ;
char/lion/aigle DE FACE en 3D avec brume derrière ; photo jour/nuit,
MON DINO teintes, original monochrome) sans défaut ; FPS 1080p : photo
2D 60, photo 3D 60, cartoon 60. Ex : NSIS 1.8.0.0, release GitHub
v1.8.0, dossier Drive « Livrables v1.8.0 », zip source v1.8.0, LISEZMOI
+ README à jour. Cahier : `docs/TACHES-v1.8.md`.

## ✅ v1.7.0 livrée (21/12/2026)
**Quatre demandes client livrées** — (1) *LANGUE FR/EN* : nouveau module
`game/js/i18n.js` — `T("clé FR")` pour les chaînes en ligne (~330 clés :
menus, HUD, aide, cartes, enseignes peintes SODA/FERMÉ/SALOON…, logo) +
MUTATION EN PLACE des données (ERAS, DINO_SKINS, ITEMS, ACH, DIFFICULTES,
CYCLES, STYLES, RESOLUTIONS) via tables EN structurées ; option LANGUE dans
OPTIONS (11 entrées), `Save.opts.langue`, `?lang=en` ; formats numériques
localisés ; reconstruction des couches pré-rendues à la bascule. (2)
*ACCÉLÉRATION PROGRESSIVE* : option on/off, rampe 0,78→×1,5 jusqu'au portail
(×1,49 en infini), facteur live « accél. ×N » au HUD, mesurée 1.48 vs 1.14
à 1 200 m. (3) *JEU ORIGINAL* : 11e ère dédiée (désert monochrome 2014) +
passe de rendu prioritaire pixelisé/gris (60 FPS à charge égale), vitesse
progressive 340→660 px/s, nuit alternée toutes les 700 points, sans items
ni étiquettes, record HI `originalRecord`, GAME OVER authentique, conservé
en rejouant. (4) *OBSTACLES / LE BESTIAIRE DU TEMPS* : une carte par
obstacle (sol/air/nuit) avec vignette du peintre lui-même (ctx.scale
uniforme, enseignes comprises), nom + blague, badges AIR/NUIT, navigation
◀▶/ESPACE entre les 10 époques, grille élargie. Menu principal à 10
entrées. Vérifs : `scripts/test_v17.py` TOUS LES TESTS PASSENT (i18n,
accélération mesurée, original de bout en bout, bestiaire ×10), test_v15 +
test_nav_difficulte + test_dinos TOUT OK (attentes adaptées aux nouveaux
index), captures + revue VLM sans défaut (2 itérations sur le bestiaire :
grille élargie + ctx.scale), FPS 1080p : original 60 (55 en pleine action),
bestiaire 60, cartoon 60. Le dépôt `dinochrono-repo/` avait de nouveau été
perdu au recyclage du bac → RESTAURÉ une seconde fois depuis le bundle
miroir Drive (git clone + origin GitHub) ; l'ancienne copie de travail
`dinochrono/` (v1.6.2 périmée) a été SUPPRIMÉE : dinochrono-repo/ est LA
référence (game/ du bac reste une copie de travail synchronisée).
Ex : NSIS 1.7.0.0, release GitHub v1.7.0, dossier Drive « Livrables
v1.7.0 », zip source v1.7.0, LISEZMOI + README (bilingue, prêt pour un
dépôt public) à jour. Cahier : `docs/TACHES-v1.7.md`.

## ✅ v1.6.2 livrée (21/12/2026)
**SAUVEGARDE SYSTÉMATIQUE** — le cron de contrôle quotidien a été SUPPRIMÉ
(demande client : « il faut une sauvegarde systématique après chaque tâche,
sinon on risque de tout perdre au prochain recyclage du bac ») : la
synchronisation GitHub + Drive suit IMMÉDIATEMENT chaque tâche via
`scripts/sync_remotes.sh` (idempotent), plus rien ne dépend d'un passage
programmé. (Le dépôt bac à sable `dinochrono-repo/`, perdu au recyclage, a
été RESTAURÉ intégralement depuis le bundle miroir Drive — historique
complet + étiquettes — puis origin re-pointé sur GitHub.) **COURSE 3D —
obstacles hors piste (CAUSE RACINE)** : le hash de placement est calculé
`>>> 0` (≥ 2³¹) puis décalé avec `>>` SIGNÉ → modulo NÉGATIF → sprites de
décor posés SUR les murets, voire DANS la piste (« obstacles mal placés »
du client). Correctif : décalages non signés `>>>` (tirage/marge/profondeur).
**3D — zones de décor refondues** : (1) le « décor au bord » qui réutilisait
les PEINTRES D'OBSTACLES (cactus/rochers/anachronismes juste derrière les
murets — visuellement identiques aux obstacles de jeu) est SUPPRIMÉ ; (2)
les grands décors DECORS3D sont DENSIFIÉS (rangs 760→500 u, trous 28→11 %,
latéralisation dépendant de la largeur `off = 300+26+w/2+marge`) → empreinte
au sol intégralement au-delà du muret (vérifié géométriquement : zéro
conflit sur 3 époques) et zones peuplées près des murets comme au loin,
toujours à l'échelle pk(d) (grandissent à l'approche). **PHOTO ANIMÉ —
textes lisibles** : `Art.txt` ajoute en style 5 un CONTOUR automatique
(`max(3·s, 0,16·taille)`) à tout texte sans épaisseur explicite — menus,
HUD, valeurs, sous-titres, noms des dinos (lw:0 = toujours « aucun
contour »). **PHOTO ANIMÉ — même dino au menu qu'en jeu** : le sprite photo
est TEINTÉ par la peau choisie (`Photos.dinoTeinte` : multiplication couleur
éclaircie + re-masquage silhouette, teinte quantifiée en cache, profil ET
dos) — le menu « ADOPTES TON DINO », le jeu 2D et la course 3D (vue de dos)
affichent exactement le MÊME jouet teinté (pouvoir licorne → teinte
PAL_LICORNE ; nuit suivie). Vérifs : sonde géométrique `verif_decors3d.py`
(zéro conflit), captures VLM (3D préhistoire/Far West : murets + décors
denses + AUCUN obstacle-décor hors piste ; menu 6 teintes distinctes ;
dino bleu identique en jeu 2D/3D ; options/HUD lisibles avec contours ; nuit
profonde sans régression), suites test_rejouer_3d + test_styles_v16 +
test_v15 + test_dinos TOUT OK, FPS 1080p 3D : cartoon 60 / photo animé 60.
Ex : exes NSIS 1.6.2.0, release GitHub v1.6.2, dossier Drive « Livrables
v1.6.2 », zip source v1.6.2, LISEZMOI/REPRISE/TACHES-v1.6.2 à jour.

## ✅ v1.6.1 livrée (21/12/2026)
**COURSE 3D plus incarnée** — (1) *murets* : la piste est délimitée du décor
par deux murets bas en perspective (matériau par époque : pierre, bois, métal
riveté, barrière à bandes jaunes, néon à liseré lumineux, bonbon rayé ;
parement alterné = repère de vitesse, fondu dans la brume). (2) *grands
décors hors piste* : les silhouettes des fonds 2D (volcans, pyramides,
colisée, aqueducs, châteaux, mesas, usines, tours néon, mégatours, château
bonbon…) refondues en peintres individuels (module game/js/decor3d.js,
DECORS3D), posées au-delà des murets en billboards à l'échelle pk(d) →
**vus de face, ils GRANDISSENT à l'approche puis s'estompent dans la
brume** ; pré-rendu en cache par époque+style+nuit (perf : la photo-texture
plein écran coûtait trop cher — photo 3D repassé à 56–60 FPS logiciel,
60 sur les autres styles). **PHOTO ANIMÉ corrigé** — (1) en 3D le dino est
enfin **vu de dos** : sprite photo arrière (assets/photos/dino_dos.png — même jouet
re-photographié de derrière par IA + pipeline photos_mk) avec repli
vectoriel drawDos ; (2) **nuit lisible** : ciel photo abaissé vers un bleu
nuit profond (0,62·nuit), voile unifiant renforcé (0,30), étoiles
maintenant visibles (dessinées sur le calque net, la posterisation 1/3 les
effaçait) ; (3) **écritures nettes** : textes flottants + étiquettes
humour dessinés APRÈS le post-traitement (Jeu.renduTextes appelé par
main.js) — lisibles dans les 6 styles. Vérifs : captures VLM multi-époques
(murets/décors/perspective/zéro glitch), jour vs nuit 2D+3D distincts,
dino de dos confirmé, étiquette lisible ; FPS 56–60 ; suites
test_rejouer_3d + test_styles_v16 + test_v15 TOUT OK. Ex: exes NSIS
1.6.1.0, release GitHub v1.6.1, dossier Drive « Livrables v1.6.1 »,
zip source v1.6.1, LISEZMOI/REPRISE/TACHES-v1.6.1 à jour.

## ✅ Correctif v1.6.0 du 21/12/2026 — installateur tronqué (NSIS Error)
**Problème** : l'installateur v1.6.0 téléversé ne faisait que 27,4 Mo au lieu
de ~151 Mo — makensis avait été interrompu en cours de compression par un
timeout d'outil → « NSIS Error / Installer integrity check has failed »
chez l'utilisateur. Le fichier était tronqué AVANT l'upload : Drive
(« Livrables v1.6.0 ») et la release GitHub v1.6.0 portaient le même exe
de 27 378 209 octets (empreinte bbace218…) ; le portable, lui, était complet.
**Correctif** : recompilation INTÉGRALE des 2 exes en arrière-plan nohup
(`scripts/recompiler_exes_v160.sh` du bac à sable — journaux + code de sortie consignés dans `build/nsis-*.log` ; ne JAMAIS lancer makensis en
avant-plan), versions internes NSIS passées à 1.6.0.0 (elles restaient à
1.5.3), remplacement des fichiers sur Drive via `sync_remotes.sh livrables`
et sur la release GitHub (assets remplacés + empreintes SHA-256 du corps
corrigées — `scripts/corriger_release_v160.py` du bac à sable), état
`.sync-etat.json` mis à jour. Vérif : tailles finales ≈ 151/152 Mo,
signature NSIS en fin de fichier, empreintes recoupées local/Drive/GitHub.

## ✅ v1.6.0 livrée (21/12/2026)
**6e style graphique « PHOTO ANIMÉ »** — façon Mortal Kombat (photos
digitisées) : vraies photos récupérées sur internet, retravaillées en
sprites PNG (`game/assets/photos/`, scripts `photos_mk*.py` du bac à
sable) — jouet T-Rex (personnage, animation 4 frames + pose saut/mort),
saguaro et rocher (obstacles photo), sable + pierre (textures MAT),
ciel photo + nuages découpés. Nouveau module `game/js/photos.js`
(chargement tolérant : repli vectoriel si un asset manque). Le style
agit partout : `MAT.shape` (remplissage photo-texturé), ciel/sol/nuages,
tuiles posterisées, dino photo (2D + billboard 3D), obstacles photo
(2D + 3D + bord de route), post-traitement écran = posterisation 6
niveaux + trame ordonnée + scanlines CRT + vignette + grain (main.js).
`STYLES[5]` + OPTIONS GRAPHISMES (6 styles). Ex: exes NSIS v1.6.0,
release GitHub v1.6.0, dossier Drive « Livrables v1.6 ». Vérifs :
`scripts/test_styles_v16.py` (2D/3D/nuit/sélection menu/blits/repli :
TOUT OK, ~61 FPS ; captures VLM validées).

## ✅ v1.5.3 livrée (21/12/2026)
**Correctif mode 3D conservé** — après une défaite en 3D, la nouvelle
partie repartait en 2D : `UI.rejouer()` (et 3 autres relances de session :
pause→RECOMMENCER, `niveauSuivant()`, victoire→infini) appelaient
`Jeu.demarrer(niveau)` SANS le 3e argument `mode3d` → `mode3d=false`.
Désormais les 4 relances de session transmettent `Jeu.mode3d`
(`game/js/ui.js`) ; les lancements volontaires depuis le menu restent
inchangés (AVENTURE = 2D, COURSE 3D = 3D). Vérifs :
`scripts/test_rejouer_3d.py` (mort réelle puis ESPACE court simulé) :
rejouer/recommencer/suivant/infini → mode3d:true, contre-épreuve menu
AVENTURE → 2D, zéro erreur de page ; exes recompilés 1.5.3, release
GitHub v1.5.3, Drive à jour.

## ✅ v1.5.2 livrée (21/12/2026)
**Correctifs post-v1.5.0** — (1) *cycle jour/nuit en course infinie* : le
cycle tournait bien partout (sondes Playwright) mais démarrait trop loin
du crépuscule (96 s, nuit après ~28 s de survie) — désormais **64 s** en
course infinie + départ en fin de matinée → nuit visible vers 17-24 s
même sur un run court (`game.js` : `cyclePeriode()` ; tableaux 96 s
inchangés). (2) *mode 3D* : le dino est désormais **vu de dos** en 3e
personne (`art_core.js` : `Char.drawDos()` — occiput, crête d'épis dans
l'axe, queue vers la caméra, 2 pattes latérales) et surtout **perspective
VRAIE** : tous les billboards passent à l'échelle `pk(d)` des positions —
les sprites étaient dessinés 2,3× trop petits en 3e pers. et 12× en 1re
pers. (`k3` incohérent avec `pk`) → obstacles **visibles de loin, exacts
au contact, qui grandissent à mesure qu'ils se rapprochent**, ombres au
sol, whoosh des obstacles dépassés dessinés devant le dino. Vérifs :
`scripts/verif_cycle_court.py` OK, revue VLM (« seen from behind »,
« clear perspective scaling »), `test_v15.py` complet PASS, exes
recompilés 1.5.2, release GitHub v1.5.2, Drive à jour.

## ✅ v1.5.0 livrée (21/12/2026)
**COURSE 3D** — nouveau mode pseudo-3D (`game/js/mode3d.js`, ~470 lignes) :
route en perspective avec bandes qui défilent, décor au bord tiré des
peintres d'obstacles de chaque époque, obstacles/items/portail en
billboards (réutilisation intégrale de l'art existant), caméra 3e personne
(poursuite amortie) et 1re personne (museau + pattes en bas d'écran,
touche **V** pour basculer, choix sauvegardé). Contrôles : **←/→ pour
esquiver latéralement** (déplacement continu borné à la piste), ESPACE
pour sauter (physique CFG partagée, hauteur variable). Collisions
3D profondeur+latéral+vertical ; les obstacles volants se sautent ou
s'esquivent. Partagé avec le 2D : époques, difficulté, cycle jour/nuit
(obstacles nocturnes compris), anachronismes, records, portail. Succès
« Pilote du paradoxe » (800 m en 3D). · **RÉSOLUTION réglable** dans les
OPTIONS (AUTO / 1080p / 720p / 540p) : plafonne la définition interne du
canvas (dpr) pour gagner en fluidité sur petite machine, effet immédiat,
persisté. · **QUITTER** au menu principal (8 entrées désormais, + COURSE
3D) : sauvegarde puis `nw.Window.get().close()` (replis navigateur) —
plus besoin d'Alt+F4. · Les 5 styles graphiques v1.4 sont TOUS conservés
(le client a annulé leur suppression) et fonctionnent aussi en 3D. Note
technique : le client avait d'abord demandé la suppression réalisme/photo
— annulé le 21/12 (« laisse les modes réalisme et photo-réalisme…
choisir la résolution à la place »). Correctif de dev notable : attention
au signe de l'axe — `alt` est une altitude (haut positif) alors que
`vy` suit la convention écran (négatif = monte). Cahier détaillé :
`docs/TACHES-v1.5.md` (T0→T5 ✔).

## ✅ v1.4.0 livrée (20/12/2026)
**Refonte TOTALE des 5 styles graphiques** — le style n'est plus un filtre
d'écran mais un système de MATÉRIAUX au niveau des primitives de dessin
(`game/js/art_styles.js` : `MAT.shape`/`MAT.trait` appelés par toutes les
formes `Art.*`) : réalisme = contours supprimés + modelé clippé + ombres de
contact + écailles du dino + ciels/sols/décors atmosphériques ; pixel art =
posterisation 4 niveaux + bandes tramées + nuages en blocs ; enfant =
recolorage feutres des décors + traits doubles qui tremblent + dino chibi +
soleil souriant + obstacles qui bougent comme un dessin animé ; photo =
peinture + bloom/grain/flou avec dino maintenu lisible. Pipeline restructuré :
monde → post-traitement → interface NETTE. **Correctifs de plantage** :
rayons d'hélices négatifs (drone_colis époque 8, drone_surveillance époque 9),
`const` manquant (distributeur2061), garde-fous `Art.ell`/`glow`/`rrp` et
filet try/catch par obstacle — plus aucun dessin ne peut figer la boucle.
Perf rendu logiciel 1080p : 60/60/60/48/60 FPS par style. 4 itérations de
revue visuelle VLM (verdict final : « les 5 directions se distinguent
clairement »). Cahier détaillé : `docs/TACHES-v1.4.md` (T0→T4 ✔).

## ✅ v1.3.0 livrée (20/12/2026)
**Cycle jour/nuit progressif** (96 s, crépuscule/aube en fondu, lune,
étoiles, lucioles, option DYNAMIQUE/JOUR FIXE/NUIT FIXE) · **obstacles
nocturnes différents par époque** (17 dessins, `game/js/art_nuit.js`,
pool pondéré) · **5 styles graphiques** (CARTOON, PIXEL ART, RÉALISME,
PHOTO-RÉALISME, DESSIN D'ENFANT — calques pré-rendus, passe sprite
volumétrique du dino) · succès « Chauve-souris d'or » · correctif dpr
(écrans 125 %/150 %) · perf : plus aucun `ctx.filter` (39-57 FPS en
rendu logiciel sans GPU, 60 sur GPU). Cahier détaillé :
`docs/TACHES-v1.3.md` (T0→T5 tous ✔).

## Le projet en 30 secondes
Jeu **Windows autonome** (10/11 ×64, zéro dépendance) inspiré du dinosaure de
Chrome : plein écran, cartoon flat en couleurs, **une seule touche (ESPACE)**,
**saut à hauteur variable** (v1.2 : appui court = petit bond, appui long =
grand saut, étincelles de charge), **6 dinosaures adoptables** (v1.2 : REX,
PIROLETTE, BLUB, CARAMEL, MENTHE, NOUGAT), **10 tableaux-décors** qui
s'enrichissent (Préhistoire → Égypte → Rome → Moyen Âge → Far West → Usines →
Années Néon → Époque actuelle → Futur 2199 → Royaume magique), **pouvoirs
bonus** (ailes, feu, cornes, transformation en licorne volante, sablier),
humour et anachronismes, **difficulté réglable BALADE / NORMAL / SPORTIF /
FURIE** (v1.1 : espacement des obstacles de ~1,5 s à ~0,6 s), **vitesse
réglable ×0,5 → ×1,5**, progression et records sauvegardés. Livré en
**installateur** + **portable**. 60 FPS vérifiés en 1080p.
Pile : NW.js v0.122.0 (Chromium) + NSIS 3.13 ; tout le graphisme et le son
sont générés par le jeu (aucun asset externe hormis 2 polices).

## RÈGLE PERMANENTE — synchronisation systématique
**Toute modification du projet (code, docs, livrables) est synchronisée
immédiatement après la livraison, sans attendre la fin de la session.**
Un seul geste, à la fin de chaque tâche :

    bash scripts/sync_remotes.sh

Le script est idempotent (n'envoie que ce qui a changé ; empreintes dans
`download/.sync-etat.json`) et :
1. pousse `main` + étiquettes vers GitHub ;
2. met à jour le miroir Drive : bundle `dinochrono-miroir.git` + archive
   `dinochrono-source-vX.zip` dans « Dinochrono - Miroir Git », et
   `docs/REPRISE.md` à la racine du dossier projet Drive ;
3. téléverse les livrables modifiés (exe, LISEZMOI) dans
   « Dinochrono - Livrables vX ».

Chaque nouvelle version étiquetée reçoit aussi une **release GitHub** avec les
exe et leurs empreintes SHA-256.

**v1.6.2 : PLUS AUCUN CRON.** L'ancien contrôle automatique quotidien (21 h)
a été supprimé à la demande du client — la sauvegarde est SYSTÉMATIQUE,
immédiate après CHAQUE tâche, et rien ne dépend plus d'un passage programmé.
Si le bac à sable est recyclé et que `dinochrono-repo/` manque : le
restaurer depuis le bundle miroir (`git clone
download/dinochrono-miroir.git dinochrono-repo` — historique complet +
étiquettes), puis `git remote set-url origin
https://github.com/alexisfrlopez-debug/dinochrono.git`.

## RÈGLE PERMANENTE — dossier « Instructions » du Drive (avant chaque tâche)
**AVANT CHAQUE TÂCHE, consulter le dossier « Instructions » du Drive :**
https://drive.google.com/drive/folders/1awd0zXpm3w12vtjtZ2xRVl21nt7WJdg0
Le client y dépose des instructions à exécuter. Règles énoncées par le
fichier permanent « Ne pas archiver ce fichier.txt » (22/12/2026) :
1. **Exécuter** les instructions présentes dans ce dossier.
2. Fichiers d'instruction **archivés une fois exécutés** (dossier ARCHIVE
   du Drive) — **SAUF « Ne pas archiver ce fichier.txt »**, permanent,
   jamais archivé.
3. **À chaque nouvelle livraison, archiver les anciennes versions**
   (dossier « Dinochrono - Livrables vX », zip source, TACHES-vX.md) :
   la racine du Drive ne garde que le courant. Script :
   `scripts/nettoyage_drive.py` (listes à enrichir à chaque livraison).
État des instructions (vérifié 29/12/2026 avant la v1.15.8 — AUCUNE en attente) :
- **AUCUNE instruction en attente** — le dossier ne contient que le
  fichier permanent « Ne pas archiver ce fichier.txt ». (Historique :
  « 1.txt » traitée en v1.13.2, « 2.txt » traitée en v1.13.3, toutes
  deux archivées dans ARCHIVE/« Instructions exécutées ».)

## Où tout se trouve
### GitHub (code source + releases)
- Dépôt (privé) : https://github.com/alexisfrlopez-debug/dinochrono
- Releases (exe + LISEZMOI + empreintes SHA-256) :
  - **v1.15.8 (filet anti-plantage + journal d'incidents — DERNIÈRE)** :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.15.8
  - v1.15.5 (la 3D entre dans la matière : piste/terrain/murets/décors 3D texturés, bonus « pouvoir magique » (nouvelle tuile MAGIE), étoiles de gag lisibles, 2 frames de dos 3D régénérées — DERNIÈRE)** :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.15.5
  - v1.13.4 (scanlines retirées du photo animé ; brume derrière tous les décors — fin du « calque ligne d'horizon » sur les volcans ; bulles de parade à fond plat haut contraste + étagement) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.13.4
  - v1.13.3 (grain argentique retiré du photo animé + polices des bulles agrandies) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.13.3
  - v1.13.2 (ligne d'horizon derrière les décors + animations ancrées au sol) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.13.2
  - v1.13.1 (couleurs intactes après défaite + gags orientés dans le sens du déplacement) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.13.1
  - v1.6.2 (3D : cause racine des obstacles sur les murets corrigée + zones de décor densifiées ; PHOTO ANIMÉ : contours des polices + même dino photo teinté menu/jeu) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.6.2
  - v1.6.1 (murets + grands décors hors piste en 3D ; correctifs PHOTO ANIMÉ) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.6.1
  - v1.6.0 (6e style graphique « PHOTO ANIMÉ » + correctif installateur) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.6.0
  - v1.5.3 (correctif : le mode 3D est conservé après une défaite) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.5.3
  - v1.5.2 (correctifs course infinie + perspective 3D) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.5.2
  - v1.5.0 (course 3D + résolution réglable + bouton QUITTER) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.5.0
  - v1.4.0 (refonte totale des styles + correctifs plantage) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.4.0
  - v1.3.0 (cycle jour/nuit + 5 styles graphiques) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.3.0
  - v1.2.0 (saut variable + 6 dinosaures) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.2.0
  - **v1.1.0** (difficulté réglable — sans exe, voir v1.2.0) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.1.0
  - **v1.0.0** (livraison initiale) :
    https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.0.0
- Clonage : `git clone https://github.com/alexisfrlopez-debug/dinochrono.git`
  (PAT GitHub classique 40 car. → bac à sable : `/home/z/my-project/upload/token_git.txt`)
- Branche `main`, étiquette `v1.0.0`.

### Google Drive
- Dossier projet (contient tout) :
  https://drive.google.com/drive/folders/1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74
- **Racine = uniquement le nécessaire à la suite** (nettoyage 22/12/2026,
  règle du dossier « Instructions » ci-dessus) :
  - **Livrables v1.15.8** (2 exe + LISEZMOI + exes-v1.15.8.sha256 — DERNIÈRE) : dossier
    « Dinochrono - Livrables v1.15.8 » à la racine du dossier projet Drive :
    https://drive.google.com/drive/folders/1qNpCnfBOJZ3pdepTpD2nmRNfPWg_Nu1R
    (Portable 173 126 989 o — bb81a4d7…1096a ; Installateur 173 350 450 o — 0ae043a6…6bcd)
  - **Miroir Git** :
    https://drive.google.com/drive/folders/1r61byfrFNmuK3Eb-tfhKuMnKpvW0bp6X
    - `dinochrono-miroir.git` : **bundle git complet** (historique + étiquettes),
      clonable directement : `git clone dinochrono-miroir.git dinochrono`
    - `dinochrono-source-v1.15.8.zip` : archive de la source telle que livrée
  - **Tokens** (identifiants — jamais commités ; `LE-GESTE-UNIQUE.html`
    sert à renouveler les jetons OAuth)
  - **Instructions** (règle permanente ci-dessus) :
    https://drive.google.com/drive/folders/1awd0zXpm3w12vtjtZ2xRVl21nt7WJdg0
  - `REPRISE.md` (ce fichier, mis à jour par le script de synchronisation)
    et `TACHES-v1.15.8.md` (TACHES courant)
- **ARCHIVE** (tout le reste — nettoyage du 22/12/2026) :
  https://drive.google.com/drive/folders/1YYn8cKeAP3LmPiGuDaSCJzBcp911YKgZ
  Sous-dossiers : « Livrables » (16 anciens dossiers v1.0 → v1.13.0),
  « TACHES » (13 anciens TACHES-vX.md), « Sources » (15 anciens zip source,
  v1.2.0 → v1.13.0) ; à la racine d'ARCHIVE : `sonde-jetable-labo.txt`.
  À CHAQUE nouvelle livraison, la version remplacée rejoint ARCHIVE
  (script `scripts/nettoyage_drive.py`).
- Accès programmatique :
  - **Uploads : OAuth utilisateur** — `scripts/drive_upload_utilisateur.py`
    (upload résumable, sans limite de taille). Les comptes de service n'ont
    plus de quota de stockage Google (« Service Accounts do not have storage
    quota ») : l'upload via la clé de service échoue en 403. Le refresh token
    de l'utilisateur vit dans le dossier « Tokens » du Drive (copie locale :
    `/home/z/my-project/upload/oauth_token_relais.json`, jamais commité) ;
    les fichiers appartiennent au compte utilisateur (quota 200 Go).
  - **Dossiers / lecture : clé de service** dans
    `/home/z/my-project/upload/physichong-4b3b7222b48c.json` (création de
    dossiers, listing, lecture) : `scripts/drive_test.py`.

### Bac à sable (`/home/z/my-project/` ≡ `/home/z/projects/Jeu-Dino/` — même dossier vu par deux points de montage depuis la v1.15.8)
```
(Le 21/12 18:59, le bac à sable a été réagencé : tout vit désormais à la
RACINE — dinochrono-repo/ est vide et le .git de la racine EST le dépôt du
projet (historique complet + étiquettes v1.0→v1.9). Correctif du 22/12 :
racine remise en état canonique v1.9.0 + commit du correctif.)
game/              ← code du jeu (v1.9.0)
build/             ← scripts de packaging + app_nw (runtime NW.js COMPLET
                      avec nw.dll 333 043 200 octets — à vérifier avant tout
                      build) + exes compilés (régénérables)
scripts/           ← tests (shot.py, perf.py, test_*.py) + outils Drive
                      (drive_*.py) + sync_remotes.sh (LA synchro systématique)
docs/              ← REPRISE.md + TACHES-v1.x.md
tools/             ← NSIS extrait (régénérable) + makensis.sh
download/          ← livrables (2 exe + LISEZMOI + zip source + bundle miroir)
upload/            ← IDENTIFIANTS — jamais commités (exclus par .gitignore)
```

## Reprendre en 5 minutes (nouvelle session)
1. **Récupérer le code** (3 options) :
   - GitHub : `git clone https://github.com/alexisfrlopez-debug/dinochrono.git`
   - Bundle Drive : `git clone dinochrono-miroir.git dinochrono`
   - Zip Drive : dézipper `dinochrono-source-v1.2.0.zip`
2. **Reconstruire l'environnement** : `bash build/setup-env.sh`
   (NSIS local sans sudo, NW.js v0.122.0 win-x64, polices Luckiest Guy +
   Baloo 2, libs Python)
3. **Lancer / tester** :
   `python3 scripts/shot.py --url "file://$PWD/game/index.html" --out /tmp/t.png`
   puis ouvrir /tmp/t.png. Paramètres d'URL : `?era=0..9` ·
   `?etat=titre|menu|niveaux|options|succes|aide` · `?bot=1` (autopilote) ·
   `?dieu=1` (invincible) · `?pouvoir=licorne|feu|ailes|cornes|sablier` ·
   `?dist=2000` · `?vitesse=1.5`. FPS : `python3 scripts/perf.py "…"` (attendu : 60).
   Tests fonctionnels (doivent tous finir par « TOUS LES TESTS PASSENT ») :
   `test_nav_difficulte.py` (difficulté + persistance), `test_difficulte.py`
   (espacement mesuré), `test_dinos.py` (6 dinosaures), `test_saut.py` (saut
   variable)
4. **Compiler** : `bash build/compiler.sh` → `download/Dinochrono-{Portable,Installateur}.exe`
5. **Publier / synchroniser (RÈGLE PERMANENTE)** :
   `bash scripts/sync_remotes.sh` — GitHub (main + étiquettes), miroir Drive,
   livrables Drive. À chaque nouvelle étiquette vX.Y.0, créer en plus la
   release GitHub avec les exe + empreintes (API : POST
   /repos/alexisfrlopez-debug/dinochrono/releases puis uploads.github.com/…).
   Les identifiants sont dans upload/ du bac à sable — jamais commités.

## Architecture du jeu (game/js/)
| Fichier | Rôle |
|---|---|
| `journal.js` | v1.15.8 **JOURNAL D'INCIDENTS** : `erreurs.log` à côté de la sauvegarde (NW.js) — chaque erreur interceptée avec sa pile et l'état complet du jeu, jalons de progression (départ, portail apparu, franchi) ; la boucle principale (main.js `boucle`) est sous filet : image sautée, tempête → menu, écran d'incident |
| `util.js` | maths, constantes CFG (physique du saut), difficultés DIFFICULTES (BALADE/NORMAL/SPORTIF/FURIE × espacement), sauvegarde (localStorage + `sauvegarde.json` à côté de l'exe), debug DBG |
| `audio.js` | WebAudio synthétisé : effets + séquenceur musical 16 pas (un thème par époque) |
| `art_core.js` | primitives cartoon, dino + licorne (`Char.draw`), items bonus, logo, portail |
| `eras.js` | **DONNÉES des 10 époques** : palettes, obstacles + blagues, airs, anachronismes, morts, musique, distance objectif — LE fichier à éditer pour ajouter une époque |
| `art_eras_a.js` / `art_eras_b.js` | décors parallaxe + dessins d'obstacles par époque (`EraArt.dessine`) |
| `entities.js` | particules, textes flottants, boules de feu, étiquettes humour, collisions pardonnantes |
| `game.js` | cœur : machine à états, physique, saut variable, générateur d'obstacles (espacement × difficulté), pouvoirs, progression, mode infini, bot de test — aiguille vers M3D quand `mode3d` |
| `gags.js` | v1.10 **GAGS d'arrière-plan** (course infinie, 2D+3D) + v1.11 **GAGS NOCTURNES** (`GAGS.nuit`, 10 scènes d'époque + `nuitPartage` : livraison de chauves-souris, convoi d'OVNIS — sélection `_liste` dès `nuit > 0,5`) |
| `secrets.js` | v1.11 **MOTS CACHÉS** : 6 panneaux peints au lointain de la course infinie → débloquent les 6 CODES DÉCO du menu « cheat » (pose/détection 2D+3D, `Save.data.mots`) |
| `boss.js` | v1.11 **BOSS DE FIN D'ÉPOQUE** : gardien couronné géant (dernier `vusList`) à 260 m de chaque frontière — parades personnalisées par le journal, survie = +75 + succès |
| `partage.js` | v1.11 **PARTAGE DE RECORD** : touche S en fin de course infinie → carte PNG 1080 (distance + style + dino) — téléchargement navigateur / `captures/` NW.js |
| `mode3d.js` | **v1.5 COURSE 3D** : projection perspective, piste à bandes, billboards (obstacles/items/portail/dino), caméras 1re/3e pers. (V), latéral ←/→, collisions 3D, bot 3D |
| `ui.js` | écrans + menus 1 bouton (appui court = naviguer, maintien 0,42 s = valider), HUD, bandeaux, écran MON DINO |
| `main.js` | boucle + entrées (ESPACE, P pause, Échap, F11, souris) |

## Réglages clés
- Saut : `CFG` dans `util.js` (GRAVITE 3600, SAUT -1215, maintien max 0,275 s,
  coyote 0,09 s, tampon 0,12 s)
- Durée des tableaux : `dist` dans `eras.js` (2400 → 4920 m) ; vitesse de base :
  `vitesseCourante()` dans `game.js` (400 + 30 par tableau, rampe 0,78 → 1,
  ×0,55 sous sablier)
- Musiques : bpm / gamme / ondes dans `eras.js`, séquenceur dans `audio.js`
- Sauvegarde : `Save` dans `util.js` ; option « Amnésie temporelle » pour tout effacer

## Recette : ajouter une époque
1. `eras.js` : nouvelle entrée complète (id, nom, nomCourt, pal, obstacles,
   airs, anachros, morts, musique, dist).
2. `art_eras_a.js` ou `art_eras_b.js` : peintre `PeintresEpoques.<id>`
   (fonctions loin/mi/sol) + dessins d'obstacles correspondants.
3. `game.js` : ajouter l'id dans `ambType` (feuilles/sable/fumee/etoiles/pluie).
4. `ui.js` : adapter `rNiveaux` si plus de 10 cartes (grille 5 colonnes).

## Idées de suite (non faites)
Époques pirates / océan / espace · deuxième joueur ·
thèmes de couleur · mise à jour automatique.
(boss de fin d'époque et traduction EN : FAITS — v1.11 / v1.7)

## Confidentialité
Jeton GitHub, clé de service Drive et secret OAuth vivent dans
`/home/z/my-project/upload/` et sont **exclus par .gitignore** — vérifié :
aucun identifiant n'est commité, ni dans le dépôt GitHub ni dans le bundle
du Drive. Le dépôt GitHub est privé.
