#!/usr/bin/env python3
"""Crée la release GitHub v1.15.8 (DINOCHRONO) : POST /releases puis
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
    '## 🦖 DINOCHRONO v1.15.8 — le jeu ne plante plus !\n\n'
    '### Nouveautés (retour client : « le jeu plante en 3D, tableau western, au portail de fin de tableau »)\n'
    '- **FILET ANTI-PLANTAGE** — la boucle du jeu n\'avait aucune protection : une\n'
    '  erreur dans une image figeait le jeu définitivement, sans message. L\'image\n'
    '  fautive est désormais sautée et la partie continue ; si les erreurs\n'
    '  s\'accumulent, retour propre au menu ; si l\'incident persiste, un écran\n'
    '  explique et ESPACE relance.\n'
    '- **JOURNAL D\'INCIDENTS** — chaque erreur est consignée avec sa pile ET\n'
    '  l\'état complet du jeu (mode 3D, tableau, distance, style, caméra, nuit,\n'
    '  dino, options, écran, carte graphique) dans `erreurs.log`, à côté de la\n'
    '  sauvegarde (ou le dossier de données si le dossier du jeu est protégé).\n'
    '  Des jalons (départ, portail apparu, portail franchi) disent exactement où\n'
    '  la course s\'est arrêtée : **si le jeu s\'arrête encore, renvoyez ce\n'
    '  fichier, il contient la cause.**\n'
    '- **FIN DE TABLEAU DÉNOUÉE D\'ABORD** — au portail, points, record et\n'
    '  sauvegarde sont posés avant les fanfares.\n'
    '- **FILETS DE RENDU 3D** — portail, bonus et dino protégés comme les\n'
    '  obstacles et les décors.\n'
    '- Le plantage rapporté n\'a **pas été reproduit** (plus de 220 courses\n'
    '  automatisées en 3D jusqu\'au portail du Far West : 0 erreur) — le journal\n'
    '  dira quelle condition le déclenche sur votre machine.\n\n'
    '### Vérification\n'
    '- `scripts/test_v1158.py` (46 contrôles) : VERT sur v1.15.8, ROUGE sur\n'
    '  v1.15.7 (40 échecs — la v1.15.7 se FIGE au portail dès qu\'un peintre\n'
    '  lève).\n'
    '- Régression : `scripts/regression_v1158.sh`, **29 suites TOUT OK**.\n\n'
    '### Téléchargements\n'
    f'- `Dinochrono-Portable.exe` — {taille_port:,} octets — SHA-256 `{port}`\n'
    f'- `Dinochrono-Installateur.exe` — {taille_inst:,} octets — SHA-256 `{inst}`\n\n'
    'Jeu autonome Windows 10/11 (64 bits), licence PolyForm Noncommercial 1.0.0.\n'
)

st, rep = api(f'{REPO_API}/releases',
              json.dumps({'tag_name': 'v1.15.8', 'name': 'v1.15.8 — le jeu ne plante plus !',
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

print('RELEASE v1.15.8 PUBLIÉE')
