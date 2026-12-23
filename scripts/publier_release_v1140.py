#!/usr/bin/env python3
"""DINOCHRONO v1.14.0 — publie la release GitHub (exes + empreintes SHA-256).

Modélisé sur publier_release_v1134.py. L'étiquette v1.14.0 existe déjà sur
GitHub (poussée avec main+tags). Le corps couvre le retour client
post-v1.13.5 : « toutes les bulles de dialogue dictées en TTS » — Piper
Siwis + Tom, réglages par personnage. Les exe sont les v1.14.0 compilés
(453 clips OGG embarqués). Jeton : dossier « Tokens » du Drive (copie
locale work/token_git_drive.txt, cf. git_askpass_drive.sh).
"""
import hashlib
import json
import os
import sys
import urllib.error
import urllib.request

DL = '/home/z/my-project/download'
REPO_API = 'https://api.github.com/repos/alexisfrlopez-debug/dinochrono'
TOKEN_FILE = '/home/z/my-project/work/token_git_drive.txt'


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

    # 0. l'étiquette v1.14.0 doit exister (poussée avec main+tags)
    try:
        api('GET', f'{REPO_API}/git/refs/tags/v1.14.0', token)
        print('étiquette v1.14.0 présente')
    except urllib.error.HTTPError:
        raise SystemExit("ÉCHEC : étiquette v1.14.0 absente de GitHub — poussez main+tags d'abord")

    # 1. créer la release (échec propre si elle existe déjà)
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.14.0',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.14.0 — All dialogue bubbles now SPEAK (Piper TTS)',
        'body': (
            '## 🦖 DINOCHRONO v1.14.0 — the dialogue bubbles SPEAK\n\n'
            '(customer feedback right after v1.13.5: "J\'aimerais que toutes\n'
            'les bulles de dialogue qui apparaissent soient dictées en TTS,\n'
            'avec un modèle performant (Piper Siwis et Piper Tom et des\n'
            'réglages différents pour chaque personnage)".)\n\n'
            '### 🗣️ Every dialogue bubble is now spoken aloud\n\n'
            '- **First-meeting label** (2D label & 3D banner): the obstacle\n'
            '  introduces itself — name, then its one-liner (or "Ne saute\n'
            '  pas : passe dessous !" for flying ones).\n'
            '- **Defeat parade**: the killer ("Hé oui, c\'est moi.") then\n'
            '  every mocking obstacle recites its line, always in its own\n'
            '  voice.\n'
            '- **End-of-era Guardian** boss: his three kinds of taunts\n'
            '  (journal citations, crossed-obstacles counter, era line) —\n'
            '  each spoken ONCE, in full, never cut.\n\n'
            '### 🎙️ Two neural French voices, per-character settings\n\n'
            '- **Piper Siwis** (female: clear, mocking) and **Piper Tom**\n'
            '  (male: partner-in-crime, a bit deep) — quality `medium`\n'
            '  models, pre-baked into 453 OGG clips (14.2 min of voice).\n'
            '- Every character keeps **its own voice family** (deterministic\n'
            '  per character), **its own speech rate** (±7%, 15 distinct\n'
            '  rates) and the Guardian gets a dedicated profile (slow,\n'
            '  authoritative Tom).\n\n'
            '### ⚙️ Controls\n\n'
            '- OPTIONS → **VOIX DICTÉES**: on by default, one click off.\n'
            '- VOLUME at 0 silences everything, ENGLISH switches the\n'
            '  dictation off (the voices are French; written bubbles stay\n'
            '  bilingual).\n\n'
            '**Assets:**\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '  (Program Files, Start menu, desktop shortcut, uninstaller)\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and\n'
            '  play\n'
            '- **LISEZMOI.txt** — the full French changelog\n\n'
            'SHA-256:\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }
    try:
        rel = api('POST', f'{REPO_API}/releases', token, corps)
        print('release créée', rel['id'])
    except urllib.error.HTTPError as e:
        if e.code == 422:
            print('release existante — récupération')
            rels = api('GET', f'{REPO_API}/releases', token)
            rel = next(r for r in rels if r['tag_name'] == 'v1.14.0')
        else:
            raise
    rid = rel['id']

    # 2. téléverser les assets (exes + LISEZMOI)
    for nom, chemin in [
        ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
        ('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
        ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt'),
    ]:
        # un asset du même nom serait refusé : on retire d'abord
        assets = api('GET', f'{REPO_API}/releases/{rid}/assets', token)
        for a in assets:
            if a['name'] == nom:
                api('DELETE', f"{REPO_API}/releases/assets/{a['id']}", token)
                print('ancien asset retiré :', nom)
        with open(chemin, 'rb') as f:
            donnees = f.read()
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        api('POST', url, token, donnees, ctype='application/octet-stream')
        print('asset téléversé :', nom)

    print('Release v1.14.0 publiée avec ses assets.')


if __name__ == '__main__':
    main()
