#!/usr/bin/env python3
"""Random crowd of ~100 from the 7 full-body cast mattes. v2: full-frame
rows, halo-cleaned alpha. Output: marketing/proof-v9851/06-crowd-100.png"""
import os, random
import numpy as np
from PIL import Image, ImageEnhance

random.seed(1207)
BASE = os.path.join(os.path.dirname(__file__), '..')
NAMES = ['nealon', 'mia', 'dex', 'queston', 'zeke', 'ricky', 'keeper']

def halo_clean(im):
    a = np.asarray(im).astype(np.int32)
    al = a[..., 3]
    al = np.clip((al - 46) * 1.7, 0, 255)   # eat faint dark matte halo
    a[..., 3] = al
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

figs = {}
for n in NAMES:
    figs[n] = halo_clean(Image.open(os.path.join(BASE, 'art', 'crew-fullbody', n + '-fullbody.png')).convert('RGBA'))

W, H = 2560, 1440
bg = Image.new('RGB', (W, H), (5, 7, 16))
px = bg.load()
for y in range(H):
    t = y / H
    r = int(5 + 9 * t); g = int(7 + 11 * t); b = int(16 + 24 * t)
    for x in range(0, W, 8):
        for dx in range(8):
            px[x + dx, y] = (r, g, b)
canvas = bg.convert('RGBA')

ROWS = 6
count = 0
for i in range(ROWS):
    t = i / (ROWS - 1)
    fh = int(300 + 320 * t)                    # 300 back -> 620 front
    base_y = int(392 + 202 * i)                # last row baseline = 1402
    n_in_row = 15 + i
    xs = []
    x = -60
    while len(xs) < n_in_row:
        xs.append(x)
        x += int(fh * 0.42) + random.randint(-14, 26)
    for x in xs:
        name = random.choice(NAMES)
        im = figs[name]
        w = int(im.width * fh / im.height)
        f = im.resize((w, fh), Image.LANCZOS)
        if random.random() < 0.5:
            f = f.transpose(Image.FLIP_LEFT_RIGHT)
        alpha = f.getchannel('A')
        rgb = ImageEnhance.Brightness(f.convert('RGB')).enhance(random.uniform(0.82, 1.05))
        rgb = ImageEnhance.Color(rgb).enhance(random.uniform(0.9, 1.08))
        f = rgb.convert('RGBA'); f.putalpha(alpha)
        canvas.alpha_composite(f, (x, base_y - fh + random.randint(-6, 6)))
        count += 1
print('figures placed:', count)
out = os.path.join(BASE, 'marketing', 'proof-v9851', '06-crowd-100.png')
canvas.convert('RGB').save(out)
print('saved', out)
