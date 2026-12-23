#!/bin/bash
# DINOCHRONO — assemble l'application et compile les 2 exe Windows
# Produit : build/Dinochrono-Portable.exe + build/Dinochrono-Installateur.exe
set -e
RACINE="$(cd "$(dirname "$0")/.." && pwd)"
BUILD="$RACINE/build"
[ -d "$BUILD/app_nw" ] || { echo "Runtime absent : lancez d'abord bash build/setup-env.sh"; exit 1; }
[ -x "$RACINE/tools/nsis/usr/bin/makensis" ] || { echo "NSIS absent : lancez d'abord bash build/setup-env.sh"; exit 1; }

echo "— Assemblage de l'application…"
cd "$BUILD"
rm -rf app_nw/index.html app_nw/js app_nw/assets
cp -r "$RACINE/game/index.html" "$RACINE/game/js" app_nw/
mkdir -p app_nw/assets
cp "$RACINE"/game/assets/*.ttf app_nw/assets/
cp -r "$RACINE/game/assets/photos" app_nw/assets/photos   # v1.6 : sprites du style PHOTO ANIMÉ
# v1.14 : les 453 clips de dictée (Piper Siwis/Tom) + manifeste — SANS eux
# l'exe n'aurait AUCUNE voix (les bulles resteraient muettes).
cp -r "$RACINE/game/assets/tts" app_nw/assets/tts
cp icon.png app_nw/assets/icon.png
cp package.json app_nw/
if [ -f app_nw/nw.exe ]; then mv app_nw/nw.exe app_nw/Dinochrono.exe; fi

echo "— Compilation de l'exe portable…"
"$RACINE/tools/makensis.sh" portable.nsi 2>&1 | tail -3
echo "— Compilation de l'installateur…"
"$RACINE/tools/makensis.sh" installateur.nsi 2>&1 | tail -3

# correctif v1.13 : les livrables vont dans le download/ du bac à sable
# (/home/z/my-project/download), pas dans $RACINE/download du dépôt.
DL=/home/z/my-project/download
mkdir -p "$DL"
cp -f Dinochrono-Portable.exe Dinochrono-Installateur.exe LISEZMOI.txt "$DL/"
echo ""
echo "OK → $DL/Dinochrono-Portable.exe + $DL/Dinochrono-Installateur.exe"
