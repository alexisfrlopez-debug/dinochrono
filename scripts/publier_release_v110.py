#!/usr/bin/env python3
"""DINOCHRONO v1.10.0 — publie la release GitHub (exes + empreintes SHA-256).
Modélisé sur publier_release_v190corrige.py (création au lieu de patch)."""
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

    # 0. créer l'étiquette v1.10.0 si absente (depuis main)
    refs = api('GET', f'{REPO_API}/git/refs/tags/v1.10.0', token)
    if refs is None:
        tete = api('GET', f'{REPO_API}/git/ref/heads/main', token)
        api('POST', f'{REPO_API}/git/tags', token, {
            'tag': 'v1.10.0',
            'message': 'DINOCHRONO v1.10.0',
            'object': tete['object']['sha'],
            'type': 'commit',
        })
        print('étiquette v1.10.0 créée')
    else:
        print('étiquette v1.10.0 déjà présente')

    # 1. créer la release
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.10.0',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.10.0 — Background gags, end cinematic & secret codes',
        'body': (
            '## 🦖 DINOCHRONO v1.10.0 — the world gets a sense of humour\n\n'
            '### STYLE ROULETTE becomes the 7th GRAPHICS style\n'
            '- The Style Roulette (magic palettes that repaint the world\n'
            '  mid-run) is no longer a menu entry: pick it straight from\n'
            '  **OPTIONS → GRAPHICS** and it now applies to **every mode —\n'
            '  including the 3D race**. Starts in cartoon, palettes cycle\n'
            '  the 6 styles, your own style is restored afterwards.\n\n'
            '### BACKGROUND GAGS (endless mode only)\n'
            '- 20 little humorous scenes painted in the far background,\n'
            '  more or less related to the era you are running through:\n'
            '  the **Chixculub meteorite** (with three horrified dinos),\n'
            '  **UFO cow abductions** (and a failed T-Rex attempt), the\n'
            '  great **cowboys & indians battle** of the Far West, the\n'
            '  medieval **cow catapult**, the pharaoh\'s giant cat,\n'
            '  gladiators refereed by a lion, striking robots, cassette\n'
            '  battles, the baguette pigeon, wild scooter herds, the\n'
            '  pizza drone with stowaway cat, unicorn rodeo, a wizard\n'
            '  who misses his spell… In 2D **and** 3D — never in levels\n'
            '  or the original game.\n\n'
            '### END CINEMATIC\n'
            '- The endless run now has an ending: after **one full lap of\n'
            '  the eras (28,600 m)** the FINAL PORTAL appears. Cross it\n'
            '  and enjoy the closing cinematic: the victory portal, then\n'
            '  **THE PARADE OF TIME** — every character and obstacle you\n'
            '  MET, era by era, drawn in your chosen art style — then the\n'
            '  THANK-YOU card with the 6 dinos and the unicorn. In Style\n'
            '  Roulette, the cinematic **mixes all the art styles** as it\n'
            '  scrolls. New achievement: **Marathon of Time**.\n\n'
            '### SECRET CODES\n'
            '- Type **cheat** on your keyboard (nothing shows while\n'
            '  typing) to open the hidden cheat menu: Local God\n'
            '  (invincible), Moon Gravity, Super Jump, Slow-mo, Coin\n'
            '  Rain, Endless Powers, Finale Screening (instant cinematic).\n'
            '  While a code is on, records and achievements are suspended\n'
            '  — a CHEATING badge keeps you honest.\n\n'
            '### Also fixed\n'
            '- The JEU ORIGINAL era crossed in an endless run (>26 km)\n'
            '  no longer breaks the music sequencer or the anachronism\n'
            '  banner.\n\n'
            '### Verification\n'
            '- scripts/test_v110.py (36 checks) all green; full regression\n'
            '  suite green; 14 screenshots VLM-reviewed; 1080p software\n'
            '  FPS 61 on all new screens.\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.10.0.zip** — source of this version\n\n'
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
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    # 2. téléverser les assets (exes + LISEZMOI + zip source)
    for nom, chemin in (
        ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
        ('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
        ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt'),
        ('dinochrono-source-v1.10.0.zip', f'{DL}/dinochrono-source-v1.10.0.zip'),
    ):
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('RELEASE v1.10.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
