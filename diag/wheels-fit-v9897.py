#!/usr/bin/env python3
"""v9897 wheel re-fit: circle-fit every DATA wheel against the CURRENT sprite.
Seeds from wheels.js DATA (center x + disc radius in px). cy is grounded:
cy = bottom_at(cx) - r + delta. Score = tire annulus darkness + inside alpha
+ no-alpha below contact + rim contrast + ground-contact fit (wheels-align
idiom, ranges rescaled for current 2800px-class art).
Output: diag/wheels-fit-v9897.json {id:[{cx,cy,r,score,W,H}]} in sprite px,
plus overlay PNGs in /tmp/wfit/ for eyeballing."""
import json, re, os, math, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.loads(re.search(r'var DATA=(\{.*?\});', open(ROOT + '/wheels.js').read(), re.S).group(1))
ANG = np.linspace(0, 2 * math.pi, 72, endpoint=False)
COS, SIN = np.cos(ANG), np.sin(ANG)
LOW = SIN > 0.15

def load(cid):
    im = Image.open(f'{ROOT}/art/side/{cid}.webp').convert('RGBA')
    a = np.asarray(im).astype(float)
    return im.size, a[:, :, 3] / 255.0, (0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2])

def sample(arr, cx, cy, r, frac):
    h, w = arr.shape
    x = np.clip(np.round(cx + COS * r * frac).astype(int), 0, w - 1)
    y = np.clip(np.round(cy + SIN * r * frac).astype(int), 0, h - 1)
    return arr[y, x]

def bottom_at(alpha, cx, r):
    h, w = alpha.shape
    x0 = max(0, int(cx - r * 0.35)); x1 = min(w, int(cx + r * 0.35) + 1)
    ys = np.where((alpha[:, x0:x1] > 0.55).any(axis=1))[0]
    return ys.max() if len(ys) else h - 1

def score(alpha, lum, cx, cy, r, yb, seedcx, seedr):
    ia = sample(alpha, cx, cy, r, 0.9); oa = sample(alpha, cx, cy, r, 1.16)
    il = sample(lum, cx, cy, r, 0.88); il2 = sample(lum, cx, cy, r, 0.97); rim = sample(lum, cx, cy, r, 0.45)
    tire = np.mean((il < 85) & (ia > 0.5)) * 0.6 + np.mean(il2 < 85) * 0.4
    s = 2.0 * ia.mean() + 1.6 * (1 - oa[LOW].mean()) + 1.3 * tire
    s += 0.7 * np.abs(ia - oa)[LOW].mean() + 0.35 * min(1, rim.std() / 70)
    s -= 1.4 * abs(cy + r - yb) / max(r, 8) + abs(cx - seedcx) / 220.0 + 0.3 * abs(math.log(max(r, 4) / max(seedr, 4)))
    return s

def fit(alpha, lum, W, H, seedcx, seedr):
    _ybc = {}
    def yb_at(cx, r):
        k = (round(cx), round(r))
        if k not in _ybc: _ybc[k] = bottom_at(alpha, cx, r)
        return _ybc[k]
    best = (-9e9, None)
    # stage A: basin search (wide steps, few deltas)
    for cx in np.arange(seedcx - 0.05 * W, seedcx + 0.05 * W + 1, 12.0):
        yb = yb_at(cx, seedr)
        for r in np.arange(max(20, seedr * 0.55), seedr * 1.75 + 1, 10.0):
            for delta in (-20, -8, 4):
                cy = yb - r + delta
                if cy < 4 or cy > H - 2: continue
                s = score(alpha, lum, cx, cy, r, yb, seedcx, seedr)
                if s > best[0]: best = (s, (cx, cy, r, yb))
    # stage B: fine grid around the basin winner
    _, (bcx, bcy, br, _) = best
    for cx in np.arange(bcx - 14, bcx + 15, 4.0):
        for r in np.arange(max(12, br - 13), br + 14, 3.0):
            yb = yb_at(cx, r)
            for delta in range(-24, 15, 4):
                cy = yb - r + delta
                if cy < 4 or cy > H - 2: continue
                s = score(alpha, lum, cx, cy, r, yb, seedcx, seedr)
                if s > best[0]: best = (s, (cx, cy, r, yb))
    s0, (cx, cy, r, yb) = best
    for step in (1.0,):
        improved = True
        while improved:
            improved = False
            for dcx in (-step, 0, step):
                for dcy in (-step, 0, step):
                    for dr in (-step, 0, step):
                        if dcx == dcy == dr == 0: continue
                        ncx, ncy, nr = cx + dcx, cy + dcy, max(8, r + dr)
                        nyb = yb_at(ncx, nr)
                        s = score(alpha, lum, ncx, ncy, nr, nyb, seedcx, seedr)
                        if s > s0 + 1e-6: s0, cx, cy, r, yb = s, ncx, ncy, nr, nyb; improved = True
    return dict(cx=round(float(cx), 1), cy=round(float(cy), 1), r=round(float(r), 1), score=round(float(s0), 3), W=W, H=H)

def main():
    ids = [a for a in sys.argv[1:] if not a.startswith('--')] or sorted(DATA)
    os.makedirs('/tmp/wfit', exist_ok=True)
    jpath = os.environ.get('WFIT_OUT', ROOT + '/diag/wheels-fit-v9897.json')
    out = json.load(open(jpath)) if os.path.exists(jpath) else {}
    for cid in ids:
        e = DATA[cid]
        if not e['w']: continue
        if cid in out and '--force' not in sys.argv: continue
        (W, H), alpha, lum = load(cid)
        fits = []
        for wh in e['w']:
            seedcx = wh[0] * W
            seedr = (wh[2] * W + wh[3] * H) / 2
            fits.append(fit(alpha, lum, W, H, seedcx, seedr))
        out[cid] = fits
        im = Image.open(f'{ROOT}/art/side/{cid}.webp').convert('RGBA')
        bg = Image.new('RGBA', (W, H), (38, 42, 58, 255)); bg.alpha_composite(im)
        d = ImageDraw.Draw(bg)
        for f in fits:
            d.ellipse([f['cx'] - f['r'], f['cy'] - f['r'], f['cx'] + f['r'], f['cy'] + f['r']], outline=(255, 60, 60, 255), width=5)
        bg.convert('RGB').save(f'/tmp/wfit/{cid}.png')
        print(cid, [(f['cx'], f['cy'], f['r'], f['score']) for f in fits], flush=True)
        json.dump(out, open(jpath, 'w'), indent=1)

if __name__ == '__main__': main()
