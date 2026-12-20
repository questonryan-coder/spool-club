"""v9868 restage: cone-next-to-queston plate at the CORRECTED Queston height (1.88 m).
One constant px/m for both subjects; cone proportions mirror the game's _drawCone."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.expanduser('~/workspace/spool-club-v9845'))
NB = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'
def F(s): return ImageFont.truetype(NB, s)

W, H = 1500, 2250
GROUND = 2040
PPM = (GROUND - 60) / 1.88  # px per metre; Queston 1.88 m fills to y=60
c = Image.new('RGBA', (W, H), (10, 13, 20, 255))
d = ImageDraw.Draw(c)

q = Image.open('art/crew-fullbody/queston-fullbody.png').convert('RGBA')
bb = q.getbbox(); q = q.crop(bb)
qh = int(1.88 * PPM)
q = q.resize((int(q.width * qh / q.height), qh), Image.LANCZOS)
c.alpha_composite(q, (90, GROUND - qh))

# cone: 0.71 m tall, base 0.36 m wide — trapezoid body, white band, base plate
ch = int(0.71 * PPM); cw_base = int(0.36 * PPM); cw_top = int(0.055 * PPM)
cx = 1060
top_y = GROUND - ch
d.polygon([(cx - cw_base//2, GROUND), (cx - cw_top//2, top_y), (cx + cw_top//2, top_y), (cx + cw_base//2, GROUND)], fill=(243, 118, 26))
# shading stripe
d.polygon([(cx - int(cw_base*0.16), GROUND), (cx - int(cw_top*0.4), top_y), (cx + int(cw_top*0.4), top_y), (cx + int(cw_base*0.16), GROUND)], fill=(255, 150, 60))
# white reflective band at ~55-72% height
b1 = GROUND - int(ch * 0.30); b2 = GROUND - int(ch * 0.47)
w1 = cw_base - (cw_base - cw_top) * 0.30; w2 = cw_base - (cw_base - cw_top) * 0.47
d.polygon([(cx - w1//2, b1), (cx - w2//2, b2), (cx + w2//2, b2), (cx + w1//2, b1)], fill=(232, 238, 244))
d.rectangle((cx - cw_base//2 - 14, GROUND - 12, cx + cw_base//2 + 14, GROUND), fill=(198, 96, 20))

# guides + labels
for x in range(60, W - 40, 26): d.line((x, 56, x + 14, 56), fill=(255, 210, 63), width=3)
for x in range(60, W - 40, 20): d.line((x, top_y, x + 11, top_y), fill=(64, 200, 255), width=3)
d.line((0, GROUND, W, GROUND), fill=(255, 210, 63), width=4)
d.text((110, 84), 'QUESTON — 1.88 m', font=F(64), fill=(255, 210, 63))
d.text((690, top_y - 92), 'STRIP CONE — 0.71 m', font=F(58), fill=(64, 200, 255))
d.text((690, top_y - 34), 'base 0.36 m · 28 in tall', font=F(40), fill=(235, 240, 246))
d.text((40, 2100), 'SCALE PLATE — Queston is real game art; the cone uses the', font=F(38), fill=(168, 182, 200))
d.text((40, 2150), "game's own _drawCone proportions, at true bible scale.", font=F(38), fill=(168, 182, 200))
c.convert('RGB').save('marketing/proof-v9857/cone-next-to-queston-scale.png')
print('cone plate rebuilt at 1.88 m, PPM =', round(PPM, 1))
