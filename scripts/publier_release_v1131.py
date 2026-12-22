#!/usr/bin/env python3
"""DINOCHRONO v1.13.1 — publie la release GitHub (exes + empreintes SHA-256).
Modélisé sur publier_release_v113.py. L'étiquette v1.13.1 doit déjà exister
sur GitHub (poussée avec main+tags AVANT ce script). Le corps couvre les
deux correctifs du retour client : couleurs après défaite + gags orientés."""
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

    # 0. l'étiquette v1.13.1 doit exister (poussée avec main+tags)
    try:
        api('GET', f'{REPO_API}/git/refs/tags/v1.13.1', token)
        print('étiquette v1.13.1 déjà présente')
    except urllib.error.HTTPError:
        raise SystemExit('ÉCHEC : étiquette v1.13.1 absente de GitHub — poussez main+tags d\'abord')

    # 1. créer la release (échec propre si elle existe déjà)
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.13.1',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.13.1 — Colors stay true after a defeat & properly oriented gag characters',
        'body': (
            '## 🦖 DINOCHRONO v1.13.1 — two bug fixes\n\n'
            '### COLORS NO LONGER DRIFT AFTER A DEFEAT\n'
            'Reported again after v1.13: "once I lose a game, the next\n'
            'one starts with altered colors". Root cause finally found:\n'
            'the style-tinting helper `ajusterStyle` MUTATED the palette\n'
            'it was given, and the defeat parade, the end cinematic and\n'
            'the share card all passed it the CONSTANT era palette — so\n'
            'every frame of the victory parade re-applied the style tint\n'
            'on the same shared object (darker/quantized/drifting\n'
            'colors, worse with every death). The helper is now PURE\n'
            '(deep copy first): the next run always starts with the\n'
            'original colors, in every style. Probe proof: sky of the\n'
            'replayed run went 189 → 6 on v1.13.0, 189 → 189 on v1.13.1.\n'
            'A dedicated test also guarantees the tint output is\n'
            'byte-identical to v1.13.0 on a fresh palette (no visual\n'
            'change to the six styles).\n\n'
            '### GAG CHARACTERS NOW FACE THEIR DIRECTION OF TRAVEL\n'
            'The endless-mode bonus characters that interact with the\n'
            'dino no longer fly backwards: the Roman eagle leads with\n'
            'its beak (mirrored), the catapulted cow looks where she\n'
            'is going, the paparazzi pigeon arrives FACING the dino\n'
            'then turns around mid-flight to leave the other way (its\n'
            'photo now shows the dino facing its run), and the golden\n'
            'scarab advances head-first (quarter turn). The\n'
            'pterodactyl was already correct (kept as a test guard).\n\n'
            '### Verification\n'
            '- New scripts/test_v1131.py (25 checks) — all green on\n'
            '  v1.13.1, targeted RED on v1.13.0 (mutated palette,\n'
            '  sky 189→6, backwards-facing eagle/cow/pigeon);\n'
            '- full regression suite green (v113, v112, v111, v110,\n'
            '  v19, v17, v15, dinos, nav, crash-guard, jump, i18n,\n'
            '  styles, replay-3D, short-cycle, difficulty, the\n'
            '  dark-restart probe: parade sky 215 = replayed sky 215\n'
            '  in 3D mayhem / 3D cartoon / 2D mayhem);\n'
            '- VLM review of zoomed captures (cow left, ptero right,\n'
            '  eagle left, pigeon arrival-left / departure-right).\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.13.1.zip** — source of this version\n\n'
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
            raise SystemExit('ÉCHEC : release v1.13.1 déjà existante — rien fait')
        raise
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    # 2. téléverser les assets (exes + LISEZMOI + zip source)
    for nom, chemin in (
        ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
        ('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
        ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt'),
        ('dinochrono-source-v1.13.1.zip', f'{DL}/dinochrono-source-v1.13.1.zip'),
    ):
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('RELEASE v1.13.1 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
