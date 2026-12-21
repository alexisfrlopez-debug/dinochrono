#!/bin/bash
# DINOCHRONO v1.11.0 — reconstruction complète des 2 exe Windows.
# Le bac à sable a été recyclé : build/app_nw (runtime NW.js 552 Mo) et
# tools/nsis ont disparu (exclus du dépôt). Ce script :
#   1/ reconstruit l'environnement (setup-env.sh : NSIS + NW.js v0.122.0),
#   2/ assemble le jeu v1.11.0 dans app_nw (compiler.sh),
#   3/ copie les exes dans download/ + vérifie la RÈGLE nw.dll (>140 Mo).
# RÈGLE : makensis JAMAIS en avant-plan — ce script tourne sous nohup,
# journaux dans build/nsis-*.log + build/compilation-suivi.log, fin
# signalée par build/compilation-terminee.flag.
set -u
PROJ=/home/z/my-project
BUILD=$PROJ/build

rm -f "$BUILD/compilation-terminee.flag"

echo "[v1.11.0 $(date +%F' '%T)] reconstruction environnement (NSIS + NW.js)" >> "$BUILD/compilation-suivi.log"
bash "$BUILD/setup-env.sh" > "$BUILD/setup-env-v111.log" 2>&1
SETUP_EXIT=$?
echo "SETUP_ENV_EXIT=$SETUP_EXIT" >> "$BUILD/setup-env-v111.log"
if [ "$SETUP_EXIT" != 0 ] || [ ! -x "$PROJ/tools/nsis/usr/bin/makensis" ] || [ ! -d "$BUILD/app_nw" ]; then
  echo "[v1.11.0] ÉCHEC setup-env — voir build/setup-env-v111.log" >> "$BUILD/compilation-suivi.log"
  exit 1
fi
# RÈGLE CRITIQUE (leçon v1.9) : nw.dll complète = 333 043 200 octets
NWDLL=$(stat -c %s "$BUILD/app_nw/nw.dll" 2>/dev/null || echo 0)
echo "NWDLL=$NWDLL" >> "$BUILD/setup-env-v111.log"
if [ "$NWDLL" != "333043200" ]; then
  echo "[v1.11.0] ÉCHEC : nw.dll absente/incomplète ($NWDLL octets ≠ 333043200)" >> "$BUILD/compilation-suivi.log"
  exit 1
fi

echo "[v1.11.0 $(date +%F' '%T)] assemblage + compilation des 2 exe" >> "$BUILD/compilation-suivi.log"
bash "$BUILD/compiler.sh" > "$BUILD/recompil-v111.log" 2>&1
echo "COMPILER_EXIT=$?" >> "$BUILD/recompil-v111.log"

mkdir -p "$PROJ/download"
cp -f "$BUILD/Dinochrono-Portable.exe" "$BUILD/Dinochrono-Installateur.exe" "$PROJ/download/" 2>/dev/null
INST=$(stat -c %s "$PROJ/download/Dinochrono-Installateur.exe" 2>/dev/null || echo 0)
PORT=$(stat -c %s "$PROJ/download/Dinochrono-Portable.exe" 2>/dev/null || echo 0)
echo "INSTALLATEUR=$INST PORTABLE=$PORT octets" >> "$BUILD/compilation-suivi.log"
echo "[v1.11.0 $(date +%F' '%T)] fin — installateur $INST o, portable $PORT o" >> "$BUILD/compilation-suivi.log"

if [ "$INST" -gt 140000000 ] && [ "$PORT" -gt 140000000 ]; then
  touch "$BUILD/compilation-terminee.flag"
  echo "OK — exes complets (> 140 Mo chacun)"
else
  echo "ATTENTION — exes < 140 Mo : runtime probablement incomplet (règle v1.9)"
fi
