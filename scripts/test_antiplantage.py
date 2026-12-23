#!/usr/bin/env python3
"""Test anti-plantage v1.4-T1 : parcours de toutes les époques, jour et nuit,
en bot+dieu. Échec si un seul pageerror apparaît."""
import sys, subprocess

PARAMS = []
for era in range(10):
    PARAMS.append((f"era={era}&etat=joue&bot=1&dieu=1", 20000, f"époque {era+1} JOUR"))
for era in (7, 8):
    PARAMS.append((f"era={era}&etat=joue&bot=1&dieu=1&nuit=1", 20000, f"époque {era+1} NUIT"))
# courses longues sur les époques du plantage (les drones doivent spawn + osciller)
PARAMS.append(("era=7&etat=joue&bot=1&dieu=1", 60000, "époque 8 MARATHON 60s"))
PARAMS.append(("era=8&etat=joue&bot=1&dieu=1", 60000, "époque 9 MARATHON 60s"))

SONDE = """import sys
from playwright.sync_api import sync_playwright
params, duree = sys.argv[1], int(sys.argv[2])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1','--mute-audio','--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width':1280,'height':720}).new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE: ' + m.text) if m.type == 'error' else None)
    pg.goto('file:///home/z/my-project/work/dinochrono/game/index.html?' + params)
    pg.wait_for_timeout(600)
    pg.wait_for_timeout(duree)
    st = pg.evaluate("() => Jeu.etat + ' dist=' + Math.round(Jeu.dist) + ' obst=' + Jeu.obstacles.length")
    print(st)
    for e in errs[:5]: print(e)
    print('NB_ERR', len(errs))
    b.close()
"""

with open('/tmp/sonde_v14.py', 'w') as f:
    f.write(SONDE)

ECHECS = 0
for params, duree, label in PARAMS:
    r = subprocess.run(['python3', '/tmp/sonde_v14.py', params, str(duree)],
                       capture_output=True, text=True, timeout=duree/1000 + 90)
    out = r.stdout.strip()
    nb = 0
    for l in out.splitlines():
        if l.startswith('NB_ERR'):
            nb = int(l.split()[1])
    ok = 'OK ' if nb == 0 and 'joue' in out else '*** ÉCHEC ***'
    if nb != 0 or 'joue' not in out:
        ECHECS += 1
    print(f"{ok} {label:26s} -> {out.replace(chr(10), ' | ')}")

print()
print('RÉSULTAT :', 'TOUT PASSÉ' if ECHECS == 0 else f'{ECHEFS if False else ECHECS} ÉCHEC(S)')
sys.exit(1 if ECHECS else 0)
