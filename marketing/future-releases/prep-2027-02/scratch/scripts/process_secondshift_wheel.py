# AXLE wheel processing for #104 Second Shift — same proven route as
# process_understudy_wheel.py (#103): rembg (isnet-general-use) cutout ->
# alpha SOLIDIFIED (ramp hard, floor 16) -> master = native-resolution
# solidified cutout content (PNG, no upscale) -> sprite = downscaled
# transparent WebP (1024 square canvas, content centred) -> centre-proof
# (v9908 alpha-aware): only alpha>=128 samples scored; transparent samples
# never score as bright/opaque. Also emits the fitted-slots record and the
# GAUGE fit-check composite at AXLE's independently verified centres.
import os, json
import numpy as np
from PIL import Image
from rembg import remove, new_session

BASE = '/home/hatch/workspace/spool-club-v9845/marketing/future-releases/prep-2027-02'
RAW = f'{BASE}/scratch/raw'
session = new_session('isnet-general-use')

gen = Image.open(f'{RAW}/gen-secondshift-wheel.webp').convert('RGB')
print(f'raw generation: {gen.width}x{gen.height}')
cut = remove(gen, session=session)
a = cut.getchannel('A').point(lambda v: 0 if v < 16 else min(255, v * 4))
cut.putalpha(a)
gb = cut.getchannel('A').getbbox()
content = cut.crop(gb)
print(f'native cutout content: {content.width}x{content.height}; bbox {gb}')

os.makedirs(f'{BASE}/art/master', exist_ok=True)
os.makedirs(f'{BASE}/art/wheels', exist_ok=True)
master_path = f'{BASE}/art/master/secondshift-wheel-master.png'
content.save(master_path)
print(f'master banked: {master_path}')

def centre_proof(img, label):
    arr = np.array(img)
    alpha = arr[:, :, 3]
    opaque = alpha >= 128
    ys, xs = np.where(opaque)
    bbox_cx = (xs.min() + xs.max()) / 2
    bbox_cy = (ys.min() + ys.max()) / 2
    radius = ((xs.max() - xs.min() + 1) / 2 + (ys.max() - ys.min() + 1) / 2) / 2
    cent_cx, cent_cy = xs.mean(), ys.mean()
    img_cx, img_cy = (img.width - 1) / 2, (img.height - 1) / 2
    return {
        'subject': label,
        'px': [img.width, img.height],
        'alpha_bbox': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
        'radius_px_avg': round(float(radius), 1),
        'image_centre_px': [round(float(img_cx), 1), round(float(img_cy), 1)],
        'bbox_centre_px': [round(float(bbox_cx), 1), round(float(bbox_cy), 1)],
        'bbox_centre_offset_px': [round(float(bbox_cx - img_cx), 1), round(float(bbox_cy - img_cy), 1)],
        'bbox_centre_offset_pct_radius': [round(float((bbox_cx - img_cx) / radius * 100), 2), round(float((bbox_cy - img_cy) / radius * 100), 2)],
        'opaque_centroid_px': [round(float(cent_cx), 1), round(float(cent_cy), 1)],
        'opaque_centroid_offset_px': [round(float(cent_cx - img_cx), 1), round(float(cent_cy - img_cy), 1)],
        'opaque_centroid_offset_pct_radius': [round(float((cent_cx - img_cx) / radius * 100), 2), round(float((cent_cy - img_cy) / radius * 100), 2)],
        'opaque_pixel_count': int(opaque.sum()),
    }

proof_master = centre_proof(content, 'art/master/secondshift-wheel-master.png')
print(json.dumps(proof_master, indent=2))

# --- sprite: downscale to 1024 square transparent canvas, content centred ---
S = 1024
scale = (S - 16) / max(content.width, content.height)
spr_content = content.resize((round(content.width * scale), round(content.height * scale)), Image.LANCZOS)
canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
canvas.paste(spr_content, ((S - spr_content.width) // 2, (S - spr_content.height) // 2), spr_content)
sprite_path = f'{BASE}/art/wheels/secondshift-wheel.webp'
tmp = sprite_path + '.tmp.webp'
canvas.save(tmp, 'WEBP', quality=92, method=6)
os.replace(tmp, sprite_path)
print(f'sprite banked: {sprite_path} canvas {S}x{S}; content bbox {canvas.getchannel("A").getbbox()}')
proof_sprite = centre_proof(canvas, 'art/wheels/secondshift-wheel.webp')

proof = {
    'method': 'v9908 alpha-aware centre-proof: only alpha>=128 samples scored; transparent samples never score as bright/opaque. Centres: alpha-bbox centre and opaque-pixel centroid, each vs image centre.',
    'date': '2026-12-24',
    'car': 'secondshift',
    'computed_by': 'AXLE (Wheel Shop, THE LINE)',
    'master': proof_master,
    'sprite_check': proof_sprite,
}
with open(f'{BASE}/scratch/secondshift-wheel-centre-proof.json', 'w') as f:
    json.dump(proof, f, indent=2)
print('proof banked: scratch/secondshift-wheel-centre-proof.json')

# --- fitted slots: AXLE independently verified centres (see slots record) ---
CW, CH = 2800, 1000
slots = {
    'front': {'centre_px': [2297, 795], 'radius_px': 182},
    'rear': {'centre_px': [613, 797], 'radius_px': 185},
}
for s in slots.values():
    cx, cy = s['centre_px']
    s['cx'] = round(cx / CW, 4); s['cy'] = round(cy / CH, 4)
    s['rx'] = round(s['radius_px'] / CW, 4); s['ry'] = round(s['radius_px'] / CH, 4)

# --- fit-check composite: wheel sprite fitted into both arches ---
side = Image.open(f'{BASE}/art/side/secondshift.webp').convert('RGBA')
comp = side.copy()
spr = Image.open(sprite_path).convert('RGBA')
# sprite content radius as fraction of canvas: content bbox half-size / S
bb = spr.getchannel('A').getbbox()
content_r_px = (bb[2] - bb[0]) / 2       # content radius within the S-px sprite canvas
for s in slots.values():
    cx, cy = s['centre_px']; r = s['radius_px']
    size = round(r * S / content_r_px)   # canvas size whose content radius = r
    w = spr.resize((size, size), Image.LANCZOS)
    comp.paste(w, (round(cx - size / 2), round(cy - size / 2)), w)
fit_path = f'{BASE}/scratch/axle-fit-check-secondshift.png'
# panel: full fitted side on top, enlarged arch crops below for GAUGE
panel = Image.new('RGBA', (2800, 1000 + 560), (255, 255, 255, 255))
panel.paste(comp, (0, 0), comp)
for i, s in enumerate(slots.values()):
    cx, cy = s['centre_px']
    crop = comp.crop((cx - 280, cy - 280, cx + 280, cy + 280)).resize((560, 560), Image.LANCZOS)
    panel.paste(crop, (i * 580 + 40, 1020), crop)
panel.convert('RGB').save(fit_path)
print(f'fit-check banked: {fit_path}')
print('PROCESS DONE')
