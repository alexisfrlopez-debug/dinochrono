# 🦖 DINOCHRONO — Journal des tâches v1.13.5

**23/12/2026 — livraison v1.13.5.** Retour client consécutif à la v1.13.4 :
« Pour le mode graphique "photo animé", je veux que l'image soit aussi
propre en jeu que celle de la cinématique de défaite, avec les bulles
blanches sans fond "mur de pierre", et une police de caractère plus
lisible dans les bulles ». Diagnostic par sondes pixel, correctif prouvé
par `scripts/test_v1135.py` (ROUGE sur v1.13.4, VERT sur v1.13.5).

## T1 — BULLES EN JEU À FOND PLAT HAUT CONTRASTE (photo animé) ✔

**Demande** : « les bulles blanches sans fond "mur de pierre" » — la
parade de défaite (v1.13.4) a des bulles impeccables ; en jeu, les mêmes
bulles restent « sales » en photo animé.

**Cause** : la parade v1.13.4 peint ses bulles EN DIRECT (crème uni,
liseré, ombre portée), mais les bulles EN JEU passaient toujours par
`Art.rr`/`Art.poly` → `MAT.shape` → `Photos.fill` : en style 5, le crème
devenait la TEXTURE DE PIERRE teintée + modelé clair/sombre (le « mur
de pierre » du client), dans les réalismes un modelé clippé, en feutre
des hachures. Sondes v1.13.4 (style 5) : étiquette de première
rencontre **0 px** crème pur (953 px pierre) ; sursaut « ! » du gag
**0 px** (6 930 px pierre) ; cartouche du gardien **87 px** bleu nuit
uni (4 061 px pierre) — contre **41 206 px** crème pur sur la parade.

**Correctif** : les TROIS familles de bulles de jeu deviennent des
INTERFACES peintes EN DIRECT, SANS matériau de style — recette parade
v1.13.4 factorisée dans `Art.bulleDirecte` (art_core.js) :
  • **étiquette de première rencontre** (entities.js `Etiquettes`) :
    boîte + queue `Art.bulleDirecte` crème 0,97 + liseré #241D33 +
    ombre portée ;
  • **sursaut « ! »/« ? » du dino surpris** (gags.js `GAGS._sursaut`) :
    idem, boîte 26·s ;
  • **cartouche du gardien de fin d'époque** (boss.js `BOSS._bubbles`) :
    bleu nuit uni 0,92 + liseré rose #FF9BB0 + ombre portée, queue en
    direct (la palette sombre du personnage est conservée : c'est un
    GARDIEN, mais la boîte n'est plus un rocher).
Garde-fous : la recette parade v1.13.4 est INTACTE (ui.js inchangé) ;
`MAT.shape` continue de texturer le MONDE (obstacles, décors, dino) —
seules les bulles-interface changent de régime.

**Preuves** (test_v1135) : source — plus aucun `Art.rr`/`Art.poly` crème
dans les zones de bulles, `Art.bulleDirecte` + ombre présents, parade
intacte, `Photos.fill` conservé pour le monde ; runtime (style 5) —
crème pur étiquette **0 → 4 382 px**, sursaut **0 → 29-35 px** (boîte de
26·s : remplie), gardien bleu nuit uni **87 → 13 653-17 371 px**,
parade inchangée **41 279-43 336 px** dans les DEUX styles sondés ;
aucune erreur JS.

## T2 — POLICE PLUS LISIBLE DANS LES BULLES ✔

**Demande** : « une police de caractère plus lisible dans les bulles ».

**Cause** : les bulles de jeu étaient restées au régime d'avant-v1.13.3
(15-17 px) quand la parade lit à 21 px depuis — d'autant moins lisibles
que leur fond était le « mur de pierre ».

**Correctif** : le régime lisible de la parade (21 px, v1.13.3) est
appliqué aux bulles de jeu, boîtes et interlignes à l'échelle :
  • sursaut « ! »/« ? » : 15 → **21 px** ;
  • cartouche du gardien : réplique 17 → **21 px**, boîte 96 → **108·s**,
    interlignes 48/70 → 56/82·s ;
  • étiquette de première rencontre : titre 22 → **24 px**, sous-ligne
    17 → **21 px**, boîte 260/62·s → **340/86·s**, marge de clamping
    140 → 170·s.
La police reste Baloo 2 gras (F_UI) — l'identité typographique du jeu.

**Preuves** (test_v1135) : source — corps 21/21/24/21 présents, anciens
15/17/22 absents des zones ; runtime — la course verticale du texte
bleu nuit de l'étiquette passe à **49 px @s=0,667** (≈ 2 lignes au
nouveau régime, l'ancien 22/17 en rendait ~36), capitales mesurées.

## Recalage d'environnement (consigné)

Le bac à sable a été recyclé depuis la v1.13.4 : le dépôt est restauré
depuis le bundle miroir Drive (`dinochrono-miroir.git` →
`work/dinochrono`, état identique au zip v1.13.4 publié, `git status`
propre sur le tag v1.13.4). Les 41 suites de test historiques pointent
vers l'ancienne racine `/home/z/my-project/game/` : un lien symbolique
de compatibilité `/home/z/my-project/game → work/dinochrono/game` les
remet en service SANS modifier leur source (règle projet : les
recalages sont documentés, jamais silencieux).

## Tests

`scripts/test_v1135.py` : 19 contrôles — **VERT sur v1.13.5**, **ROUGE
sur v1.13.4** (13 échecs — preuve de détection ; les garde-fous parade
restent verts des deux côtés : la non-régression est prouvée sur les
DEUX versions). Régressions complètes : 20 suites (v1134 rediffusée
TOUT OK après le lien de compatibilité, puis v1133, v1132, v1131, v113,
v112, v111, v110, v19, v17, v15, styles_v14, styles_v16, dinos,
nav_difficulte, antiplantage, saut, i18n, rejouer_3d, difficulte),
aucune erreur JS.

## Livraison

NSI/package 1.13.5.0 ; zip source v1.13.5 ; REPRISE.md (v1.13.5) ;
TACHES-v1.13.5.md ; LISEZMOI v1.13.5 ; commit 38a06ee + tag v1.13.5 ;
MIROIR GIT DRIVE régénéré (bundle main + tags) — push GitHub IMPOSSIBLE :
le PAT (upload/token_git.txt) est expiré/révoqué (401 Bad credentials,
API et git push testés) ; anciennes versions archivées sur le Drive
(règle du dossier « Instructions »).
