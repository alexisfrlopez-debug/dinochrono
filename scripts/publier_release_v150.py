#!/usr/bin/env python3
"""Publie la release GitHub v1.5.0 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.5.0',
        'name': 'DINOCHRONO v1.5.0 — Course 3D + Résolution réglable + bouton Quitter',
        'body': (
            '## 🦖 DINOCHRONO v1.5.0 — Course 3D, résolution réglable, bouton Quitter\n\n'
            '### Nouveautés\n'
            '- **COURSE 3D** — un tout nouveau mode de jeu en pseudo-3D : les '
            'obstacles arrivent **de face** sur une route en perspective.\n'
            '  - **Flèches ←/→** : déplacer le dinosaure à gauche et à droite '
            'pour esquiver les obstacles ;\n'
            '  - **ESPACE** : sauter (même hauteur variable qu\'en 2D) ;\n'
            '  - **V** : basculer entre la **vue 3e personne** (le dino devant '
            'vous) et la **vue 1re personne** (dans la tête du dino) — le choix '
            'est sauvegardé ;\n'
            '  - les 10 époques, la difficulté, le cycle jour/nuit (obstacles '
            'nocturnes compris), les anachronismes, la progression et les '
            'records sont partagés avec le mode classique ;\n'
            '  - décor au bord de la route propre à chaque époque, obstacles '
            'volants à sauter ou esquiver, portail de fin de tableau en 3D ;\n'
            '  - nouveau succès **« Pilote du paradoxe »** (atteindre 800 m en '
            'course 3D).\n'
            '- **RÉSOLUTION réglable** (Menu > OPTIONS) — AUTO, 1080p, 720p ou '
            '540p : à baisser si le jeu rame sur votre machine, l\'image reste '
            'plein écran et le rendu gagne beaucoup en fluidité.\n'
            '- **QUITTER** — le menu principal a enfin son bouton QUITTER : '
            'sauvegarde puis fermeture propre du jeu (plus besoin d\'Alt+F4).\n'
            '- Les 5 styles graphiques (cartoon, pixel art, réalisme, '
            'photo-réalisme, dessin d\'enfant) restent tous disponibles et '
            'fonctionnent aussi en course 3D.\n'
            '- Performances vérifiées : 60 FPS en 1080p (rendu logiciel) dans '
            'les deux modes.\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique (Program '
            'Files, raccourcis, désinstallateur)\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu '
            '(idéal clé USB)\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.5.0.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.5.0…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.5.0.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.5.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
