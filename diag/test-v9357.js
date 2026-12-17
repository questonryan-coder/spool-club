const fs=require('fs'),{execSync}=require('child_process');let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
const sr=fs.readFileSync('showroom.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok('sw v9357',sw.includes('spoolclub-v9357'));
ok('showroom front/rear cache 9357',sr.includes('art/front/"+c.id+".webp?v=9357')&&sr.includes('art/rear/"+c.id+".webp?v=9357'));
ok('index rear+showroom 9357',idx.includes('art/rear/"+car.id+".webp?v=9357')&&idx.includes('showroom.js?v=9357')&&sw.includes('./showroom.js?v=9357'));
for(const id of ['hazardcrx','crxdrag'])for(const a of ['front','rear']){
 const d=execSync(`python3 -c "from PIL import Image;import numpy as np;im=Image.open('art/${a}/${id}.webp');x=np.array(im).astype(int);op=x[:,:,3]>200;mag=int(((np.minimum(x[:,:,0],x[:,:,2])-x[:,:,1]>60)&op).sum());print(im.width,mag)"`).toString().trim().split(' ').map(Number);
 ok(id+' '+a+' 1280 no magenta fringe',d[0]===1280&&d[1]===0);
 ok(id+' '+a+' size sane',fs.statSync(`art/${a}/${id}.webp`).size>40000);
}
console.log(p+'/'+(p+f));process.exit(f?1:0);
