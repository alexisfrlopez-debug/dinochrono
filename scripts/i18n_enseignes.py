#!/usr/bin/env python3
"""v1.7 — enveloppe les enseignes peintes (art_eras_a/b.js) avec T()."""
import re, sys

FR_A = 'game/js/art_eras_a.js'
FR_B = 'game/js/art_eras_b.js'

pat = re.compile(r"Art\.txt\(ctx, '([^'\\]+)',")

for chemin in (FR_A, FR_B):
    src = open(chemin, encoding='utf-8').read()
    # cas particulier : 'VÉLIB\''
    src = src.replace("Art.txt(ctx, 'VÉLIB\\'',", "Art.txt(ctx, T('VÉLIB\\''),")
    n = 0
    def repl(m):
        global n
        n += 1
        return "Art.txt(ctx, T('%s')," % m.group(1)
    src = pat.sub(repl, src)
    open(chemin, 'w', encoding='utf-8').write(src)
    print(chemin, ':', n, 'enseignes enveloppées')
