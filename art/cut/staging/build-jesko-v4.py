#!/usr/bin/env python3
"""Jesko Absolut V4: research-true body -> game cutout, staging v4, tee front v4."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont
from scipy import ndimage

ROOT = os.path.expanduser('~/workspace/spool-club')
SRC = f'{ROOT}/merch/monsters/seg/media-generation-jesko-absolut-v4-body3-0-8840b82d-124b-49ef-9031-9e111c1189e7.webp'
GLOW = (150, 60, 255)

def cutout():
    im = Image.open(SRC).convert('RGB')
    arr = np.array(im).astype(np.int16)
    lum = arr.max(axis=2)
    # near-black background connected to edges = transparent; enclosed dark car/glass kept
    bg_like = lum < 26
    lab, n = ndimage.label(bg_like)
    edge = set(np.unique(np.concatenate([lab[0,:], lab[-1,:], lab[:,0], lab[:,-1]]))) - {0}
    bg = np.isin(lab, list(edge))
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    # soft edge: blur alpha, but keep interior solid
    a = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(1.6))
    out = im.convert('RGBA'); out.putalpha(a)
    bbox = out.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    out = out.crop(bbox)
    # trim faint underglow smear rows at very bottom (keep neon line, drop diffuse pool)
    return out

def enhance(im):
    rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(1.10)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.08)
    rgb = ImageEnhance.Color(rgb).enhance(1.15)
    rgb = ImageEnhance.Sharpness(rgb).enhance(1.25)
    out = rgb.convert('RGBA'); out.putalpha(im.getchannel('A')); return out

def halo(car, color, blur, alpha):
    a = car.getchannel('A').filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v*alpha))
    h = Image.new('RGBA', car.size, color+(0,)); h.putalpha(a); return h

car = enhance(cutout())
car.save(f'{ROOT}/merch/monsters/seg/jesko-body-v4.png')
print('body', car.size, 'ratio', round(car.width/car.height, 2))

# ---- game cutout: 620 canvas, car 600 wide (scale band), nose-right already ----
dw = 600; dh = round(car.height*dw/car.width)
small = car.resize((dw, dh), Image.LANCZOS)
ch = dh + 26
dc = Image.new('RGBA', (620, ch), (0,0,0,0))
dx, dy = (620-dw)//2, ch-dh-10
sh = Image.new('RGBA', (620, ch), (0,0,0,0)); sd = ImageDraw.Draw(sh)
sd.ellipse([dx+18, ch-30, dx+dw-18, ch-2], fill=GLOW+(150,))
dc.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
dc.alpha_composite(halo(small, GLOW, 7, 0.35), (dx, dy))
dc.alpha_composite(small, (dx, dy))
dc.save(f'{ROOT}/art/cut/jeskov4e.png')
print('cutout', dc.size)

# ---- tee front v4 (same recipe as v2/v3) ----
W = 4300; H = round(car.height*W/car.width)
big = car.resize((W, H), Image.LANCZOS)
canvas = Image.new('RGBA', (4500, 5400), (0,0,0,0))
x, y = (4500-W)//2, 1250
canvas.alpha_composite(halo(big, GLOW, 90, 0.55), (x, y))
canvas.alpha_composite(big, (x, y))
refl = big.transpose(Image.FLIP_TOP_BOTTOM).resize((W, int(H*0.32)), Image.LANCZOS)
ra = np.array(refl).astype(np.float32)
ra[...,3] *= np.linspace(0.34, 0.0, refl.height)[:,None]
canvas.alpha_composite(Image.fromarray(np.clip(ra,0,255).astype(np.uint8)), (x, y+H-6))
d = ImageDraw.Draw(canvas)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 190)
txt = 'M O N S T E R   C L A S S'
d.text(((4500-d.textlength(txt, font=f))//2, y+H+int(H*0.32)+90), txt, font=f, fill=(245,197,66,255))
canvas.save(f'{ROOT}/merch/monsters/jesko-front-v4.png')
# tee mockup proof on black
mock = Image.new('RGB', (900, 1080), (12,12,14))
mock.paste(canvas.resize((900,1080), Image.LANCZOS), (0,0), canvas.resize((900,1080), Image.LANCZOS))
mock.save(f'{ROOT}/merch/monsters/jesko-tee-v4-mockup.jpg', quality=92)
print('tee front + mockup done')

# ---- staging v4: reuse v2 backdrop/tree/ground/titles ----
src = open(f'{ROOT}/art/cut/staging/build-v2.py').read()
head = src.split('def feather_plate')[0]
g = {}
exec(head, g)
img = g['backdrop']('right')
img = g['tree'](img, 'right')
cw = 1330; chh = round(car.height*cw/car.width)
img = g['ground_car'](img, car.resize((cw, chh), Image.LANCZOS), 790, 855, GLOW)
img = g['titles'](img, 'JESKO ABSOLUT V4-E', 'MONSTER CLASS · APPROACHING THE LINE')
os.makedirs(f'{ROOT}/art/cut/staging/v4', exist_ok=True)
img.convert('RGB').save(f'{ROOT}/art/cut/staging/v4/jesko-staging-v4.jpg', quality=92)
print('staging done', cw, chh)

# ---- scale check beside ZR1X at 216px render ----
rows = []
for name, p in [('zr1x orig-std', 'art/cut/zr1xv4e.png'), ('jesko v4', 'art/cut/jeskov4e.png')]:
    im = Image.open(f'{ROOT}/{p}').convert('RGBA')
    im = im.resize((216, round(im.height*216/im.width)), Image.LANCZOS)
    rows.append((name, im))
sheet = Image.new('RGB', (560, 340), (8,10,14)); d = ImageDraw.Draw(sheet)
f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
yy = 20
for name, im in rows:
    d.text((16, yy+30), name, font=f2, fill=(245,197,66))
    sheet.paste(im, (300, yy), im); yy += 160
sheet.save(f'{ROOT}/art/cut/jesko-v4-scale-check.jpg', quality=92)
print('scale check done')
