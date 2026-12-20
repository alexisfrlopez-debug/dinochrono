#!/usr/bin/env python3
"""Publie la release GitHub v1.6.0 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.6.0',
        'name': 'DINOCHRONO v1.6.0 — Nouveau style « PHOTO ANIMÉ » façon Mortal Kombat',
        'body': (
            '## 🦖 DINOCHRONO v1.6.0 — 6e style graphique : PHOTO ANIMÉ\n\n'
            '### Des vraies photos, digitisées comme en 1992\n'
            'Le style **PHOTO ANIMÉ** (Menu > OPTIONS > GRAPHISMES) reprend '
            'l\'astuce légendaire de *Mortal Kombat* : de **vraies photos** '
            'récupérées sur internet, découpées puis **digitisées** (palette '
            'limitée, trame, scanlines de borne d\'arcade) :\n'
            '- le dinosaure devient un **jouet T-Rex photographique**, animé '
            'à l\'ancienne (course saccadée en 4 frames, pose de saut, chute '
            'au sol à la mort) ;\n'
            '- le **cactus saguaro** et le **rocher** sont de vraies photos ;\n'
            '- **ciel photo**, **nuages découpés**, **sable** et **textures de '
            'pierre** sur tout le reste du monde ;\n'
            '- post-traitement écran : posterisation 6 niveaux + trame '
            'ordonnée + scanlines CRT + vignettage + grain argentique.\n\n'
            'Fonctionne **partout** : les 10 époques, la course 3D (billboards '
            'photo), le cycle jour/nuit (les photos suivent la nuit). Les 5 '
            'autres styles sont inchangés, et le style retombe proprement sur '
            'le rendu vectoriel si un asset manque.\n\n'
            '### Vérification\n'
            '- Test Playwright (`scripts/test_styles_v16.py`) : 2D, nuit, '
            'course 3D, Néo-City, sélection du style dans OPTIONS (6 styles '
            'dans le cycle), sprites photo réellement blittés (257 blits/0,8 s), '
            'repli sans assets, zéro erreur de page (~61 FPS).\n'
            '- Captures visuelles validées (dino photo, obstacles photo, ciel, '
            'scanlines).\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique (Program '
            'Files, raccourcis, désinstallateur)\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu '
            '(idéal clé USB)\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.6.0.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.6.0…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.6.0.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.6.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
