#!/usr/bin/env python3
"""Crée la release GitHub v1.15.6 (DINOCHRONO) : POST /releases puis
upload des assets (2 exe + LISEZMOI). N'imprime jamais le jeton."""
import hashlib
import json
import sys
import urllib.request
import time

DL = '/home/z/my-project/download'
TOKEN = open('/home/z/my-project/upload/token_git.txt').read().strip()
REPO_API = 'https://api.github.com/repos/alexisfrlopez-debug/dinochrono'
UPLOAD = 'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases'


def sha256(chemin):
    h = hashlib.sha256()
    with open(chemin, 'rb') as f:
        for morceau in iter(lambda: f.read(1 << 20), b''):
            h.update(morceau)
    return h.hexdigest()


def api(url, donnees=None, methode='GET', ctype='application/json', extra=None):
    req = urllib.request.Request(url, data=donnees, method=methode)
    req.add_header('Authorization', f'token {TOKEN}')
    req.add_header('Accept', 'application/vnd.github+json')
    req.add_header('User-Agent', 'dinochrono-release')
    if ctype:
        req.add_header('Content-Type', ctype)
    for k, v in (extra or {}).items():
        req.add_header(k, v)
    for essai in range(3):
        try:
            with urllib.request.urlopen(req) as r:
                corps = r.read()
                return r.status, (json.loads(corps) if corps else {})
        except Exception as e:
            print('tentative', essai + 1, 'échouée :', str(e)[:120])
            time.sleep(3)
    return None, None


inst = sha256(f'{DL}/Dinochrono-Installateur.exe')
port = sha256(f'{DL}/Dinochrono-Portable.exe')

corps = (
    '## 🦖 DINOCHRONO v1.15.6 — La route redevient une route\n\n'
    '### Nouveautés (retour client, course 3D « photo animée »)\n'
    '- **LA ROUTE RETROUVE SON RENDU D\'ORIGINE** — la texture d\'époque ne couvre\n'
    '  plus la piste (elle se lisait comme un tapis de broussaille) : la route\n'
    '  retrouve ses bandes alternées nettes et praticables ; le terrain garde,\n'
    '  lui, sa matière d\'époque (herbe, sable, béton) sur les côtés.\n'
    '- **FINI LES TACHES D\'OMBRE SOUS LES OBSTACLES** — les taches sombres plates\n'
    '  sous les rochers, caisses et tonneaux tranchaient avec le sol : elles\n'
    '  disparaissent en 3D photo animée (l\'ombre de contact du dino reste) ;\n'
    '  les autres styles graphiques ne changent pas.\n'
    '- **PHOTOS RETOUCHÉES** — les ombres peintes DANS les photos des obstacles\n'
    '  (tache du rocher, bande de la caisse, liserés du tonneau) sont effacées :\n'
    '  plus aucune ombre « gravée » qui ne colle avec le sol.\n\n'
    '### Téléchargements\n'
    f'- `Dinochrono-Portable.exe` — {173131226:,} octets — SHA-256 `{port}`\n'
    f'- `Dinochrono-Installateur.exe` — {173327231:,} octets — SHA-256 `{inst}`\n\n'
    'Jeu autonome Windows 10/11 (64 bits), licence PolyForm Noncommercial 1.0.0.\n'
)

st, rep = api(f'{REPO_API}/releases',
              json.dumps({'tag_name': 'v1.15.6', 'name': 'v1.15.6 — La route redevient une route',
                          'body': corps}).encode(), 'POST')
if st != 201:
    print('ÉCHEC création release :', st, str(rep)[:200]); sys.exit(1)
rid = rep['id']
print('release créée', rep['html_url'])

for nom, chemin in (('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
                    ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
                    ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt')):
    data = open(chemin, 'rb').read()
    st, up = api(f'{UPLOAD}/{rid}/assets?name={nom}', data, 'POST',
                 ctype='application/octet-stream')
    print('asset', nom, ':', st)
    if st != 201:
        print('  échec :', str(up)[:200]); sys.exit(1)
print('RELEASE v1.15.6 OK')
