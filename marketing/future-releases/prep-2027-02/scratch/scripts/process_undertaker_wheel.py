# AXLE wheel processing for #106 The Undertaker — same proven route as
# process_hushmoney_wheel.py (#105): rembg (isnet-general-use) cutout ->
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

gen = Image.open(f'{RAW}/gen-undertaker-wheel.webp').convert('RGB')
print(f'raw generation: {gen.width}x{gen.height}')
cut = remove(gen, session=session)
a = cut.getchannel('A').point(lambda v: 0 if v < 16 else min(255, v * 4))
cut.putalpha(a)
gb = cut.getchannel('A').getbbox()
content = cut.crop(gb)
print(f'native cutout content: {content.width}x{content.height}; bbox {gb}')

os.makedirs(f'{BASE}/art/master', exist_ok=True)
os.makedirs(f'{BASE}/art/wheels', exist_ok=True)
master_path = f'{BASE}/art/master/undertaker-wheel-master.png'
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

proof_master = centre_proof(content, 'art/master/undertaker-wheel-master.png')
print(json.dumps(proof_master, indent=2))

S = 1024
scale = (S - 16) / max(content.width, content.height)
spr_content = content.resize((round(content.width * scale), round(content.height * scale)), Image.LANCZOS)
canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
canvas.paste(spr_content, ((S - spr_content.width) // 2, (S - spr_content.height) // 2), spr_content)
sprite_path = f'{BASE}/art/wheels/undertaker-wheel.webp'
tmp = sprite_path + '.tmp.webp'
canvas.save(tmp, 'WEBP', quality=92, method=6)
os.replace(tmp, sprite_path)
print(f'sprite banked: {sprite_path} canvas {S}x{S}; content bbox {canvas.getchannel("A").getbbox()}')
proof_sprite = centre_proof(canvas, 'art/wheels/undertaker-wheel.webp')

proof = {
    'method': 'v9908 alpha-aware centre-proof: only alpha>=128 samples scored; transparent samples never score as bright/opaque. Centres: alpha-bbox centre and opaque-pixel centroid, each vs image centre.',
    'date': '2026-12-26',
    'car': 'undertaker',
    'computed_by': 'AXLE (Wheel Shop, THE LINE)',
    'master': proof_master,
    'sprite_check': proof_sprite,
}
with open(f'{BASE}/scratch/undertaker-wheel-centre-proof.json', 'w') as f:
    json.dump(proof, f, indent=2)
print('proof banked: scratch/undertaker-wheel-centre-proof.json')

# --- fitted slots: AXLE independently grounded centres (see slots record) ---
CW, CH = 2800, 728
slots = {
    'front': {'centre_px': [2380, 554], 'radius_px': 171},
    'rear': {'centre_px': [540, 560], 'radius_px': 171},
}
for s in slots.values():
    cx, cy = s['centre_px']
    s['cx'] = round(cx / CW, 4); s['cy'] = round(cy / CH, 4)
    s['rx'] = round(s['radius_px'] / CW, 4); s['ry'] = round(s['radius_px'] / CH, 4)

record = {
    'car': 'undertaker', 'name': 'The Undertaker', 'roster': 106,
    'season': 'February 2027, Sleeper Season', 'pairing': 'same',
    'design': 'Plain dark steel wheel matching the side art: dark charcoal-black pressed steel face, ring of rectangular vent holes around the outer face, raised centre dish with concentric pressing rings, plain smooth round dark hubcap with NO emblem, glyph or lettering anywhere, 5 lug nuts with exactly ONE bright gunmetal-silver lug (top) as the single asymmetric marker per the Wheel Motion Standard, single valve stem at the lower-right rim edge, black tyre with tread blocks, no tire-brand lettering. Same design front and rear: the side art draws the identical plain dark steel wheel at both positions at the same size, no staggered or skinny/wide split.',
    'master': 'art/master/undertaker-wheel-master.png',
    'sprite': 'art/wheels/undertaker-wheel.webp',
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
        'side_sprite': 'art/side/undertaker.webp',
        'canvas_px': [CW, CH],
        'method': 'Measured by AXLE (Wheel Shop) 2026-12-26, grounded on the HUBCAP DISC (the #104 lesson), NOT copied from PROFILE. Three readings: (1) visual grounding on 600px hub crops centred on PROFILE provisionals (front (2380,556), rear (539,565)); (2) 180-degree rotational-symmetry search over the hub/rim annulus radii 35-130 (front best (2379,551), rear best (538,564), second (540,556)); (3) radial gradient-circle reads on the hubcap rim and centre dish (rear hubcap rim cluster (540,558); front dish ring (2385,555)). Adopted centres are the cluster midpoints: front (2380,554), rear (540,560). Radii: PROFILE visual r~171 front / ~173 rear; AXLE adopts r171 both after the fit-composite check (right-hand tyre edges and bottom chords at y650/680/700 are consistent with r~170 at these centres; left/bottom-left alpha edges are contaminated by the faint ground-shadow remnant PROFILE flagged under both tyres, so left-edge chords were discounted). AXLE x-centres AGREE with PROFILE (front -1 px, rear 0 px); AXLE DISPUTES PROFILE y-centres: front +5 px, rear +8 px (PROFILE read both hubs high). Residual method spread on rear cy is ~+/-5 px (readings 556-565), recorded honestly for GAUGE.',
        'agreement_vs_profile_px': {'front': [-1, 5], 'rear': [0, 8]},
        'front': {'centre_px': slots['front']['centre_px'], 'radius_px': 171, 'cx': slots['front']['cx'], 'cy': slots['front']['cy'], 'rx': slots['front']['rx'], 'ry': slots['front']['ry']},
        'rear': {'centre_px': slots['rear']['centre_px'], 'radius_px': 171, 'cx': slots['rear']['cx'], 'cy': slots['rear']['cy'], 'rx': slots['rear']['rx'], 'ry': slots['rear']['ry']},
    },
}
with open(f'{BASE}/art/wheels/undertaker-wheel-slots.json', 'w') as f:
    json.dump(record, f, indent=2, sort_keys=True)
print('slots banked: art/wheels/undertaker-wheel-slots.json')

# --- fit-check composite ---
side = Image.open(f'{BASE}/art/side/undertaker.webp').convert('RGBA')
comp = side.copy()
spr = Image.open(sprite_path).convert('RGBA')
bb = spr.getchannel('A').getbbox()
content_r_px = (bb[2] - bb[0]) / 2
for s in slots.values():
    cx, cy = s['centre_px']; r = s['radius_px']
    size = round(r * S / content_r_px)
    w = spr.resize((size, size), Image.LANCZOS)
    comp.paste(w, (round(cx - size / 2), round(cy - size / 2)), w)
fit_path = f'{BASE}/scratch/axle-fit-check-undertaker.png'
panel = Image.new('RGBA', (2800, 728 + 560), (255, 255, 255, 255))
panel.paste(comp, (0, 0), comp)
for i, s in enumerate(slots.values()):
    cx, cy = s['centre_px']
    crop = comp.crop((cx - 280, cy - 280, cx + 280, cy + 280)).resize((560, 560), Image.LANCZOS)
    panel.paste(crop, (i * 580 + 40, 748), crop)
panel.convert('RGB').save(fit_path)
print(f'fit-check banked: {fit_path}')
print('PROCESS DONE')
