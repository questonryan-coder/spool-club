#!/usr/bin/env python3
"""Trucker hat front design rebuild — canonical logo at native resolution,
checker stripe + EST. 2026 redrawn vector-crisp. No resampling of the logo."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np

ROOT = "/home/hatch/workspace/spool-club-v9845"
OUT = ROOT + "/marketing/merch"
GOLD = (245, 184, 65, 255)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SS = 3  # supersample for vector layer

# --- Logo: canonical master, trimmed to content bbox, pasted 1:1 ---
master = Image.open(ROOT + "/marketing/branding/logo-femto-4k.png").convert("RGBA")
alpha = np.array(master)[..., 3]
ys, xs = np.where(alpha > 10)
logo = master.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
LW, LH = logo.size
print("logo native:", logo.size)

# --- Layout ---
CW = 3400
TOP = 110
logo_x = (CW - LW) // 2
logo_y = TOP
GAP1 = 95
CHK_W = 47 * 60          # 2820, integer-perfect checks
CHK_SQ = 60
CHK_H = CHK_SQ * 2
chk_x = (CW - CHK_W) // 2
chk_y = logo_y + LH + GAP1
GAP2 = 78
EST_SIZE = 118
TRACK = 34
est_y = chk_y + CHK_H + GAP2
CH = est_y + EST_SIZE + 125
print("canvas:", CW, CH)

design = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
design.alpha_composite(logo, (logo_x, logo_y))

# --- Vector layer at 3x: checker + rules + EST text ---
vec = Image.new("RGBA", (CW * SS, CH * SS), (0, 0, 0, 0))
d = ImageDraw.Draw(vec)
# checker: two rows, offset
for row in range(2):
    for col in range(47):
        if (row + col) % 2 == 0:
            x0 = (chk_x + col * CHK_SQ) * SS
            y0 = (chk_y + row * CHK_SQ) * SS
            d.rectangle([x0, y0, x0 + CHK_SQ * SS - 1, y0 + CHK_SQ * SS - 1],
                        fill=(255, 255, 255, 255))
        else:
            x0 = (chk_x + col * CHK_SQ) * SS
            y0 = (chk_y + row * CHK_SQ) * SS
            d.rectangle([x0, y0, x0 + CHK_SQ * SS - 1, y0 + CHK_SQ * SS - 1],
                        fill=(8, 8, 10, 255))
# EST. 2026 letterspaced, centered
font = ImageFont.truetype(FB, EST_SIZE * SS)
text = "EST. 2026"
widths = [d.textlength(ch, font=font) for ch in text]
total = sum(widths) + TRACK * SS * (len(text) - 1)
tx = (CW * SS - total) / 2
ty = est_y * SS
x = tx
for ch, w in zip(text, widths):
    d.text((x, ty), ch, font=font, fill=GOLD)
    x += w + TRACK * SS
text_cx = CW * SS // 2
text_mid_y = ty + EST_SIZE * SS * 0.36
# flanking rules
RULE_LEN, RULE_H, RULE_GAP = 640 * SS, 9 * SS, 55 * SS
left_end = tx - RULE_GAP
d.rectangle([left_end - RULE_LEN, text_mid_y - RULE_H / 2,
             left_end, text_mid_y + RULE_H / 2], fill=GOLD)
right_start = tx + total + RULE_GAP
d.rectangle([right_start, text_mid_y - RULE_H / 2,
             right_start + RULE_LEN, text_mid_y + RULE_H / 2], fill=GOLD)

vec = vec.resize((CW, CH), Image.LANCZOS)
design.alpha_composite(vec, (0, 0))
design.save(OUT + "/trucker-hat-front-rebuilt.png")
print("saved design", design.size)

# --- Proof: design on a black front-panel swatch ---
PW, PH = 1900, 1560
proof = Image.new("RGBA", (PW, PH), (16, 16, 20, 255))
# panel with curve shading: vertical gradient + soft center highlight
grad = np.zeros((PH, PW, 4), dtype=np.uint8)
for yy in range(PH):
    t = yy / PH
    base = 26 - 10 * t
    grad[yy, :, 0] = base; grad[yy, :, 1] = base; grad[yy, :, 2] = base + 3
    grad[yy, :, 3] = 255
panel = Image.fromarray(grad, "RGBA")
yy, xx = np.mgrid[0:PH, 0:PW]
dist = ((xx - PW / 2) / (PW * 0.62)) ** 2 + ((yy - PH * 0.34) / (PH * 0.55)) ** 2
hl = np.clip(1 - dist, 0, 1) ** 2 * 26
arr = np.array(panel).astype(int)
arr[..., 0] += hl.astype(int); arr[..., 1] += hl.astype(int); arr[..., 2] += hl.astype(int)
panel = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
mask = Image.new("L", (PW, PH), 0)
md = ImageDraw.Draw(mask)
md.rounded_rectangle([70, 60, PW - 70, PH - 190], radius=90, fill=255)
proof.paste(panel, (0, 0), mask)
pd = ImageDraw.Draw(proof)
pd.rounded_rectangle([70, 60, PW - 70, PH - 190], radius=90, outline=(52, 52, 60, 255), width=3)
# design scaled to fit panel
dw = 1560
dh = int(CH * dw / CW)
dimg = design.resize((dw, dh), Image.LANCZOS)
proof.alpha_composite(dimg, ((PW - dw) // 2, 60 + (PH - 190 - 60 - dh) // 2))
# label
lf = ImageFont.truetype(FB, 34)
label = "P R O O F  —  print-on-black preview, not a store mockup"
lw = pd.textlength(label, font=lf)
pd.text(((PW - lw) / 2, PH - 120), label, font=lf, fill=(150, 150, 160, 255))
proof.convert("RGB").save(OUT + "/trucker-hat-front-rebuilt-PROOF.png")
print("saved proof", proof.size)
