#!/usr/bin/env python3
# DINOCHRONO v1.6 — traitement des photos « PHOTO ANIMÉ » (style Mortal Kombat)
# Découpe les photos récupérées sur internet, quantifie les palettes,
# fabrique les tuiles et sprites PNG du nouveau style graphique.
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter, ImageOps

SRC = '/home/z/my-project/photos_src/raw'
DST = '/home/z/my-project/dinochrono/game/assets/photos'
os.makedirs(DST, exist_ok=True)


def cc_label(mask):
    """Étiquette les composantes connexes 8-connexes d'un masque booléen.
    Retourne (étiquettes int32, tailles par étiquette)."""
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


def cutout_flood(img, tol=36, garder_cc=True):
    """Supprime le fond uni (propagation depuis les bords, tolérance sur la
    couleur de fond échantillonnée aux coins). Retourne l'alpha (uint8)."""
    a = np.asarray(img.convert('RGB')).astype(np.int32)
    h, w, _ = a.shape
    coins = np.concatenate([a[:3, :3].reshape(-1, 3), a[:3, -3:].reshape(-1, 3),
                             a[-3:, :3].reshape(-1, 3), a[-3:, -3:].reshape(-1, 3)])
    bg = np.median(coins, axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
    candidat = dist < tol
    vu = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if candidat[y, x] and not vu[y, x]:
                vu[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if candidat[y, x] and not vu[y, x]:
                vu[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and candidat[ny, nx] and not vu[ny, nx]:
                vu[ny, nx] = True; q.append((ny, nx))
    opaque = ~vu
    if garder_cc:
        etiqu, tailles = cc_label(opaque)
        if tailles:
            best = int(np.argmax(tailles)) + 1
            opaque = etiqu == best
    alpha = np.where(opaque, 255, 0).astype(np.uint8)
    # lissage : médiane sur le masque (retire les poussières)
    m = Image.fromarray(alpha).filter(ImageFilter.MedianFilter(3))
    return np.asarray(m).astype(np.uint8)


def vers_rgba(img, alpha):
    out = img.convert('RGB').copy()
    out.putalpha(Image.fromarray(alpha))
    # rogne sur le bbox du alpha
    bbox = Image.fromarray(alpha).getbbox()
    if bbox:
        out = out.crop(bbox)
    return out


def quantifie(im, couleurs=48, dither=True):
    """Réduction de palette « digitisée » (way Mortal Kombat)."""
    rgb = im.convert('RGB')
    q = rgb.quantize(colors=couleurs, method=Image.MEDIANCUT,
                     dither=Image.FLOYDSTEINBERG if dither else Image.NONE)
    if im.mode == 'RGBA':
        r = Image.merge('RGBA', q.convert('RGB').split() + (im.split()[3],))
        return r
    return q.convert('RGB')


def tuile_miroir(im, taille=512):
    """Rend une texture raccordable (miroir 2×2 puis rognage centre)."""
    im = im.convert('RGB')
    im = ImageOps.autocontrast(im, cutoff=2)
    w, h = im.size
    c = im.crop((w // 4, h // 4, w // 4 + min(w, h) // 2, h // 4 + min(w, h) // 2))
    m1 = c.transpose(Image.FLIP_LEFT_RIGHT)
    m2 = c.transpose(Image.FLIP_TOP_BOTTOM)
    m3 = c.transpose(Image.FLIP_LEFT_RIGHT).transpose(Image.FLIP_TOP_BOTTOM)
    haut = Image.concatenate if False else None
    ligne = Image.new('RGB', (c.width * 2, c.height))
    ligne.paste(c, (0, 0)); ligne.paste(m1, (c.width, 0))
    bas = ligne.transpose(Image.FLIP_TOP_BOTTOM)
    total = Image.new('RGB', (c.width * 2, c.height * 2))
    total.paste(ligne, (0, 0)); total.paste(bas, (0, c.height))
    return total.resize((taille, taille), Image.LANCZOS)


def rapport(im, nom):
    print(f'  -> {nom}: {im.size[0]}x{im.size[1]} {im.mode}')


# ---------------------------------------------------------------- DINO
print('DINO (jouet T-Rex, photo dino2 — brun, fond uni)')
src = Image.open(f'{SRC}/dino2.jpg')
alpha = cutout_flood(src, tol=42)
dino = vers_rgba(src, alpha)
# hauteur cible 340 px (le jeu dessine ~110*s px, s<=2 en 4K)
ech = 340 / dino.height
dino = dino.resize((int(dino.width * ech), 340), Image.LANCZOS)
dino = quantifie(dino, 56)
dino.save(f'{DST}/dino.png')
rapport(dino, 'dino.png')

# variante verte (dino3) en secours
src3 = Image.open(f'{SRC}/dino3.jpg')
a3 = cutout_flood(src3, tol=40)
dino3 = vers_rgba(src3, a3)
ech = 340 / dino3.height
dino3 = dino3.resize((int(dino3.width * ech), 340), Image.LANCZOS)
dino3 = quantifie(dino3, 56)
dino3.save(f'{DST}/dino_vert.png')
rapport(dino3, 'dino_vert.png')

# ---------------------------------------------------------------- CACTUS
print('CACTUS (saguaro — découpe par teinte verte)')
src = Image.open(f'{SRC}/cactus2.jpg')
w, h = src.size
# boîte englobante VLM : [57,2,74,72] % -> marge
x0, y0, x1, y1 = int(w * .53), int(h * .0), int(w * .78), int(h * .76)
crop = src.convert('RGB').crop((x0, y0, x1, y1))
a = np.asarray(crop).astype(np.float32)
mx, mn = a.max(axis=2), a.min(axis=2)
sat = (mx - mn) / (mx + 1e-5)
r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
vert = (g > r * 1.04) & (g > b * 1.06) & (sat > .10) & (g > 40)
# ciel bleu clair au-dessus : écarte bleu dominant
bleu = (b > g * 1.12)
masque = vert & ~bleu
etiqu, tail = cc_label(masque)
if tail:
    best = int(np.argmax(tail)) + 1
    masque = etiqu == best
alpha = np.where(masque, 255, 0).astype(np.uint8)
# morphologie : ouverture puis fermeture via filtres PIL
m = Image.fromarray(alpha).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
alpha = np.asarray(m).astype(np.uint8)
cactus = vers_rgba(crop, alpha)
ech = 300 / cactus.height
cactus = cactus.resize((int(cactus.width * ech), 300), Image.LANCZOS)
cactus = quantifie(cactus, 48)
cactus.save(f'{DST}/cactus.png')
rapport(cactus, 'cactus.png')

# ---------------------------------------------------------------- ROCHER
print('ROCHER (rocher brut sur fond blanc — photo rock3)')
src = Image.open(f'{SRC}/rock3.jpg')
alpha = cutout_flood(src, tol=40)
rocher = vers_rgba(src, alpha)
ech = 220 / rocher.height
rocher = rocher.resize((int(rocher.width * ech), 220), Image.LANCZOS)
rocher = quantifie(rocher, 48)
rocher.save(f'{DST}/rocher.png')
rapport(rocher, 'rocher.png')

# ---------------------------------------------------------------- TEXTURES
print('TEXTURES (sable, pierre) + CIEL + NUAGES')
sable = Image.open(f'{SRC}/sand1.jpg')
tuile_miroir(sable, 512)
ts = tuile_miroir(sable, 512)
ts = quantifie(ts, 64)
ts.save(f'{DST}/sable.png'); rapport(ts, 'sable.png')

pierre = Image.open(f'{SRC}/stone1.jpg')
tp = tuile_miroir(pierre, 512)
# légère désaturation pour teinter proprement dans MAT
p = np.asarray(tp).astype(np.float32)
g = p.mean(axis=2, keepdims=True)
p = p * .55 + g * .45
tp = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8))
tp = quantifie(tp, 32)
tp.save(f'{DST}/pierre.png'); rapport(tp, 'pierre.png')

# ciel : photo étirée + quantifiée
ciel = Image.open(f'{SRC}/sky1.jpg').convert('RGB')
ciel = ImageOps.autocontrast(ciel, cutoff=1)
ciel = ciel.resize((960, 540), Image.LANCZOS)
ciel = quantifie(ciel, 64)
ciel.save(f'{DST}/ciel.jpg', quality=92); rapport(ciel, 'ciel.jpg')

# nuages : extraction des blobs blancs du ciel
a = np.asarray(Image.open(f'{SRC}/sky1.jpg').convert('RGB')).astype(np.float32)
mx, mn = a.max(axis=2), a.min(axis=2)
sat = (mx - mn) / (mx + 1e-5)
blanc = (mx > 150) & (sat < .16)
etiqu, tail = cc_label(blanc)
tailles_triees = sorted([t for t in tail if t > 4000], reverse=True)[:3]
nuages = 0
for lab in range(len(tail)):
    if tail[lab] in tailles_triees and tail[lab] > 4000:
        m = (etiqu == lab + 1)
        alpha = np.where(m, 255, 0).astype(np.uint8)
        alpha = np.asarray(Image.fromarray(alpha).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.uint8)
        src_im = Image.open(f'{SRC}/sky1.jpg').convert('RGB')
        n = vers_rgba(src_im, alpha)
        if n.height > 0 and n.width > 0:
            ech = 170 / n.height if n.height > 170 else 1
            n = n.resize((max(1, int(n.width * ech)), max(1, int(n.height * ech))), Image.LANCZOS)
            n.save(f'{DST}/nuage{nuages}.png'); rapport(n, f'nuage{nuages}.png')
            nuages += 1

print('Terminé — assets dans', DST)
