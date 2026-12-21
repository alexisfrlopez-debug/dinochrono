#!/usr/bin/env python3
"""Publie la release GitHub v1.8.0 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.8.0',
        'name': 'DINOCHRONO v1.8.0 — Licence + photo animé CC0, dino articulé, obstacles de face',
        'body': (
            '## 🦖 DINOCHRONO v1.8.0 — Legally clean, nicely facing you\n\n'
            '### LICENSE — PolyForm Noncommercial 1.0.0\n'
            '- Free for any NONCOMMERCIAL use: play, copy, modify, share\n'
            '  (individuals, family, school, charity events).\n'
            '- COMMERCIAL use (resale, embedding in a product, promo)\n'
            '  requires a paid license from the author — contact via this\n'
            '  repository. Full text in the LICENSE file.\n'
            '- Neither MIT nor GPLv3 could guarantee the author any\n'
            '  revenue: both allow commercial use. PolyForm-NC is the\n'
            '  license that matches the request (dual-licensing model).\n\n'
            '### PHOTO ANIMÉ — 100% original CC0 images\n'
            '- Every internet-sourced photo replaced by images CREATED for\n'
            '  this project (dedicated to the public domain, CC0).\n'
            '- The photo T-Rex is now ARTICULATED in stop-motion: the same\n'
            '  toy photographed in 5 running poses (limbs actually move\n'
            '  between frames), leap pose, exhausted pose for the crash.\n'
            '- Photo obstacles extended: cactus, rock, skull, palm, column,\n'
            '  barrel, crate, amphora, mushroom, pterodactyl (side view in\n'
            '  2D, FRONT view in 3D) — a truly different flavor.\n\n'
            '### FACING & FIXES\n'
            '- 2D: every side-profile obstacle now FACES the dinosaur\n'
            '  (lion, dragon, vulture, pigeon, car, unicorn, night\n'
            '  creatures…) — front-facing ones untouched.\n'
            '- 3D: all obstacles now come FACING THE CAMERA — a full set of\n'
            '  front-view painters (chariot, lion, eagle, javelin…).\n'
            '- 3D: the horizon haze now sits in the BACKGROUND — no more\n'
            '  fog band overlaying close obstacles.\n'
            '- Bestiary arrows finally point the right way.\n'
            '- Typos fixed (APPUIE SUR ESPACE, ADOPTE TON DINO), night rat\n'
            '  obstacle renders, tainted-canvas boot crash guarded.\n\n'
            '### Verification\n'
            '- Repo suites all green (v17, v15, dinos, nav, replay, jump,\n'
            '  styles, crash-guard, difficulty).\n'
            '- 1080p software-render FPS: photo 2D 60, photo 3D 60,\n'
            '  cartoon 60.\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.8.0.zip** — source of this version\n\n'
            '### Minimal configuration\n'
            'Windows 10/11 64 bits — no dependencies — ~600 MB disk space.\n'
            'On first launch Windows may show a SmartScreen warning:\n'
            '“More info” > “Run anyway”.\n\n'
            '### SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.8.0…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.8.0.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.8.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
