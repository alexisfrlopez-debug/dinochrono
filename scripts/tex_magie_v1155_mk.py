#!/usr/bin/env python3
"""DINOCHRONO v1.15.5 — tuile MATIÈRE « MAGIE » (retour client : « les bonus
ont une texture "mur de pierre", je voudrais plutôt quelque chose qui fasse
plus lumineux ou "pouvoir magique" »).

Photo réelle générée par image-generation (étincelles / rayons lumineux),
pipeline identique aux 7 tuiles v1.15.4 : grayscale 1024² → recadrage 512²
centré → recentrage gris CLAIR (196 — la matière doit rester LUMINEUSE après
le multiply par la couleur du bonus) → tuilage miroir (raccord mesuré 0.00)
→ sortie game/assets/photos/tex/magie.png.
"""
import numpy as np
from PIL import Image

RAW = '/tmp/tex_v1155/magie_raw2.png'
DST = 'game/assets/photos/tex/magie.png'
N = 512


def fondu_miroir(a, fondu=40):
    a = a.astype(np.float32).copy()
    w = np.linspace(0, 1, fondu)[None, :]
    a[:, -fondu:] = a[:, -fondu:] * (1 - w) + np.fliplr(a[:, :fondu]) * w
    w = np.linspace(0, 1, fondu)[:, None]
    a[-fondu:, :] = a[-fondu:, :] * (1 - w) + np.flipud(a[:fondu, :]) * w
    return a


def raccord(a):
    """Écart max entre bords opposés (0.0 = tuilage parfait)."""
    dx = np.abs(a[:, 0].astype(float) - a[:, -1].astype(float)).max()
    dy = np.abs(a[0, :].astype(float) - a[-1, :].astype(float)).max()
    return max(dx, dy) / 255


im = Image.open(RAW).convert('L')
w, h = im.size
c = im.crop((w // 2 - N // 2, h // 2 - N // 2, w // 2 + N // 2, h // 2 + N // 2))
arr = np.asarray(c, dtype=np.float32)
# recentrage GRIS CLAIR : la tuile magie doit rester lumineuse (pouvoir
# magique), pas sombre comme la pierre — centre 196, dynamique 46.
arr = (arr - arr.mean()) / (arr.std() + 1e-9)
arr = np.clip(196 + arr * 46, 8, 247)
arr = fondu_miroir(arr)
r = raccord(arr)
Image.fromarray(arr.astype(np.uint8)).save(DST)
print(f'OK {DST} : {N}x{N}, raccord {r:.3f}, luma moyen {arr.mean():.0f}, '
      f'écart-type {arr.std():.0f}, min {arr.min():.0f}, max {arr.max():.0f}')
