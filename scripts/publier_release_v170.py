#!/usr/bin/env python3
"""Publie la release GitHub v1.7.0 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.7.0',
        'name': 'DINOCHRONO v1.7.0 — FR/EN, accélération progressive, JEU ORIGINAL, bestiaire',
        'body': (
            '## 🦖 DINOCHRONO v1.7.0 — The game speaks English now\n\n'
            '### LANGUAGE — FR / EN (Options > LANGUAGE)\n'
            '- The ENTIRE game switches between French and English on the\n'
            '  fly: menus, HUD, obstacle jokes, deaths, achievements, dino\n'
            '  names… down to the signs painted on the sprites (SALOON\n'
            '  becomes CLOSED, À SAISIR becomes FOR SALE).\n'
            '- Number formats follow the language (1 234 567 / 1,234,567).\n\n'
            '### PROGRESSIVE SPEED-UP (option)\n'
            '- Like the original game: the run starts slow and keeps\n'
            '  accelerating up to the portal (×1.5 — ×1.49 in endless mode).\n'
            '- Live "accel ×N" factor in the HUD.\n\n'
            '### ORIGINAL GAME (main menu)\n'
            '- The 2014 browser classic, playable as is: monochrome pixelated\n'
            '  desert, cacti and pterodactyls, ever-increasing speed, colors\n'
            '  inverted every 700 points, authentic GAME OVER, dedicated HI\n'
            '  score. No colors. No mercy.\n\n'
            '### OBSTACLES — THE TIME BESTIARY (main menu)\n'
            '- Every obstacle of every era on its own card, drawn by its own\n'
            '  in-game painter, complete with its one-line joke. AIR and\n'
            '  NIGHT badges included. SPACE or ←/→ to switch eras.\n\n'
            '### Verification\n'
            '- New suite `scripts/test_v17.py`: ALL TESTS PASS (i18n, measured\n'
            '  acceleration, original mode end-to-end, bestiary ×10 eras).\n'
            '- test_v15 / test_nav_difficulte / test_dinos: all updated & green.\n'
            '- 1080p software-render FPS: original 60 (equal load), bestiary\n'
            '  60, cartoon 60.\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.7.0.zip** — source of this version\n\n'
            '### Minimal configuration\n'
            'Windows 10/11 64 bits — no dependencies — ~600 MB disk space.\n'
            'On first launch Windows may show a SmartScreen warning:\n'
            '“More info” > “Run anyway”.\n\n'
            '### SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.7.0…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.7.0.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.7.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
