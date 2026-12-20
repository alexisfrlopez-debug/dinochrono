# 🦖 DINOCHRONO — Fichier de reprise du projet

**Dernière mise à jour : 20/12/2026 — v1.0.0 livrée, publiée et sauvegardée.**

## Le projet en 30 secondes
Jeu **Windows autonome** (10/11 ×64, zéro dépendance) inspiré du dinosaure de
Chrome : plein écran, cartoon flat en couleurs, **une seule touche (ESPACE)**,
**10 tableaux-décors** qui s'enrichissent (Préhistoire → Égypte → Rome →
Moyen Âge → Far West → Usines → Années Néon → Époque actuelle → Futur 2199 →
Royaume magique), **pouvoirs bonus** (ailes, feu, cornes, transformation en
licorne volante, sablier), humour et anachronismes, **vitesse réglable
×0,5 → ×1,5**, progression et records sauvegardés. Livré en **installateur** +
**portable**. 60 FPS vérifiés en 1080p.
Pile : NW.js v0.122.0 (Chromium) + NSIS 3.13 ; tout le graphisme et le son
sont générés par le jeu (aucun asset externe hormis 2 polices).

## Où tout se trouve
### GitHub (code source + releases)
- Dépôt (privé) : https://github.com/alexisfrlopez-debug/dinochrono
- Release v1.0.0 (les 2 exe + LISEZMOI) :
  https://github.com/alexisfrlopez-debug/dinochrono/releases/tag/v1.0.0
- Clonage : `git clone https://github.com/alexisfrlopez-debug/dinochrono.git`
  (PAT GitHub classique 40 car. → bac à sable : `/home/z/my-project/upload/token_git.txt`)
- Branche `main`, étiquette `v1.0.0`.

### Google Drive
- Dossier projet (contient tout) :
  https://drive.google.com/drive/folders/1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74
- **Livrables v1.0** (2 exe + LISEZMOI) :
  https://drive.google.com/drive/folders/1fmq2ay2DpVCtQf_vSOTKmQdFPSmeXK9B
- **Miroir Git** :
  https://drive.google.com/drive/folders/1r61byfrFNmuK3Eb-tfhKuMnKpvW0bp6X
  - `dinochrono-miroir.git` : **bundle git complet** (historique + étiquettes),
    clonable directement : `git clone dinochrono-miroir.git dinochrono`
  - `dinochrono-source-v1.0.0.zip` : archive de la source telle que livrée
- Le présent fichier est à la racine du Drive.
- Accès programmatique : clé de service dans
  `/home/z/my-project/upload/physichong-4b3b7222b48c.json` (a accès au dossier
  projet). Scripts prêts à l'emploi : `scripts/drive_test.py`,
  `scripts/drive_upload.py` (upload résumable, sans limite de taille).

### Bac à sable (/home/z/my-project/)
```
dinochrono-repo/   ← LE dépôt git propre (source de vérité, poussé sur GitHub)
game/              ← code du jeu (copie de travail d'origine, identique à v1.0)
build/             ← scripts de packaging + exes compilés (régénérables)
scripts/           ← tests (shot.py, perf.py) + outils Drive (drive_*.py)
tools/             ← NSIS extrait (régénérable) + makensis.sh
download/          ← livrables générés (2 exe + LISEZMOI)
upload/            ← IDENTIFIANTS — jamais commités (exclus par .gitignore)
```

## Reprendre en 5 minutes (nouvelle session)
1. **Récupérer le code** (3 options) :
   - GitHub : `git clone https://github.com/alexisfrlopez-debug/dinochrono.git`
   - Bundle Drive : `git clone dinochrono-miroir.git dinochrono`
   - Zip Drive : dézipper `dinochrono-source-v1.0.0.zip`
2. **Reconstruire l'environnement** : `bash build/setup-env.sh`
   (NSIS local sans sudo, NW.js v0.122.0 win-x64, polices Luckiest Guy +
   Baloo 2, libs Python)
3. **Lancer / tester** :
   `python3 scripts/shot.py --url "file://$PWD/game/index.html" --out /tmp/t.png`
   puis ouvrir /tmp/t.png. Paramètres d'URL : `?era=0..9` ·
   `?etat=titre|menu|niveaux|options|succes|aide` · `?bot=1` (autopilote) ·
   `?dieu=1` (invincible) · `?pouvoir=licorne|feu|ailes|cornes|sablier` ·
   `?dist=2000` · `?vitesse=1.5`. FPS : `python3 scripts/perf.py "…"` (attendu : 60)
4. **Compiler** : `bash build/compiler.sh` → `download/Dinochrono-{Portable,Installateur}.exe`
5. **Publier** : pousser sur GitHub, puis joindre les exe à une nouvelle release
   (API : POST /repos/alexisfrlopez-debug/dinochrono/releases puis
   uploads.github.com/…). Les identifiants sont dans upload/ du bac à sable.

## Architecture du jeu (game/js/)
| Fichier | Rôle |
|---|---|
| `util.js` | maths, constantes CFG (physique du saut), sauvegarde (localStorage + `sauvegarde.json` à côté de l'exe), debug DBG |
| `audio.js` | WebAudio synthétisé : effets + séquenceur musical 16 pas (un thème par époque) |
| `art_core.js` | primitives cartoon, dino + licorne (`Char.draw`), items bonus, logo, portail |
| `eras.js` | **DONNÉES des 10 époques** : palettes, obstacles + blagues, airs, anachronismes, morts, musique, distance objectif — LE fichier à éditer pour ajouter une époque |
| `art_eras_a.js` / `art_eras_b.js` | décors parallaxe + dessins d'obstacles par époque (`EraArt.dessine`) |
| `entities.js` | particules, textes flottants, boules de feu, étiquettes humour, collisions pardonnantes |
| `game.js` | cœur : machine à états, physique, pouvoirs, progression, mode infini, bot de test |
| `ui.js` | écrans + menus 1 bouton (appui court = naviguer, maintien 0,42 s = valider), HUD, bandeaux |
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
Époques pirates / océan / espace · boss de fin d'époque · deuxième joueur ·
thèmes de couleur · traduction EN · mise à jour automatique.

## Confidentialité
Jeton GitHub, clé de service Drive et secret OAuth vivent dans
`/home/z/my-project/upload/` et sont **exclus par .gitignore** — vérifié :
aucun identifiant n'est commité, ni dans le dépôt GitHub ni dans le bundle
du Drive. Le dépôt GitHub est privé.
