#!/usr/bin/env python3
"""Publie la release GitHub v1.6.2 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.6.2',
        'name': 'DINOCHRONO v1.6.2 — Course 3D assainie (décors hors piste) + PHOTO ANIMÉ lisible et cohérent',
        'body': (
            '## 🦖 DINOCHRONO v1.6.2 — Les zones de décor enfin propres, le PHOTO ANIMÉ enfin lisible\n\n'
            '### COURSE 3D\n'
            '- **Obstacles sur les murets — cause racine corrigée** : un décalage '
            'binaire signé rendait le modulo de placement NÉGATIF — des sprites de '
            'décor se posaient SUR les murets, voire DANS la piste, et on les '
            'prenait pour des obstacles mal placés. Corrigé (décalages non signés).\n'
            '- **Zones de décor refondues** : le « décor au bord de piste » '
            '(cactus, rochers et anachronismes dessinés juste derrière les '
            'murets — des sosies des obstacles de jeu) est SUPPRIMÉ : hors piste, '
            'on ne trouve plus QUE les décors de fond des tableaux 2D — volcans, '
            'pyramides, colisée, châteaux, mesas, tours néon…\n'
            '- **Décors plus présents** : rangées deux fois plus rapprochées, '
            'empreinte au sol intégralement au-delà des murets (vérifiée '
            'géométriquement) — les zones de décor sont peuplées près comme au '
            'loin, et tout grandit toujours à l\'approche de la caméra.\n'
            '- Les obstacles de jeu restent strictement SUR la piste.\n\n'
            '### PHOTO ANIMÉ — lisibilité et cohérence\n'
            '- **Contours sur toutes les polices** : en style PHOTO ANIMÉ, tout '
            'texte (menus, options, valeurs, sous-titres, HUD, noms des '
            'dinosaures) reçoit un contour sombre automatique — plus rien '
            'd\'illisible sur la photo-texture.\n'
            '- **Le même dino au menu et en jeu** : le dinosaure photographié '
            'est TEINTÉ par la peau choisie — le menu « MON DINO » et le jeu '
            '(2D comme 3D, vu de dos) affichent exactement le MÊME dinosaure : '
            'vert, rose, bleu, orange, menthe ou violet (le pouvoir licorne '
            'teinte aussi la photo).\n\n'
            '### Vérification\n'
            '- Sonde géométrique dédiée : zéro décor empiétant sur piste/murets '
            '(3 époques sondées).\n'
            '- Captures VLM : murets + décors denses hors piste, aucun '
            'obstacle-décor sur les murets ; menu 6 teintes distinctes = dino '
            'de jeu ; options/HUD lisibles avec contours ; nuit profonde '
            '(aucune régression v1.6.1).\n'
            '- Suites Playwright : test_rejouer_3d OK, test_styles_v16 TOUT OK, '
            'test_v15 TOUS LES TESTS PASSENT, test_dinos TOUS PASS.\n'
            '- FPS 1080p en course 3D : 60 (cartoon), 60 (photo animé).\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.6.2.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.6.2…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.6.2.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.6.2 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
