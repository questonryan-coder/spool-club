#!/usr/bin/env python3
"""v9897b constrained refit for the OVERSIZE failure group: the first-pass
fitter grew circles into the wheel arch on these cars. v2 hard-bounds the
search: cx within +/-1.8% of the DATA seed, r within [0.88, 1.16]x seed r,
and cy is ANCHORED to the ground contact (cy = bottom_at - r + delta,
delta within +/-5% of r). Same scoring idiom as wheels-fit-v9897.py.
Writes into the same chunk-merge JSON the apply step reads."""
import json, re, os, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.loads(re.search(r'var DATA=(\{.*?\});', open(ROOT + '/wheels.js').read(), re.S).group(1))
ANG = np.linspace(0, 2 * np.pi, 72, endpoint=False)
COS, SIN = np.cos(ANG), np.sin(ANG)

def bottom_at(alpha, cx, r):
    H, W = alpha.shape
    cx = int(min(max(cx, 0), W - 1))
    col = np.where(alpha[:, cx] > 0.5)[0]
    if len(col) == 0: return H - 1
    cmax = col.max(); vals = []
    for dx in range(int(-0.7 * r), int(0.7 * r) + 1, 7):
        x = min(max(cx + dx, 0), W - 1)
        rows = np.where(alpha[:, x] > 0.5)[0]
        if len(rows) and rows.max() >= cmax - 40: vals.append(rows.max())
    return float(np.median(vals)) if vals else float(cmax)

def score(alpha, lum, cx, cy, r, yb):
    H, W = alpha.shape
    def ring(rf, n=6):
        pts = []
        for k in range(n):
            rr = r * (rf + 0.05 * k)
            xs = np.clip((cx + rr * COS).astype(int), 0, W - 1)
            ys = np.clip((cy + rr * SIN).astype(int), 0, H - 1)
            pts.append(np.stack([alpha[ys, xs], lum[ys, xs]], 1))
        return np.concatenate(pts)
    ann = ring(0.78); rim = ring(0.45, 5); out = ring(1.07)
    s = 0.0
    s += 2.4 * float(((ann[:, 0] > 0.5) & (ann[:, 1] < 0.13)).mean())
    s += 1.2 * float((rim[:, 1] > 0.28).mean())
    s += 1.2 * float(((out[:, 0] < 0.5) | (out[:, 1] > 0.30)).mean())
    s -= 3.0 * abs(yb - (cy + r)) / r
    return s

def fit(alpha, lum, W, H, seedcx, seedcy, seedr):
    ybc = {}
    def yb_at(cx, r):
        k = (round(cx), round(r))
        if k not in ybc: ybc[k] = bottom_at(alpha, cx, r)
        return ybc[k]
    best = (-9e9, None)
    for cx in np.arange(seedcx - 0.018 * W, seedcx + 0.018 * W + 1, 4.0):
        for r in np.arange(seedr * 0.88, seedr * 1.16 + 1, 3.0):
            yb = yb_at(cx, r)
            for delta in np.arange(-0.05 * r, 0.05 * r + 1, 3.0):
                cy = yb - r + delta
                if cy < 4 or cy > H - 2: continue
                s = score(alpha, lum, cx, cy, r, yb)
                if s > best[0]: best = (s, (cx, cy, r))
    s0, (cx, cy, r) = best
    step = 1.0; improved = True
    while improved:
        improved = False
        for dcx in (-step, 0, step):
            for dr in (-step, 0, step):
                for dd in (-step, 0, step):
                    if dcx == dr == dd == 0: continue
                    ncx = min(max(cx + dcx, seedcx - 0.018 * W), seedcx + 0.018 * W)
                    nr = min(max(r + dr, seedr * 0.88), seedr * 1.16)
                    yb = yb_at(ncx, nr)
                    ncy = yb - nr + (cy + r - yb_at(cx, r)) + dd
                    if ncy < 4 or ncy > H - 2: continue
                    s = score(alpha, lum, ncx, ncy, nr, yb)
                    if s > s0 + 1e-6: s0, cx, cy, r = s, ncx, ncy, nr; improved = True
    return cx, cy, r, s0

def main():
    ids = [a for a in sys.argv[1:] if not a.startswith('--')]
    jpath = os.environ.get('WFIT_OUT', ROOT + '/diag/wheels-fit-v9897.json')
    out = json.load(open(jpath)) if os.path.exists(jpath) else {}
    os.makedirs('/tmp/wfit2', exist_ok=True)
    for cid in ids:
        e = DATA[cid]
        im = Image.open(f'{ROOT}/art/side/{cid}.webp').convert('RGBA')
        arr = np.asarray(im).astype(np.float32) / 255.0
        alpha, lum = arr[:, :, 3], arr[:, :, :3].mean(axis=2)
        W, H = im.size
        res = []
        for wh in e['w']:
            scx, scy = wh[0] * W, wh[1] * H + wh[3] * H - wh[2] * W
            sr = (wh[2] * W + wh[3] * H) / 2
            cx, cy, r, s = fit(alpha, lum, W, H, scx, scy, sr)
            res.append({'cx': round(cx, 1), 'cy': round(cy, 1), 'r': round(r, 1), 'score': round(s, 3), 'W': W, 'H': H})
        out[cid] = res
        json.dump(out, open(jpath, 'w'), indent=1)
        ov = im.convert('RGB'); dr = ImageDraw.Draw(ov)
        for f in res: dr.ellipse([f['cx'] - f['r'], f['cy'] - f['r'], f['cx'] + f['r'], f['cy'] + f['r']], outline=(255, 40, 40), width=5)
        ov.resize((1400, int(H * 1400 / W))).save(f'/tmp/wfit2/{cid}.png')
        print(cid, [(f['cx'], f['cy'], f['r'], f['score']) for f in res], flush=True)

if __name__ == '__main__': main()
