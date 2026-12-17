const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['giulia','p997','s8','wagoneer']){
 t(id+' sideArt v7653',cars.includes(`art/side/${id}.webp?v=7653`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7653',sw.includes('spoolclub-v7653'));t('index cars v7653',idx.includes('cars.js?v=7653'));
t('wheels giulia rwd',wh.includes('"giulia":{"d":"rwd","w":[[0.192857'));
t('wheels p997 awd',wh.includes('"p997":{"d":"awd","w":[[0.203571'));
t('wheels s8 awd',wh.includes('"s8":{"d":"awd","w":[[0.214286'));
t('wheels wagoneer awd',wh.includes('"wagoneer":{"d":"awd","w":[[0.214286'));
t('nose new',idx.includes('NOSE_RIGHT={giulia:1,p997:1,wagoneer:1,'));
console.log(`v7653 ${p}/${p+f}`);process.exit(f?1:0);
