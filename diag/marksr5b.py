import json, os
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26')
DATA = json.load(open(os.path.join(ROOT, 'diag', 'wheels-data.json')))
audit = json.load(open(os.path.join(OUT, 'audit-unit.json')))
lp = json.load(open(os.path.join(OUT, 'lipfit.json')))
def getl(cid, idx):
    if isinstance(lp, dict):
        for k in (f'{cid}#{idx}',):
            if k in lp: return lp[k]
        e = lp.get(cid)
        if isinstance(e, list): return e[idx] if idx < len(e) else None
    return None
CASES = [('venomf5',0),('venomf5',1),('sl65',0),('gto288',0),('gto288',1),('roadster2',0),('roadster2',1),
         ('stagea',1),('nightforge',0),('nightforge',1),('s8',0),('p959',0),('hazardcrx',0),('hazardcrx',1),
         ('stormarc',0),('wagoneer',1),('nitroqueen',2),('mc20',0),('f40',0),('f40',1),('p996',1),
         ('sf90',0),('sf90',1),('callaway',0),('r34',0),('biturbo',1),('amggt',1)]
tiles = []
for cid, idx in CASES:
    e = DATA[cid]; wh = e['w'][idx]
    img = Image.open(os.path.join(ROOT, 'art', 'side', cid + '.webp')).convert('RGBA')
    iw, ih = img.size
    cxS, cyS = wh[0]*iw, wh[1]*ih + wh[3]*ih - wh[2]*iw
    rS = (wh[2]*iw + wh[3]*ih)/2
    au = [w for w in audit['cars'][cid]['wheels'] if w['idx'] == idx][0]
    apx, apy = cxS + au['dxR']*rS, cyS + au['dyR']*rS
    S = 340; sc = S/(2*rS*1.55)
    crop = img.crop((int(cxS-rS*1.55), int(cyS-rS*1.55), int(cxS+rS*1.55), int(cyS+rS*1.55))).resize((S, S), Image.LANCZOS)
    bg = Image.new('RGBA', (S, S+16), (24, 26, 34, 255)); bg.alpha_composite(crop, (0, 16))
    d = ImageDraw.Draw(bg)
    d.text((4, 2), f'{cid}#{idx} applied=({au["dxR"]:+.2f},{au["dyR"]:+.2f})R', fill=(255,255,255))
    def to_px(x, y): return (x-(cxS-rS*1.55))*sc, (y-(cyS-rS*1.55))*sc + 16
    def mark(x, y, r, col):
        d.ellipse([x-r, y-r, x+r, y+r], outline=col, width=2)
        d.line([x-5, y, x+5, y], fill=col, width=2); d.line([x, y-5, x, y+5], fill=col, width=2)
    x, y = to_px(cxS, cyS); mark(x, y, rS*sc, (0, 255, 0))
    x, y = to_px(apx, apy); mark(x, y, rS*sc*0.96, (255, 60, 60))
    l = getl(cid, idx)
    if l and l.get('lipDx') is not None and (l.get('sharp') or 0) >= 1.3:
        x, y = to_px(cxS + l['lipDx'], cyS + l['lipDy']); mark(x, y, (l.get('lipR') or rS*0.8)*sc, (255, 0, 255))
    tiles.append(bg.convert('RGB'))
cols = 5
rows = (len(tiles) + cols - 1)//cols
sheet = Image.new('RGB', (cols*340, rows*356), (10, 10, 12))
for i, t in enumerate(tiles):
    sheet.paste(t, ((i % cols)*340, (i//cols)*356))
sheet.save(os.path.join(OUT, 'sr5-sheet1.jpg'), quality=88)
print('sheet saved', sheet.size, len(tiles), 'tiles')
