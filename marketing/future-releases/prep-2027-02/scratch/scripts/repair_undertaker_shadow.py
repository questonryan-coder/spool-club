# PROFILE GAUGE-return repair, #106 The Undertaker (Dec 26, 2026 shift).
# Defect (GAUGE FAIL, single claim): smoky ground-shadow remnant under/behind
# both tyres in the cutout, worst behind the rear tyre (y~600-716 band).
# Method: deterministic region-aware alpha removal ONLY. No generative edit.
# Rule (sprite space, 2800x728): zero alpha where a pixel is
#   - inside one of the two remnant zones (x/y windows below), AND
#   - below the body sill line for that zone (rear sill bottom <=635,
#     front-west sill bottom <=643, front-east is arch/tyre area), AND
#   - farther than R=166 px from that tyre's hub centre
#     (rear hub (540,560), front hub (2380,554) — the LOCKED centre-proof
#     centres; genuine tyre pixels below the sill lie within this radius,
#     incl. the flat contact patch, dist ~163 max; remnant lies beyond it).
# Everything outside the zones is byte-identical in alpha (WebP q92/m6
# re-encode verified alpha-lossless against v1: 0 alpha diff on a control
# re-encode). Master (2120x522) gets the identical rule evaluated in sprite
# coordinates via the known derivation map: sprite = master scaled by
# s=2746/2120, pasted at offset (27,40) (see process_undertaker.py).
# v1 copies preserved in scratch/undertaker-v1-shadow/ before overwrite.
import os
import numpy as np
from PIL import Image

BASE = '/home/hatch/workspace/spool-club-v9845/marketing/future-releases/prep-2027-02'
SPRITE = f'{BASE}/art/side/undertaker.webp'
MASTER = f'{BASE}/art/master/undertaker-master.png'
R = 166

def remnant_mask(X, Y, A):
    """X, Y, A are arrays in SPRITE coordinates. Returns bool mask to zero."""
    rear = (A > 0) & (Y >= 636) & (X >= 640) & (X < 900) & \
           (np.hypot(X - 540, Y - 560) > R)
    front_w = (A > 0) & (Y >= 645) & (X >= 2100) & (X < 2215) & \
              (np.hypot(X - 2380, Y - 554) > R)
    front_e = (A > 0) & (Y >= 636) & (X >= 2215) & (X < 2340) & \
              (np.hypot(X - 2380, Y - 554) > R)
    return rear, front_w, front_e

# --- sprite ---
im = Image.open(SPRITE).convert('RGBA')
arr = np.array(im)
H, W = arr.shape[:2]
Y, X = np.mgrid[0:H, 0:W]
zones = remnant_mask(X, Y, arr[:, :, 3].astype(int))
mask = zones[0] | zones[1] | zones[2]
for name, z in zip(['rear', 'front_west', 'front_east'], zones):
    yy, xx = np.where(z)
    print(f'sprite zone {name}: removed {int(z.sum())} px, '
          f'bbox x {xx.min()}-{xx.max()}, y {yy.min()}-{yy.max()}')
print(f'sprite total removed: {int(mask.sum())} px')
arr[mask, 3] = 0
out = Image.fromarray(arr)
print(f'sprite alpha bbox after: {out.getchannel("A").getbbox()} (v1: (27, 40, 2773, 716))')
tmp = SPRITE + '.tmp.webp'
out.save(tmp, 'WEBP', quality=92, method=6)
os.replace(tmp, SPRITE)
print(f'sprite saved: {SPRITE} {out.width}x{out.height} {os.path.getsize(SPRITE)} bytes')

# --- master (same rule, evaluated in sprite coordinates) ---
mim = Image.open(MASTER).convert('RGBA')
marr = np.array(mim)
MH, MW = marr.shape[:2]
s = 2746 / 2120
MY, MX = np.mgrid[0:MH, 0:MW]
SX = 27 + MX * s
SY = 40 + MY * s
mzones = remnant_mask(SX, SY, marr[:, :, 3].astype(int))
mmask = mzones[0] | mzones[1] | mzones[2]
for name, z in zip(['rear', 'front_west', 'front_east'], mzones):
    if z.sum():
        yy, xx = np.where(z)
        print(f'master zone {name}: removed {int(z.sum())} px, '
              f'bbox x {xx.min()}-{xx.max()}, y {yy.min()}-{yy.max()}')
print(f'master total removed: {int(mmask.sum())} px')
marr[mmask, 3] = 0
mout = Image.fromarray(marr)
print(f'master alpha bbox after: {mout.getchannel("A").getbbox()} (v1: (0, 0, 2120, 522))')
mout.save(MASTER)
print(f'master saved: {MASTER} {mout.width}x{mout.height} {os.path.getsize(MASTER)} bytes')
print('REPAIR DONE')
