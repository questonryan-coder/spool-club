#!/usr/bin/env python3
"""v9851 crowd cast figures: matte the six EXISTING crew portraits into
RGBA crowd figures (head+torso busts) for the track crowd. No new art,
no redrawn likenesses — the game's own art/crew/*.webp portraits, cut
out with the house isnet pipeline (same as diag/cutout-side-art.py).
Run with ~/workspace/spool-club/.venv/bin/python (rembg installed).
Output: art/crew-crowd/<name>.webp, cropped to the person bbox.
KONG is NOT in this set — easter-egg/credits only (owner ruling)."""
import os
import numpy as np
from PIL import Image
from rembg import remove, new_session
from scipy import ndimage

sess = new_session('isnet-general-use')
NAMES = ['queston', 'mia', 'dex', 'ricky', 'nealon', 'zeke']
OUT = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-crowd')
os.makedirs(OUT, exist_ok=True)

def clean(out):
    a = np.asarray(out).copy()
    alpha = a[..., 3]
    alpha[alpha < 14] = 0
    lab, n = ndimage.label(alpha > 40)
    if n > 1:
        sizes = ndimage.sum(alpha > 40, lab, range(1, n + 1))
        keep = np.where(sizes >= sizes.max() * 0.01)[0] + 1
        alpha[~np.isin(lab, keep)] = 0
    a[..., 3] = alpha
    return Image.fromarray(a, 'RGBA')

for name in NAMES:
    src = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew', name + '.webp')
    im = Image.open(src).convert('RGB')
    out = clean(remove(im, session=sess))
    a = np.asarray(out)[..., 3]
    ys, xs = np.where(a > 40)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    pad = 5
    y0 = max(0, y0 - pad); x0 = max(0, x0 - pad)
    y1 = min(out.height, y1 + pad); x1 = min(out.width, x1 + pad)
    crop = out.crop((x0, y0, x1, y1))
    # cap height at 440px (drawn size on the biggest stage is ~300 device px)
    if crop.height > 440:
        crop = crop.resize((round(crop.width * 440 / crop.height), 440), Image.LANCZOS)
    dst = os.path.join(OUT, name + '.webp')
    crop.save(dst, 'WEBP', quality=92, method=6)
    print(name, 'src', im.size, 'bbox', (x0, y0, x1, y1), 'out', crop.size,
          f'{os.path.getsize(dst)//1024}KB', flush=True)
print('done', len(NAMES))
