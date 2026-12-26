#!/usr/bin/env python3
"""Pilot post-process: align an image-model repaint onto the original sprite's
canvas and graft the ORIGINAL alpha channel, so silhouette + wheel crosshairs
are pixel-identical to the shipping sprite. Usage:
  repaint_composite.py <original.webp> <repaint.img> <out.webp>
Prints alignment + wheel-pin verification when wheel pins are supplied via env
PINS='cx1,cy1,cx2,cy2' (normalized, from wheels.js)."""
import sys, json
import numpy as np
from PIL import Image

orig_path, rep_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
orig = Image.open(orig_path).convert('RGBA')
W, H = orig.size
oa = np.asarray(orig.split()[3])
obbox = Image.fromarray(oa).getbbox()  # (l, u, r, d) of original subject

rep = Image.open(rep_path).convert('RGB')
if rep.size != (W, H):
    rep = rep.resize((W, H), Image.LANCZOS)
ra = np.asarray(rep).astype(int)
# subject mask: distance from the background colour sampled at the corners
bg = np.median(np.concatenate([ra[:8, :8].reshape(-1, 3), ra[:8, -8:].reshape(-1, 3),
                               ra[-8:, :8].reshape(-1, 3), ra[-8:, -8:].reshape(-1, 3)]), axis=0)
dist = np.abs(ra - bg).sum(axis=2)
mask = (dist > 60).astype(np.uint8) * 255
rbbox = Image.fromarray(mask).getbbox()
print('orig bbox', obbox, 'repaint bbox', rbbox)

# affine warp: repaint bbox -> orig bbox (scale + translate, PIL affine inverse map)
sx = (obbox[2] - obbox[0]) / (rbbox[2] - rbbox[0])
sy = (obbox[3] - obbox[1]) / (rbbox[3] - rbbox[1])
# build warped by resizing the cropped repaint subject region to the orig bbox size and pasting
crop = rep.crop(rbbox).resize((obbox[2] - obbox[0], obbox[3] - obbox[1]), Image.LANCZOS)
canvas = Image.new('RGB', (W, H), tuple(int(x) for x in bg))
canvas.paste(crop, (obbox[0], obbox[1]))
out = canvas.convert('RGBA')
out.putalpha(Image.fromarray(oa))
out.save(out_path, 'WEBP', quality=90, method=6)
print('saved', out_path, out.size)

# optional wheel-pin check: strong-blue ring pixels centroid near each pin
import os
pins = os.environ.get('PINS')
if pins:
    p = [float(x) for x in pins.split(',')]
    arr = np.asarray(out).astype(int)
    for i in range(0, len(p), 2):
        cx, cy = p[i] * W, p[i + 1] * H
        x0, x1 = int(cx - 0.11 * W), int(cx + 0.11 * W)
        y0, y1 = int(cy - 0.30 * H), int(cy + 0.30 * H)
        win = arr[max(y0, 0):y1, max(x0, 0):x1]
        blue = (win[:, :, 2] > 110) & (win[:, :, 2] - win[:, :, 0] > 45) & (win[:, :, 2] - win[:, :, 1] > 25)
        ys, xs = np.nonzero(blue)
        if len(xs) > 50:
            gx, gy = xs.mean() + max(x0, 0), ys.mean() + max(y0, 0)
            print(f'pin {i//2}: expected ({cx:.0f},{cy:.0f}) blue-ring centroid ({gx:.0f},{gy:.0f}) delta ({gx-cx:+.0f},{gy-cy:+.0f}) n={len(xs)}')
        else:
            print(f'pin {i//2}: too few blue pixels ({len(xs)}) — inspect visually')
