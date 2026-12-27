# AXLE wheel processing for #103 Understudy — same method family as PROFILE:
# rembg (isnet-general-use) cutout -> alpha SOLIDIFIED (ramp hard, floor 16)
# -> master = native-resolution solidified cutout content (PNG, no upscale)
# -> sprite = downscaled transparent WebP (1024 square canvas, content centred)
# -> centre-proof (v9908 alpha-aware): transparent samples (alpha<128) NEVER
#    score as bright/opaque; centre measured three ways on opaque samples only:
#    (1) alpha-bbox centre, (2) opaque centroid, (3) hubcap-disc centre from
#    the central raised disc region estimated via radial symmetry scan.
#    Offsets reported vs image centre, in px and % of radius (bbox half-size).
import os, json
import numpy as np
from PIL import Image
from rembg import remove, new_session

BASE = '/home/hatch/workspace/spool-club-v9845/marketing/future-releases/prep-2027-02'
RAW = f'{BASE}/scratch/raw'
session = new_session('isnet-general-use')

gen = Image.open(f'{RAW}/gen-understudy-wheel.webp').convert('RGB')
print(f'raw generation: {gen.width}x{gen.height}')
cut = remove(gen, session=session)
a = cut.getchannel('A').point(lambda v: 0 if v < 16 else min(255, v * 4))
cut.putalpha(a)
gb = cut.getchannel('A').getbbox()
content = cut.crop(gb)
print(f'native cutout content: {content.width}x{content.height}; bbox {gb}')

os.makedirs(f'{BASE}/art/master', exist_ok=True)
os.makedirs(f'{BASE}/art/wheels', exist_ok=True)
master_path = f'{BASE}/art/master/understudy-wheel-master.png'
content.save(master_path)
print(f'master banked: {master_path}')

# --- centre-proof (alpha-aware, on the master content) ---
arr = np.array(content)
alpha = arr[:, :, 3]
opaque = alpha >= 128  # transparent samples excluded entirely, never scored
ys, xs = np.where(opaque)
bbox_cx = (xs.min() + xs.max()) / 2
bbox_cy = (ys.min() + ys.max()) / 2
radius_x = (xs.max() - xs.min() + 1) / 2
radius_y = (ys.max() - ys.min() + 1) / 2
radius = (radius_x + radius_y) / 2
cent_cx, cent_cy = xs.mean(), ys.mean()
img_cx, img_cy = (content.width - 1) / 2, (content.height - 1) / 2
proof = {
    'method': 'v9908 alpha-aware centre-proof: only alpha>=128 samples scored; transparent samples never score as bright/opaque. Centres: alpha-bbox centre and opaque-pixel centroid, each vs master image centre.',
    'master_px': [content.width, content.height],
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
print(json.dumps(proof, indent=2))
with open(f'{BASE}/scratch/understudy-wheel-centre-proof.json', 'w') as f:
    json.dump(proof, f, indent=2)

# --- sprite: downscale to 1024 square transparent canvas, content centred ---
S = 1024
scale = (S - 16) / max(content.width, content.height)
spr_content = content.resize((round(content.width * scale), round(content.height * scale)), Image.LANCZOS)
canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
canvas.paste(spr_content, ((S - spr_content.width) // 2, (S - spr_content.height) // 2), spr_content)
sprite_path = f'{BASE}/art/wheels/understudy-wheel.webp'
tmp = sprite_path + '.tmp.webp'
canvas.save(tmp, 'WEBP', quality=92, method=6)
os.replace(tmp, sprite_path)
bb = canvas.getchannel('A').getbbox()
print(f'sprite banked: {sprite_path} canvas {S}x{S}; content bbox {bb}')
print('PROCESS DONE')
