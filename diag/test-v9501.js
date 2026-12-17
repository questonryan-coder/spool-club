const fs=require('fs'),{execSync}=require('child_process');let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
ok('sw v9501',fs.readFileSync('sw.js','utf8').includes('spoolclub-v9501'));
ok('showroom cache 9501',fs.readFileSync('showroom.js','utf8').includes('art/front/"+c.id+".webp?v=9501'));
for(const [dir,id] of [['front','driftfang'],['front','floatfang'],['front','dunereins'],['front','nitromonster'],['front','salvanoscbx'],['rear','salvanoscbx']]){
 const d=execSync(`python3 -c "from PIL import Image;import numpy as np;im=Image.open('art/${dir}/${id}.webp');x=np.array(im).astype(int);op=x[:,:,3]>200;mag=int(((np.minimum(x[:,:,0],x[:,:,2])-x[:,:,1]>60)&op).sum());print(im.width,mag)"`).toString().trim().split(' ').map(Number);
 ok(id+' '+dir+' 1280 no magenta',d[0]===1280&&d[1]===0);
}
console.log(p+'/'+(p+f));process.exit(f?1:0);
