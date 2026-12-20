#!/usr/bin/env python3
"""K full-body matte: isnet-matte the generated human-K raw full-body
(art/crew-fullbody/raw/kong-seated-raw.webp — generated Dec 19, 2026 in the
crew's painterly style: black glasses, long honey-highlighted waves, black +
gold club outfit; she is a HUMAN here, not her FULL MUTATION lion form).
Same house pipeline as diag/make-fullbody-cast-v9851.py (rembg
isnet-general-use + island/faint-alpha clean), no height cap.
Run with ~/workspace/spool-club/.venv/bin/python (rembg installed).
Output: art/crew-fullbody/kong-seated.png, cropped to the person bbox.
"""
import os
import numpy as np
from PIL import Image
from rembg import remove, new_session
from scipy import ndimage

sess = new_session('isnet-general-use')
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

src = os.path.join(BASE, 'raw', 'kong-seated-raw.webp')
im = Image.open(src).convert('RGB')
out = clean(remove(im, session=sess))
a = np.asarray(out)[..., 3]
ys, xs = np.where(a > 40)
y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
pad = 6
y0 = max(0, y0 - pad); x0 = max(0, x0 - pad)
y1 = min(out.height, y1 + pad); x1 = min(out.width, x1 + pad)
crop = out.crop((x0, y0, x1, y1))
dst = os.path.join(BASE, 'kong-seated.png')
crop.save(dst)
print('k', 'src', im.size, 'bbox', (x0, y0, x1, y1), 'out', crop.size,
      f'{os.path.getsize(dst)//1024}KB')
print('done')
