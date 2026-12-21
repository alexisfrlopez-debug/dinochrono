#!/usr/bin/env python3
"""État de la release GitHub v1.9.0 (lecture seule) : assets + tailles.
N'imprime jamais le jeton."""
import json
import urllib.request

REPO_API = 'https://api.github.com/repos/alexisfrlopez-debug/dinochrono'
TOKEN_FILE = '/home/z/my-project/upload/token_git.txt'

token = open(TOKEN_FILE).read().strip()


def api(url):
    req = urllib.request.Request(url)
    req.add_header('Authorization', f'token {token}')
    req.add_header('Accept', 'application/vnd.github+json')
    req.add_header('User-Agent', 'dinochrono-release'
                   )
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read())


rel = api(f'{REPO_API}/releases/tags/v1.9.0')
print('release :', rel['html_url'], '| id', rel['id'], '|', rel['name'])
for a in rel['assets']:
    print(f"  asset id={a['id']}  {a['name']}  {a['size']:,} octets  téléch={a['download_count']}")
info = api(f'{REPO_API}')
print('repo privé :', info['private'], '| default branch :', info['default_branch'])
