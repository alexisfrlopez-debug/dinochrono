#!/usr/bin/env python3
"""DINOCHRONO v1.13 — PIÈCES PHOTO des 6 espèces : découpe, pivots, manifeste.

Pour chaque raw/<espece>_<part>.png généré par l'IA (photos_v113_pieces.sh) :
  1. découpe du fond blanc par propagation (idem photos_dos_mk.py) ;
  2. rognage sur le contenu + quantification 96 couleurs « digitisation »
     (v1.13 : 96 au lieu de 56 — textures plus détaillées, retour client) ;
  3. mesure du PIVOT articulaire sur le masque alpha (centroïde de bande) :
     patte → haut (hanche), tete → bas (cou), queue/aile → droite (racine) ;
  4. export game/assets/photos/pieces/<espece>_<part>.png + manifeste JS
     (window.PHOTO_PIECES) avec les pivots en fractions.

Idempotent : ne retraite que les fichiers manquants (--force pour refaire).
"""
import json
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

RAW = '/home/z/my-project/work/dinochrono/photos_v113/raw'
DST = '/home/z/my-project/work/dinochrono/game/assets/photos/pieces'

HAUTEURS = {
    'tete': 260, 'gueule': 260, 'corps': 220, 'patte': 240, 'queue': 190,
    'aile': 240, 'dos_corps': 200, 'dos_tete': 180, 'dos_patte': 200,
}

ESPECES = ('trex', 'ptero', 'raptor', 'tricera', 'stego', 'anky')
PARTS = {
    'trex': ('tete', 'gueule', 'corps', 'patte', 'queue',
             'dos_corps', 'dos_tete', 'dos_patte'),
    'ptero': ('tete', 'gueule', 'corps', 'patte', 'queue', 'aile',
              'dos_corps', 'dos_tete', 'dos_patte'),
    'raptor': ('tete', 'gueule', 'corps', 'patte', 'queue',
               'dos_corps', 'dos_tete', 'dos_patte'),
    'tricera': ('tete', 'gueule', 'corps', 'patte', 'queue',
                'dos_corps', 'dos_tete', 'dos_patte'),
    'stego': ('tete', 'gueule', 'corps', 'patte', 'queue',
              'dos_corps', 'dos_tete', 'dos_patte'),
    'anky': ('tete', 'gueule', 'corps', 'patte', 'queue',
             'dos_corps', 'dos_tete', 'dos_patte'),
}
EXTRA = {'pegase_aile': 'pegase_aile'}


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
    # plus grande composante connexe (le jouet, pas un éclat de poussière)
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
    return np.asarray(m).astype(np.uint8)


def quantifie(im, couleurs=96):
    q = im.convert('RGB').quantize(colors=couleurs, method=Image.MEDIANCUT,
                                   dither=Image.FLOYDSTEINBERG)
    return Image.merge('RGBA', q.convert('RGB').split() + (im.split()[3],))


LUMA = np.array([0.299, 0.587, 0.114])


def normalise(im, med_cible=85.0, p90_cible=165.0, sat_cible=.38):
    """v1.13 CORRECTIF D'EXPOSITION : les nouveaux jouets « bright glossy »
    sortent BIEN plus clairs et saturés que les frames historiques (médiane
    luma 108-166 contre 78-93 ; saturation 0,9 contre 0,41). Le teintage du
    jeu (désaturation + multiplication + screen) les lavait en blanc. On
    ramène chaque pièce dans le régime des anciennes frames : désaturation à
    ~38 %, médiane de luma à ~85, 90e centile à ~165 (gamma doux) — la
    teinte de peau du jeu refait alors le reste, comme pour le T-Rex v1.8."""
    a = np.asarray(im).astype(np.float64)
    alpha = a[..., 3]
    m = alpha > 40
    if not m.any():
        return im
    rgb = a[..., :3]
    gris = rgb @ LUMA
    # 1. désaturation (la couleur, c'est la peau du joueur qui la rendra)
    gris3 = np.stack([gris] * 3, axis=-1)
    rgb = gris3 + (rgb - gris3) * sat_cible
    # 2. échelle de luma (médiane des pixels opaques → cible)
    luma1 = np.clip(rgb @ LUMA, 0, 255)
    med = np.median(luma1[m])
    k = (med_cible / med) if med > 1 else 1.0
    luma1 = np.clip(luma1 * k, 0, 255)
    # 3. gamma doux si les hautes lumières brillent trop (p90 → cible)
    p90 = np.percentile(luma1[m], 90)
    if p90 > p90_cible and p90 > 10:
        g = np.log(p90_cible / 255.0) / np.log(p90 / 255.0)
        luma2 = 255.0 * (luma1 / 255.0) ** g
    else:
        luma2 = luma1
    # 4. appliquer le ratio de luma en conservant la chrominance
    ratio = luma2 / np.maximum(np.clip(rgb @ LUMA, 1, 255), 1.0)
    rgb = rgb * np.stack([ratio] * 3, axis=-1)
    a[..., :3] = np.clip(rgb, 0, 255)
    a[..., 3] = alpha
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def mesure_pivot(part, alpha):
    """Pivot articulaire en FRACTIONS de l'image rognée (cf. en-tête)."""
    a = np.asarray(alpha) > 40
    h, w = a.shape
    if part in ('patte', 'dos_patte'):          # hanche : haut, centré
        k = max(1, int(h * .14))
        ys, xs = np.nonzero(a[:k, :])
        fx = float(xs.mean()) / w if len(xs) else .5
        return round(min(max(fx, .30), .70), 4), .035
    if part in ('tete', 'gueule', 'dos_tete'):  # base du cou : bas, centré
        k = max(1, int(h * .12))
        ys, xs = np.nonzero(a[-k:, :])
        fx = float(xs.mean()) / w if len(xs) else .5
        return round(min(max(fx, .30), .70), 4), .975
    if part == 'queue':                          # racine épaisse : à droite
        k = max(1, int(w * .12))
        ys, xs = np.nonzero(a[:, -k:])
        fy = float(ys.mean()) / h if len(ys) else .5
        return .985, round(fy, 4)
    if part in ('aile', 'pegase_aile'):          # épaule : à droite
        k = max(1, int(w * .15))
        ys, xs = np.nonzero(a[:, -k:])
        fy = float(ys.mean()) / h if len(ys) else .72
        return .975, round(min(max(fy, .45), .95), 4)
    # corps / dos_corps : centre de gravité
    ys, xs = np.nonzero(a)
    fx = float(xs.mean()) / w if len(xs) else .5
    fy = float(ys.mean()) / h if len(ys) else .5
    return round(fx, 4), round(fy, 4)


def traiter(esp, part, force=False):
    cle = f'{esp}_{part}' if esp else part
    src = os.path.join(RAW, cle + '.png')
    dst = os.path.join(DST, cle + '.png')
    if not os.path.exists(src):
        return None
    if os.path.exists(dst) and not force:
        # déjà traité : re-mesurer le pivot depuis le fichier existant
        deja = Image.open(dst)
        fx, fy = mesure_pivot(part, np.asarray(deja.split()[3]))
        return (dst, fx, fy)
    src_im = Image.open(src)
    alpha = cutout_flood(src_im, tol=46)
    out = src_im.convert('RGB').copy()
    out.putalpha(Image.fromarray(alpha))
    bbox = Image.fromarray(alpha).getbbox()
    if bbox:
        out = out.crop(bbox)
        alpha = np.asarray(out.split()[3])
    h_c = HAUTEURS.get(part, 220)
    ech = h_c / out.height
    out = out.resize((max(2, int(out.width * ech)), h_c), Image.LANCZOS)
    out = normalise(out)          # v1.13 : régime d'exposition des anciennes frames
    out = quantifie(out, 96)
    os.makedirs(DST, exist_ok=True)
    out.save(dst)
    fx, fy = mesure_pivot(part, np.asarray(out.split()[3]))
    return (dst, fx, fy)


def principal():
    force = '--force' in sys.argv
    manifest = {}
    absents = []
    for esp, parts in PARTS.items():
        for part in parts:
            r = traiter(esp, part, force)
            cle = f'{esp}_{part}'
            if r is None:
                absents.append(cle)
                continue
            dst, fx, fy = r
            manifest[cle] = {'p': [fx, fy]}
            print(f'OK {cle}  pivot=({fx:.3f},{fy:.3f})')
    for part, nom in EXTRA.items():
        r = traiter(None, nom, force)
        if r is None:
            absents.append(part)
            continue
        dst, fx, fy = r
        manifest[part] = {'p': [fx, fy]}
        print(f'OK {part}  pivot=({fx:.3f},{fy:.3f})')
    with open(os.path.join(DST, 'manifest.js'), 'w') as f:
        f.write('/* DINOCHRONO v1.13 — pivots des pièces photo (généré par '
                'scripts/photos_v113_mk.py — ne pas éditer à la main) */\n')
        f.write('window.PHOTO_PIECES = ' + json.dumps(manifest, separators=(', ', ': ')) + ';\n')
    print(f'--- {len(manifest)} pièces prêtes, manifeste écrit ---')
    if absents:
        print('ABSENTS (raw non encore générés) :', ', '.join(absents))


if __name__ == '__main__':
    principal()
