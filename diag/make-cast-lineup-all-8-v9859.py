#!/usr/bin/env python3
"""All-8-characters TRUE-SCALE LINEUP (owner request, Dec 19, 2026).

One shared ground line, eight figures at ONE px-per-metre constant, ordered
tallest -> shortest: Queston 1.88, Nealon 1.83, Ricky 1.80, Zeke 1.78,
Dex 1.76, KONG 1.70 (the gorilla, credits form — silverback height only),
Mia 1.68, K 1.52 (human; her figure was generated in the crew style and
isnet-matted — diag/make-k-fullbody-v9859.py).

House language follows diag/make-scale-poster-all-v9851.py: near-black navy
BG, gold ground line, name (white bold) + height (grey) under each figure.
Minimal title only: "THE CAST — TRUE SCALE".

EXACTNESS: each matte is cropped to its alpha>40 bbox (no pad), then scaled
so the bbox height is round(metres * S) px. After compositing, the script
re-opens the saved PNG and re-measures every figure inside its own cell
(topmost/bottommost non-BG pixel above the ground line) and prints
measured vs target.

Output: marketing/proof-v9859/cast-lineup-all-8.png (2560x1440)
"""
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "marketing" / "proof-v9859" / "cast-lineup-all-8.png"

BG = (5, 7, 13)
GOLD = (245, 184, 65)
WHITE = (240, 244, 250)
GREY = (147, 165, 196)

CAST = [  # label, height m, matte file — tallest -> shortest
    ("QUESTON", 1.88, "queston-fullbody.png"),
    ("NEALON",  1.83, "nealon-fullbody.png"),
    ("RICKY",   1.80, "ricky-fullbody.png"),
    ("ZEKE",    1.78, "zeke-fullbody.png"),
    ("DEX",     1.76, "dex-fullbody.png"),
    ("KONG",    1.70, "kong-fullbody.png"),
    ("MIA",     1.68, "mia-fullbody.png"),
    ("K",       1.52, "k-fullbody.png"),
]

W, H = 2560, 1440
MX = 56                      # side margin
TITLE_H = 108                # title band
GROUND_Y = H - 168           # the shared ground line
MAXFIG_H = GROUND_Y - TITLE_H - 26

def font(size, bold=True):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

def load_bbox(fn):
    """Matte cropped to its exact alpha>40 bbox (the figure's true extent)."""
    im = Image.open(ROOT / "art" / "crew-fullbody" / fn).convert("RGBA")
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 40)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

sprites = [(name, m, load_bbox(fn)) for name, m, fn in CAST]

# --- solve S: largest px/m that fits height AND label-aware width ----------
name_f, sub_f = font(40), font(31, bold=False)
probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
label_w = [max(probe.textlength(n, font=name_f),
               probe.textlength(f"{m:.2f} m", font=sub_f)) for n, m, _ in CAST]

def total_w(S):
    cells = []
    for (n, m, sp), lw in zip(sprites, label_w):
        tw = round(sp.width * (m * S) / sp.height)
        cells.append(max(tw, lw))
    return sum(cells) + 18 * (len(cells) - 1), cells

S = MAXFIG_H / max(m for _, m, _ in CAST)
while total_w(S)[0] > W - 2 * MX:
    S -= 1.0
S = float(int(S))
tw_total, cells = total_w(S)
print(f"S = {S:.1f} px/m   total width {tw_total:.0f} of {W - 2 * MX}")

# --- compose ------------------------------------------------------------------
img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img, "RGBA")
tf = font(46)
title = "THE CAST — TRUE SCALE"
tw = d.textlength(title, font=tf)
d.text(((W - tw) / 2, 30), title, font=tf, fill=WHITE)

d.line([(0, GROUND_Y), (W, GROUND_Y)], fill=GOLD, width=5)

placed = []  # (name, metres, x0, x1, target_h)
x = MX + (W - 2 * MX - tw_total) / 2
for (n, m, sp), cw in zip(sprites, cells):
    th = round(m * S)
    sw = round(sp.width * th / sp.height)
    spr = sp.resize((sw, th), Image.LANCZOS)
    ax = round(x + (cw - sw) / 2)
    img.paste(spr, (ax, GROUND_Y - th), spr)
    placed.append((n, m, round(x), round(x + cw), th))
    x += cw + 18

d = ImageDraw.Draw(img, "RGBA")
for n, m, cx0, cx1, th in placed:
    c = (cx0 + cx1) / 2
    lab = n
    tw = d.textlength(lab, font=name_f)
    d.text((c - tw / 2, GROUND_Y + 16), lab, font=name_f, fill=WHITE)
    sub = f"{m:.2f} m"
    tw = d.textlength(sub, font=sub_f)
    d.text((c - tw / 2, GROUND_Y + 68), sub, font=sub_f, fill=GREY)

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT)
print("saved", OUT, img.size)

# --- verify on the saved file ---------------------------------------------------
chk = np.asarray(Image.open(OUT).convert("RGB")).astype(int)
bg = np.array(BG)
diff = np.abs(chk - bg).max(axis=2)
print(f"{'name':8} {'target':>7} {'measured':>8} {'err':>4}")
for n, m, cx0, cx1, th in placed:
    region = diff[TITLE_H:GROUND_Y - 2, cx0:cx1]
    rows = np.where((region > 14).any(axis=1))[0]
    meas = rows.max() - rows.min() + 1 if len(rows) else 0
    print(f"{n:8} {th:7} {meas:8} {meas - th:+4}")
