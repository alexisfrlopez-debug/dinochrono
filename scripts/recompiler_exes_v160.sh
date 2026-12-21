#!/bin/bash
# DINOCHRONO v1.6.0 — recompilation des 2 exe Windows.
# Contexte : l'installateur compilé hier (20/12) fut tronqué à 27,4 Mo
# (makensis interrompu par un timeout d'outil) → « NSIS Error / Installer
# integrity check has failed » chez l'utilisateur. Ce script recompile
# PROPREMENT l'installateur puis le portable, en arrière-plan (nohup),
# avec journal complet et code de sortie consigné.
set -u
PROJ=/home/z/my-project/dinochrono
BUILD=$PROJ/build
cd "$BUILD"

echo "[compile] installateur — début $(date +%T)" >> "$BUILD/compilation-suivi.log"
"$PROJ/tools/makensis.sh" installateur.nsi > "$BUILD/nsis-installateur.log" 2>&1
echo "INSTALLATEUR_EXIT=$?" >> "$BUILD/nsis-installateur.log"
echo "[compile] installateur — fin $(date +%T) (exit consigné)" >> "$BUILD/compilation-suivi.log"

echo "[compile] portable — début $(date +%T)" >> "$BUILD/compilation-suivi.log"
"$PROJ/tools/makensis.sh" portable.nsi > "$BUILD/nsis-portable.log" 2>&1
echo "PORTABLE_EXIT=$?" >> "$BUILD/nsis-portable.log"
echo "[compile] portable — fin $(date +%T) (exit consigné)" >> "$BUILD/compilation-suivi.log"

touch "$BUILD/compilation-terminee.flag"
