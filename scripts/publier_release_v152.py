#!/usr/bin/env python3
"""Publie la release GitHub v1.5.2 de DINOCHRONO (release + assets + SHA-256)."""
import hashlib
import json
import os
import sys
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


def api(method, url, token, donnees=None, ctype='application/json', sortie=None):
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
        if sortie:
            with open(sortie, 'wb') as f:
                f.write(brut)
        return json.loads(brut) if brut else None


def main():
    token = open(TOKEN_FILE).read().strip()
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')

    corps = {
        'tag_name': 'v1.5.2',
        'name': 'DINOCHRONO v1.5.2 — Correctifs course infinie + mode 3D (dino de dos, perspective vraie)',
        'body': (
            '## 🦖 DINOCHRONO v1.5.2 — correctifs\n\n'
            '### Cycle jour/nuit en course infinie\n'
            "Le cycle tournait bien partout, mais démarrait trop loin du "
            "crépuscule : la nuit ne tombait qu'après ~28 s de survie, et les "
            'runs de la course infinie sont souvent plus courts. Désormais le '
            'cycle y est **resserré à 64 s** (au lieu de 96 s) et démarre en '
            'fin de matinée : **la nuit tombe dès les premières secondes du '
            "run**, l'aube revient vers 45 s. Les tableaux classiques gardent "
            'leur rythme de 96 s.\n\n'
            '### Mode 3D — véritable effet de profondeur\n'
            "- **3e personne : le dinosaure est vu DE DOS** (comme une vraie "
            "caméra de poursuite) — arrière du crâne, crête d'épis dans l'axe "
            'de la colonne, queue vers la caméra, deux pattes qui courent.\n'
            "- **Perspective VRAIE des obstacles** : les billboards suivent "
            "désormais l'échelle exacte de la route (ils étaient dessinés "
            "2,3× trop petits en 3e personne et 12× en 1re personne). "
            "Résultat : on voit les obstacles **arriver de loin, ils "
            'grandissent à mesure qu\'ils se rapprochent**, taille exacte au '
            'contact, puis **défilent en géant devant la caméra** une fois '
            'dépassés. Ombres au sol sous chaque obstacle (repère de taille '
            'qui grandit avec l\'approche), brume allégée sur les obstacles '
            'de gameplay. Lisible aussi bien en 1re qu\'en 3e personne.\n\n'
            '### Vérifications\n'
            '- Sondes Playwright : nuit pleine à t+20 s et retour du jour à '
            "t+50 s en course infinie (cycle 64 s) ; tableaux inchangés.\n"
            '- Revue visuelle (VLM) : dino « vu de derrière », « croissance '
            'de perspective claire », « vraie route pseudo-3D ».\n'
            '- `test_v15.py` complet repassé : TOUS LES TESTS PASSENT.\n'
            '- 60 FPS vérifiés en 1080p (rendu logiciel) en mode 3D.\n\n'
            '### Téléchargement\n'
            '- **Dinochrono-Installateur.exe** — installateur classique (Program '
            'Files, raccourcis, désinstallateur)\n'
            '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu '
            '(idéal clé USB)\n'
            '- **LISEZMOI.txt** — mode d\'emploi complet\n'
            '- **dinochrono-source-v1.5.2.zip** — code source de la version\n\n'
            '### Configuration minimale\n'
            'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
            'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
            '« Informations complémentaires » > « Exécuter quand même ».\n\n'
            '### Empreintes SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
    }

    print('Création de la release v1.5.2…')
    rel = api('POST', f'{REPO_API}/releases', token, corps)
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    assets = [
        ('Dinochrono-Installateur.exe', 'application/octet-stream'),
        ('Dinochrono-Portable.exe', 'application/octet-stream'),
        ('LISEZMOI.txt', 'text/plain'),
        ('dinochrono-source-v1.5.2.zip', 'application/zip'),
    ]
    for nom, ctype in assets:
        chemin = f'{DL}/{nom}'
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), ctype)
        print('  OK')

    print('RELEASE v1.5.2 PUBLIÉE ✔')


if __name__ == '__main__':
    main()
