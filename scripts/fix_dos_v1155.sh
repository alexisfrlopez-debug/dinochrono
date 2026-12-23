#!/bin/bash
# DINOCHRONO v1.15.5 — CORRECTIF FRAMES DOS (retour client 1.txt) :
# « en mode 3D, encore des bugs d'affichage de dinos qui n'apparaissent
# pas toujours de dos ».
# Diagnostic vision 4 passes croisées : tricera_d1 (3/4 passes) et
# ptero_d1 (3/5 passes, zoom tête : œil + bec de côté) montrent
# museau/œil latéral ; les 16 autres frames conformes (trex_d1/anky_d1
# déjà corrigés en v1.15.1 et confirmés conformes).
# Correctif : même recette que fix_dos_v1151.sh — régénération par
# image-edit depuis le d0 CONFORME, prompt verrouillant la VUE ARRIÈRE,
# puis pipeline fix_dos_v1151_mk (cutout fond blanc → 340 px →
# quantification 56 couleurs).
set -u
RAW=/tmp/fix_dos_v1155
mkdir -p "$RAW"
cd /home/z/my-project

PROMPT='The exact same toy, still seen STRICTLY FROM DIRECTLY BEHIND (rear view): the camera has NOT moved, we only see the BACK of the head, the BACK and the upright tail base, the tail extending AWAY from the viewer, NO eye visible, NO side of the snout or beak visible, NO profile, both legs in mid-stride (one leg forward and the other back as seen from behind), standing upright. Keep the exact same toy, same colors, same plastic texture, same scale. Pure white seamless studio background, soft even lighting, whole toy visible in full, no shadow, no text.'

for esp in tricera ptero; do
  if [ ! -s "$RAW/${esp}_d1_raw.png" ]; then
    z-ai image-edit -p "$PROMPT" -i "game/assets/photos/pieces/${esp}_d0.png" \
      -o "$RAW/${esp}_d1_raw.png" -s 1024x1024 >/dev/null 2>&1 \
      && echo "OK ${esp}_d1 (CLI)" || {
        echo "CLI raté pour ${esp} — repli SDK (image_edit_v1151.mjs)"
        node scripts/image_edit_v1151.mjs "game/assets/photos/pieces/${esp}_d0.png" \
          "$RAW/${esp}_d1_raw.png" 1024x1024 "$PROMPT"
      }
  else
    echo "déjà présent : ${esp}_d1_raw.png"
  fi
done
ls -la "$RAW"
