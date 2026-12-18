#!/usr/bin/env python3
"""v9813 3D MODEL PREP — extract loft data from a car's OWN Spool art.
Reads art/side/<id>.webp (+ front art for a nose-height hint), wheels.js
DATA for wheel geometry, and writes diag/model-data/<id>.json:
stations (top/bottom/glass-top profile in meters), wheels, body color.
Nothing is traced from external models — profiles come from the game's
own sprites only.
Usage: model-prep.py <id> [id...]
"""
import json, os, re, sys
import numpy as np
from PIL import Image

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(R, "diag", "model-data")
os.makedirs(OUT, exist_ok=True)

cars_src = open(os.path.join(R, "cars.js")).read()
CARS = {}
for m in re.finditer(r'\{id:"([^"]+)"(.*?)\}', cars_src, re.S):
    CARS[m.group(1)] = m.group(2)
wheels_src = open(os.path.join(R, "wheels.js")).read()
WDATA = {}
for m in re.finditer(r'"([a-z0-9]+)":\{"d":"(\w+)","w":\[((?:\[[^\]]*\],?\s*)+)\]\}', wheels_src):
    raw = m.group(3).strip()
    ws = []
    if raw:
        for tup in re.findall(r'\[([^\]]+)\]', raw):
            ws.append([float(x) for x in tup.split(",")])
    WDATA[m.group(1)] = {"d": m.group(2), "w": ws}

def length_for(cid):
    body = CARS.get(cid, "")
    if '"cls":"rocket"' in body or "stream:true" in body: return 8.6
    if "bike:true" in body: return 2.75
    if '"cls":"kart"' in body or "kart" in cid: return 1.95
    if '"cls":"rig"' in body or '"cls":"truck"' in body: return 6.8
    if '"cls":"topfuel"' in body: return 7.6
    if '"cls":"formula"' in body: return 5.1
    if '"cls":"boat"' in body: return 7.2
    if '"cls":"train"' in body: return 9.5
    return 4.55

for cid in sys.argv[1:]:
    side_path = os.path.join(R, "art", "side", cid + ".webp")
    im = Image.open(side_path).convert("RGBA")
    W, H = im.size
    arr = np.asarray(im)
    alpha = arr[..., 3]
    ys, xs = np.where(alpha > 24)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    bw, bh = x1 - x0 + 1, y1 - y0 + 1
    L = length_for(cid)
    scale = L / bw  # meters per px
    ground_y = y1  # bbox bottom = ground contact
    N = 33
    stations = []
    rgb = arr[..., :3].astype(np.float32)
    for i in range(N):
        cx = int(x0 + (i + 0.5) * bw / N)
        col = alpha[:, max(0, cx - 3):cx + 4]
        colmax = col.max(axis=1)
        rows = np.where(colmax > 24)[0]
        if len(rows) == 0:
            stations.append(None); continue
        top_px, bot_px = rows.min(), rows.max()
        # glass: dark low-saturation opaque pixels in the upper body
        sub = rgb[:, max(0, cx - 3):cx + 4, :]
        suba = alpha[:, max(0, cx - 3):cx + 4]
        mx = sub.max(axis=2); mn = sub.min(axis=2)
        glassmask = (suba > 24) & (mx < 95) & ((mx - mn) < 42)
        grows = np.where(glassmask.any(axis=1))[0]
        gtop = None
        if len(grows):
            cand = grows.min()
            # glass must sit in the upper 62% of the body column
            if cand < top_px + 0.62 * (bot_px - top_px):
                gtop = (ground_y - cand) * scale
        stations.append({
            "x": round(((cx - (x0 + x1) / 2)) * scale, 3),
            "top": round((ground_y - top_px) * scale, 3),
            "bot": round((ground_y - bot_px) * scale, 3),
            "glass": (round(gtop, 3) if gtop is not None else None),
        })
    # fill gaps by interpolation
    idxs = [i for i, s in enumerate(stations) if s]
    for i, s in enumerate(stations):
        if s is None:
            lo = max([j for j in idxs if j < i], default=idxs[0])
            hi = min([j for j in idxs if j > i], default=idxs[-1])
            a, b = stations[lo], stations[hi]
            t = 0 if hi == lo else (i - lo) / (hi - lo)
            stations[i] = {"x": round(a["x"] * (1 - t) + b["x"] * t, 3),
                           "top": round(a["top"] * (1 - t) + b["top"] * t, 3),
                           "bot": round(a["bot"] * (1 - t) + b["bot"] * t, 3),
                           "glass": None}
    # body color: median of the DOMINANT saturated color cluster (a plain
    # median washes out — glow/dust pixels drag it toward tan)
    op = alpha > 200
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    sel = op & (sat > 60)
    if sel.sum() < 200: sel = op
    px = rgb[sel]
    q = (px // 48).astype(int)
    keys, counts = np.unique(q, axis=0, return_counts=True)
    dom = keys[counts.argmax()]
    near = (np.abs(q - dom).sum(axis=1) <= 1)
    med = np.median(px[near], axis=0) / 255.0
    # wheels from wheels.js DATA (fractions of the full image)
    wheels = []
    wd = WDATA.get(cid, {"w": []})
    for wh in wd["w"]:
        cx_px = wh[0] * W; cy_px = wh[1] * H
        r_px = wh[2] * W
        wheels.append({
            "x": round((cx_px - (x0 + x1) / 2) * scale, 3),
            "z": round((ground_y - cy_px) * scale, 3),
            "r": round(r_px * scale, 3),
        })
    data = {"id": cid, "L": L, "stations": stations,
            "wheels": wheels, "color": [round(float(c), 3) for c in med],
            "drive": wd.get("d", "rwd")}
    json.dump(data, open(os.path.join(OUT, cid + ".json"), "w"), indent=1)
    print(cid, "L", L, "color", data["color"], "wheels", len(wheels),
          "top range", min(s["top"] for s in stations), max(s["top"] for s in stations))
