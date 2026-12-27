#!/usr/bin/env python3
"""Raincheck r2 shadow repair (the #106 pattern): zero alpha below sill+10
outside the wheel-blob x-ranges (expanded 40 px), on sprite + master.
Reports changed pixel counts; geometry (bbox, tyre bottoms) must not move."""
import sys
import numpy as np
from PIL import Image

def repair(path, out, fmt):
    im = Image.open(path).convert('RGBA')
    arr = np.asarray(im).copy()
    a = arr[..., 3] >= 128
    W, H = im.size
    bb = Image.fromarray((a * 255).astype('uint8')).getbbox()
    x0, y0, x1, y1 = bb
    cw = x1 - x0
    prof = []
    for i in range(48):
        bx0 = x0 + i * cw // 48; bx1 = x0 + (i + 1) * cw // 48
        rows = np.where(a[:, bx0:bx1].any(axis=1))[0]
        prof.append(int(rows.max()) if len(rows) else None)
    mid = [p for p in prof[16:32] if p is not None]
    sill = max(set(mid), key=mid.count)
    below = a.copy(); below[:sill + 8, :] = False
    colmass = below.sum(axis=0)
    runs, inrun = [], False
    for x in range(W):
        if colmass[x] > 4 and not inrun: start, inrun = x, True
        elif colmass[x] <= 4 and inrun: runs.append((start, x)); inrun = False
    if inrun: runs.append((start, W))
    merged = []
    for r in runs:
        if r[1] - r[0] < 12: continue
        if merged and r[0] - merged[-1][1] < 60: merged[-1] = (merged[-1][0], r[1])
        else: merged.append(list(r))
    keep = np.zeros(W, bool)
    for (rx0, rx1) in merged:
        keep[max(0, rx0 - 40):min(W, rx1 + 40)] = True
    zone = np.zeros_like(a)
    zone[sill + 10:, :] = True
    zone[:, keep] = False
    kill = zone & (arr[..., 3] > 0)
    n = int(kill.sum())
    arr[..., 3][kill] = 0
    out_im = Image.fromarray(arr)
    if fmt == 'WEBP':
        out_im.save(out, 'WEBP', quality=92, method=6)
    else:
        out_im.save(out)
    bb2 = Image.open(out).getchannel('A').getbbox()
    print(f"{path}: sill {sill}, wheel ranges {merged}, alpha zeroed {n} px, bbox {bb} -> {bb2}")

repair(sys.argv[1], sys.argv[1], 'WEBP')
repair(sys.argv[2], sys.argv[2], 'PNG')
