#!/bin/bash
# DINOCHRONO v1.13.5 — livraison Drive complète (miroir git + zip + docs +
# livrables + archives). Le push GitHub est impossible (PAT expiré) :
# le MIROIR BUNDLE DRIVE fait foi.
set -u
REPO=/home/z/my-project/work/dinochrono
DL=/home/z/my-project/download
UP=$REPO/scripts/drive_upload_utilisateur.py
DRIVE_PROJET=1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74     # racine du dossier projet Drive
DRIVE_MIROIR=1r61byfrFNmuK3Eb-tfhKuMnKpvW0bp6X      # « Dinochrono - Miroir Git »
DRIVE_ARCHIVE=1YYn8cKeAP3LmPiGuDaSCJzBcp911YKgZ     # « ARCHIVE »
BUNDLE=$DL/dinochrono-miroir.git
SRCZIP=$DL/dinochrono-source-v1.13.5.zip

echo "== 1. bundle miroir (main + tags v1.13.5) =="
cd "$REPO"
git bundle create "$BUNDLE.tmp" --all >/dev/null 2>&1 && mv -f "$BUNDLE.tmp" "$BUNDLE" \
  && echo "bundle OK ($(stat -c %s "$BUNDLE") octets)" \
  || echo "ÉCHEC bundle"

echo "== 2. dossier Livrables v1.13.5 =="
DOSSIER=$(python3 "$REPO/scripts/drive_test.py" creer "Dinochrono - Livrables v1.13.5" "$DRIVE_PROJET" \
          | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])' 2>/dev/null)
if [ -z "${DOSSIER:-}" ]; then echo "ÉCHEC création dossier Livrables"; exit 1; fi
echo "dossier Livrables v1.13.5 : $DOSSIER"
echo "https://drive.google.com/drive/folders/$DOSSIER"
# LISEZMOI v1.13.5 + les exes v1.13.4 (non recompilés — bac à sable sans NSIS ;
# le LISEZMOI documente l'état) + zip source pour téléchargement direct
python3 "$UP" "$DOSSIER" "$DL/LISEZMOI.txt"
python3 "$UP" "$DOSSIER" "$DL/dinochrono-source-v1.13.5.zip"
python3 "$UP" "$DOSSIER" "$DL/dinochrono-source-v1.13.5.zip.sha256"

echo "== 3. miroir git (bundle + zip) =="
python3 "$UP" "$DRIVE_MIROIR" "$BUNDLE"
python3 "$UP" "$DRIVE_MIROIR" "$SRCZIP"

echo "== 4. racine du projet (REPRISE + TACHES) =="
python3 "$UP" "$DRIVE_PROJET" "$REPO/docs/REPRISE.md"
python3 "$UP" "$DRIVE_PROJET" "$REPO/docs/TACHES-v1.13.5.md"

echo "== 5. archives des anciennes versions =="
# ARCHIVE/Livrables + ARCHIVE/TACHES + ARCHIVE/Sources (depuis ls racine :
# « Dinochrono - Livrables v1.13.4 » 16qeT…, TACHES-v1.13.4.md racine,
# dinochrono-source-v1.13.4.zip miroir)
python3 - <<'EOF'
import json, sys, urllib.request, urllib.parse
sys.path.insert(0, '/home/z/my-project/work/dinochrono/scripts')
from drive_upload_utilisateur import service
s = service()

ARCHIVE = '1YYn8cKeAP3LmPiGuDaSCJzBcp911YKgZ'
PROJET = '1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74'
MIROIR = '1r61byfrFNmuK3Eb-tfhKuMnKpvW0bp6X'

def find(name, parent):
    q = urllib.parse.quote(f"name='{name}' and '{parent}' in parents and trashed=false")
    r = s.files().list(q=q, fields='files(id,name)').execute().get('files', [])
    return r[0]['id'] if r else None

def list_all(parent):
    q = urllib.parse.quote(f"'{parent}' in parents and trashed=false")
    return s.files().list(q=q, pageSize=100, fields='files(id,name,mimeType)').execute().get('files', [])

def move(fid, name, dest, libelle):
    if not fid:
        print(f'{libelle}: ABSENT (rien à archiver)')
        return
    s.files().update(fileId=fid, addParents=dest, removeParents=PROJET if parent_of(fid)==PROJET else MIROIR).execute()
    print(f'{libelle}: archivé')

def parent_of(fid):
    r = s.files().get(fileId=fid, fields='parents').execute()
    return (r.get('parents') or [None])[0]

# sous-dossiers ARCHIVE/Livrables, ARCHIVE/TACHES, ARCHIVE/Sources
arch_liv = find('Livrables', ARCHIVE)
arch_taches = find('TACHES', ARCHIVE)
arch_src = find('Sources', ARCHIVE)
print('sous-dossiers ARCHIVE :', arch_liv, arch_taches, arch_src)

# 1. Dinochrono - Livrables v1.13.4 (dossier racine) → ARCHIVE/Livrables
d = find('Dinochrono - Livrables v1.13.4', PROJET)
if d:
    s.files().update(fileId=d, addParents=arch_liv, removeParents=PROJET).execute()
    print('Livrables v1.13.4 : archivé ->', d)
else:
    print('Livrables v1.13.4 : introuvable à la racine (déjà archivé ?)')

# 2. TACHES-v1.13.4.md (racine) → ARCHIVE/TACHES
t = find('TACHES-v1.13.4.md', PROJET)
if t:
    s.files().update(fileId=t, addParents=arch_taches, removeParents=PROJET).execute()
    print('TACHES-v1.13.4.md : archivé ->', t)
else:
    print('TACHES-v1.13.4.md : introuvable (déjà archivé ?)')

# 3. dinochrono-source-v1.13.4.zip (miroir) → ARCHIVE/Sources
z = find('dinochrono-source-v1.13.4.zip', MIROIR)
if z:
    s.files().update(fileId=z, addParents=arch_src, removeParents=MIROIR).execute()
    print('zip v1.13.4 : archivé ->', z)
else:
    print('zip v1.13.4 : introuvable (déjà archivé ?)')
EOF

echo "== 6. état racine Drive (contrôle) =="
python3 - <<'EOF'
import sys, urllib.parse
sys.path.insert(0, '/home/z/my-project/work/dinochrono/scripts')
from drive_upload_utilisateur import service
s = service()
q = urllib.parse.quote("'1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74' in parents and trashed=false")
for f in s.files().list(q=q, pageSize=50, fields='files(name,mimeType)').execute().get('files', []):
    print('  -', f['name'], '|', f['mimeType'])
EOF
echo "LIVRAISON DRIVE TERMINÉE"
