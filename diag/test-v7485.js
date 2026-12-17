const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['dbs','mc20','zr1','r32']){
 t(id+' sideArt v7485',cars.includes(`art/side/${id}.webp?v=7485`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>70000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7485',sw.includes('spoolclub-v7485'));t('index cars v7485',idx.includes('cars.js?v=7485'));
t('wheels dbs new',wh.includes('"dbs":{"d":"rwd","w":[[0.160714'));
t('wheels r32 awd',wh.includes('"r32":{"d":"awd","w":[[0.2,0.763723'));
t('nose new',idx.includes('NOSE_RIGHT={dbs:1,zr1:1,'));
console.log(`v7485 ${p}/${p+f}`);process.exit(f?1:0);
