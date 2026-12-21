#!/bin/bash
# DINOCHRONO v1.9 — recompilation des 2 exe Windows (installateur + portable).
# RÈGLE (leçon v1.6.0) : makensis JAMAIS en avant-plan — un timeout d'outil
# tronquerait l'exe. Ce script tourne sous nohup, journaux + codes de sortie
# consignés dans build/nsis-*.log et build/compilation-suivi.log.
set -u
PROJ=/home/z/my-project/dinochrono-repo
BUILD=$PROJ/build
cd "$BUILD"

rm -f "$BUILD/compilation-terminee.flag"

echo "[v1.9 $(date +%F)] assemblage app_nw" >> "$BUILD/compilation-suivi.log"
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

# copie vers les livrables (dépôt + bac à sable — la release lit download/ du bac)
mkdir -p "$PROJ/download" /home/z/my-project/download
cp -f Dinochrono-Portable.exe Dinochrono-Installateur.exe "$PROJ/download/"
cp -f "$PROJ/LISEZMOI.txt" /home/z/my-project/download/LISEZMOI.txt
cp -f Dinochrono-Portable.exe Dinochrono-Installateur.exe /home/z/my-project/download/

touch "$BUILD/compilation-terminee.flag"
echo "[v1.9] TERMINÉ $(date +%T)" >> "$BUILD/compilation-suivi.log"
ls -la Dinochrono-*.exe
