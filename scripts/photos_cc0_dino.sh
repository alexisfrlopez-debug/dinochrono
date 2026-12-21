#!/bin/bash
# DINOCHRONO v1.8 — pièces séparées du dino photo (marionnette articulée).
# Une génération par pièce : cohérence par prompt commun + teinte du jeu.
set -u
RAW=/home/z/my-project/photos_cc0/raw
mkdir -p "$RAW"
B="bright glossy green plastic toy Tyrannosaurus rex"
STYLE="isolated on a pure white seamless background, studio product photograph, soft even lighting, sharp focus, no shadow, no text, high quality"

gen() {
  local out="$RAW/$1"; local prompt="$2"
  [ -s "$out" ] && { echo "-- déjà : $1"; return 0; }
  z-ai image -p "$prompt" -o "$out" -s 1024x1024 >/dev/null 2>&1 \
    && echo "OK $1" || echo "ÉCHEC $1"
}

gen dino_tete.png    "one single $B head with its neck, side profile view facing RIGHT, mouth closed, painted eye, full neck visible at the bottom edge, $STYLE"
gen dino_corps.png   "one single $B body torso seen from the side facing RIGHT, WITHOUT head, WITHOUT legs, WITHOUT tail: just the oval trunk with back spikes and belly, full body visible, $STYLE"
gen dino_patte.png   "one single hind leg of a $B toy, side view: thigh, shin and foot with three claws, standing straight vertical, full leg visible, $STYLE"
gen dino_queue.png   "one single tail of a $B toy, side view, long and tapering, thick end at the RIGHT side tapering to a thin tip pointing LEFT, horizontally laid out, $STYLE"
gen dino_dos_corps.png "one single $B body seen from DIRECTLY BEHIND (rear view): rear torso with tail hanging down centered, no legs visible, no head visible, $STYLE"
gen dino_dos_patte.png "one single hind leg of a $B toy seen from DIRECTLY BEHIND (rear view), vertical, full leg visible, $STYLE"

echo "--- PIÈCES DINO TERMINÉES ---"
ls -la "$RAW"/dino_*.png
