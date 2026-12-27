#!/usr/bin/env python3
"""Slate production: process a raw side generation into the banked plate set.

Usage: process_side.py <prep_dir> <car_id> <raw_gen_path>

Outputs (mirrors the January/February banking pattern):
  <prep_dir>/art/side/<car_id>.webp    2800-wide canvas, content 2746 wide,
                                       content bottom 12px above canvas bottom,
                                       40px headroom. WebP q92 m6, transparent.
  <prep_dir>/art/master/<car_id>-master.png   native-resolution solidified cutout.
Prints the measured alpha bbox of the saved sprite.
"""
import sys, os
from PIL import Image
from rembg import remove, new_session

CW, TW, TOP, BOT = 2800, 2746, 40, 12

def main():
    prep, car, raw = sys.argv[1], sys.argv[2], sys.argv[3]
    session = new_session('isnet-general-use')
    gen = Image.open(raw).convert('RGB')
    cut = remove(gen, session=session)
    a = cut.getchannel('A').point(lambda v: 0 if v < 16 else min(255, v * 4))
    cut.putalpha(a)
    gb = cut.getchannel('A').getbbox()
    content = cut.crop(gb)
    # master: native cutout
    mdir = os.path.join(prep, 'art', 'master')
    os.makedirs(mdir, exist_ok=True)
    content.save(os.path.join(mdir, f'{car}-master.png'))
    # sprite: scale content to 2746 wide, compose on 2800 canvas
    scaled = content.resize((TW, round(content.height * TW / content.width)), Image.LANCZOS)
    canvas = Image.new('RGBA', (CW, scaled.height + TOP + BOT), (0, 0, 0, 0))
    canvas.paste(scaled, ((CW - TW) // 2, TOP), scaled)
    sdir = os.path.join(prep, 'art', 'side')
    os.makedirs(sdir, exist_ok=True)
    out = os.path.join(sdir, f'{car}.webp')
    tmp = out + '.tmp.webp'
    canvas.save(tmp, 'WEBP', quality=92, method=6)
    os.replace(tmp, out)
    bb = Image.open(out).getchannel('A').getbbox()
    print(f"{car}: canvas {canvas.width}x{canvas.height}; content {bb[2]-bb[0]}x{bb[3]-bb[1]}; bbox {bb}; bytes {os.path.getsize(out)}")

if __name__ == '__main__':
    main()
