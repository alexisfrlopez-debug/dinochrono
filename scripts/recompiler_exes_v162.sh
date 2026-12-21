#!/bin/bash
# DINOCHRONO v1.6.2 — recompilation des 2 exe Windows (installateur + portable).
# RÈGLE (leçon v1.6.0) : makensis JAMAIS en avant-plan — un timeout d'outil
# tronquerait l'exe (27 Mo au lieu de ~151 Mo → « NSIS Error »).
# Ce script s'exécute sous nohup, journaux + codes de sortie consignés.
set -u
PROJ=/home/z/my-project/dinochrono-repo
BUILD=$PROJ/build
cd "$BUILD"

rm -f "$BUILD/compilation-terminee.flag"

echo "[v1.6.2 $(date +%F)] assemblage app_nw" >> "$BUILD/compilation-suivi.log"
rm -rf app_nw/index.html app_nw/js app_nw/assets
cp -r "$PROJ/game/index.html" "$PROJ/game/js" app_nw/
mkdir -p app_nw/assets
cp "$PROJ"/game/assets/*.ttf app_nw/assets/
cp -r "$PROJ/game/assets/photos" app_nw/assets/photos
cp icon.png app_nw/assets/icon.png
cp package.json app_nw/
if [ -f app_nw/nw.exe ]; then mv app_nw/nw.exe app_nw/Dinochrono.exe; fi

echo "[compile] installateur — début $(date +%T)" >> "$BUILD/compilation-suivi.log"
"$PROJ/tools/makensis.sh" installateur.nsi > "$BUILD/nsis-installateur.log" 2>&1
echo "INSTALLATEUR_EXIT=$?" >> "$BUILD/nsis-installateur.log"
echo "[compile] installateur — fin $(date +%T) (exit consigné)" >> "$BUILD/compilation-suivi.log"

echo "[compile] portable — début $(date +%T)" >> "$BUILD/compilation-suivi.log"
"$PROJ/tools/makensis.sh" portable.nsi > "$BUILD/nsis-portable.log" 2>&1
echo "PORTABLE_EXIT=$?" >> "$BUILD/nsis-portable.log"
echo "[compile] portable — fin $(date +%T) (exit consigné)" >> "$BUILD/compilation-suivi.log"

mkdir -p "$PROJ/download"
cp -f Dinochrono-Portable.exe Dinochrono-Installateur.exe LISEZMOI.txt "$PROJ/download/"
touch "$BUILD/compilation-terminee.flag"
echo "[v1.6.2 $(date +%F)] terminé — exes copiés dans download/ (repo)" >> "$BUILD/compilation-suivi.log"
