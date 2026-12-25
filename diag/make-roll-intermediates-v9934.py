#!/usr/bin/env python3
"""v9934 Orbital Roadster attract roll — intermediate pose bake.

The v9765/v9911 bake shipped 12 anchor poses (30 deg steps). Played back at
a constant rate over the 3.04 s roll window that is a ~4 fps slideshow.
This bake derives the 24 intermediate poses (10 deg steps) FROM THE ANCHOR
FRAMES THEMSELVES, using the same transforms the original bake used:
  - vertical squash around the pose bbox centre, ratio |cos(t)|/|cos(src)|
  - relative brightness between the anchor brightness table values
  - roof / underside passes blended in near 90 / 270 deg, weighted by
    proximity (the anchor at 90 is the roof pass, at 270 the underside pan)
Anchors roll-00..11.webp are NOT touched (byte-identical; the suite's art
pins read them). Output: art/attract/roll/roll-aNNN.webp, 1455x360, q88.
Attract-only art. No gameplay sprite is touched.
"""
import os
from PIL import Image, ImageEnhance, ImageChops

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ROLL = os.path.join(R, 'art', 'attract', 'roll')

anchors = {}
for i in range(12):
    anchors[i * 30] = Image.open(os.path.join(ROLL, 'roll-%02d.webp' % i)).convert('RGBA')
W, H = anchors[0].size

# anchor brightness table from diag/make-v9765-art.py FRAMES (roof=1.00;
# underside handled by blend, no brightness entry)
BRIGHT = {0: 1.00, 30: 0.95, 60: 0.86, 90: 1.00, 120: 0.86, 150: 0.95,
          180: 1.00, 210: 0.90, 240: 0.74, 300: 0.86, 330: 0.96, 360: 1.00}

def bright_at(t):
    ks = sorted(BRIGHT)
    for a, b in zip(ks, ks[1:]):
        if a <= t <= b:
            return BRIGHT[a] + (BRIGHT[b] - BRIGHT[a]) * (t - a) / (b - a)
    return 1.00

def vscale(im, sy):
    """Vertical squash around the image's own alpha-bbox centre (the same
    pivot law as the original bake, applied relatively)."""
    bb = im.getbbox()
    x0, y0, x1, y1 = bb
    crop = im.crop(bb)
    nh = max(8, int(round((y1 - y0) * sy)))
    crop = crop.resize((x1 - x0, nh), Image.LANCZOS)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cy = (y0 + y1) / 2.0
    out.paste(crop, (x0, int(round(cy - nh / 2.0))), crop)
    return out

def shade(im, rel):
    """Relative brightness on RGB only; alpha restored untouched (the
    v9765 haze-box lesson)."""
    if abs(rel - 1.0) < 0.005:
        return im
    a = im.split()[3]
    rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(rel)
    out = rgb.convert('RGBA')
    out.putalpha(a)
    return out

def blend_over(pose, layer, w):
    """Composite `layer` (an anchor frame) over `pose`, the layer resized to
    the pose's bbox and its alpha scaled by w."""
    pb = pose.getbbox()
    lb = layer.getbbox()
    lc = layer.crop(lb).resize((pb[2] - pb[0], pb[3] - pb[1]), Image.LANCZOS)
    la = lc.split()[3].point(lambda v: int(v * w))
    lc.putalpha(la)
    out = pose.copy()
    out.alpha_composite(lc, (pb[0], pb[1]))
    return out

import math
def cosr(t, src):
    return abs(math.cos(math.radians(t))) / abs(math.cos(math.radians(src)))

# theta -> (source anchor angle, blend layer angle or None, blend weight)
PLAN = {
    10: (0, None, 0), 20: (0, None, 0),
    40: (30, None, 0), 50: (30, None, 0),
    70: (60, 90, 0.333), 80: (60, 90, 0.667),
    100: (120, 90, 0.667), 110: (120, 90, 0.333),
    130: (150, None, 0), 140: (150, None, 0),
    160: (180, None, 0), 170: (180, None, 0),
    190: (180, None, 0), 200: (180, None, 0),
    220: (210, None, 0), 230: (210, None, 0),
    250: (240, 270, 0.333), 260: (240, 270, 0.667),
    280: (300, 270, 0.667), 290: (300, 270, 0.333),
    310: (330, None, 0), 320: (330, None, 0),
    340: (0, None, 0), 350: (0, None, 0),
}
# brightness skipped where a blend layer carries the light (under sectors)
NOBRIGHT = {250, 260, 280, 290}

sheet = Image.new('RGBA', (W // 2, (H // 2) * 36), (10, 12, 20, 255))
order = []
for t in range(0, 360, 10):
    if t % 30 == 0:
        im = anchors[t]
    else:
        src, blend, w = PLAN[t]
        im = vscale(anchors[src], cosr(t, src))
        if t not in NOBRIGHT:
            im = shade(im, bright_at(t) / BRIGHT[src])
        if blend is not None:
            im = blend_over(im, anchors[blend], w)
        out = os.path.join(ROLL, 'roll-a%03d.webp' % t)
        im.save(out, 'WEBP', quality=88)
        print('roll-a%03d' % t, 'src', src, 'sy %.3f' % cosr(t, src),
              'blend', blend, w, os.path.getsize(out))
    order.append(im)
    thumb = im.resize((W // 2, H // 2), Image.LANCZOS)
    sheet.alpha_composite(thumb, (0, (H // 2) * (len(order) - 1)))
sheet.convert('RGB').save('/tmp/roll36-sheet.png')
print('sheet /tmp/roll36-sheet.png', sheet.size)
