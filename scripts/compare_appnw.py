#!/usr/bin/env python3
"""Compare le contenu de build/app_nw avec la distribution officielle
NW.js v0.122.0 win-x64 (liste /tmp/nwjs_zip_listing.txt) : fichiers
manquants, tailles exactes, sommes."""
import os

PREF = "nwjs-v0.122.0-win-x64/"
APP = "/home/z/my-project/build/app_nw"

# distribution officielle
zip_files = {}
with open("/tmp/nwjs_zip_listing.txt") as f:
    for ligne in f:
        usize, name = ligne.rstrip("\n").split("\t")
        if name.endswith("/"):
            continue
        zip_files[name[len(PREF):]] = int(usize)

# contenu actuel
cur = {}
for rac, _, fs in os.walk(APP):
    for fn in fs:
        p = os.path.join(rac, fn)
        cur[os.path.relpath(p, APP).replace(os.sep, "/")] = os.path.getsize(p)

manquants = {n: s for n, s in zip_files.items() if n not in cur}
extras = {n: s for n, s in cur.items() if n not in zip_files}

print(f"distribution officielle : {len(zip_files)} fichiers, {sum(zip_files.values()):,} octets ({sum(zip_files.values())/2**20:.0f} Mo)")
print(f"app_nw actuel            : {len(cur)} fichiers, {sum(cur.values()):,} octets ({sum(cur.values())/2**20:.0f} Mo)")
print(f"\nFICHIERS MANQUANTS ({len(manquants)}) — {sum(manquants.values()):,} octets ({sum(manquants.values())/2**20:.0f} Mo) :")
for n, s in sorted(manquants.items(), key=lambda kv: -kv[1]):
    print(f"  {s/2**20:8.1f} Mo  {n}")
print(f"\nFICHIERS EN PLUS (jeu, hors distribution) ({len(extras)}) — {sum(extras.values()):,} octets ({sum(extras.values())/2**20:.0f} Mo) :")
for n, s in sorted(extras.items(), key=lambda kv: -kv[1])[:15]:
    print(f"  {s/2**20:8.1f} Mo  {n}")

# écarts de taille sur fichiers communs
ecarts = {n: (zip_files[n], cur[n]) for n in zip_files if n in cur and zip_files[n] != cur[n]}
print(f"\nécarts de taille sur fichiers communs : {len(ecarts)}")
for n, (a, b) in list(ecarts.items())[:10]:
    print(f"  zip={a:,}  actuel={b:,}  {n}")
