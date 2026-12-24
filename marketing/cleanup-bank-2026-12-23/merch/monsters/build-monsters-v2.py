from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont
import numpy as np, os
base='/home/hatch/workspace/spool-club'
MON={
 'zr1x':   dict(cut='zr1xv4e',   glow=(150,60,255),  drag_w=600),
 'jesko':  dict(cut='jeskov4e',  glow=(150,60,255),  drag_w=600),
 'hazard': dict(cut='hazardcrx', glow=(255,120,30),  drag_w=575),
 'phantom':dict(cut='phantom',   glow=(255,130,20),  drag_w=595),
 'crx':    dict(cut='crxdrag',   glow=(245,197,66),  drag_w=560),
}
def clean(im):
    # remove thin bright desaturated annotation lines (zr1x/jesko source)
    arr=np.array(im.convert('RGB')).astype(np.float32)
    r,g,b=arr[...,0],arr[...,1],arr[...,2]
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
    line=(mx>200)&((mx-mn)<35)
    lm=np.array(Image.fromarray((line*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0
    small=im.convert('RGB').resize((im.width//4,im.height//4)).filter(ImageFilter.MedianFilter(9)).resize(im.size)
    dark=np.array(small).astype(np.float32)*0.7
    arr[lm]=dark[lm]
    out=Image.fromarray(np.clip(arr,0,255).astype('uint8')).convert('RGBA')
    out.putalpha(im.getchannel('A'))
    return out
def enhance(im):
    rgb=im.convert('RGB')
    rgb=ImageEnhance.Brightness(rgb).enhance(1.16)
    rgb=ImageEnhance.Contrast(rgb).enhance(1.10)
    rgb=ImageEnhance.Color(rgb).enhance(1.20)
    rgb=ImageEnhance.Sharpness(rgb).enhance(1.3)
    out=rgb.convert('RGBA'); out.putalpha(im.getchannel('A')); return out
def halo(car,color,blur,alpha):
    a=car.getchannel('A').filter(ImageFilter.GaussianBlur(blur))
    a=a.point(lambda v:int(v*alpha))
    h=Image.new('RGBA',car.size,color+(0,)); h.putalpha(a); return h
def prep(name):
    im=Image.open(f'{base}/merch/monsters/seg/{name}-cut.png').convert('RGBA')
    im=enhance(clean(im))
    bbox=im.getchannel('A').getbbox(); im=im.crop(bbox)
    return im

for name,cfg in MON.items():
    car=prep(name)
    # ---------- TEE FRONT ----------
    W=4300; H=round(car.height*W/car.width)
    big=car.resize((W,H),Image.LANCZOS)
    canvas=Image.new('RGBA',(4500,5400),(0,0,0,0))
    x=(4500-W)//2; y=1250
    # glow halo behind
    pad=260
    halo_img=halo(big,cfg['glow'],90,0.55)
    canvas.alpha_composite(halo_img,(x,y))
    canvas.alpha_composite(big,(x,y))
    # ground reflection: flipped, faded, squashed
    refl=big.transpose(Image.FLIP_TOP_BOTTOM).resize((W,int(H*0.32)),Image.LANCZOS)
    ra=np.array(refl).astype(np.float32)
    grad=np.linspace(0.34,0.0,refl.height)[:,None]
    ra[...,3]*=grad
    refl=Image.fromarray(np.clip(ra,0,255).astype('uint8'))
    canvas.alpha_composite(refl,(x,y+H-6))
    # MONSTER CLASS lettering
    d=ImageDraw.Draw(canvas)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',190)
    txt='M O N S T E R   C L A S S'
    tw=d.textlength(txt,font=f)
    ly=y+H+int(H*0.32)+90
    d.text(((4500-tw)//2,ly),txt,font=f,fill=(245,197,66,255))
    canvas.save(f'{base}/merch/monsters/{name}-front-v2.png')
    # ---------- DRAG CUTOUT 620 wide, nose-right ----------
    dw=cfg['drag_w']; dh=round(car.height*dw/car.width)
    small=car.resize((dw,dh),Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT)
    ch=dh+26
    dc=Image.new('RGBA',(620,ch),(0,0,0,0))
    dx=(620-dw)//2; dy=ch-dh-10
    # colored glow shadow under car baked in
    sh=Image.new('RGBA',(620,ch),(0,0,0,0)); sd=ImageDraw.Draw(sh)
    sd.ellipse([dx+18,ch-30,dx+dw-18,ch-2],fill=cfg['glow']+(150,))
    dc.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
    # soft halo
    dc.alpha_composite(halo(small,cfg['glow'],7,0.35),(dx,dy))
    dc.alpha_composite(small,(dx,dy))
    dc.save(f'{base}/art/cut/{cfg["cut"]}.png')
    print(name,'tee car',W,H,'drag',dc.size,'carw',dw)
print('done')
