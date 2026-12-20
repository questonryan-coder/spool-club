#!/usr/bin/env python3
"""v9851 full-body cast mattes: isnet-matte the six AI-extended full-body
generations (art/crew-fullbody/raw/<name>-fullbody-raw.webp, each generated
from the character's own art/crew portrait as identity reference) into RGBA
full-body figures. Same house pipeline as diag/make-crowd-cast-v9851.py
(rembg isnet-general-use + island/faint-alpha clean), no height cap.
Run with ~/workspace/spool-club/.venv/bin/python (rembg installed).
Output: art/crew-fullbody/<name>-fullbody.png, cropped to the person bbox.
"""
import os
import numpy as np
from PIL import Image
from rembg import remove, new_session
from scipy import ndimage

sess = new_session('isnet-general-use')
NAMES = ['nealon', 'mia', 'dex', 'queston', 'zeke', 'ricky']
BASE = os.path.join(os.path.dirname(__file__), '..', 'art', 'crew-fullbody')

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
    src = os.path.join(BASE, 'raw', name + '-fullbody-raw.webp')
    im = Image.open(src).convert('RGB')
    out = clean(remove(im, session=sess))
    a = np.asarray(out)[..., 3]
    ys, xs = np.where(a > 40)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    pad = 6
    y0 = max(0, y0 - pad); x0 = max(0, x0 - pad)
    y1 = min(out.height, y1 + pad); x1 = min(out.width, x1 + pad)
    crop = out.crop((x0, y0, x1, y1))
    dst = os.path.join(BASE, name + '-fullbody.png')
    crop.save(dst)
    print(name, 'src', im.size, 'bbox', (x0, y0, x1, y1), 'out', crop.size,
          f'{os.path.getsize(dst)//1024}KB', flush=True)
print('done', len(NAMES))
