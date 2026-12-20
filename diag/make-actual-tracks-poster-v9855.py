#!/usr/bin/env python3
"""Actual-tracks comparison posters — v9855 RESTAGE (THE NEEDLE RETURN,
owner rulings Dec 19 2026: "Bring the Needle back" + "whatever could be
driven on a dragstrip can return").

Same design as the Dec 19 v9852 pair, one truth changed: the Maglev
Needle is BACK on the active roster (moved from cars.js PARKED[] into
MONSTERS), so it now stands IN every panel as the staged player car —
pure captures (marketing/.tools/capture-actual-tracks-v9855.js; copies
in marketing/store-media/actual-tracks-captures/), no compositing.

Panels: direct captures of the running game at the start line. The game
has ONE canvas strip scene for every race; each Crew Bracket round
dresses it at staging (banner + driver taunt + tune card, per-round
accent). Free play is the same strip bare — the fifth panel.

The yardstick band still draws the Needle once at its true size (26.0 m
long; 478 units wide in the game's race scale) from its real cut sprite
art/cut/maglevneedle.webp — now as the measure of a machine you can
actually stage, which the panels above prove. The footer says so.

Panel crop: captures are 2560x840 (1280x420 CSS @ DSF 2); scene rect
measured y=0 h=297.3 CSS and cab top y=315.3 CSS on every page, so the
panel crop is (0,0)-(2560,618) image px — full staging view, cab panel
excluded.
"""
from PIL import Image, ImageDraw, ImageFont

ROOT = "/home/hatch/workspace/spool-club-v9845"
CAPS = ROOT + "/marketing/store-media/actual-tracks-captures"
OUTD = ROOT + "/marketing/store-media"
CROP_H = 618

BG = (5, 8, 14)
GOLD = (255, 210, 63)
WHITE = (232, 236, 241)
MUT = (150, 163, 184)
CYAN = (55, 230, 255)
PINK = (255, 46, 166)

FD = "/usr/share/fonts/truetype/dejavu"
def F(sz, bold=True):
    return ImageFont.truetype(f"{FD}/DejaVuSans{'-Bold' if bold else ''}.ttf", sz)

PANELS = [
    ("base-strip.png",    "THE STRIP — FREE PLAY",        "THE BARE STRIP · NO BRACKET DRESSING", CYAN),
    ("round0-rookie.png", "FIRST PASS — ROOKIE STRIP",    "NEALON “FIRST PASS” RYAN · FIRST PASS CREW", (157, 184, 201)),
    ("round1-neon.png",   "QUARTER FINAL — NEON STRIP",  "MIA “BOOST” REYES · NEON CREW", PINK),
    ("round2-dial.png",   "SEMI FINAL — DIAL STRIP",     "DEX “DIAL-IN” PARK · DIAL SYNDICATE", CYAN),
    ("round3-king.png",   "THE FINAL — KING STRIP",       "RICKY “KING” VALDEZ · TURBO KING — BOSS DRIVES THE QUICKEST CAR IN THE CLUB", GOLD),
]
HONEST = ("Panels are direct captures of the game at the start line, the Maglev Needle staged in the player lane of every panel. One strip serves every race — "
          "each Crew Bracket round dresses the same strip at staging with its own banner, driver and accent. The yardstick band draws the Needle at its true "
          "size — 26.0 m long, 478 units wide in game scale — as the one shared measure. The Needle returned to the active roster on Dec 19, 2026.")

def load_panel(fn):
    im = Image.open(f"{CAPS}/{fn}").convert("RGB")
    return im.crop((0, 0, im.width, CROP_H))

def fit_w(im, w):
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)

def panel_block(img, d, im, x, y, w, title, sub, accent, title_sz, sub_sz):
    p = fit_w(im, w)
    d.rectangle([x - 3, y - 3, x + w + 3, y + p.height + 3], outline=accent, width=3)
    img.paste(p, (x, y))
    ty = y + p.height + 10
    d.text((x, ty), title, font=F(title_sz), fill=WHITE)
    d.text((x, ty + title_sz + 6), sub, font=F(sub_sz, bold=False), fill=accent)
    return ty + title_sz + sub_sz + 16

def needle_band(img, d, x, y, w, h):
    d.rectangle([x - 3, y - 3, x + w + 3, y + h + 3], outline=GOLD, width=3)
    d.rectangle([x, y, x + w, y + h], fill=(8, 11, 20))
    d.text((x + 24, y + 14), "THE YARDSTICK — MAGLEV NEEDLE", font=F(34), fill=GOLD)
    spr = Image.open(ROOT + "/art/cut/maglevneedle.webp").convert("RGBA")
    sw = w - 48
    s = fit_w(spr, sw)
    img.paste(s, (x + 24, y + 58), s)
    d.text((x + 24, y + 58 + s.height + 10),
           "26.0 m long · on screen 478 units wide · the biggest machine in the club",
           font=F(24, bold=False), fill=WHITE)
    d.text((x + 24, y + 58 + s.height + 42),
           "Every track above is measured against this one machine — and it stages on all of them.",
           font=F(22, bold=False), fill=MUT)

def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = wd
    if cur: lines.append(cur)
    return lines

# ---------------- landscape 2560x1440 ----------------
W, H = 2560, 1440
im = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(im)
logo = Image.open(ROOT + "/art/logo-primary-alpha.webp").convert("RGBA")
lg = fit_w(logo, 300)
im.paste(lg, (48, 26), lg)
d.text((372, 44), "THE ACTUAL TRACKS", font=F(64), fill=WHITE)
d.text((374, 122), "Every strip the game races on, captured at the start line — one shared strip, four bracket identities, one yardstick.",
       font=F(25, bold=False), fill=MUT)
d.line([48, 172, W - 48, 172], fill=GOLD, width=3)
panels = [load_panel(p[0]) for p in PANELS]
pw = 1180
pos = [(48, 196), (1332, 196), (48, 563), (1332, 563)]
bot = 0
for i in range(4):
    bot = panel_block(im, d, panels[i], pos[i][0], pos[i][1], pw, PANELS[i][1], PANELS[i][2], PANELS[i][3], 30, 20)
band_y = 936
panel_block(im, d, panels[4], 48, band_y, pw, PANELS[4][1], PANELS[4][2], PANELS[4][3], 30, 20)
needle_band(im, d, 1332, band_y, pw, 357)
fy = 1312
for ln in wrap(d, HONEST, F(21, bold=False), W - 96):
    d.text((48, fy), ln, font=F(21, bold=False), fill=MUT); fy += 27
im.save(OUTD + "/scale-poster-actual-tracks-landscape.png")
print("landscape saved; grid bottom:", bot, "footer ends:", fy)

# ---------------- portrait 1440x2560 ----------------
W, H = 1440, 2560
im = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(im)
lg = fit_w(logo, 250)
im.paste(lg, (44, 26), lg)
d.text((318, 48), "THE ACTUAL TRACKS", font=F(54), fill=WHITE)
d.text((320, 118), "One shared strip, four bracket identities, captured live — measured against the Needle.",
       font=F(23, bold=False), fill=MUT)
d.line([44, 192, W - 44, 192], fill=GOLD, width=3)
pw = 1216
y = 208
for i in range(5):
    y = panel_block(im, d, panels[i], 112, y, pw, PANELS[i][1], PANELS[i][2], PANELS[i][3], 28, 19) + 10
needle_band(im, d, 112, y + 2, pw, 346)
fy = y + 362
for ln in wrap(d, HONEST, F(19, bold=False), W - 88):
    d.text((44, fy), ln, font=F(19, bold=False), fill=MUT); fy += 24
im.save(OUTD + "/scale-poster-actual-tracks-portrait.png")
print("portrait saved; panels end:", y, "footer ends:", fy)
