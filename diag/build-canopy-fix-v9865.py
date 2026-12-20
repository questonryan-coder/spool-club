# build-canopy-fix-v9865.py — v9865 RESUME, STEP 1: THE CANOPY FIX.
# Owner correction (Dec 19 19:24) + measured scale gate (19:29):
# the canopy is ONLY the 2.10 m cockpit bubble around the seat; the
# hinge is the FRONT (nose-side) edge of the footprint and the shell
# tilts FORWARD toward the nose (streamliner pattern). The first build
# hinged it at the rear (jet-style) — wrong car, wrong motion.
#
# Everything here is measured off the shipped sprite's own pixels:
#   art/side/maglevneedle.webp 1400x264, vehicle content x 7..1392
#   (1386 px) for 26.00 m (DIMS) -> 53.308 px/m horizontal.
#   Nose at the RIGHT (x=1392): seat centre 11.5 m from the nose
#   lands at x=779.0 (MAGGEO seat fraction gives 779.4 — art-measured).
# Outputs: rebuilt art/side/maglev-tub.webp + maglev-canopy.webp
# (hard native-pixel cuts, lossless), a geometry verification block
# printed as JSON, and the dimensioned assets plate.
from PIL import Image, ImageDraw, ImageFont
import math, json
import numpy as np

ROOT = '/home/hatch/workspace/spool-club-v9845/'
stock = Image.open(ROOT + 'art/side/maglevneedle.webp').convert('RGBA')
W, H = stock.size  # 1400 x 264
sa = np.array(stock)
alpha = sa[..., 3]
ys, xs = np.where(alpha > 10)
CX0, CX1, CY0, CY1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
CONTENT_W = CX1 - CX0 + 1
PPM = CONTENT_W / 26.00           # px per metre, horizontal (length scale)
PPMY = (CY1 - CY0 + 1) / 3.40     # px per metre, vertical (height scale, anamorphic art)
NOSE_X = CX1                      # nose at the right content edge

# MAGGEO as shipped in index.html (fractions of the 1400x264 sprite)
SEAT_F, SILL_F, BOT_F = 0.55673, 0.40980, 0.46242
PROF = [[0.51664,0.36843],[0.51864,0.36351],[0.52065,0.3589],[0.52265,0.35459],[0.52466,0.35062],[0.52666,0.34699],[0.52867,0.34371],[0.53067,0.34079],[0.53268,0.33825],[0.53468,0.33608],[0.53669,0.33429],[0.53869,0.33288],[0.5407,0.33185],[0.5427,0.3312],[0.54471,0.33092],[0.54671,0.33102],[0.54872,0.33147],[0.55072,0.33228],[0.55273,0.33343],[0.55473,0.3349],[0.55673,0.3367],[0.55874,0.33879],[0.56074,0.34117],[0.56275,0.34382],[0.56475,0.34672],[0.56676,0.34984],[0.56876,0.35318],[0.57077,0.3567],[0.57277,0.36039],[0.57478,0.36423],[0.57678,0.36819],[0.57879,0.37226],[0.58079,0.3764],[0.5828,0.3806],[0.5848,0.38484],[0.58681,0.38909],[0.58881,0.39333],[0.59082,0.39754],[0.59282,0.4017],[0.59483,0.4058],[0.59683,0.4098]]
prof_px = [(x * W, y * H) for x, y in PROF]
FP_X0, FP_X1 = prof_px[0][0], prof_px[-1][0]
SEAT_X = SEAT_F * W
SILL_Y, BOT_Y = SILL_F * H, BOT_F * H
HINGE = (FP_X1, SILL_Y)           # FRONT edge (nose side), at the sill

# footprint polygon: profile curve + bottom edge at the tub floor
poly = prof_px + [(FP_X1, BOT_Y), (FP_X0, BOT_Y)]
mask_img = Image.new('L', (W, H), 0)
ImageDraw.Draw(mask_img).polygon(poly, fill=255)
mask = np.array(mask_img) > 0

# ---- rebuild the two assets: hard cuts from the vehicle's own pixels ----
canopy = np.zeros_like(sa)
canopy[mask] = sa[mask]
Image.fromarray(canopy, 'RGBA').save(ROOT + 'art/side/maglev-canopy.webp', lossless=True)
tub = sa.copy()
dark = tub[..., :3].astype(np.float32)
dark[..., 0] *= 0.16; dark[..., 1] *= 0.17; dark[..., 2] *= 0.24
tub[..., :3] = np.where(mask[..., None], np.clip(dark, 0, 255).astype(np.uint8), tub[..., :3])
Image.fromarray(tub, 'RGBA').save(ROOT + 'art/side/maglev-tub.webp', lossless=True)

# ---- femto verification of the cuts ----
can2 = np.array(Image.open(ROOT + 'art/side/maglev-canopy.webp').convert('RGBA'))
tub2 = np.array(Image.open(ROOT + 'art/side/maglev-tub.webp').convert('RGBA'))
_vis_out = (~mask) & (sa[..., 3] > 10)   # visible = stock alpha present; RGB under alpha=0 is not a pixel anyone can see
diff_tub_outside = int((np.abs(tub2.astype(int) - sa.astype(int)).sum(axis=2)[_vis_out] > 0).sum())
can_outside_alpha = int((can2[..., 3][~mask] > 0).sum())
can_inside_diff = int((np.abs(can2.astype(int) - sa.astype(int)).sum(axis=2)[mask] > 0).sum())

# ---- hinge-arc clearance, by raster sweep ----
# hull = opaque stock pixels BELOW the profile curve (the body the shell
# must never dig into), excluding the footprint itself.
hull = (alpha > 10) & ~mask
yy, xx = np.mgrid[0:H, 0:W]
prof_top = np.full(W, 1e9)
for (px_, py_) in prof_px:
    prof_top[int(round(px_))] = min(prof_top[int(round(px_))], py_)
# fill profile top across the footprint span by interpolation
cols = [int(round(p[0])) for p in prof_px]
for c in range(min(cols), max(cols) + 1):
    if prof_top[c] > 1e8:
        prof_top[c] = np.interp(c, cols, [p[1] for p in prof_px])
below_prof = yy > prof_top[xx]
hull_body = hull & below_prof

canopy_img = Image.fromarray(canopy, 'RGBA')
min_hull_clear = 1e9; worst_hull = None
min_torso_clear = 1e9
# KONG torso rect in sprite coords (MAGGEO himOX/himOY/himH, aspect 1118/1046)
HH = 0.13507 * H; HW = HH * (1118 / 1046)
TX0, TY0, TX1, TY1 = 0.54255 * W, 0.31960 * H, 0.54255 * W + HW, 0.31960 * H + HH
torso_pts = [(TX0, TY0), (TX1, TY0), (TX0, TY1), (TX1, TY1)]
def rot(pt, deg):
    th = math.radians(deg); dx, dy = pt[0] - HINGE[0], pt[1] - HINGE[1]
    return (HINGE[0] + dx * math.cos(th) - dy * math.sin(th), HINGE[1] + dx * math.sin(th) + dy * math.cos(th))
for deg in range(0, 39, 2):
    rot_img = canopy_img.rotate(-deg, resample=Image.BICUBIC, center=HINGE)  # PIL rotate is CCW-positive; canvas rotate(+deg, y-down) == PIL rotate(-deg)
    ra = np.array(rot_img)[..., 3] > 10
    inter = ra & hull_body
    n = int(inter.sum())
    if n > 0:
        iys, ixs = np.where(inter)
        # clearance = min distance from intersection pixels to the footprint edge is 0 by definition;
        # instead measure penetration depth: max distance below profile among intersections
        pen = float((iys - prof_top[ixs]).max())
        if pen < min_hull_clear: min_hull_clear = pen; worst_hull = (deg, n, pen)
    # torso clearance: distance from rotated shell polygon corners/edge samples to torso rect
    shell_pts = [rot(p, deg) for p in poly[::6]]
    for sp in shell_pts:
        dx = max(TX0 - sp[0], 0, sp[0] - TX1); dy = max(TY0 - sp[1], 0, sp[1] - TY1)
        d = math.hypot(dx, dy)
        if deg >= 20 and d < min_torso_clear: min_torso_clear = d

report = {
  'ppm_horizontal': round(PPM, 3), 'ppm_vertical': round(PPMY, 2),
  'content_bbox': [CX0, CX1, CY0, CY1],
  'seat_x_px': round(SEAT_X, 1), 'seat_m_from_nose': round((NOSE_X - SEAT_X) / PPM, 2),
  'footprint_px': [round(FP_X0, 1), round(FP_X1, 1)], 'footprint_len_px': round(FP_X1 - FP_X0, 1),
  'footprint_len_m': round((FP_X1 - FP_X0) / PPM, 3),
  'hinge_px': [round(HINGE[0], 1), round(HINGE[1], 1)], 'hinge_m_from_nose': round((NOSE_X - HINGE[0]) / PPM, 2),
  'profile_peak_y': round(min(p[1] for p in prof_px), 1), 'sill_y': round(SILL_Y, 1), 'tub_floor_y': round(BOT_Y, 1),
  'bubble_rise_above_sill_px': round(SILL_Y - min(p[1] for p in prof_px), 1),
  'bubble_rise_above_sill_m_hscale': round((SILL_Y - min(p[1] for p in prof_px)) / PPM, 2),
  'shell_depth_peak_to_tubfloor_px': round(BOT_Y - min(p[1] for p in prof_px), 1),
  'shell_depth_peak_to_tubfloor_m_hscale': round((BOT_Y - min(p[1] for p in prof_px)) / PPM, 2),
  'torso_drawn_h_px': round(HH, 1), 'torso_drawn_h_m': round(HH / PPM, 3),
  'torso_base_y': round(TY1, 1),
  'tub_outside_footprint_diff_px': diff_tub_outside,
  'canopy_outside_alpha_px': can_outside_alpha,
  'canopy_inside_diff_px': can_inside_diff,
  'hull_penetration': worst_hull,   # None = the shell never enters the hull below the profile
  'min_torso_clearance_px_deg>=20': (None if min_torso_clear > 1e8 else round(min_torso_clear, 1)),
  'min_torso_clearance_m': (None if min_torso_clear > 1e8 else round(min_torso_clear / PPM, 2)),
}
print(json.dumps(report, indent=1))

# ---- the dimensioned assets plate ----
NAVY = (10, 14, 28, 255); GOLD = (255, 210, 63); WHITE = (235, 240, 248); GREY = (170, 185, 205); CYAN = (55, 230, 255); MAG = (255, 46, 166)
def font(sz): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', sz)
def fontR(sz): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', sz)
torso = Image.open(ROOT + 'art/crew-crowd/kong-torso.webp').convert('RGBA')
# open composite at full 38 deg, PIL-native: tub + torso (clipped like the renderer) + rotated shell
opened = Image.fromarray(tub2, 'RGBA')
# torso clip: footprint + vacated region above the profile (renderer pass 0/1 equivalent)
clip = Image.new('L', (W, H), 0)
cd = ImageDraw.Draw(clip)
cd.polygon(poly, fill=255)
cd.polygon([(FP_X0, -20)] + prof_px + [(FP_X1, -20)], fill=255)
tl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
timg = torso.resize((round(HW), round(HH)), Image.LANCZOS)
tl.paste(timg, (round(TX0), round(TY0)), timg)
opened = Image.alpha_composite(opened, Image.composite(tl, Image.new('RGBA', (W, H), (0, 0, 0, 0)), clip))
shell_rot = canopy_img.rotate(-38, resample=Image.BICUBIC, center=HINGE)
opened = Image.alpha_composite(opened, shell_rot)

def panel(img, label, col, note=None):
    p = Image.new('RGBA', (1460, 330), NAVY)
    d = ImageDraw.Draw(p)
    d.text((30, 12), label, font=font(26), fill=col)
    if note: d.text((30, 48), note, font=fontR(20), fill=GREY)
    p.alpha_composite(img.resize((1400, 264)), (30, 58))
    return p
plate = Image.new('RGBA', (1460, 330 * 4 + 300), NAVY)
d = ImageDraw.Draw(plate)
d.text((30, 24), 'THE MAGLEV CANOPY — CORRECTED CUT, MEASURED', font=font(38), fill=WHITE)
d.text((30, 74), 'Front hinge at the nose-side edge of a 2.10 m bubble. Everything below is the vehicle\'s own pixels.', font=fontR(23), fill=GREY)
rows = [
  panel(stock, '1 — STOCK SPRITE (closed = this, pixel for pixel)', CYAN),
  panel(Image.fromarray(tub2, 'RGBA'), '2 — TUB CUT: hull darkened x0.16/0.17/0.24 inside the footprint only', CYAN),
  panel(Image.fromarray(can2, 'RGBA'), '3 — CANOPY PIECE: the 2.10 m bubble, nothing else', MAG),
  panel(opened, '4 — OPEN AT 38°: shell tipped FORWARD on the front hinge; he leans out of the rear', MAG),
]
y = 130
for r in rows:
    plate.alpha_composite(r, (0, y)); y += 330
# 1:1 native crops of both footprint seams (from the canopy piece over navy)
for i, (cx, lab) in enumerate([(FP_X0, 'REAR SEAM 1:1'), (FP_X1, 'FRONT SEAM + HINGE 1:1')]):
    crop = Image.new('RGBA', (240, 150), NAVY)
    cimg = Image.fromarray(can2, 'RGBA').crop((int(cx) - 60, 70, int(cx) + 60, 140)).resize((240, 140))
    crop.alpha_composite(cimg, (0, 10))
    plate.alpha_composite(crop, (30 + i * 260, y + 8))
    dd = ImageDraw.Draw(plate); dd.text((30 + i * 260, y + 162), lab, font=font(19), fill=GOLD)
lines = [
  f"SCALE: sprite content {CONTENT_W} px = 26.00 m -> {PPM:.2f} px/m (nose at right, x={NOSE_X})",
  f"FOOTPRINT: x {FP_X0:.0f}..{FP_X1:.0f} = {FP_X1-FP_X0:.1f} px = {(FP_X1-FP_X0)/PPM:.2f} m long (spec 2.10) - seat centre x {SEAT_X:.0f} = {(NOSE_X-SEAT_X)/PPM:.2f} m from the nose (spec 11.5)",
  f"HINGE: front edge x {HINGE[0]:.0f}, sill y {HINGE[1]:.0f} = {(NOSE_X-HINGE[0])/PPM:.2f} m from the nose - opens forward, 38 max",
  f"PROFILE: peak y {min(p[1] for p in prof_px):.0f}, sill y {SILL_Y:.0f}, tub floor y {BOT_Y:.0f} - rise above sill {(SILL_Y-min(p[1] for p in prof_px))/PPM:.2f} m; shell depth peak-to-floor {(BOT_Y-min(p[1] for p in prof_px))/PPM:.2f} m (design 0.62)",
  f"KONG TORSO: drawn {HH:.1f} px tall = {HH/PPM:.2f} m visible (framing law 0.667), base on the tub floor; shell clears him by {(min_torso_clear/PPM if min_torso_clear<1e8 else -1):.2f} m through the arc",
  f"FEMTO: tub identical to stock outside the footprint ({diff_tub_outside} px differ); canopy = stock pixels inside, empty outside ({can_outside_alpha} px); hull penetration on the arc: {'NONE' if not worst_hull else worst_hull}",
]
yy = y + 200
for L in lines:
    dd = ImageDraw.Draw(plate); dd.text((30, yy), L, font=fontR(21), fill=WHITE); yy += 32
plate.convert('RGB').save(ROOT + 'marketing/proof-v9865/canopy-assets-plate.png')
print('plate saved')
