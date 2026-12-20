#!/usr/bin/env python3
"""Whole-crew poster v5 — CAR MEET, 9:16 portrait (owner, Dec 19 2026:
"Go 9/16 and think car meet, fit in lots of vehicles").

1440x2560 phone poster. The 8 crew figures from v3 stand unchanged in
front on the main gold ground line — same order (K between Queston and
Nealon, no KONG), same bible heights, ft/in labels — at ONE true-scale
constant for the whole frame: 170 px/m.

Behind and above them, a night car meet: seven staggered parked rows
receding upward, each row on its own stepped baseline (higher = further
back), every car the game's own side-profile cutout (art/cut/<id>.webp)
scaled by its REAL LENGTH from physics.js DIMS at the same 170 px/m —
no car shrunk, no crew shrunk; depth comes only from the stepped
baselines and a per-row darkening/cooling grade. Tall machines ride the
front rows (a monster truck behind the crew, towering over the rows
behind it, as at a real meet); low silhouettes take the back rows so
nothing is buried. 18 distinct machines, no duplicates, nothing
clipped.

The long streamliners/dragsters (Nitro Monster 10.1 m, the Needles
16.5-26 m) cannot stand in an 8.5 m-wide frame at true scale and are
honestly absent; the fleet tops out at the Raptor (5.89 m).
"""
from PIL import Image, ImageDraw, ImageFont
import numpy as np

ROOT = "/home/hatch/workspace/spool-club-v9845"
PPM = 170
W, H = 1440, 2560
GROUND = 2300  # crew ground line

CREW = [  # name, matte, height m, ft/in label — v3 order and values
    ("MIA",       "mia-fullbody.png",     1.68, "5'6\""),
    ("DEX",       "dex-fullbody.png",     1.76, "5'9\""),
    ("ZEKE",      "zeke-fullbody.png",    1.78, "5'10\""),
    ("RICKY",     "ricky-fullbody.png",   1.80, "5'11\""),
    ("THE KEEPER", "keeper-fullbody.png", 2.03, "6'8\""),
    ("QUESTON",   "queston-fullbody.png", 1.88, "6'2\""),
    ("K",         "k-fullbody.png",       1.52, "5'0\""),
    ("NEALON",    "nealon-fullbody.png",  1.83, "6'0\""),
]

# Meet rows, BACK to FRONT. (baseline y, grade (r,g,b multipliers),
# [(car id, DIMS len m, x), ...]) — big cars first within a row, small
# oddballs pasted last (parked in the gaps, in front within the row).
ROWS = [
    (690,  (0.50, 0.56, 0.73), [("vector", 4.37, 20), ("z32", 4.31, 688)]),
    (907,  (0.56, 0.61, 0.77), [("saleens7tt", 4.77, 18), ("f40", 4.36, 672)]),
    (1123, (0.62, 0.67, 0.81), [("r34", 4.60, 22), ("rx7", 4.29, 690),
                                ("mowmonster", 2.40, 800)]),
    (1340, (0.68, 0.72, 0.85), [("m4", 4.79, 10), ("bentley", 4.85, 605)]),
    (1557, (0.74, 0.78, 0.89), [("fordgt", 4.76, 16), ("p1", 4.58, 655),
                                ("jetkart", 2.00, 840)]),
    (1773, (0.81, 0.84, 0.93), [("raptor", 5.89, 6), ("supra", 4.52, 662),
                                ("superkart", 1.90, 1060)]),
    (1990, (0.88, 0.90, 0.96), [("crushking", 5.20, 10), ("rs6", 4.98, 588),
                                ("stoolracer", 1.60, 905)]),
]

canvas = Image.new('RGB', (W, H), (7, 10, 22))
d = ImageDraw.Draw(canvas, 'RGBA')
# one soft radial glow behind the crew — a true gradient (per-pixel
# falloff), so no ellipse edge can ever show
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
_dist = np.sqrt(((_xx - W / 2) / 680) ** 2 + ((_yy - 2120) / 430) ** 2)
_glow = np.clip(1 - _dist, 0, 1) ** 2
_base = np.asarray(canvas).astype(np.float32)
_tint = np.array([17, 23, 42], dtype=np.float32)
_base = _base * (1 - _glow[..., None]) + _tint * _glow[..., None]
canvas = Image.fromarray(_base.astype(np.uint8), 'RGB')
d = ImageDraw.Draw(canvas, 'RGBA')


def load_cut(path):
    im = Image.open(path).convert("RGBA")
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 40)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def grade(im, g):
    arr = np.asarray(im).astype(np.float32)
    arr[..., 0] *= g[0]
    arr[..., 1] *= g[1]
    arr[..., 2] *= g[2]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")


# ---- the meet, back rows first ------------------------------------------
car_report = []
for baseline, g, cars in ROWS:
    d.line([(26, baseline), (W - 26, baseline)], fill=(52, 62, 88), width=3)
    for cid, len_m, x in cars:
        im = load_cut(f"{ROOT}/art/cut/{cid}.webp")
        tw = round(len_m * PPM)
        im = im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS)
        im = grade(im, g)
        canvas.paste(im, (x, baseline - im.height), im)
        car_report.append((cid, len_m, tw, im.height, x, baseline))
        assert x >= 0 and x + tw <= W, f"{cid} clipped: x {x}..{x + tw}"

# ---- the crew, in front, unchanged ---------------------------------------
figs, total_w = [], 0
for name, fn, h, ft in CREW:
    im = Image.open(f'{ROOT}/art/crew-fullbody/{fn}').convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    th = round(h * PPM)
    im = im.resize((round(im.width * th / im.height), th), Image.LANCZOS)
    figs.append((name, h, ft, im))
    total_w += im.width
gap = (1300 - total_w) // (len(figs) - 1)  # spread the crew across the frame
total_w += gap * (len(figs) - 1)
x = (W - total_w) // 2
centres = []
for name, h, ft, im in figs:
    canvas.paste(im, (x, GROUND - im.height), im)
    centres.append((name, ft, x + im.width // 2))
    print(f"crew {name}: target {round(h * PPM)} px, pasted {im.height} px "
          f"({im.height / PPM:.3f} m), centre x {x + im.width // 2}")
    x += im.width + gap

d = ImageDraw.Draw(canvas, 'RGBA')
d.line([(30, GROUND), (W - 30, GROUND)], fill=(255, 210, 63), width=4)


def font(sz):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', sz)


d.text((W // 2, 48), 'SPOOL CLUB — CAR MEET', font=font(96),
       fill=(255, 210, 63), anchor='ma')
for name, ft, cx in centres:
    d.text((cx, GROUND + 24), name, font=font(25), fill=(230, 236, 245), anchor='ma')
    d.text((cx, GROUND + 60), ft, font=font(23), fill=(120, 200, 235), anchor='ma')
d.text((W // 2, H - 42), 'TRUE SCALE — EVERY FIGURE', font=font(25),
       fill=(150, 165, 190), anchor='ma')

out = f'{ROOT}/marketing/proof-v9859/whole-crew-poster-v5-meet.png'
canvas.save(out)
print('saved', out, canvas.size)
print(f"cars placed: {len(car_report)}")
for cid, len_m, tw, th, x, base in car_report:
    print(f"  {cid}: DIMS {len_m} m -> {tw} px wide, {th} px tall "
          f"({th / PPM:.2f} m drawn), x {x}..{x + tw}, baseline {base}")
