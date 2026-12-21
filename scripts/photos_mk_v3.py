#!/usr/bin/env python3
"""DINOCHRONO v1.8 — pipeline « PHOTO ANIMÉ » édition CC0.
Traite les images ORIGINALES générées pour le projet (photos_cc0/raw/)
en sprites/tuiles « digitisés » façon Mortal Kombat :
découpe du fond (remplissage depuis les bords), plus grande composante,
rogmage, normalisation, quantification de palette, tuiles raccordables.
Remplace les anciens assets (photos récupérées sur internet → droits)."""
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter, ImageOps

RAW = '/home/z/my-project/photos_cc0/raw'
DST = '/home/z/my-project/game/assets/photos'
os.makedirs(DST, exist_ok=True)


def cc_label(mask):
    """Composantes connexes 8-connexes (retourne étiquettes + tailles)."""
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


def cutout_blanc(img, tol_lum=185, tol_sat=26):
    """Découpe v2 : classe « fond blanc-gris » (gradient-friendly) — remplit
    depuis les bords tous les pixels quasi blancs/dégradés désaturés, puis
    retire aussi les poches de fond enfermées (entre les pattes, sous la
    mâchoire…). Retourne l'alpha uint8 de la plus grande composante."""
    a = np.asarray(img.convert('RGB')).astype(np.int32)
    h, w, _ = a.shape
    lum = a.max(axis=2)
    sat = a.max(axis=2) - a.min(axis=2)
    candidat = (lum >= tol_lum) & (sat <= tol_sat)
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
    # poches de fond enfermées : composantes « candidat » non reliées aux bords
    # et nettement plus petites que l'objet → transparentes
    fermes = candidat & ~vu
    if fermes.any():
        etiqu, tailles = cc_label(fermes)
        if tailles:
            principal = max(tailles)
            for i, t in enumerate(tailles):
                if t >= 0.30 * principal:
                    continue
                opaque &= ~(etiqu == i + 1)
    # plus grande composante d'objet
    etiqu, tailles = cc_label(opaque)
    if tailles:
        best = int(np.argmax(tailles)) + 1
        opaque = etiqu == best
    alpha = np.where(opaque, 255, 0).astype(np.uint8)
    m = Image.fromarray(alpha).filter(ImageFilter.MedianFilter(3))
    return np.asarray(m).astype(np.uint8)


def cutout_flood(img, tol=44):
    """Supprime le fond uni (propagation depuis les bords, couleur échantillonnée
    aux coins) ; retourne l'alpha uint8 de la PLUS GRANDE composante."""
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


def sprite(nom, tol=44, h_max=460, q=40):
    """Image → sprite RGBA découpé, rogné, normalisé, quantifié."""
    im = Image.open(os.path.join(RAW, nom)).convert('RGB')
    alpha = cutout_blanc(im)
    out = im.copy(); out.putalpha(Image.fromarray(alpha))
    bbox = Image.fromarray(alpha).getbbox()
    if bbox: out = out.crop(bbox)
    out = ImageOps.autocontrast(out.crop(), cutoff=1) if False else out
    if out.height > h_max:
        k = h_max / out.height
        out = out.resize((max(2, round(out.width * k)), h_max), Image.LANCZOS)
    # quantification « digitisée » (palette réduite) en conservant l'alpha
    rgb = out.convert('RGB')
    pal = rgb.quantize(colors=q, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
    out = Image.merge('RGBA', pal.convert('RGB').split() + (out.split()[3],))
    out.save(os.path.join(DST, nom))
    print(f"  {nom}: {out.width}x{out.height}, {os.path.getsize(os.path.join(DST, nom)) // 1024} Ko")


def tuile(nom, taille=512, q=24):
    """Texture raccordable (miroir 2×2, rognage centre) + quantification."""
    im = Image.open(os.path.join(RAW, nom)).convert('RGB')
    im = ImageOps.autocontrast(im, cutoff=2)
    im = im.resize((taille, taille), Image.LANCZOS)
    m2 = Image.new('RGB', (taille * 2, taille * 2))
    m2.paste(im, (0, 0)); m2.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (taille, 0))
    m2.paste(im.transpose(Image.FLIP_TOP_BOTTOM), (0, taille))
    m2.paste(im.transpose(Image.ROTATE_180), (taille, taille))
    c = taille // 4
    m2 = m2.crop((c, c, c + taille, c + taille))
    m2 = m2.quantize(colors=q, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG).convert('RGB')
    m2.save(os.path.join(DST, nom.replace('.jpg', '.png')))
    print(f"  {nom} → tuile {taille}px, {os.path.getsize(os.path.join(DST, nom.replace('.jpg', '.png'))) // 1024} Ko")


def dino_frames():
    """Frames stop-motion : découpe + hauteur NORMALISÉE + palette PARTAGÉE
    (les frames partagent la même palette réduite → pas de scintillement)."""
    noms = ['dino_f0.png', 'dino_f1.png', 'dino_f2.png', 'dino_f3.png', 'dino_f4.png']
    H = 440
    palettes, brutes = [], []
    for i, n in enumerate(noms):
        im = Image.open(os.path.join(RAW, n)).convert('RGB')
        alpha = cutout_blanc(im)
        out = im.copy(); out.putalpha(Image.fromarray(alpha))
        bbox = Image.fromarray(alpha).getbbox()
        if bbox: out = out.crop(bbox)
        if out.height > H:
            k = H / out.height
            out = out.resize((max(2, round(out.width * k)), H), Image.LANCZOS)
        brutes.append(out)
    ref = brutes[0].convert('RGB').quantize(colors=40, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
    for i, out in enumerate(brutes):
        rgb = out.convert('RGB')
        pal = rgb.quantize(colors=40, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
        # palette commune : re-quantifie via la palette de référence
        pal = rgb.quantize(colors=40, method=Image.MEDIANCUT, palette=ref, dither=Image.FLOYDSTEINBERG)
        fin = Image.merge('RGBA', pal.convert('RGB').split() + (out.split()[3],))
        dst = os.path.join(DST, f'dino{i}.png')
        fin.save(dst)
        print(f"  dino{i}.png: {fin.width}x{fin.height}, {os.path.getsize(dst) // 1024} Ko")
    # vues de dos (3 frames : 0/1 course, 2 envol)
    noms = ['dino_d0.png', 'dino_d1.png', 'dino_d2.png']
    for i, n in enumerate(noms):
        im = Image.open(os.path.join(RAW, n)).convert('RGB')
        alpha = cutout_blanc(im)
        out = im.copy(); out.putalpha(Image.fromarray(alpha))
        bbox = Image.fromarray(alpha).getbbox()
        if bbox: out = out.crop(bbox)
        if out.height > H:
            k = H / out.height
            out = out.resize((max(2, round(out.width * k)), H), Image.LANCZOS)
        rgb = out.convert('RGB')
        pal = rgb.quantize(colors=40, method=Image.MEDIANCUT, palette=ref, dither=Image.FLOYDSTEINBERG)
        fin = Image.merge('RGBA', pal.convert('RGB').split() + (out.split()[3],))
        dst = os.path.join(DST, f'dinodos{i}.png')
        fin.save(dst)
        print(f"  dinodos{i}.png: {fin.width}x{fin.height}, {os.path.getsize(dst) // 1024} Ko")


def nuages():
    """Planche de 3 nuages sur fond bleu → découpe + composantes séparées."""
    im = Image.open(os.path.join(RAW, 'nuages.png')).convert('RGB')
    a = np.asarray(im).astype(np.int32)
    h, w, _ = a.shape
    bg = np.median(np.concatenate([a[:3, :3].reshape(-1, 3), a[:3, -3:].reshape(-1, 3),
                                    a[-3:, :3].reshape(-1, 3), a[-3:, -3:].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
    candidat = dist < 60
    vu = np.zeros((h, w), bool); q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if candidat[y, x] and not vu[y, x]: vu[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if candidat[y, x] and not vu[y, x]: vu[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and candidat[ny, nx] and not vu[ny, nx]:
                vu[ny, nx] = True; q.append((ny, nx))
    opaque = ~vu
    etiqu, tailles = cc_label(opaque)
    gros = []
    for i, t in enumerate(tailles):
        if t > 0.015 * h * w:
            gros.append((i + 1, t))
    gros.sort(key=lambda e: -e[1])   # les 3 plus GROS (les filaments plats sont écartés)
    print(f"  nuages détectés : {len(gros)}")
    for j in range(3):
        if j < len(gros):
            e = gros[j]
            masque = (etiqu == e[0])
            alpha = np.where(masque, 255, 0).astype(np.uint8)
            out = im.copy(); out.putalpha(Image.fromarray(alpha))
            bbox = Image.fromarray(alpha).getbbox()
            if bbox: out = out.crop(bbox)
            if out.width > 460:
                k = 460 / out.width
                out = out.resize((460, max(2, round(out.height * k))), Image.LANCZOS)
        else:  # repli : duplique le dernier
            src = os.path.join(DST, f'nuage{max(0, j - 1)}.png')
            out = Image.open(src) if os.path.exists(src) else Image.open(os.path.join(DST, 'nuage0.png'))
        dst = os.path.join(DST, f'nuage{j}.png')
        out.save(dst)
        print(f"  nuage{j}.png: {out.width}x{out.height}")


def ciel():
    im = Image.open(os.path.join(RAW, 'ciel.jpg')).convert('RGB')
    im = ImageOps.autocontrast(im, cutoff=1)
    sc = max(960 / im.width, 540 / im.height)
    im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
    im = im.crop(((im.width - 960) // 2, (im.height - 540) // 2,
                  (im.width + 960) // 2, (im.height + 540) // 2))
    im = im.quantize(colors=36, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG).convert('RGB')
    im.save(os.path.join(DST, 'ciel.jpg'), quality=85)
    print(f"  ciel.jpg: 960x540, {os.path.getsize(os.path.join(DST, 'ciel.jpg')) // 1024} Ko")


print("— NETTOYAGE des anciens assets (photos internet, droits incertains) —")
for f in os.listdir(DST):
    os.remove(os.path.join(DST, f))
print("— DINO stop-motion —")
dino_frames()
print("— OBSTACLES photo —")
for n in ['cactus.png', 'rocher.png', 'crane.png', 'palmier.png', 'colonne.png',
          'tonneau.png', 'caisse.png', 'amphore.png', 'champi.png']:
    sprite(n, h_max=440, q=40)
print("— VOLANTS —")
for n in ['ptero.png', 'ptero_face.png']:
    sprite(n, h_max=300, q=36)
print("— DÉCORS —")
ciel(); tuile('sable.jpg'); tuile('pierre.jpg'); nuages()
print("— TERMINÉ : nouveaux assets CC0 dans game/assets/photos —")
