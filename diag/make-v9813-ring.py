#!/usr/bin/env python3
"""v9813 SHOWROOM 360 RING BAKE (v2 — single-image morph, zero ghosting).
Cross-blending front/side/rear art double-exposes the wheels (the angles
are 3/4 views with unrelated silhouettes), so the ring is built from
SINGLE-IMAGE morphs instead: each frame is one real angle of the car,
resized toward the next anchor's proportions (width/height lerp) on one
shared canvas + ground line. The showroom's own boundary crossfade does
the final smoothing. Identity is always one real rendered angle of the
car — no blended or generated views.
Anchors around the turn: front(0), side(3), rear(6), rear-mirror(8),
side-mirror(11), front-mirror(14), wrap to front(16).
Outputs art/ring/<id>-00..15.webp + diag/ring-manifest-v9813.json.
"""
import json, os, re, sys
import numpy as np
from PIL import Image

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(R, "art", "ring")
os.makedirs(OUT, exist_ok=True)
CW, CH, GY, TH, MW = 900, 378, 364, 312, 864

src = open(os.path.join(R, "cars.js")).read()
ids = list(dict.fromkeys(re.findall(r'\{id:"([^"]+)"', src)))

def norm(im):
    a = np.asarray(im.getchannel("A"))
    ys, xs = np.where(a > 24)
    if len(xs) == 0: return (None, 0, 0)
    crop = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    sc = min(TH / crop.size[1], MW / crop.size[0])
    w = max(1, round(crop.size[0] * sc)); h = max(1, round(crop.size[1] * sc))
    return (crop.resize((w, h), Image.LANCZOS), w, h)

def frame(anchor, tw, th):
    img = anchor[0].resize((max(1, tw), max(1, th)), Image.LANCZOS)
    canvas = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    canvas.alpha_composite(img, ((CW - tw) // 2, GY - th))
    return canvas

man = {}
only = sys.argv[1:] or None
for cid in ids:
    if only and cid not in only: continue
    try:
        front = norm(Image.open(os.path.join(R, "art", "front", cid + ".webp")).convert("RGBA"))
        side = norm(Image.open(os.path.join(R, "art", "side", cid + ".webp")).convert("RGBA"))
        rear = norm(Image.open(os.path.join(R, "art", "rear", cid + ".webp")).convert("RGBA"))
    except Exception as e:
        print("SKIP", cid, e); continue
    def flip(n):
        return (n[0].transpose(Image.FLIP_LEFT_RIGHT), n[1], n[2]) if n[0] is not None else n
    anchors = [(0, front), (3, side), (6, rear), (8, flip(rear)),
               (11, flip(side)), (14, flip(front)), (16, front)]
    kb = 0
    for ai in range(len(anchors) - 1):
        f0, A = anchors[ai]; f1, B = anchors[ai + 1]
        for fi in range(f0, f1):
            t = (fi - f0) / max(1, (f1 - f0))
            tw = round(A[1] * (1 - t) + B[1] * t); th = round(A[2] * (1 - t) + B[2] * t)
            fp = os.path.join(OUT, "%s-%02d.webp" % (cid, fi))
            frame(A, tw, th).save(fp, "WEBP", quality=78)
            kb += os.path.getsize(fp)
    man[cid] = {"frames": 16, "KB": round(kb / 1024)}
    if only: print(cid, "ring KB:", round(kb / 1024))
print("rings baked:", len(man), "total KB:", sum(v["KB"] for v in man.values()))
json.dump(man, open(os.path.join(R, "diag", "ring-manifest-v9813.json"), "w"), indent=1)
