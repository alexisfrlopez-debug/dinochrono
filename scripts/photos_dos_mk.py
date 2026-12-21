#!/usr/bin/env python3
# DINOCHRONO v1.6.1 — sprite photo du T-Rex VU DE DOS (course 3D, style
# PHOTO ANIMÉ). Source : photo générée par IA à partir de la photo d'origine
# du jouet (dino2.jpg) — même jouet vu de derrière, fond uni. Pipeline
# identique à photos_mk.py : découpe du fond par propagation, quantification
# 56 couleurs « digitisation », hauteur 340 px.
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

SRC = '/tmp/dino_dos_raw.png'
DST = '/home/z/my-project/dinochrono/game/assets/photos/dino_dos.png'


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


def cutout_flood(img, tol=36):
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
    etiqu, tailles = cc_label(opaque)
    if tailles:
        best = int(np.argmax(tailles)) + 1
        opaque = etiqu == best
    alpha = np.where(opaque, 255, 0).astype(np.uint8)
    m = Image.fromarray(alpha).filter(ImageFilter.MedianFilter(3))
    return np.asarray(m).astype(np.uint8)


def quantifie(im, couleurs=56, dither=True):
    rgb = im.convert('RGB')
    q = rgb.quantize(colors=couleurs, method=Image.MEDIANCUT,
                     dither=Image.FLOYDSTEINBERG if dither else Image.NONE)
    if im.mode == 'RGBA':
        return Image.merge('RGBA', q.convert('RGB').split() + (im.split()[3],))
    return q.convert('RGB')


src = Image.open(SRC)
alpha = cutout_flood(src, tol=42)
out = src.convert('RGB').copy()
out.putalpha(Image.fromarray(alpha))
bbox = Image.fromarray(alpha).getbbox()
if bbox:
    out = out.crop(bbox)
# hauteur cible 340 px (cohérent avec dino.png)
ech = 340 / out.height
out = out.resize((max(1, int(out.width * ech)), 340), Image.LANCZOS)
out = quantifie(out, 56)
out.save(DST)
print(f'OK {DST}: {out.size[0]}x{out.size[1]} {out.mode}')
