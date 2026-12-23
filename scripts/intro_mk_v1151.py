#!/usr/bin/env python3
"""DINOCHRONO v1.15.1 — finalise l'AFFICHE DE FILM de la page d'introduction.

Pipeline « digitisation » du style PHOTO ANIMÉ (identique au jeu) :
posterisation 12 niveaux par canal (Math.round(v/22)*22 — même grille que
main.js postTraitement st 5), VOC 960×540 (même gabarit que ciel.jpg).
Sortie : game/assets/photos/affiche.png (l'introduction l'affiche sous la
typographie du jeu)."""
import numpy as np
from PIL import Image

SRC = '/tmp/affiche_v1151/affiche_edit.png'
DST = '/home/z/my-project/work/dinochrono/game/assets/photos/affiche.png'

im = Image.open(SRC).convert('RGB')
im = im.resize((960, 540), Image.LANCZOS)
a = np.asarray(im).astype(np.int16)
# posterisation 12 niveaux — grille 22 identique au runtime
q = (np.round(a / 22) * 22).clip(0, 255).astype(np.uint8)
Image.fromarray(q).save(DST, optimize=True)
print(f'OK {DST} : 960x540 posterisé 12 niveaux')
