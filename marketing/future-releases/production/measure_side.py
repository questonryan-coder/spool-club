#!/usr/bin/env python3
"""Slate production: orientation/ground-line measurement of a banked side sprite.

Usage: measure_side.py <sprite.webp> [evidence_out.png]

Method (adapted from marketing/orientation-audit-2026-12-26.md to studio
plates): the sill line is the modal bottom row of the body between the
wheels; below the sill the only opaque masses are the tires (or the class's
contact gear). Each below-sill blob is measured: width (tire diameter),
contact row (its bottom). GROUND-LINE LAW: all contact rows agree within
6 px and sit at the content bottom. Front/rear diameters agree within ~8%
unless the design staggers them (drag slicks — judged in class, by eye).
Numbers never convict alone: the evidence sheet (white + mid-grey race-size
composites — the #106 shadow-smudge test — plus 1:1 crops of each blob)
is eyeballed for every car.
"""
import sys, json
import numpy as np
from PIL import Image

def main():
    path = sys.argv[1]
    ev = sys.argv[2] if len(sys.argv) > 2 else None
    im = Image.open(path).convert('RGBA')
    W, H = im.size
    a = np.asarray(im)[..., 3] >= 128
    bb = Image.fromarray((a * 255).astype('uint8')).getbbox()
    x0, y0, x1, y1 = bb
    cw_ = x1 - x0
    # bottom profile, 48 bands
    prof = []
    for i in range(48):
        bx0 = x0 + i * cw_ // 48; bx1 = x0 + (i + 1) * cw_ // 48
        rows = np.where(a[:, bx0:bx1].any(axis=1))[0]
        prof.append(int(rows.max()) if len(rows) else None)
    # sill line: mode of bottom rows in the middle third (between the wheels)
    mid = [p for p in prof[16:32] if p is not None]
    sill = max(set(mid), key=mid.count) if mid else None
    blobs = []
    if sill is not None:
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
        for (rx0, rx1) in merged:
            sub = below[:, rx0:rx1]
            ys, xs = np.where(sub)
            if len(ys) == 0: continue
            blobs.append({'x': [int(xs.min() + rx0), int(xs.max() + rx0)],
                          'contact_row': int(ys.max()),
                          'width': int(xs.max() - xs.min() + 1),
                          'depth_below_sill': int(ys.max() - sill)})
    contacts = [b['contact_row'] for b in blobs]
    out = {'file': path, 'canvas': [W, H], 'content_bbox': list(bb),
           'sill_row': sill, 'contact_blobs': blobs,
           'contact_spread_px': (max(contacts) - min(contacts)) if len(contacts) >= 2 else None,
           'content_bottom': int(y1 - 1),
           'bottom_profile48': prof}
    print(json.dumps(out, indent=1))
    if ev:
        race = im.copy(); race.thumbnail((1100, 400))
        top = Image.new('RGB', (1120, race.height + 20), (255, 255, 255)); top.paste(race, (10, 10), race)
        midg = Image.new('RGB', (1120, race.height + 20), (128, 128, 128)); midg.paste(race, (10, 10), race)
        crops = Image.new('RGB', (1120, 320), (240, 240, 240)); cx = 10
        for b in blobs[:4]:
            crop = im.crop((max(0, b['x'][0] - 20), max(0, sill - 140 if sill else 0),
                            min(W, b['x'][1] + 20), H))
            crop.thumbnail((520, 300)); crops.paste(crop, (cx, 10), crop); cx += 540
        sheet = Image.new('RGB', (1120, top.height + midg.height + 320), (255, 255, 255))
        sheet.paste(top, (0, 0)); sheet.paste(midg, (0, top.height)); sheet.paste(crops, (0, top.height + midg.height))
        sheet.save(ev)
        print(f"evidence: {ev}")

if __name__ == '__main__':
    main()
