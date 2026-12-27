# verdicts3.py — FINAL centre adjudication protocol.
# Silhouette fits are CLEAN only when fitR <= 1.02*rS (a larger fitted radius
# is the arch/flattening contamination signature — DATA's rS is itself an
# annulus fit on the same art, so two honest fits of one circle cannot
# differ by >2%). LIP (rim/rotor circular coherence) is the axle witness.
# Standing adjudications (existing WM_PROOF_OVR) are untouched.
import json, math, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26')
DATA = json.load(open(os.path.join(ROOT, 'diag', 'wheels-data.json')))
audit = json.load(open(os.path.join(OUT, 'audit-unit.json')))
tire = json.load(open(os.path.join(OUT, 'centres4.json')))
lip = json.load(open(os.path.join(OUT, 'lipfit.json')))
EXISTING_OVR = {'wavefang#0', 'wavefang#1', 'ct6v#0', 'ct6v#1', 'm4#1'}

verdicts, overrides, counts = {}, {}, {}
def bump(k): counts[k] = counts.get(k, 0) + 1

for cid, e in DATA.items():
    ws = e.get('w') or []
    if not ws:
        continue
    p = os.path.join(ROOT, 'art', 'side', cid + '.webp')
    if not os.path.exists(p):
        continue
    iw, ih = Image.open(p).size
    au = {w['idx']: w for w in audit['cars'].get(cid, {}).get('wheels', [])}
    tw = {w['idx']: w for w in tire.get(cid, {}).get('wheels', [])}
    lw = {r['idx']: r for r in lip.get(cid, [])}
    for idx, wh in enumerate(ws):
        key = f'{cid}#{idx}'
        if key in EXISTING_OVR:
            verdicts[key] = {'verdict': 'STANDING-ADJUDICATION'}
            bump('STANDING')
            continue
        if idx not in au:
            continue
        rS = (wh[2] * iw + wh[3] * ih) / 2
        applied = (au[idx]['dxR'] * rS, au[idx]['dyR'] * rS)
        D = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1]) / rS
        t = tw.get(idx)
        tire_clean = None
        if t and 'fitDx' in t and 'fitR' in t and t['fitR'] <= 1.02 * rS and t.get('rmsR', 9) <= 0.035 and t.get('nKept', 0) >= 25:
            tire_clean = (t['fitDx'], t['fitDy'])
        l = lw.get(idx)
        lip_off = None
        if l and l['sharp'] >= 1.3 and 0.68 * rS <= l['lipR'] <= 0.97 * rS:
            lip_off = (l['lipDx'], l['lipDy'])
        rec = {'appliedR': round(D(applied, (0, 0)), 3)}
        consensus = None
        if tire_clean:
            if lip_off and D(lip_off, tire_clean) > 0.08:
                if D(lip_off, applied) <= 0.08:
                    rec['verdict'] = 'KEEP-APPLIED (LIP confirms applied over TIRE)'
                    bump('KEEP')
                else:
                    rec['verdict'] = 'CONTESTED (TIRE vs LIP)'
                    bump('CONTESTED')
            else:
                consensus = tire_clean
                rec['basis'] = 'TIRE-clean' + ('+LIP' if lip_off else '')
        elif lip_off:
            if D(lip_off, applied) <= 0.10:
                rec['verdict'] = 'KEEP-APPLIED (LIP confirms)'
                bump('KEEP')
            elif D(lip_off, (0, 0)) <= 0.06 and D(applied, (0, 0)) > 0.10:
                consensus = (0.0, 0.0)
                rec['basis'] = 'LIP acquits DATA'
            elif D(lip_off, applied) < D(lip_off, (0, 0)):
                rec['verdict'] = 'KEEP-APPLIED (LIP closer to applied)'
                bump('KEEP')
            else:
                rec['verdict'] = 'CONTESTED (LIP only, far from both)'
                bump('CONTESTED')
        else:
            rec['verdict'] = 'NO-OPINION (keep applied)'
            bump('NO-OPINION')
        if consensus is not None:
            if D(consensus, applied) > 0.05:
                rec['verdict'] = 'OVERRIDE'
                rec['off'] = [round(consensus[0], 1), round(consensus[1], 1)]
                overrides[key] = rec['off']
                bump('OVERRIDE')
            else:
                rec['verdict'] = 'KEEP-APPLIED (consensus ~= applied)'
                bump('KEEP')
        verdicts[key] = rec

json.dump(verdicts, open(os.path.join(OUT, 'verdicts3.json'), 'w'), indent=1)
json.dump(overrides, open(os.path.join(OUT, 'overrides-v3.json'), 'w'), indent=1)
print('counts:', counts)
print('overrides:', len(overrides))
for k in ['f488#0', 'f488#1', 'bentley#0', 'bentley#1', 'zr1xv4e#0', 'zr1xv4e#1', 'r34#0', 'r34#1']:
    print(k, verdicts.get(k))
print(json.dumps(overrides))
