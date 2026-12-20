#!/usr/bin/env python3
"""Upload de fichiers vers Google Drive via la clé de service (upload résumable, aucune limite de taille).
Usage : python3 scripts/drive_upload.py <parent_id> <chemin1> [<chemin2> ...]
Un fichier du même nom dans le dossier destination est remplacé.
"""
import sys, os
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SA_PATH = '/home/z/my-project/upload/physichong-4b3b7222b48c.json'
SCOPES = ['https://www.googleapis.com/auth/drive']


def mime_de(nom):
    n = nom.lower()
    if n.endswith('.txt'):
        return 'text/plain'
    if n.endswith('.zip'):
        return 'application/zip'
    if n.endswith('.md'):
        return 'text/markdown'
    if n.endswith('.json'):
        return 'application/json'
    return 'application/octet-stream'


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    parent = sys.argv[1]
    chemins = sys.argv[2:]
    creds = service_account.Credentials.from_service_account_file(SA_PATH, scopes=SCOPES)
    s = build('drive', 'v3', credentials=creds, cache_discovery=False)
    for chemin in chemins:
        nom = os.path.basename(chemin)
        ex = s.files().list(q=f"name='{nom}' and '{parent}' in parents and trashed=false",
                            fields='files(id)').execute().get('files', [])
        for f in ex:
            s.files().delete(fileId=f['id']).execute()
        media = MediaFileUpload(chemin, mimetype=mime_de(nom), resumable=True,
                                chunksize=8 * 1024 * 1024)
        req = s.files().create(body={'name': nom, 'parents': [parent]},
                               media_body=media,
                               fields='id,name,size,webViewLink')
        resp, pct = None, -1
        while resp is None:
            st, resp = req.next_chunk()
            if st and int(st.progress() * 100) != pct:
                pct = int(st.progress() * 100)
                print(f'{nom}: {pct}%', flush=True)
        print(f"OK {nom} -> https://drive.google.com/file/d/{resp['id']}/view", flush=True)


if __name__ == '__main__':
    main()
