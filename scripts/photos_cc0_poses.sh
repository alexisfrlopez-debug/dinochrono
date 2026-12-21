#!/bin/bash
# DINOCHRONO v1.8 — le dino photo ARTICULÉ en stop-motion :
# le même jouet T-Rex photographié dans plusieurs poses de course
# (les membres changent de position entre les frames = articulation visible).
set -u
RAW=/home/z/my-project/photos_cc0/raw
B="bright glossy green plastic toy Tyrannosaurus rex"
STYLE="isolated on a pure white seamless background, studio product photograph, soft even lighting, sharp focus, no shadow, high quality"

gen() {
  local out="$RAW/$1"; local prompt="$2"
  [ -s "$out" ] && { echo "-- déjà : $1"; return 0; }
  z-ai image -p "$prompt" -o "$out" -s 1152x864 >/dev/null 2>&1 \
    && echo "OK $1" || echo "ÉCHEC $1"
}

# --- vues de PROFIL (2D) : le jouet vu de côté, tête vers la DROITE ---
gen dino_f0.png "one $B in running pose A: side profile view facing RIGHT, both legs together gathered under the body in mid-stride, tail raised, head level, full body visible standing, $STYLE"
gen dino_f1.png "one $B in running pose B: side profile view facing RIGHT, legs stretched WIDE APART in full stride, left leg kicked far forward and right leg pushed far back, tail raised, head level, full body visible, $STYLE"
gen dino_f2.png "one $B in running pose C: side profile view facing RIGHT, one leg lifted high with knee raised while the other stands straight, tail raised, head level, full body visible, $STYLE"
gen dino_f3.png "one $B leaping in the air: side profile view facing RIGHT, legs tucked beneath the body, body tilted slightly upward, tail raised, full body visible, $STYLE"
gen dino_f4.png "one $B exhausted pose: side profile view facing RIGHT, head hanging LOW and forward, tail drooping down, legs bent, full body visible, $STYLE"

# --- vues de DOS (course 3D) ---
gen dino_d0.png "one $B seen from DIRECTLY BEHIND (rear view), standing on both legs together, tail centered pointing up toward the camera, back of head visible, full body, $STYLE"
gen dino_d1.png "one $B seen from DIRECTLY BEHIND (rear view), running: left leg forward and right leg back as seen from behind, tail centered, full body, $STYLE"
gen dino_d2.png "one $B seen from DIRECTLY BEHIND (rear view), leaping: both legs tucked up beneath the body, tail centered pointing up, full body, $STYLE"

echo "--- FRAMES STOP-MOTION TERMINÉES ---"
ls -la "$RAW"/dino_f*.png "$RAW"/dino_d[0-9].png
