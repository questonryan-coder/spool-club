# AXLE wheel processing for #105 Hush Money — same proven route as
# process_secondshift_wheel.py (#104): rembg (isnet-general-use) cutout ->
# alpha SOLIDIFIED (ramp hard, floor 16) -> master = native-resolution
# solidified cutout content (PNG, no upscale) -> sprite = downscaled
# transparent WebP (1024 square canvas, content centred) -> centre-proof
# (v9908 alpha-aware): only alpha>=128 samples scored; transparent samples
# never score as bright/opaque. Also emits the fitted-slots record and the
# GAUGE fit-check composite at AXLE's independently grounded centres.
import os, json
import numpy as np
from PIL import Image
from rembg import remove, new_session

BASE = '/home/hatch/workspace/spool-club-v9845/marketing/future-releases/prep-2027-02'
RAW = f'{BASE}/scratch/raw'
session = new_session('isnet-general-use')

gen = Image.open(f'{RAW}/gen-hushmoney-wheel.webp').convert('RGB')
print(f'raw generation: {gen.width}x{gen.height}')
cut = remove(gen, session=session)
a = cut.getchannel('A').point(lambda v: 0 if v < 16 else min(255, v * 4))
cut.putalpha(a)
gb = cut.getchannel('A').getbbox()
content = cut.crop(gb)
print(f'native cutout content: {content.width}x{content.height}; bbox {gb}')

os.makedirs(f'{BASE}/art/master', exist_ok=True)
os.makedirs(f'{BASE}/art/wheels', exist_ok=True)
master_path = f'{BASE}/art/master/hushmoney-wheel-master.png'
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

proof_master = centre_proof(content, 'art/master/hushmoney-wheel-master.png')
print(json.dumps(proof_master, indent=2))

S = 1024
scale = (S - 16) / max(content.width, content.height)
spr_content = content.resize((round(content.width * scale), round(content.height * scale)), Image.LANCZOS)
canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
canvas.paste(spr_content, ((S - spr_content.width) // 2, (S - spr_content.height) // 2), spr_content)
sprite_path = f'{BASE}/art/wheels/hushmoney-wheel.webp'
tmp = sprite_path + '.tmp.webp'
canvas.save(tmp, 'WEBP', quality=92, method=6)
os.replace(tmp, sprite_path)
print(f'sprite banked: {sprite_path} canvas {S}x{S}; content bbox {canvas.getchannel("A").getbbox()}')
proof_sprite = centre_proof(canvas, 'art/wheels/hushmoney-wheel.webp')

proof = {
    'method': 'v9908 alpha-aware centre-proof: only alpha>=128 samples scored; transparent samples never score as bright/opaque. Centres: alpha-bbox centre and opaque-pixel centroid, each vs image centre.',
    'date': '2026-12-25',
    'car': 'hushmoney',
    'computed_by': 'AXLE (Wheel Shop, THE LINE)',
    'master': proof_master,
    'sprite_check': proof_sprite,
}
with open(f'{BASE}/scratch/hushmoney-wheel-centre-proof.json', 'w') as f:
    json.dump(proof, f, indent=2)
print('proof banked: scratch/hushmoney-wheel-centre-proof.json')

# --- fitted slots: AXLE independently grounded centres (see slots record) ---
CW, CH = 2800, 824
slots = {
    'front': {'centre_px': [2298, 617], 'radius_px': 177},
    'rear': {'centre_px': [611, 626], 'radius_px': 181},
}
for s in slots.values():
    cx, cy = s['centre_px']
    s['cx'] = round(cx / CW, 4); s['cy'] = round(cy / CH, 4)
    s['rx'] = round(s['radius_px'] / CW, 4); s['ry'] = round(s['radius_px'] / CH, 4)

record = {
    'car': 'hushmoney', 'name': 'Hush Money', 'roster': 105,
    'season': 'February 2027, Sleeper Season', 'pairing': 'same',
    'design': 'Polished chrome luxury wheel: ten slender polished split spokes, dark drilled brake disc behind the spokes, plain smooth round chrome centre cap with NO emblem, glyph or lettering anywhere, 5 lug nuts with exactly ONE painted bright red (upper-right) as the single asymmetric marker per the Wheel Motion Standard, single valve stem at the lower-right rim edge, black tyre with tread blocks, no tire-brand lettering. Same design front and rear: the side art draws the identical polished multi-spoke wheel at both positions at the same size, no staggered or skinny/wide split.',
    'master': 'art/master/hushmoney-wheel-master.png',
    'sprite': 'art/wheels/hushmoney-wheel.webp',
    'centre_proof': {
        'method': proof['method'],
        'master_px': proof_master['px'],
        'radius_px_avg': proof_master['radius_px_avg'],
        'bbox_centre_offset_px': proof_master['bbox_centre_offset_px'],
        'bbox_centre_offset_pct_radius': proof_master['bbox_centre_offset_pct_radius'],
        'opaque_centroid_offset_px': proof_master['opaque_centroid_offset_px'],
        'opaque_centroid_offset_pct_radius': proof_master['opaque_centroid_offset_pct_radius'],
    },
    'slots_measured_from_side_sprite': {
        'side_sprite': 'art/side/hushmoney.webp',
        'canvas_px': [CW, CH],
        'method': 'Measured by AXLE (Wheel Shop) 2026-12-25, grounded on the HUBCAP DISC (the #104 lesson), NOT copied from PROFILE. Four readings: (1) visual lug/disc read on 4x hub crops with grid (front ~(2290,615), rear ~(602,624) — soft-crop read, biased low-x); (2) 180-degree rotational-symmetry search over the hub/rim annulus (front (2296,618), rear (609,627)); (3) visual grounding on plain hub crops (front (2300,617), rear (615,638) — rear y an outlier, discounted); (4) tyre-bottom check (front bottom row ~792, rear ~806). Adopted centres are the cluster midpoints of methods 1-3: front (2298,617), rear (611,626). Radii from tyre bottom minus ~2px contact allowance: front 792-617=175 -> r177 adopted after fit-composite check; rear 806-626=180 -> r181. PROFILE supplied front (2300,615) / rear (613,625) +/-6px with a flagged rear-x method spread 608-619. AXLE AGREES with PROFILE within tolerance on both positions (front delta (-2,+2) px, rear delta (-2,+1) px) — no #104-style dispute on this unit; the residual method spread (~+/-6 px) is recorded honestly for GAUGE.',
        'agreement_vs_profile_px': {'front': [-2, 2], 'rear': [-2, 1]},
        'front': {'centre_px': slots['front']['centre_px'], 'radius_px': 177, 'cx': slots['front']['cx'], 'cy': slots['front']['cy'], 'rx': slots['front']['rx'], 'ry': slots['front']['ry']},
        'rear': {'centre_px': slots['rear']['centre_px'], 'radius_px': 181, 'cx': slots['rear']['cx'], 'cy': slots['rear']['cy'], 'rx': slots['rear']['rx'], 'ry': slots['rear']['ry']},
    },
}
with open(f'{BASE}/art/wheels/hushmoney-wheel-slots.json', 'w') as f:
    json.dump(record, f, indent=2, sort_keys=True)
print('slots banked: art/wheels/hushmoney-wheel-slots.json')

# --- fit-check composite ---
side = Image.open(f'{BASE}/art/side/hushmoney.webp').convert('RGBA')
comp = side.copy()
spr = Image.open(sprite_path).convert('RGBA')
bb = spr.getchannel('A').getbbox()
content_r_px = (bb[2] - bb[0]) / 2
for s in slots.values():
    cx, cy = s['centre_px']; r = s['radius_px']
    size = round(r * S / content_r_px)
    w = spr.resize((size, size), Image.LANCZOS)
    comp.paste(w, (round(cx - size / 2), round(cy - size / 2)), w)
fit_path = f'{BASE}/scratch/axle-fit-check-hushmoney.png'
panel = Image.new('RGBA', (2800, 824 + 560), (255, 255, 255, 255))
panel.paste(comp, (0, 0), comp)
for i, s in enumerate(slots.values()):
    cx, cy = s['centre_px']
    crop = comp.crop((cx - 280, cy - 280, cx + 280, cy + 280)).resize((560, 560), Image.LANCZOS)
    panel.paste(crop, (i * 580 + 40, 844), crop)
panel.convert('RGB').save(fit_path)
print(f'fit-check banked: {fit_path}')
print('PROCESS DONE')
