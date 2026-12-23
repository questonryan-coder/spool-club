#!/usr/bin/env python3
"""v9897 manual-fit zoom tool: render a native-res crop around one wheel
with a candidate circle drawn. Usage:
  wfit-zoom.py <car> <wheelIdx> <cx> <cy> <r> [cropHalf]
Saves diag/wzoom/<car>-<wheelIdx>.png (sprite px coords)."""
import sys, os, json, re
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cid, wi = sys.argv[1], int(sys.argv[2])
cx, cy, r = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
half = int(sys.argv[6]) if len(sys.argv) > 6 else int(r * 1.45)
im = Image.open(f'{ROOT}/art/side/{cid}.webp').convert('RGBA')
W, H = im.size
bg = Image.new('RGBA', im.size, (24, 28, 43, 255)); bg.alpha_composite(im)
crop = bg.crop((max(0, int(cx - half)), max(0, int(cy - half)), min(W, int(cx + half)), min(H, int(cy + half))))
dr = ImageDraw.Draw(crop)
ox, oy = max(0, int(cx - half)), max(0, int(cy - half))
dr.ellipse([cx - r - ox, cy - r - oy, cx + r - ox, cy + r - oy], outline=(255, 40, 40), width=4)
dr.line([cx - 14 - ox, cy - oy, cx + 14 - ox, cy - oy], fill=(80, 255, 120), width=3)
dr.line([cx - ox, cy - 14 - oy, cx - ox, cy + 14 - oy], fill=(80, 255, 120), width=3)
os.makedirs(ROOT + '/diag/wzoom', exist_ok=True)
p = f'{ROOT}/diag/wzoom/{cid}-{wi}.png'
crop.save(p)
print(p, 'center', (cx, cy), 'r', r, 'cropOrigin', (ox, oy))
