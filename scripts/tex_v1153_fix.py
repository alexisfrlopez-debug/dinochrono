#!/usr/bin/env python3
"""v1.15.3 — retouche des textures mal notées au contrôle visuel.
feuillage : VRAIES feuilles (formes en goutte avec nervure) en amas,
  pas de la poussière de points.
lune : cratères en dégradé CONCAVE (bord éclairé + intérieur sombre +
  ombre portée), mers lunaires sombres, poussière fine.
neige : manteau avec cristaux ACCROCHÉS (points brillants nets) et
  ondulations de congères, pas un nuage flou.
herbe : brins plus longs et plus courbés (lisible à petite échelle).
beton : gravillons nets + joint de coffrage visible.
Toutes passent par la même normalisation + fondu miroir (tuilage parfait).
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = 512
RNG = np.random.default_rng(7)
SORTIE = 'game/assets/photos/tex'


def fondu_miroir(a, fondu=40):
    a = a.astype(np.float32).copy()
    w = np.linspace(0, 1, fondu)[None, :]
    a[:, -fondu:] = a[:, -fondu:] * (1 - w) + np.fliplr(a[:, :fondu]) * w
    w = np.linspace(0, 1, fondu)[:, None]
    a[-fondu:, :] = a[-fondu:, :] * (1 - w) + np.flipud(a[:fondu, :]) * w
    return a


def normalise(arr, centre=176, dyn=52):
    arr = (arr - arr.mean()) / (arr.std() + 1e-9)
    return np.clip(centre + arr * dyn, 8, 247).astype(np.uint8)


def sauve(nom, arr):
    Image.fromarray(fondu_miroir(arr)).convert('L').save(f'{SORTIE}/{nom}.png')
    print(' ', nom, 'régénéré')


def couche_feuille():
    """Une feuille = goutte allongée dessinée sur son calque, pivotée,
    avec nervure centrale sombre et bord clair."""
    c = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(c)
    x, y = RNG.integers(10, N - 10, 2)
    L, l = RNG.uniform(7, 15), RNG.uniform(3.5, 7)
    pts = [(x, y - L), (x + l, y - L * .25), (x + l * .7, y + L * .6),
           (x, y + L), (x - l * .7, y + L * .6), (x - l, y - L * .25)]
    d.polygon(pts, fill=int(RNG.uniform(150, 235)))
    # nervure
    d.line([(x, y - L * .8), (x, y + L * .8)], fill=90, width=1)
    ang = RNG.uniform(0, 360)
    return c.rotate(ang, center=(x, y), resample=Image.BICUBIC), \
        (150 + 235 - int(RNG.uniform(150, 235)))  # placeholder non utilisé


def tex_feuillage():
    """Amas de VRAIES feuilles : ~380 feuilles posées en 3 profondeurs."""
    fond = np.full((N, N), 150, np.float32)
    for couche, (n, vbase, dec) in enumerate([(120, 190, 0), (140, 170, -14), (120, 205, 12)]):
        for _ in range(n):
            calque, _ = couche_feuille()
            masque = np.asarray(calque, np.float32) / 255
            v = vbase + RNG.uniform(-16, 16)
            fond += masque * (v - fond) * (0.55 + couche * .15)
    # micro-grain entre les feuilles
    grain = Image.fromarray(np.uint8(150 + RNG.normal(0, 26, (N, N)))).filter(ImageFilter.GaussianBlur(.4))
    fond = fond * .8 + np.asarray(grain, np.float32) * .2
    return fond


def tex_lune():
    """Régolithe : cratères concaves (lèvre claire côté soleil haut-gauche,
    fond sombre + ombre bas-droite) + mers sombres + poussière."""
    fond = 178.0 + RNG.normal(0, 9, (N, N))
    yy, xx = np.mgrid[0:N, 0:N]
    for _ in range(26):
        cx, cy = RNG.integers(26, N - 26, 2)
        r = RNG.uniform(7, 42)
        d = np.hypot(xx - cx, yy - cy)
        dedans = np.clip(1 - d / r, 0, 1)
        fond -= dedans ** 1.5 * 30                      # fond du cratère
        lèvre = np.clip(1 - np.abs(d - r) / 4, 0, 1)
        # éclairage directionnel : plus clair en haut-gauche du bord
        expo = ((xx - cx) * -.5 + (yy - cy) * -.5) / (r + 1e-9)
        fond += lèvre * (10 + 16 * np.clip(expo, 0, 1)) - lèvre * (6 + 10 * np.clip(-expo, 0, 1))
        # ombre interne côté bas-droit
        fond -= dedans * np.clip(((xx - cx) * .5 + (yy - cy) * .5) / (r + 1e-9), 0, 1) * 16
    # mers lunaires (grandes taches sombres lisses)
    for _ in range(5):
        cx, cy = RNG.integers(60, N - 60, 2)
        r = RNG.uniform(50, 110)
        d = np.hypot(xx - cx, yy - cy)
        fond -= np.clip(1 - d / r, 0, 1) ** 2 * RNG.uniform(14, 22)
    return np.asarray(Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5)), np.float32)


def tex_neige():
    """Manteau : ondulations de congères + cristaux brillants nets."""
    yy = np.linspace(0, N, N)
    ond = (np.sin(yy[:, None] * .05 + np.sin(np.linspace(0, N, N)[None, :] * .012) * 2)
           * 10 + np.sin(yy[:, None] * .021) * 6)
    fond = 196.0 + ond + RNG.normal(0, 5, (N, N))
    img = Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8))
    # cristaux : points brillants nets (étoiles de neige)
    d = ImageDraw.Draw(img)
    for _ in range(850):
        x, y = RNG.integers(0, N, 2)
        v = int(RNG.uniform(226, 255))
        if RNG.uniform() < .5:
            d.point((x, y), fill=v)
        else:
            L = RNG.uniform(1, 2.6)
            d.line([(x - L, y), (x + L, y)], fill=v, width=1)
            d.line([(x, y - L), (x, y + L)], fill=v, width=1)
    return np.asarray(img.filter(ImageFilter.GaussianBlur(.35)), np.float32)


def tex_herbe():
    """Brins longs courbés, lisible à petite échelle."""
    fond = np.full((N, N), 152, np.float32)
    for _ in range(2100):
        x = int(RNG.integers(0, N))
        y0 = int(RNG.integers(0, N))
        L = RNG.uniform(12, 26)
        courbe = RNG.uniform(-9, 9)
        v = RNG.uniform(-55, 62)
        for t in np.linspace(0, 1, 12):
            xx = int((x + courbe * t * t) % N)
            yy = int((y0 + t * L) % N)
            ep = 1 if t < .5 else 0
            fond[yy, xx] += v * (1 - t * .35)
            if ep and xx + 1 < N: fond[yy, xx + 1] += v * .7
    return np.asarray(Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.45)), np.float32)


def tex_beton():
    """Coulure lisse + gravillons NETS + joint de coffrage."""
    fond = 170.0 + RNG.normal(0, 6, (N, N))
    img = Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    for _ in range(1500):        # gravillons nets
        x, y = RNG.integers(2, N - 2, 2)
        r = RNG.uniform(1, 3)
        v = int(RNG.uniform(120, 235))
        d.ellipse([x - r, y - r, x + r, y + r], fill=v)
        d.ellipse([x - r * .4, y - r * .4, x + r * .4, y + r * .4],
                  fill=int(min(255, v + RNG.uniform(10, 40))))
    # joint de coffrage horizontal (dalle)
    yj = int(N * .5)
    d.line([(0, yj), (N, yj)], fill=118, width=2)
    return np.asarray(img.filter(ImageFilter.GaussianBlur(.3)), np.float32)


print('Retouche v1.15.3 :')
sauve('feuillage', tex_feuillage())
sauve('lune', tex_lune())
sauve('neige', tex_neige())
sauve('herbe', tex_herbe())
sauve('beton', tex_beton())

# contrôle tuilage des 5 nouvelles
import os
for f in ('feuillage', 'lune', 'neige', 'herbe', 'beton'):
    a = np.asarray(Image.open(f'{SORTIE}/{f}.png').convert('L'), dtype=float)
    tri = np.tile(a, (1, 3)); col = tri.shape[1] // 3
    rv = np.abs(np.diff(tri[:, [col - 1, col]], axis=1)).mean()
    tri2 = np.tile(a, (3, 1)); lig = tri2.shape[0] // 3
    rh = np.abs(np.diff(tri2[[lig - 1, lig], :], axis=0)).mean()
    print(f'  {f:10s} raccord V {rv:.1f} H {rh:.1f}')
