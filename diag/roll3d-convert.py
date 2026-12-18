#!/usr/bin/env python3
"""v9813: convert Blender roll3d PNG frames to the webp set attract.js
loads (art/attract/roll3d/roll3d-NN.webp, 1455x360, alpha kept)."""
import os
from PIL import Image

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
D = os.path.join(R, "art", "attract", "roll3d")
n = 0
for i in range(14):
    src = os.path.join(D, "roll3d-%02d.png" % i)
    if not os.path.exists(src):
        print("missing", src); continue
    im = Image.open(src).convert("RGBA")
    if im.size != (1455, 360):
        im = im.resize((1455, 360), Image.LANCZOS)
    im.save(os.path.join(D, "roll3d-%02d.webp" % i), "WEBP", quality=82, method=6)
    os.remove(src)
    n += 1
print("converted", n, "roll3d frames")
