#!/usr/bin/env python3
"""DINOCHRONO v1.13.2 — publie la release GitHub (exes + empreintes SHA-256).
Modélisé sur publier_release_v1131.py. L'étiquette v1.13.2 doit déjà exister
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

    # 0. l'étiquette v1.13.2 doit exister (poussée avec main+tags)
    try:
        api('GET', f'{REPO_API}/git/refs/tags/v1.13.2', token)
        print('étiquette v1.13.2 déjà présente')
    except urllib.error.HTTPError:
        raise SystemExit('ÉCHEC : étiquette v1.13.2 absente de GitHub — poussez main+tags d\'abord')

    # 1. créer la release (échec propre si elle existe déjà)
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.13.2',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.13.2 — Horizon line behind every decor & grounded background scenes (2D)',
        'body': (
            '## 🦖 DINOCHRONO v1.13.2 — two 2D rendering fixes\n\n'
            '(the pending instruction from the project Drive "Instructions"\n'
            'folder, now executed and archived)\n\n'
            '### THE HORIZON LINE NOW PASSES BEHIND ALL DECORS\n'
            'The ground line used to be painted LAST, on top of the\n'
            'background: the classic JEU ORIGINAL trait lived inside the\n'
            '"sol" tile (drawn after the far and mid layers, slicing\n'
            'through mesas and cacti) and the style traits (pixel dither,\n'
            'realistic light edge, crayon line) were traced after the mid\n'
            'layer, cutting across trunks. A dedicated `Jeu.ligneHorizon`\n'
            'pass is now painted BEFORE the far layer — the very first\n'
            'thing after the sky — with `StylesArt.ligneHorizon` for the\n'
            'style traits; every mountain, pyramid, tree or cactus covers\n'
            'the line where it stands, and the line only runs in the gaps\n'
            'like a real horizon. Probe proof: rendered line went from\n'
            '1 276-1 280 CONTINUOUS pixels on v1.13.1 to 52-84\n'
            'INTERRUPTED pixels on v1.13.2 (original mode), and the sol\n'
            'tile of the original era went from 506 dark head pixels to\n'
            'zero.\n\n'
            '### NON-FLYING BACKGROUND SCENES ARE GROUNDED\n'
            'In 2D, every background scene hovered high above the horizon\n'
            '(3D already grounded everything): star "GAG !" easter eggs at\n'
            'gy-190, night folklore tapestry at gy-236, hidden-word panels\n'
            'at gy-236, the crowned end-of-era guardian at gy-140, and the\n'
            'GAG! pennant mast hanging mid-sky. They now all stand with\n'
            'their feet ON the horizon line — the ground band repainted\n'
            'after them hides their heels: spectator dinos, campfire\n'
            'raptors, Egyptian workers, mummies and the guardian read as\n'
            'planted at the far edge of the track. The pennant mast is\n'
            'planted in the scene ground and sways around its foot. Only\n'
            'elements that fly by nature or by context stay in the air\n'
            '(UFOs, bats, the meteor, the abducted T-Rex, the pigeon, the\n'
            'eagle). Probe proof (ctx.translate interception): vedette 13\n'
            'frames anchored at (egg.x, gy) / zero at gy-190; night\n'
            'tapestry 26/0; panels 14/0; boss 10/0; golden spotlight 39\n'
            'pixels in the [gy-25, gy-5] band versus zero before.\n\n'
            '### Verification\n'
            '- New scripts/test_v1132.py (16 checks) — all green on\n'
            '  v1.13.2, targeted RED on v1.13.1 (10 failures: no horizon\n'
            '  pass, continuous line, floating anchors);\n'
            '- full regression suite green (17 suites: v1131, v113, v112,\n'
            '  v111, v110, v19, v17, v15, styles_v14, styles_v16, dinos,\n'
            '  nav, crash-guard, jump, i18n, replay-3D, difficulty);\n'
            '- VLM review of captures: line interrupted by mesas/cacti,\n'
            '  campfire/panel/pyramid/guardian "planted at the horizon",\n'
            '  "nothing reads as hovering".\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.13.2.zip** — source of this version\n\n'
            '### Minimal configuration\n'
            'Windows 10/11 64 bits — no dependencies — ~600 MB disk space.\n'
            'On first launch Windows may show a SmartScreen warning:\n'
            '“More info” > “Run anyway”.\n\n'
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
            raise SystemExit('ÉCHEC : release v1.13.2 déjà existante — rien fait')
        raise
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    # 2. téléverser les assets (exes + LISEZMOI + zip source)
    for nom, chemin in (
        ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
        ('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
        ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt'),
        ('dinochrono-source-v1.13.2.zip', f'{DL}/dinochrono-source-v1.13.2.zip'),
    ):
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('RELEASE v1.13.2 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
