# lipfit.py — Instrument B: rim-lip circle fit by circular coherence.
# For each wheel, grid-search the centre over +/-0.28R around DATA (step
# 0.02R); at each centre, score the rim lip = mean radial luminance gradient
# sampled on the best circle in [0.70R, 0.97R]. The true axle maximises the
# lip's coherence (a real metal ring is a circle around the axle only).
# Output: lipfit.json {car: [{idx, lipDx, lipDy, lipR, coh, cohData, sharp}]}
import json, math, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26')
DATA = json.load(open(os.path.join(ROOT, 'diag', 'wheels-data.json')))

def lip_score(L, cx, cy, rS):
    # sample radial gradient profile on 72 spokes, radii 0.62..1.02 R
    angs = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    radii = np.arange(0.62 * rS, 1.03 * rS, max(1.0, rS * 0.01))
    xs = cx + np.outer(np.cos(angs), radii)
    ys = cy + np.outer(np.sin(angs), radii)
    xi = np.clip(np.round(xs).astype(int), 0, L.shape[1] - 1)
    yi = np.clip(np.round(ys).astype(int), 0, L.shape[0] - 1)
    prof = L[yi, xi]  # (72, nr)
    grad = np.abs(np.diff(prof, axis=1)).mean(axis=0)  # mean |gradient| per radius step
    k = int(np.argmax(grad))
    return float(grad[k]), radii[k]

out = {}
for cid, e in DATA.items():
    ws = e.get('w') or []
    if not ws:
        continue
    p = os.path.join(ROOT, 'art', 'side', cid + '.webp')
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert('RGB')
    iw, ih = im.size
    L = np.asarray(im).astype(float).mean(axis=2)
    recs = []
    for idx, wh in enumerate(ws):
        cxS = wh[0] * iw
        cyS = wh[1] * ih + wh[3] * ih - wh[2] * iw
        rS = (wh[2] * iw + wh[3] * ih) / 2
        coh_data, lip_r_data = lip_score(L, cxS, cyS, rS)
        best = (coh_data, 0.0, 0.0, lip_r_data)
        step = 0.02 * rS
        offs = np.arange(-0.28 * rS, 0.281 * rS, step)
        for ox in offs:
            for oy in offs:
                if ox == 0 and oy == 0:
                    continue
                c, lr = lip_score(L, cxS + ox, cyS + oy, rS)
                if c > best[0]:
                    best = (c, float(ox), float(oy), lr)
        coh, bx, by, lr = best
        recs.append({'idx': idx, 'lipDx': round(bx, 1), 'lipDy': round(by, 1), 'lipR': round(float(lr), 1),
                     'coh': round(coh, 2), 'cohData': round(coh_data, 2),
                     'sharp': round(coh / max(coh_data, 0.01), 2)})
    out[cid] = recs
    print(cid, 'done', flush=True)

json.dump(out, open(os.path.join(OUT, 'lipfit.json'), 'w'), indent=1)
print('WROTE lipfit.json')
