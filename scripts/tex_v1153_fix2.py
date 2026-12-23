#!/usr/bin/env python3
"""v1.15.3 — 2e retouche : les 3 textures encore refusées au contrôle.
feuillage : 900 feuilles DENSES superposées, chacune avec OMBRE PORTÉE
  (décalage bas-droit sombre) → amas feuillus lisibles.
lune : cratères franchement CONCAVES : lèvre claire SUR LE HAUT-GAUCHE
  seulement, fond -38, ombre interne côté bas-droit + mers -26 ; on
  pousse les contrastes (delta x2 vs 1re version).
neige : cristaux brillants SUR un manteau ondulé PLUS CONTRASTÉ :
  ondes ×2, cristaux 1400 en croix + points, blur 0.25 seulement.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = 512
RNG = np.random.default_rng(11)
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
    return np.clip(centre + arr * dyn, 8, 247)


def tex_feuillage():
    img = Image.new('L', (N, N), 128)
    for couche in range(3):          # 3 strates : sombre derrière, clair devant
        for _ in range(300):
            x, y = RNG.integers(6, N - 6, 2)
            L, l = RNG.uniform(8, 16), RNG.uniform(4, 8)
            v = int([92, 140, 200][couche] + RNG.integers(-10, 14))
            # ombre portée de la feuille (bord bas-droit sombre)
            ombre = Image.new('L', (N, N), 0)
            ImageDraw.Draw(ombre).polygon(
                [(x + 3, y - L + 3), (x + l + 3, y - L * .25 + 3), (x + l * .7 + 3, y + L * .6 + 3),
                 (x + 3, y + L + 3), (x - l * .7 + 3, y + L * .6 + 3), (x - l + 3, y - L * .25 + 3)],
                fill=60)
            # feuille
            feuille = Image.new('L', (N, N), 0)
            fd = ImageDraw.Draw(feuille)
            fd.polygon([(x, y - L), (x + l, y - L * .25), (x + l * .7, y + L * .6),
                        (x, y + L), (x - l * .7, y + L * .6), (x - l, y - L * .25)], fill=v)
            fd.line([(x, y - L * .75), (x, y + L * .75)], fill=int(v * .55), width=1)
            ang = RNG.uniform(0, 360)
            ombre = ombre.rotate(ang, center=(x, y), resample=Image.BICUBIC)
            feuille = feuille.rotate(ang, center=(x, y), resample=Image.BICUBIC)
            # compose : ombre puis feuille
            fond = np.asarray(img, np.float32)
            mo = np.asarray(ombre, np.float32) / 255
            mf = np.asarray(feuille, np.float32) / 255
            fond = fond * (1 - mo * .5) + 60 * mo * .5
            fond = fond * (1 - mf) + v * mf
            img = Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8))
    return np.asarray(img.filter(ImageFilter.GaussianBlur(.3)), np.float32)


def tex_lune():
    fond = 182.0 + RNG.normal(0, 6, (N, N))
    yy, xx = np.mgrid[0:N, 0:N]
    for _ in range(30):
        cx, cy = RNG.integers(24, N - 24, 2)
        r = RNG.uniform(8, 46)
        d = np.hypot(xx - cx, yy - cy)
        dedans = np.clip(1 - d / r, 0, 1)
        fond -= dedans ** 1.4 * 38                       # fond sombre du cratère
        # lèvre : claire en HAUT-GAUCHE (soleil), sombre en bas-droit
        expo = (-(xx - cx) - (yy - cy)) / (r + 1e-9)     # + = haut-gauche
        levre = np.clip(1 - np.abs(d - r) / 3.5, 0, 1)
        fond += levre * np.clip(expo, 0, 1) * 34         # lèvre éclairée NETTE
        fond -= levre * np.clip(-expo, 0, 1) * 20
        # ombre interne : le fond descend encore côté bas-droit
        fond -= dedans * np.clip(-expo, 0, 1) * 22
    for _ in range(6):                                    # mers
        cx, cy = RNG.integers(70, N - 70, 2)
        r = RNG.uniform(55, 115)
        d = np.hypot(xx - cx, yy - cy)
        fond -= np.clip(1 - d / r, 0, 1) ** 2 * RNG.uniform(22, 30)
    return np.asarray(Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.4)), np.float32)


def tex_neige():
    yy = np.linspace(0, N, N)
    ond = (np.sin(yy[:, None] * .05 + np.sin(np.linspace(0, N, N)[None, :] * .014) * 2.4) * 22
           + np.sin(yy[:, None] * .019) * 14)
    fond = np.clip(194 + ond + RNG.normal(0, 4, (N, N)), 0, 255).astype(np.uint8)
    img = Image.fromarray(fond)
    d = ImageDraw.Draw(img)
    for _ in range(1400):                                 # cristaux nets
        x, y = RNG.integers(0, N, 2)
        v = int(RNG.uniform(238, 255))
        if RNG.uniform() < .45:
            d.point((x, y), fill=v)
        else:
            L = RNG.uniform(1.4, 3.2)
            d.line([(x - L, y), (x + L, y)], fill=v, width=1)
            d.line([(x, y - L), (x, y + L)], fill=v, width=1)
    return np.asarray(img.filter(ImageFilter.GaussianBlur(.25)), np.float32)


for nom, fn in (('feuillage', tex_feuillage), ('lune', tex_lune), ('neige', tex_neige)):
    Image.fromarray(np.uint8(normalise(fn()))).save(f'{SORTIE}/{nom}.png')
    print(' ', nom, 'v2 écrite')
EOF_MARKER_NOT_USED = None
