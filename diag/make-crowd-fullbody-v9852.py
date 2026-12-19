#!/usr/bin/env python3
"""v9852 crowd cast FULL-BODY figures: downscale the seven full-body
mattes (art/crew-fullbody/<name>-fullbody.png, built by
diag/make-fullbody-cast-v9851.py from the game's own crew portraits)
to <=512px-tall webp derivatives for the grandstand crowd.
The masters never ship to the game. KONG is NOT in this set —
easter-egg/credits only (owner ruling). The Keeper IS: he works the
Prize Counter and haunts the stands, rarely.
Output: art/crew-crowd/<name>-full.webp
"""
import os
from PIL import Image

NAMES = ['nealon', 'mia', 'dex', 'queston', 'zeke', 'ricky', 'keeper']
SRC = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-fullbody')
OUT = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-crowd')
os.makedirs(OUT, exist_ok=True)

for n in NAMES:
    im = Image.open(os.path.join(SRC, n + '-fullbody.png')).convert('RGBA')
    w, h = im.size
    nh = 512
    nw = max(1, round(w * nh / h))
    im = im.resize((nw, nh), Image.LANCZOS)
    dst = os.path.join(OUT, n + '-full.webp')
    im.save(dst, 'WEBP', quality=84, method=6)
    print(n, (w, h), '->', (nw, nh), f'{os.path.getsize(dst)//1024}KB')
print('done', len(NAMES))
