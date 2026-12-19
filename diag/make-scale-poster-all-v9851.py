#!/usr/bin/env python3
"""Definitive Spool Club scale poster — ALL five ladder vehicles AND the full
cast (six full bodies + THE KEEPER) at ONE shared px-per-metre scale.

Template: the approved scale poster (store-media/scale-poster-portrait.png) —
near-black navy, logo top, gold ground lines, name + "real X m · on screen N
units wide" labels under each line, PLAY FREE footer.

THE RULE: one linear px-per-metre for every element, vehicles and people
directly comparable. Scale is auto-solved per format to the largest value
that fits everything (landscape is height-bound, portrait width-bound).

Rows are laid out in LABEL-AWARE cells: each cell is as wide as the widest of
(art, name label, sub label), so labels can never collide or clip. Portrait
splits the small-craft row and the cast line into two rows (its label widths
cannot share one row legibly); landscape keeps them on one row.

Sprites: art/cut/<car>.webp (alpha-bbox cropped, scaled by real length).
Cast: art/crew-fullbody/<name>-fullbody.png (matted, scaled by stature).
THE KEEPER has no canonical height: drawn at the cast's mean stature and
labelled "height undisclosed" — no invented measurement.

Outputs: marketing/store-media/scale-poster-all-{landscape,portrait}.png
"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUTDIR = ROOT / "marketing" / "store-media"

BG = (5, 7, 13)
GOLD = (245, 184, 65)
WHITE = (240, 244, 250)
GREY = (147, 165, 196)

VEHICLES = [  # key, label, real length m, on-screen units wide
    ("maglevneedle", "MAGLEV NEEDLE", 26.0, 478),
    ("crushking",    "CRUSH KING",     5.2, 235),
    ("roadster2",    "ORBITAL ROADSTER", 4.5, 206),
    ("superkart",    "SUPER KART",     1.9,  86),
    ("stoolracer",   "STOOL RACER",    1.6,  72),
]
CAST = [  # label, stature m (None = undisclosed), matte file
    ("NEALON", 1.83, "nealon-fullbody.png"),
    ("MIA", 1.68, "mia-fullbody.png"),
    ("DEX", 1.76, "dex-fullbody.png"),
    ("QUESTON", 1.88, "queston-fullbody.png"),
    ("ZEKE", 1.78, "zeke-fullbody.png"),
    ("RICKY", 1.80, "ricky-fullbody.png"),
    ("THE KEEPER", None, "keeper-fullbody.png"),
]
KEEPER_M = sum(s for _, s, _ in CAST if s) / 6.0  # visual height only
OBJECTS = [  # the scale bible's non-machine entries (v9856, owner Dec 19, 2026):
    # name, primary size m, secondary size m — mirrored in physics.js SCALE_BIBLE
    ("STRIP CONE", 0.71, 0.36),      # 28in cone (h, base) — smallest standing object in the game
    ("CLUB TICKET", 0.0508, 0.0254), # arcade redemption ticket (len, wid) — smallest object of any kind
]

def font(size, bold=True):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

def load_vehicle(key):
    im = Image.open(ROOT / "art" / "cut" / f"{key}.webp").convert("RGBA")
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 40)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def load_matte(fn):
    return Image.open(ROOT / "art" / "crew-fullbody" / fn).convert("RGBA")

def scaled(im, w=None, h=None):
    if w is not None:
        h = round(im.height * w / im.width)
    else:
        w = round(im.width * h / im.height)
    return im.resize((max(1, w), max(1, h)), Image.LANCZOS)

def vsub(m, u):
    return f"real {m:.1f} m · on screen {u} units wide"

class Item:
    def __init__(self, kind, name, sub, sprite):
        self.kind, self.name, self.sub, self.sprite = kind, name, sub, sprite

def build(W, H, portrait, out_name):
    MX = 48 if portrait else 64
    CW = W - 2 * MX
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img, "RGBA")

    veh = {k: load_vehicle(k) for k, *_ in VEHICLES}
    veh_h_m = {k: m / (veh[k].width / veh[k].height) for k, _, m, _ in VEHICLES}
    cast_h_max = max(s for _, s, _ in CAST if s)
    stool_h_m = veh_h_m["stoolracer"]

    # ---- format spec -------------------------------------------------------
    if portrait:
        logo_w, head_f, sub_f = 640, 86, 52
        name_f0, subl_f0 = 38, 27
        title_h = 40 + round(logo_w * 640 / 1200) + 18 + 2 * 104 + 8 + 62 + 30
        foot_h, label_block = 150, 88
        n_rows = 4
        art_m = veh_h_m["maglevneedle"] + veh_h_m["crushking"] + stool_h_m + cast_h_max
        S = CW / 26.0
    else:
        logo_w, head_f, sub_f = 280, 74, 44
        name_f0, subl_f0 = 38, 26
        title_h = 24 + round(logo_w * 640 / 1200) + 10 + 90 + 4 + 54 + 14
        foot_h, label_block = 108, 80
        n_rows = 3
        art_m = veh_h_m["maglevneedle"] + veh_h_m["crushking"] + cast_h_max
        fixed = title_h + n_rows * (10 + label_block) + (n_rows - 1) * 16 + foot_h
        S = min(CW / 26.0, (H - fixed) / art_m)

    # ---- build items ---------------------------------------------------------
    def vitem(i):
        key, name, m, u = VEHICLES[i]
        return Item("veh", name, vsub(m, u), scaled(veh[key], w=round(m * S)))
    def citem(name, st, fn):
        h_m = st if st is not None else KEEPER_M
        sub = f"real {st:.2f} m" if st is not None else "height undisclosed"
        return Item("cast", name, sub, scaled(load_matte(fn), h=round(h_m * S)))

    cast_items = [citem(n, s, f) for n, s, f in CAST]
    if portrait:
        rows = [[vitem(0)], [vitem(1), vitem(2)], [vitem(3), vitem(4)], cast_items]
    else:
        rows = [[vitem(0)], [vitem(1), vitem(2)], [vitem(3), vitem(4)] + cast_items]

    # ---- vertical plan -------------------------------------------------------
    art_h = [max(it.sprite.height for it in row) for row in rows]
    used = title_h + sum(art_h) + n_rows * (10 + label_block) + foot_h
    slack = max(0.0, H - used)
    if portrait:
        seg = slack / (n_rows + 1)          # after title, between rows, pre-footer
        gaps = [seg] * (n_rows + 1)
    else:
        gaps = [0] + [16] * (n_rows - 1) + [0]

    # ---- title ----------------------------------------------------------------
    y = 40 if portrait else 24
    logo = scaled(Image.open(ROOT / "art" / "logo-primary-alpha.webp").convert("RGBA"), w=logo_w)
    img.paste(logo, ((W - logo.width) // 2, y), logo)
    d = ImageDraw.Draw(img, "RGBA")
    y += logo.height + (18 if portrait else 10)
    hf = font(head_f)
    lines = ("FROM A BAR STOOL", "TO A MAGLEV TRAIN.") if portrait else ("FROM A BAR STOOL TO A MAGLEV TRAIN.",)
    for line in lines:
        tw = d.textlength(line, font=hf)
        d.text(((W - tw) / 2, y), line, font=hf, fill=WHITE)
        y += 104 if portrait else 90
    y += 4
    sf = font(sub_f)
    sub = "96 MACHINES. ONE CLUB."
    tw = d.textlength(sub, font=sf)
    d.text(((W - tw) / 2, y), sub, font=sf, fill=GOLD)
    y = title_h + gaps[0]

    # ---- rows ------------------------------------------------------------------
    for ri, row in enumerate(rows):
        # label-aware cells; shrink this row's label fonts until cells fit
        nf_s, uf_s = name_f0, subl_f0
        while True:
            nf, uf = font(nf_s), font(uf_s, bold=False)
            cells = [max(it.sprite.width, d.textlength(it.name, font=nf),
                         d.textlength(it.sub, font=uf)) for it in row]
            total = sum(cells) + 14 * (len(row) - 1)
            if total <= CW or nf_s <= 24:
                break
            nf_s -= 2; uf_s -= 1
        gap = (CW - sum(cells)) / (len(row) - 1) if len(row) > 1 else 0.0
        gy = int(round(y)) + art_h[ri]
        x = float(MX)
        placed = []
        for it, cw in zip(row, cells):
            if len(row) == 1:   # lone item (the Needle): centre the art, label stays at margin
                ax = (W - it.sprite.width) // 2
            elif it.kind == "cast":
                ax = round(x + (cw - it.sprite.width) / 2)
            else:
                ax = round(x)
            img.paste(it.sprite, (ax, gy - it.sprite.height), it.sprite)
            placed.append((it, x, cw, ax))
            x += cw + gap
        d = ImageDraw.Draw(img, "RGBA")
        d.line([(0, gy), (W, gy)], fill=GOLD, width=4 if portrait else 5)
        name_dy = 48 if portrait else 46
        for it, cx, cw, ax in placed:
            if it.kind == "cast":
                c = ax + it.sprite.width / 2
                tw = d.textlength(it.name, font=nf)
                d.text((c - tw / 2, gy + 10), it.name, font=nf, fill=WHITE)
                tw = d.textlength(it.sub, font=uf)
                d.text((c - tw / 2, gy + 10 + name_dy + 4), it.sub, font=uf, fill=GREY)
            else:
                d.text((cx, gy + 10), it.name, font=nf, fill=WHITE)
                d.text((cx, gy + 10 + name_dy + 4), it.sub, font=uf, fill=GREY)
        y = gy + 10 + label_block + gaps[ri + 1]

    # ---- footer ------------------------------------------------------------------
    pf = font(46 if portrait else 40)
    play = "PLAY FREE · SPOOLCLUBCARS.COM"
    tw = d.textlength(play, font=pf)
    d.text(((W - tw) / 2, H - (96 if portrait else 74)), play, font=pf, fill=GREY)
    hf2 = font(24 if portrait else 23, bold=False)
    hon = "Comparison built from the game's real art at one shared scale — not a gameplay capture."
    tw = d.textlength(hon, font=hf2)
    d.text(((W - tw) / 2, H - (36 if portrait else 30)), hon, font=hf2, fill=GREY)

    out = OUTDIR / out_name
    img.save(out)
    print(f"{out_name}: {W}x{H}  S = {S:.2f} px/m  needle w = {26 * S:.0f}px  rows end y = {y:.0f}")
    return S

if __name__ == "__main__":
    OUTDIR.mkdir(parents=True, exist_ok=True)
    build(2560, 1440, False, "scale-poster-all-landscape.png")
    build(1440, 2560, True, "scale-poster-all-portrait.png")
