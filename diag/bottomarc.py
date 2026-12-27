# bottomarc.py — Instrument C: bottom-arc-only tire fit (uy >= 0.5 rays).
# The bottom arc borders the ground, never the arch — the one arc no other
# structure can contaminate. Confirms or vetoes TIRE fits fleet-wide.
import json, math, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26')
DATA = json.load(open(os.path.join(ROOT, 'diag', 'wheels-data.json')))

def kasa(pts):
    pts = np.asarray(pts, dtype=float)
    mx, my = pts[:, 0].mean(), pts[:, 1].mean()
    u, v = pts[:, 0] - mx, pts[:, 1] - my
    Suu, Svv, Suv = (u * u).sum(), (v * v).sum(), (u * v).sum()
    Suuu, Svvv = (u ** 3).sum(), (v ** 3).sum()
    Suvv, Svuu = (u * v * v).sum(), (v * u * u).sum()
    det = 2 * (Suu * Svv - Suv * Suv)
    if abs(det) < 1e-9:
        return None
    uc = (Svv * (Suuu + Suvv) - Suv * (Svvv + Svuu)) / det
    vc = (Suu * (Svvv + Svuu) - Suv * (Suuu + Suvv)) / det
    cx, cy = mx + uc, my + vc
    r = np.hypot(pts[:, 0] - cx, pts[:, 1] - cy)
    return cx, cy, float(r.mean()), float(np.sqrt(((r - r.mean()) ** 2).mean()))

def ray_edge(A, iw, ih, cxS, cyS, rS, ux, uy):
    step = max(0.75, rS * 0.004)
    runs = []
    r = rS * 0.55
    cur = None
    while r < rS * 1.35:
        x, y = int(round(cxS + ux * r)), int(round(cyS + uy * r))
        av = A[y, x] if 0 <= x < iw and 0 <= y < ih else 0
        if av >= 160:
            if cur is None:
                cur = [r, r]
            else:
                cur[1] = r
        else:
            if cur is not None:
                runs.append(tuple(cur))
                cur = None
        r += step
    if cur is not None:
        runs.append(tuple(cur))
    edge = -1.0
    for (a, b) in runs:
        if rS * 0.90 <= b <= rS * 1.25:
            edge = b
    return edge

out = {}
for cid, e in DATA.items():
    ws = e.get('w') or []
    if not ws:
        continue
    p = os.path.join(ROOT, 'art', 'side', cid + '.webp')
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert('RGBA')
    iw, ih = im.size
    A = np.asarray(im)[:, :, 3]
    recs = []
    for idx, wh in enumerate(ws):
        cxS = wh[0] * iw
        cyS = wh[1] * ih + wh[3] * ih - wh[2] * iw
        rS = (wh[2] * iw + wh[3] * ih) / 2
        pts = []
        for a in range(288):
            th = a / 288 * 2 * math.pi
            ux, uy = math.cos(th), math.sin(th)
            if uy < 0.5:
                continue
            ed = ray_edge(A, iw, ih, cxS, cyS, rS, ux, uy)
            if ed > 0:
                pts.append((cxS + ux * ed, cyS + uy * ed))
        rec = {'idx': idx, 'n': len(pts)}
        if len(pts) >= 20:
            fit = kasa(pts)
            if fit:
                # one robust pass
                cx, cy, r, rms = fit
                keep = [q for q in pts if abs(math.hypot(q[0] - cx, q[1] - cy) - r) <= max(2.2 * rms, rS * 0.012)]
                if len(keep) >= 15:
                    fit = kasa(keep)
                    pts = keep
                if fit:
                    rec.update({'botDx': round(fit[0] - cxS, 1), 'botDy': round(fit[1] - cyS, 1),
                                'botR': round(fit[2], 1), 'botRmsR': round(fit[3] / rS, 3), 'n': len(pts)})
        recs.append(rec)
    out[cid] = recs
json.dump(out, open(os.path.join(OUT, 'bottomarc.json'), 'w'), indent=1)
print('WROTE bottomarc.json')
for cid in ['zr1xv4e', 'bentley', 'f488']:
    print(cid, json.dumps(out[cid]))
