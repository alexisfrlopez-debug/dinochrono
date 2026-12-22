#!/usr/bin/env python3
"""DINOCHRONO v1.13 — ASSEMBLAGE DES POSES STOP-MOTION par espèce.

Source : photos_v113/poses/<esp>_{f0..f5, d0..d2}.png (image-to-image) +
les ailes détachées (ptero_aile2, pegase_aile2).
Traitement : découpe du fond blanc, rognage, NORMALISATION D'EXPOSITION
(régime des frames historiques : médiane luma ~85, p90 ~165, désat ~38 %),
quantification 96 couleurs, hauteur 340 px (frames) / 260 px (ailes).
Ailes : pivot épaule mesuré sur le bord droit → manifeste.

Idempotent ; --force pour tout retraiter. Supprime aussi les anciennes
« pièces » v1.13-alpha (tete/gueule/corps/…) devenues inutiles.
"""
import json
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

POSES = '/home/z/my-project/work/dinochrono/photos_v113/poses'
DST = '/home/z/my-project/work/dinochrono/game/assets/photos/pieces'

ESPECES = ('trex', 'ptero', 'raptor', 'tricera', 'stego', 'anky')
FRAMES = tuple(f'f{i}' for i in range(6)) + ('d0', 'd1', 'd2')
AILES = {'ptero_aile': 'ptero_aile2', 'pegase_aile': 'pegase_aile2'}

LUMA = np.array([0.299, 0.587, 0.114])


def cutout_flood(img, tol=130):
    """v1.13 correctif : les éditions img2img ajoutent des HALOS et des ombres
    douces (dist blanc 50-90) que la tolérance d'origine (46) gardait
    opaques. On inonde depuis les bords avec une tolérance large PUIS on ne
    garde que la plus grande composante : les reflets CLAIRS INTÉRIEURS du
    jouet (non connectés aux bords) survivent, les croissances douces qui
    rampent depuis l'extérieur disparaissent."""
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
    etiqu = np.zeros((h, w), np.int32)
    cur = 0; tailles = []
    for y in range(h):
        for x in range(w):
            if opaque[y, x] and etiqu[y, x] == 0:
                cur += 1; t = 0
                qd = deque([(y, x)]); etiqu[y, x] = cur
                while qd:
                    cy, cx = qd.popleft(); t += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and opaque[ny, nx] and etiqu[ny, nx] == 0:
                                etiqu[ny, nx] = cur; qd.append((ny, nx))
                tailles.append(t)
    if tailles:
        opaque = etiqu == (int(np.argmax(tailles)) + 1)
    alpha = np.where(opaque, 255, 0).astype(np.uint8)
    m = Image.fromarray(alpha).filter(ImageFilter.MedianFilter(3))
    m = m.filter(ImageFilter.MinFilter(3))       # v1.13 : érode les franges de contour
    m = m.filter(ImageFilter.MinFilter(3))
    m = m.filter(ImageFilter.MedianFilter(3))
    return np.asarray(m).astype(np.uint8)


def normalise(im, med_cible=85.0, p90_cible=165.0, sat_cible=.38):
    """Régime d'exposition des frames historiques (cf. correctif v1.13 :
    le teintage 'overlay' du jeu donne alors ombres sombres + reflets nets)."""
    a = np.asarray(im).astype(np.float64)
    alpha = a[..., 3]
    m = alpha > 40
    if not m.any():
        return im
    rgb = a[..., :3]
    gris = rgb @ LUMA
    gris3 = np.stack([gris] * 3, axis=-1)
    rgb = gris3 + (rgb - gris3) * sat_cible
    luma1 = np.clip(rgb @ LUMA, 0, 255)
    med = np.median(luma1[m])
    k = (med_cible / med) if med > 1 else 1.0
    luma1 = np.clip(luma1 * k, 0, 255)
    p90 = np.percentile(luma1[m], 90)
    if p90 > p90_cible and p90 > 10:
        g = np.log(p90_cible / 255.0) / np.log(p90 / 255.0)
        luma2 = 255.0 * (luma1 / 255.0) ** g
    else:
        luma2 = luma1
    ratio = luma2 / np.maximum(np.clip(rgb @ LUMA, 1, 255), 1.0)
    rgb = rgb * np.stack([ratio] * 3, axis=-1)
    a[..., :3] = np.clip(rgb, 0, 255)
    a[..., 3] = alpha
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def quantifie(im, couleurs=96):
    q = im.convert('RGB').quantize(colors=couleurs, method=Image.MEDIANCUT,
                                   dither=Image.FLOYDSTEINBERG)
    return Image.merge('RGBA', q.convert('RGB').split() + (im.split()[3],))


def traiter(src, dst, h_cible, force=False):
    if not os.path.exists(src):
        return None
    if os.path.exists(dst) and not force:
        return dst
    im = Image.open(src)
    alpha = cutout_flood(im)
    out = im.convert('RGB').copy()
    out.putalpha(Image.fromarray(alpha))
    bbox = Image.fromarray(alpha).getbbox()
    if bbox:
        out = out.crop(bbox)
    ech = h_cible / out.height
    out = out.resize((max(2, int(out.width * ech)), h_cible), Image.LANCZOS)
    out = normalise(out)
    out = quantifie(out, 96)
    os.makedirs(DST, exist_ok=True)
    out.save(dst)
    return dst


def pivot_aile(dst):
    """Pivot épaule d'une aile détachée : bord droit (épaule), centré."""
    alpha = np.asarray(Image.open(dst).split()[3]) > 40
    h, w = alpha.shape
    k = max(1, int(w * .15))
    ys, xs = np.nonzero(alpha[:, -k:])
    fy = float(ys.mean()) / h if len(ys) else .72
    return .975, round(min(max(fy, .45), .95), 4)


def principal():
    force = '--force' in sys.argv
    manifeste = {}
    absents = []
    for esp in ESPECES:
        for fr in FRAMES:
            src = f'{POSES}/{esp}_{fr}.png'
            dst = f'{DST}/{esp}_{fr}.png'
            if traiter(src, dst, 340, force):
                print(f'OK {esp}_{fr}')
            else:
                absents.append(f'{esp}_{fr}')
    for cle, raw in AILES.items():
        src = f'{POSES}/{raw}.png'
        dst = f'{DST}/{cle}.png'
        if traiter(src, dst, 260, force):
            manifeste[cle] = {'p': list(pivot_aile(dst))}
            print(f'OK {cle} pivot={manifeste[cle]["p"]}')
        else:
            absents.append(cle)
    with open(f'{DST}/manifest.js', 'w') as f:
        f.write('/* DINOCHRONO v1.13 — pivots des AILES photo (généré par '
                'scripts/photos_v113_mk2.py — ne pas éditer à la main) */\n')
        f.write('window.PHOTO_PIECES = ' + json.dumps(manifeste, separators=(', ', ': ')) + ';\n')
    # nettoyage des pièces v1.13-alpha devenues inutiles
    for f in os.listdir(DST):
        if f.endswith('.png') and not (
            any(f == f'{e}_{fr}.png' for e in ESPECES for fr in FRAMES)
            or f in ('ptero_aile.png', 'pegase_aile.png')):
            os.remove(os.path.join(DST, f))
            print('supprimé', f)
    print(f'--- {len(os.listdir(DST))} fichiers, manifeste à {len(manifeste)} aile(s) ---')
    if absents:
        print('ABSENTS (poses non générées) :', ', '.join(absents))


if __name__ == '__main__':
    principal()
