#!/usr/bin/env python3
"""Trucker hat front — palette border added around the rebuilt design.
The design content is cropped LOSSLESSLY from trucker-hat-front-rebuilt.png
and pasted 1:1 (the logo is never resampled). Only the new frame layer is
supersampled. Frame colors are sampled from the canonical logo master."""
from PIL import Image, ImageDraw, ImageFont
import numpy as np

ROOT = "/home/hatch/workspace/spool-club-v9845"
OUT = ROOT + "/marketing/merch"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SS = 3  # supersample for the frame layer only

# --- Palette sampled from marketing/branding/logo-femto-4k.png ---
# (median vivid color per hue band / nearest-vivid to hue target; see NOTES)
STOPS = [  # (angle deg, 0=east, clockwise in image coords, (r,g,b))
    (270.0, (0x28, 0xD7, 0xFF)),   # top: cyan #28D7FF
    (330.0, (0x01, 0x66, 0xFF)),   # upper right: electric blue #0166FF
    (25.0,  (0xA0, 0x18, 0xFF)),   # right: violet #A018FF
    (75.0,  (0xFF, 0x01, 0x96)),   # lower right: hot pink #FF0196
    (110.0, (0xFF, 0xA9, 0x0A)),   # bottom: amber #FFA90A
    (150.0, (0xFF, 0xD5, 0x03)),   # lower left: yellow #FFD503
    (195.0, (0x59, 0xFF, 0xB3)),   # left: mint green #59FFB3
]

def gradient_field(w, h, cx, cy):
    yy, xx = np.mgrid[0:h, 0:w]
    ang = (np.degrees(np.arctan2(yy - cy, xx - cx)) + 360.0) % 360.0
    stops = sorted(STOPS)
    # build a 720-entry lookup table by cyclic interpolation
    lut = np.zeros((720, 3), dtype=np.float32)
    ext = stops + [(stops[0][0] + 360.0, stops[0][1])]
    for i in range(len(ext) - 1):
        a0, c0 = ext[i]
        a1, c1 = ext[i + 1]
        i0, i1 = int(a0 * 2), int(a1 * 2)
        for j in range(i0, i1):
            t = (j / 2.0 - a0) / (a1 - a0)
            lut[j % 720] = [c0[k] + (c1[k] - c0[k]) * t for k in range(3)]
    idx = (ang * 2).astype(int) % 720
    return lut[idx].astype(np.uint8)

# --- Content: lossless crop of the rebuilt design ---
base = Image.open(OUT + "/trucker-hat-front-rebuilt.png").convert("RGBA")
bbox = base.getchannel("A").getbbox()
content = base.crop(bbox)
CW, CH = content.size
print("content:", content.size, "from bbox", bbox)

# --- Frame geometry (final px) ---
MARGIN = 72     # inner rule -> content, even on all sides
INNER_W = 6     # inner rule weight
GAP = 16        # gap between rules
OUTER_W = 18    # outer rule weight
PAD = 34        # transparent pad outside the frame
RADIUS = 44     # outer corner radius (slightly rounded)
FRAME_T = INNER_W + GAP + OUTER_W           # 40
FW = CW + 2 * (MARGIN + FRAME_T)            # frame outer width
FH = CH + 2 * (MARGIN + FRAME_T)            # frame outer height
W = FW + 2 * PAD
H = FH + 2 * PAD
print("canvas:", W, H, "frame outer:", FW, FH)

# --- Frame masks at supersample, downscaled for AA edges ---
def rrect_mask(w, h, box, radius):
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle(box, radius=radius, fill=255)
    return m

mw, mh = W * SS, H * SS
fx, fy = PAD * SS, PAD * SS
outer_fill = rrect_mask(mw, mh, [fx, fy, fx + FW * SS, fy + FH * SS], RADIUS * SS)
outer_hole = rrect_mask(mw, mh, [fx + OUTER_W * SS, fy + OUTER_W * SS,
                                 fx + (FW - OUTER_W) * SS, fy + (FH - OUTER_W) * SS],
                        (RADIUS - OUTER_W) * SS)
inner_off = (OUTER_W + GAP) * SS
inner_fill = rrect_mask(mw, mh, [fx + inner_off, fy + inner_off,
                                 fx + (FW - OUTER_W - GAP) * SS,
                                 fy + (FH - OUTER_W - GAP) * SS],
                        (RADIUS - OUTER_W - GAP) * SS)
inner_hole = rrect_mask(mw, mh, [fx + (FRAME_T - INNER_W) * SS,
                                 fy + (FRAME_T - INNER_W) * SS,
                                 fx + (FW - FRAME_T + INNER_W) * SS,
                                 fy + (FH - FRAME_T + INNER_W) * SS],
                        (RADIUS - FRAME_T + INNER_W) * SS)
oa = np.array(outer_fill).astype(int) - np.array(outer_hole).astype(int)
ia = np.array(inner_fill).astype(int) - np.array(inner_hole).astype(int)
frame_alpha_ss = np.clip(oa + ia, 0, 255).astype(np.uint8)
frame_alpha = Image.fromarray(frame_alpha_ss, "L").resize((W, H), Image.LANCZOS)

# --- Gradient + frame layer ---
grad = gradient_field(W, H, W / 2.0, H / 2.0)
frame = Image.fromarray(grad, "RGB").convert("RGBA")
frame.putalpha(frame_alpha)

# --- Compose: frame, then content pasted 1:1 ---
design = Image.new("RGBA", (W, H), (0, 0, 0, 0))
design.alpha_composite(frame, (0, 0))
design.alpha_composite(content, (PAD + FRAME_T + MARGIN, PAD + FRAME_T + MARGIN))
design.save(OUT + "/trucker-hat-front-bordered.png")
print("saved design", design.size)

# --- Proof: same recipe as the rebuilt proof ---
PW, PH = 1900, 1560
proof = Image.new("RGBA", (PW, PH), (16, 16, 20, 255))
gradp = np.zeros((PH, PW, 4), dtype=np.uint8)
for yy in range(PH):
    t = yy / PH
    b = 26 - 10 * t
    gradp[yy, :, 0] = b; gradp[yy, :, 1] = b; gradp[yy, :, 2] = b + 3; gradp[yy, :, 3] = 255
panel = Image.fromarray(gradp, "RGBA")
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
dw = 1560
dh = int(H * dw / W)
dimg = design.resize((dw, dh), Image.LANCZOS)
proof.alpha_composite(dimg, ((PW - dw) // 2, 60 + (PH - 190 - 60 - dh) // 2))
lf = ImageFont.truetype(FB, 34)
label = "P R O O F  —  print-on-black preview, not a store mockup"
lw = pd.textlength(label, font=lf)
pd.text(((PW - lw) / 2, PH - 120), label, font=lf, fill=(150, 150, 160, 255))
proof.convert("RGB").save(OUT + "/trucker-hat-front-bordered-PROOF.png")
print("saved proof", proof.size)
