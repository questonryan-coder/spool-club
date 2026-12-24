from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import numpy as np, os, glob
D="merch/monsters/staging-phantom-zr1"
def body(src, gamma):
    im=Image.open(src).convert("RGB")
    # shadow lift
    arr=np.asarray(im).astype(np.float32)/255
    arr=np.power(arr,gamma)
    im=Image.fromarray((arr*255).astype(np.uint8))
    im=ImageEnhance.Color(im).enhance(1.08)
    im=im.filter(ImageFilter.UnsharpMask(2,80,2))
    a=np.asarray(im).max(axis=2).astype(np.float32)
    alpha=np.clip((a-6)*2.2,0,255).astype(np.uint8)
    out=im.convert("RGBA"); out.putalpha(Image.fromarray(alpha))
    bb=out.getchannel('A').point(lambda v:255 if v>25 else 0).getbbox()
    out=out.crop(bb)
    # pad 4%
    pad=int(out.width*0.04)
    canvas=Image.new("RGBA",(out.width+2*pad,out.height+2*pad),(0,0,0,0))
    canvas.paste(out,(pad,pad),out)
    return canvas

def front(car, specs, path):
    W,H=4500,5400
    canvas=Image.new("RGBA",(W,H),(0,0,0,0))
    cw=4200; ch=round(car.height*cw/car.width)
    c=car.resize((cw,ch),Image.LANCZOS)
    y=1050
    canvas.paste(c,((W-cw)//2,y),c)
    d=ImageDraw.Draw(canvas)
    BOLD="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    def tracked(cy,text,size,fill,track):
        f=ImageFont.truetype(BOLD,size)
        widths=[d.textlength(ch,font=f) for ch in text]
        total=sum(widths)+track*(len(text)-1); x=(W-total)/2
        for ch,w in zip(text,widths):
            d.text((x,cy),ch,font=f,fill=fill); x+=w+track
        return size
    ty=y+ch+170
    tracked(ty,"MONSTER CLASS",300,(212,175,55,255),55)
    tracked(ty+430,specs,185,(245,245,245,255),8)
    canvas.save(path)
    print(path,canvas.size,"car",cw,ch,"texty",ty)

def game(car,path,width=620):
    h=round(car.height*width/car.width)
    car.resize((width,h),Image.LANCZOS).save(path)
    print(path,width,h)

phantom_src=glob.glob(f"{D}/media-generation-phantom-perfected-body-0-*.webp")[0]
zr1_src=glob.glob(f"{D}/media-generation-zr1x-perfected-body-0-*.webp")[0]
ph=body(phantom_src,0.82); ph.save(f"{D}/phantom-body-perfected.png")
zr=body(zr1_src,0.78); zr.save(f"{D}/zr1x-body-perfected.png")
front(ph,"1,350 HP  ·  280 MPH  ·  8.3s @ 168",f"{D}/phantom-front-perfected.png")
front(zr,"2,000 HP  ·  250 MPH  ·  7.85s @ 182",f"{D}/zr1x-front-perfected.png")
game(ph,f"{D}/phantom-game-cutout-perfected.png")
game(zr,f"{D}/zr1x-game-cutout-perfected.png")
# luminance
for name,im in [("phantom",ph),("zr1x",zr)]:
    a=np.asarray(im); mask=a[:,:,3]>128
    lum=(0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2])[mask]
    print(name,"mean lum",round(float(lum.mean()),1),"dark<40 %",round(float((lum<40).mean()*100),1),"size",im.size)
