#!/usr/bin/env python3
"""v9852 Prize Counter Keeper: downscale the full-body Keeper matte
(art/crew-fullbody/keeper-fullbody.png) to a counter-sized webp
derivative (380px tall, 2x the ~192px display height). The master
never ships. At the counter he stands BEHIND the counter front —
the panel occludes him from the waist down.
Output: art/crew-crowd/keeper-counter.webp
"""
import os
from PIL import Image

SRC = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-fullbody', 'keeper-fullbody.png')
OUT = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-crowd', 'keeper-counter.webp')

im = Image.open(SRC).convert('RGBA')
w, h = im.size
nh = 380
nw = max(1, round(w * nh / h))
im = im.resize((nw, nh), Image.LANCZOS)
im.save(OUT, 'WEBP', quality=84, method=6)
print('keeper', (w, h), '->', (nw, nh), f'{os.path.getsize(OUT)//1024}KB')
