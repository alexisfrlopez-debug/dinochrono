#!/usr/bin/env python3
# DINOCHRONO v1.6 — découpe du cactus v3 (GrabCut OpenCV sur cactus2.jpg)
import cv2
import numpy as np
from PIL import Image, ImageFilter, ImageOps

SRC = '/home/z/my-project/photos_src/raw/cactus2.jpg'
DST = '/home/z/my-project/dinochrono/game/assets/photos/cactus.png'

img = cv2.imread(SRC)
h, w = img.shape[:2]
# bbox VLM du saguaro : [57,2,74,72] % — marge autour
x0, y0, x1, y1 = int(w * .50), int(h * .0), int(w * .82), int(h * .78)
crop = img[y0:y1, x0:x1]
ch, cw = crop.shape[:2]

# --- étape 1 : le ciel est clair -> masque « sombre = cactus/montagnes/végét. »
lab = cv2.cvtColor(crop, cv2.COLOR_BGR2LAB)
L = lab[:, :, 0].astype(np.int32)
otsu, _ = cv2.threshold(L.astype(np.uint8), 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
sombre = (L < otsu)

# --- étape 2 : GrabCut initialisé avec ce masque (le sombre = premier plan probable)
masque = np.where(sombre, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
# le bord de l'image est certainement du fond (ciel/marge)
for k in range(6):
    masque[k, :] = cv2.GC_BGD; masque[-k - 1, :] = cv2.GC_BGD
    masque[:, k] = cv2.GC_BGD; masque[:, -k - 1] = cv2.GC_BGD
bgdModel = np.zeros((1, 65), np.float64)
fgdModel = np.zeros((1, 65), np.float64)
cv2.grabCut(crop, masque, None, bgdModel, fgdModel, 4, cv2.GC_INIT_WITH_MASK)
m2 = np.where((masque == cv2.GC_FGD) | (masque == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

# --- étape 3 : ne garde que la plus grande composante + colonne vertébrale
n, etiqu, stats, _ = cv2.connectedComponentsWithStats(m2, 8)
if n > 1:
    best = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    m2 = np.where(etiqu == best, 255, 0).astype(np.uint8)

# --- étape 4 : morphologie de nettoyage (ouverture + fermeture)
m2 = cv2.morphologyEx(m2, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
m2 = cv2.morphologyEx(m2, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))

# --- étape 5 : rogne le bas de la culture (sol/végétation) : on garde la
# silhouette pleine hauteur du saguaro mais on coupe si elle s'évase au sol
# (le tronc ne doit pas être large comme un buisson)
profils = m2.sum(axis=0)
alpha_pil = Image.fromarray(m2)
bbox = alpha_pil.getbbox()
if bbox:
    g, d, h_, b_ = bbox
    # si la largeur moyenne du bas 20 % dépasse 2.5× la médiane haute, on rogne
    bas = m2[int(b_ * .8):int(b_), :]
    med = max(1, int(np.median(profils[profils > 0]) / 255))
    largeur_bas = (bas.sum(axis=0) > 0).sum()
    if largeur_bas > med * 3.2:
        m2[int(b_ * .82):, :] = 0

# --- alpha final doux (1 px)
m2 = cv2.GaussianBlur(m2, (3, 3), 0)
rgba = cv2.cvtColor(crop, cv2.COLOR_BGR2RGBA)
rgba[:, :, 3] = m2

pil = Image.fromarray(rgba)
bbox = pil.split()[3].getbbox()
if bbox:
    pil = pil.crop(bbox)
# éclaircissement gamma (saguaro en contre-jour)
a = np.asarray(pil).astype(np.float32)
rgb = a[:, :, :3] / 255.0
rgb = np.power(rgb, 0.62) * 255.0
moy = rgb.mean(axis=2, keepdims=True)
rgb = moy + (rgb - moy) * 1.18
a[:, :, :3] = np.clip(rgb, 0, 255)
pil = Image.fromarray(a.astype(np.uint8), 'RGBA')
ech = 300 / pil.height
pil = pil.resize((int(pil.width * ech), 300), Image.LANCZOS)
# quantification « digitisée »
rgbq = pil.convert('RGB').quantize(colors=48, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG).convert('RGB')
pil = Image.merge('RGBA', rgbq.split() + (pil.split()[3],))
pil.save(DST)
print('cactus.png', pil.size)
