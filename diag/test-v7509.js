const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['callaway','r33','gto3000','p993']){
 t(id+' sideArt v7509',cars.includes(`art/side/${id}.webp?v=7509`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>70000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7509',sw.includes('spoolclub-v7509'));t('index cars v7509',idx.includes('cars.js?v=7509'));
t('wheels callaway new',wh.includes('"callaway":{"d":"rwd","w":[[0.214286'));
t('wheels r33 awd',wh.includes('"r33":{"d":"awd","w":[[0.207143'));
t('wheels gto3000 awd',wh.includes('"gto3000":{"d":"awd","w":[[0.214286'));
t('wheels p993 awd',wh.includes('"p993":{"d":"awd","w":[[0.217857'));
t('nose new',idx.includes('NOSE_RIGHT={callaway:1,r33:1,p993:1,'));
console.log(`v7509 ${p}/${p+f}`);process.exit(f?1:0);
