#!/usr/bin/env python3
"""Corrige la release GitHub v1.6.0 de DINOCHRONO.

Problème : l'asset « Dinochrono-Installateur.exe » publié le 20/12 était
TRONQUÉ (27 378 209 octets au lieu de ~157 Mo) car makensis avait été
interrompu en cours de compression → « NSIS Error / Installer integrity
check has failed » chez l'utilisateur au lancement de l'installation.

Correctif :
  1. supprimer l'asset tronqué + l'ancien portable ;
  2. téléverser les deux exe RECOMPILÉS (complets, version interne 1.6.0.0) ;
  3. mettre à jour le corps de la release (nouvelles empreintes SHA-256 +
     note corrective).

Garde-fou : refuse de tourner si un exe local fait moins de 100 Mo
(évite de republier une nouvelle troncature).
"""
import hashlib
import json
import os
import sys
import urllib.request

DL = '/home/z/my-project/download'
REPO_API = 'https://api.github.com/repos/alexisfrlopez-debug/dinochrono'
TOKEN_FILE = '/home/z/my-project/upload/token_git.txt'
RELEASE_ID = 490395525          # release v1.6.0
ASSET_INSTALLEUR = 912504211    # asset tronqué (27,4 Mo)
ASSET_PORTABLE = 912504420      # ancien portable (recompilé proprement)

CORPS_RELEASE = (
    '## 🦖 DINOCHRONO v1.6.0 — 6e style graphique : PHOTO ANIMÉ\n\n'
    '### Des vraies photos, digitisées comme en 1992\n'
    'Le style **PHOTO ANIMÉ** (Menu > OPTIONS > GRAPHISMES) reprend '
    'l\'astuce légendaire de *Mortal Kombat* : de **vraies photos** '
    'récupérées sur internet, découpées puis **digitisées** (palette '
    'limitée, trame, scanlines de borne d\'arcade) :\n'
    '- le dinosaure devient un **jouet T-Rex photographique**, animé '
    'à l\'ancienne (course saccadée en 4 frames, pose de saut, chute '
    'au sol à la mort) ;\n'
    '- le **cactus saguaro** et le **rocher** sont de vraies photos ;\n'
    '- **ciel photo**, **nuages découpés**, **sable** et **textures de '
    'pierre** sur tout le reste du monde ;\n'
    '- post-traitement écran : posterisation 6 niveaux + trame '
    'ordonnée + scanlines CRT + vignettage + grain argentique.\n\n'
    'Fonctionne **partout** : les 10 époques, la course 3D (billboards '
    'photo), le cycle jour/nuit (les photos suivent la nuit). Les 5 '
    'autres styles sont inchangés, et le style retombe proprement sur '
    'le rendu vectoriel si un asset manque.\n\n'
    '### Vérification\n'
    '- Test Playwright (`scripts/test_styles_v16.py`) : 2D, nuit, '
    'course 3D, Néo-City, sélection du style dans OPTIONS (6 styles '
    'dans le cycle), sprites photo réellement blittés (257 blits/0,8 s), '
    'repli sans assets, zéro erreur de page (~61 FPS).\n'
    '- Captures visuelles validées (dino photo, obstacles photo, ciel, '
    'scanlines).\n\n'
    '### Téléchargement\n'
    '- **Dinochrono-Installateur.exe** — installateur classique (Program '
    'Files, raccourcis, désinstallateur)\n'
    '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu '
    '(idéal clé USB)\n'
    '- **LISEZMOI.txt** — mode d\'emploi complet\n'
    '- **dinochrono-source-v1.6.0.zip** — code source de la version\n\n'
    '### Configuration minimale\n'
    'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
    'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
    '« Informations complémentaires » > « Exécuter quand même ».\n\n'
    '### Empreintes SHA-256\n'
    '- `Dinochrono-Installateur.exe` : `{inst}` ({oct_inst} octets)\n'
    '- `Dinochrono-Portable.exe` : `{port}` ({oct_port} octets)\n\n'
    '### Correctif du 21/12/2026\n'
    'L\'installateur initialement publié était **tronqué** (27,4 Mo au lieu '
    'de ~151 Mo) : la compilation NSIS avait été interrompue, ce qui '
    'provoquait « NSIS Error / Installer integrity check has failed » à '
    'l\'installation. Les deux exe ont été **entièrement recompilés** et '
    'remplacés ici et sur le Drive (dossier « Livrables v1.6.0 »). Si vous '
    'aviez cette erreur, ré-téléchargez l\'installateur.'
)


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
    chemin_inst = f'{DL}/Dinochrono-Installateur.exe'
    chemin_port = f'{DL}/Dinochrono-Portable.exe'
    for c in (chemin_inst, chemin_port):
        if not os.path.exists(c) or os.path.getsize(c) < 100 * 1024 * 1024:
            print(f'ERREUR : {c} absent ou < 100 Mo — recompilez d\'abord')
            sys.exit(1)
    token = open(TOKEN_FILE).read().strip()
    inst, port = sha256(chemin_inst), sha256(chemin_port)
    oct_inst, oct_port = os.path.getsize(chemin_inst), os.path.getsize(chemin_port)
    print(f'Installateur : {oct_inst:,} octets — {inst}')
    print(f'Portable      : {oct_port:,} octets — {port}')

    print('Suppression des anciens assets (installateur tronqué + portable)…')
    api('DELETE', f'{REPO_API}/releases/assets/{ASSET_INSTALLEUR}', token)
    api('DELETE', f'{REPO_API}/releases/assets/{ASSET_PORTABLE}', token)
    print('  OK')

    for nom in ('Dinochrono-Installateur.exe', 'Dinochrono-Portable.exe'):
        print(f'Envoi {nom} ({os.path.getsize(f"{DL}/{nom}") // (1 << 20)} Mo)…')
        url = (f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono'
               f'/releases/{RELEASE_ID}/assets?name={nom}')
        with open(f'{DL}/{nom}', 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('Mise à jour du corps de la release (empreintes correctes)…')
    api('PATCH', f'{REPO_API}/releases/{RELEASE_ID}', token,
        {'body': CORPS_RELEASE.format(inst=inst, port=port,
                                      oct_inst=f'{oct_inst:,}', oct_port=f'{oct_port:,}')})
    print('  OK')

    verif = api('GET', f'{REPO_API}/releases/{RELEASE_ID}', token)
    for a in verif.get('assets', []):
        print(f"  asset {a['name']} : {a['size']:,} octets")
    print('RELEASE v1.6.0 CORRIGÉE ✔')


if __name__ == '__main__':
    main()
