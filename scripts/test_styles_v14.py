#!/usr/bin/env python3
"""Test refonte styles v1.4 : 5 styles x époques clés — pageerrors + captures."""
import sys
from playwright.sync_api import sync_playwright

styles = ['cartoon', 'pixel', 'realisme', 'photo', 'enfant']
combos = []
for st in range(5):
    for era in (0, 7):
        combos.append((st, era, False))
combos += [(2, 3, False), (3, 3, False), (4, 4, False), (1, 0, False),
           (0, 0, True), (2, 0, True), (4, 7, True)]  # nuits

with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio',
                                '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    fails = 0
    for st, era, nuit in combos:
        errs = []
        h = lambda e: errs.append(str(e)); pg.on('pageerror', h)
        params = f'era={era}&etat=joue&bot=1&dieu=1&style={st}'
        if nuit: params += '&nuit=0.9'
        pg.goto('file:///home/z/my-project/work/dinochrono/game/index.html?' + params)
        pg.wait_for_timeout(4200)
        tag = f'st{st}-e{era}' + ('-nuit' if nuit else '')
        pg.screenshot(path=f'/tmp/v14-{tag}.png')
        # FPS approx
        fps = pg.evaluate("""() => {
            let n = 0; const t0 = performance.now();
            return new Promise(res => {
              const cnt = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(cnt); else res(n); };
              requestAnimationFrame(cnt);
            });
          }""")
        if errs:
            fails += 1
            print(f'*** ÉCHEC {tag}: {errs[:2]}')
        else:
            print(f'OK {tag:16s} ~{fps} FPS')
        pg.remove_listener('pageerror', h)
    b.close()
    print()
    print('RÉSULTAT :', 'TOUT OK' if fails == 0 else f'{fails} ÉCHEC(S)')
    sys.exit(1 if fails else 0)
