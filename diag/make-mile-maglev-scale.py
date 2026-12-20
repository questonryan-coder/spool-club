from PIL import Image, ImageDraw, ImageFont
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def F(sz, bold=True): return ImageFont.truetype(FB if bold else FR, sz)
W, H = 1680, 1260
img = Image.new('RGB', (W, H), (8, 11, 22))
d = ImageDraw.Draw(img, 'RGBA')
mag = Image.open('art/cut/maglevneedle.webp').convert('RGBA'); mag = mag.crop(mag.getchannel('A').getbbox())
ques = Image.open('art/crew-fullbody/queston-fullbody.png').convert('RGBA'); ques = ques.crop(ques.getchannel('A').getbbox())
MW, MH = 700, 128   # native cutout; 26.00 m long -> profile height = 128/700*26 = 4.75 m

d.text((60, 26), 'THE 1-MILE DRAG  vs  THE BIGGEST MACHINE IN THE GAME', font=F(33), fill=(240, 244, 255))
d.text((60, 68), 'One scale throughout. The mile: 1,609.34 m of racing surface + 619 m shutdown. Biggest vehicle: MAGLEV NEEDLE — 26.00 m long, the longest machine in the fleet.', font=F(18, False), fill=(150, 158, 175))

# ---------- PANEL A: the whole mile + shutdown, 0.68 px/m ----------
d.text((60, 116), 'THE WHOLE RUN — 2,228 m end to end', font=F(22), fill=(120, 220, 255))
PM = 0.68; X0, GY = 70, 400
total = 2228
d.rectangle([X0, GY - 22, X0 + total * PM, GY], fill=(26, 29, 40))
d.rectangle([X0, GY - 11, X0 + 1609.34 * PM, GY - 9], fill=(200, 205, 220))
d.rectangle([X0 + 1609.34 * PM, GY - 22, X0 + total * PM, GY], fill=(34, 32, 40))
for i in range(12):
    x = X0 + 2196 * PM + i * 2.6
    d.line([x, GY - 22, x + 9, GY], fill=(150, 125, 80), width=2)
d.rectangle([X0, GY - 26, X0 + 3, GY + 4], fill=(255, 215, 90))
d.rectangle([X0 + 402.34 * PM, GY - 26, X0 + 402.34 * PM + 2, GY + 4], fill=(120, 200, 255))
d.rectangle([X0 + 1609.34 * PM, GY - 26, X0 + 1609.34 * PM + 3, GY + 4], fill=(255, 120, 120))
for mx in range(0, 2229, 200):
    d.line([X0 + mx * PM, GY - 22, X0 + mx * PM, GY - 34], fill=(90, 110, 150), width=2)
# the Maglev at the line, TRUE size at this scale: 26 m x 4.75 m -> 17.7 x 3.2 px
mw = round(26.00 * PM); mh = round(4.75 * PM)
tk = mag.resize((mw, mh), Image.LANCZOS)
img.paste(tk, (X0, GY - mh), tk)
d.ellipse([X0 - 13, GY - 17, X0 + 31, GY + 13], outline=(255, 205, 70), width=2)
d.line([X0 + 24, GY - 12, X0 + 205, GY - 108], fill=(255, 205, 70), width=2)
big = mag.resize((430, int(430 * mag.height / mag.width)), Image.LANCZOS)
img.paste(big, (X0 + 205, GY - 240), big)
d.text((X0 + 205, GY - 148), 'MAGLEV NEEDLE at the start line — the bronze sliver in the gold ring is its true size here', font=F(18), fill=(255, 205, 70))
d.text((X0, GY + 14), 'START', font=F(17), fill=(240, 244, 255))
d.text((X0 + 402.34 * PM - 52, GY + 14), '1/4 MILE — 402 m', font=F(16), fill=(120, 200, 255))
d.text((X0 + 1609.34 * PM - 70, GY + 14), '1 MILE — 1,609 m', font=F(17), fill=(255, 150, 150))
d.text((X0 + 1850 * PM, GY + 14), 'SHUTDOWN', font=F(16), fill=(170, 175, 190))
d.text((X0 + total * PM - 96, GY + 14), 'SAND TRAP', font=F(16), fill=(190, 165, 110))

# ---------- PANEL B: start-line zoom, 13 px/m ----------
Y0 = 492
d.text((60, Y0), 'THE START LINE, ZOOMED — the biggest machine at true size (13 px per metre)', font=F(22), fill=(120, 220, 255))
PM2 = 13; BX, BY = 70, 1180
d.rectangle([BX, BY - 60, BX + 1560, BY], fill=(22, 24, 34))
d.rectangle([BX, BY - 60, BX + 1560, BY - 57], fill=(88, 96, 120))
for gx in range(0, 1560, 13):
    d.line([BX + gx, BY, BX + gx, BY + 7], fill=(90, 98, 120), width=1)
# FEMTO-PERFECT MAST (owner, Dec 19): real sports-lighting anatomy at exact scale (13 px/m)
#  footing at ground, tapered steel shaft 0.55 m base -> 0.30 m top, crossarm centre at exactly 24.4 m,
#  crossarm 1.80 m wide x 0.25 m deep, 4 luminaires 0.45 m wide x 0.55 m tall -> fixture top 25.08 m overall
_mx = BX + 132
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
TX = BX + 240
d.rectangle([TX, BY - 24, TX + 3, BY], fill=(40, 46, 64))
for i, c in enumerate([(86, 200, 255), (255, 196, 48), (255, 196, 48), (255, 196, 48), (52, 224, 96)]):
    d.ellipse([TX - 2, BY - 23 + i * 5, TX + 4, BY - 18 + i * 5], fill=c)
d.text((TX - 26, BY + 12), 'tree 1.83 m', font=F(15, False), fill=(160, 175, 200))
for r in range(4):
    for c in range(2):
        if (r + c) % 2 == 0:
            d.rectangle([BX + 262 + c * 4, BY - 52 + r * 13, BX + 266 + c * 4, BY - 39 + r * 13], fill=(215, 219, 232))
# THE MAGLEV at the line: 26.00 m long, profile 4.75 m
tw = int(26.00 * PM2); th = int(4.75 * PM2)
tk2 = mag.resize((tw, th), Image.LANCZOS)
img.paste(tk2, (BX + 272, BY - th - 6), tk2)
d.text((BX + 272, BY + 12), 'MAGLEV NEEDLE — 26.00 m long', font=F(18), fill=(255, 205, 70))
qh = int(1.88 * PM2); qw = int(qh * ques.width / ques.height)
q2 = ques.resize((qw, qh), Image.LANCZOS)
img.paste(q2, (BX + 640, BY - qh), q2)
d.text((BX + 622, BY + 34), 'Queston 1.88 m', font=F(15, False), fill=(200, 205, 220))
d.line([BX + 800, BY - 60, BX + 800, BY - 16], fill=(120, 220, 255), width=2)
d.line([BX + 919, BY - 60, BX + 919, BY - 16], fill=(120, 220, 255), width=2)
d.line([BX + 800, BY - 38, BX + 919, BY - 38], fill=(120, 220, 255), width=2)
d.text((BX + 806, BY - 58), 'one lane 9.14 m', font=F(15, False), fill=(120, 220, 255))
d.text((BX + 1080, BY - 40), '62 Maglevs, nose to tail, = one mile', font=F(19), fill=(240, 244, 255))
img.save('marketing/proof-v9859/mile-vs-biggest-vehicle-scale.png')
print('plate saved', img.size)
