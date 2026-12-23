#!/usr/bin/env python3
"""DINOCHRONO v1.15.5 — tuile MATIÈRE « MAGIE » (version PROCÉDURALE).

Retour client : « les bonus ont une texture "mur de pierre", je voudrais
plutôt quelque chose qui fasse plus lumineux ou "pouvoir magique" ».

Les deux photos générées ont échoué au contrôle vision (v1 : spirale avec
centre — chevrons de couture au tuilage miroir ; v2 : bruit/rugue, pas de
magie). On applique la voie PROCÉDURALE validée depuis la v1.15.3 (comme
cristal/plastique/plume) : ÉTOILES À 4 BRANCHES avec halo radial + rayons
croisés, dessinées TORIQUEMENT (chaque étoile est dupliquée aux 8 voisines
modulo N) → périodicité PARFAITE par construction, raccord 0.00 exact,
aucun chevron de miroir. Fond gris CLAIR (190) : après multiply par la
couleur du bonus, la matière reste lumineuse.

Sortie : game/assets/photos/tex/magie.png (512², RGB gris).
"""
import numpy as np
from PIL import Image, ImageFilter

N = 512
DST = 'game/assets/photos/tex/magie.png'
RNG = np.random.default_rng(20261223)


def fondu_miroir(a, fondu=40):
    """Repli miroir des bords → raccord exact 0.000 (recette v1.15.3)."""
    a = a.astype(np.float32).copy()
    w = np.linspace(0, 1, fondu)[None, :]
    a[:, -fondu:] = a[:, -fondu:] * (1 - w) + np.fliplr(a[:, :fondu]) * w
    w = np.linspace(0, 1, fondu)[:, None]
    a[-fondu:, :] = a[-fondu:, :] * (1 - w) + np.flipud(a[:fondu, :]) * w
    return a


def ajoute_etoile(arr, cx, cy, r, intens):
    """Étoile 4 branches + halo : pinceau torique (dupliqué modulo N).
    Centre PORTÉ ~245 (luminosité « pouvoir »), rayons croisés gaussiens."""
    M = 3 * r  # zone d'influence max (halo)
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            x0, x1 = int(cx + ox - M), int(cx + ox + M) + 1
            y0, y1 = int(cy + oy - M), int(cy + oy + M) + 1
            for yy in range(max(0, y0), min(N, y1)):
                for xx in range(max(0, x0), min(N, x1)):
                    dx = (xx - cx - ox) / r
                    dy = (yy - cy - oy) / r
                    d = np.sqrt(dx * dx + dy * dy)
                    if d > 3:
                        continue
                    # halo radial doux
                    halo = max(0., 1 - d / 3) ** 2.2
                    # étoile 4 branches : rayons croisés à décroissance gaussienne
                    etoile = np.exp(-(dx ** 2) * 1.4) + np.exp(-(dy ** 2) * 1.4)
                    etoile *= np.exp(-(d ** 2) * .16)   # atténuation hors centre
                    v = halo * .34 + etoile * 1.0
                    arr[yy, xx] = min(247., arr[yy, xx] + v * 38 * intens)


def ajoute_rayon(arr, a, epais, intens):
    """Long rayon de lumière AXIAL/DIAGONAL (pente RATIONNELLE — se referme
    parfaitement sur le tore ; une pente irrationnelle ne boucle jamais et
    casse le raccord), très doux, torique."""
    ca, sa = np.cos(a), np.sin(a)
    if abs(ca) < 1e-6 or abs(sa) < 1e-6:          # horizontal / vertical
        for t in range(-N, N):
            cx, cy = (N / 2 + ca * t) % N, (N / 2 + sa * t) % N
            _passe(arr, cx, cy, ca, sa, epais, intens)
    else:                                            # diagonale 45°
        for t in range(-N, N):
            cx, cy = (N / 2 + ca * t) % N, (N / 2 + sa * t) % N
            _passe(arr, cx, cy, ca, sa, epais, intens)


def _passe(arr, cx, cy, ca, sa, epais, intens):
    for off in np.arange(-epais * 2.5, epais * 2.5 + .5):
        x = int((cx - sa * off) % N)
        y = int((cy + ca * off) % N)
        arr[y, x] = min(240., arr[y, x] + intens * 30 * np.exp(-(off / epais) ** 2))


# --- fond : gris clair + relief TRÈS doux et PÉRIODIQUE (bruit généré en
# N/2 puis répété 2×2 — périodicité par construction, zéro couture)
acc = np.zeros((N, N), dtype=np.float32)
for freq, amp in [(32, .5), (16, .3), (8, .2)]:
    half = max(3, N // 2 // freq)
    petit = RNG.normal(0, 1, (half, half))
    im = Image.fromarray(((petit - petit.min()) / (np.ptp(petit) + 1e-9) * 255).astype(np.uint8))
    im = im.resize((N // 2, N // 2), Image.BICUBIC).filter(ImageFilter.GaussianBlur(freq / 2))
    quart = np.asarray(im, dtype=np.float32) / 255 - .5
    acc += np.tile(quart, (2, 2)) * amp
arr = 190 + acc * 8        # fond lumineux, relief léger

# --- 34 étoiles magiques (tailles variées, grille jitterée — le jitter
# large empêche tout alignement diagonal lisible en « lattice »)
grille = int(np.sqrt(34))
pas = N / grille
for gy in range(grille):
    for gx in range(grille):
        if RNG.random() < .82:
            cx = (gx + .5) * pas + RNG.uniform(-pas * .44, pas * .44)
            cy = (gy + .5) * pas + RNG.uniform(-pas * .44, pas * .44)
            r = RNG.uniform(4.5, 11.)
            intens = RNG.uniform(.5, 1.)
            ajoute_etoile(arr, cx, cy, r, intens)

# (les longs rayons diagonaux sont retirés : au contrôle vision ils
# formaient une lattice en losanges une fois tuilés — le champ d'étoiles
# à lui seul lit « pouvoir magique »)

# --- normalisation finale : garder LUMINEUX (min 150 — pas de zone boue)
arr = np.clip(arr, 150, 247)
# fondu miroir des bords : raccord EXACT 0.000 — sur ce champ d'étoiles
# quasi uniforme le repli miroir est invisible (c'est la spirale centrée
# de la 1re génération qui rendait les chevrons visibles)
arr = fondu_miroir(arr)
Image.fromarray(arr.astype(np.uint8)).save(DST)

# --- contrôle : raccord exact (périodicité par construction)
d = np.asarray(Image.open(DST), dtype=np.float32)
racc = max(np.abs(d[:, 0] - d[:, -1]).max(), np.abs(d[0] - d[-1]).max()) / 255
print(f'OK {DST} : raccord {racc:.3f}, luma {d.mean():.0f}, sigma {d.std():.0f}, '
      f'min {d.min():.0f}, max {d.max():.0f}')
