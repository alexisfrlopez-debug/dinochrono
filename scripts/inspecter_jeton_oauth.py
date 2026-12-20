#!/usr/bin/env python3
"""Inspecte (sans afficher leur valeur) les jetons OAuth du dossier « Tokens »
du Drive projet, puis les sauvegarde dans upload/ (jamais commité) pour
l'upload en tant qu'utilisateur (les comptes de service n'ont plus de quota).
"""
import json

from google.oauth2 import service_account
from googleapiclient.discovery import build

SA_PATH = '/home/z/my-project/upload/physichong-4b3b7222b48c.json'
TOKENS_DIR = '18otxR1eGFpyOFoTlWXv15hCQz0FcxJGa'
SECRETES = ('token', 'refresh_token', 'client_secret', 'private_key', 'password')

creds = service_account.Credentials.from_service_account_file(
    SA_PATH, scopes=['https://www.googleapis.com/auth/drive'])
s = build('drive', 'v3', credentials=creds, cache_discovery=False)

for nom in ('oauth_token_relais.json', 'oauth_token_colab.json'):
    r = (s.files().list(q=f"name='{nom}' and '{TOKENS_DIR}' in parents and trashed=false",
                        fields='files(id,name,size)').execute().get('files', []))
    if not r:
        print(f'{nom} : introuvable pour le compte de service')
        continue
    data = s.files().get_media(fileId=r[0]['id']).execute()
    obj = json.loads(data)
    print(f'{nom} ({len(data)} octets) — structure :')
    for k, v in obj.items():
        if k in SECRETES:
            print(f'  {k} : <présent, {len(str(v))} caractères, non affiché>'
                  if v else f'  {k} : absent')
        elif k == 'scopes' or k == 'scope':
            print(f'  {k} : {v}')
        elif isinstance(v, str) and len(v) > 40:
            print(f'  {k} : <{len(v)} caractères, non affiché>')
        elif isinstance(v, dict):
            print(f'  {k} : dict avec clés {sorted(v.keys())}')
        else:
            print(f'  {k} : {v}')
    chemin = '/home/z/my-project/upload/' + nom
    with open(chemin, 'wb') as f:
        f.write(data)
    print(f'  -> sauvegardé pour usage interne dans upload/{nom}')
