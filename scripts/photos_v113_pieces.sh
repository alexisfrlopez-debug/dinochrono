#!/bin/bash
# DINOCHRONO v1.13 — PIÈCES PHOTO DES 6 ESPÈCES (marionnette articulée).
# Une image par pièce, par espèce : cohérence par prompt commun + teinte du
# jeu. Reprise possible : les fichiers déjà présents sont sautés.
set -u
RAW=/home/z/my-project/work/dinochrono/photos_v113/raw
mkdir -p "$RAW"
STYLE="isolated on a pure white seamless background, studio product photograph, soft even lighting, sharp focus, no shadow, no text, high quality"

# espèce -> base descriptive du jouet
BASE_trex="bright glossy green plastic toy Tyrannosaurus rex"
BASE_ptero="bright glossy pink plastic toy pterodactyl pterosaur with a long head crest"
BASE_raptor="bright glossy blue plastic toy velociraptor dinosaur with small feathers"
BASE_tricera="bright glossy orange plastic toy triceratops with three horns and a big neck frill"
BASE_stego="bright glossy turquoise plastic toy stegosaurus with rounded back plates"
BASE_anky="bright glossy purple plastic toy ankylosaurus with armored knobby back"

gen() {
  local out="$RAW/$1"; local prompt="$2"
  local tries=0
  while [ $tries -lt 4 ]; do
    if [ -s "$out" ]; then return 0; fi
    z-ai image -p "$prompt" -o "$out" -s 1024x1024 >/dev/null 2>&1 \
      && { echo "OK $1"; return 0; }
    tries=$((tries+1)); sleep $((tries*2))
  done
  echo "ÉCHEC $1 (après $tries essais)"
  return 1
}

# $1 = espece, $2 = suffixe fichier, $3.. = reste du prompt
part() {
  local esp="$1"; local nom="$2"; shift 2
  local b="BASE_$esp"
  gen "${esp}_${nom}.png" "one single ${!b} $* , $STYLE"
}

TOUTES=(trex ptero raptor tricera stego anky)

for esp in "${TOUTES[@]}"; do
  # ---- pièces de PROFIL (2D photo) : tête vers la DROITE ----
  part "$esp" tete    "head with its neck, side profile view facing RIGHT, mouth closed, painted eye, full neck visible at the bottom edge"
  part "$esp" gueule  "head with its neck, same pose side profile facing RIGHT, but mouth WIDE OPEN showing all its teeth, painted eye, full neck visible at the bottom edge"
  part "$esp" corps   "body torso seen from the side facing RIGHT, WITHOUT head, WITHOUT legs, WITHOUT tail: just the oval trunk with its back ornament, full body visible"
  part "$esp" patte   "hind leg, side view: thigh, shin and foot with claws, standing straight vertical, full leg visible"
  part "$esp" queue   "tail, side view, long and tapering, thick end at the RIGHT side tapering to a thin tip pointing LEFT, horizontally laid out"
done

# aile du ptérodactyle (pièce propre à l'espèce) + aile Pégasaure (pouvoir)
part ptero aile  "wing, side view, shoulder joint at the RIGHT edge, wing membrane spread pointing LEFT and slightly up, full wing visible"
gen "pegase_aile.png" "one single white feathered Pegasus wing, glossy plastic toy style, side view, shoulder joint at the RIGHT edge, wing spread pointing LEFT and slightly up, full wing visible, $STYLE"

# ---- pièces de DOS (course 3D photo) ----
for esp in "${TOUTES[@]}"; do
  part "$esp" dos_corps "body seen from DIRECTLY BEHIND (rear view): rear torso with the tail base hanging down centered, no legs visible, no head visible"
  part "$esp" dos_tete  "head seen from DIRECTLY BEHIND (rear view): back of the head with its ornament, full head visible"
  part "$esp" dos_patte "hind leg seen from DIRECTLY BEHIND (rear view), vertical, full leg visible"
done

echo "--- PIÈCES v1.13 TERMINÉES ---"
ls "$RAW" | wc -l
