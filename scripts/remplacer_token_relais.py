#!/usr/bin/env python3
"""Remplace le refresh_token du jeton relais OAuth Drive à partir du code
d'autorisation fourni dans l'URL de callback de re-autorisation interactive.

- échange le code (usage unique) contre access_token + refresh_token
- met à jour upload/oauth_token_relais.json (copie locale, jamais commitée)
- met à jour la copie du dossier « Tokens » du Drive projet (compte de
  service, qui sait lire/écrire ce dossier)
- vérifie le rafraîchissement du nouveau refresh_token (about().get)

Aucune valeur sensible n'est imprimée.
"""
import datetime
import io
import json
import sys
import urllib.error
import urllib.parse
import urllib.request

JETON = '/home/z/my-project/upload/oauth_token_relais.json'
SA_PATH = '/home/z/my-project/upload/physichong-4b3b7222b48c.json'
DOSSIER_TOKENS = '18otxR1eGFpyOFoTlWXv15hCQz0FcxJGa'
# Code extrait de l'URL de callback fournie par le client
CODE = ('4/0Abco6UmdMU-ZcUKbkzv-jysxLdO44dM-pnis9NPZyU2oI3-'
        'rA7VrRdGJ7B2ePAiw15tQLQ')


def erreur_lisible(e):
    if isinstance(e, urllib.error.HTTPError):
        try:
            corps = json.loads(e.read().decode())
            return f"HTTP {e.code} : {corps.get('error')} {corps.get('error_description', '')}"
        except Exception:
            return f'HTTP {e.code}'
    return str(e)


def echanger(token_uri, client_id, client_secret, redirect_uri):
    data = urllib.parse.urlencode({
        'code': CODE,
        'client_id': client_id,
        'client_secret': client_secret,
        'redirect_uri': redirect_uri,
        'grant_type': 'authorization_code',
    }).encode()
    req = urllib.request.Request(
        token_uri, data=data,
        headers={'Content-Type': 'application/x-www-form-urlencoded'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def maj_copie_drive(contenu: bytes):
    """Remplace le contenu de oauth_token_relais.json dans le dossier Tokens."""
    from google.oauth2 import service_account
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaInMemoryUpload
    creds = service_account.Credentials.from_service_account_file(
        SA_PATH, scopes=['https://www.googleapis.com/auth/drive'])
    s = build('drive', 'v3', credentials=creds, cache_discovery=False)
    r = (s.files().list(q="name='oauth_token_relais.json' and "
                          f"'{DOSSIER_TOKENS}' in parents and trashed=false",
                        fields='files(id,name)').execute().get('files', []))
    if not r:
        print('ATTENTION : copie Drive introuvable pour le compte de service '
              '(mise à jour Drive ignorée)')
        return False
    s.files().update(fileId=r[0]['id'],
                     media_body=MediaInMemoryUpload(contenu, 'application/json')
                     ).execute()
    print(f"Copie Drive mise à jour (id non affiché, dossier « Tokens »)")
    return True


def verifier(info):
    """Rafraîchit le nouveau refresh_token et interroge about().get."""
    from google.auth.transport.requests import Request
    from google.oauth2 import credentials as creds_oauth
    from googleapiclient.discovery import build
    c = creds_oauth.Credentials(
        token=None, refresh_token=info['refresh_token'],
        token_uri=info['token_uri'], client_id=info['client_id'],
        client_secret=info['client_secret'],
        scopes=['https://www.googleapis.com/auth/drive'])
    c.refresh(Request())
    s = build('drive', 'v3', credentials=c, cache_discovery=False)
    moi = s.about().get(fields='user(emailAddress)').execute()['user']
    print(f"Vérification OK — jeton utilisable en tant que : "
          f"{moi['emailAddress']}")


def principal():
    with open(JETON) as f:
        info = json.load(f)

    rep, derniere_erreur = None, None
    for uri in (info.get('redirect_uri', 'http://localhost:1'),
                'http://localhost:1/'):
        try:
            rep = echanger(info['token_uri'], info['client_id'],
                           info['client_secret'], uri)
            print(f'Échange de code réussi (redirect_uri = {uri})')
            break
        except urllib.error.HTTPError as e:
            derniere_erreur = erreur_lisible(e)
            print(f'Échec avec redirect_uri = {uri} -> {derniere_erreur}')
            rep = None
    if rep is None:
        print('ÉCHEC : échange impossible (code expiré/consommé ?). '
              'Refaire l’autorisation et fournir la nouvelle URL.')
        sys.exit(1)
    if 'refresh_token' not in rep:
        print(f'ÉCHEC : réponse sans refresh_token (clés : '
              f'{sorted(rep.keys())}). L’URL d’autorisation doit inclure '
              'access_type=offline & prompt=consent.')
        sys.exit(1)

    info['refresh_token'] = rep['refresh_token']
    info['saved_at'] = datetime.datetime.now(
        datetime.timezone.utc).astimezone().isoformat(timespec='seconds')
    if rep.get('scope'):
        info['scope'] = rep['scope']
    contenu = (json.dumps(info, ensure_ascii=False, indent=2) + '\n').encode()
    with open(JETON, 'wb') as f:
        f.write(contenu)
    print('Copie locale upload/oauth_token_relais.json mise à jour '
          f"(saved_at = {info['saved_at']})")
    try:
        maj_copie_drive(io.BytesIO(contenu).read())
    except Exception as e:
        print(f'ATTENTION : mise à jour Drive impossible ({erreur_lisible(e)})')
    try:
        verifier(info)
    except Exception as e:
        print(f'ÉCHEC de vérification : {erreur_lisible(e)}')
        sys.exit(1)
    print('JETON RELAIS REMPLACÉ ET OPÉRATIONNEL.')


if __name__ == '__main__':
    principal()
