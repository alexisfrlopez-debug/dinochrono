#!/usr/bin/env python3
"""DINOCHRONO v1.15.1 — finalise les frames dos corrigées (trex_d1, anky_d1).

Pipeline identique à scripts/photos_dos_mk.py : découpe du fond blanc par
propagation (cutout_flood), recadrage sur la bounding box, hauteur 340 px,
quantification 56 couleurs « digitisation » (Floyd-Steinberg comme les
pièces existantes). Entrées : /tmp/fix_dos_v1151/{trex,anky}_d1_raw.png
(générées par scripts/fix_dos_v1151.mjs). Sorties : directement dans
game/assets/photos/pieces/.
"""
import numpy as np
from collections import deque
from PIL import Image

RAW = '/tmp/fix_dos_v1151'
DST = '/home/z/my-project/work/dinochrono/game/assets/photos/pieces'


def cutout_flood(img, tol=42):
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
            if candidat[y, x] and not vu[y, x] and x in (0, w - 1):
                pass
    for y in range(h):
        for x in (0, w - 1):
            if candidat[y, x] and not vu[y, x]:
                vu[y, x] = True; q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < h and 0 <= nx < w and candidat[ny, nx] and not vu[ny, nx]:
                    vu[ny, nx] = True; q.append((ny, nx))
    return (~vu).astype(np.uint8) * 255   # objet = non-fond


def quantifie(im, couleurs=56, dither=True):
    rgb = im.convert('RGB')
    q = rgb.quantize(colors=couleurs, method=Image.MEDIANCUT,
                     dither=Image.FLOYDSTEINBERG if dither else Image.NONE)
    if im.mode == 'RGBA':
        return Image.merge('RGBA', q.convert('RGB').split() + (im.split()[3],))
    return q.convert('RGB')


for esp in ('trex', 'anky'):
    src = Image.open(f'{RAW}/{esp}_d1_raw.png')
    alpha = cutout_flood(src, tol=42)
    obj = Image.fromarray(alpha)
    bbox = obj.getbbox()
    if not bbox:
        print(f'ÉCHEC {esp} : découpe vide (fond non détecté)')
        continue
    out = src.convert('RGB').copy()
    out.putalpha(obj)
    out = out.crop(bbox)
    ech = 340 / out.height
    out = out.resize((max(1, int(out.width * ech)), 340), Image.LANCZOS)
    out = quantifie(out, 56)
    dst = f'{DST}/{esp}_d1.png'
    out.save(dst)
    print(f'OK {dst} : {out.size[0]}x{out.size[1]} {out.mode}')
