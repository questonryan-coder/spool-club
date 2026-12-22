#!/usr/bin/env python3
"""v9897 arc-fit for bottom-cropped / shadow-floor sprites: fit a circle to
the tire blob's visible boundary (top arc per-column topmost dark pixel +
side extremes per row), Kasa fit with residual trimming. The tire circle
may extend below the canvas (cropped art) — that is expected and handled.
Usage: wheels-arcfit-v9897.py <car> <x0> <x1> <y0> <y1> [lumthr]
Window = the wheel's neighborhood. Prints (cx, cy, r) + writes the fit
into diag/wheels-fit-v9897-final.json under the given wheel index order
(rear, front as they appear in the window list)."""
import json, re, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def kasa(pts):
    x, y = pts[:, 0], pts[:, 1]
    A = np.stack([2 * x, 2 * y, np.ones_like(x)], 1)
    b = x ** 2 + y ** 2
    sol, *_ = np.linalg.lstsq(A, b, rcond=None)
    cx, cy, c = sol
    return cx, cy, np.sqrt(c + cx ** 2 + cy ** 2)

def arcfit(alpha, lum, x0, x1, y0, y1, thr=0.16):
    win_a = alpha[y0:y1, x0:x1]; win_l = lum[y0:y1, x0:x1]
    mask = (win_a > 0.5) & (win_l < thr)
    lab, n = ndimage.label(mask)
    if n == 0: return None
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    comp = (lab == (int(np.argmax(sizes)) + 1))
    pts = []
    Hh, Ww = comp.shape
    for lx in range(Ww):
        col = np.where(comp[:, lx])[0]
        if len(col): pts.append((x0 + lx, y0 + col.min()))
    rows = np.where(comp.any(axis=1))[0]
    for ly in rows:
        if ly > 0.72 * Hh: continue  # lower rows: floor/crop noise
        xs = np.where(comp[ly])[0]
        if len(xs): pts.append((x0 + xs.min(), y0 + ly)); pts.append((x0 + xs.max(), y0 + ly))
    pts = np.array(pts, float)
    cx, cy, r = kasa(pts)
    for _ in range(3):
        d = np.abs(np.hypot(pts[:, 0] - cx, pts[:, 1] - cy) - r)
        keep = d < max(6.0, 2.5 * np.median(d))
        if keep.sum() < 20: break
        cx, cy, r = kasa(pts[keep]); pts = pts[keep]
    return round(cx, 1), round(cy, 1), round(r, 1), len(pts)

def main():
    cid = sys.argv[1]
    wins = []
    for a in sys.argv[2:]:
        x0, x1, y0, y1 = a.split(','); wins.append((int(x0), int(x1), int(y0), int(y1)))
    im = Image.open(f'{ROOT}/art/side/{cid}.webp').convert('RGBA')
    arr = np.asarray(im).astype(np.float32) / 255.0
    alpha, lum = arr[:, :, 3], arr[:, :, :3].mean(axis=2)
    W, H = im.size
    res = []
    for (x0, x1, y0, y1) in wins:
        f = arcfit(alpha, lum, x0, x1, y0, y1)
        res.append({'cx': f[0], 'cy': f[1], 'r': f[2], 'score': 0, 'W': W, 'H': H})
        print(cid, (x0, x1, y0, y1), '->', f, flush=True)
    jpath = ROOT + '/diag/wheels-fit-v9897-final.json'
    out = json.load(open(jpath)) if os.path.exists(jpath) else {}
    out[cid] = res
    json.dump(out, open(jpath, 'w'), indent=1)

if __name__ == '__main__': main()
