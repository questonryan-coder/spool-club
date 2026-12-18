#!/usr/bin/env python3
"""V3: side-profile monster cutouts, staging, tee fronts. Owner: cars still need work."""
import os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont, ImageOps
from scipy import ndimage

ROOT=os.path.expanduser('~/workspace/spool-club')
IMP=os.path.join(ROOT,'art/cut/staging/v2/improvised')
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(s): return ImageFont.truetype(FB,s)

SOURCES={
 'zr1x':   dict(cut='zr1xv4e', glow=(150,60,255), w=600, src=None),
 'jesko':  dict(cut='jeskov4e',glow=(150,60,255), w=600, src='media-generation-jesko-side-complete-0-81e7890e-f4d0-4dae-860d-17d8ef361a33.webp'),
 'hazard': dict(cut='hazardcrx',glow=(255,120,30),w=600, src='media-generation-hazard-side-complete-0-5042a124-25aa-460a-bb1e-c98e12bae026.webp'),
 'phantom':dict(cut='phantom',  glow=(255,130,20),w=595, src='media-generation-phantom-side-complete-0-decee78c-50af-4ddf-9c1e-560b6660840b.webp'),
 'crx':    dict(cut='crxdrag',  glow=(245,90,60), w=575, src='media-generation-crx-side-complete-0-44581339-1c27-4a90-af62-0a1dc286cc45.webp'),
}

def segment(path):
    im=Image.open(path).convert('RGB')
    a=np.array(im).astype(np.int16)
    lum=a.max(axis=2); sat=lum-a.min(axis=2)
    mask=(lum>22)|((lum>12)&(sat>18))
    # close small gaps, fill interior holes (dark glass/tires)
    mask=ndimage.binary_closing(mask,structure=np.ones((9,9)))
    mask=ndimage.binary_fill_holes(mask)
    lab,n=ndimage.label(mask)
    if n==0: raise RuntimeError(path)
    sizes=ndimage.sum(mask,lab,range(1,n+1))
    keep=np.zeros_like(mask)
    big=np.argmax(sizes)+1
    keep[lab==big]=True
    # keep flame/glow components >0.15% of largest and near it
    ys,xs=np.where(lab==big); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
    for i,s in enumerate(sizes,1):
        if i==big or s<sizes[big-1]*0.0015: continue
        yy,xx=np.where(lab==i)
        if xx.max()>x0-250 and xx.min()<x1+250 and yy.max()>y0-350 and yy.min()<y1+150:
            keep[lab==i]=True
    keep=ndimage.binary_closing(keep,structure=np.ones((5,5)))
    keep=ndimage.binary_fill_holes(keep)
    alpha=Image.fromarray((keep*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.2))
    out=im.convert('RGBA'); out.putalpha(alpha)
    return out.crop(alpha.getbbox())

def enhance(im,b=1.10):
    rgb=ImageEnhance.Brightness(im.convert('RGB')).enhance(b)
    rgb=ImageEnhance.Contrast(rgb).enhance(1.08)
    rgb=ImageEnhance.Color(rgb).enhance(1.15)
    rgb=ImageEnhance.Sharpness(rgb).enhance(1.25)
    out=rgb.convert('RGBA'); out.putalpha(im.getchannel('A')); return out

def halo(car,color,blur,alpha):
    a=car.getchannel('A').filter(ImageFilter.GaussianBlur(blur)).point(lambda v:int(v*alpha))
    h=Image.new('RGBA',car.size,color+(0,)); h.putalpha(a); return h

bodies={}
for name,cfg in SOURCES.items():
    if name=='zr1x':
        car=Image.open(os.path.join(ROOT,'art/cut/zr1xv4e-v2-proof.png')).convert('RGBA')
        car=car.crop(car.getchannel('A').getbbox())
        a=car.getchannel('A').point(lambda v:0 if v<150 else min(255,int((v-150)*2.4)))
        car.putalpha(a.filter(ImageFilter.GaussianBlur(1.6)))
        car=car.crop(car.getchannel('A').getbbox())
        # slight vertical restore: proof read long/low; real C8 L:H ~3.76
        car=car.resize((car.width,int(car.height*1.10)),Image.LANCZOS)
    else:
        car=segment(os.path.join(IMP,cfg['src']))
    car=enhance(car,1.28 if name=='jesko' else 1.14 if name=='zr1x' else 1.06)
    if name=='hazard':
        car=car.crop((int(car.width*0.055),0,int(car.width*0.945),int(car.height*0.925)))
        car=car.crop(car.getchannel('A').getbbox())

    if name=='jesko':
        # OWNER: top parts missing — complete canopy/roof/fin (Absolut longtail)
        from PIL import ImageDraw as _D
        pad=int(car.height*0.10)
        canvas=Image.new('RGBA',(car.width,car.height+pad),(0,0,0,0))
        canvas.alpha_composite(car,(0,pad)); car=canvas
        Wd,Ht=car.size; d=_D.Draw(car,'RGBA')
        # dorsal fin: engine cover spine sweeping to long tail
        d.polygon([(Wd*0.16,Ht*0.20),(Wd*0.34,Ht*0.10),(Wd*0.46,Ht*0.075),(Wd*0.40,Ht*0.16),(Wd*0.24,Ht*0.23)],fill=(38,40,48,255))
        # raised roof canopy band
        roof=[(Wd*0.40,Ht*0.16),(Wd*0.47,Ht*0.055),(Wd*0.60,Ht*0.035),(Wd*0.70,Ht*0.075),(Wd*0.78,Ht*0.20),(Wd*0.72,Ht*0.20),(Wd*0.66,Ht*0.11),(Wd*0.52,Ht*0.10),(Wd*0.44,Ht*0.19)]
        d.polygon(roof,fill=(30,32,40,255))
        # canopy glass fill (was black hole) with blue-grey gradient feel
        glass=[(Wd*0.455,Ht*0.19),(Wd*0.52,Ht*0.115),(Wd*0.65,Ht*0.12),(Wd*0.735,Ht*0.21),(Wd*0.70,Ht*0.30),(Wd*0.50,Ht*0.30)]
        d.polygon(glass,fill=(22,30,44,255))
        d.polygon([(Wd*0.55,Ht*0.13),(Wd*0.64,Ht*0.13),(Wd*0.60,Ht*0.28),(Wd*0.52,Ht*0.28)],fill=(70,90,120,110))
        # roof highlight edge + purple rim
        d.line([(Wd*0.47,Ht*0.055),(Wd*0.60,Ht*0.035),(Wd*0.70,Ht*0.075)],fill=(190,200,220,255),width=max(3,Wd//500))
        d.line([(Wd*0.40,Ht*0.16),(Wd*0.47,Ht*0.055)],fill=(150,90,255,220),width=max(3,Wd//600))
        # rear wing/fin tip highlight
        d.line([(Wd*0.16,Ht*0.20),(Wd*0.34,Ht*0.10),(Wd*0.46,Ht*0.075)],fill=(170,180,200,230),width=max(3,Wd//600))
        car=car.crop(car.getchannel('A').getbbox())
    bodies[name]=car
    print(name,'body',car.size,'aspect',round(car.width/car.height,2))
    car.save(os.path.join(ROOT,f'merch/monsters/seg/{name}-body-v3.png'))

# ---- GAME CUTOUTS 620 canvas ----
for name,cfg in SOURCES.items():
    if name=='zr1x': continue
    car=bodies[name]; dw=cfg['w']; dh=round(car.height*dw/car.width)
    small=car.resize((dw,dh),Image.LANCZOS)
    ch=dh+30; dc=Image.new('RGBA',(620,ch),(0,0,0,0))
    dx=(620-dw)//2; dy=ch-dh-12
    sh=Image.new('RGBA',(620,ch),(0,0,0,0)); sd=ImageDraw.Draw(sh)
    sd.ellipse([dx+16,ch-32,dx+dw-16,ch-2],fill=cfg['glow']+(145,))
    dc.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
    dc.alpha_composite(halo(small,cfg['glow'],7,0.32),(dx,dy))
    dc.alpha_composite(small,(dx,dy))
    dc.save(os.path.join(ROOT,f'art/cut/{cfg["cut"]}.png'))
    print(name,'cutout',dc.size)

# ---- SCALE CHECK v3 at 216 render width ----
rows=[('f40 orig','art/cut/f40.png'),('supra orig','art/cut/supra.png')]+[(n,f'art/cut/{SOURCES[n]["cut"]}.png') for n in SOURCES]
sheet=Image.new('RGB',(760,len(rows)*190),(10,12,18)); d=ImageDraw.Draw(sheet)
for i,(label,p) in enumerate(rows):
    im=Image.open(os.path.join(ROOT,p)).convert('RGBA')
    w=216; h=round(im.height*w/im.width); im=im.resize((w,h),Image.LANCZOS)
    y=i*190; d.line([(0,y+168),(760,y+168)],fill=(120,95,30),width=3)
    d.text((24,y+78),label,font=font(26),fill=(245,197,66))
    sheet.paste(im,(300,y+168-h),im)
sheet.save(os.path.join(ROOT,'art/cut/monster-scale-check-v3.jpg'),quality=92)

# ---- TEE FRONTS v3 ----
for name,cfg in SOURCES.items():
    if name=='zr1x': continue
    car=bodies[name]; W=4200; H=round(car.height*W/car.width)
    big=car.resize((W,H),Image.LANCZOS)
    canvas=Image.new('RGBA',(4500,5400),(0,0,0,0)); x=(4500-W)//2; y=1350
    canvas.alpha_composite(halo(big,cfg['glow'],90,0.50),(x,y))
    canvas.alpha_composite(big,(x,y))
    refl=big.transpose(Image.FLIP_TOP_BOTTOM).resize((W,int(H*0.30)),Image.LANCZOS)
    ra=np.array(refl).astype(np.float32); ra[...,3]*=np.linspace(0.32,0,refl.height)[:,None]
    canvas.alpha_composite(Image.fromarray(np.clip(ra,0,255).astype('uint8')),(x,y+H-6))
    d=ImageDraw.Draw(canvas); f=font(185); txt='M O N S T E R   C L A S S'
    d.text(((4500-d.textlength(txt,font=f))//2,y+H+int(H*0.30)+100),txt,font=f,fill=(245,197,66,255))
    canvas.save(os.path.join(ROOT,f'merch/monsters/{name}-front-v3.png'))
    print(name,'front',W,H)

# contact sheet fronts on black
sheet=Image.new('RGB',(1500,3*520),(8,10,14))
for i,name in enumerate([n for n in SOURCES if n!='zr1x']):
    im=Image.open(os.path.join(ROOT,f'merch/monsters/{name}-front-v3.png')).resize((480,576))
    bg=Image.new('RGB',(480,500),(10,10,14)); small=im.resize((400,480)); bg.paste(small,(40,-60),small)
    sheet.paste(bg,((i%3)*500+10,(i//3)*520+10))
sheet.save(os.path.join(ROOT,'merch/monsters/front-v3-contact.jpg'),quality=90)

# ---- STAGING V3 ----
W,H=1920,1080; random.seed(23)
OUT=os.path.join(ROOT,'art/cut/staging/v3'); os.makedirs(OUT,exist_ok=True)
META={'zr1x':('ZR1X V4-E','MONSTER KING · APPROACHING THE LINE',1330),
'jesko':('JESKO ABSOLUT V4-E','MONSTER CLASS · APPROACHING THE LINE',1330),
'hazard':('HAZARD','DANGER · 2,000 HP · APPROACHING THE LINE',1280),
'phantom':('PHANTOM STRIKE','MONSTER CLASS · APPROACHING THE LINE',1300),
'crx':('CARBON CR-X','MONSTER CLASS · APPROACHING THE LINE',1240)}

def backdrop():
    img=Image.new('RGB',(W,H),(5,7,12)); d=ImageDraw.Draw(img,'RGBA')
    for y in range(560):
        t=y/560; d.line([(0,y),(W,y)],fill=(int(4+10*t),int(6+14*t),int(12+24*t)))
    glow=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    for cx in (300,960,1620):
        gd.ellipse([cx-300,-170,cx+300,280],fill=(150,180,255,36))
        gd.ellipse([cx-22,54,cx+22,80],fill=(235,244,255,200))
    img=Image.alpha_composite(img.convert('RGBA'),glow.filter(ImageFilter.GaussianBlur(55)))
    # crowd: soft blurred masses, NOT noise dots
    crowd=Image.new('RGBA',(W,H),(0,0,0,0)); cd=ImageDraw.Draw(crowd)
    cd.rectangle([0,335,W,515],fill=(12,15,22,255))
    for _ in range(420):
        x,y=random.uniform(0,W),random.uniform(350,500); r=random.uniform(7,17)
        c=random.choice([(52,58,72),(66,58,50),(44,50,66),(78,68,56)])
        cd.ellipse([x-r,y-r*0.7,x+r,y+r*0.7],fill=c+(95,))
    crowd=crowd.filter(ImageFilter.GaussianBlur(9))
    img=Image.alpha_composite(img,crowd); d=ImageDraw.Draw(img,'RGBA')
    d.rectangle([0,512,W,558],fill=(24,28,38,255)); d.line([(0,512),(W,512)],fill=(110,125,150,150),width=2)
    d.polygon([(0,558),(W,558),(W,H),(0,H)],fill=(13,15,20,255))
    vp=(W+520,545)
    for ly in (645,795,990): d.line([(0,ly),vp],fill=(210,218,228,46),width=4)
    for off in (-240,-110,170,310): d.line([(240+off,H),(vp[0],560)],fill=(0,0,0,80),width=32)
    beam=Image.new('RGBA',(W,H),(0,0,0,0)); bd=ImageDraw.Draw(beam)
    bd.line([(1585,590),(1645,H)],fill=(245,197,66,190),width=6)
    return Image.alpha_composite(img,beam.filter(ImageFilter.GaussianBlur(3)))

def tree(img):
    x,top,bw,bh=1668,330,66,300
    layer=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(layer)
    d.ellipse([x-52,top-30,x+bw+52,top+105],fill=(255,170,40,52))
    img=Image.alpha_composite(img,layer.filter(ImageFilter.GaussianBlur(24))); d=ImageDraw.Draw(img,'RGBA')
    d.rectangle([x+bw//2-4,top+bh,x+bw//2+4,848],fill=(26,28,34,255))
    d.polygon([(x+4,862),(x+bw-4,862),(x+bw//2+13,840),(x+bw//2-13,840)],fill=(18,20,26,255))
    d.rounded_rectangle([x,top,x+bw,top+bh],9,fill=(11,12,15,255),outline=(64,70,82,255),width=2)
    rows=[(28,8,(255,176,32),True),(62,8,(255,176,32),True),(104,13,(255,176,32),False),
          (150,13,(255,176,32),False),(196,13,(255,176,32),False),(242,13,(38,200,90),False),(282,13,(220,50,50),False)]
    for ry,r,col,lit in rows:
        for cx in (x+bw//2-16,x+bw//2+16):
            cy=top+ry
            d.polygon([(cx-r-4,cy-r+2),(cx+r+4,cy-r+2),(cx+r,cy-r-6),(cx-r,cy-r-6)],fill=(5,5,7,255))
            d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=col+(255,) if lit else tuple(int(c*0.20) for c in col)+(255,))
            if lit: d.ellipse([cx-3,cy-3,cx+3,cy+3],fill=(255,242,205,255))
    return img

for name,(title,sub,cw) in META.items():
    if name=='zr1x': continue
    car=bodies[name]; ch=round(car.height*cw/car.width)
    car_r=car.resize((cw,ch),Image.LANCZOS)
    img=backdrop(); ground=862; x=int(790-cw/2); y=ground-ch
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sh)
    sd.ellipse([x+30,ground-30,x+cw-30,ground+24],fill=(0,0,0,215))
    sd.ellipse([x+cw*0.18,ground-18,x+cw*0.82,ground+16],fill=SOURCES[name]['glow']+(66,))
    img=Image.alpha_composite(img,sh.filter(ImageFilter.GaussianBlur(20)))
    refl=ImageOps.flip(car_r).resize((cw,int(ch*0.38)))
    refl.putalpha(refl.split()[3].point(lambda a:int(a*0.18)))
    img.alpha_composite(refl.filter(ImageFilter.GaussianBlur(7)),(x,ground+4))
    img.alpha_composite(halo(car_r,SOURCES[name]['glow'],16,0.28),(x,y))
    img.alpha_composite(car_r,(x,y))
    img=tree(img)
    scrim=Image.new('RGBA',(W,H),(0,0,0,0)); sd=ImageDraw.Draw(scrim)
    for i in range(180): sd.line([(0,H-180+i),(W,H-180+i)],fill=(0,0,0,int(210*i/180)))
    img=Image.alpha_composite(img,scrim); d=ImageDraw.Draw(img,'RGBA')
    d.text((64,50),'SPOOL CLUB · DRAG STRIP',font=font(29),fill=(235,240,248,255))
    d.rectangle([64,94,148,99],fill=(245,197,66,255))
    d.text((62,H-142),title,font=font(68),fill=(255,255,255,255),stroke_width=2,stroke_fill=(0,0,0,255))
    d.text((64,H-60),sub,font=font(29),fill=(245,197,66,255),stroke_width=1,stroke_fill=(0,0,0,255))
    img.convert('RGB').save(os.path.join(OUT,f'{name}-staging-v3.jpg'),quality=92)
    print(name,'staging car',cw,ch)

sheet=Image.new('RGB',(1280,5*380),(8,10,14))
for i,n in enumerate(META):
    src=os.path.join(ROOT,'art/cut/staging/v2/zr1x-staging-v2.jpg') if n=='zr1x' else os.path.join(OUT,f'{n}-staging-v3.jpg')
    sheet.paste(Image.open(src).resize((1240,349)),(20,i*380+15))
sheet.save(os.path.join(OUT,'monsters-staging-v3-contact.jpg'),quality=90)
print('V3 done')
