# 🦖 DINOCHRONO — Journal des tâches v1.8

**Date : 21/12/2026 — Livraison v1.8.0 « Droits sereins + obstacles polis »**

Demande client (5 volets + relecture) :
1. choisir une licence : particuliers gratuits, commercial rémunéré ;
2. remplacer les photos du mode « photo animé » par des images CC0
   (dino ARTICULÉ, obstacles et décors dans la mesure du possible, pour
   une ambiance vraiment différente) ;
3. 2D : les obstacles « de profil » doivent REGARDER le dinosaure (sans
   toucher ceux « de face ») ; 3D : tous les obstacles DE FACE ;
4. 3D : la ligne d'horizon/brouillard doit passer en ARRIÈRE-PLAN ;
5. flèches du bestiaire inversées à corriger + traquer les autres
   erreurs du même genre (et les coquilles d'orthographe).

---

## T1 — LICENCE : PolyForm Noncommercial 1.0.0 ✔
- **Choix motivé** : ni MIT ni GPLv3 ne « garantissent une rémunération »
  (les deux autorisent l'usage commercial). La licence qui colle à la
  demande = **PolyForm Noncommercial 1.0.0** : tout usage NON commercial
  est libre et gratuit (jouer, copier, modifier, partager — particuliers,
  familles, écoles, associations) ; tout usage COMMERCIAL (revente,
  intégration, promotion) exige une licence payante auprès de l'auteur
  (= modèle dual-licensing). Texte canonique récupéré depuis SPDX.
- `LICENSE` à la racine : notice FR + texte intégral EN + détail des
  composants (code du jeu PolyForm-NC ; images photo animé CC0 ; polices
  OFL ; runtime NW.js MIT/BSD ; NSIS).
- `build/licence.txt` (page EULA de l'installateur NSIS) : intro
  humoristique conservée + résumé des droits + texte intégral PolyForm.
  Les 2 `.nsi` installent désormais `licence.txt` + `LICENSE` +
  `LISEZMOI.txt` à côté du jeu ; mention de licence dans LegalCopyright.
- README (FR + EN) : bloc LICENCE en tête + section « Crédits & licences »
  refondue ; mention CC0 des images.

## T2 — PHOTO ANIMÉ 100 % CC0 + DINO ARTICULÉ ✔
- Génération d'images **originales créées pour le projet** (z-ai, prompts
  + découpe ; scripts `photos_cc0_genere.sh`/`photos_cc0_poses.sh`/
  `photos_cc0_dino.sh`, pipeline `photos_mk_v3.py`) : le style photo
  n'utilise PLUS AUCUNE photo d'internet → dépôt public serein. Les
  images sont des créations originales dédiées au domaine public (CC0)
  par l'auteur — consigné dans LICENSE.
- **Dino ARTICULÉ en STOP-MOTION** : le même jouet T-Rex photographié
  dans 5 poses (3 foulées + envol + épuisé) — les membres changent
  réellement de position d'une frame à l'autre (photos.js : `CYCLE`
  [0,1,2,1] cadencé sur la phase de course, pose d'envol en saut, pose
  épuisée à la mort). Vue de dos 3D : 3 poses dédiées.
- **Obstacles photo étendus** : cactus, rocher, crâne + palmier, colonne
  (colonne/colonne rompue/obélisque), tonneau, caisse, amphore,
  champignon, ptérodactyle (profil 2D vers le dino + DE FACE en 3D).
- Décors : ciel photo, sable, pierre, 3 nuages découpés (fichiers
  remplacés dans `game/assets/photos/`, 4,3 Mo au total).
- Teinte des 6 peaux : « gélatine colorée » (désaturation + multiply +
  screen) par frame, quantifiée et cachée — 4/6 teintes nettes + le
  couple REX/MENTHE aussi proche que dans le jeu vectoriel (palette de
  données). Menu MON DINO et jeu : MÊME jouet (toutes frames).
- PERF : pré-rétaillage des sprites à ~360 px au chargement → photo 2D
  mesurée 60 FPS en 1080p (comme avant).

## T3 — ORIENTATION DES OBSTACLES ✔
- **2D** : table `EraArt.profilDroite` (19 clés : ptero, ibis, scarabee,
  lion, aigle, javelot, dragon, botte, vautour, voiture, pigeon,
  nuage_mouton, licorne_concurrente, raptor_nuit, scorpion_nuit, momie,
  loup_nuit, coyote, rat_nuit) — miroir horizontal appliqué dans
  `game.js` (et à l'identique dans les vignettes du bestiaire) : ils
  REGARDENT le dinosaure. Les « de face » (symétriques) ne bougent pas ;
  le char romain était déjà correctement orienté.
- **3D** : nouveau bloc `DessinsObstaclesFace` dans `art_eras_b.js`
  (20 peintres) : char, lion, aigle, javelot, ptero, ibis, scarabée,
  dragon, botte, vautour, voiture, pigeon, nuage-mouton, licorne,
  raptor/scorpion/loup/coyote/rat nocturnes, momie — `M3D` cherche
  `dessineFace[o.k]` en priorité → **tous les obstacles arrivent DE
  FACE** ; les symétriques gardent leur peintre. En style photo, le
  ptérodactyle utilise son sprite photo DE FACE en 3D.

## T4 — 3D : BRUME D'HORIZON EN ARRIÈRE-PLAN ✔
- La bande de brume (dégradé de `pal.brume`) était dessinée EN DERNIER,
  par-dessus toute la scène → effet « brouillard » en plein écran sur les
  obstacles proches. Désormais dessinée juste après la piste, AVANT
  murets/décors/obstacles (mode3d.js) : elle voile le fond et la piste
  au loin, chaque billboard passe DEVANT. Vérifié par sonde + VLM
  (« behind the obstacles — background layer »).

## T5 — BESTIAIRE + FAUTES ✔
- Flèches d'époque : le triangle était construit inversé (à gauche il
  pointait ▶ avec l'action « précédent »…) — géométrie corrigée : ◀ =
  précédent, ▶ = suivant (ui.js `flecheOng`), actions/clavier déjà
  correctes (vérifiés).
- **Coquilles** : « APPUIE SUR ESPACE » (APPUYE→APPUIE), « ADOPTE TON
  DINO » (ADOPTES→ADOPTE, impératif), « Vitesse × » (x→×, harmonisé avec
  « accél. × ») — clés i18n FR/EN mises à jour en conséquence.
- **Autres erreurs trouvées et corrigées** :
  - `rat_ville` (Époque actuelle, nuit) n'avait AUCUN peintre (la clé ne
    matchait pas `rat_nuit`) → s'affichait en bloc générique → clé
    corrigée ;
  - `TraitementTuiles.appliquer` lisait les pixels des tuiles SANS
    try/catch : en navigation file://, si les textures photo sont déjà
    chargées quand les couches se construisent, le canvas est « tainted »
    → SecurityError NON RATTRAPÉE au démarrage (écran figé). Les 3 passes
    pixel (st 1/4/5) sont blindées — dégradation propre, comme le reste
    du pipeline ;
  - tests `test_dinos.py` / `test_nav_difficulte.py` / `test_v15.py`
    encore calés sur le menu v1.5 (8/9 entrées) → mis à jour pour les
    10 entrées (attentes adaptées, tout repasse).

## Vérifications (résumé)
- Suites du dépôt : test_v17, test_v15, test_dinos, test_nav_difficulte,
  test_rejouer_3d, test_saut, test_styles_v14, test_styles_v16,
  test_antiplantage, test_difficulte → **TOUT OK**.
- Captures + revue VLM : bestiaire (◀/▶ au bon sens, vignettes
  regardant à gauche), 2D forcé (lion/dragon/vautour face au dino),
  3D Rome (char/lion/aigle DE FACE, brume derrière), photo animé jour
  (dino photo, ciel/sable photo), nuit photo (rendu, étoiles), MON DINO
  (teintes), original monochrome (inversion à 700 pts conforme).
- Perf 1080p : photo 2D 60 FPS, photo 3D 60, cartoon 60.

## Livrables
- Exe NSIS 1.8.0.0 (installateur + portable), release GitHub v1.8.0
  (exe + SHA-256), dossier Drive « Livrables v1.8.0 », zip source
  v1.8.0, miroir git à jour, LISEZMOI 1.8 + README bilingue à jour.
