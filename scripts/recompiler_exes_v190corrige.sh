#!/bin/bash
# DINOCHRONO v1.9.0 — CORRECTIF « runtime incomplet » — recompilation des 2 exe.
# Contexte : les exes v1.7.0/v1.8.0/v1.9.0 livrés ne faisaient que 56-62 Mo car
# build/app_nw avait perdu sa nw.dll (333 043 200 octets, le cœur Chromium de
# NW.js) entre la v1.6.2 et la v1.7.0 — l'installateur ne pouvait pas démarrer
# sur Windows (« nw.dll introuvable »). La dll est restaurée depuis le zip
# officiel nwjs-v0.122.0-win-x64.zip (CRC vérifié par unzip) et le contenu jeu
# est ré-assemblé en v1.9.0.
# RÈGLE (leçon v1.6.0) : makensis JAMAIS en avant-plan — un timeout d'outil
# tronquerait l'exe. Ce script tourne sous nohup, journaux + codes de sortie
# consignés dans build/nsis-*.log et build/compilation-suivi.log.
set -u
PROJ=/home/z/my-project
BUILD=$PROJ/build
cd "$BUILD"

rm -f "$BUILD/compilation-terminee.flag"

echo "[v1.9.0-corrige $(date +%F)] compilation installateur" >> "$BUILD/compilation-suivi.log"
"$PROJ/tools/makensis.sh" installateur.nsi > "$BUILD/nsis-installateur.log" 2>&1
echo "INSTALLATEUR_EXIT=$?" >> "$BUILD/nsis-installateur.log"
echo "[corrige] installateur — fin $(date +%T)" >> "$BUILD/compilation-suivi.log"

echo "[v1.9.0-corrige $(date +%F)] compilation portable" >> "$BUILD/compilation-suivi.log"
"$PROJ/tools/makensis.sh" portable.nsi > "$BUILD/nsis-portable.log" 2>&1
echo "PORTABLE_EXIT=$?" >> "$BUILD/nsis-portable.log"
echo "[corrige] portable — fin $(date +%T)" >> "$BUILD/compilation-suivi.log"

cp -f Dinochrono-Portable.exe Dinochrono-Installateur.exe "$PROJ/download/"
touch "$BUILD/compilation-terminee.flag"
echo "[v1.9.0-corrige] TERMINÉ $(date +%T)" >> "$BUILD/compilation-suivi.log"
ls -la Dinochrono-*.exe
