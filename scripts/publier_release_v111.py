#!/usr/bin/env python3
"""DINOCHRONO v1.11.0 — publie la release GitHub (exes + empreintes SHA-256).
Modélisé sur publier_release_v110.py (étiquette, release, assets)."""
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

    # 0. créer l'étiquette v1.11.0 si absente (depuis main)
    try:
        refs = api('GET', f'{REPO_API}/git/refs/tags/v1.11.0', token)
    except urllib.error.HTTPError:
        refs = None   # 404 = l'étiquette n'existe pas encore
    if refs is None:
        tete = api('GET', f'{REPO_API}/git/ref/heads/main', token)
        api('POST', f'{REPO_API}/git/tags', token, {
            'tag': 'v1.11.0',
            'message': 'DINOCHRONO v1.11.0',
            'object': tete['object']['sha'],
            'type': 'commit',
        })
        print('étiquette v1.11.0 créée')
    else:
        print('étiquette v1.11.0 déjà présente')

    # 1. créer la release
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.11.0',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.11.0 — Defeat parade, night gags, hidden words, era bosses & record sharing',
        'body': (
            '## 🦖 DINOCHRONO v1.11.0 — the run laughs with you (and at you)\n\n'
            '### DEFEAT CINEMATIC — the parade of winners\n'
            '- When you die (2D and 3D races), a short (~5 s, skippable)\n'
            '  **mocking parade** marches past your flattened dino: the\n'
            '  killer first, then the last obstacles you MET in the era —\n'
            '  each with its own jeering speech bubble ("you saw me\n'
            '  coming, right?"). In Style Roulette, every marcher is\n'
            '  painted in a DIFFERENT art style. Not in the 2014 original\n'
            '  game (kept puritan).\n\n'
            '### EXCLUSIVE NIGHT GAGS\n'
            '- Once night falls (endless mode, 2D and 3D), the far\n'
            '  background swaps its neighbours: raptors toasting\n'
            '  marshmallows by the campfire, mummies at a moonlight\n'
            '  pyjama-party, the she-wolf reading to her cubs,\n'
            '  werewolves playing cards (one cheats), the ghost saloon,\n'
            '  robots recharging, the rooftop-cat opera, the hacker cat\n'
            '  under its code rain, goblins moonbathing… plus two scenes\n'
            '  shared by every era: the **BAT PARCEL SERVICE** (packages\n'
            '  strapped under their bellies, tiny headlamps) and the\n'
            '  **UFO CONVOY** — at night they are simply more numerous.\n\n'
            '### HIDDEN WORDS → BONUS CODES\n'
            '- Six words are PAINTED on wooden boards deep in the\n'
            '  background of the endless run: GRRR (Prehistory), SPHINX\n'
            '  (Egypt), CHAT (Far West), DRAGON (Middle Ages), ROBOT\n'
            '  (Factories), BOUM (Neon). Watch the scenery to catch them\n'
            '  — each one permanently unlocks a **deco cheat code** in the\n'
            '  hidden cheat menu: BIG HEAD, SUNGLASSES, BOWLER HAT,\n'
            '  GIANT/TINY DINO, NIGHT CLUB (rotating tint). Purely\n'
            '  cosmetic: records and achievements stay valid. New\n'
            '  achievement "Reader of the Distance" (all 6 words).\n\n'
            '### END-OF-ERA BOSS\n'
            '- 260 m before every era border (endless mode), a crowned\n'
            '  **GUARDIAN** rises — the GIANT version of an obstacle you\n'
            '  already met — and taunts you with PERSONALIZED parades\n'
            '  built from your run journal ("I had a chat with the Tired\n'
            '  Column and the Legionnaire Amphora — they told me\n'
            '  everything."). Outliving him pays: +75 points, sparkles,\n'
            '  new achievement "Era Keeper". In 2D he grows as you\n'
            '  approach; in 3D he stands on the border itself.\n\n'
            '### RECORD SHARING\n'
            '- At the end of an endless run (death screen or closing\n'
            '  cinematic), press **S**: a social-ready **1080 square PNG\n'
            '  recap card** — DINOCHRONO logo, era sky, the distance in\n'
            '  huge letters, points & coins, your dino (hatted and\n'
            '  sunglassed if the deco codes say so), PERSONAL BEST\n'
            '  badge, style & skin footer. Downloaded in one click\n'
            '  (browser) or saved to captures/ (Windows build).\n\n'
            '### Verification\n'
            '- scripts/test_v111.py (44 checks) all green; full regression\n'
            '  suite green (v110, v19, v17, v15, i18n, nav, dinos, replay,\n'
            '  jump, difficulty, crash-guard, styles, cycle); 14 screenshots\n'
            '  VLM-reviewed (twice); 1080p software FPS 61.\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.11.0.zip** — source of this version\n\n'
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
        ('dinochrono-source-v1.11.0.zip', f'{DL}/dinochrono-source-v1.11.0.zip'),
    ):
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('RELEASE v1.11.0 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
