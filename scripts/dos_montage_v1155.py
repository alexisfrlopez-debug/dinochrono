#!/usr/bin/env python3
"""v1.15.5 — montage des 18 frames DE DOS (6 espèces × d0/d1/d2) pour
diagnostic vision : lesquelles montrent un museau/œil de profil (retour
client : « en mode 3D, encore des bugs d'affichage de dinos qui
n'apparaissent pas toujours de dos »)."""
import os
from PIL import Image, ImageDraw

SRC = 'game/assets/photos/pieces'
ESPECES = ['trex', 'ptero', 'raptor', 'tricera', 'stego', 'anky']
POSES = ['d0', 'd1', 'd2']

CELL = 340
PAD = 12
LABEL = 26
W = CELL * 3 + PAD * 4
H = CELL * 6 + PAD * 7 + LABEL * 6
sheet = Image.new('RGB', (W, H), (255, 255, 255))
d = ImageDraw.Draw(sheet)

for r, esp in enumerate(ESPECES):
    for c, pose in enumerate(POSES):
        p = os.path.join(SRC, f'{esp}_{pose}.png')
        im = Image.open(p).convert('RGB')
        im.thumbnail((CELL, CELL))
        x = PAD + c * (CELL + PAD)
        y = PAD + r * (CELL + PAD + LABEL)
        sheet.paste(im, (x + (CELL - im.width) // 2, y + (CELL - im.height) // 2))
        d.text((x + 4, y + CELL + 2), f'{esp}_{pose}', fill=(0, 0, 0))

sheet.save('/tmp/dos_frames.png')
print('OK /tmp/dos_frames.png', sheet.size)
