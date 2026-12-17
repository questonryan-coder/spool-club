const fs=require('fs'),{execSync}=require('child_process');let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
const wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),pj=fs.readFileSync('phonejoin.js','utf8'),nv=fs.readFileSync('nav.js','utf8');
ok('sw v9405',sw.includes('spoolclub-v9405'));
ok('wheels cache 9405',idx.includes('wheels.js?v=9405')&&sw.includes('./wheels.js?v=9405'));
ok('procedural wheel',wh.includes('OWNER-APPROVED PROCEDURAL WHEEL')&&wh.includes('clean 5-spoke gunmetal')&&wh.includes('radial metallic disc'));
ok('scanline chrome deleted',!wh.includes('v8757 non-rotating deformed tire'));
ok('chrome lip punched',wh.includes('bright chrome rim lip punched'));
ok('smoke kept',wh.includes('HEAVY driven-axle tire smoke'));
ok('pill header dock',pj.includes('CHALLENGER docked header, never floats'));
ok('back clear lanes',nv.includes('BACK clear of lane plates + continue')&&idx.includes('BACK mid-left clear'));
ok('mph no clip',idx.includes('min-width:118px;overflow:visible'));
for(const id of ['lumentrail','wavefang','stackrig','maglevneedle','railneedle'])for(const a of ['front','rear']){
 const d=execSync(`python3 -c "from PIL import Image;import numpy as np;im=Image.open('art/${a}/${id}.webp');x=np.array(im).astype(int);op=x[:,:,3]>200;mag=int(((np.minimum(x[:,:,0],x[:,:,2])-x[:,:,1]>60)&op).sum());print(im.width,mag)"`).toString().trim().split(' ').map(Number);
 ok(id+' '+a+' 1280 no magenta',d[0]===1280&&d[1]===0);
}
console.log(p+'/'+(p+f));process.exit(f?1:0);
