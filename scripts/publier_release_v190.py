#!/usr/bin/env python3
"""Publie la release GitHub v1.9.0 de DINOCHRONO (release + assets + SHA-256)."""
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
        'tag_name': 'v1.9.0',
        'name': 'DINOCHRONO v1.9.0 — Style Roulette mode, full 3D power-ups, progressive era transitions',
        'body': (
            '## 🦖 DINOCHRONO v1.9.0 — The run that repaints itself\n\n'
            '### STYLE ROULETTE — new mode (main menu)\n'
            '- The endless run that STARTS IN CARTOON; magic PALETTE pickups\n'
            '  REPAINT the whole world into the next art style on the fly:\n'
            '  pixel art, realism, photo, kid drawing, photo animé, back to\n'
            '  cartoon… your chosen style is safely restored afterwards.\n'
            '- New achievement "Kaleidoscope": 6 palettes in a single run.\n'
            '- Fully bilingual FR/EN.\n\n'
            '### FULL 3D POWER-UPS\n'
            '- Wings and unicorn were missing from the 3D race since v1.5:\n'
            '  they now drop like every other bonus, and SPACE flaps the\n'
            '  wings (soft flight gravity, ceiling, ground relaunch).\n\n'
            '### PROGRESSIVE ERA TRANSITIONS\n'
            '- In endless mode (2D, 3D and Style Roulette), eras now\n'
            '  CROSS-FADE into one another (~2.6 s): parallax layers blend,\n'
            '  sky/ground/haze palette interpolates continuously, 3D wall\n'
            '  materials and big scenery fade — no more white flash.\n\n'
            '### Verification\n'
            '- scripts/test_v19.py (33 checks) all green; full regression\n'
            '  suite green (v17, v15, dinos, nav, replay, jump, styles,\n'
            '  crash-guard 14/14, difficulty, cycle).\n'
            '- 1080p software-render FPS: roulette 60, transitions 60\n'
            '  (57 at 1.5× speed), 3D 59-60.\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.9.0.zip** — source of this version\n\n'
            '### Minimal configuration\n'
            'Windows 10/11 64 bits — no dependencies — ~600 MB disk space.\n'
            'On first launch Windows may show a SmartScreen warning:\n'
            '“More info” > “Run anyway”.\n\n'
            '### SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.9.0…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.9.0.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.9.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
