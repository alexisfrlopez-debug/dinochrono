# 🦖 DINOCHRONO — Journal des tâches v1.13.1

**22/12/2026 — livraison v1.13.1.** Les deux correctifs du retour client
après la v1.13, avec cause racine prouvée par sonde rouge/vert
(`scripts/test_v1131.py`, 25 contrôles) et revue visuelle VLM sur
captures zoomées (`download/captures_v1131/`).

## T1 — Couleurs altérées après une défaite (bug récurrent) ✔

**Demande** : « j'ai encore eu le bug d'affichage qui fait qu'après
avoir perdu une partie, la partie suivante démarre avec des couleurs
altérées ».

**Cause racine** : `Jeu.ajusterStyle(p, st)` (la teinte du style
graphique appliquée aux palettes) **mutait son argument en place**.
Trois appelants lui passaient la palette **CONSTANTE** de l'époque
(`era.pal`, partagée par référence via `palJour`/`paletteNue`) :

| appelant | fichier | fréquence |
| --- | --- | --- |
| parade de défaite (`pal` + mélange délire `palj`) | ui.js | à CHAQUE image, ×figurants |
| cinématique de fin (`pal` + vignettes `epal`) | ui.js | à chaque image |
| carte de partage (`pal`) | partage.js | à chaque génération |

Chaque image de parade ré-appliquait la teinte (quantification pixel,
assombrissement réalisme/photo −16 %, feutres…) sur le même objet →
cumul, et `era.pal` restait corrompu pour toute partie suivante de la
même époque, de pire en pire à chaque mort. En DÉLIRE, chaque figurant
j ré-appliquait SON style (j%6) : corruption maximale. Le voile de
deuil supprimé en v1.12 masquait le symptôme 3D-nuit, pas cette cause.

**Correctif** : `ajusterStyle` est désormais **PURE** — copie profonde
(tableaux compris) puis teinte sur la copie ; `era.pal` ne peut plus
être corrompu par quiconque. T1.2 du test prouve que la sortie est
**IDENTIQUE à v1.13.0** sur palette fraîche (aucun changement visuel
des 6 styles).

**Preuves** (test_v1131) :
- v1.13.0 : palette mutée (6/6 styles), ciel du rejoué **189 → 6**,
  parade délire à 6 figurants → palette altérée ;
- v1.13.1 : palette intacte (réalisme, délire, photo-réalisme), ciel
  du rejoué **189 → 189** ; sonde historique `sonde_redemarrage_sombre`
  : parade 215 = rejoué 215 en 3D délire, 3D cartoon et 2D délire.

## T2 — Gags interactifs orientés dans le sens du déplacement ✔

**Demande** : « vérifie aussi que les personnages des gags bonus en
course infinie, qui interagissent avec le dinosaure, soient bien
orientés dans le sens de leur déplacement ».

| tableau | personnage | déplacement | avant | après v1.13.1 |
| --- | --- | --- | --- | --- |
| Préhistoire | ptérodactyle | vers la droite | ✓ conforme (garde) | inchangé |
| Égypte | scarabée d'or | vers la gauche | vue de dessus tête « vers le haut » | **quart de tour** : tête en avant |
| Rome | aigle impérial | vers la gauche | bec à droite → à reculons | **miroir** : le bec mène |
| Moyen Âge | vache catapultée | arc vers la gauche | GagFig.vache regarde à droite | **miroir** : elle regarde sa trajectoire |
| Far West | lasso + chapeau | corde/chapeau | (aucun personnage visible) | inchangé |
| Usines | bras robot | vertical | (machine) | inchangé |
| Néon | pince d'arcade | verticale | (machine) | inchangé |
| Ville | pigeon paparazzi | arrive ← puis repart → | bec à droite en permanence | **face à gauche à l'arrivée, RETOURNÉ face à droite au départ** (p=0,6) ; la photo emportée montre le dino face à la course |
| Cyberpunk | drone livreur | vertical | (symétrique) | inchangé |
| Magique | chapeau de sorcier | tombant | (objet) | inchangé |

**Preuves** : sondes pixels sur canvas isolé (marqueur bec/tête/œil par
rapport au centroïde + déplacement mesuré entre deux phases) — vert sur
v1.13.1 (aigle dx=−41, vache −42, scarabée −37, pigeon −28/+21,
ptéro +35), rouge sur v1.13.0 pour Rome/Moyen Âge/Ville ; E2E 2D + 3D
sans erreur JS ; revue VLM sur captures zoomées conforme (vache gauche,
ptéro droite, aigle gauche, pigeon arrivée gauche / départ droite).

## Non-régressions

test_v1131 (25) + v113, v112, v111, v110, v19, v17, v15, dinos,
nav_difficulte, antiplantage, saut, i18n, styles_v16, rejouer_3d,
verif_cycle_court, difficulte : **TOUT OK**. Deux observations
PRÉEXISTANTES (identiques sur v1.13.0, sans lien avec les correctifs) :
check PHOTO_PIECES de smoke_v113 (manifeste non encore chargé au moment
du contrôle — les vrais tests photo de test_v113 passent) et témoin
tableau de sonde_cycle (fenêtre d'observation 39 s plus courte que le
cycle 96 s des tableaux — la sonde jumelle verif_cycle_court passe).

## Livraison

- NSI / package.json : **1.13.1.0** ; `scripts/recompiler_exes_v1131.sh`
  (règle v1.9 : exes > 140 Mo, nw.dll 333 043 200 o) ;
- release GitHub **v1.13.1** (`scripts/publier_release_v1131.py` : exes +
  LISEZMOI + zip source + SHA-256) ;
- Drive : dossier « Dinochrono - Livrables v1.13.1 » + miroir bundle/zip
  + REPRISE/TACHES (`scripts/sync_remotes.sh` VERSION=v1.13.1).
