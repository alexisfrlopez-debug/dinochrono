#!/bin/bash
# DINOCHRONO v1.14.0 — livraison Drive complète (miroir git + zip + docs +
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
SRCZIP=$DL/dinochrono-source-v1.14.0.zip

echo "== 1. bundle miroir (main + tags v1.14.0) =="
cd "$REPO"
git bundle create "$BUNDLE.tmp" --all >/dev/null 2>&1 && mv -f "$BUNDLE.tmp" "$BUNDLE" \
  && echo "bundle OK ($(stat -c %s "$BUNDLE") octets)" \
  || echo "ÉCHEC bundle"

echo "== 2. dossier Livrables v1.14.0 =="
DOSSIER=$(python3 "$REPO/scripts/drive_test.py" creer "Dinochrono - Livrables v1.14.0" "$DRIVE_PROJET" \
          | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])' 2>/dev/null)
if [ -z "${DOSSIER:-}" ]; then echo "ÉCHEC création dossier Livrables"; exit 1; fi
echo "dossier Livrables v1.14.0 : $DOSSIER"
echo "https://drive.google.com/drive/folders/$DOSSIER"
# LISEZMOI v1.14.0 + zip source (exes v1.13.4 non recompilés — bac à sable
# sans NSIS, documenté dans le LISEZMOI et REPRISE) + empreinte
python3 "$UP" "$DOSSIER" "$DL/LISEZMOI.txt"
python3 "$UP" "$DOSSIER" "$SRCZIP"
python3 "$UP" "$DOSSIER" "$DL/dinochrono-source-v1.14.0.zip.sha256"

echo "== 3. miroir git (bundle + zip) =="
python3 "$UP" "$DRIVE_MIROIR" "$BUNDLE"
python3 "$UP" "$DRIVE_MIROIR" "$SRCZIP"

echo "== 4. racine du projet (REPRISE + TACHES) =="
python3 "$UP" "$DRIVE_PROJET" "$REPO/docs/REPRISE.md"
python3 "$UP" "$DRIVE_PROJET" "$REPO/docs/TACHES-v1.14.0.md"

echo "== 5. archives des anciennes versions (règle du dossier Instructions) =="
# ARCHIVE/Livrables + ARCHIVE/TACHES + ARCHIVE/Sources :
# « Dinochrono - Livrables v1.13.5 » (racine), TACHES-v1.13.5.md (racine),
# dinochrono-source-v1.13.5.zip (miroir)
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

def bouge(fid, dest, libelle, origine):
    if not fid:
        print(f'{libelle}: introuvable (déjà archivé ?)')
        return
    s.files().update(fileId=fid, addParents=dest, removeParents=origine).execute()
    print(f'{libelle}: archivé ->')

arch_liv = find('Livrables', ARCHIVE)
arch_taches = find('TACHES', ARCHIVE)
arch_src = find('Sources', ARCHIVE)
print('sous-dossiers ARCHIVE :', arch_liv, arch_taches, arch_src)

bouge(find('Dinochrono - Livrables v1.13.5', PROJET), arch_liv,
      'Livrables v1.13.5', PROJET)
bouge(find('TACHES-v1.13.5.md', PROJET), arch_taches,
      'TACHES-v1.13.5.md', PROJET)
bouge(find('dinochrono-source-v1.13.5.zip', MIROIR), arch_src,
      'zip v1.13.5', MIROIR)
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
