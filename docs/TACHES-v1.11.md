# 🦖 DINOCHRONO — Journal des tâches v1.11.0

**22/12/2026 — livraison v1.11.0.** Les cinq demandes client (« go tout
ça »), toutes livrées, testées (suite `scripts/test_v111.py`, 44 contrôles,
**TOUS LES TESTS PASSENT**) et vérifiées visuellement (captures
`scripts/captures_v111.py` + double revue VLM — défauts remontés corrigés :
bulles repliées sur 2 lignes, répliques du boss raccourcies, badge record
du podium déplacé, lettres du panneau agrandies).

## T1 — Cinématique de défaite : la mini-parade moqueuse ✔

**Demande** : « une mini-parade "les obstacles se moquent de toi" sur
l'écran de mort (plus courte, skippable) ».

- `Jeu.mort()` construit `Jeu.defaiteCine` : le TUEUR ouvre le défilé,
  puis les derniers rencontrés de l'époque (journal `vusList`, partagé
  2D/3D) — chacun reçoit SA moquerie (6 gabarits `MOQUERIES` +
  réplique spéciale du tueur, `ui.js`).
- Rendu `UI.rParadeDefaite` : ciel+sol de l'époque sous voile de défaite,
  dino étalé à gauche (yeux en croix, « HA HA »), figurants qui défilent
  face au perdant, bulles moqueuses **repliées sur deux lignes**
  (mesure `ctx.measureText` — la moquerie tient toujours entière).
- **Courte** : ~5,4 s. **Skippable** : ESPACE court ou clic (tap →
  `defaiteCine.fini`), puis la carte OH NON ! habituelle. Pas en JEU
  ORIGINAL (épuré par principe), ni à la fin glorieuse (portal →
  cinématique de fin, pas défaite).
- **DÉLIRE GRAPHIQUE** : chaque figurant est peint dans un style
  différent (`stj = j % 6` + palette re-teintée) — la défaite aussi
  mélange un peu tous les styles.

## T2 — Gags nocturnes exclusifs ✔

**Demande** : « gags nocturnes exclusifs (la nuit, d'autres scènes : OVNI
plus nombreux, chauves-souris qui livrent des colis…) ».

- `GAGS.nuit` (`gags.js`) : **10 scènes d'époque** — raptors au coin du
  feu (marshmallows), momies en pyjama-party (chat-sphinx superviseur),
  la louve qui lit aux louveteaux, loups-garous aux cartes (dont un qui
  triche), le saloon des fantômes (pianiste spectrum, ♪), robots en
  recharge (un seul veilleur, lampe braquée), la bornathon nocturne,
  l'opéra des chats de gouttière (+ voisin furieux), le chat hacker
  (pluie de code verte, ACCESS GRANTED), goblins au clair de lune.
- `GAGS.nuitPartage` : **2 scènes de toutes époques** — la LIVRAISON DE
  NUIT par chauves-souris (colis ficelé sous le ventre, mini-lampe
  frontale, panneau COLIS EXPRESS) et le CONVOI D'OVNIS (3 soucoupes en
  formation, la nuit ils sont plus nombreux — c'est statistique,
  panneau TURBULENCES).
- Sélection : `GAGS._liste(rang, J)` — dès `nuit > 0,5`, les scènes de
  jour disparaissent au profit des nocturnes (alternance scène
  d'époque / scène partagée, même rang A/B). `_alpha()` : une scène
  peinte POUR la nuit n'est pas re-assombrie. Sondes `_dbgNuit2d/3d`.
- Gating inchangé : course infinie uniquement (2D entre « loin » et
  brume ; 3D en billboards hors piste), jamais en JEU ORIGINAL.

## T3 — Mots cachés peints dans les décors → codes bonus ✔

**Demande** : « codes secrets à débloquer : trouver des mots cachés
peints dans les décors ("CHAT" au Far West…) déverrouillerait des codes
bonus — ça récompenserait l'exploration ».

- **Nouveau module `game/js/secrets.js`** : 6 MOTS, un par époque —
  « GRRR » (préhistoire), « SPHINX » (Égypte), « CHAT » (Far West),
  « DRAGON » (Moyen Âge), « ROBOT » (usines), « BOUM » (années néon).
- Le panneau de bois cloué (2 clous, écriture délavée, petite étoile qui
  scintille) se pose au lointain **toutes les ~500 m** dans l'époque
  concernée, tant que le mot n'est pas trouvé — parallaxe 0,2 en 2D,
  billboard de bord de piste en 3D. **Discret : sans fanfare** — il
  faut regarder le décor (c'est ça, l'exploration).
- Passer devant (le panneau dépasse le dino) = **TROUVÉ** :
  `Save.data.mots` (définitif), bandeau « MOT TROUVÉ — CODE BONUS
  DÉBLOQUÉ », étincelles. Les 6 mots → succès « Lecteur du lointain ».
- Chaque mot déverrouille son **CODE DÉCO** dans le menu caché « cheat »
  (6 nouvelles entrées `CHEATS_LIB`, cadenas + « MOT CACHÉ — à lire
  dans le décor de… » tant que non trouvé) : GROSSE TÊTE (tête ×1,5),
  LUNETTES DE SOLEIL, CHAPEREAU MELON, DINO GÉANT (×1,35), DINO MINUS
  (×0,7), BOÎTE DE NUIT (teinte qui tourne, `main.js`).
- **Intégrité** : les codes déco sont COSMÉTIQUES — boîtes de collision
  inchangées, et ils ne figurent pas dans `CHEATS.triche()` : records
  et succès restent valides (vérifié par test).
- Crochets : `Secrets.maj2D/maj3D` dans `Jeu.majPartie` et
  `M3D.majPartie` ; dessins dans `renduMonde` / `M3D.rendu`.

## T4 — Boss de fin d'époque (parades personnalisées par vusList) ✔

**Demande** : « boss de fin d'époque (déjà dans les idées en attente) qui
utiliserait le journal vusList pour des parades personnalisées ».

- **Nouveau module `game/js/boss.js`** : 260 m avant chaque frontière
  d'époque (course infinie, une fois par époque et par run), LE GARDIEN
  se dresse — version **GÉANTE et couronnée** d'un obstacle DÉJÀ
  rencontré (dernier entré du journal `vusList`, repli sur le premier
  de l'époque). Secousse + « LE GARDIEN DE L'ÉPOQUE SE DRESSE ! ».
- **Parades personnalisées** (`BOSS._parades`, rotation 2,4 s) : le
  gardien CITE les obstacles croisés (« J'ai causé avec X et Y : ils
  m'ont tout raconté. »), leur nombre (« N croisés dans cette époque,
  et tu t'effondres devant MOI ? »), puis sort sa réplique d'époque
  (`BOSS_LINES`, une par tableau — « THIS ERA AIN'T BIG ENOUGH for the
  two of us, dino. » au Far West…). Les citations restent courtes
  (2 noms max) : la bulle reste lisible.
- Rendu 2D : géant du lointain qui grossit en approchant la frontière ;
  3D : billboard couronné **posé sur la frontière** (d = reste×10 u) —
  on fonde sur lui, la survie est le dépassement.
- **Survie** : franchir la frontière = +75 points + pluie d'étincelles +
  succès « Gardien d'époque » (jamais sous triche). Aucun boss en mode
  tableau ni à l'époque JEU ORIGINAL.

## T5 — Partage de record (carte récapitulative) ✔

**Demande** : « partage de record : capture d'écran récapitulative
générée en fin de course infinie (distance + style + dino), pratique
pour réseaux sociaux ».

- **Nouveau module `game/js/partage.js`** : la carte est un **PNG carré
  1080** peinte sur le ciel et le sol de l'époque — logo DINOCHRONO,
  bandeau COURSE INFINIE + époque, DISTANCE en 150 px, points · pièces,
  le DINO (style courant, codes déco compris : coiffé, lunetté, géant),
  badge **RECORD PERSONNEL !** en podium sous les pattes, pied
  STYLE · DINO · mots cachés · version.
- **Déclenchement** : touche **S** sur l'écran de mort de la course
  infinie (rappel à l'écran) et sur la carte MERCI de la cinématique
  de fin (`main.js`). Hors course infinie : aucune action.
- Livraison : NW.js → fichier `captures/dinochrono-record-XXXm.png` à
  côté de l'exécutable ; navigateur → lien de téléchargement ;
  `Partage.carteDataURL()` pour les tests.

## Vérifications

- `scripts/test_v111.py` : **44 contrôles, TOUS LES TESTS PASSENT**
  (parade 2D/3D + skip + épuré original ; gags nocturnes jour/nuit 2D+3D
  + scènes partagées + sélection ; pose/trouve des mots + sauvegarde +
  déblocage + cadenas + codes déco sans triche + succès lexique ; boss
  2D/3D + parades personnalisées + survie + prime + aucun en tableau ;
  carte 1080 + S sur mort + carte MERCI + inertie hors infini ; FPS 61 ;
  19 succès ; aucune pageerror nulle part).
- Régressions recalées puis repassées : **test_v110** (36 contrôles —
  menu des codes à 14 entrées, marathonien à l'index -3),
  **test_rejouer_3d** (1er tap passe la parade, 2e rejoue),
  **test_styles_v16** (chemin obsolète `dinochrono/` réparé + dino photo
  = canvas v1.8 + navigation OPTIONS 7e entrée + GRAPHISMES 5e option),
  test_v19, test_v17, test_v15 (58 contrôles), test_i18n, test_saut,
  test_difficulte, test_dinos, test_nav_difficulte, test_antiplantage,
  verif_cycle_court — tout OK.
- Captures + double revue VLM (14 écrans) : parade (bulles entières,
  mélange délire confirmé), nuits d'époque, CODES SECRETS à cadenas,
  panneau « CHAT » lisible au Far West, boss couronné 2D/3D, carte de
  partage sans chevauchement. Défauts remontés → corrigés (voir en tête).

## Livraison

Ex : bac à sable recyclé → `scripts/recompiler_exes_v111.sh` reconstruit
NSIS + runtime NW.js v0.122.0 (**nw.dll 333 043 200 o vérifiée**), assemble
le jeu v1.11.0 et compile : **Installateur 162 381 455 o + Portable
162 188 779 o** (tous deux > 140 Mo — règle v1.9 respectée), posés dans
`download/`. Release GitHub **v1.11.0** (exes + LISEZMOI + zip source
`git archive` + SHA-256), dossier Drive « Livrables v1.11.0 », miroir
bundle/zip + REPRISE/TACHES Drive, i18n FR/EN complet, LISEZMOI + README
à jour, version v1.11.0 au titre.
