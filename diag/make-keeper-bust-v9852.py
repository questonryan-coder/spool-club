#!/usr/bin/env python3
"""v9852 announcer bust: crop the top 44% of the full-body Keeper
matte (hood, masked face, torso, prize-sliding hand) and downscale
to a 256px-tall webp chip for the announcer pill (#drag-call).
The Keeper is the announcer's visible form (owner, Dec 19 01:48) —
KONG's human form; the gorilla stays credits/dance only.
Output: art/crew-crowd/keeper-bust.webp
"""
import os
from PIL import Image

SRC = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-fullbody', 'keeper-fullbody.png')
OUT = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-crowd', 'keeper-bust.webp')

im = Image.open(SRC).convert('RGBA')
w, h = im.size
im = im.crop((0, 0, w, int(h * 0.44)))
nh = 256
nw = max(1, round(im.size[0] * nh / im.size[1]))
im = im.resize((nw, nh), Image.LANCZOS)
im.save(OUT, 'WEBP', quality=84, method=6)
print('keeper bust', (w, h), '->', (nw, nh), f'{os.path.getsize(OUT)//1024}KB')
