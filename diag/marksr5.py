import json, os
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26')
DATA = json.load(open(os.path.join(ROOT, 'diag', 'wheels-data.json')))
audit = json.load(open(os.path.join(OUT, 'audit-unit.json')))
c4 = json.load(open(os.path.join(OUT, 'centres4.json')))
ba = json.load(open(os.path.join(OUT, 'bottomarc.json')))
lp = json.load(open(os.path.join(OUT, 'lipfit.json')))
def get(d, cid, idx):
    if isinstance(d, dict):
        for k in (f'{cid}#{idx}', f'{cid}:{idx}'):
            if k in d: return d[k]
        e = d.get(cid)
        if isinstance(e, list): return e[idx] if idx < len(e) else None
        if isinstance(e, dict): return e.get(str(idx))
    return None
CASES = [('biturbo',0),('biturbo',1),('amggt',0),('r34',1),('wagoneer',0),('stormarc',0),('hazardcrx',0),('sf90',1)]
for cid, idx in CASES:
    e = DATA[cid]; wh = e['w'][idx]
    img = Image.open(os.path.join(ROOT, 'art', 'side', cid + '.webp')).convert('RGBA')
    iw, ih = img.size
    cxS, cyS = wh[0]*iw, wh[1]*ih + wh[3]*ih - wh[2]*iw
    rS = (wh[2]*iw + wh[3]*ih)/2
    au = [w for w in audit['cars'][cid]['wheels'] if w['idx'] == idx][0]
    apx, apy = cxS + au['dxR']*rS, cyS + au['dyR']*rS
    S = int(rS*3.4); sc = S/(2*rS*1.7)
    crop = img.crop((int(cxS-rS*1.7), int(cyS-rS*1.7), int(cxS+rS*1.7), int(cyS+rS*1.7))).resize((S, S), Image.LANCZOS)
    bg = Image.new('RGBA', (S, S), (24, 26, 34, 255)); bg.alpha_composite(crop)
    d = ImageDraw.Draw(bg)
    def mark(x, y, r, col, label):
        d.ellipse([x-r, y-r, x+r, y+r], outline=col, width=2)
        d.line([x-6, y, x+6, y], fill=col, width=2); d.line([x, y-6, x, y+6], fill=col, width=2)
        d.text((x+8, y-14), label, fill=col)
    def to_px(x, y): return (x-(cxS-rS*1.7))*sc, (y-(cyS-rS*1.7))*sc
    x, y = to_px(cxS, cyS); mark(x, y, rS*sc, (0, 255, 0), 'DATA')
    x, y = to_px(apx, apy); mark(x, y, rS*sc*0.97, (255, 60, 60), 'APPLIED')
    t = get(c4, cid, idx)
    if t and t.get('fitDx') is not None:
        x, y = to_px(cxS + t['fitDx'], cyS + t['fitDy']); mark(x, y, (t.get('fitR') or rS)*sc, (0, 220, 255), 'TIRE')
    b = get(ba, cid, idx)
    if b and b.get('botDx') is not None:
        x, y = to_px(cxS + b['botDx'], cyS + b['botDy']); mark(x, y, 10, (255, 255, 0), 'BOTTOM')
    l = get(lp, cid, idx)
    if l and l.get('lipDx') is not None:
        x, y = to_px(cxS + l['lipDx'], cyS + l['lipDy']); mark(x, y, (l.get('lipR') or rS*0.8)*sc, (255, 0, 255), 'LIP')
    bg.convert('RGB').save(os.path.join(OUT, f'markSR5-{cid}-{idx}.png'))
    print(cid, idx, 'rS=%.0f' % rS, 'applied=(%.0f,%.0f)' % (au['dxR']*rS, au['dyR']*rS),
          'tire=', None if not t else (round(t.get('fitDx',0)), round(t.get('fitDy',0)), round(t.get('fitR') or 0)),
          'lip=', None if not l else (round(l.get('lipDx',0)), round(l.get('lipDy',0)), round(l.get('lipR') or 0), round(l.get('sharp') or 0, 2)))
