# centres3.py — centre adjudication v3: TIRE-silhouette centre, two-pass.
# Ray runs: the tire edge is the end of the last opaque run ending in
# [0.90R, 1.25R] (spoke see-through gaps and arch gaps split runs; the
# sidewall run is the one that ends at the tire's outer edge).
# Pass 1 fits lower-arc rays only (uy>=0.25, unambiguous); pass 2 admits all
# rays (uy>=-0.55) whose edge agrees with the pass-1 circle, then refits.
import json, math, os
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26')
DATA = json.load(open(os.path.join(ROOT, 'diag', 'wheels-data.json')))
audit = json.load(open(os.path.join(OUT, 'audit-unit.json')))
MARKS = [('f488', 0), ('f488', 1), ('bentley', 0), ('bentley', 1), ('fordgt', 0), ('zr1xv4e', 0),
         ('nitromonster', 0), ('m4', 1), ('ct6v', 0), ('stoolracer', 1), ('wavefang', 0), ('r34', 0), ('r34', 1)]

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

def robust_fit(pts, rS):
    cur = list(pts)
    fit = kasa(cur) if len(cur) >= 12 else None
    for _ in range(3):
        if fit is None:
            break
        cx, cy, r, rms = fit
        thr = max(2.2 * rms, rS * 0.012)
        keep = [p for p in cur if abs(math.hypot(p[0] - cx, p[1] - cy) - r) <= thr]
        if len(keep) < 12 or len(keep) == len(cur):
            cur = keep
            break
        cur = keep
        fit = kasa(cur)
    return fit, cur

def ray_edge(A, iw, ih, cxS, cyS, rS, ux, uy):
    # collect opaque runs along the ray; tire edge = end of last run ending in [0.90,1.25]R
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
overrides = {}
counts = {'DATA-WINS': 0, 'PROOF-WINS': 0, 'BOTH-OFF': 0, 'FINE': 0, 'FINE-PIN-FIT': 0, 'UNTRUSTED': 0}
for cid, e in DATA.items():
    ws = e.get('w') or []
    if not ws:
        continue
    p = os.path.join(ROOT, 'art', 'side', cid + '.webp')
    if not os.path.exists(p):
        out[cid] = {'error': 'missing sprite'}
        continue
    im = Image.open(p).convert('RGBA')
    iw, ih = im.size
    A = np.asarray(im)[:, :, 3]
    au_wheels = {w['idx']: w for w in audit['cars'].get(cid, {}).get('wheels', [])}
    recs = []
    for idx, wh in enumerate(ws):
        cxS = wh[0] * iw
        cyS = wh[1] * ih + wh[3] * ih - wh[2] * iw
        rS = (wh[2] * iw + wh[3] * ih) / 2
        edges = []  # (x, y, th, uy)
        for a in range(288):
            th = a / 288 * 2 * math.pi
            ux, uy = math.cos(th), math.sin(th)
            if uy < -0.15:
                continue
            ed = ray_edge(A, iw, ih, cxS, cyS, rS, ux, uy)
            if ed > 0:
                edges.append((cxS + ux * ed, cyS + uy * ed, th, uy))
        low = [(x, y) for (x, y, th, uy) in edges if uy >= 0.20]
        fit1, kept1 = robust_fit(low, rS)
        rec = {'idx': idx, 'rS': round(rS, 1), 'nLow': len(low)}
        fit, kept = None, []
        if fit1:
            cx1, cy1, r1, _ = fit1
            allp = [(x, y) for (x, y, th, uy) in edges if abs(math.hypot(x - cx1, y - cy1) - r1) <= rS * 0.05]
            fit, kept = robust_fit(allp, rS)
            rec['nAll'] = len(allp)
        au = au_wheels.get(idx)
        if fit:
            fcx, fcy, fr, frms = fit
            angs = sorted(math.atan2(y - fcy, x - fcx) for (x, y) in kept)
            cov = 0.0
            if len(angs) > 8:
                max_gap = max((angs[(i + 1) % len(angs)] + (2 * math.pi if i == len(angs) - 1 else 0)) - angs[i] for i in range(len(angs)))
                cov = (2 * math.pi - max_gap) * 180 / math.pi
            rec['covDeg'] = round(cov)
            rec['nKept'] = len(kept)
            rec['rmsR'] = round(frms / rS, 3)
            sectors = set()
            for (x, y) in kept:
                sdx, sdy = x - fcx, y - fcy
                sectors.add((1 if sdx > rS * 0.25 else (-1 if sdx < -rS * 0.25 else 0), 1 if sdy > 0 else 0))
            if len(sectors) >= 3 and frms / rS <= 0.03 and len(kept) >= 30 and abs(fr - rS) <= 0.12 * rS:
                rec['trusted'] = True
                rec['fitDx'] = round(fcx - cxS, 1)
                rec['fitDy'] = round(fcy - cyS, 1)
                rec['fitR'] = round(fr, 1)
                dE = math.hypot(fcx - cxS, fcy - cyS) / rS
                rec['dataErrR'] = round(dE, 3)
                pE = 9.0
                if au:
                    pcx, pcy = cxS + au['dxR'] * rS, cyS + au['dyR'] * rS
                    pE = math.hypot(fcx - pcx, fcy - pcy) / rS
                    rec['proofErrR'] = round(pE, 3)
                    rec['proofOffR'] = round(math.hypot(au['dxR'], au['dyR']), 3)
                if dE <= 0.05 and pE > 0.08:
                    counts['DATA-WINS'] += 1
                    rec['verdict'] = 'DATA-WINS'
                    if au and math.hypot(au['dxR'], au['dyR']) > 0.04:
                        overrides[f'{cid}#{idx}'] = [0, 0]
                elif pE <= 0.05 and dE > 0.08:
                    counts['PROOF-WINS'] += 1
                    rec['verdict'] = 'PROOF-WINS'
                elif dE > 0.08 and pE > 0.08:
                    counts['BOTH-OFF'] += 1
                    rec['verdict'] = 'BOTH-OFF'
                    overrides[f'{cid}#{idx}'] = [round(fcx - cxS, 1), round(fcy - cyS, 1)]
                else:
                    counts['FINE'] += 1
                    rec['verdict'] = 'FINE'
                    if au and pE > 0.06:
                        overrides[f'{cid}#{idx}'] = [round(fcx - cxS, 1), round(fcy - cyS, 1)]
                        rec['verdict'] = 'FINE-PIN-FIT'
                        counts['FINE-PIN-FIT'] += 1
                        counts['FINE'] -= 1
            else:
                rec['trusted'] = False
                rec['whyUntrusted'] = f"cov={rec['covDeg']} rmsR={rec['rmsR']} nKept={len(kept)}"
                rec['fitDx'] = round(fcx - cxS, 1)
                rec['fitDy'] = round(fcy - cyS, 1)
                counts['UNTRUSTED'] += 1
        else:
            rec['trusted'] = False
            rec['whyUntrusted'] = 'pass1 fit failed'
            counts['UNTRUSTED'] += 1
        recs.append(rec)
        if (cid, idx) in MARKS:
            S = int(rS * 2.9)
            crop = Image.new('RGBA', (S, S), (24, 28, 38, 255))
            crop.alpha_composite(im.crop((int(cxS - S / 2), int(cyS - S / 2), int(cxS + S / 2), int(cyS + S / 2))), (0, 0))
            dr = ImageDraw.Draw(crop)
            def cross(x, y, col):
                dr.line([x - 14, y, x + 14, y], fill=col, width=3)
                dr.line([x, y - 14, x, y + 14], fill=col, width=3)
                dr.ellipse([x - 5, y - 5, x + 5, y + 5], outline=col, width=2)
            if fit:
                dr.ellipse([S / 2 + (fit[0] - cxS) - fit[2], S / 2 + (fit[1] - cyS) - fit[2],
                            S / 2 + (fit[0] - cxS) + fit[2], S / 2 + (fit[1] - cyS) + fit[2]], outline=(0, 229, 255), width=2)
            cross(S / 2, S / 2, (57, 255, 106))
            if au:
                cross(S / 2 + au['dxR'] * rS, S / 2 + au['dyR'] * rS, (255, 64, 64))
            if fit:
                cross(S / 2 + (fit[0] - cxS), S / 2 + (fit[1] - cyS), (0, 229, 255))
            crop.convert('RGB').save(os.path.join(OUT, 'crops', f'mark4-{cid}-{idx}.png'))
    out[cid] = {'wheels': recs}

json.dump(out, open(os.path.join(OUT, 'centres4.json'), 'w'), indent=1)
json.dump(overrides, open(os.path.join(OUT, 'overrides4.json'), 'w'), indent=1)
print('verdict counts:', counts)
print('overrides recommended:', len(overrides))
