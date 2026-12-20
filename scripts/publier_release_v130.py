#!/usr/bin/env python3
"""Publie la release GitHub v1.3.0 de DINOCHRONO (release + assets + SHA-256)."""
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
            with open(sortif := sortie, 'wb') as f:
                f.write(brut)
        return json.loads(brut) if brut else None


def main():
    token = open(TOKEN_FILE).read().strip()
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')

    corps = {
        'tag_name': 'v1.3.0',
        'name': 'DINOCHRONO v1.3.0 — Cycle jour/nuit + 5 styles graphiques',
        'body': (
            '## 🦖 DINOCHRONO v1.3.0 — Cycle jour/nuit + 5 styles graphiques\n\n'
            '### Nouveautés\n'
            '- **CYCLE JOUR/NUIT progressif** : le crépuscule tombe en douceur, la lune '
            'et les étoiles se lèvent, les lucioles apparaissent, puis l\'aube revient '
            '(cycle de 96 s). Options : DYNAMIQUE / TOUJOURS JOUR / TOUJOURS NUIT.\n'
            '- **Obstacles différents la nuit** : chaque époque a sa faune nocturne aux '
            'yeux luisants — raptor et champignon phosphorescent en Préhistoire, momie '
            'et scorpion en Égypte, fantôme et loup-garou au Moyen Âge, coyote et '
            'bandit au Far West, lampe à lava et spectre synthé dans les Années Néon, '
            'bug logiciel matérialisé en 2199…\n'
            '- **5 STYLES GRAPHIQUES** dans Menu > OPTIONS > GRAPHISMES : CARTOON, '
            'PIXEL ART (vrais gros pixels), RÉALISME (couleurs sobres, lumière cinéma, '
            'dino volumétrique), PHOTO-RÉALISME (profondeur de champ, bloom, grain), '
            'DESSIN D\'ENFANT (papier, feutres, tracés qui tremblent).\n'
            '- **Nouveau succès « Chauve-souris d\'or »** : traverser une nuit complète '
            'en un seul run.\n'
            '- Correctif écrans Windows à 125 % / 150 % (devicePixelRatio) et '
            'performances : plus aucun filtre coûteux, calques pré-rendus.\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique (Program '
            'Files, raccourcis, désinstallateur)\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu (idéal '
            'clé USB)\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.3.0.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.3.0…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.3.0.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.3.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
