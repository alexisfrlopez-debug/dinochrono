#!/usr/bin/env python3
"""Capture d'écran d'une page HTML pour les tests visuels du jeu.
Usage:
  python3 scripts/shot.py --url file:///home/z/my-project/work/dinochrono/game/index.html \
      --out /tmp/shot.png --w 1280 --h 720 --wait 2.0 \
      [--press "space,wait:600,space"] [--hold 800]
--press : liste séparée par des virgules : 'space' (impulsion), 'hold' (espace maintenu selon --hold ms),
          'wait:MS' (pause), 'key:nom' (autre touche)
"""
import argparse, sys, time
from playwright.sync_api import sync_playwright

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--w', type=int, default=1280)
    ap.add_argument('--h', type=int, default=720)
    ap.add_argument('--wait', type=float, default=1.5, help="secondes d'attente finale avant capture")
    ap.add_argument('--press', default='', help="séquence de touches")
    ap.add_argument('--hold', type=int, default=600, help="durée (ms) de maintien pour 'hold'")
    args = ap.parse_args()

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        ctx = browser.new_context(viewport={'width': args.w, 'height': args.h}, device_scale_factor=1)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'CONSOLE({m.type}): {m.text}') if m.type in ('error', 'warning') else None)
        page.goto(args.url)
        page.wait_for_timeout(400)

        seq = [s.strip() for s in args.press.split(',') if s.strip()]
        for step in seq:
            if step == 'space':
                page.keyboard.press('Space')
            elif step == 'hold':
                page.keyboard.down('Space')
                page.wait_for_timeout(args.hold)
                page.keyboard.up('Space')
            elif step.startswith('wait:'):
                page.wait_for_timeout(int(step.split(':')[1]))
            elif step.startswith('key:'):
                page.keyboard.press(step.split(':', 1)[1])
            else:
                print(f'Séquence inconnue: {step}', file=sys.stderr)

        page.wait_for_timeout(int(args.wait * 1000))
        page.screenshot(path=args.out)
        browser.close()

    if errors:
        print('--- ERREURS/AVERTISSEMENTS PAGE ---')
        for e in errors[:20]:
            print(e)
    import os
    sz = os.path.getsize(args.out) if os.path.exists(args.out) else -1
    print(f'OK capture: {args.out} ({sz} octets, {args.w}x{args.h})')

if __name__ == '__main__':
    main()
