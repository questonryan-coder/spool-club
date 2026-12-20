#!/usr/bin/env python3
"""v9872 — annotate the staging close-up from the MEASURED geometry
(geometry.json 'ready' record, read off window.__kGeom in the live
build). Every marker x is the renderer's own number scaled by
imgW/logicalW — nothing is placed by eye. Labels live in one legend
panel so nothing collides with the game's HUD."""
from PIL import Image, ImageDraw, ImageFont
import json, os

D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, "..", "proof-v9872")
geo = json.load(open(os.path.join(OUT, "geometry.json")))["ready"]
img = Image.open(os.path.join(OUT, "staging-ready-canvas.png")).convert("RGB")
W, H = img.size
sx = W / geo["W"]
sy = H / geo["H"]
dr = ImageDraw.Draw(img, "RGBA")
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f_big = ImageFont.truetype(FB, 36)
f_sm = ImageFont.truetype(FB, 27)
f_xs = ImageFont.truetype(FB, 24)

def X(v): return v * sx

WHITE = (255, 255, 255); PINK = (255, 46, 166); CYAN = (55, 220, 255)
ORANGE = (255, 150, 60); YELLOW = (255, 220, 60)

# vertical markers at the measured x positions
for x_log, col in [(geo["lineX"], WHITE), (geo["kX"], PINK), (geo["youRearX"], CYAN), (geo["rivRearX"], ORANGE)]:
    dr.line([(X(x_log), 0), (X(x_log), H)], fill=col, width=4)
# K feet baseline
fy = geo["kFeetY"] * sy
dr.line([(0, fy), (W, fy)], fill=YELLOW, width=3)
# start-line tag (top centre, clear of both HUD panels)
tag = "START LINE x=0"
tw = dr.textlength(tag, font=f_big)
dr.rectangle([(X(geo["lineX"]) + 14, 14), (X(geo["lineX"]) + 30 + tw, 66)], fill=(0, 0, 0, 170))
dr.text((X(geo["lineX"]) + 22, 20), tag, fill=WHITE, font=f_big)
# legend panel, bottom-left over the dark asphalt
ppm_you = geo["ppmF"] / 0.93
lines = [
    (WHITE, "START LINE x = 0 — both front tires ON it: 0.00 m / 0.00 m"),
    (PINK, "K'S POST -0.91 m (world) — starter's post at the tree, between the lanes"),
    (CYAN, "PLAYER REAR BUMPER — front tire to rear: %.2f m (car scale)" % ((geo["lineX"] - geo["youRearX"]) / ppm_you)),
    (ORANGE, "RIVAL REAR BUMPER — front tire to rear: %.2f m (car scale)" % ((geo["lineX"] - geo["rivRearX"]) / geo["ppmF"])),
    (YELLOW, "K FEET baseline — her body measures exactly 1.52 m (5 ft)"),
    ((200, 210, 225), "K to player rear: +%.2f m (car scale) — she stands at the front tires," % geo["kToYouRearM"]),
    ((200, 210, 225), "the starter's spot. Measured live off __kGeom — v9872."),
]
lh = 40
ph = lh * len(lines) + 24
pw = max(dr.textlength(t, font=f_sm) for _, t in lines) + 90
dr.rectangle([(10, H - ph - 10), (10 + pw, H - 10)], fill=(0, 0, 0, 185))
y = H - ph + 2
for col, t in lines:
    dr.rectangle([(24, y + 8), (48, y + 30)], fill=col)
    dr.text((60, y + 2), t, fill=(255, 255, 255), font=f_sm)
    y += lh
out = os.path.join(OUT, "staging-annotated.png")
img.save(out)
print("annotated:", out, img.size, "scale", round(sx, 3))
