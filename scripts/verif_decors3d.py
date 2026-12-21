#!/usr/bin/env python3
"""Vérifie géométriquement (en direct dans la page) qu'aucun grand décor
3D ne recouvre la piste : pour chaque décor dessiné, compare le bord
intérieur de son empreinte écran au bord extérieur du muret au même d."""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1]
DUREE = float(sys.argv[2]) if len(sys.argv) > 2 else 4.5

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_timeout(int(DUREE * 1000))
    res = page.evaluate("""() => {
      const J = Jeu, M = M3D, W = J.W;
      const FOG = M.FOG_D, KD = 500, u = M.u, camX = M.camX;
      const TRACK = M.TRACK_HW, WALLE = 26;   // demi-piste + épaisseur muret
      const out = { decors: [], conflits: [], u, camX, era: J.era.id };
      const k0 = Math.floor(u / KD), k1 = k0 + Math.ceil((FOG + 700) / KD);
      for (let k = k1; k >= k0; k--) {
        for (const cote of [-1, 1]) {
          const hsh = (((k * 2654435761) ^ (J.eraIdx * 131) ^ (cote > 0 ? 0x9E3779B1 : 0x7BF39A21)) >>> 0);
          if ((hsh % 9) < 1) continue;
          const ent = DECORS3D.tirer(J.era.id, hsh >>> 3);
          if (!ent) continue;
          const marge = ent.g ? 60 + (hsh >>> 8) % 420 : 40 + (hsh >>> 8) % 220;
          const off = TRACK + 26 + ent.w / 2 + marge;
          const d = k * KD - u + (hsh >>> 16) % 200;
          if (d < 60 || d > FOG + 600) continue;
          const pk = M.pk(d), sc = pk * .9;
          // centre écran du sprite + demi-largeur visible (peintre ≤ w)
          const cx = W / 2 + (cote * off - camX) * pk;
          const half = ent.w * sc / 2;
          const inner = cote < 0 ? cx + half : cx - half;   // bord intérieur
          // bord INTÉRIEUR du muret au même d
          const wallIn = W / 2 + (cote * (TRACK + WALLE) - camX) * pk;
          const margePx = cote < 0 ? wallIn - inner : inner - wallIn;
          out.decors.push({ fn: ent.fn, w: ent.w, d: Math.round(d), off: Math.round(off),
            cote, cx: Math.round(cx), inner: Math.round(inner), wallIn: Math.round(wallIn),
            margePx: Math.round(margePx) });
          if (margePx < 0) out.conflits.push({ fn: ent.fn, d: Math.round(d), cote, margePx: Math.round(margePx) });
        }
      }
      return out;
    }""")
    import json
    print("era:", res["era"], "| u:", res["u"], "| camX:", res["camX"])
    print("decors dessinés:", len(res["decors"]))
    for d in res["decors"]:
        print(f"  {d['fn']:<16} w={d['w']:<4} côté={d['cote']:<2} d={d['d']:<5} off={d['off']:<4} cx={d['cx']:<5} marge_piste={d['margePx']}px")
    print("CONFLITS (marge < 0):", res["conflits"] if res["conflits"] else "AUCUN ✓")
    if errs:
        print("PAGEERRORS:", errs[:5])
    browser.close()
