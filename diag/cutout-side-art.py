#!/usr/bin/env python3
"""Drag Strip cutouts: strip the black studio background from racer art so
cars render as cars, not rectangular photo cards (owner, Dec 12 2026).
Uses rembg isnet-general-use; keeps dimensions, cleans stray floor-glow
islands, zeroes faint alpha. Run with .venv/bin/python (rembg installed)."""
import glob, sys
import numpy as np
from PIL import Image
from rembg import remove, new_session
from scipy import ndimage

sess = new_session('isnet-general-use')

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

targets = []
for p in sorted(glob.glob('art/side/*.png')):
    targets.append(p)
for p in sorted(glob.glob('art/cut/*.png')):
    if 'proof' in p: continue
    im = Image.open(p)
    if 'A' in im.getbands() and im.getchannel('A').getextrema()[0] < 250:
        continue  # already a true cutout
    targets.append(p)

for p in targets:
    im = Image.open(p).convert('RGB')
    out = clean(remove(im, session=sess))
    assert out.size == im.size
    out.save(p, optimize=True)
    frac = float((np.asarray(out)[..., 3] < 10).mean())
    print(p, out.size, f'transparent {frac:.0%}', flush=True)
print('done', len(targets))
