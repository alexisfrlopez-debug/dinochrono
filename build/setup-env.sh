#!/bin/bash
# DINOCHRONO — reconstruction de l'environnement de build (Linux, sans sudo)
# Prérequis : curl, unzip, binutils (ar), tar, python3 + pip
set -e
RACINE="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$RACINE/tools" "$RACINE/build"

echo "1/4 — NSIS (compilateur d'installateurs Windows, extrait du paquet Debian)…"
if [ ! -x "$RACINE/tools/nsis/usr/bin/makensis" ]; then
  mkdir -p "$RACINE/tools" && cd "$RACINE/tools"
  curl -sL -o nsis.deb "http://deb.debian.org/debian/pool/main/n/nsis/nsis_3.13-1_amd64.deb"
  curl -sL -o nsis-common.deb "http://deb.debian.org/debian/pool/main/n/nsis/nsis-common_3.13-1_all.deb"
  mkdir -p nsis && cd nsis
  ar x ../nsis.deb && tar -xf data.tar.xz
  ar x ../nsis-common.deb && tar -xf data.tar.xz
  echo "   NSIS installé localement dans tools/nsis/"
fi

echo "2/4 — Runtime NW.js v0.122.0 (Windows x64)…"
if [ ! -d "$RACINE/build/app_nw" ]; then
  cd "$RACINE/build"
  curl -sL -o nwjs-win-x64.zip "https://dl.nwjs.io/v0.122.0/nwjs-v0.122.0-win-x64.zip"
  unzip -q nwjs-win-x64.zip -d app_nw_tmp
  inner=$(ls app_nw_tmp)
  mkdir -p app_nw && mv "app_nw_tmp/$inner"/* app_nw/
  rm -rf app_nw_tmp nwjs-win-x64.zip
  echo "   Runtime prêt dans build/app_nw/"
fi

echo "3/4 — Polices Luckiest Guy + Baloo 2…"
mkdir -p "$RACINE/game/assets" && cd "$RACINE/game/assets"
[ -f LuckiestGuy-Regular.ttf ] || curl -sL -o LuckiestGuy-Regular.ttf \
  "$(curl -s 'https://fonts.googleapis.com/css2?family=Luckiest+Guy' | grep -o 'https://fonts.gstatic.com/[^)]*' | head -1)"
[ -f Baloo2-Bold.ttf ] || curl -sL -o Baloo2-Bold.ttf \
  "$(curl -s 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700' | grep -o 'https://fonts.gstatic.com/[^)]*' | head -1)"
[ -f Baloo2-Regular.ttf ] || curl -sL -o Baloo2-Regular.ttf \
  "$(curl -s 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@400' | grep -o 'https://fonts.gstatic.com/[^)]*' | head -1)"
ls *.ttf

echo "4/4 — Libs Python (tests + outils Drive)…"
pip3 install google-api-python-client google-auth pillow >/dev/null 2>&1 \
  || pip3 install --break-system-packages google-api-python-client google-auth pillow >/dev/null 2>&1 \
  || echo "   (installez manuellement si besoin : google-api-python-client google-auth pillow)"

echo ""
echo "Environnement prêt. Prochaine étape : bash build/compiler.sh"
