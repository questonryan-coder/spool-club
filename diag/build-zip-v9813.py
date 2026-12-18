#!/usr/bin/env python3
"""v9813 itch zip builder — index at root, testzip-verified.
Include set: sw.js SHELL entries + root pages + roster art the code
references (side/front/rear/cut webp) + v9813 art (angle, ring, heroes,
attract roll + roll3d, 3d GLBs) + vendored three.js.
Usage: python3 diag/build-zip-v9813.py
"""
import os, re, zipfile

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(R, "marketing", "spool-club-itch-v9813.zip")
files = set()

sw = open(os.path.join(R, "sw.js")).read()
shell = re.search(r"const SHELL = \[(.*?)\];", sw, re.S).group(1)
for m in re.finditer(r"'(\./[^']+)'", shell):
    p = m.group(1)[2:].split("?")[0]
    files.add(p)
for extra in ["sw.js", "index.html", "join.html", "watch.html", "trailer.html",
              "privacy.html", "terms.html", "manifest.webmanifest"]:
    files.add(extra)

def add_dir(rel, exts=None, skip_dirs=()):
    d = os.path.join(R, rel)
    if not os.path.isdir(d): return
    for name in os.listdir(d):
        if name in skip_dirs: continue
        p = os.path.join(rel, name)
        if os.path.isdir(os.path.join(R, p)):
            add_dir(p, exts, skip_dirs)
        elif exts is None or name.rsplit(".", 1)[-1].lower() in exts:
            files.add(p)

for d in ["art/side", "art/front", "art/rear", "art/cut", "art/angle",
          "art/ring", "art/heroes", "art/crew", "art/uploaded", "art/bikes"]:
    add_dir(d, exts={"webp"})
add_dir("art/attract", exts={"webp"})
add_dir("art/3d", exts={"glb"})
add_dir("vendor", exts={"js"})
for extra in ["art/logo-primary.webp", "art/logo-primary-alpha.webp",
              "art/qr-spoolclub.png", "art/nightmeet-backdrop-land.webp",
              "art/nightmeet-backdrop-port.webp"]:
    if os.path.exists(os.path.join(R, extra)): files.add(extra)

missing = [f for f in sorted(files) if not os.path.exists(os.path.join(R, f))]
files = sorted(f for f in files if os.path.exists(os.path.join(R, f)))
if os.path.exists(OUT): os.remove(OUT)
total = 0
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for f in files:
        z.write(os.path.join(R, f), f)
        total += os.path.getsize(os.path.join(R, f))
with zipfile.ZipFile(OUT) as z:
    bad = z.testzip()
    names = z.namelist()
print("zip:", OUT)
print("files:", len(names), "uncompressed MB:", round(total / 1e6, 1),
      "zip MB:", round(os.path.getsize(OUT) / 1e6, 1), "testzip:", bad)
print("missing (skipped):", missing[:10])
assert "index.html" in names
