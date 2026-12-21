#!/usr/bin/env python3
"""Liste à distance (HTTP Range) le contenu du zip NW.js v0.122.0 win-x64
sans le télécharger entièrement : taille décompressée + plus gros fichiers."""
import struct, sys
import requests

URL = "https://dl.nwjs.io/v0.122.0/nwjs-v0.122.0-win-x64.zip"

def u32(b, o): return struct.unpack_from("<I", b, o)[0]
def u16(b, o): return struct.unpack_from("<H", b, o)[0]

s = requests.Session()
h = s.head(URL, allow_redirects=True, timeout=60)
size = int(h.headers["Content-Length"])
print(f"zip (téléchargement) : {size:,} octets")

# EOCD dans les derniers 128 Ko
tail_len = 131072
tail = s.get(URL, headers={"Range": f"bytes={size-tail_len}-{size-1}"},
             allow_redirects=True, timeout=120).content
i = tail.rfind(b"PK\x05\x06")
if i < 0:
    sys.exit("EOCD introuvable")
cd_size = u32(tail, i + 12)
cd_off = u32(tail, i + 16)
if cd_off == 0xFFFFFFFF or cd_size == 0xFFFFFFFF:  # zip64
    j = tail.rfind(b"PK\x06\x06")
    cd_size = struct.unpack_from("<Q", tail, j + 40)[0]
    cd_off = struct.unpack_from("<Q", tail, j + 48)[0]

# central directory : situé juste avant l'EOCD
start = len(tail) - (size - cd_off) if cd_off > size - tail_len else None
if start is None:
    # trop gros : le télécharger par plage dédiée
    cd = s.get(URL, headers={"Range": f"bytes={cd_off}-{cd_off+cd_size-1}"},
               allow_redirects=True, timeout=120).content
else:
    cd = tail[start:start + cd_size]

pos, entrees = 0, []
while pos < len(cd) and cd[pos:pos+4] == b"PK\x01\x02":
    (meth,) = struct.unpack_from("<H", cd, pos + 10)
    csize, usize = u32(cd, pos + 20), u32(cd, pos + 24)
    nlen, elen, clen = u16(cd, pos + 28), u16(cd, pos + 30), u16(cd, pos + 32)
    name = cd[pos + 46: pos + 46 + nlen].decode("utf-8", "replace")
    if usize == 0xFFFFFFFF:  # zip64
        extra = cd[pos + 46 + nlen: pos + 46 + nlen + elen]
        usize = struct.unpack_from("<Q", extra, 4)[0] if elen >= 12 else 0
    entrees.append((name, meth, csize, usize))
    pos += 46 + nlen + elen + clen

total = sum(e[3] for e in entrees if not e[0].endswith("/"))
fichiers = [e for e in entrees if not e[0].endswith("/")]
print(f"entrées fichiers : {len(fichiers)}   total décompressé : {total:,} octets ({total/2**20:.0f} Mo)\n")
print("20 plus gros fichiers :")
for name, meth, csize, usize in sorted(fichiers, key=lambda e: -e[3])[:20]:
    print(f"  {usize/2**20:9.1f} Mo  {name}")
print("\ncompressé/décompressé =", f"{size/total:.2f}")
# sauvegarde complète pour comparaison
with open("/tmp/nwjs_zip_listing.txt", "w") as f:
    for name, meth, csize, usize in entrees:
        f.write(f"{usize}\t{name}\n")
print("liste complète → /tmp/nwjs_zip_listing.txt")
