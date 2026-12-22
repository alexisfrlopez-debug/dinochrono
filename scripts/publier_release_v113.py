#!/usr/bin/env python3
"""DINOCHRONO v1.13.0 — publie la release GitHub (exes + empreintes SHA-256).
Modélisé sur publier_release_v111.py. L'étiquette v1.13.0 existe déjà
(poussée avec main) ; le corps couvre v1.12+v1.13 car aucune release
v1.12.0 n'a été publiée (exes jamais compilés à l'époque)."""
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

    # 0. l'étiquette v1.13.0 doit exister (déjà poussée avec main+tags)
    try:
        api('GET', f'{REPO_API}/git/refs/tags/v1.13.0', token)
        print('étiquette v1.13.0 déjà présente')
    except urllib.error.HTTPError:
        raise SystemExit('ÉCHEC : étiquette v1.13.0 absente de GitHub — poussez main+tags d\'abord')

    # 1. créer la release (échec propre si elle existe déjà)
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.13.0',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.13.0 — Six species, articulated photo dino & sound design',
        'body': (
            '## 🦖 DINOCHRONO v1.13.0 — your dino is now a whole cast\n\n'
            '### SIX SPECIES (not just colors)\n'
            '- The dino picker now offers SIX different dinosaurs: T-Rex,\n'
            '  Pterodactyl, Velociraptor, Triceratops, Stegosaurus and\n'
            '  Ankylosaurus. Each has its own silhouette, crest, horns,\n'
            '  back plates or club tail — drawn in side AND back view.\n'
            '  Meet Pirolette (pink pterodactyl), Blub (lagoon-blue\n'
            '  velociraptor), Caramel (golden triceratops), Menthe\n'
            '  (turquoise stegosaurus) and Nougat (candy-purple\n'
            '  ankylosaurus). FR/EN subtitles, purely cosmetic.\n\n'
            '### ARTICULATED PHOTO ANIMÉ DINO\n'
            '- The PHOTO ANIMÉ style gets species-specific textured bases\n'
            '  (9 poses each: closed mouth, SAME pose with jaw OPEN — the\n'
            '  jaw snaps shut as you run — strides, horizontal takeoff,\n'
            '  exhausted, back views) plus DETACHED wings that really flap\n'
            '  (pterodactyl, Pégasaure). Tint pipeline fixed (crushed\n'
            '  multiply+screen replaced by overlay + normalized assets);\n'
            '  cutout halos eroded twice. No more rotation mid-air: the\n'
            '  dino keeps its orientation when jumping or flying. The\n'
            '  defeat parade, all three end cinematics and the share card\n'
            '  now feature the EXACT same actor as in-game. Powers visible\n'
            '  in photo 3D (wings, horns, unicorn).\n\n'
            '### SOUND DESIGN (light & pleasant)\n'
            '- Screen-matched audio kept discreet: alternating footsteps\n'
            '  (max 7/s), idle growls every 11–22 s, roars on start / new\n'
            '  era / guardian, soft wing flaps on takeoff, a gentle\n'
            '  per-era ambient bed and parade crowds. The 2014 ORIGINAL\n'
            '  game stays pure and silent.\n\n'
            '### ALSO INCLUDES EVERY v1.12.0 IMPROVEMENT\n'
            '(v1.12.0 was never shipped as exes, so this is its first\n'
            '  Windows build): bright table after a failure in 3D\n'
            '  GRAPHIC MAYHEM (mourning veil removed, day-palette floor),\n'
            '  victory parade slowed to READING speed (~4.5 s per bubble,\n'
            '  staggered, skippable, never in the original game), and\n'
            '  per-era background gags in endless mode — one guaranteed\n'
            '  dino-interaction per era (pterodactyl PLOP, scarab CLING,\n'
            '  imperial eagle IO TRIOMPHE, cow MEUH, missed lasso + vexed\n'
            '  hat, robot arm TOC, arcade claw GAGNÉ, paparazzi pigeon\n'
            '  CLIC, drone REFUSÉ, wizard hat TA-DA) plus two rarer\n'
            '  star easter eggs per era with golden halo, spotlight and\n'
            '  GAG! pennant. All purely cosmetic.\n\n'
            '### Verification\n'
            '- scripts/test_v113.py (37 checks) all green; full regression\n'
            '  suite green (v112, v111, dinos, replay-3D, i18n, jump,\n'
            '  styles, short-cycle, difficulty, nav, crash-guard);\n'
            '  multi-pass VLM review of isolated renders.\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.13.0.zip** — source of this version\n\n'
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
            raise SystemExit('ÉCHEC : release v1.13.0 déjà existante — rien fait')
        raise
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    # 2. téléverser les assets (exes + LISEZMOI + zip source)
    for nom, chemin in (
        ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
        ('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
        ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt'),
        ('dinochrono-source-v1.13.0.zip', f'{DL}/dinochrono-source-v1.13.0.zip'),
    ):
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('RELEASE v1.13.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
