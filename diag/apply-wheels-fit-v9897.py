#!/usr/bin/env python3
"""v9897: apply diag/wheels-fit-v9897*.json fits into wheels.js DATA.
Report mode (default): per-car old-disc vs new-fit delta in px and in units
of the new radius. --apply: rewrite the DATA block in wheels.js in place.
Preserves each car's "d" and any 5th element on a wheel entry (mow/stool)."""
import json, re, os, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(ROOT + '/wheels.js').read()
m = re.search(r'var DATA=(\{.*?\});', src, re.S)
DATA = json.loads(m.group(1))

fits = {}
for p in [ROOT + '/diag/wheels-fit-v9897.json'] + sorted(glob.glob(ROOT + '/diag/wheels-fit-v9897-chunk*.json')) + [ROOT + '/diag/wheels-fit-v9897-final.json']:
    if os.path.exists(p): fits.update(json.load(open(p)))

def fmt(x):
    s = f'{x:.6f}'.rstrip('0').rstrip('.')
    return s if s else '0'

rows, missing = [], []
for cid in sorted(DATA):
    e = DATA[cid]
    if not e['w']: continue
    if cid not in fits or len(fits[cid]) != len(e['w']):
        missing.append(cid); continue
    W, H = fits[cid][0]['W'], fits[cid][0]['H']
    worst = 0.0
    for wh, f in zip(e['w'], fits[cid]):
        ocx, ocy = wh[0] * W, wh[1] * H + wh[3] * H - wh[2] * W
        orr = (wh[2] * W + wh[3] * H) / 2
        d = ((f['cx'] - ocx) ** 2 + (f['cy'] - ocy) ** 2) ** 0.5
        worst = max(worst, d / f['r'])
    rows.append((worst, cid))

rows.sort(reverse=True)
print('=== delta report (worst wheel per car, in units of fitted radius) ===')
for worst, cid in rows:
    print(f'{cid:16s} {worst:5.2f}r')
print('cars fitted:', len(rows), ' missing/mismatched:', missing)

if '--apply' in sys.argv:
    new = {}
    for cid, e in DATA.items():
        if cid in fits and e['w'] and len(fits[cid]) == len(e['w']):
            W, H = fits[cid][0]['W'], fits[cid][0]['H']
            w = []
            for old, f in zip(e['w'], fits[cid]):
                ent = [round(f['cx'] / W, 6), round(f['cy'] / H, 6), round(f['r'] / W, 6), round(f['r'] / H, 6)]
                if len(old) > 4: ent.append(old[4])
                w.append(ent)
            new[cid] = {'d': e['d'], 'w': w}
        else:
            new[cid] = e
    parts = []
    for cid, e in new.items():
        ws = ','.join('[' + ','.join(fmt(v) if not isinstance(v, str) else v for v in ent) + ']' for ent in e['w'])
        parts.append(f'"{cid}":{{"d":"{e["d"]}","w":[{ws}]}}')
    block = 'var DATA={' + ','.join(parts) + '};'
    src = src[:m.start()] + block + src[m.end():]
    open(ROOT + '/wheels.js', 'w').write(src)
    print('APPLIED to wheels.js')
