#!/usr/bin/env python3
"""Teste l'accès de la clé de service au dossier projet Drive et crée les sous-dossiers.
Usage :
  python3 scripts/drive_test.py test               -> liste le dossier projet
  python3 scripts/drive_test.py creer "NOM" [PARENT] -> crée (ou retrouve) un dossier
"""
import sys, json
from google.oauth2 import service_account
from googleapiclient.discovery import build

SA_PATH = '/home/z/my-project/upload/physichong-4b3b7222b48c.json'
PROJET = '1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74'
SCOPES = ['https://www.googleapis.com/auth/drive']


def svc():
    creds = service_account.Credentials.from_service_account_file(SA_PATH, scopes=SCOPES)
    return build('drive', 'v3', credentials=creds, cache_discovery=False)


def test():
    s = svc()
    r = s.files().list(q=f"'{PROJET}' in parents and trashed=false",
                       fields='files(id,name,mimeType)', pageSize=50).execute()
    fichiers = r.get('files', [])
    print(f"Accès SA au dossier projet : OK ({len(fichiers)} élément(s))")
    for f in fichiers[:25]:
        print('  -', f['name'])


def creer(nom, parent):
    s = svc()
    ex = s.files().list(q=f"name='{nom}' and '{parent}' in parents and trashed=false",
                        fields='files(id,name)').execute().get('files', [])
    if ex:
        print(json.dumps({'id': ex[0]['id'], 'nom': nom,
                          'lien': 'https://drive.google.com/drive/folders/' + ex[0]['id'],
                          'existant': True}, ensure_ascii=False))
        return
    meta = {'name': nom, 'mimeType': 'application/vnd.google-apps.folder', 'parents': [parent]}
    f = s.files().create(body=meta, fields='id,name').execute()
    print(json.dumps({'id': f['id'], 'nom': nom,
                      'lien': 'https://drive.google.com/drive/folders/' + f['id'],
                      'existant': False}, ensure_ascii=False))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'test'
    if cmd == 'test':
        test()
    elif cmd == 'creer':
        creer(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else PROJET)
