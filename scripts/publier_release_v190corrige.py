#!/usr/bin/env python3
"""Correctif release GitHub v1.9.0 : remplace les 2 exes cassés (runtime
incomplet — nw.dll manquante) par les exes recompilés et met à jour le
corps de la release (SHA-256 + note de correctif)."""
import hashlib
import json
import os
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


def api(method, url, token, donnees=None, ctype='application/json'):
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
        return json.loads(brut) if brut else None


def main():
    token = open(TOKEN_FILE).read().strip()
    rel = api('GET', f'{REPO_API}/releases/tags/v1.9.0', token)
    rid = rel['id']
    print('Release v1.9.0 :', rel['html_url'])

    # 1. suppression des 2 assets cassés
    for a in rel['assets']:
        if a['name'] in ('Dinochrono-Installateur.exe', 'Dinochrono-Portable.exe'):
            api('DELETE', f"{REPO_API}/releases/assets/{a['id']}", token)
            print('asset cassé supprimé :', a['name'], f"({a['size']:,} octets)")

    # 2. envoi des exes corrigés
    for nom in ('Dinochrono-Installateur.exe', 'Dinochrono-Portable.exe'):
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    # 3. corps de la release : note de correctif + SHA-256 à jour
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.9.0',
        'name': rel['name'],
        'body': (
            '## 🦖 DINOCHRONO v1.9.0 — The run that repaints itself\n\n'
            '> **Hotfix 2026-12-22 — full runtime restored.** The installers\n'
            '> first published on 2026-12-21 were only ~59 MB because the\n'
            '> build sandbox had lost `nw.dll` (317 MB, the Chromium core of\n'
            '> the NW.js runtime) between v1.6.2 and v1.7.0: they would NOT\n'
            '> start on Windows (« nw.dll not found »). Both executables have\n'
            '> been rebuilt with the complete official runtime and re-uploaded.\n'
            '> The SHA-256 below apply to the corrected files.\n\n'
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
    api('PATCH', f'{REPO_API}/releases/{rid}', token, corps)
    print('Corps de la release mis à jour (note de correctif + empreintes).')
    print('CORRECTIF RELEASE v1.9.0 PUBLIÉ ✔')


if __name__ == '__main__':
    main()
