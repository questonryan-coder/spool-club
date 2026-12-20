from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
import numpy as np

cut = Image.open('art/cut/maglevneedle.webp').convert('RGBA')
cut = cut.crop(cut.getchannel('A').getbbox())
def font(sz): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', sz)
def fontR(sz): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', sz)
NAVY=(10,14,28); GOLD=(255,210,63); WHITE=(235,240,248); GREY=(170,185,205); CYAN=(55,230,255); MAG=(255,46,166)
seated_src = Image.open('art/crew-fullbody/kong-seated.png').convert('RGBA')

SS = 2
W, H = 1400*SS, 640*SS
sec_src = cut.crop((280, 0, 560, 128)).resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=3, percent=68, threshold=2))
ppm = (1400 / (280/26.92)) * SS; seat = (390-280)/280*1400*SS; sill = 215*SS
hx = seat - 2.10/2*ppm; fx = seat + 2.10/2*ppm
pts = []
for i in range(81):
    t = i/80
    x = hx + (fx-hx)*t
    y = sill - (0.45*ppm) * math.sin(math.pi * (0.15 + 0.85*t)) * (1 - 0.35*t)
    pts.append((x, y))
footprint = pts + [(fx, sill+26*SS), (hx, sill+26*SS)]

def soft_mask(poly, blur=2.2):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur))

pm = soft_mask(footprint)
# his clip: the footprint PLUS the space the lifted piece vacates above the profile curve —
# his head and shoulders rise into that open air; everything below the profile stays footprint-bound
above = [(hx, -80*SS)] + pts + [(fx, -80*SS)]
pm_clip = Image.new('L', (W, H), 0)
_cd = ImageDraw.Draw(pm_clip); _cd.polygon(footprint, fill=255); _cd.polygon(above, fill=255)
pm_clip = pm_clip.filter(ImageFilter.GaussianBlur(2.2))
piece = Image.new('RGBA', (W, H), (0,0,0,0)); piece.paste(sec_src, (0,0)); piece.putalpha(pm)
closed = sec_src.copy()

# THE TUB, rebuilt: the vehicle's OWN hull inside the footprint, darkened to a shadowed recess.
# Panel lines and bronze shading show through — no black slab pasted over the machine.
arr = np.array(sec_src.convert('RGB')).astype(np.float32)
dark = arr.copy()
dark[..., 0] *= 0.16; dark[..., 1] *= 0.17; dark[..., 2] *= 0.24   # deep shadow, slight blue
tub_rgb = Image.fromarray(np.clip(dark, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
tub_mask = soft_mask(footprint, blur=3.2)
tub = Image.new('RGBA', (W, H), (0,0,0,0))
tub.paste(tub_rgb, (0, 0), tub_mask)

sh = round(1.15*ppm); sw = round(seated_src.width*sh/seated_src.height)
him_img = seated_src.resize((sw, sh), Image.LANCZOS)
him_img.putalpha(him_img.getchannel('A').filter(ImageFilter.GaussianBlur(1.1)))
hl = Image.new('RGBA', (W, H), (0,0,0,0)); hl.paste(him_img, (497*SS + 60, 163*SS), him_img)
clipped = Image.new('RGBA', (W, H), (0,0,0,0))
clipped.paste(hl, (0,0), Image.composite(hl.getchannel('A'), Image.new('L', (W, H), 0), pm_clip))
lifted = piece.rotate(38, resample=Image.BICUBIC, center=(hx, sill))
sh_mask = lifted.getchannel('A').filter(ImageFilter.GaussianBlur(9))
shadow = Image.new('RGBA', (W, H), (0,0,0,0))
shadow.paste(Image.new('RGBA', (W, H), (0,0,0,255)), (6*SS, 10*SS), sh_mask.point(lambda a: int(a*0.45)))
opened = Image.new('RGBA', (W, H), (0,0,0,0)); opened.paste(sec_src, (0,0))
opened = Image.alpha_composite(opened, tub)
opened = Image.alpha_composite(opened, clipped)
opened = Image.alpha_composite(opened, shadow)
opened = Image.alpha_composite(opened, lifted)
dd = ImageDraw.Draw(opened); dd.ellipse([hx-8*SS, sill-8*SS, hx+8*SS, sill+8*SS], fill=GOLD)

def finish(im):
    small = im.resize((1400, 640), Image.LANCZOS)
    bg = Image.new('RGBA', (1400, 640), NAVY + (255,))
    return Image.alpha_composite(bg, small).convert('RGB')

closed_f = finish(closed)
opened_f = finish(opened)
d = ImageDraw.Draw(opened_f)
msg = "YOU'RE GOING DOWN."
tf = font(44)
tb = d.textbbox((0, 0), msg, font=tf)
tw, th = tb[2]-tb[0], tb[3]-tb[1]
bcx, bcy = 905, 82
bw, bh = tw + 76, th + 52
bx0, by0, bx1, by1 = bcx-bw//2, bcy-bh//2, bcx+bw//2, bcy+bh//2
head = (578, 178)
d.rounded_rectangle([bx0, by0, bx1, by1], radius=36, fill=(255,255,255), outline=(10,10,14), width=5)
d.polygon([(bx0+64, by1-16), (bx0+128, by1-8), (head[0]+14, head[1]-14)], fill=(255,255,255), outline=(10,10,14), width=5)
d.line([(bx0+66, by1-18), (bx0+126, by1-11)], fill=(255,255,255), width=12)
d.text((bcx - tw/2 - tb[0], bcy - th/2 - tb[1]), msg, font=tf, fill=(10,10,14))

plate2 = Image.new('RGB', (1520, 1560), NAVY)
d = ImageDraw.Draw(plate2)
d.text((60, 30), 'THE CANOPY — MADE OF THE ACTUAL VEHICLE', font=font(46), fill=WHITE)
d.text((60, 92), 'He exists only in the open canopy — and that is when he says it', font=fontR(27), fill=GREY)
plate2.paste(closed_f, (60, 190))
d = ImageDraw.Draw(plate2)
d.text((60, 152), 'CLOSED — the regular vehicle, exactly as it ships. No driver to see', font=font(27), fill=CYAN)
plate2.paste(opened_f, (60, 880))
d = ImageDraw.Draw(plate2)
d.text((60, 842), 'OPEN — centred in the shadowed recess of the hull itself, arm inside, and the line', font=font(27), fill=MAG)
plate2.save('marketing/proof-v9859/maglev-canopy-on-vehicle.png')

plate = Image.new('RGB', (1520, 2240), NAVY)
d = ImageDraw.Draw(plate)
d.text((60, 30), 'THE MAGLEV MOMENT — THE WHOLE SEQUENCE', font=font(46), fill=WHITE)
d.text((60, 92), 'Open 1.2 s, the line holds 1.6 s, close 0.8 s, quiet 0.4 s — then the tree. Total 4.0 s', font=fontR(27), fill=GREY)
plate.paste(closed_f, (60, 190))
d = ImageDraw.Draw(plate)
d.text((60, 152), '1 — THE REGULAR VEHICLE', font=font(27), fill=CYAN)
plate.paste(opened_f, (60, 880))
d = ImageDraw.Draw(plate)
d.text((60, 842), '2 — THE CANOPY OPENS, HE SAYS IT', font=font(27), fill=MAG)
plate.paste(closed_f, (60, 1570))
d = ImageDraw.Draw(plate)
d.text((60, 1532), '3 — CLOSED AGAIN: THE REGULAR VEHICLE, PIXEL FOR PIXEL', font=font(27), fill=CYAN)
plate.save('marketing/proof-v9859/maglev-moment-sequence.png')
print('plates rebuilt with the hull-shadow tub')
