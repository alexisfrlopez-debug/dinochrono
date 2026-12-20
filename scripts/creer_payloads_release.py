#!/usr/bin/env python3
"""Construit les payloads JSON des releases GitHub v1.1.0 et v1.2.0 (DINOCHRONO).
Écrit /tmp/rel-v110.json et /tmp/rel-v120.json, empreintes SHA-256 incluses.
"""
import hashlib
import json

DL = '/home/z/my-project/download'


def sha256(chemin):
    h = hashlib.sha256()
    with open(chemin, 'rb') as f:
        for morceau in iter(lambda: f.read(1 << 20), b''):
            h.update(morceau)
    return h.hexdigest()


inst = sha256(f'{DL}/Dinochrono-Installateur.exe')
port = sha256(f'{DL}/Dinochrono-Portable.exe')

rel110 = {
    'tag_name': 'v1.1.0',
    'name': 'DINOCHRONO v1.1.0 — Réglage de difficulté',
    'body': (
        '## 🦖 DINOCHRONO v1.1.0 — Réglage de difficulté\n\n'
        '### Nouveautés\n'
        '- **Réglage DIFFICULTÉ** dans les options : **BALADE / NORMAL / SPORTIF / '
        'FURIE** — pilote directement l\'espacement entre les obstacles (écart moyen '
        'mesuré : ~1,55 s en BALADE, ~1,0 s en NORMAL, ~0,67 s en SPORTIF, ~0,56 s en '
        'FURIE).\n'
        '- **Nouveau succès « Cœur de Mammouth »** : finir un tableau en difficulté '
        'FURIE.\n'
        '- HUD et écran d\'aide mis à jour ; la difficulté est sauvegardée avec la '
        'partie.\n\n'
        '### Téléchargement\n'
        'Cette version n\'a pas d\'exécutable dédié : les exe v1.1 ont été remplacés le '
        'jour même par la **v1.2.0** (qui inclut la difficulté). Téléchargez les exe '
        'depuis la release **v1.2.0**.'
    ),
}

rel120 = {
    'tag_name': 'v1.2.0',
    'name': 'DINOCHRONO v1.2.0 — Saut variable + 6 dinosaures',
    'body': (
        '## 🦖 DINOCHRONO v1.2.0 — Saut variable + 6 dinosaures\n\n'
        '### Nouveautés\n'
        '- **Saut à hauteur variable** : appui court = petit bond, appui long = grand '
        'saut (étincelles de charge pendant le maintien) — rapport de hauteur mesuré : '
        'environ ×2,1.\n'
        '- **6 dinosaures adoptables** dans Menu > MON DINO : **REX, PIROLETTE, BLUB, '
        'CARAMEL, MENTHE, NOUGAT** — étoile dorée sur le compagnon choisi, sauvegarde '
        'automatique.\n'
        '- (v1.1) **Difficulté réglable** BALADE / NORMAL / SPORTIF / FURIE : '
        'espacement des obstacles de ~1,55 s à ~0,56 s.\n\n'
        '### Téléchargement\n'
        '- **Dinochrono-Installateur.exe** — installateur classique (Program Files, '
        'raccourcis, désinstallateur)\n'
        '- **Dinochrono-Portable.exe** — un seul fichier, double-clic et jeu (idéal '
        'clé USB)\n'
        '- **LISEZMOI.txt** — mode d\'emploi\n'
        '- **dinochrono-source-v1.2.0.zip** — code source de la version\n\n'
        '### Configuration minimale\n'
        'Windows 10/11 64 bits — aucune dépendance — ~600 Mo d\'espace disque.\n'
        'Au premier lancement, Windows peut afficher un avertissement SmartScreen : '
        '« Informations complémentaires » > « Exécuter quand même ».\n\n'
        '### Empreintes SHA-256\n'
        f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
        f'- `Dinochrono-Portable.exe` : `{port}`\n'
    ),
}

with open('/tmp/rel-v110.json', 'w') as f:
    json.dump(rel110, f, ensure_ascii=False)
with open('/tmp/rel-v120.json', 'w') as f:
    json.dump(rel120, f, ensure_ascii=False)

print('payloads OK')
print('installateur :', inst[:16], '…')
print('portable     :', port[:16], '…')
