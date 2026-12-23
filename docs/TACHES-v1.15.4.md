# DINOCHRONO v1.15.4 — Retour client : « en mode graphique photo animée, les textures réalistes n'ont pas encore été appliquées partout, et certaines textures ne correspondent pas à l'objet sur lequel elles sont appliquées. Vérifie et corrige tout »

## Diagnostic (audit code + contrôle vision indépendant des 10 époques + sonde des 21 tuiles)

1. **6 tuiles de matière ne ressemblaient pas à leur matière** (contrôle vision tuile par tuile) : dunes→« sable fin moucheté » (pas du grès strié), metal→« bois froissé » (pas de l'acier), or→« tissu lin/jute », papyrus→« tartan à rayures », os→« boue asséchée craquelée », verre→« papier de verre ».
2. **~40 peintres d'obstacles sans aucune annotation de matière** (ptérodactyle, ibis, lion, aigle, vautour, colonnes, obélisques, amphores, pigeon, gâteau, licorne, papillon, voiture de ville, les 13 portraits DE FACE de la course 3D, les 9 animaux nocturnes) — ils restaient en aplats.
3. **~140 `ctx.fillStyle` directs** dans les couches de décor (sol des 10 époques, palmiers, felouque, colisée, statue, cactus du far-west, crâne de vache, engrenage, disquette, abribus, borne holo, berlingots, sucettes, tour original…) qui court-circuitaient la texture.
4. **Le soleil était un aplat** (aucune tuile) alors que la lune avait reçu sa régolithe en v1.15.3.
5. **Deux défauts de rendu** : (a) `EraArt.remplir` ne relevait PAS les teintes sombres (< 96/255) contrairement à `MAT.shape` → les tours néon/cyberpunk sortaient du multiply presque noires : le grain disparaissait ; (b) le multiply + la posterisation du style écrasaient le grain des grandes façades.
6. Aqueduc romain et arche brisée tracés en TRAITS nus (`ctx.stroke`) : la matière ne pouvait pas s'appliquer.

## Corrections v1.15.4

- **7 tuiles régénérées par image-generation** (photos réelles grayscale 1024², recadrage 512², recentrage gris moyen, tuilage miroir, raccord mesuré 0.00) : dunes (grès strié), metal (acier brossé riveté), or (métal poli martelé), papyrus (papyrus ancien), os (os poreux blanchi), verre (verre dépoli), **soleil (NOUVEAU : photosphère granuleuse)**. Toutes validées par contrôle vision (« ressemble à … » conforme).
- **Soleil texturé en st 5** (game.js) : disque clippé photosphère + liseré chromosphérique, comme la lune v1.15.3 ; les autres styles gardent l'aplat. Le soleil RÉTRO des Années Néon reçoit la même photosphère sous son dégradé.
- **~60 peintres annotés** : rocher→pierre, ptéro/ibis/aigle/vautour/pigeon/papillon→plume, colonne/obélisque/colonne_rompue→pierre, amphores→terre cuite, lion→plume (crinière), barricade→bois, gâteau→cristal (glaçage), nuage-mouton→plume (laine), licorne→cristal, voiture de ville→métal, abribus→métal+verre, bouche d'incendie→fonte, disquette→plastique, berlingots/sucettes→cristal, statue→marbre, blocs égyptiens→pierre, animaux nocturnes (raptor, loup, coyote, rat, chat, bandit, scorpion)→cuir, chauve-souris/chouette→plume, portraits DE FACE → mêmes matières que les profils.
- **Couches de décor routées par EraArt.remplir** : sol des 10 époques (herbe/prairie, sable/dunes, pierre/dalles romaines, pavés d'usine, béton ville/néon/cyberpunk, herbe magique), palmiers (feuillage+bois), felouque (bois+tissu), volcans→terre craquelée (fissures contrastées lisibles après posterisation) + cratère→photosphère en fusion, colisée→pierre, aqueduc→piles et arcs REMPLIS de pierre (avant : traits nus), arche brisée→piles remplies, cactus du far-west→cactus, crâne de vache→os, meule→terre, engrenage→métal, abribus/bornes→métal+verre, era original→pierre/grès/cactus.
- **Relevage des teintes sombres porté dans EraArt.remplir** (même règle que MAT.shape st 5) : les tours néon #1A0E3E et cyberpunk #0A1428 gardent leur grain visibles la nuit urbaine.
- **Contraste de matière dans Photos.texture** : étirement léger (clairs +35 % au-dessus du gris / sombres −18 %) APRÈS multiply, protégé try/catch (canvas tainted file://) — le grain survit à la posterisation sur les grandes surfaces.
- **Ville : alternance brique/béton PAR IMMEUBLE** (i%3) — une même tuile répétée sur 14 façades se lisait comme du papier peint.

## Preuves

- test_v1154 (34 contrôles) : **VERT** sur v1.15.4.
- Captures st 5 des 10 époques jour + 2 nuits : 0 erreur JS ; aplats mesurés (blocs σ<3) : era1 [1,0], era4 [0,1], era5 [1,0], era7 [0,0], era8 [1,1], era9 [0,1] — les seuls restants sont le ciel photo lissé et le bandeau UI (faux positifs attendus).
- Contrôle vision par époque : era0 OUI, era1 OUI, era2 OUI (aqueduc corrigé), era3 OUI, era4 OUI, era5 OUI, era8 OUI, era9 OUI, era6 OUI après correctifs (tours « grain béton visible » confirmé de près), era7 : grain mesuré σ 23–36 mais verdict vision mitigé (la grille régulière de fenêtres est lue comme un « motif répétitif » — le grain est bien présent au pixel).
- Exes : VERSIONINFO 1.15.4.0, 22 tuiles embarquées (21 + soleil), Portable 173 065 198 o (156abfc1…cdc71), Installateur 173 289 670 o (4271f713…21b8).

Version 1.15.4.0 (package.json, NSI). Les 5 autres styles graphiques sont strictement inchangés (annotations matières inactives hors st 5).
