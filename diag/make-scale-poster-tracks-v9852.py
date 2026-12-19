#!/usr/bin/env python3
"""Spool Club TRACKS comparison posters — every coded race distance measured
against the five scale-ladder machines and the seven full-body cast.

TRACK TRUTH (extracted, not invented):
- index.html DIST_OPTS codes exactly four race distances, in metres:
  "8" 1/8 MILE d=201.17, "4" 1/4 MILE d=402.34, "2" 1/2 MILE d=804.67,
  "1" 1 MILE d=1609.34. DIST = DIST_OPTS[distKey].d drives the race.
  The UI buttons call the quarter "the real one - counts" and every other
  distance a practice distance.
- There are NOT four separate maps: one drag strip, four coded distances.
- pinkslip.js ROUNDS are Crew Bracket scene identities (FIRST PASS / Rookie
  Strip, QUARTER FINAL / Neon Strip, SEMI FINAL / Dial Strip, THE FINAL /
  King Strip). They carry no length field and use the same distance system,
  so they are named in the truth note, never drawn as measured tracks.
- arcade.js CREW "home" names are rival flavour, no length data. Excluded.

CLASSES (boundaries fall in the doubling gaps of the coded set):
  SHORT = 1/8 only (201.17 m) - boundary between 201.17 and 402.34
  MID   = 1/4 only (402.34 m) - the counting distance; boundary 402.34-804.67
  LONG  = 1/2 + 1 MILE (804.67 / 1609.34 m)

ONE shared px-per-metre per poster drives every horizontal track length and
the actual-scale start-line cluster on the 1 MILE. The framed ZOOM box is a
separate, clearly labelled enlargement (its own px/m, printed on the box).
Strip/lane thickness is graphic only; horizontal length is the measurement.

Outputs: marketing/store-media/scale-poster-tracks-{landscape,portrait}.png
"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUTDIR = ROOT / "marketing" / "store-media"

BG = (5, 7, 13)
PANEL = (9, 13, 24)
ASPHALT = (14, 20, 34)
LANE = (58, 74, 102)
GOLD = (245, 184, 65)
WHITE = (240, 244, 250)
GREY = (147, 165, 196)
CYAN = (55, 200, 255)
MAGENTA = (255, 46, 166)
CLASS_COL = {"SHORT": CYAN, "MID": GOLD, "LONG": MAGENTA}

TRACKS = [  # key, name, class, coded DIST metres, feet label, UI descriptor, status, split labels, ratio vs 1/8
    ("8", "1/8 MILE", "SHORT", 201.17, "660 FT", "LAUNCH + SHORT GEARS", "PRACTICE DISTANCE",
     [18.29, 100.58], ["60'", "330'"], "1x"),
    ("4", "1/4 MILE", "MID", 402.34, "1,320 FT", "THE REAL ONE - COUNTS", "THE COUNTING DISTANCE",
     [18.29, 100.58, 201.17, 304.8], ["60'", "330'", "1/8", "1000'"], "2x"),
    ("2", "1/2 MILE", "LONG", 804.67, "2,640 FT", "TOP END + LONG BURN", "PRACTICE DISTANCE",
     [18.29, 201.17, 402.34, 603.5], ["60'", "1/8", "1/4", "3/8"], "4x"),
    ("1", "1 MILE", "LONG", 1609.34, "5,280 FT", "STANDING MILE - TOP SPEED", "PRACTICE DISTANCE",
     [18.29, 201.17, 402.34, 804.67, 1207.0], ["60'", "1/8", "1/4", "1/2", "3/4"], "8x"),
]
VEHICLES = [
    ("maglevneedle", "MAGLEV NEEDLE", 26.0),
    ("crushking", "CRUSH KING", 5.2),
    ("roadster2", "ORBITAL ROADSTER", 4.5),
    ("superkart", "SUPER KART", 1.9),
    ("stoolracer", "STOOL RACER", 1.6),
]
CAST = [
    ("NEALON", 1.83, "nealon-fullbody.png"),
    ("MIA", 1.68, "mia-fullbody.png"),
    ("DEX", 1.76, "dex-fullbody.png"),
    ("QUESTON", 1.88, "queston-fullbody.png"),
    ("ZEKE", 1.78, "zeke-fullbody.png"),
    ("RICKY", 1.80, "ricky-fullbody.png"),
    ("THE KEEPER", None, "keeper-fullbody.png"),
]
KEEPER_M = sum(s for _, s, _ in CAST if s) / 6.0

def font(size, bold=True):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

def fit_font(d, text, max_w, start, bold=True, min_size=12):
    s = start
    while s > min_size and d.textlength(text, font=font(s, bold)) > max_w:
        s -= 1
    return font(s, bold)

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

VEH = {k: load_vehicle(k) for k, *_ in VEHICLES}
CAST_IM = {fn: load_matte(fn) for *_, fn in CAST}

def build(W, H, portrait, out_name):
    MX = 48 if portrait else 64
    CW = W - 2 * MX
    S = CW / 1609.34
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img, "RGBA")

    # ---------- header ----------
    y = 30 if portrait else 18
    logo_w = 620 if portrait else 200
    logo = scaled(Image.open(ROOT / "art" / "logo-primary-alpha.webp").convert("RGBA"), w=logo_w)
    img.paste(logo, ((W - logo.width) // 2, y), logo)
    d = ImageDraw.Draw(img, "RGBA")
    y += logo.height + (16 if portrait else 8)
    if portrait:
        hf = font(80)
        for line in ("EVERY TRACK.", "ONE MEASURE."):
            tw = d.textlength(line, font=hf)
            d.text(((W - tw) / 2, y), line, font=hf, fill=WHITE)
            y += 96
        y += 6
    else:
        hf = font(58)
        line = "EVERY TRACK. ONE MEASURE."
        tw = d.textlength(line, font=hf)
        d.text(((W - tw) / 2, y), line, font=hf, fill=WHITE)
        y += 66
    sf = font(43 if portrait else 32)
    sub = "FOUR RACE DISTANCES - SHORT / MID / LONG"
    tw = d.textlength(sub, font=sf)
    d.text(((W - tw) / 2, y), sub, font=sf, fill=GOLD)
    y += (58 if portrait else 38)
    tf = font(24 if portrait else 23, bold=False)
    truth = f"One strip, four coded distances - shared scale {S:.2f} px per metre. Bracket rounds change the scene, not the length."
    tw = d.textlength(truth, font=tf)
    if tw > CW:
        tf = fit_font(d, truth, CW, 24 if portrait else 23, bold=False)
        tw = d.textlength(truth, font=tf)
    d.text(((W - tw) / 2, y), truth, font=tf, fill=GREY)
    y += (52 if portrait else 30)

    # ---------- track sections ----------
    strip_h = 50 if portrait else 36
    name_f = font(37 if portrait else 36)
    stat_f = font(24 if portrait else 25, bold=False)
    micro_f = font(19 if portrait else 18)

    def track_block(tr, yy, with_cluster=False):
        nonlocal d
        key, name, cls, dist, ft, desc, status, splits, split_labs, ratio = tr
        # label line: name left, stats right
        d.text((MX, yy), name, font=name_f, fill=WHITE)
        stats = f"{dist:,.2f} m - {ft} - coded DIST {dist:.2f} m - {status} - {ratio} the 1/8"
        stf = fit_font(d, stats, CW - d.textlength(name, font=name_f) - 40,
                       24 if portrait else 25, bold=False, min_size=15)
        tw = d.textlength(stats, font=stf)
        d.text((MX + CW - tw, yy + (8 if portrait else 7)), stats, font=stf, fill=GREY)
        yy += 50 if portrait else 40
        # descriptor + splits line
        sub2 = f"{desc}   -   SPLITS: " + " - ".join(split_labs + [name.split()[0]])
        s2f = fit_font(d, sub2, CW, 21 if portrait else 20, bold=False, min_size=13)
        d.text((MX, yy), sub2, font=s2f, fill=GREY)
        yy += 30 if portrait else 22
        if with_cluster:
            yy += 20 if portrait else 16  # actual-scale cluster lane above the strip
        sy = yy
        x1 = MX + round(dist * S)
        # asphalt strip (horizontal extent is the measurement)
        d.rounded_rectangle([MX, sy, x1, sy + strip_h], radius=6, fill=ASPHALT,
                            outline=LANE, width=2)
        cy = sy + strip_h // 2
        for lx in range(MX + 14, x1 - 10, 46):
            d.line([(lx, cy), (min(lx + 24, x1 - 6), cy)], fill=(120, 138, 168), width=3)
        # split ticks (coded split points)
        for sp in splits:
            tx = MX + round(sp * S)
            d.line([(tx, sy + 5), (tx, sy + strip_h - 5)], fill=(240, 244, 250, 150), width=2)
        # start + finish lines
        d.line([(MX, sy - 4), (MX, sy + strip_h + 4)], fill=WHITE, width=4)
        d.line([(x1, sy - 4), (x1, sy + strip_h + 4)], fill=GOLD, width=4)
        # checkered finish band inside the strip, right edge = finish line
        cs = 6
        bx1, bx0 = x1 - 1, x1 - 1 - 2 * cs
        r = 0
        while sy + 2 + r * cs < sy + strip_h - 1:
            for c in range(2):
                col = WHITE if (r + c) % 2 == 0 else (10, 10, 12)
                d.rectangle([bx0 + c * cs, sy + 2 + r * cs,
                             bx0 + (c + 1) * cs, min(sy + 2 + (r + 1) * cs, sy + strip_h - 2)], fill=col)
            r += 1
        if with_cluster:
            # ACTUAL-SCALE start-line cluster at the poster's own scale:
            # all five machines + all seven cast standing at the start line.
            gy = sy - 3
            cx = MX + 2
            for k, nm, m in VEHICLES:
                sp = scaled(VEH[k], w=max(1, round(m * S)))
                img.paste(sp, (cx, gy - sp.height), sp)
                cx += sp.width + 2
            for nm, st, fn in CAST:
                hm = st if st is not None else KEEPER_M
                sp = scaled(CAST_IM[fn], h=max(1, round(hm * S)))
                img.paste(sp, (cx, gy - sp.height), sp)
                cx += sp.width + 1
            d = ImageDraw.Draw(img, "RGBA")
            d.line([(MX, gy + 1), (cx, gy + 1)], fill=GOLD, width=2)
        # under labels
        uy = sy + strip_h + 6
        d.text((MX, uy), "START", font=micro_f, fill=GREY)
        if with_cluster:
            cn = "ACTUAL-SCALE START-LINE CLUSTER SITS ON THE START LINE ABOVE - ALL 5 MACHINES + CAST, TRUE SIZE - SEE ZOOM"
            cnf = fit_font(d, cn, CW - 200, 17 if portrait else 16, bold=False, min_size=11)
            d.text((MX + 78, uy + 1), cn, font=cnf, fill=GOLD)
        fin = "FINISH"
        tw = d.textlength(fin, font=micro_f)
        d.text((max(MX + 44, x1 - tw), uy), fin, font=micro_f, fill=GOLD)
        return uy + (30 if portrait else 20)

    def group_header(cls, yy):
        col = CLASS_COL[cls]
        pill_h = 44 if portrait else 36
        hf2 = font(32 if portrait else 28)
        d.rounded_rectangle([MX, yy, MX + (210 if portrait else 196), yy + pill_h],
                            radius=8, fill=col)
        tw = d.textlength(cls, font=hf2)
        d.text((MX + ((210 if portrait else 196) - tw) / 2, yy + (5 if portrait else 4)), cls,
               font=hf2, fill=(5, 7, 13))
        note = {"SHORT": "the launch distance",
                "MID": "the one that counts",
                "LONG": "the top-end distances"}[cls]
        d.text((MX + (232 if portrait else 218), yy + (9 if portrait else 7)), note,
               font=font(24 if portrait else 21, bold=False), fill=GREY)
        d.line([(MX, yy + pill_h + 10), (MX + CW, yy + pill_h + 10)], fill=col, width=3)
        return yy + pill_h + (24 if portrait else 16)

    for cls in ("SHORT", "MID", "LONG"):
        y = group_header(cls, y)
        for tr in [t for t in TRACKS if t[2] == cls]:
            y = track_block(tr, y, with_cluster=(tr[0] == "1"))
            y += 10 if portrait else 6
        y += 22 if portrait else 12

    # ---------- zoom callout ----------
    box_y = y + 6
    box_h = (H - 218) - box_y if portrait else (H - 114) - box_y
    d.rounded_rectangle([MX, box_y, MX + CW, box_y + box_h], radius=14,
                        fill=PANEL, outline=GOLD, width=3)
    # leader from the mile's start-line cluster down into the box
    d.polygon([(MX + 26, box_y - 12), (MX + 42, box_y - 12), (MX + 34, box_y + 2)], fill=GOLD)
    ZS = 46.0 if portrait else 26.0
    zt = font(30 if portrait else 27)
    d.text((MX + 28, box_y + 14), "ZOOM - START-LINE CLUSTER ON THE 1 MILE", font=zt, fill=WHITE)
    zr = f"ENLARGED x{ZS / S:.0f} - {ZS:.0f} px/m - NOT TO POSTER SCALE"
    zrf = fit_font(d, zr, 520 if portrait else 760, 24 if portrait else 23, bold=False)
    tw = d.textlength(zr, font=zrf)
    d.text((MX + CW - 28 - tw, box_y + 21), zr, font=zrf, fill=GOLD)
    # row 1: the Needle alone at zoom scale
    gy1 = box_y + (86 if portrait else 68) + round(26.0 / (VEH["maglevneedle"].width / VEH["maglevneedle"].height) * ZS)
    sp = scaled(VEH["maglevneedle"], w=round(26.0 * ZS))
    img.paste(sp, (MX + 28, gy1 - sp.height), sp)
    d = ImageDraw.Draw(img, "RGBA")
    d.line([(MX + 28, gy1), (MX + CW - 28, gy1)], fill=GOLD, width=2)
    d.text((MX + 28, gy1 + 8), "MAGLEV NEEDLE - real 26.0 m",
           font=font(22 if portrait else 21, bold=False), fill=GREY)
    # row 2: remaining machines + the cast, same zoom scale, one ground line
    row2_h = max(round(5.2 / (VEH["crushking"].width / VEH["crushking"].height) * ZS),
                 round(1.88 * ZS))
    gy2 = gy1 + (110 if portrait else 24) + row2_h
    cx = MX + 28
    veh_lab = []
    for k, nm, m in VEHICLES[1:]:
        sp = scaled(VEH[k], w=round(m * ZS))
        img.paste(sp, (cx, gy2 - sp.height), sp)
        veh_lab.append((nm, cx, sp.width))
        cx += sp.width + (26 if portrait else 22)
    cx += 18
    cast_lab = []
    for nm, st, fn in CAST:
        hm = st if st is not None else KEEPER_M
        sp = scaled(CAST_IM[fn], h=round(hm * ZS))
        img.paste(sp, (cx, gy2 - sp.height), sp)
        cast_lab.append(nm)
        cx += sp.width + (12 if portrait else 10)
    d = ImageDraw.Draw(img, "RGBA")
    d.line([(MX + 28, gy2), (MX + CW - 28, gy2)], fill=GOLD, width=2)
    lf = font(20 if portrait else 19, bold=False)
    for nm, lx, lw in veh_lab:
        short = {"ORBITAL ROADSTER": "ROADSTER", "SUPER KART": "KART",
                 "STOOL RACER": "STOOL"}.get(nm, nm)
        f2 = fit_font(d, short, lw + 24, 20 if portrait else 19, bold=False, min_size=11)
        tw = d.textlength(short, font=f2)
        d.text((lx + (lw - tw) / 2, gy2 + 8), short, font=f2, fill=GREY)
    cap = "CAST, LEFT TO RIGHT: " + " - ".join(cast_lab) + " (THE KEEPER: height undisclosed)"
    cf = fit_font(d, cap, CW - 56, 21 if portrait else 17, bold=False, min_size=12)
    if portrait:
        d.text((MX + 28, gy2 + 40), cap, font=cf, fill=GREY)
        stat = "THE MILE = 8 x THE 1/8 - 4 x THE 1/4 - 2 x THE 1/2 - 61.9 MAGLEV NEEDLES END TO END"
        stf2 = fit_font(d, stat, CW - 56, 26)
        tw = d.textlength(stat, font=stf2)
        d.text(((W - tw) / 2, gy2 + 96), stat, font=stf2, fill=GOLD)
    else:
        d.text((MX + 28, box_y + 42), cap, font=cf, fill=GREY)

    # ---------- footer ----------
    fy = box_y + box_h + (26 if portrait else 10)
    note = "Crew Bracket rounds - FIRST PASS (Rookie Strip), QUARTER FINAL (Neon Strip), SEMI FINAL (Dial Strip), THE FINAL (King Strip) - are scenes on this same strip; the code gives them no separate length."
    nf = fit_font(d, note, CW, 22 if portrait else 21, bold=False, min_size=12)
    tw = d.textlength(note, font=nf)
    d.text(((W - tw) / 2, fy), note, font=nf, fill=GREY)
    pf = font(44 if portrait else 36)
    play = "PLAY FREE - SPOOLCLUBCARS.COM"
    tw = d.textlength(play, font=pf)
    d.text(((W - tw) / 2, H - (104 if portrait else 72)), play, font=pf, fill=GREY)
    hf3 = font(23 if portrait else 21, bold=False)
    hon = "Comparison built from the game's real art and track data at one shared scale - not a gameplay capture."
    tw = d.textlength(hon, font=hf3)
    d.text(((W - tw) / 2, H - (40 if portrait else 30)), hon, font=hf3, fill=GREY)

    out = OUTDIR / out_name
    img.save(out)
    print(f"{out_name}: {W}x{H}  S = {S:.3f} px/m  mile strip = {1609.34 * S:.0f}px  "
          f"zoom = {ZS:.0f} px/m (x{ZS / S:.0f})  sections end y = {box_y}, box h = {box_h}")
    return S

if __name__ == "__main__":
    OUTDIR.mkdir(parents=True, exist_ok=True)
    build(2560, 1440, False, "scale-poster-tracks-landscape.png")
    build(1440, 2560, True, "scale-poster-tracks-portrait.png")
