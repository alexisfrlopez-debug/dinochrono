#!/usr/bin/env python3
"""Publie la release GitHub v1.5.3 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.5.3',
        'name': 'DINOCHRONO v1.5.3 — Correctif : le mode 3D reste actif après une défaite',
        'body': (
            '## 🦖 DINOCHRONO v1.5.3 — correctif\n\n'
            '### Mode 3D conservé après une défaite\n'
            'En mode 3D, après une défaite (ESPACE court : rejouer), la nouvelle '
            'partie repartait **en 2D** au lieu de rester en 3D : la relance ne '
            'transmettait pas le mode au moteur. Désormais **toutes les relances '
            'de la même partie conservent le mode 3D** :\n'
            '- défaite → rejouer ;\n'
            '- pause → RECOMMENCER ;\n'
            '- tableau terminé → tableau suivant ;\n'
            '- victoire finale → course infinie.\n\n'
            "Les lancements volontaires depuis le menu restent inchangés "
            '(AVENTURE = 2D, COURSE 3D = 3D, sélection de tableau = 2D).\n\n'
            '### Vérification\n'
            '- Test Playwright (`scripts/test_rejouer_3d.py`) : mort réelle par '
            'collision en 3D puis ESPACE court simulé → la nouvelle partie est '
            'bien en 3D (caméra remise à zéro) ; idem pour recommencer, niveau '
            'suivant et victoire → infinie.\n'
            '- Contre-épreuve : le menu AVENTURE lance toujours en 2D.\n'
            '- Zéro erreur de page.\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique (Program '
            'Files, raccourcis, désinstallateur)\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu '
            '(idéal clé USB)\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.5.3.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.5.3…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.5.3.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.5.3 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
