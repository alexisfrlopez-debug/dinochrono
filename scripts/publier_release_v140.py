#!/usr/bin/env python3
"""Publie la release GitHub v1.4.0 de DINOCHRONO (release + assets + SHA-256)."""
import hashlib
import json
import os
import sys
import urllib.request

DL = '/home/z/my-project/download'
REPO_API = 'https://api.github.com/repos/alexisfrlopez-debug/dinochrono'
TOKEN_FILE = '/home/z/my-project/upload/token_git.txt'


def sha256(chemin):
    h = hashlib.sha256()
    with open(chemin, 'rb') as f:
        for morceau in iter(lambda: f.read(1 << 20), b''):
            h.update(morceau)
    return h.hexdigest()


def api(method, url, token, donnees=None, ctype='application/json', sortie=None):
    req = urllib.request.Request(url, method=method)
    req.add_header('Authorization', f'token {token}')
    req.add_header('Accept', 'application/vnd.github+json')
    req.add_header('User-Agent', 'dinochrono-release')
    corps = None
    if donnees is not None:
        corps = donnees if isinstance(donnees, bytes) else json.dumps(donnees).encode()
        req.add_header('Content-Type', ctype)
    with urllib.request.urlopen(req, corps) as r:
        brut = r.read()
        if sortie:
            with open(sortie, 'wb') as f:
                f.write(brut)
        return json.loads(brut) if brut else None


def main():
    token = open(TOKEN_FILE).read().strip()
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')

    corps = {
        'tag_name': 'v1.4.0',
        'name': 'DINOCHRONO v1.4.0 — Refonte totale des 5 styles graphiques + correctifs',
        'body': (
            '## 🦖 DINOCHRONO v1.4.0 — Refonte totale des styles graphiques\n\n'
            '### Nouveautés\n'
            '- **REFONTE TOTALE DES 5 STYLES GRAPHIQUES** : les styles ne sont plus des '
            'filtres appliqués à l\'écran — chaque style **redessine le jeu** au niveau '
            'des primitives de dessin (système de matériaux `MAT`) :\n'
            '  - **CARTOON** : le style officiel, aplats et contours marqués ;\n'
            '  - **PIXEL ART** : écran entier recomposé en gros pixels, palette rétro '
            'posterisée (4 teintes par couleur), ciel à bandes tramées, nuages en '
            'blocs, sol tramé ;\n'
            '  - **RÉALISME** : les contours disparaissent, chaque forme est modelée '
            '(lumière zénithale, ombres de contact, rim light), écailles peintes sur '
            'le dino, ciels et sols atmosphériques, palettes naturalistes ;\n'
            '  - **PHOTO-RÉALISME** : la peinture vue par un objectif — lueur bloom, '
            'flou de profondeur de champ, grain argentique, vignettage d\'objectif, '
            'avec le dino maintenu bien lisible pour jouer ;\n'
            '  - **DESSIN D\'ENFANT** : tout au feutre sur papier — traits tracés deux '
            'fois qui tremblent comme un dessin animé, coloriages qui dépassent des '
            'traits, dino à grosse tête de gamin, soleil souriant, obstacles qui '
            'bougent, décors recolorés à la boîte de feutres.\n'
            '- L\'interface reste **nette** par-dessus le style (pipeline monde → '
            'post-traitement → UI).\n'
            '- **CORRECTIFS DE PLANTAGE** : le jeu ne fige plus à l\'Époque actuelle '
            '(8e tableau) ni à Néo-City — rayons d\'hélices négatifs (drones), '
            'définition manquante (distributeur de sodas 2199) ; garde-fous sur toutes '
            'les primitives et filet de sécurité par obstacle : plus aucun dessin ne '
            'peut figer la boucle de jeu.\n'
            '- Performances vérifiées : 60 FPS (cartoon/pixel/réalisme/enfant) et '
            '48 FPS (photo-réalisme) en rendu logiciel 1080p sans GPU ; 60 FPS sur '
            'machine avec carte graphique.\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique (Program '
            'Files, raccourcis, désinstallateur)\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu (idéal '
            'clé USB)\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.4.0.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.4.0…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.4.0.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.4.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
