from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, subprocess, os

cut = Image.open('art/cut/maglevneedle.webp').convert('RGBA')
cut = cut.crop(cut.getchannel('A').getbbox())          # 700x128 native
def font(sz): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', sz)
NAVY = (10, 14, 28)
S = 4                                                   # canvas superscale over native cutout
CW, CH = 760*S, 300*S                                   # world canvas
VX, VY = 30*S, 96*S                                     # vehicle origin in world
WORLD = Image.new('RGBA', (CW, CH), NAVY + (255,))
d = ImageDraw.Draw(WORLD)
d.rectangle([0, 235*S, CW, CH], fill=(16, 18, 26, 255))             # asphalt
d.rectangle([0, 233*S, CW, 235*S], fill=(52, 58, 74, 255))          # strip edge line
veh = cut.resize((700*S, 128*S), Image.LANCZOS)
shadow = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
ImageDraw.Draw(shadow).ellipse([VX+40*S, (VY+118*S), VX+660*S, (VY+140*S)], fill=(0, 0, 0, 130))
WORLD = Image.alpha_composite(WORLD, shadow.filter(ImageFilter.GaussianBlur(6*S)))
WORLD.paste(veh, (VX, VY), veh)

# canopy piece + him, in vehicle-native coords
PPM = 700/26.0
seat_cx, sill_y = 390, 52
hx = seat_cx - 2.10/2*PPM; fx = seat_cx + 2.10/2*PPM
pts = []
for i in range(41):
    t = i/40
    x = hx + (fx-hx)*t
    y = sill_y - (0.45*PPM) * math.sin(math.pi * (0.15 + 0.85*t)) * (1 - 0.35*t)
    pts.append((x, y))
footprint = pts + [(fx, sill_y+7), (hx, sill_y+7)]
pm = Image.new('L', cut.size, 0); ImageDraw.Draw(pm).polygon(footprint, fill=255)
pm = pm.filter(ImageFilter.GaussianBlur(0.7))
piece = Image.new('RGBA', cut.size, (0, 0, 0, 0)); piece.paste(cut, (0, 0)); piece.putalpha(pm)
piece_big = piece.resize((700*S, 128*S), Image.LANCZOS)
# tub (dark opening) + him clipped to the footprint — nothing of him outside the opening
import numpy as _np
_arr = _np.array(cut.convert('RGB')).astype(_np.float32)
_dark = _arr.copy(); _dark[..., 0] *= 0.16; _dark[..., 1] *= 0.17; _dark[..., 2] *= 0.24
tub_native = Image.fromarray(_np.clip(_dark, 0, 255).astype(_np.uint8), 'RGB').convert('RGBA')
tub_native.putalpha(pm)
tub_big = tub_native.resize((700*S, 128*S), Image.LANCZOS)
pm_big = pm.resize((700*S, 128*S), Image.LANCZOS)
_above = [(hx, -80)] + pts + [(fx, -80)]
pmc = Image.new('L', cut.size, 0)
_cd2 = ImageDraw.Draw(pmc); _cd2.polygon(footprint, fill=255); _cd2.polygon(_above, fill=255)
pmc_big = pmc.filter(ImageFilter.GaussianBlur(0.7)).resize((700*S, 128*S), Image.LANCZOS)
seated = Image.open('art/crew-fullbody/kong-seated.png').convert('RGBA')
seated = seated.crop((0, 0, seated.width, int(seated.height*0.58)))   # UPPER TORSO ONLY (owner, Dec 19 16:59)
sh = round(0.667*PPM*S); sw = round(seated.width*sh/seated.height)
him = seated.resize((sw, sh), Image.LANCZOS)
him.putalpha(him.getchannel('A').filter(ImageFilter.GaussianBlur(0.8)))
# him centred in the tub (native origin from the measured plate: section origin (497,163) at ppmB=134.6 -> vehicle coords)
him_ox = VX + int((497/134.6 - 280/26.92 + 280/700*26.92/26.92) * 0 + 362)  # placeholder, set below
# measured: in section coords (x0=280 native) his origin was 497 at 134.6 px/m; native x = 280 + 497/5 = 379.4 -> origin in vehicle px:
him_ox = VX + int(380*S); him_oy = VY + int(40*S)   # centred on seat_cx=390; torso bottom at the sill
hinge = (VX + hx*S, VY + sill_y*S)

FPS = 30
LEAD, OPEN, HOLD, CLOSE, QUIET, TAIL = 15, 36, 48, 24, 12, 15
TOTAL = LEAD+OPEN+HOLD+CLOSE+QUIET+TAIL
def ease_out(t): return 1-(1-t)**3
def ease_in(t): return t*t
def smooth(t): return t*t*(3-2*t)

WIDE = (0, 30*S, CW, 270*S)                             # crop: whole vehicle
CLOSEUP = (VX+325*S, VY-8*S, VX+455*S, VY+65*S)          # crop: centred on the opening — upper torso centred in the dark area
def lerp_box(a, b, t):
    return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(4))

os.makedirs('/tmp/maglev_frames', exist_ok=True)
msg = "YOU'RE GOING DOWN."
for f in range(TOTAL):
    if f < LEAD: zt, ang, him_on, bub = 0.0, 0.0, False, 0.0
    elif f < LEAD+OPEN:
        t = (f-LEAD)/OPEN; zt = smooth(t); ang = 38*ease_out(t); him_on = ang > 20; bub = 0.0
    elif f < LEAD+OPEN+HOLD:
        t = (f-LEAD-OPEN)/HOLD; zt, ang, him_on = 1.0, 38.0, True
        bub = min(1.0, t*6) if t < 0.9 else max(0.0, 1-(t-0.9)*10)
    elif f < LEAD+OPEN+HOLD+CLOSE:
        t = (f-LEAD-OPEN-HOLD)/CLOSE; zt = 1.0; ang = 38*(1-ease_in(t)); him_on = ang > 20; bub = 0.0
    elif f < LEAD+OPEN+HOLD+CLOSE+QUIET:
        t = (f-LEAD-OPEN-HOLD-CLOSE)/QUIET; zt = 1-smooth(t); ang, him_on, bub = 0.0, False, 0.0
    else: zt, ang, him_on, bub = 0.0, 0.0, False, 0.0
    frame = WORLD.copy()
    if him_on or ang > 0.1:
        frame.paste(tub_big, (VX, VY), tub_big)
    if him_on:
        him_layer = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        him_layer.paste(him, (him_ox, him_oy), him)
        him_clip = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        him_clip.paste(him_layer, (0, 0), Image.composite(him_layer.getchannel('A'), Image.new('L', (CW, CH), 0),
                       Image.new('L', (CW, CH), 0)))
        # clip by the footprint mask placed at the vehicle origin
        mask_full = Image.new('L', (CW, CH), 0)
        mask_full.paste(pmc_big, (VX, VY))
        him_clip.putalpha(Image.composite(him_layer.getchannel('A'), Image.new('L', (CW, CH), 0), mask_full))
        him_clip.paste(him_layer, (0, 0), him_clip.getchannel('A'))
        frame = Image.alpha_composite(frame, him_clip)
    if ang > 0.1:
        lifted = piece_big.rotate(ang, resample=Image.BICUBIC, center=(hx*S, sill_y*S))
        veh_layer = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        veh_layer.paste(lifted, (VX, VY), lifted)
        frame = Image.alpha_composite(frame, veh_layer)
    box = lerp_box(WIDE, CLOSEUP, zt)
    view = frame.crop(box).resize((960, 540), Image.LANCZOS).convert('RGB')
    if bub > 0:
        # his head in view coords
        head_wx, head_wy = him_ox + sw*0.52, him_oy + sh*0.14
        vx = (head_wx - box[0]) * 960/(box[2]-box[0]); vy = (head_wy - box[1]) * 540/(box[3]-box[1])
        dd = ImageDraw.Draw(view)
        tf = font(30)
        tb = dd.textbbox((0, 0), msg, font=tf); tw, th = tb[2]-tb[0], tb[3]-tb[1]
        bcx, bcy = int(vx + tw*0.42), int(vy - th - 58)
        bw, bh = tw+52, th+36
        bx0, by0, bx1, by1 = bcx-bw//2, bcy-bh//2, bcx+bw//2, bcy+bh//2
        dd.rounded_rectangle([bx0, by0, bx1, by1], radius=24, fill=(255,255,255), outline=(10,10,14), width=4)
        dd.polygon([(bx0+44, by1-10), (bx0+84, by1-6), (int(vx)+8, int(vy)-8)], fill=(255,255,255), outline=(10,10,14), width=4)
        dd.line([(bx0+46, by1-12), (bx0+82, by1-8)], fill=(255,255,255), width=8)
        dd.text((bcx - tw/2 - tb[0], bcy - th/2 - tb[1]), msg, font=tf, fill=(10,10,14))
    view.save(f'/tmp/maglev_frames/f{f:03d}.png')
print('frames:', TOTAL)
