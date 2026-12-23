#!/usr/bin/env python3
"""Crée la release GitHub v1.15.5 (DINOCHRONO) : POST /releases puis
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
    '## 🦖 DINOCHRONO v1.15.5 — La 3D entre dans la matière\n\n'
    '### Nouveautés (retour client)\n'
    '- **COURSE 3D TEXTURÉE** — piste, terrain et murets reçoivent la matière de leur\n'
    '  époque (herbe, sable, pierre, bois, métal, cristal) et le motif COULE vers le\n'
    '  joueur ; le soleil a sa photosphère et la lune son régolithe ; pyramides,\n'
    '  colisée, châteaux, usines, mégatours et bonbons suivent enfin la même règle\n'
    '  qu\'en 2D (l\'aqueduc 3D est maintenant REMPLI, plus de traits nus).\n'
    '- **BONUS « POUVOIR MAGIQUE »** — nouvelle matière MAGIE (étoiles à quatre\n'
    '  branches, halo lumineux) sur les bulles de pouvoir et le portail de fin de\n'
    '  tableau ; la pièce est en or, les ailes en plume, le sablier en verre :\n'
    '  fini le « mur de pierre » sur les bonus.\n'
    '- **BULLES PLUS LISIBLES** — étoiles de gag « PLOP ! / MEUH ! » à fond plat\n'
    '  propre et police agrandie (l\'ancienne se comprimait jusqu\'à 6 px) ;\n'
    '  étiquettes, parade et gardien passent à 24 px.\n'
    '- **DINOS 3D TOUJOURS DE DOS** — deux poses fautives (tricératops et\n'
    '  ptérodactyle) régénérées strictement vues de derrière.\n\n'
    '### Preuves\n'
    'test_v1155 (48 contrôles) VERT / ROUGE sur v1.15.4 ; régression 25/26 suites\n'
    '(le 26e échec est le faux positif flaky documenté, isolé : OK) ; captures des\n'
    '10 époques × 2D/3D sans erreur JS ; 60 FPS en 1080p.\n\n'
    '### Téléchargement\n'
    '- **Dinochrono-Installateur.exe** — installateur classique (Program Files,\n'
    '  raccourcis, désinstallateur)\n'
    '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu\n\n'
    '### Empreintes SHA-256\n'
    f'- Dinochrono-Portable.exe : `{port}`\n'
    f'- Dinochrono-Installateur.exe : `{inst}`\n'
)

rel = {
    'tag_name': 'v1.15.5',
    'name': 'DINOCHRONO v1.15.5 — La 3D entre dans la matière',
    'body': corps,
    'draft': False,
    'prerelease': False,
}

# release existante ? (idempotent)
st, ex = api(f'{REPO_API}/releases/tags/v1.15.5')
if st == 200:
    print('release existante trouvée, id', ex['id'])
    st, r = api(f"{REPO_API}/releases/{ex['id']}", json.dumps(rel).encode(), 'PATCH')
else:
    st, r = api(f'{REPO_API}/releases', json.dumps(rel).encode(), 'POST')
assert r and 'id' in r, f"échec création release : {st} {r}"
rid = r['id']
print('release :', rid, r.get('html_url'))

for fichier, nom in (
    (f'{DL}/Dinochrono-Portable.exe', 'Dinochrono-Portable.exe'),
    (f'{DL}/Dinochrono-Installateur.exe', 'Dinochrono-Installateur.exe'),
    (f'{DL}/LISEZMOI.txt', 'LISEZMOI.txt'),
):
    # asset déjà présent ?
    st, assets = api(f"{REPO_API}/releases/{rid}/assets")
    if st == 200 and any(a['name'] == nom for a in assets):
        print('asset déjà présent :', nom)
        continue
    donnees = open(fichier, 'rb').read()
    st2, up = api(
        f'{UPLOAD}/{rid}/assets?name={nom}',
        donnees, 'POST', ctype='application/octet-stream',
        extra={'Content-Length': str(len(donnees))})
    print('asset', nom, ':', 'OK' if st2 in (200, 201) else f'ÉCHEC {st2} {up}')
