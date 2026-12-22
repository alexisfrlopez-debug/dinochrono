#!/usr/bin/env python3
"""DINOCHRONO v1.13.3 — publie la release GitHub (exes + empreintes SHA-256).
Modélisé sur publier_release_v1132.py. L'étiquette v1.13.3 doit déjà exister
sur GitHub (poussée avec main+tags AVANT ce script). Le corps couvre
l'instruction du dossier « Instructions » du Drive : ligne d'horizon derrière
tous les décors (2D) + animations non volantes ancrées au sol (2D)."""
import hashlib
import json
import os
import urllib.error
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

    # 0. l'étiquette v1.13.3 doit exister (poussée avec main+tags)
    try:
        api('GET', f'{REPO_API}/git/refs/tags/v1.13.3', token)
        print('étiquette v1.13.3 déjà présente')
    except urllib.error.HTTPError:
        raise SystemExit('ÉCHEC : étiquette v1.13.3 absente de GitHub — poussez main+tags d\'abord')

    # 1. créer la release (échec propre si elle existe déjà)
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.13.3',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.13.3 — Photo animé without film grain & larger defeat-parade speech bubbles',
        'body': (
            '## 🦖 DINOCHRONO v1.13.3 — two readability fixes\n\n'
            '(the pending instruction 2.txt from the project Drive "Instructions"\n'
            'folder, now executed and archived)\n\n'
            '### PHOTO ANIMÉ: THE FILM GRAIN IS GONE\n'
            'Client feedback: "in the photo animé graphic mode there is a\n'
            'foreground layer adding grain to the image, it is not very\n'
            'pleasant — remove it so the image is as sharp as in the defeat\n'
            'cinematic." The grain lived in TWO places, both absent from the\n'
            'defeat cinematic (which paints after the post-processing, on\n'
            'the clean layer): the pre-rendered foreground overlay of\n'
            'main.js (scanlines + 0.09-alpha film grain + vignette, blitted\n'
            'over the whole image) and the grain baked into the decor tiles\n'
            '(TraitementTuiles style 5, 0.13 alpha). Both are removed; the\n'
            'CRT scanlines and the lens vignette STAY — they are the arcade\n'
            'identity of the style — and the photo-realism style keeps its\n'
            'own grain (the feedback only targeted photo animé). Probe\n'
            'proof: re-posterising the style-5 decor tiles is a NO-OP now\n'
            '(zero non-quantised pixel on loin/mi/sol versus 7,796 baked-\n'
            'grain deviations on v1.13.2); VLM review: "clean image with\n'
            'no film-grain speckle", scanlines still visible.\n\n'
            '### BIGGER FONTS IN THE DEFEAT-PARADE SPEECH BUBBLES\n'
            'Client feedback: "enlarge the fonts in the defeat cinematic\n'
            'bubbles to make them easier to read." The mocking bubbles of\n'
            'the victory parade go from 15.5px to 21px (boxes 58/80 to\n'
            '78/108px, tail, line spacing and wrap margin scaled alike).\n'
            'The two-line wrap still absorbs the longest taunts in French\n'
            'AND English (423/424px ≤ 426 with the longest obstacle name\n'
            'of the ten eras). Screen probe: the tallest cream run measures\n'
            '78×s against 58×s before (scale-aware, the game targets\n'
            '1080p); VLM review: "clearly larger and very legible", no\n'
            'overflow.\n\n'
            '### Verification\n'
            '- New scripts/test_v1133.py (17 checks) — all green on\n'
            '  v1.13.3, targeted RED on v1.13.2 (9 failures: grain in\n'
            '  overlay and tiles, 15.5px fonts);\n'
            '- full regression suite green (18 suites: v1132, v1131, v113,\n'
            '  v112, v111, v110, v19, v17, v15, styles_v14, styles_v16,\n'
            '  dinos, nav, crash-guard, jump, i18n, replay-3D, difficulty);\n'
            '- VLM review of captures: sharp gameplay (Egypt, Prehistory),\n'
            '  readable enlarged bubbles (cartoon and photo animé).\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.13.3.zip** — source of this version\n\n'
            '### Minimal configuration\n'
            'Windows 10/11 64 bits — no dependencies — ~600 MB disk space.\n'
            'On first launch Windows may show a SmartScreen warning:\n'
            '"More info" > "Run anyway".\n\n'
            '### SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
        'draft': False,
        'prerelease': False,
    }
    try:
        rel = api('POST', f'{REPO_API}/releases', token, corps)
    except urllib.error.HTTPError as e:
        if e.code == 422:
            raise SystemExit('ÉCHEC : release v1.13.3 déjà existante — rien fait')
        raise
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    # 2. téléverser les assets (exes + LISEZMOI + zip source)
    for nom, chemin in (
        ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
        ('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
        ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt'),
        ('dinochrono-source-v1.13.3.zip', f'{DL}/dinochrono-source-v1.13.3.zip'),
    ):
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('RELEASE v1.13.3 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
