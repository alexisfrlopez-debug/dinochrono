#!/bin/bash
# DINOCHRONO v1.15.2 — zip source (comme les livraisons précédentes :
# dépôt sans .git ni node_modules/tools exclus, comme le zip v1.14.0)
set -u
REPO=/home/z/my-project/work/dinochrono
DL=/home/z/my-project/download
mkdir -p "$DL"
cd "$REPO"
rm -f "$DL/dinochrono-source-v1.15.2.zip"
# contenu identique aux zips historiques : tout sauf .git / node_modules / gros artefacts
zip -r -q "$DL/dinochrono-source-v1.15.2.zip" . \
  -x ".git/*" -x "node_modules/*" -x "tools/nsis/*" -x "*.deb" \
  -x "build/app_nw/*" -x "build/*.zip" -x "build/*.exe" \
  -x "build/*.log" -x "build/compilation-terminee.flag" \
  -x "work/*" -x "work_tts_voix/*" -x "photos_v113/*" -x "__pycache__/*" -x "*.pyc"
ls -la "$DL/dinochrono-source-v1.15.2.zip"
sha256sum "$DL/dinochrono-source-v1.15.2.zip" | cut -c1-64 > "$DL/dinochrono-source-v1.15.2.zip.sha256"
cat "$DL/dinochrono-source-v1.15.2.zip.sha256"
