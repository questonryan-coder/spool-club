#!/usr/bin/env python3
"""v9813 HERO-GRADE OVERHAUL — micro-angle bake.
For every roster side sprite (96 roster + roadster2-red show sprite = 97),
bake two micro-angle variants derived ONLY from the car's own art:
  art/angle/<id>-f.webp  front-biased (nose end nearer: full height at the
                         nose, far/rear end compressed + slightly smaller,
                         light gradient strengthening toward the nose)
  art/angle/<id>-r.webp  rear-biased (mirror logic)
Method: PIL PERSPECTIVE corner-map warp of the side sprite inside its own
canvas (no pad, no crop of substance — corners move inward), then an
alpha-masked RGB-only luminance gradient (alpha channel restored untouched,
the v9789 lesson). Original sprites are never modified.
Outputs diag/angle-manifest-v9813.json.
"""
import json, os, re, sys
from PIL import Image

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(R, "art", "angle")
os.makedirs(OUT, exist_ok=True)

src = open(os.path.join(R, "cars.js")).read()
ids = re.findall(r'\{id:"([^"]+)"', src)
ids = list(dict.fromkeys(ids))
ids.append("roadster2-red")  # show-only sky sprite, 97th side sprite

def find_coeffs(target, source):
    # solve perspective coeffs mapping source -> target (PIL convention)
    import numpy as np
    matrix = []
    for p1, p2 in zip(source, target):
        matrix.append([p1[0], p1[1], 1, 0, 0, 0, -p2[0] * p1[0], -p2[0] * p1[1]])
        matrix.append([0, 0, 0, p1[0], p1[1], 1, -p2[1] * p1[0], -p2[1] * p1[1]])
    A = np.matrix(matrix, dtype=float)
    B = np.array(target).reshape(8)
    res = np.linalg.solve(A, B)
    return np.array(res).reshape(8)

def warp(img, corners):
    # corners: TL, TR, BR, BL targets for the source corners
    W, H = img.size
    src_corners = [(0, 0), (W, 0), (W, H), (0, H)]
    coeffs = find_coeffs(src_corners, corners)  # PIL maps output->input; invert by swapping
    coeffs = find_coeffs(corners, src_corners)
    return img.transform((W, H), Image.PERSPECTIVE, coeffs, Image.BICUBIC)

def shade(img, near_right, strength=0.10):
    """RGB-only horizontal luminance gradient, alpha untouched."""
    import numpy as np
    arr = np.asarray(img).astype(np.float32)
    W = img.size[0]
    x = np.linspace(0, 1, W, dtype=np.float32)
    if near_right:
        g = 1.0 - strength + 2 * strength * x      # dark far (left) -> light near (right)
    else:
        g = 1.0 + strength - 2 * strength * x
    arr[..., 0] *= g[None, :, None] if False else g[None, :]
    arr[..., 1] *= g[None, :]
    arr[..., 2] *= g[None, :]
    out = Image.fromarray(np.clip(arr, 0, 255).astype("uint8"), "RGBA")
    out.putalpha(img.getchannel("A"))  # alpha restored exactly
    return out

man = {}
for cid in ids:
    p = os.path.join(R, "art", "side", cid + ".webp")
    if not os.path.exists(p):
        print("MISSING SIDE", cid); continue
    im = Image.open(p).convert("RGBA")
    W, H = im.size
    # front-biased: nose = right. Rear (left) edge pulls in + shrinks;
    # nose edge stays near full canvas.
    f_corners = [(W * 0.052, H * 0.030), (W * 0.998, H * 0.002),
                 (W * 0.998, H * 0.998), (W * 0.052, H * 0.970)]
    r_corners = [(W * 0.002, H * 0.002), (W * 0.948, H * 0.030),
                 (W * 0.948, H * 0.970), (W * 0.002, H * 0.998)]
    f = shade(warp(im, f_corners), near_right=True)
    r = shade(warp(im, r_corners), near_right=False)
    f.save(os.path.join(OUT, cid + "-f.webp"), "WEBP", quality=88)
    r.save(os.path.join(OUT, cid + "-r.webp"), "WEBP", quality=88)
    man[cid] = {"w": W, "h": H,
                "f": "art/angle/%s-f.webp" % cid,
                "r": "art/angle/%s-r.webp" % cid,
                "fKB": round(os.path.getsize(os.path.join(OUT, cid + "-f.webp")) / 1024),
                "rKB": round(os.path.getsize(os.path.join(OUT, cid + "-r.webp")) / 1024)}
print("baked", len(man), "cars x2 variants")
tot = sum(v["fKB"] + v["rKB"] for v in man.values())
print("total angle KB:", tot)
json.dump(man, open(os.path.join(R, "diag", "angle-manifest-v9813.json"), "w"), indent=1)
