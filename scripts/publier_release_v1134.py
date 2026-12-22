#!/usr/bin/env python3
"""DINOCHRONO v1.13.4 — publie la release GitHub (exes + empreintes SHA-256).
Modélisé sur publier_release_v1132.py. L'étiquette v1.13.4 doit déjà exister
sur GitHub (poussée avec main+tags AVANT ce script). Le corps couvre les trois
retours client post-v1.13.3 : scanlines retirées du photo animé, brume derrière
tous les décors (fin du « calque ligne d'horizon » sur les volcans), bulles de
parade à fond plat haut contraste + étagement anti-recouvrement."""
import hashlib
import json
import os
import urllib.error
import urllib.request

DL = '/home/z/my-project/download'
REPO_API = 'https://api.github.com/repos/alexisfrlopez-debug/dinochrono'
TOKEN_FILE = '/home/z/my-project/upload/token_git.txt'


def sha256(chemin):
    h = hashlib.sha256()
    with open(chemin, 'rb') as f:
        for morceau in iter(lambda: f.read(1 << 20), b''):
            h.update(morceau)
    return h.hexdigest()


def api(method, url, token, donnees=None, ctype='application/json'):
    req = urllib.request.Request(url, method=method)
    req.add_header('Authorization', f'token {token}')
    req.add_header('Accept', 'application/vnd.github+json')
    req.add_header('User-Agent', 'dinochrono-release')
    corps = None
    if donnees is not None:
        corps = donnees if isinstance(donnees, bytes) else json.dumps(donnees).encode()
        req.add_header('Content-Type', ctype)
    with urllib.request.urlopen(req, corps) as r:
        brut = r.read()
        return json.loads(brut) if brut else None


def main():
    token = open(TOKEN_FILE).read().strip()

    # 0. l'étiquette v1.13.4 doit exister (poussée avec main+tags)
    try:
        api('GET', f'{REPO_API}/git/refs/tags/v1.13.4', token)
        print('étiquette v1.13.4 déjà présente')
    except urllib.error.HTTPError:
        raise SystemExit('ÉCHEC : étiquette v1.13.4 absente de GitHub — poussez main+tags d\'abord')

    # 1. créer la release (échec propre si elle existe déjà)
    inst, port = sha256(f'{DL}/Dinochrono-Installateur.exe'), sha256(f'{DL}/Dinochrono-Portable.exe')
    corps = {
        'tag_name': 'v1.13.4',
        'target_commitish': 'main',
        'name': 'DINOCHRONO v1.13.4 — No more scanlines, haze behind every decor & readable parade bubbles',
        'body': (
            '## 🦖 DINOCHRONO v1.13.4 — three readability fixes\n\n'
            '(customer feedback right after v1.13.3: "still not sharp\n'
            'enough, still not readable enough — remove the scanlines" and\n'
            '"I still see the horizon-line layer passing OVER the\n'
            'volcanoes instead of behind them")\n\n'
            '### CRT SCANLINES REMOVED FROM THE ANIMATED PHOTO STYLE\n'
            'The v1.13.3 delivery kept the arcade-cabinet scanlines on\n'
            'purpose; the customer disagreed. The foreground overlay\n'
            '(obtenirOverlay(5) in main.js) painted one dark line every\n'
            '3 pixels over the whole game image (measured sky modulation\n'
            'amplitude: 15.6 vs 0.2 in cartoon). The scanline loop is\n'
            'GONE — only the lens vignetting (.26) remains, and the\n'
            'digitization pass (12-level posterization + ordered dither)\n'
            'stays in postTraitement: the style is still a digitized\n'
            'photo, but nothing sits between the image and the eye\n'
            'anymore. Proof: sky modulation 15.6 -> 0.2; VLM review of\n'
            'before/after gameplay captures: "scanlines gone… much\n'
            'cleaner", 4/10 -> 8/10 ("the intentional dither remains but\n'
            'nothing reads as an artifact"). The photo-realism style (st 3)\n'
            'keeps its film grain (guard).\n\n'
            '### THE "HORIZON-LINE LAYER" OVER THE VOLCANOES WAS THE HAZE\n'
            'v1.13.2 had moved the horizon TRAITS behind the far layer,\n'
            'yet the customer still saw a straight cut across the volcano\n'
            'cones. Pixel probe on a Prehistory volcano column found the\n'
            'real culprit: the razor-straight TOP EDGE of the HAZE band —\n'
            'a 150s-tall fillRect at flat .25 alpha, painted AFTER the\n'
            'far layer — slicing every silhouette at gy-150s (measured\n'
            'luminance step 22-29 across all six styles: (138,90,122) ->\n'
            '(167,117,132) in one pixel row). The haze is now painted\n'
            'BEFORE the far layer — behind every silhouette, exactly like\n'
            'the line — as a VERTICAL GRADIENT (alpha 0 -> .25 toward the\n'
            'ground): no hard edge left, on the volcanoes or in the sky.\n'
            'Side benefit: background gags, hidden-word panels and the\n'
            'end-of-era guardian are not veiled anymore. Proof: cartoon\n'
            'volcano luminance step 25.7 -> 0 (perfectly uniform down to\n'
            'the horizon), animated-photo 29.2 -> 6.8 (residual bayer\n'
            'dither); VLM: "the purple hills ridge correctly passes\n'
            'BEHIND both volcano cones… no line breaking across them".\n\n'
            '### DEFEAT-PARADE SPEECH BUBBLES: FLAT, HIGH-CONTRAST,\n'
            '### NEVER OVERLAPPING\n'
            'Two root causes for "still not readable": (1) the bubbles\n'
            'were drawn through the material system — in animated-photo\n'
            'style the cream fill became a tinted STONE TEXTURE plus a\n'
            'dark shading pass and the navy text drowned in it (VLM\n'
            'readability: 3/10); realism/photo added clipped shading,\n'
            'crayon style added hatching. The bubble box and tail are now\n'
            'painted DIRECTLY: flat cream rgba(255,246,227,0.97), navy\n'
            'border 3s, soft drop shadow — identical contrast in all six\n'
            'styles, fonts stay at 21px with the two-line fold from\n'
            'v1.13.3. Pure flat-cream pixels on screen: ~25 -> 40 092;\n'
            'VLM: 8-9/10 "high-contrast, comfortable". (2) The enlarged\n'
            'v1.13.3 boxes (313s wide vs ~211s of marcher spacing)\n'
            'OVERLAPPED each other and cut the neighbour text mid-word\n'
            '(VLM: "text is cut off"): the vertical stagger is increased\n'
            'from +/-30s to +/-90s — even the worst case (a 38s taller\n'
            'neighbour with a two-line box) stays separated: 38+90=128s\n'
            '> 108s. VLM: "No bubble covers another… genuinely\n'
            'comic-style", 9/10.\n\n'
            '### Verification\n'
            '- New scripts/test_v1134.py (19 checks) — all green on\n'
            '  v1.13.4, targeted RED on v1.13.3 (12 failures: scanline\n'
            '  loop present, flat haze after the far layer, bubbles still\n'
            '  through Art.rr/MAT, volcano seam, textured bubbles);\n'
            '- documented suite recalibrations (no weakening): v1133 T1.1\n'
            '  now asserts the CLEAN removal (vignette kept, scanlines\n'
            '  and grain absent); v1132 T1.5 replaced the\n'
            '  scroll-alignment-dependent line count (52-84 / 168-180 /\n'
            '  1168-1220 across runs of proven-fixed code) with the\n'
            '  deterministic LIGNE_VS_DECORS probe — per-/4-block\n'
            '  classification against the far and mid layer tile alpha,\n'
            '  foreground exclusions (dino, obstacles, items, portal),\n'
            '  8 scroll offsets per full tile period: 0-2 tolerated AA\n'
            '  seams vs 1695 violations on v1.13.1 (red proof via git\n'
            '  worktree), plus an isolated-canvas proof that the trait\n'
            '  is still painted (>= 2000 px); v1132 T2.1/T2.2 vedette\n'
            '  wait is now bounded with egg re-arming;\n'
            '- full regression suite green: 20 suites, zero JS error\n'
            '  (v1132 verified on three consecutive runs).\n\n'
            '### Download\n'
            '- **Dinochrono-Installateur.exe** — classic installer\n'
            '- **Dinochrono-Portable.exe** — single file, double-click and play\n'
            '- **LISEZMOI.txt** — full manual (FR)\n'
            '- **dinochrono-source-v1.13.4.zip** — source of this version\n\n'
            '### Minimal configuration\n'
            'Windows 10/11 64 bits — no dependencies — ~600 MB disk space.\n'
            'On first launch Windows may show a SmartScreen warning:\n'
            '“More info” > “Run anyway”.\n\n'
            '### SHA-256\n'
            f'- `Dinochrono-Installateur.exe` : `{inst}`\n'
            f'- `Dinochrono-Portable.exe` : `{port}`\n'
        ),
        'draft': False,
        'prerelease': False,
    }
    try:
        rel = api('POST', f'{REPO_API}/releases', token, corps)
    except urllib.error.HTTPError as e:
        if e.code == 422:
            raise SystemExit('ÉCHEC : release v1.13.4 déjà existante — rien fait')
        raise
    rid = rel['id']
    print('Release créée :', rel['html_url'])

    # 2. téléverser les assets (exes + LISEZMOI + zip source)
    for nom, chemin in (
        ('Dinochrono-Installateur.exe', f'{DL}/Dinochrono-Installateur.exe'),
        ('Dinochrono-Portable.exe', f'{DL}/Dinochrono-Portable.exe'),
        ('LISEZMOI.txt', f'{DL}/LISEZMOI.txt'),
        ('dinochrono-source-v1.13.4.zip', f'{DL}/dinochrono-source-v1.13.4.zip'),
    ):
        print(f'Envoi {nom} ({os.path.getsize(chemin) // (1 << 20)} Mo)…')
        url = f'https://uploads.github.com/repos/alexisfrlopez-debug/dinochrono/releases/{rid}/assets?name={nom}'
        with open(chemin, 'rb') as f:
            api('POST', url, token, f.read(), 'application/octet-stream')
        print('  OK')

    print('Release v1.13.4 publiée avec ses 4 assets.')


if __name__ == '__main__':
    main()
