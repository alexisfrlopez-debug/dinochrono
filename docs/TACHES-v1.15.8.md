# DINOCHRONO v1.15.8 — Retour client : « le jeu plante en version 3D, tableau western, quand on arrive au portail de fin de tableau »

## Diagnostic

**Le plantage n'a PAS été reproduit** — plus de 220 courses automatisées du
tableau Far West en 3D jusqu'au portail, puis passage au tableau suivant,
**0 erreur JavaScript** :
- les 7 modes graphiques, avec saut de distance et en parcours réel complet ;
- caméra 1re/3e personne (y compris bascule V pendant l'approche), cycle
  dynamique / jour fixe / nuit fixe / nuit forcée / crépuscule, et les 14
  phases du cycle de 96 s placées sur le franchissement (l'horloge jour/nuit
  avance en temps de jeu, la distance au portail dépend de l'échelle d'écran :
  on arrive à l'aube en 720p, de nuit en 1440p, le jour en 1080p) ;
- vitesse ×0,5/×1,×1,5, accélération, 4 difficultés ; les 5 pouvoirs déclenchés
  À L'APPROCHE du portail (et tous ensemble) ;
- résolution interne AUTO/1080p/720p/540p, 6 tailles de fenêtre (800×600 →
  2560×1440, 4/3 compris), devicePixelRatio 1 à 2 (mise à l'échelle Windows) ;
- 6 espèces de dino, codes déco (grosse tête, lunettes, melon, géant, minus,
  boîte de nuit), FR/EN ;
- entrées HUMAINES simulées (flèches aléatoires, ESPACE tenu au franchissement) ;
- 5 tableaux 3D enchaînés (fuite mémoire : tas JS stable) ; redimensionnement
  / F11 / pause pendant l'approche et sur la carte ; course infinie 3D
  (frontière du Far West avec gardien, portail final et cinématique) ;
- le VRAI runtime de l'exe : NW.js v0.122.0 sous Xvfb, package.json de build,
  dpr 1,5, sauvegarde fichier réelle ;
- fuzz de 60 configurations aléatoires croisées : 60/60 franchies sans erreur.

**La cause STRUCTURELLE, elle, est certaine** : la boucle principale
(`boucle` de main.js) n'avait **AUCUN filet**. Une seule exception dans une
seule image — un peintre, une image, un effet sonore, une valeur non finie
dans `arcTo`/`arc`/`createRadialGradient` — empêchait le `requestAnimationFrame`
suivant : **le jeu se figeait DÉFINITIVEMENT, sans message ni trace**. Et le
portail de fin 3D était, avec les bonus et l'acteur, **le seul tracé du rendu 3D
sans try/catch** (obstacles et grands décors en avaient) — appelé exactément au
moment que décrit le client. `finNiveau()` posait aussi la musique, le carillon
et les succès AVANT l'état et la sauvegarde : un incident dans l'un d'eux
laissait la partie « en jouant » les pieds dans le portail, l'exception
relancée à chaque image.

## Corrections v1.15.8

1. **FILET ANTI-PLANTAGE (main.js)** — l'image suivante est demandée AVANT le
   travail : la boucle ne peut plus mourir d'une exception. L'image fautive est
   sautée ; l'état du canvas est remis à zéro (save() non rendus, alpha, filtre,
   composition, ombres, police) ; un bandeau prévient le joueur. **Tempête**
   (≥ 24 erreurs en moins de 2 s : la scène elle-même est corrompue) → retour
   propre au menu de sécurité. Erreur **permanente** (elle survit au retour) →
   les répétitions sont condensées dans le journal (1 ligne pour 25) et un
   **ÉCRAN D'INCIDENT** peint en dessin brut, sans un seul peintre du jeu,
   explique le fichier et laisse ESPACE (ou clic) retenter. Le démarrage est
   protégé lui aussi.
2. **JOURNAL D'INCIDENTS — NOUVEAU MODULE `game/js/journal.js`** —
   `erreurs.log` à côté de `sauvegarde.json` sous NW.js — ou dans le dossier
   de données de l'application quand le dossier de l'exe n'est pas accessible
   en écriture (installateur → Program Files, compte standard ; le chemin est
   affiché sur l'écran d'incident) — (miroir localStorage ailleurs, 60 entrées) : en-tête de session (version, NW.js/Chromium, agent,
   écran CSS, dpr, **carte graphique** sondée en WebGL) ; chaque erreur avec sa
   pile et **l'état COMPLET du jeu** : mode 3D, tableau/époque, distance, portail,
   nuit, style, caméra, dino (espèce, latéral, altitude, vol), options (vitesse,
   difficulté, cycle, résolution, plein écran, langue), codes actifs, dpr,
   canvas, numéro d'image. **Marqueurs** de progression : démarrage, départ,
   portail apparu (2D/3D), **portail franchi**, portail final — si le processus
   meurt SANS exception JavaScript (plantage graphique), la dernière ligne dit
   exactement où. Toute méthode du journal est inerte en cas de problème.
3. **FIN DE TABLEAU DÉNOUÉE D'ABORD (`finNiveau`)** — points, record, état et
   sauvegarde posés AVANT les habillages ; musique, carillon, ambiance et
   succès chacun isolé et journalisé : plus rien ne peut laisser la partie en
   suspens dans le portail.
4. **FILETS DE RENDU 3D (mode3d.js)** — le portail, les bonus et l'acteur sont
   sous filet (repli vectoriel pour le dino) ; les filets existants des
   obstacles et des grands décors consignent AUSSI dans le journal.
5. **GARDES** — particules (`arc` sous garde finie), rectangle arrondi
   (`arcTo` avec dimension non finie : dégradé au lieu d'exception), promesses
   Fullscreen rattrapées (F11 sur onglet non actif levait un rejet non intercepté).
6. Versions 1.15.8.0 (package.json, NSIS ×2, pied de menu), LISEZMOI ×2
   (la copie de build était restée à 1.15.6), README ×2.

## Preuves

- **test_v1158 (46 contrôles)** : VERT sur v1.15.8 — **ROUGE sur v1.15.7
  (40 échecs, 7 OK : la non-régression seule passe)**. Les contrôles runtime
  injectent des exceptions VOLONTAIRES au portail 3D du Far West : portail qui
  lève à chaque image (v1.15.8 : la course va jusqu'à la carte, 1 FILET consigné
  ; v1.15.7 : **le jeu reste figé en « joue », au portail** — T2.1), erreur
  ponctuelle (images 673 → 736, incident compté, alpha du canvas remis à 1,
  bandeau affiché, contexte journalisé : mode 3D, tableau 5, farwest, dpr,
  espèce, options), tempête (menu de sécurité, journal condensé « répétée ×25 »,
  écran d'incident peint au pixel 20,14,38, ESPACE reprend la partie).
- **erreurs.log vérifié DANS LE VRAI RUNTIME NW.js** (Linux v0.122.0 sous
  Xvfb, package.json de build) : en-tête (NW.js 0.122.0 / Chromium 159, écran,
  dpr 1,5, canvas 1920×1080), jalons départ → portail apparu → franchi, et le
  FILET avec sa pile et l'état du jeu.
- **Non-régression** : portail 3D du Far West franchi sans erreur dans les 7
  styles avec lancement du tableau suivant (usines) ; 2D ; carillon de fin qui
  lève (carte quand même, journalisé) ; F11 sans rejet. RÉGRESSION : voir
  ci-dessous.

## Régression

`scripts/regression_v1158.sh` : **29 SUITES TOUT OK, aucun recalage nécessaire** (v1158, v1157, v1156, v1155, v1154, v1152, v1151, v1150, v1135, v1134, v1133, v1132, v1131, v113, v112, v111, v110, v19, v17, v15, styles_v14, styles_v16, dinos, nav_difficulte, antiplantage, saut, i18n, rejouer_3d, difficulte) — aucune erreur JS ; liens de compatibilité créés pour les suites historiques (`/home/z/my-project/work/gitrepo` → le dépôt).

EXES 1.15.8.0 COMPILÉS (environnement reconstruit : NSIS 3.13 + NW.js v0.122.0 win-x64, nw.dll 333 043 200 o — règle v1.9) : VERSIONINFO vérifié DANS les deux binaires, journal.js/main.js embarqués byte-à-byte ; Portable 173 126 989 o (SHA-256 bb81a4d79c288fd9cbca56f20f83075d2500123d35b60812293c5f8c15c1096a) + Installateur 173 350 450 o (SHA-256 0ae043a6eaa4a8edad7c51c475f25a9071362fad9a042d16001e6fdc65366bcd).

Version 1.15.8.0 (package.json, NSI ×2, LISEZMOI ×2, README ×2). Aucun réglage
de gameplay, aucune silhouette et aucun son ne changent : seuls le filet, le
journal et la fin de tableau sont concernés.

## À lire avant le prochain signalement

Si le jeu s'arrête encore chez le client : **envoyer `erreurs.log`** (dossier
du jeu en portable, dossier d'installation sinon) — il contient la pile, l'état
exact du jeu au moment de l'incident et la carte graphique ; et préciser le mode
graphique, la caméra (V), la résolution de l'écran et son zoom Windows.
