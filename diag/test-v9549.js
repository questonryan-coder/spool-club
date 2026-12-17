const fs=require('fs'),{execSync}=require('child_process');let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
ok('sw v9549',fs.readFileSync('sw.js','utf8').includes('spoolclub-v9549'));
ok('showroom cache 9549',fs.readFileSync('showroom.js','utf8').includes('art/front/"+c.id+".webp?v=9549'));
for(const id of ['hassserafini','nitroqueen','saltreins','mudking','nightscanner']){
 const d=execSync(`python3 -c "from PIL import Image;import numpy as np;im=Image.open('art/front/${id}.webp');x=np.array(im).astype(int);op=x[:,:,3]>200;mag=int(((np.minimum(x[:,:,0],x[:,:,2])-x[:,:,1]>60)&op).sum());print(im.width,mag)"`).toString().trim().split(' ').map(Number);
 ok(id+' front 1280 no magenta',d[0]===1280&&d[1]===0);
}
const w=fs.readFileSync('wheels.js','utf8');
ok('needle vapor',w.includes("stage:'vapor'"));
ok('needle shock diamonds',w.includes('shock diamonds'));
ok('needle chevrons 250',w.includes('mph>=250'));
ok('needle chute',w.includes("stage:st.brake||st.chute?'chute'"));
ok('needle ids',w.includes("car.id==='machneedle'")&&w.includes("car.id==='sonicneedle'"));
console.log(p+'/'+(p+f));process.exit(f?1:0);
