#!/usr/bin/env python3
# DINOCHRONO v1.6 — retouches v2 : couture par décalage (sans miroir),
# cactus éclairci, ciel plus lumineux.
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter, ImageOps

SRC = '/home/z/my-project/photos_src/raw'
DST = '/home/z/my-project/dinochrono/game/assets/photos'


def cc_label(mask):
    h, w = mask.shape
    etiqu = np.zeros((h, w), np.int32)
    tailles = []
    cur = 0
    for y in range(h):
        for x in range(w):
            if mask[y, x] and etiqu[y, x] == 0:
                cur += 1
                q = deque([(y, x)]); etiqu[y, x] = cur; t = 0
                while q:
                    cy, cx = q.popleft(); t += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and etiqu[ny, nx] == 0:
                                etiqu[ny, nx] = cur; q.append((ny, nx))
                tailles.append(t)
    return etiqu, tailles


def sans_couture(im, taille=512):
    """Rend une texture raccordable par la technique du décalage :
    on décale l'image de moitié puis on fond les coutures croix avec un
    dégradé doux — pas de symétrie miroir, pas de papillon."""
    im = im.convert('RGB')
    w, h = im.size
    c = min(w, h)
    # carré central le plus « uniforme » possible (on évite les bords)
    im = im.crop((w // 2 - c // 2, h // 2 - c // 2, w // 2 + c // 2, h // 2 + c // 2))
    im = im.resize((taille, taille), Image.LANCZOS)
    # décalage de moitié
    decale = Image.new('RGB', im.size)
    decale.paste(im, (taille // 2, taille // 2))
    decale.paste(im, (-taille // 2, -taille // 2))
    decale.paste(im, (taille // 2, -taille // 2))
    decale.paste(im, (-taille // 2, taille // 2))
    # fond des coutures : bande floue le long des lignes de coupe
    a = np.asarray(im).astype(np.float32)
    d = np.asarray(decale).astype(np.float32)
    # masque de fondu : distance aux lignes x=0 et y=0 (en pixels, largeur 40)
    xx, yy = np.meshgrid(np.arange(taille), np.arange(taille))
    dxl = np.minimum(xx, taille - xx).astype(np.float32)   # distance au bord vertical
    dyl = np.minimum(yy, taille - yy).astype(np.float32)
    mx = np.clip(dxl / 28.0, 0, 1) * np.clip(dyl / 28.0, 0, 1)
    masque = mx[:, :, None]  # 0 près des coutures -> prend l'image floue
    flou = np.asarray(im.filter(ImageFilter.GaussianBlur(9))).astype(np.float32)
    out = d * masque + flou * (1 - masque)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def quantifie(im, couleurs=48, dither=True):
    rgb = im.convert('RGB')
    q = rgb.quantize(colors=couleurs, method=Image.MEDIANCUT,
                     dither=Image.FLOYDSTEINBERG if dither else Image.NONE)
    if im.mode == 'RGBA':
        return Image.merge('RGBA', q.convert('RGB').split() + (im.split()[3],))
    return q.convert('RGB')


print('TEXTURES sans miroir')
sable = Image.open(f'{SRC}/sand1.jpg')
ts = sans_couture(sable, 512)
ts = ImageOps.autocontrast(ts, cutoff=1)
ts = quantifie(ts, 64)
ts.save(f'{DST}/sable.png')

pierre = Image.open(f'{SRC}/stone1.jpg')
tp = sans_couture(pierre, 512)
p = np.asarray(tp).astype(np.float32)
g = p.mean(axis=2, keepdims=True)
p = p * .55 + g * .45
tp = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8))
tp = quantifie(tp, 32)
tp.save(f'{DST}/pierre.png')

print('CIEL plus lumineux')
ciel = Image.open(f'{SRC}/sky1.jpg').convert('RGB')
a = np.asarray(ciel).astype(np.float32)
a = a * 1.10 + 12          # éclaircit
ciel = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
ciel = ciel.resize((960, 540), Image.LANCZOS)
ciel = quantifie(ciel, 64)
ciel.save(f'{DST}/ciel.jpg', quality=92)

print('CACTUS éclairci (gamma + saturation)')
cactus = Image.open(f'{DST}/cactus.png').convert('RGBA')
a = np.asarray(cactus).astype(np.float32)
rgb = a[:, :, :3]
# gamma 0.62 : éclaircit les tons sombres du saguaro en silhouette
lum = rgb / 255.0
lum = np.power(lum, 0.62) * 255.0
# légère saturation
moy = lum.mean(axis=2, keepdims=True)
lum = moy + (lum - moy) * 1.18
a[:, :, :3] = np.clip(lum, 0, 255)
cactus = Image.fromarray(a.astype(np.uint8), 'RGBA')
cactus = quantifie(cactus, 48)
cactus.save(f'{DST}/cactus.png')

os.remove(f'{DST}/dino_vert.png') if os.path.exists(f'{DST}/dino_vert.png') else None
print('Fini.')
for f in sorted(os.listdir(DST)):
    print(' ', f, os.path.getsize(f'{DST}/{f}'))
