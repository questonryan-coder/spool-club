from PIL import Image, ImageDraw, ImageFont
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def F(sz, bold=True): return ImageFont.truetype(FB if bold else FR, sz)
W, H = 1680, 1500
img = Image.new('RGB', (W, H), (8, 11, 22))
d = ImageDraw.Draw(img, 'RGBA')
truck = Image.open('art/cut/crushking.webp').convert('RGBA'); truck = truck.crop(truck.getchannel('A').getbbox())
ques = Image.open('art/crew-fullbody/queston-fullbody.png').convert('RGBA'); ques = ques.crop(ques.getchannel('A').getbbox())

d.text((60, 26), 'THE ENTIRE DRAGSTRIP  vs  CRUSH KING MONSTER TRUCK', font=F(34), fill=(240, 244, 255))
d.text((60, 70), 'One scale throughout. Strip per SCALE_BIBLE.world (NHRA): 1/4 mile racing surface + shutdown. Truck: 5.20 m long, 3.70 m tall, 66-inch tires.', font=F(19, False), fill=(150, 158, 175))

# ---------- PANEL A: the whole facility, 1.5 px/m ----------
d.text((60, 118), 'THE WHOLE STRIP — 1,021 m end to end', font=F(22), fill=(120, 220, 255))
PM = 1.5; X0, GY = 70, 392
total = 1021
d.rectangle([X0, GY - 26, X0 + total * PM, GY], fill=(26, 29, 40))                       # asphalt band
d.rectangle([X0, GY - 13, X0 + 402 * PM, GY - 11], fill=(200, 205, 220))                 # lane paint, racing part
d.rectangle([X0 + 402 * PM, GY - 26, X0 + total * PM, GY], fill=(34, 32, 40))            # shutdown darker
for i in range(14):                                                                      # sand trap hatch
    x = X0 + 985 * PM + i * 3.4
    d.line([x, GY - 26, x + 12, GY], fill=(150, 125, 80), width=2)
d.rectangle([X0, GY - 30, X0 + 3, GY + 4], fill=(255, 215, 90))                          # start line post
d.rectangle([X0 + 402 * PM, GY - 30, X0 + 402 * PM + 3, GY + 4], fill=(255, 120, 120))    # finish post
for mx in range(0, 1021, 122):                                                           # floodlight ticks
    d.line([X0 + mx * PM, GY - 26, X0 + mx * PM, GY - 40], fill=(90, 110, 150), width=2)
# the truck at the line, TRUE size at this scale: 7.8 x 5.6 px
tk = truck.resize((8, 6), Image.LANCZOS)
img.paste(tk, (X0 - 2, GY - 6), tk)
d.ellipse([X0 - 16, GY - 22, X0 + 18, GY + 12], outline=(255, 205, 70), width=2)
d.line([X0 + 14, GY - 18, X0 + 200, GY - 120], fill=(255, 205, 70), width=2)
big = truck.resize((230, int(230 * truck.height / truck.width)), Image.LANCZOS)
img.paste(big, (X0 + 205, GY - 236), big)
d.text((X0 + 205, GY - 58), 'CRUSH KING at the start line — the speck in the gold ring is its true size here', font=F(18), fill=(255, 205, 70))
d.text((X0, GY + 16), 'START', font=F(17), fill=(240, 244, 255))
d.text((X0 + 402 * PM - 60, GY + 16), '1/4 MILE — 402 m', font=F(17), fill=(255, 150, 150))
d.text((X0 + 700 * PM, GY + 16), 'SHUTDOWN — 619 m', font=F(17), fill=(170, 175, 190))
d.text((X0 + total * PM - 130, GY + 16), 'SAND TRAP', font=F(17), fill=(190, 165, 110))

# ---------- PANEL B: start-line zoom, 26 px/m ----------
Y0 = 486
d.text((60, Y0), 'THE START LINE, ZOOMED — same truck, same scale rules (22 px per metre)', font=F(22), fill=(120, 220, 255))
PM2 = 22; BX, BY = 70, 1420    # ground line
d.rectangle([BX, BY - 96, BX + 1560, BY], fill=(22, 24, 34))                            # asphalt (lane area)
d.rectangle([BX, BY - 96, BX + 1560, BY - 92], fill=(88, 96, 120))                      # far wall 1.07m ~ 28px shown cropped
for gx in range(0, 1560, 26):                                                            # metre ticks
    d.line([BX + gx, BY, BX + gx, BY + 8], fill=(90, 98, 120), width=1)
# FEMTO-PERFECT MAST (v9861 — the item-2 anatomy, same as the game mast + the mile plate):
#  footing at ground, tapered steel shaft 0.55 m base -> 0.30 m top, crossarm centre at exactly 24.4 m,
#  crossarm 1.80 m wide x 0.25 m deep, 4 luminaires 0.45 m wide x 0.55 m tall -> fixture top 25.08 m overall
_mx = BX + 304
_ca = BY - round(24.4 * PM2)                       # crossarm centre height: EXACTLY 24.4 m
d.polygon([(_mx - 0.275 * PM2, BY), (_mx + 0.275 * PM2, BY), (_mx + 0.15 * PM2, _ca), (_mx - 0.15 * PM2, _ca)], fill=(34, 42, 64))
d.rectangle([_mx - 0.90 * PM2, _ca - 0.125 * PM2, _mx + 0.90 * PM2, _ca + 0.125 * PM2], fill=(34, 42, 64))
for i in range(4):
    _fx = _mx + (i - 1.5) * 0.45 * PM2
    d.rectangle([_fx - 0.225 * PM2, _ca - 0.125 * PM2 - 0.55 * PM2, _fx + 0.225 * PM2, _ca - 0.125 * PM2], fill=(52, 62, 88))
    d.rectangle([_fx - 0.17 * PM2, _ca - 0.125 * PM2 - 0.42 * PM2, _fx + 0.17 * PM2, _ca - 0.125 * PM2 - 0.06 * PM2], fill=(235, 245, 255))
# height dimension bracket: ground -> crossarm
d.line([_mx - 26, BY, _mx - 26, _ca], fill=(255, 205, 70), width=1)
d.line([_mx - 30, BY, _mx - 22, BY], fill=(255, 205, 70), width=1)
d.line([_mx - 30, _ca, _mx - 22, _ca], fill=(255, 205, 70), width=1)
d.text((_mx - 118, _ca + 130), '24.4 m', font=F(16), fill=(255, 205, 70))
d.text((_mx + 18, _ca - 4), 'floodlight mast — 24.4 m to crossarm, 25.1 m overall', font=F(16, False), fill=(160, 175, 200))
# christmas tree 1.83 m at the line
TX = BX + 420
d.rectangle([TX, BY - 48, TX + 4, BY], fill=(40, 46, 64))
for i, c in enumerate([(86, 200, 255), (255, 196, 48), (255, 196, 48), (255, 196, 48), (52, 224, 96)]):
    d.ellipse([TX - 3, BY - 46 + i * 9, TX + 7, BY - 38 + i * 9], fill=c)
d.text((TX - 30, BY + 14), 'tree 1.83 m', font=F(16, False), fill=(160, 175, 200))
# start line checker
for r in range(6):
    for c in range(2):
        if (r + c) % 2 == 0:
            d.rectangle([BX + 460 + c * 7, BY - 84 + r * 14, BX + 467 + c * 7, BY - 70 + r * 14], fill=(215, 219, 232))
# THE TRUCK at the line: 5.20 m x 3.70 m
tw = int(5.20 * PM2); th = int(3.70 * PM2)
tk2 = truck.resize((tw, th), Image.LANCZOS)
img.paste(tk2, (BX + 474, BY - th), tk2)
d.text((BX + 474, BY + 14), 'CRUSH KING — 5.20 m × 3.70 m', font=F(18), fill=(255, 205, 70))
# Queston beside it: 1.88 m
qh = int(1.88 * PM2); qw = int(qh * ques.width / ques.height)
q2 = ques.resize((qw, qh), Image.LANCZOS)
img.paste(q2, (BX + 660, BY - qh), q2)
d.text((BX + 636, BY + 36), 'Queston 1.88 m', font=F(16, False), fill=(200, 205, 220))
# lane width bracket
d.line([BX + 900, BY - 96, BX + 900, BY - 20], fill=(120, 220, 255), width=2)
d.line([BX + 1101, BY - 96, BX + 1101, BY - 20], fill=(120, 220, 255), width=2)
d.line([BX + 900, BY - 58, BX + 1101, BY - 58], fill=(120, 220, 255), width=2)
d.text((BX + 930, BY - 84), 'one lane 9.14 m', font=F(16, False), fill=(120, 220, 255))
img.save('marketing/proof-v9859/dragstrip-vs-monster-truck-scale.png')
print('plate saved', img.size)
