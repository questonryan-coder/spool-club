#!/usr/bin/env python3
"""Monster staging v2: unified night strip, correct tree, clean grounding."""
import os, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps

ROOT = os.path.expanduser('~/workspace/spool-club')
OUT = os.path.join(ROOT, 'art/cut/staging/v2')
os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
from PIL import ImageFont
def font(s): return ImageFont.truetype(FB, s)
random.seed(11)

def backdrop(tree_side='right'):
    img = Image.new('RGB', (W, H), (5, 7, 12))
    d = ImageDraw.Draw(img, 'RGBA')
    # sky gradient
    for y in range(560):
        t = y / 560
        d.line([(0, y), (W, y)], fill=(int(4+10*t), int(6+14*t), int(12+24*t)))
    # floodlight glows
    glow = Image.new('RGBA', (W, H), (0,0,0,0)); gd = ImageDraw.Draw(glow)
    for cx in (260, 960, 1660):
        gd.ellipse([cx-320, -160, cx+320, 300], fill=(150, 180, 255, 42))
        gd.ellipse([cx-26, 58, cx+26, 86], fill=(235, 244, 255, 220))
    img = Image.alpha_composite(img.convert('RGBA'), glow.filter(ImageFilter.GaussianBlur(60)))
    d = ImageDraw.Draw(img, 'RGBA')
    # grandstand silhouette + crowd speckle (dark, blurred feel via low alpha)
    d.rectangle([0, 330, W, 520], fill=(10, 13, 20, 235))
    for _ in range(2600):
        x, y = random.uniform(0, W), random.uniform(345, 505)
        c = random.choice([(70,76,92),(92,84,74),(58,64,84),(110,96,80)])
        d.ellipse([x, y, x+3, y+4], fill=c+(42,))
    d.rectangle([0, 512, W, 560], fill=(26, 30, 40, 255))          # wall
    d.line([(0, 512), (W, 512)], fill=(120, 135, 160, 160), width=2)
    # asphalt with perspective
    d.polygon([(0,560),(W,560),(W,H),(0,H)], fill=(13,15,20,255))
    for i in range(900):  # asphalt grain
        x, y = random.uniform(0,W), random.uniform(565,H)
        v = random.randint(16, 42)
        d.point((x,y), fill=(v,v,v+4,255))
    # lane lines converging to vanishing point
    vp = (W+500, 545) if tree_side=='right' else (-500, 545)
    for ly in (640, 790, 985):
        d.line([(0 if tree_side=='right' else W, ly), vp], fill=(210,218,228,52), width=4)
    # tire marks
    for off in (-260, -120, 180, 320):
        d.line([(240+off, H), (vp[0], 560)], fill=(0,0,0,90), width=34)
    # starting line beam (vertical, at tree side)
    bx = 1565 if tree_side=='right' else 355
    beam = Image.new('RGBA',(W,H),(0,0,0,0)); bd = ImageDraw.Draw(beam)
    bd.line([(bx, 585), (bx + (60 if tree_side=='right' else -60), H)], fill=(245,197,66,200), width=7)
    img = Image.alpha_composite(img, beam.filter(ImageFilter.GaussianBlur(3)))
    return img

def tree(img, side='right'):
    """Realistic-ish Christmas tree: small, visored, ONLY staging bulbs lit."""
    x = 1635 if side=='right' else 205
    top, bw, bh = 300, 92, 400
    layer = Image.new('RGBA', (W,H), (0,0,0,0)); d = ImageDraw.Draw(layer)
    # glow behind staging bulbs
    d.ellipse([x-70, top-40, x+bw+70, top+150], fill=(255,170,40,60))
    layer = layer.filter(ImageFilter.GaussianBlur(28))
    img = Image.alpha_composite(img, layer); d = ImageDraw.Draw(img, 'RGBA')
    # pole + base
    d.rectangle([x+bw//2-5, top+bh, x+bw//2+5, 845], fill=(28,30,36,255))
    d.polygon([(x+8,860),(x+bw-8,860),(x+bw//2+16,838),(x+bw//2-16,838)], fill=(20,22,28,255))
    # housing
    d.rounded_rectangle([x, top, x+bw, top+bh], 12, fill=(12,13,16,255), outline=(70,76,88,255), width=2)
    # bulbs: (row_y, radius, color, lit) pre-stage, stage, 3 amber, green, red
    rows = [(34,11,(255,176,32),True),(76,11,(255,176,32),True),
            (132,17,(255,176,32),False),(190,17,(255,176,32),False),
            (248,17,(255,176,32),False),(310,17,(38,200,90),False),
            (362,17,(220,50,50),False)]
    for ry, r, col, lit in rows:
        for cx in (x+bw//2-22, x+bw//2+22):
            cy = top+ry
            d.ellipse([cx-r-5, cy-r-5, cx+r+5, cy+r+5], fill=(5,5,7,255))  # visor shade
            fill = col+(255,) if lit else tuple(int(c*0.22) for c in col)+(255,)
            d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=fill)
            if lit:
                d.ellipse([cx-r//3, cy-r//3, cx+r//3, cy+r//3], fill=(255,240,200,255))
    return img

def ground_car(img, car, cx, ground_y, color):
    """Contact shadow + neon reflection + car, grounded."""
    cw, ch = car.size
    x, y = int(cx-cw/2), int(ground_y-ch)
    sh = Image.new('RGBA',(W,H),(0,0,0,0)); sd = ImageDraw.Draw(sh)
    sd.ellipse([x+30, ground_y-34, x+cw-30, ground_y+26], fill=(0,0,0,215))
    sd.ellipse([x+cw*0.18, ground_y-20, x+cw*0.82, ground_y+18], fill=color+(70,))
    img = Image.alpha_composite(img, sh.filter(ImageFilter.GaussianBlur(22)))
    # reflection
    refl = ImageOps.flip(car).resize((cw, int(ch*0.42)))
    alpha = refl.split()[3].point(lambda a: int(a*0.20))
    refl.putalpha(alpha); refl = refl.filter(ImageFilter.GaussianBlur(7))
    img.alpha_composite(refl, (x, ground_y+4))
    img.alpha_composite(car, (x, y))
    return img

def titles(img, name, sub):
    d = ImageDraw.Draw(img, 'RGBA')
    # bottom scrim
    scrim = Image.new('RGBA',(W,H),(0,0,0,0)); sd = ImageDraw.Draw(scrim)
    for i in range(190):
        sd.line([(0,H-190+i),(W,H-190+i)], fill=(0,0,0,int(215*i/190)))
    img = Image.alpha_composite(img, scrim); d = ImageDraw.Draw(img,'RGBA')
    d.text((64,52), 'SPOOL CLUB · DRAG STRIP', font=font(30), fill=(235,240,248,255))
    d.rectangle([64,96,150,101], fill=(245,197,66,255))
    d.text((62,H-148), name, font=font(72), fill=(255,255,255,255),
           stroke_width=2, stroke_fill=(0,0,0,255))
    d.text((64,H-62), sub, font=font(30), fill=(245,197,66,255),
           stroke_width=1, stroke_fill=(0,0,0,255))
    return img

def feather_plate(src, box, size, night=False):
    """Scene crop with feathered edges (originals' studio-fade treatment)."""
    im = Image.open(src).convert('RGB').crop(box).resize(size, Image.LANCZOS)
    if night:  # daylight -> night grade
        im = ImageEnhance.Brightness(im).enhance(0.52)
        im = ImageEnhance.Color(im).enhance(0.72)
        blue = Image.new('RGB', im.size, (18,28,58))
        im = Image.blend(im, blue, 0.34)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.08)
    mask = Image.new('L', size, 0); md = ImageDraw.Draw(mask)
    md.rounded_rectangle([70,50,size[0]-70,size[1]-40], 90, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(46))
    out = im.convert('RGBA'); out.putalpha(mask)
    return out

def jesko_cutout():
    src = Image.open(os.path.join(ROOT,'merch/monsters/jesko-tee.png')).convert('RGB')
    # car in band: estimate crop then polygon mask (nose left in source)
    crop = src.crop((180,120,3980,1010))
    cw, ch = crop.size
    pts = [(0.015,0.62),(0.03,0.50),(0.10,0.42),(0.24,0.36),(0.36,0.20),(0.46,0.10),
           (0.60,0.08),(0.72,0.16),(0.84,0.30),(0.95,0.36),(0.995,0.44),(0.99,0.58),
           (0.96,0.72),(0.88,0.80),(0.80,0.97),(0.66,0.99),(0.58,0.84),(0.34,0.86),
           (0.26,0.99),(0.12,0.98),(0.05,0.82),(0.015,0.72)]
    mask = Image.new('L',(cw,ch),0); md = ImageDraw.Draw(mask)
    md.polygon([(x*cw,y*ch) for x,y in pts], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(6))
    out = crop.convert('RGBA'); out.putalpha(mask)
    out = ImageEnhance.Brightness(out).enhance(1.18)
    return ImageOps.mirror(out)  # nose right

CARS = []
# ZR1X — clean proof cutout
zr = Image.open(os.path.join(ROOT,'art/cut/zr1xv4e-v2-proof.png')).convert('RGBA')
zr = zr.resize((1420, int(1420*zr.height/zr.width)), Image.LANCZOS)
CARS.append(('zr1x','ZR1X V4-E','MONSTER KING · APPROACHING THE LINE','right',(150,60,255),zr,800,845))
# Improvised complete side profiles (spec-grounded, black bg) feathered in
def imp_plate(path, size):
    im=Image.open(path).convert('RGB')
    # crop to car bbox-ish: trim black borders
    gray=im.convert('L').point(lambda v:255 if v>14 else 0)
    bbox=gray.getbbox()
    if bbox: im=im.crop(bbox)
    im=im.resize(size, Image.LANCZOS)
    mask=Image.new('L',size,0); md=ImageDraw.Draw(mask)
    md.rounded_rectangle([50,40,size[0]-50,size[1]-30],80,fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(38))
    out=im.convert('RGBA'); out.putalpha(mask); return out
jk=imp_plate(os.path.join(ROOT,'art/cut/staging/v2/improvised/media-generation-jesko-side-complete-0-81e7890e-f4d0-4dae-860d-17d8ef361a33.webp'),(1500,390))
CARS.append(('jesko','JESKO ABSOLUT V4-E','MONSTER CLASS · APPROACHING THE LINE','right',(150,60,255),jk,800,845))
hz=imp_plate(os.path.join(ROOT,'art/cut/staging/v2/improvised/media-generation-hazard-side-complete-0-5042a124-25aa-460a-bb1e-c98e12bae026.webp'),(1420,800))
CARS.append(('hazard','HAZARD','DANGER · 2,000 HP · APPROACHING THE LINE','right',(255,120,30),hz,790,860))
ph=imp_plate(os.path.join(ROOT,'art/cut/staging/v2/improvised/media-generation-phantom-side-complete-0-decee78c-50af-4ddf-9c1e-560b6660840b.webp'),(1480,750))
CARS.append(('phantom','PHANTOM STRIKE','MONSTER CLASS · APPROACHING THE LINE','right',(255,130,20),ph,790,860))
cr=imp_plate(os.path.join(ROOT,'art/cut/staging/v2/improvised/media-generation-crx-side-complete-0-44581339-1c27-4a90-af62-0a1dc286cc45.webp'),(1420,820))
CARS.append(('crx','CARBON CR-X','MONSTER CLASS · APPROACHING THE LINE','right',(255,70,60),cr,790,865))

for slug, name, sub, side, color, car, cx, gy in CARS:
    img = backdrop(side)
    img = ground_car(img, car, cx, gy, color)
    img = tree(img, side)
    img = titles(img, name, sub)
    img.convert('RGB').save(os.path.join(OUT, f'{slug}-staging-v2.jpg'), quality=92)
    print(slug, 'done')

# contact sheet + before/after
names = ['zr1x','jesko','hazard','phantom','crx']
sheet = Image.new('RGB',(1280, 5*380),(8,10,14))
for i,n in enumerate(names):
    im = Image.open(os.path.join(OUT,f'{n}-staging-v2.jpg')).resize((1240,698//2))
    sheet.paste(im,(20,i*380+15))
sheet.save(os.path.join(OUT,'monsters-staging-v2-contact.jpg'),quality=90)
ba = Image.new('RGB',(1920, 5*560),(8,10,14))
for i,n in enumerate(names):
    old = Image.open(os.path.join(ROOT,f'art/cut/staging/{n}-staging.jpg')).resize((940,529))
    new = Image.open(os.path.join(OUT,f'{n}-staging-v2.jpg')).resize((940,529))
    ba.paste(old,(10,i*560+15)); ba.paste(new,(970,i*560+15))
ba.save(os.path.join(OUT,'before-after.jpg'),quality=88)
print('sheets done')
