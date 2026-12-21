# DINOCHRONO v1.6.2 — Cahier des tâches

> **Consigné le 21/12/2026 (règle permanente du client), pour reprise possible
> en cas de problème ou de recyclage du bac à sable.**
> État initial : v1.6.1 livrée et synchronisée (GitHub + Drive à jour, dossier
> « Livrables v1.6.1 », release GitHub v1.6.1).

## Demande client (texte original)
> « Pourquoi as-tu fais un cron pour la sauvegarde ? il faut une sauvegarde
> systématique après chaque tâche, sinon on risque de tout perdre au prochain
> recyclage du bac »
> « en mode photo animée, les textes affichés dans le jeu et les menus sont
> illisibles (il faudrait ajouter des contours aux polices de caractères pour
> régler ça) »
> « en mode de jeu 3D, certains obstacles se retrouve sur les murets de
> délimitation chemin/décor et en dehors du chemin, dans la zone de décor, et
> les décors d'arrière-plan visibles dans les tableaux en 2D sont absents des
> zones de décor des tableaux 3D »
> « en mode photo animés, les dinosaures figurant dans le menu de choix du
> dinosaure ne sont pas les mêmes que celui en jeu »

## Règle permanente (rappel, renforcée)
`bash scripts/sync_remotes.sh` après **chaque** tâche terminée — le cron de
contrôle quotidien a été SUPPRIMÉ sur demande : la sauvegarde est systématique
et immédiate, plus rien ne dépend d'un passage programmé.

## Décisions de conception (consignées avant exécution)
- **SAUVEGARDE** : cron quotidien supprimé (ID 581406). La synchronisation
  GitHub + Drive (code, miroir bundle, zip source, docs, livrables) suit
  IMMÉDIATEMENT chaque tâche, via `scripts/sync_remotes.sh` (idempotent).
  Le dépôt `dinochrono-repo/` du bac à sable avait été perdu au recyclage —
  RESTAURÉ intégralement depuis le bundle miroir Drive
  (`git clone dinochrono-miroir.git` : historique complet v1.0.0→v1.6.1,
  étiquettes comprises) puis origin re-pointé sur GitHub.
- **3D — obstacles hors piste (CAUSE RACINE trouvée)** : le hash de placement
  est calculé `>>> 0` (donc ≥ 2³¹) puis décalé avec `>>` SIGNÉ → modulo
  NÉGATIF → sprites de décor posés SUR les murets, voire DANS la piste (vus
  par le client comme « des obstacles mal placés »). Correctif : décalages
  non signés `>>>` partout (tirage, marge latérale, profondeur).
- **3D — obstacles-décor au bord SUPPRIMÉS** : le « décor au bord de piste »
  réutilisait les PEINTRES D'OBSTACLES (cactus, rochers, anachronismes
  rigolos) posés juste derrière les murets — visuellement identiques aux
  obstacles de jeu. Bloc entier supprimé : la zone de décor ne contient
  désormais QUE les silhouettes des fonds 2D (`DECORS3D`).
- **3D — décors d'arrière-plan DÉCUPÉS** : les grands décors v1.6.1
  n'apparaissaient qu'au loin (rangées espacées de 760 u, 28 % de trous,
  petits à 150–390 u du bord). Désormais : rangs tous les 500 u, ~11 % de
  trous seulement, latéralisation DÉPENDANT DE LA LARGEUR du sprite
  (`off = 300 + 26 + w/2 + marge`, marge 40–260 u petit / 60–480 u grand
  marqueur) → l'empreinte au sol reste intégralement AU-DELÀ du muret
  (vérifié géométriquement : zéro conflit), la zone près des murets est
  peuplée, et tout grandit toujours à l'approche (échelle pk(d) inchangée).
- **PHOTO ANIMÉ — contours automatiques** : `Art.txt` reçoit en style 5 un
  liseré sombre par défaut (`max(3·s, 0,16·taille)`) pour tout texte sans
  épaisseur explicite (lw undefined ; lw:0 reste « aucun contour ») —
  menus (labels, valeurs, sous-titres), noms des dinos, HUD, pieds de
  page… Les autres styles restent inchangés.
- **PHOTO ANIMÉ — même dino au menu qu'en jeu** : le sprite photo est
  TEINTÉ par la peau choisie (`Photos.dinoTeinte` : multiplication par la
  couleur éclaircie + re-masquage silhouette, teinte quantifiée et mise en
  cache, idem pour le sprite de dos). Le menu « ADOPTES TON DINO » montre
  le jouet teinté par chaque peau, le jeu 2D et la course 3D (vue de dos)
  jouent EXACTEMENT le même jouet teinté — y compris sous pouvoir licorne
  (teinte PAL_LICORNE) et la nuit (teinte suivie, quantifiée).
- **Livraison** : v1.6.2 — exes recompilés (NSIS 1.6.2.0, en nohup), release
  GitHub v1.6.2 + empreintes, dossier Drive « Livrables v1.6.2 », zip source
  v1.6.2, LISEZMOI + REPRISE + ce cahier.

## Vérification consignée (exécutée le 21/12/2026)
- **Géométrie (sonde dédiée `verif_decors3d.py`)** : préhistoire, Far West,
  néon — pour CHAQUE décor dessiné, l'empreinte écran reste au-delà du muret :
  CONFLITS = AUCUN (3 époques × ~10 décors).
- **Captures 3D (revue VLM)** : préhistoire et Far West — murets présents,
  décors proches ET lointains dans les deux zones, AUCUN sprite d'obstacle
  sur/hors les murets, obstacles de jeu strictement sur la piste ; le
  chevauchement mesa/piste observé avant correction a disparu.
- **Photo-animé (revue VLM)** : menu dinos = 6 jouets photo aux teintes
  distinctes (vert, rose, bleu, orange, menthe, violet) ; en jeu 2D et en 3D
  (de dos) le dinosaure est le MÊME jouet bleu (BLUB sélectionné) ; options
  : labels/valeurs/sous-titres avec contours sombres, lisibles ; HUD lisible ;
  nuit 3D = ciel bleu nuit profond, étoiles + lune, sans régression du fix
  v1.6.1.
- **Suites fonctionnelles** : `test_rejouer_3d.py` OK (mode 3D conservé) ·
  `test_styles_v16.py` TOUT OK (7 vérifications) · `test_v15.py` TOUS LES
  TESTS PASSENT · `test_dinos.py` TOUS PASS (adoption par clic, persistance).
- **FPS 1080p (rendu logiciel, 3D)** : cartoon 60 · photo animé 60 (les
  décors densifiés ne coûtent rien grâce au pré-rendu en cache).
- **Syntaxe** : node --check OK sur art_core/mode3d/photos/ui.

## Fichiers touchés
```
game/js/mode3d.js         cause racine (>>> vs >>) + offsets w/2 + décors denses + skin au dinoDos + suppression décor-bord-obstacles
game/js/art_core.js       Art.txt contour automatique style 5
game/js/photos.js         dinoTeinte (cache teinté, profil + dos) dans dinoDessine/Dos
game/js/ui.js             menu dinos photo teintée + label itemMenu sans lw:0
build/{installateur,portable}.nsi + package.json   versions 1.6.2(.0)
LISEZMOI.txt / docs/REPRISE.md / docs/TACHES-v1.6.2.md
scripts/verif_decors3d.py / capture_photo162.py (bac à sable)
scripts/publier_release_v162.py (dépôt)
```
