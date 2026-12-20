#!/usr/bin/env python3
"""Publie la release GitHub v1.6.1 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.6.1',
        'name': 'DINOCHRONO v1.6.1 — Murets & grands décors en course 3D, correctifs PHOTO ANIMÉ',
        'body': (
            '## 🦖 DINOCHRONO v1.6.1 — La course 3D gagne ses frontières\n\n'
            '### COURSE 3D\n'
            '- **MURETS de piste** : la piste est désormais délimitée du décor par '
            'deux murets bas en perspective, au matériau de l\'époque (pierre taillée, '
            'bois, métal riveté, barrière à bandes jaunes, néon à liseré lumineux, '
            'bonbon rayé) — le parement alterné des segments sert de repère de vitesse.\n'
            '- **GRANDS DÉCORS hors piste** : les silhouettes qu\'on voyait en fond '
            'des modes 2D s\'élèvent désormais au bord du couloir, vus de face — '
            'volcans fumants, pyramides, colisée et aqueducs, châteaux forts, mesas, '
            'usines, tours néon, mégatours, château bonbon… **ils grandissent à '
            'mesure qu\'ils approchent de la caméra** puis s\'estompent dans la '
            'brume. Tous les styles graphiques s\'appliquent (pré-rendu en cache '
            'pour rester fluide).\n\n'
            '### PHOTO ANIMÉ (style Mortal Kombat) — correctifs\n'
            '- **Dino vu de dos en course 3D** : nouveau sprite photo arrière (le '
            'même jouet T-Rex, re-photographié de derrière) — plus de profil '
            'face à la caméra.\n'
            '- **Nuit lisible** : le ciel photo s\'assombrit franchement la nuit '
            '(bleu nuit profond, étoiles enfin visibles, lune) — jour et nuit se '
            'distinguent nettement, en 2D comme en 3D.\n'
            '- **Écritures nettes** : points bonus, « LE PORTAIL ! » et étiquettes '
            'humour sont dessinés APRÈS le post-traitement rétro — la '
            'posterisation/scanlines ne les rendait plus lisibles.\n\n'
            '### Vérification\n'
            '- Captures VLM multi-époques (murets, décors, perspective, zéro '
            'glitch), jour/nuit 2D+3D distincts, dino de dos confirmé, étiquette '
            'lisible.\n'
            '- FPS 1080p : 60 (cartoon/pixel/enfant), 56–60 en PHOTO ANIMÉ.\n'
            '- Suites Playwright : test_rejouer_3d OK, test_styles_v16 TOUT OK, '
            'test_v15 TOUS LES TESTS PASSENT.\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.6.1.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.6.1…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.6.1.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.6.1 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
