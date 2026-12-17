const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['zr1xv4e','hazardcrx','crxdrag','voltkart']){
 t(id+' sideArt v7845',cars.includes(`art/side/${id}.webp?v=7845`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
}
t('zr1 exhaust rear',idx.includes('"zr1xv4e":[0.03,0.78]'));
t('hazard exhaust stacks',idx.includes('"hazardcrx":[0.76,0.03]'));
t('crx exhaust jets',idx.includes('"crxdrag":[0.02,0.68]'));
t('volt exhaust rear',idx.includes('"voltkart":[0.01,0.55]'));
t('sw v7845',sw.includes('spoolclub-v7845'));t('index cars v7845',idx.includes('cars.js?v=7845'));t('index wheels v7845',idx.includes('wheels.js?v=7845'));
t('wheels zr1',wh.includes('"zr1xv4e":{"d":"awd","w":[[0.197857'));
t('wheels hazard',wh.includes('"hazardcrx":{"d":"awd","w":[[0.217857'));
t('wheels crx',wh.includes('"crxdrag":{"d":"awd","w":[[0.295'));
t('wheels volt',wh.includes('"voltkart":{"d":"rwd","w":[[0.185714'));
console.log(`v7845 ${p}/${p+f}`);process.exit(f?1:0);
