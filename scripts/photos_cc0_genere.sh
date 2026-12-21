#!/bin/bash
# DINOCHRONO v1.8 — génération des assets « PHOTO ANIMÉ » (CC0).
# Génère des images ORIGINALES (créées pour le projet → dédiées CC0)
# en remplacement des photos récupérées sur internet (risque de droits).
# Sortie brute : /home/z/my-project/photos_cc0/raw/
# Style commun : objets isolés sur fond BLANC PUR (découpe par remplissage),
# photographie studio, sans ombre portée.
set -u
RAW=/home/z/my-project/photos_cc0/raw
mkdir -p "$RAW"

gen() { # gen <fichier> <taille> <prompt>
  local out="$RAW/$1"; local size="$2"; local prompt="$3"
  if [ -s "$out" ]; then echo "-- déjà là : $1"; return 0; fi
  z-ai image -p "$prompt" -o "$out" -s "$size" >/dev/null 2>&1 \
    && echo "OK $1" || echo "ÉCHEC $1"
}

STYLE="studio product photograph, isolated on a pure white seamless background, soft even lighting, sharp focus, no shadow, high quality, centered"

# 1. Dino de profil — planche de pièces détachées (marionnette articulée)
gen dino_parts.png 1024x1024 "flat lay craft template sheet: disassembled parts of one single bright green plastic toy T-Rex dinosaur laid out separately on a pure white background, arranged in a tidy grid with clear white gaps between parts: a head with neck in the top left, a body torso in the top right, one hind leg in the middle left, another identical hind leg in the middle right, a tail in the bottom left, a small lower jaw in the bottom right; all parts share the same glossy green plastic, $STYLE"

# 2. Dino de dos — pièces (pour la course 3D)
gen dino_dos_parts.png 1024x1024 "flat lay craft template sheet: disassembled parts of one bright green plastic toy T-Rex dinosaur ALL SEEN FROM DIRECTLY BEHIND (rear view), laid out separately on a pure white background with clear white gaps: a rear-view body with tail pointing up at the viewer in the top half, two identical rear-view hind legs in the bottom half; same glossy green plastic, $STYLE"

# 3. Obstacles photo (chacun isolé, fond blanc)
gen cactus.png 864x1152 "a tall saguaro cactus with two symmetric arms, photographed straight-on front view, green, $STYLE"
gen rocher.png 1024x1024 "a single round grey granite boulder, medium size, $STYLE"
gen crane.png 1024x1024 "a fossil dinosaur skull replica on a stand, bone white, museum prop, three-quarter front view, $STYLE"
gen palmier.png 864x1152 "a full palm tree with trunk and fronds, front view, tropical, $STYLE"
gen colonne.png 768x1152 "an ancient broken stone column, weathered marble, front view, $STYLE"
gen tonneau.png 864x1152 "an old wooden barrel with metal hoops, front view, $STYLE"
gen caisse.png 1024x1024 "an old wooden shipping crate with slats, front view, $STYLE"
gen amphore.png 864x1152 "a terracotta amphora vase with two handles, front view, $STYLE"
gen champi.png 1024x1024 "a giant red-capped mushroom with white spots, chunky, front view, toy-like, $STYLE"

# 4. Ptérodactyle : profil (2D, tête vers la GAUCHE) + de face (3D)
gen ptero.png 1344x768 "a pterosaur (pterodactyl) toy model gliding with wings spread, SIDE VIEW flying toward the LEFT, head and beak pointing left, $STYLE"
gen ptero_face.png 1344x768 "a pterosaur (pterodactyl) toy model flying straight TOWARD THE CAMERA, FRONT VIEW, wings spread symmetrically on both sides, head facing viewer, $STYLE"

# 5. Décors : ciel, sable, pierre, nuages
gen ciel.jpg 1344x768 "a beautiful clear landscape photograph of a soft blue sky with gentle cumulus clouds near the horizon, warm daylight, horizon low in frame, high quality"
gen sable.jpg 1024x1024 "a seamless tileable close-up photograph of smooth golden desert sand texture, ripples, uniform lighting, fills the whole frame, high quality"
gen pierre.jpg 1024x1024 "a seamless tileable close-up photograph of grey granite stone wall rock texture, uniform lighting, fills the whole frame, high quality"
gen nuages.png 1024x1024 "three separate fluffy white cumulus clouds, each fully detached from the others, on a flat solid light sky-blue background, evenly spaced, $STYLE"

echo "--- GÉNÉRATION TERMINÉE ---"
ls -la "$RAW"
