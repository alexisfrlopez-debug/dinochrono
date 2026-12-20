#!/usr/bin/env python3
"""Upload Drive EN TANT QU'UTILISATEUR (OAuth) — voie fiable du projet.

Pourquoi : Google ne donne plus de quota de stockage aux comptes de service
(« Service Accounts do not have storage quota », erreur 403 avec la clé de
service). L'upload se fait donc avec le jeton OAuth de l'utilisateur :
refresh token conservé dans le dossier « Tokens » du Drive projet (copie
locale : upload/oauth_token_relais.json, jamais commité). Les fichiers
appartiennent au compte utilisateur et pèsent sur son quota (200 Go).

Usage :
  python3 scripts/drive_upload_utilisateur.py <parent_id> <chemin> [<chemin> ...]
  (un fichier du même nom dans le dossier destination est remplacé)
"""
import json
import os
import sys

from google.auth.transport.requests import Request
from google.oauth2 import credentials as creds_oauth
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

JETON = '/home/z/my-project/upload/oauth_token_relais.json'
SA_PATH = '/home/z/my-project/upload/physichong-4b3b7222b48c.json'
DOSSIER_TOKENS = '18otxR1eGFpyOFoTlWXv15hCQz0FcxJGa'   # « Tokens » du Drive projet
SCOPES = ['https://www.googleapis.com/auth/drive']


def _recharger_jeton():
    """Si la copie locale du jeton manque, la re-télécharger du dossier
    « Tokens » (le compte de service sait lire ce dossier)."""
    if os.path.exists(JETON) or not os.path.exists(SA_PATH):
        return
    creds = service_account.Credentials.from_service_account_file(
        SA_PATH, scopes=SCOPES)
    s = build('drive', 'v3', credentials=creds, cache_discovery=False)
    r = (s.files().list(q=f"name='oauth_token_relais.json' and "
                         f"'{DOSSIER_TOKENS}' in parents and trashed=false",
                        fields='files(id)').execute().get('files', []))
    if r:
        with open(JETON, 'wb') as f:
            f.write(s.files().get_media(fileId=r[0]['id']).execute())


def _mime(nom):
    n = nom.lower()
    for ext, m in (('.txt', 'text/plain'), ('.md', 'text/markdown'),
                   ('.json', 'application/json'), ('.zip', 'application/zip'),
                   ('.exe', 'application/x-dosexec')):
        if n.endswith(ext):
            return m
    return 'application/octet-stream'


def service():
    _recharger_jeton()
    with open(JETON) as f:
        info = json.load(f)
    c = creds_oauth.Credentials(
        token=None, refresh_token=info['refresh_token'],
        token_uri=info['token_uri'], client_id=info['client_id'],
        client_secret=info['client_secret'], scopes=SCOPES)
    c.refresh(Request())     # jeton d'accès utilisateur — jamais affiché
    return build('drive', 'v3', credentials=c, cache_discovery=False)


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    parent, chemins = sys.argv[1], sys.argv[2:]
    s = service()
    moi = s.about().get(fields='user(emailAddress)').execute()['user']
    print(f'Upload en tant que : {moi["emailAddress"]}')
    for chemin in chemins:
        nom = os.path.basename(chemin)
        ancien = (s.files().list(q=f"name='{nom}' and '{parent}' in parents "
                                  "and trashed=false", fields='files(id)')
                  .execute().get('files', []))
        for f in ancien:
            s.files().delete(fileId=f['id']).execute()
        media = MediaFileUpload(chemin, mimetype=_mime(nom), resumable=True,
                                chunksize=8 * 1024 * 1024)
        req = s.files().create(body={'name': nom, 'parents': [parent]},
                               media_body=media, fields='id,name,size')
        resp, pct = None, -1
        while resp is None:
            st, resp = req.next_chunk()
            if st and int(st.progress() * 100) != pct:
                pct = int(st.progress() * 100)
                print(f'  {nom} : {pct} %', flush=True)
        print(f'OK {nom} ({resp.get("size")} octets)', flush=True)


if __name__ == '__main__':
    main()
