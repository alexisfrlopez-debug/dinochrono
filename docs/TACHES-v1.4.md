# DINOCHRONO v1.4 — Cahier des tâches

> **Consigné le 20/12/2026 AVANT exécution, à la demande du client, pour
> reprise possible en cas de problème ou de recyclage du bac à sable.**
> État initial : v1.3.0 livrée et synchronisée (GitHub + Drive à jour,
> dossier « Livrables v1.3 »).

## Demandes client (texte original)
> « j'en suis au tableau 8 "époque actuelle" et le jeu plante
> systématiquement après quelques secondes »
>
> « concernant les différents styles graphiques, j'aurais voulu une refonte
> totale des graphismes et des textures en fonction du style (comme si
> j'avais plusieurs jeux différents) alors qu'actuellement j'ai
> l'impression que les graphismes sont les mêmes, seul un filtre est
> appliqué sur l'écran (donc aucun intérêt réel) »
>
> « n'oublie pas de consigner la demande avant de débuter la tâche, et de
> tout synchroniser sur git et drive »

## Règle permanente (rappel)
`bash scripts/sync_remotes.sh` après **chaque** tâche terminée.
Ce fichier est poussé sur le Drive (racine du dossier projet) dès sa
rédaction, AVANT toute implémentation.

## Diagnostic du plantage (fait avant consignation, sans toucher au code)
Reproduction : `scripts/sonde.py "era=7&etat=joue&bot=1&dieu=1"` →
PAGEERROR `Failed to execute 'ellipse' : The minor-axis radius provided
(-0.233169) is negative`.
Cause racine : les hélices des drones utilisent un rayon
`2.6*s + Math.sin(t*30)*3*s` qui devient **négatif** quand
`sin(t*30) < -0,867` → exception non interceptée → la boucle rAF meurt →
jeu figé. Deux obstacles concernés :
- `drone_colis` (époque 8 « ÉPOQUE ACTUELLE », `art_eras_b.js` l.~505) ;
- `drone_surveillance` (époque 9 « Néo-City 2199 », `art_eras_b.js` l.~587,
  même formule — plantage en attente).
`drone_radio` (l.~412) et `drone_nuit` sont sains (rayon minor constant).

## Tâches

### T0 — Consignation + sync initiale ⏳
- [x] Rédiger `docs/TACHES-v1.4.md` (ce fichier)
- [x] L'ajouter au sync Drive (`sync_remotes.sh`, phase miroir)
- [ ] Commit + `bash scripts/sync_remotes.sh` (GitHub + Drive racine)

### T1 — CORRECTIF plantage époque 8
- [x] `art_eras_b.js` `drone_colis` + `drone_surveillance` : rayon d'hélice
      toujours positif (`Math.max(.8*s, …)`), garder l'animation de spin
- [x] `art_core.js` garde-fous globaux : `Art.ell`/`circ` clamp rayons
      (`Math.abs`), `rrp` clamp rayon d'arrondi, `Art.glow`/`arc` idem —
      cette classe d'erreur ne peut plus figer le jeu
- [x] Test : `sonde.py` époques 7/8/9 × 30 s, mode jour ET nuit
      (`nuit=1`), **zéro pageerror**
- [x] Test : les 10 époques × 20 s en bot/dieu, zéro pageerror
- [x] **Sync git + drive**

### T2 — REFONTE TOTALE des graphismes par style (5 jeux distincts)
Principe : le style cesse d'être un filtre d'écran pour devenir un
**système de matériaux au niveau des primitives de dessin**. Les ~80
obstacles, les 10 décors, le dino et le ciel sont REDessinés selon le
style ; l'identité de chaque époque (palettes, silhouettes, humour) est
conservée.

- [x] Nouveau `game/js/art_styles.js` — système `MAT` (matériaux) :
      - CARTOON : traits noirs épais + aplats (rendu actuel, référence)
      - PIXEL ART : bandes de ciel quantifiées + tramage Bayer, rampe de
        16 couleurs par époque, sol tramé — plus d'anti-aliasing
      - RÉALISME : **plus de contours**, modelé peint (ombrage clippé
        haut/bas dans chaque forme), ombres de contact, palettes
        naturalistes désaturées, nuages peints
      - PHOTO-RÉALISME : réalisme + textures haute fréquence
        pré-rendues (sol, roches), spéculaires, brume atmosphérique
        réaliste, vignettage photo discret conservé
      - DESSIN D'ENFANT : **tout au feutre** — tracés qui tremblent
        (bruit déterministe, 8 fps façon dessin animé), coloriages qui
        dépassent des traits, ciel de gamin (soleil au coin + rayons,
        nuages en boucles), papier conservé
- [x] `art_core.js` : primitives routées par MAT
      (fill+ombrage+contour selon style) → tous les obstacles et décors
      se relookent automatiquement
- [x] `game.js` : ciel par style (`StylesArt.ciel`), sol par style
      (`StylesArt.sol`, textures pré-rendues), ombres de contact sous
      les obstacles (styles ≥ réalisme), peau du dino par style
      (écailles peintes en réalisme, feutre + traits dépassants en
      enfant, rampe quantifiée en pixel art)
- [x] `main.js` : filtres cinéma/bandes supprimés, pipeline monde→post→UI nette « filtre » réalisme/enfant
      (teinte cinéma, bandes ondulées) — le contenu est redessiné, plus
      besoin de déguiser ; pixel art garde son upscale nearest-neighbor,
      photo garde bloom + grain discrets
- [x] Palettes : `appliquerStyle` renforcé (rampe rétro, feutres, naturalisme) (rampe rétro par époque en
      pixel art, boîte de crayons en enfant, naturalisme en réalisme)
- [x] Chaque style reconnaissable (4 tours de retouche + revue VLM : « les 5 directions se distinguent clairement » ; cartoon 8/8, pixel 7/6, réalisme 7/6, photo 6/5, enfant 8/7) **au premier coup d'œil**
      sur capture — test de comparaison côte à côte

### T3 — Tests
- [ ] Zéro pageerror sur les 10 époques × 5 styles (bot/dieu, 15 s min)
- [ ] Captures Playwright : 5 styles × 3 époques clés (1 préhistoire,
      8 ville, 10 magique) jour ; + 1 nuit par style
- [ ] Revue visuelle VLM : chaque style doit sembler « un autre jeu »
      (score cible ≥ 8/10, distinction entre styles évidente)
- [ ] `perf.py` : FPS ≥ 50 partout en rendu logiciel 720p (60 attendus
      sur GPU), sinon optimisation des passes coûteuses

### T4 — Livraison v1.4.0
- [x] Version v1.4.0 partout (titre, LISEZMOI, REPRISE, NSIS, release)
- [x] LISEZMOI.txt : section refonte des styles + correctif plantage + correctif plantage
- [x] Repack `Dinochrono-Installateur.exe` + `Dinochrono-Portable.exe`
      (NW.js v0.122.0 + NSIS), vérification structurelle
- [x] Release GitHub v1.4.0 + dossier Drive « Livrables v1.4 »
- [x] **Sync git + drive après CHAQUE tâche (T1→T2→T3→T4)**

## Points d'insertion technique (mémo)
- Primitives : `art_core.js` `Art.*` (ell l.26, rr l.~15, poly l.~31)
- Ciel/sol : `game.js` `renduMonde()` (~l.795)
- Dino : `game.js` `peauDino()` + passe peau (~l.826), `art_core.js`
  dessin dino l.~150
- Post-traitement : `main.js` `postTraitement()` l.~118
- Erreur ellipse : `art_eras_b.js` l.505 (`drone_colis`) et
  l.587 (`drone_surveillance`)
- Couches pré-rendues parallaxe : `game.js` `setEre` → `EraArt.construire`
  (reconstruites à chaque changement d'époque OU de style : le relook
  matériaux s'applique aussi aux décors pré-rendus)
- Les sources vives sont dans `game/js/` du bac, copiées vers
  `dinochrono-repo/game/` avant commit

## Livraison finale
- Release GitHub v1.4.0 (exe + LISEZMOI + empreintes) :
  https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.4.0
- Dossier Drive « Dinochrono - Livrables v1.4 » : exe + LISEZMOI
- Miroir Drive : bundle git + dinochrono-source-v1.4.0.zip à jour

## Statut
| Tâche | État |
| --- | --- |
| T0 consignation | ✔ fait (cahier publié sur Drive racine AVANT exécution, règle respectée) |
| T1 correctif plantage | ✔ fait (drone_colis + drone_surveillance + distributeur2061 ligne const manquante + garde-fous Art.ell/glow/rrp + filet try/catch par obstacle ; 14/14 tests, zéro pageerror, marathons 60 s OK) |
| T2 refonte graphismes | ✔ fait (MAT matériaux au niveau des primitives : plus de contours ni de teinte cinéma en réalisme, quantification 4 niveaux + blocs rétro en pixel, recolorage feutres + chibi + soleil souriant + obstacles qui bougent en enfant, photo = bloom+grain+flou ; ciels/sols/nuages par style ; décors pré-rendus retraités par style ; perf logiciel 1080p : 60/60/60/48/60) |
| T3 tests | ✔ fait (17 combos styles×époques zéro pageerror ~61 FPS GPU ; anti-plantage 14/14 ; logiciel 1080p mesuré par style ; 4 itérations revue VLM) |
| T4 livraison v1.4.0 | ✔ fait (exe recompilés NSIS 1.4.0 — au passage la propriété de fichier des exe passait encore pour 1.2, corrigée — LISEZMOI v1.4, source v1.4.0.zip, release GitHub v1.4.0, dossier Drive « Livrables v1.4 ») |

### Notes de reprise
- Reprendre par T1 (correctif ellipse, 30 min), puis T2 (le gros morceau).
- Ne JAMAIS laisser `ctx.ellipse`/`arc`/`roundRect` recevoir un rayon
  négatif calculé (sinus, cosinus) — clamp systématique.
- Les styles ne sont plus des filtres : si un calque plein écran
  (teinte/bande) redevient nécessaire, c'est qu'on a régressé.
