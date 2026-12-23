#!/usr/bin/env python3
"""v9897 manual-fit grid tool: native-res crop with labeled 100px gridlines
(sprite coords) + up to 3 candidate circles (red, cyan, yellow).
Usage: wfit-grid.py <car> <cx> <cy> <half> <cx,cy,r[:cx,cy,r...]>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cid = sys.argv[1]; ccx, ccy, half = float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])
cands = []
for part in sys.argv[5].split(':'):
    a, b, c = part.split(','); cands.append((float(a), float(b), float(c)))
im = Image.open(f'{ROOT}/art/side/{cid}.webp').convert('RGBA')
W, H = im.size
bg = Image.new('RGBA', im.size, (24, 28, 43, 255)); bg.alpha_composite(im)
x0, y0 = max(0, int(ccx - half)), max(0, int(ccy - half))
x1, y1 = min(W, int(ccx + half)), min(H, int(ccy + half))
crop = bg.crop((x0, y0, x1, y1)).convert('RGB')
dr = ImageDraw.Draw(crop)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: font = ImageFont.load_default()
for gx in range((x0 // 100) * 100, x1, 100):
    dr.line([gx - x0, 0, gx - x0, y1 - y0], fill=(70, 80, 100), width=1)
    dr.text((gx - x0 + 3, 3), str(gx), fill=(150, 170, 200), font=font)
for gy in range((y0 // 100) * 100, y1, 100):
    dr.line([0, gy - y0, x1 - x0, gy - y0], fill=(70, 80, 100), width=1)
    dr.text((3, gy - y0 + 3), str(gy), fill=(150, 170, 200), font=font)
cols = [(255, 40, 40), (40, 220, 255), (255, 220, 40)]
for i, (cx, cy, r) in enumerate(cands):
    dr.ellipse([cx - r - x0, cy - r - y0, cx + r - x0, cy + r - y0], outline=cols[i % 3], width=4)
    dr.line([cx - 12 - x0, cy - y0, cx + 12 - x0, cy - y0], fill=cols[i % 3], width=3)
    dr.line([cx - x0, cy - 12 - y0, cx - x0, cy + 12 - y0], fill=cols[i % 3], width=3)
os.makedirs(ROOT + '/diag/wzoom', exist_ok=True)
p = f'{ROOT}/diag/wzoom/{cid}-grid.png'
crop.save(p)
print(p, 'origin', (x0, y0), 'size', crop.size)
