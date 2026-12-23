#!/bin/bash
# DINOCHRONO v1.15.1 — CORRECTIF FRAMES DOS (retour client, instruction
# 1.txt) : « en mode 3D, photo animé, certains dinosaures apparaissent de
# profil sur certaines trames au lieu de rester de dos ».
# Diagnostic VLM (3 passes croisées) : trex_d1 et anky_d1 (pose B de
# course) montrent museau/œil latéral — les autres frames sont conformes.
# Correctif : régénération en image-edit depuis le d0 CONFORME, prompt
# verrouillant la VUE ARRIÈRE (pas de museau, pas d'œil), puis pipeline
# identique à photos_dos_mk.py : cutout fond blanc → quantification
# « digitisation » → hauteur 340 px.
set -u
RAW=/tmp/fix_dos_v1151
mkdir -p "$RAW"
cd /home/z/my-project/work/dinochrono

# prompt verrouillé : la caméra reste DERRIÈRE le jouet
PROMPT='The exact same toy, still seen STRICTLY FROM DIRECTLY BEHIND (rear view): the camera has NOT moved, we only see the BACK of the head, the BACK and the upright tail base, the tail extending AWAY from the viewer, NO eye visible, NO side of the snout visible, NO profile, both legs in mid-stride (one leg forward and the other back as seen from behind), standing upright. Keep the exact same toy, same colors, same plastic texture, same scale. Pure white seamless studio background, soft even lighting, whole toy visible in full, no shadow, no text.'

for esp in trex anky; do
  # source : la frame d0 conforme du jeu (hauteur 340, déjà quantifiée mais
  # l'éditeur la recolorera proprement — le style reste cohérent)
  if [ ! -s "$RAW/${esp}_d1_raw.png" ]; then
    z-ai image-edit -p "$PROMPT" -i "game/assets/photos/pieces/${esp}_d0.png" \
      -o "$RAW/${esp}_d1_raw.png" -s 1024x1024 >/dev/null 2>&1 \
      && echo "OK ${esp}_d1 (image-edit)" || echo "ÉCHEC ${esp}_d1"
  else
    echo "déjà présent : ${esp}_d1_raw.png"
  fi
done
ls -la "$RAW"
