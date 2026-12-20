# DINOCHRONO v1.5 — Cahier des tâches

> **Consigné le 21/12/2026 AVANT exécution (règle permanente du client), pour
> reprise possible en cas de problème ou de recyclage du bac à sable.**
> État initial : v1.4.0 livrée et synchronisée (GitHub + Drive à jour,
> dossier « Livrables v1.4 »).

## Demandes client (texte original)
> « j'ai testé les différents modes graphiques, je pense qu'on peut supprimer
> le mode réalisme et photo-réalisme qui ont peu d'intérêt. »
> *(ANNULÉ LE 21/12/2026 :)* « en fait laisse les modes réalisme et
> photo-réalisme, finalement ils ont un intérêt, faudrait juste que je puisse
> choisir la résolution dans les options selon la configuration de
> l'ordinateur. continue les autres demandes »
>
> « Il manque dans le menu principal un bouton pour quitter le jeu (obligé
> de faire alt+f4 actuellement) »
>
> « J'aimerais un mode de jeu supplémentaire, en 3D ou pseudo 3D, avec un
> choix de vue 1ère personne et 3eme personne, les obstacles arrivant de
> face, et des controles supplémentaires (flêche gauche et droite) pour
> déplacer le dinosaure à gauche et à droite, en plus du saut, pour éviter
> les obstacles »

## Règle permanente (rappel)
`bash scripts/sync_remotes.sh` après **chaque** tâche terminée.
Ce fichier est poussé sur le Drive (racine du dossier projet) dès sa
rédaction, AVANT toute implémentation.

## Décisions de conception (consignées avant exécution)
- **Styles :** les 5 styles (CARTOON, PIXEL ART, RÉALISME, PHOTO-RÉALISME,
  DESSIN D'ENFANT) sont TOUS conservés — le client a annulé la suppression.
- **Résolution :** nouvelle option dans le menu OPTIONS — AUTO (native),
  1080p, 720p, 540p. La résolution plafonne la définition du canvas interne
  (dpr recalculé, l'image est étirée plein écran) : à baisser sur machine
  peu puissante pour gagner en fluidité. L'option est répétitive (maintien)
  et prend effet immédiatement (redimensionnement à chaud).
- **Quitter :** entrée QUITTER dans le menu principal → sauvegarde puis
  fermeture propre (`nw.Window.get().close()` sous NW.js, replis
  `nw.App.quit()` / `window.close()` dans un navigateur).
- **Mode 3D :** pseudo-3D « route en perspective + billboards » sur le même
  canvas 2D — aucune dépendance, rendu logiciel fluide :
  - projection perspective maison (focale, caméra reculée derrière/au-dessus
    du dino) ; les ~80 obstacles existants des 10 époques sont réutilisés
    comme billboards (aucun dessin à refaire), idem items et portail ;
  - contrôles : ESPACE = saut (physique identique, hauteur variable),
    **flèches ←/→ = déplacement latéral continu** borné à la piste,
    P pause, Échap menu, **V = bascule caméra 1re/3e personne** ;
  - caméra 3e personne : poursuite derrière/au-dessus du dino, décalage
    latéral amorti ; caméra 1re personne : dans la tête du dino, suit les
    sauts (tangage léger) ;
  - les 10 tableaux, la difficulté, le cycle jour/nuit (obstacles
    nocturnes compris), les anachronismes, la progression et les records
    sont PARTAGÉS avec le mode classique ;
  - bonus en 3D : pièces, sablier, cornes, feu (boules vers l'avant) ;
    ailes et licorne ne tombent pas en 3D (v1.5) ;
  - entrée « COURSE 3D » au menu principal (même aventure/portée que
    JOUER, en 3D) ; bot 3D pour les tests automatiques ; succès
    « Pilote du paradoxe » (800 m en 3D).

## Tâches

### T0 — Consignation + sync initiale ⏳
- [x] Rédiger `docs/TACHES-v1.5.md` (ce fichier)
- [x] Mettre à jour `scripts/sync_remotes.sh` pour v1.5 (dossier Livrables
      v1.5, zip source v1.5.0, ce cahier)
- [x] Commit + `bash scripts/sync_remotes.sh git` + `miroir`
      (GitHub + Drive racine, AVANT toute implémentation)

### T1 — Option RÉSOLUTION dans le menu OPTIONS
- [x] `util.js` : const RESOLUTIONS (AUTO / 1080p / 720p / 540p), option
      persistée `opts.res` (défaut AUTO), DBG ?res= pour les tests
- [x] `game.js` `redim()` : plafonner le dpr selon la résolution choisie
      (hauteur de canvas interne ≤ 1080/720/540) — effet immédiat à chaud
- [x] `ui.js` : item RÉSOLUTION dans OPTIONS (devient 9 entrées), répétition
      au maintien, appel `Jeu.redim()` au changement
- [x] Test : capture 720p/540p — image plus douce mais jeu fluide ;
      zéro pageerror ; l'option persiste en sauvegarde

### T2 — Bouton QUITTER au menu principal
- [x] `ui.js` : 7e entrée « QUITTER » (menu passe à 7 items + COURSE 3D en
      T3 = 8) ; valider → sauvegarde + fermeture (NW.js d'abord)
- [x] Test : présence + capture ; en navigateur pur, repli élégant

### T3 — MODE 3D pseudo-3D (le gros morceau)
- [x] Nouveau `game/js/mode3d.js` : projection perspective, route + piste,
      billboards obstacles/items/portail, dino 3e/1re personne, physique
      partagée (saut), déplacement latéral ←/→, collisions 3D, bot de test
- [x] `game.js` : aiguillage mode3d (maj/rendu/demarrer/mort), champ
      dino.z, redim sans écraser la position latérale
- [x] `main.js` : flèches ←/→ en jeu 3D (appui + relâche), touche V
- [x] `ui.js` : entrée COURSE 3D, intro/carte adaptée, HUD 3D (caméra,
      aide), écran AIDE enrichi ; `util.js` : DBG mode3d/vue3d ; `eras.js` :
      succès pilote_3d
- [x] `index.html` : charge mode3d.js

### T4 — Tests
- [x] Zéro pageerror : 10 époques × mode 3D (bot/dieu, 20 s) + 3 styles ×
      10 époques en 2D ; anti-plantage (14/14 conservés)
- [x] Captures : 3D 3e/1re personne (jour + nuit), menu QUITTER, 3 styles
- [x] Tests fonctionnels existants repassent (nav/difficulté/dinos/saut)
- [x] `perf.py` : FPS ≥ 50 en logiciel 720p sur le mode 3D
- [x] Revue visuelle des captures (route lisible, obstacles nets)

### T5 — Livraison v1.5.0
- [x] Version v1.5.0 partout (écran titre, LISEZMOI, REPRISE, NSIS,
      package.json)
- [x] Repack des 2 exe (NW.js v0.122.0 + NSIS), vérification structurelle
- [x] Release GitHub v1.5.0 + dossier Drive « Livrables v1.5 » + miroir
      (bundle + source v1.5.0.zip)
- [x] **Sync git + drive après CHAQUE tâche (T0→T5)**

## Points d'insertion technique (mémo)
- Styles : `util.js` STYLES l.71 · `art_styles.js` MAT l.12 + StylesArt
  l.242 + TraitementTuiles l.194 · `game.js` ajusterStyle l.139 +
  construireCouches l.187 + renduMonde l.736 (st>=2 / st===4) + dino l.852 ·
  `main.js` postTraitement l.97 + overlay l.28
- Menu : `ui.js` rMenu l.283 (items), valider l.55 (case menu), nbItems
  l.122 — QUITTER + COURSE 3D
- Mode 3D : `game.js` maj l.308 ('joue'), demarrer l.206, mort l.657,
  redim l.70 (dino.x) · `main.js` surToucheBas l.223 (flèches/V) +
  surToucheHaut l.258 · HUD `ui.js` rHUD l.528
- Le sol 3D n'utilise pas StylesArt.sol (prévu pour bande plate) : la piste
  est tracée en perspective avec les couleurs de palette déjà re-teintées
  par style (ajusterStyle s'applique à pal) — documenté dans mode3d.js

## Livraison finale (prévue)
- Release GitHub v1.5.0 (exe + LISEZMOI + empreintes SHA-256)
- Dossier Drive « Dinochrono - Livrables v1.5 » : 2 exe + LISEZMOI
- Miroir Drive : bundle git + dinochrono-source-v1.5.0.zip + REPRISE.md
- Statut : tableau ci-dessous mis à jour à chaque tâche

## Statut
| Tâche | État |
| --- | --- |
| T0 consignation | ✔ fait (cahier publié sur Drive racine AVANT exécution ; périmètre révisé le 21/12 : styles conservés) |
| T1 résolution réglable | ✔ fait (RESOLUTIONS AUTO/1080p/720p/540p, plafond dpr dans redim, item OPTIONS index 4, effet immédiat + persistance ; tests res=720p → canvas 720) |
| T2 bouton QUITTER | ✔ fait (8e entrée du menu, quitterJeu() : Save.save + nw.Window.close, replis App.quit/window.close ; capture validée) |
| T3 mode 3D | ✔ fait (mode3d.js ~470 l. : projection perspective, piste à bandes, décor au bord par époque, billboards obstacles/items/portail, dino 3e pers. + museau 1re pers., flèches ←/→ + V, succès pilote_3d ; correctif axe altitude) |
| T4 tests | ✔ fait (test_v15.py : 10 époques 3D ×12 s zéro pageerror + nuit + contrôles + résolution + succès, tout PASS ; tests existants adaptés au menu 8 entrées et repassés : nav/dinos/saut/difficulte/antiplantage/styles_v14 TOUT OK ; FPS 3D = 60/60/60 en 1080p logiciel ; revues VLM menu/options/3D/4 styles) |
| T5 livraison v1.5.0 | ✔ fait (exe recompilés NSIS 1.5, LISEZMOI v1.5, release GitHub v1.5.0, dossier Drive « Livrables v1.5 », miroir bundle + source v1.5.0.zip) |

### Notes de reprise
- Toujours la règle des 3 gestes : consigner (ce fichier) → implémenter →
  synchroniser (git + drive) après CHAQUE tâche.
- Les 5 styles v1.4 sont INTACTS (le client a annulé leur suppression le
  21/12/2026) : numérotation inchangée 0 cartoon / 1 pixel / 2 réalisme /
  3 photo / 4 enfant.
- Ne pas casser le pipeline v1.4 : monde → post-traitement → UI nette.

---

# v1.5.2 — Correctifs post-livraison (21/12/2026)

## Demandes client (texte original)
> « Vérifie que les cycles jour/nuit soient bien présents dans tous les
> tableaux/modes de jeu parce que j'ai l'impression que ce n'est pas le
> cas en mode "course infinie". Corrige si ce n'est pas le cas »
>
> « en mode 3D, je veux qu'à la 3e personne on voit le dinosaure de dos,
> pas de côté (ça n'a pas vraiment de sens sinon) et je veux de même que
> l'on voit les obstacles de face (actuellement on ne les voit pas ou
> quasiment pas). Pour un véritable effet 3D, il faut que les obstacles
> grandissent à mesure qu'ils se rapprochent »

## Diagnostic (mesuré, pas deviné)
1. **Cycle jour/nuit** : sondes Playwright (`scripts/sonde_cycle.py`,
   `sonde_infini_long.py`) → l'horloge TOURNE bien dans tous les modes
   (tableau, infinie 2D, infinie 3D : nuit 0→1→0 complète, changements
   d'époque OK). VRAI problème : en course infinie le cycle démarre à
   `rand(4,10)` sur 96 s → la nuit ne tombe qu'après ~28 s de survie,
   et les runs y meurent vite (difficulté ∝ dist/4000) → la nuit semblait
   absente du mode.
2. **Mode 3D** : le dino 3e pers. utilisait `Char.draw` (sprite de
   PROFIL — confirmé par zoom VLM : tête à droite, un œil) ; et surtout
   **incohérence géométrique** : sprites à l'échelle `k3 = s·camD/(d+camD)`
   mais positions à `pk = FOCAL/(d+camD)` → obstacles dessinés 2,3× trop
   petits en 3e pers. et **12× trop petits en 1re pers.** par rapport à
   la perspective réelle → « on ne les voit pas ou quasiment pas ».

## Correctifs
- **v1.5.1 — cycle infinie lisible** (`game.js`) : `cyclePeriode()` = 64 s
  en course infinie (96 s inchangé en tableau) ; départ de l'horloge à
  `rand(5,12)` (fin de matinée) en infinie → crépuscule vers 8-15 s, nuit
  pleine vers 17-24 s, aube vers 45 s.
- **v1.5.2 — dino DE DOS** (`art_core.js`) : `Char.drawDos()` — vue
  arrière complète (occiput, crête d'épis dans l'axe de la colonne,
  queue qui pend vers la caméra, 2 pattes latérales en course alternée,
  écailles sur tout le dos en réalisme/photo, licorne/cornes/ailes/feu,
  chibi en dessin d'enfant). `mode3d.js` l'appelle en 3e personne.
- **v1.5.2 — perspective VRAIE des billboards** (`mode3d.js`) : tous les
  sprites (obstacles, items, décor, portail, dino) passent à l'échelle
  `pk(d)` — la MÊME que les positions → taille exacte au contact,
  croissance géométrique authentique (« ça grandit et ça arrive sur
  moi ») ; léger bonus de lisibilité au loin (×1,22 à l'apparition,
  annulé < 300 u) ; brume douce dédiée `fogO` (obstacles visibles bien
  plus loin que le décor) ; ombre au sol par obstacle (s'ancre et grandit
  avec l'approche) ; obstacles dépassés (d<0) dessinés APRÈS le dino
  (vraie profondeur + whoosh géant devant la caméra).
- K3 devient alias de pk (aucun appelant externe).

## Vérification
- `scripts/verif_cycle_court.py` : infinie 2D → nuit pleine t+20 s,
  retour du jour t+50 s (cycle 64 s) ; tableau 1 → nuit t+30 s (rythme
  d'origine préservé) — BILAN OK/OK.
- Revue VLM avant/après : avant = dino « clairement en profil » +
  obstacles « tiny dots » ; après = « seen from behind (back/tail view) »,
  « obstacles recognizable sprites… clear perspective scaling », « feels
  like a true pseudo-3D road » (les deux vues).
- `test_v15.py` complet repassé : TOUS LES TESTS PASSENT (3D 12 époques
  zéro erreur, contrôles, résolution, menu 8, 2D 5 styles).
- Exes recompilés (NSIS 1.5.2) + release GitHub v1.5.2 + Drive à jour.

| Tâche | État |
| --- | --- |
| C1 cycle infinie | ✔ fait (64 s + départ proche crépuscule ; sondes OK) |
| C2 dino de dos | ✔ fait (Char.drawDos, VLM : « seen from behind ») |
| C3 obstacles perspective vraie | ✔ fait (pk partout, ombres, whoosh, VLM : « clear perspective scaling ») |
| C4 tests + livraison | ✔ fait (test_v15 OK, exe 1.5.2, release + Drive) |

---

# v1.5.3 — Correctif post-livraison (21/12/2026)

## Demande client (texte original)
> « il reste un truc à corriger : lorsque je perds une partie 3D,
> il lance ensuite une partie en 2D plutôt que de rester en mode 3D »

## Diagnostic
`UI.rejouer()` (écran de mort, ESPACE court) relançait
`Jeu.demarrer(niveau)` SANS le 3e argument `mode3d` →
`Jeu.mode3d = !!undefined = false` → la partie repartait en 2D.
Même oubli sur 3 autres relances de session : pause → RECOMMENCER
(`UI.valider()`), tableau suivant (`UI.niveauSuivant()`), et
victoire → course infinie (`UI.tap()`). Les lancements VOLONTAIRES
depuis le menu (AVENTURE = 2D, COURSE 3D = 3D, sélection de
tableau = 2D) étaient et restent inchangés.

## Correctif (`game/js/ui.js`)
Les 4 relances de session transmettent désormais `Jeu.mode3d` en
3e argument de `Jeu.demarrer()` (qui fait déjà `M3D.reset()` et
remet caméra/dino à zéro) :
- `rejouer()` (mort → ESPACE court) ;
- pause → RECOMMENCER ;
- `niveauSuivant()` (finNiveau → ESPACE court) ;
- victoire → course infinie.

## Vérification
`scripts/test_rejouer_3d.py` (Playwright, mort réelle par collision
puis ESPACE court simulé) :
- mort 3D → rejouer : **mode3d: true**, état `intro`, caméra
  remise à zéro (camX 0) ;
- pause → recommencer : **mode3d: true** ;
- niveau suivant : **mode3d: true** (niveau N+1) ;
- victoire → infinie : **mode3d: true + infini: true** ;
- contre-épreuve : menu → AVENTURE lance bien en 2D ;
- zéro erreur de page.
Exes recompilés (NSIS 1.5.3) + release GitHub v1.5.3 + Drive à jour.

| Tâche | État |
| --- | --- |
| Correctif mode conservé | ✔ fait (4 relances de session, test Playwright PASS) |
| Livraison | ✔ fait (exe 1.5.3, release GitHub v1.5.3, Drive à jour) |
