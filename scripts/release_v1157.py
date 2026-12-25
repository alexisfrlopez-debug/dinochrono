#!/usr/bin/env python3
"""Crée la release GitHub v1.15.7 (DINOCHRONO) : POST /releases puis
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
taille_port = len(open(f'{DL}/Dinochrono-Portable.exe', 'rb').read(1 << 30))
taille_inst = len(open(f'{DL}/Dinochrono-Installateur.exe', 'rb').read(1 << 30))

corps = (
    '## 🦖 DINOCHRONO v1.15.7 — 2014, la vraie !\n\n'
    '### Nouveautés (retour client : le JEU ORIGINAL de 2014)\n'
    '- **LES VÉRITABLES GRAPHISMES DE 2014** — le mode JEU ORIGINAL n\'emprunte\n'
    '  plus les peintres du mode graphique choisi : il a SES sprites pixel à\n'
    '  lui — T-Rex 44×47 (courses alternées, pose de saut, œil en croix à la\n'
    '  mort, clin d\'œil à l\'arrêt), cactus petit/moyen/grand, ptérodactyle à\n'
    '  deux battements, rocher, nuages, lune et étoiles la nuit, ligne\n'
    '  d\'horizon et cailloux. **Aucun des 7 modes graphiques (délire compris)\n'
    '  ne peut plus y toucher** : le désert reste monochrome quelle que soit\n'
    '  la sélection — saturation mesurée 0,0 avec chacun des styles.\n'
    '- **LE SCORE DE 2014** — en JEU ORIGINAL, l\'écran n\'affiche plus que le\n'
    '  « HI 00000 » du record et le score courant, en police pixel, en haut à\n'
    '  droite ; la nuit les inverse avec le reste.\n'
    '- **LA NUIT DE 2014** — inversion sombre toutes les 700 points, lune pixel\n'
    '  à cratères, étoiles qui scintillent ; le toast « SUCCÈS » ne traverse\n'
    '  plus le classique (les succès se débloquent en silence).\n'
    '- Les boîtes de collision ne bougent pas d\'un pixel : seul le RENDU\n'
    '  change — tous les autres modes (aventure, infinie, délire, 3D, styles)\n'
    '  sont strictement inchangés.\n\n'
    '### Vérification\n'
    '- `scripts/test_v1157.py` (22 contrôles) : VERT sur v1.15.7, ROUGE sur\n'
    '  v1.15.6 — monochrome intégral pour les 7 styles, fond #F7F7F7 exact,\n'
    '  zéro texte Dinochrono en jeu (sonde instrumentée), aucun toast, monde\n'
    '  normal toujours coloré (non-régression).\n'
    '- Régressions : `test_v17`, `test_v1156` TOUS LES TESTS PASSENT,\n'
    '  `test_v1155` VERT, 0 erreur JS.\n\n'
    '### Téléchargements\n'
    f'- `Dinochrono-Portable.exe` — {taille_port:,} octets — SHA-256 `{port}`\n'
    f'- `Dinochrono-Installateur.exe` — {taille_inst:,} octets — SHA-256 `{inst}`\n\n'
    'Jeu autonome Windows 10/11 (64 bits), licence PolyForm Noncommercial 1.0.0.\n'
)

st, rep = api(f'{REPO_API}/releases',
              json.dumps({'tag_name': 'v1.15.7', 'name': 'v1.15.7 — 2014, la vraie !',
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
    if st not in (201, 200):
        print('ÉCHEC asset', nom, st, str(up)[:200]); sys.exit(1)
    print('asset', nom, 'OK', up.get('size'), 'octets')

print('RELEASE v1.15.7 PUBLIÉE')
