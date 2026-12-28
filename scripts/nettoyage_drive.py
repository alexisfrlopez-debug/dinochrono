#!/usr/bin/env python3
"""Nettoyage du Drive projet DINOCHRONO — archivage des anciens éléments.

Nouvelle règle permanente (22/12/2026) : le dossier projet Drive ne garde à
la racine QUE le nécessaire à la suite ; tout le reste vit dans « ARCHIVE ».
Appliqué rétroactivement une première fois ici, puis à chaque livraison
(« lorsque tu livres une nouvelle version de fichiers, archive les
anciennes versions » — dossier « Instructions » du Drive).

Usage :
  python3 scripts/nettoyage_drive.py            # exécute l'archivage
  python3 scripts/nettoyage_drive.py --verif   # état sans rien déplacer

Déplacements effectués (racine -> ARCHIVE) :
  - 16 anciens dossiers « Dinochrono - Livrables vX » (gardés : v1.13.1)
  - 13 anciens TACHES-vX.md (gardés : TACHES-v1.13.1.md)
  - 15 anciens zip source du Miroir Git (gardés : v1.13.1 + bundle)
  - sonde-jetable-labo.txt (sonde d'écriture, usage unique terminé)
"""
import json
import sys

from google.auth.transport.requests import Request
from google.oauth2 import credentials as creds_oauth
from googleapiclient.discovery import build

JETON = '/home/z/my-project/upload/oauth_token_relais.json'
SCOPES = ['https://www.googleapis.com/auth/drive']

RACINE = '1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74'          # dossier projet
MIROIR = '1r61byfrFNmuK3Eb-tfhKuMnKpvW0bp6X'           # « Miroir Git »
TOKENS = '18otxR1eGFpyOFoTlWXv15hCQz0FcxJGa'           # « Tokens »

# --- 17 anciens dossiers livrables (v1.13.4 reste à la racine) -----------
LIVRABLES_ANCIENS = {
    '1fmq2ay2DpVCtQf_vSOTKmQdFPSmeXK9B': 'v1.0',
    '1-0QuH485Szq-LxOYKE2xJAhipyo_ypIr': 'v1.2',
    '1WYk4gs7P0LEE-6yUBVmvt2fwJXo4XVP1': 'v1.3',
    '1ps-gXB6K1S8fRS4-_U-p5QxzKnOz0aFc': 'v1.4',
    '1sU-thOpdN0nN1HrwBF-zyEIC9rLJqYE2': 'v1.5',
    '1y5ANJqXc0OTVaj1iBonEGVXyO-J23SoQ': 'v1.5.2',
    '1RzqkqGdvgssyGn6vZAl5ioe9O6ikX1h9': 'v1.5.3',
    '1C6YF5AQS7VbyZHZXzBsm5FOIaGO4kTBx': 'v1.6.0',
    '1xQXURRsN0IS8hxNscthz3Rm5G8a-dqzm': 'v1.6.1',
    '1uKLmXj3Vlu0k6E8ICA-wXWeqi80uFzb-': 'v1.6.2',
    '1NqnMiKkRssAl4A3XGl0Rc7LYrYJibQDz': 'v1.7.0',
    '1SpLdafBQ4hJJlTlOXOfPBP623GrmyXh-': 'v1.8.0',
    '1xaeDph9oq_cFLoFym0NFvDkoSsYtMVcX': 'v1.9.0',
    '12Oppkxc5aXwo471avZC5K9Sb7RXcb5kH': 'v1.10.0',
    '1BSQcJkMgW5IrooRaEVmyKH9l26MAXtdx': 'v1.11.0',
    '1P9uumqX-G39ktEdBOY3GxG5-jn7fhmm6': 'v1.13.0',
    # v1.13.4 (23/12/2026) : la v1.13.3 laisse la racine
    '1ntpQoXbTMypD114Ib5gVObmK8-tC8G_Z': 'v1.13.3',
    # v1.15.5 (23/12/2026) : la v1.15.4 laisse la racine
    '19zUv0vrTBmNzCSp18NissZW-hkcC3eZx': 'v1.15.4',
    # v1.15.6 (24/12/2026) : la v1.15.5 laisse la racine
    '1sysot199ISBdMTqMIFWlMTkbhK6FLIYe': 'v1.15.5',
    # v1.15.7 (25/12/2026) : la v1.15.6 laisse la racine
    '1qnowdXMBUEQafI-7vc0P7vvULQYr8z7S': 'v1.15.6',
    # v1.15.8 (29/12/2026) : la v1.15.7 laisse la racine
    '1mr5Xd1lsdkCErWuFJEFOz3OKVG0g3lhH': 'v1.15.7',
}
# --- 14 anciens TACHES (TACHES-v1.13.4.md reste à la racine) --------------
TACHES_ANCIENS = {
    '19IZFnwmwt1jKsc1J3UKfmCIjYvPe4qio': 'TACHES-v1.3.md',
    '1IxuzEsjHEqooToOneMqCl3Sh8U8GtlHl': 'TACHES-v1.4.md',
    '1Siy8WZVrNynUktFjP6v59Doj5dnJrPyB': 'TACHES-v1.5.md',
    '1osDDoWHT1pDwliP0Y4z_ye2WZyA0ZAce': 'TACHES-v1.6.md',
    '1JmCI_DwkYeHNeZSw879SvigYxwAX7ilw': 'TACHES-v1.6.1.md',
    '1CV1uCbI16n2nPlkvRxKiiR1B88CrkC_O': 'TACHES-v1.6.2.md',
    '1_m5OIWZEMO9zX3l4dQ8hZspKMR9lULYi': 'TACHES-v1.7.md',
    '1YPc7FFpUCGlsHb-Rsmkz1NIusYh91Rc_': 'TACHES-v1.8.md',
    '1k_jj_9YRpx7_ZC8zFQqVoWZIIHpN31l3': 'TACHES-v1.9.md',
    '1a1S4rJwT05FtwFtddKi4F74l5TX0XD4q': 'TACHES-v1.10.md',
    '1iX4apL8HF8VXNmLQKpVjIwW2Bp9WHUzf': 'TACHES-v1.11.md',
    '12j1mRzmXWPVn9qi_ovFyFCQmiORV2zNU': 'TACHES-v1.12.md',
    '1wrLPgzZEz08m7wWyzabb-_zy_WmI_C52': 'TACHES-v1.13.md',
    # v1.13.4 (23/12/2026) : la v1.13.3 laisse la racine
    '1aFCjNJq_F0wQ64RurOB-pykNC1eGpCqb': 'TACHES-v1.13.3.md',
    # v1.15.5 (23/12/2026) : la v1.15.4 laisse la racine
    '1sgeQ0jLOBeM8u4Og7JgZgSf6gOQyB600': 'TACHES-v1.15.4.md',
    # v1.15.6 (24/12/2026) : la v1.15.5 laisse la racine
    '1jaLx-QHLL6QunXAPqJgyfRBBYGApizU3': 'TACHES-v1.15.5.md',
    # v1.15.7 (25/12/2026) : la v1.15.6 laisse la racine
    '1ms3oPgPzEjlOJHuL7XF_egvQi2Iubt3s': 'TACHES-v1.15.6.md',
    # v1.15.8 (29/12/2026) : la v1.15.7 laisse la racine
    '15aS6IG3Fmt_IOFRcurAVMoqOjbxAq9II': 'TACHES-v1.15.7.md',
}
# --- 16 anciens zip source du Miroir Git (v1.13.4 + bundle restent) ------
ZIPS_ANCIENS = {
    '1b1gbEXeJUiqUMFzBssBJLdVYgouABRec': 'dinochrono-source-v1.2.0.zip',
    '1rlnUNEndShgRIDr8D_jlOQfsOFTkmOB8': 'dinochrono-source-v1.3.0.zip',
    '1CDIkEVLTRTK5KsVXg1MYfSA-JLEWChfJ': 'dinochrono-source-v1.4.0.zip',
    '1uokQR0Hbzfl3monjLBRea9uz4SxkzHc_': 'dinochrono-source-v1.5.0.zip',
    '1DFiW23_tQWr8XyF0dAmsElt1VQfgRiuj': 'dinochrono-source-v1.5.2.zip',
    '1cMDshq0HzkuYTnWFZF5poocqrJBuhYMP': 'dinochrono-source-v1.5.3.zip',
    '1wQ2iqt76Yxkw5uz9gDnnKEzUqf4R5YqD': 'dinochrono-source-v1.6.0.zip',
    '1UMhEz5j-cahj_69AL34qQVTqwc__jP9Y': 'dinochrono-source-v1.6.1.zip',
    '1-852BoLraxxFQ9UeMKGxpnA01-svqLFY': 'dinochrono-source-v1.6.2.zip',
    '1uZSRhda8jEj7cakTH08Mu89CuSFZhHEc': 'dinochrono-source-v1.7.0.zip',
    '1ZOAaZSbBvGWUyffV0xNkgn8f2r_H1iYd': 'dinochrono-source-v1.8.0.zip',
    '1mYPL4IcXCZuvbq4axG9Cr9v1A0z3Tc0Z': 'dinochrono-source-v1.9.0.zip',
    '1-AMZHX94wGwtbFREoOz26Oa1KKrJ8ifQ': 'dinochrono-source-v1.10.0.zip',
    '1efOUhJbFyX_nQWd_Fwt8U-dVy_iHI2F5': 'dinochrono-source-v1.12.0.zip',
    '1LIAAz-BL-nZMH1Ij6iFXqeJ-V5EfrldE': 'dinochrono-source-v1.13.0.zip',
    # v1.13.4 (23/12/2026) : la v1.13.3 laisse le Miroir
    '1-9v1CvPIA5byMBf7WqqB5BKgJ8blNFaY': 'dinochrono-source-v1.13.3.zip',
    # v1.15.5 (23/12/2026) : la v1.15.2 laisse le Miroir (la v1.15.4 n'a
    # téléversé aucun zip — sync_remotes pointait v1.13.5 ce jour-là)
    '1-Y3NagqCJYtOshUnMhgSPR2hsYB0j0Y2': 'dinochrono-source-v1.15.2.zip',
    # v1.15.7 (25/12/2026) : la v1.15.6 laisse le Miroir
    '1NqwoI8guziSiZgggQBpgt3EO3GJXddIO': 'dinochrono-source-v1.15.6.zip',
    # v1.15.8 (29/12/2026) : la v1.15.7 laisse le Miroir
    '1Pav9RPiwp-gQtDvS0AlsmtYMC0lnyh2R': 'dinochrono-source-v1.15.7.zip',
}
# --- sonde d'écriture jetable (Tokens -> ARCHIVE racine) -----------------
SONDE = ('1di_hLUoniKv6nNYPpAqKantyV8B2sgtY', 'sonde-jetable-labo.txt', TOKENS)

# --- v1.15.5 : instructions exécutées (dossier Instructions -> ARCHIVE) ---
INSTRUCTIONS_FAITES = {
    # 1.txt = retour client traité en v1.15.5 (textures 3D, bonus magie,
    # bulles illisibles, dinos 3D de dos) — règle permanente du dossier
    # « Instructions » : archivée une fois exécutée
    '1Zwr8okBbxhqKPrM0MGLp3ZkDTJ7gpxOg': ('1.txt', '1awd0zXpm3w12vtjtZ2xRVl21nt7WJdg0'),
}


def service():
    with open(JETON) as f:
        info = json.load(f)
    c = creds_oauth.Credentials(
        token=None, refresh_token=info['refresh_token'],
        token_uri=info['token_uri'], client_id=info['client_id'],
        client_secret=info['client_secret'], scopes=SCOPES)
    c.refresh(Request())     # jeton d'accès — jamais affiché
    return build('drive', 'v3', credentials=c, cache_discovery=False)


def trouver_ou_creer(s, nom, parent):
    r = (s.files().list(q=f"name='{nom}' and '{parent}' in parents "
                          "and mimeType='application/vnd.google-apps.folder' "
                          "and trashed=false", fields='files(id,name)')
         .execute().get('files', []))
    if r:
        return r[0]['id']
    return s.files().create(body={'name': nom, 'parents': [parent],
                                  'mimeType': 'application/vnd.google-apps.folder'},
                            fields='id').execute()['id']


def deplacer(s, fid, ancien_parent, dest, libelle):
    r = s.files().get(fileId=fid, fields='parents').execute()
    parents_actuels = ','.join(r.get('parents', []))
    if dest in parents_actuels:
        print(f'  déjà archivé : {libelle}')
        return
    s.files().update(fileId=fid, addParents=dest,
                     removeParents=parents_actuels).execute()
    print(f'  ARCHIVÉ : {libelle}')


def main():
    verif = '--verif' in sys.argv
    s = service()
    moi = s.about().get(fields='user(emailAddress)').execute()['user']
    print(f"Nettoyage Drive en tant que : {moi['emailAddress']}"
          + (' (VÉRIFICATION SEULEMENT)' if verif else ''))

    archive = trouver_ou_creer(s, 'ARCHIVE', RACINE)
    print(f'ARCHIVE : https://drive.google.com/drive/folders/{archive}')
    if not verif:
        sous = {'Livrables': trouver_ou_creer(s, 'Livrables', archive),
                'TACHES': trouver_ou_creer(s, 'TACHES', archive),
                'Sources': trouver_ou_creer(s, 'Sources', archive)}
    else:
        sous = {}
    print(f"Sous-dossiers : {json.dumps(sous)}")

    if verif:
        racine = (s.files().list(
            q=f"'{RACINE}' in parents and trashed=false",
            fields='files(id,name,mimeType)', pageSize=100,
            orderBy='name').execute().get('files', []))
        print('Racine du projet :')
        for f in racine:
            print(f"  {f['name']}")
        return

    n = 0
    print('— 17 anciens dossiers Livrables —')
    for fid, v in LIVRABLES_ANCIENS.items():
        deplacer(s, fid, RACINE, sous['Livrables'], f'Livrables {v}')
        n += 1
    print('— 14 anciens TACHES —')
    for fid, nom in TACHES_ANCIENS.items():
        deplacer(s, fid, RACINE, sous['TACHES'], nom)
        n += 1
    print('— 16 anciens zip source —')
    for fid, nom in ZIPS_ANCIENS.items():
        deplacer(s, fid, MIROIR, sous['Sources'], nom)
        n += 1
    print('— sonde jetable —')
    fid, nom, parent = SONDE
    deplacer(s, fid, parent, archive, nom)
    n += 1

    print('— instructions exécutées —')
    instr_arch = trouver_ou_creer(s, 'Instructions exécutées', archive)
    for fid, (nom, parent) in INSTRUCTIONS_FAITES.items():
        deplacer(s, fid, parent, instr_arch, f'instruction {nom} (exécutée)')
        n += 1

    restes = (s.files().list(q=f"'{RACINE}' in parents and trashed=false",
                             fields='files(id,name)', pageSize=100,
                             orderBy='name').execute().get('files', []))
    print(f'\n{n} archivage(s) traité(s).')
    print('Restent à la racine du projet :')
    for f in restes:
        print(f"  {f['name']}")


if __name__ == '__main__':
    main()
