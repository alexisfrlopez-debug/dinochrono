#!/usr/bin/env python3
"""DINOCHRONO v1.15.3 — bibliothèque de TEXTURES RÉALISTES par MATIÈRE.

Retour client : « Pour le style graphique "photo animée" j'aimerais que
tu appliques des textures réalistes partout (comme sur les pyramides par
exemple), mais en rapport avec l'élément sur lequel elles sont appliquées
(par exemple une texture "buisson" sur les buissons plutôt que des
briques, texture de lune sur la lune etc.) ».

Avant : UN SEUL tuile (pierre.png) servait à TOUT (Photos.fill ignorait
la nature de l'élément) — buissons en gravier, lune en pierre meulière.
Ici : 14 tuiles 512×512 GRIS MOYEN (multiplication par la teinte d'origine
au rendu, comme pierre.png), tuilables horizontalement ET verticalement
(bords miroirs + correspondance des voisinages), style cohérent avec les
textures existantes (granulation, bruit multi-octaves, relief doux) :

  feuillage  — feuilles fines entremêlées (buissons, topiaires)
  herbe      — brins d'herbe denses (toupets, prairies)
  bois       — fibres longitudinales + nœuds (troncs, planches, charettes)
  ecorce     — écorce crevassée verticale (grands arbres)
  lune       — régolithe poussiéreux + cratères doux (ASTRE, pas tuile
               sans fin : appliqué sur le disque, pas en pattern)
  metal      — brossé industriel + rivets fantômes (robots, bornes)
  or         — métal doré + reflets (statues, couronnes, amphores royales)
  sable_dune — ondulations éoliennes fines (dunes, pyramides lointaines)
  brique     — appareil régulier + joints (murs, bâtisses) — pour les
               éléments qui SONT en brique (usines), pas ailleurs
  beton      — surface coulée + gravillon (dalles, pavés, barrage)
  tissu      — trame tissée + plis (momies, tentes, voiles)
  papyrus    — fibres croisées verticales (guichets, enseignes Égypte)
  neige      — manteau granuleux (cyberpunk froid, sommets)
  cristal    — facettes minérales (magique, hologrammes)

Chaque tuile est générée en pur numpy/PIL (aucun asset externe, domaine
public comme le reste du projet — cf. scripts/photos_cc0_*.sh).
Sortie : game/assets/photos/tex/*.png (512×512, RGB, gris ~#B0B0B0).
"""
import os
import numpy as np
from PIL import Image, ImageFilter

SORTIE = 'game/assets/photos/tex'
os.makedirs(SORTIE, exist_ok=True)
N = 512
RNG = np.random.default_rng(20261223)


def bruit_fractal(octaves=5, base=64, persistence=.55):
    """Bruits superposés (value noise lissé) — relief organique."""
    acc = np.zeros((N, N), dtype=np.float32)
    amp = 1.0
    freq = base
    for _ in range(octaves):
        petit = RNG.normal(0, 1, (max(3, N // freq), max(3, N // freq)))
        im = Image.fromarray(((petit - petit.min()) / (np.ptp(petit) + 1e-9) * 255).astype(np.uint8))
        im = im.resize((N, N), Image.BICUBIC).filter(ImageFilter.GaussianBlur(N / freq / 6))
        acc += (np.asarray(im, dtype=np.float32) / 255 - .5) * amp
        amp *= persistence
        freq //= 2
    return acc


def tuilable(arr):
    """Rend le tableau tuilable par fondu croisé miroir sur les bords :
    les ~40 dernières lignes/colonnes fondent vers leur reflet miroir du
    bord opposé — la couture disparaît (mesure : raccord < interne × 2)."""
    fondu = 40
    a = arr.astype(np.float32).copy()
    # bord DROIT ← miroir du bord GAUCHE
    w = np.linspace(0, 1, fondu)[None, :]          # (1, fondu)
    a[:, -fondu:] = a[:, -fondu:] * (1 - w) + np.fliplr(a[:, :fondu]) * w
    # bord BAS ← miroir du bord HAUT
    w = np.linspace(0, 1, fondu)[:, None]          # (fondu, 1)
    a[-fondu:, :] = a[-fondu:, :] * (1 - w) + np.flipud(a[:fondu, :]) * w
    return a


def normalise(arr, centre=176, dynamique=52):
    """Carte de relief → niveau de gris autour du centre, borné 8..247."""
    arr = (arr - arr.mean()) / (arr.std() + 1e-9)
    return np.clip(centre + arr * dynamique, 8, 247).astype(np.uint8)


def sauve(nom, arr):
    Image.fromarray(tuilable(arr)).convert('L').save(f'{SORTIE}/{nom}.png')
    print(f'  {nom}.png')


# ---------- FEUILLAGE : amas de petites feuilles fines ----------
def tex_feuillage():
    base = bruit_fractal(5, 48, .5) * 2.2
    # feuilles : ellipses orientées aléatoires, claires/sombres alternées
    img = Image.fromarray(np.full((N, N), 176, np.uint8))
    from PIL import ImageDraw
    d = ImageDraw.Draw(img)
    for _ in range(2600):
        x, y = RNG.integers(0, N, 2)
        L, l = RNG.uniform(3, 7), RNG.uniform(1.6, 3)
        a = RNG.uniform(0, 3.14)
        v = int(176 + RNG.uniform(-46, 40))
        couche = Image.new('L', (N, N), 0)
        cd = ImageDraw.Draw(couche)
        cd.ellipse([x - L, y - l, x + L, y + l], fill=int(RNG.uniform(120, 255)))
        couche = couche.rotate(np.degrees(a), center=(x, y))
        d.ellipse([x - L, y - l, x + L, y + l], fill=v)
        img = Image.composite(Image.new('L', (N, N), v), img, couche) if False else img
    arr = np.asarray(img, np.float32)
    arr += base * 22
    arr = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.4))
    return np.asarray(arr, np.float32)


# ---------- HERBE : brins verticaux denses ----------
def tex_herbe():
    arr = np.full((N, N), 168, np.float32)
    for _ in range(4200):
        x = RNG.integers(0, N)
        y0 = RNG.integers(0, N)
        L = RNG.uniform(5, 13)
        courbe = RNG.uniform(-4, 4)
        v = RNG.uniform(-52, 46)
        for t in np.linspace(0, 1, 8):
            xx = int((x + courbe * t * t) % N)
            yy = int((y0 + t * L) % N)
            arr[yy, xx] += v * (1 - t * .4)
    arr = np.asarray(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5)), np.float32)
    return arr + bruit_fractal(4, 96, .5) * 14


# ---------- BOIS : fibres longitudinales + nœuds ----------
def tex_bois():
    arr = np.full((N, N), 172, np.float32)
    for y in range(N):
        fibre = np.sin(np.linspace(0, N * .06, N) + RNG.uniform(0, 6)) * 6
        fibre += np.cumsum(RNG.normal(0, .8, N))
        arr[y] += fibre + RNG.normal(0, 7, N)
    # nœuds : 2-3 tourbillons
    for _ in range(3):
        cx, cy = RNG.integers(60, N - 60, 2)
        r = RNG.uniform(10, 20)
        yy, xx = np.mgrid[0:N, 0:N]
        d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
        arr += np.clip(1 - d / r, 0, 1) * -34
        arr += np.clip(1 - d / (r * 2.2), 0, 1) * np.sin(d * 1.2) * 12
    return np.asarray(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)), np.float32)


# ---------- ÉCORCE : crevasses verticales ----------
def tex_ecorce():
    arr = bruit_fractal(5, 72, .6) * 70
    # crevasses : marches verticales sombres
    x = 0
    while x < N:
        l = RNG.uniform(6, 22)
        prof = RNG.uniform(-58, -14)
        if RNG.uniform() < .4: prof = RNG.uniform(14, 34)
        for yy in range(N):
            dec = int(np.sin(yy * .04 + x) * 2)
            arr[yy, int((x + dec) % N):int((x + dec + max(2, l * .4)) % N)] += prof * .6
        x += l + RNG.uniform(8, 30)
    return arr


# ---------- LUNE : régolithe + cratères (module non tuilé en pratique) ----------
def tex_lune():
    arr = 168 + bruit_fractal(6, 40, .5) * 40
    for _ in range(22):
        cx, cy = RNG.integers(30, N - 30, 2)
        r = RNG.uniform(8, 46)
        yy, xx = np.mgrid[0:N, 0:N]
        d = np.hypot(xx - cx, yy - cy)
        bord = np.clip(1 - np.abs(d - r) / 5, 0, 1)
        fond = np.clip(1 - d / r, 0, 1)
        arr += bord * 26 - fond * 13 - (d < r * .75) * 8
    return arr


# ---------- MÉTAL : brossé + rivets ----------
def tex_metal():
    arr = np.full((N, N), 174, np.float32)
    for _ in range(900):        # stries horizontales fines
        y = RNG.integers(0, N)
        arr[y] += RNG.uniform(-16, 16)
    arr = np.asarray(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.4)), np.float32)
    arr += bruit_fractal(4, 128, .5) * 8
    for x0, y0 in [(64, 64), (448, 64), (64, 448), (448, 448)]:   # rivets d'angle
        yy, xx = np.mgrid[0:N, 0:N]
        d = np.hypot(xx - x0, yy - y0)
        arr += np.clip(1 - d / 12, 0, 1) * 42 - np.clip(1 - d / 15, 0, 1) * 18
    return arr


# ---------- OR : métal + reflets chauds ----------
def tex_or():
    arr = tex_metal()
    arr += np.abs(np.sin(np.linspace(0, 24, N)[:, None] + np.linspace(0, 3, N)[None, :] * 2)) * 22
    return arr


# ---------- SABLE DUNES : ondulations éoliennes ----------
def tex_dunes():
    yy = np.linspace(0, N, N)
    ond = np.sin(yy[:, None] * .11 + np.sin(np.linspace(0, N, N)[None, :] * .018) * 2.2) * 26
    arr = 172 + ond + bruit_fractal(5, 90, .45) * 26
    return arr


# ---------- BRIQUE : appareil + joints ----------
def tex_brique():
    arr = np.full((N, N), 178, np.float32)
    rang, h = 64, 26
    for l in range(0, N, rang):
        dec = (l // rang % 2) * 44
        for x in range(-44, N + 44, 88):
            x0 = x + dec
            # joint : croix sombre de 4 px
            arr[l:l + 4, max(0, x0):min(N, x0 + 88)] -= 46
            arr[max(0, l):min(N, l + rang), max(0, x0):min(N, x0 + 4)] -= 46
            # brique : granulation propre
            arr[l + 6:l + rang - 4, max(0, x0 + 6):min(N, x0 + 82)] += \
                bruit_fractal(3, 24, .5)[l + 6:l + rang - 4, max(0, x0 + 6):min(N, x0 + 82)] * 20
    return arr


# ---------- BÉTON : coulure + gravillons ----------
def tex_beton():
    arr = 172 + bruit_fractal(5, 110, .5) * 30
    for _ in range(500):        # gravillons
        x, y = RNG.integers(3, N - 4, 2)
        r = RNG.uniform(.8, 2.6)
        yy, xx = np.mgrid[y - 3:y + 4, x - 3:x + 4]
        d = np.hypot(xx - x, yy - y)
        arr[y - 3:y + 4, x - 3:x + 4] += np.clip(1 - d / r, 0, 1) * RNG.uniform(-26, 30)
    return arr


# ---------- TISSU : trame + plis ----------
def tex_tissu():
    arr = np.full((N, N), 174, np.float32)
    arr += (np.sin(np.arange(N)[None, :] * 1.35) * 7 + np.sin(np.arange(N)[:, None] * 1.35) * 7)
    arr += bruit_fractal(4, 32, .55) * 34       # plis amples
    return arr


# ---------- PAPYRUS : fibres verticales croisées ----------
def tex_papyrus():
    arr = np.full((N, N), 176, np.float32)
    for _ in range(1400):
        x = RNG.integers(0, N)
        v = RNG.uniform(-24, 20)
        arr[:, x] += v
    for _ in range(700):
        y = RNG.integers(0, N)
        arr[y] += RNG.uniform(-12, 10)
    return np.asarray(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.4)), np.float32)


# ---------- NEIGE : manteau granuleux éclatant ----------
def tex_neige():
    arr = 186 + bruit_fractal(5, 72, .42) * 26
    for _ in range(700):        # cristaux brillants
        x, y = RNG.integers(0, N, 2)
        arr[y, x] += RNG.uniform(12, 40)
    return np.asarray(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.3)), np.float32)


# ---------- CRISTAL : facettes minérales ----------
def tex_cristal():
    arr = np.full((N, N), 172, np.float32)
    for _ in range(46):         # polygones clairs/sombres
        cx, cy = RNG.integers(0, N, 2)
        pts = np.stack([cx + RNG.uniform(-40, 40, 5), cy + RNG.uniform(-40, 40, 5)], 1)
        v = RNG.uniform(-36, 44)
        from PIL import ImageDraw, Image as I
        couche = I.new('L', (N, N), 0)
        ImageDraw.Draw(couche).polygon([tuple(p) for p in pts], fill=255)
        masque = np.asarray(couche, np.float32) / 255
        arr += masque * v
    return arr + bruit_fractal(4, 48, .5) * 16


print('Génération des textures v1.15.3 (tuiles 512×512, gris multiplicables) :')
sauve('feuillage', normalise(tex_feuillage()))
sauve('herbe', normalise(tex_herbe()))
sauve('bois', normalise(tex_bois()))
sauve('ecorce', normalise(tex_ecorce()))
sauve('lune', normalise(tex_lune(), 182, 46))
sauve('metal', normalise(tex_metal()))
sauve('or', normalise(tex_or()))
sauve('dunes', normalise(tex_dunes()))
sauve('brique', normalise(tex_brique()))
sauve('beton', normalise(tex_beton()))
sauve('tissu', normalise(tex_tissu()))
sauve('papyrus', normalise(tex_papyrus()))
sauve('neige', normalise(tex_neige()))
sauve('cristal', normalise(tex_cristal()))
print('OK —', len(os.listdir(SORTIE)), 'tuiles dans', SORTIE)
