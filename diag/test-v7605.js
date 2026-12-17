const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['raptor','m5g90','cosmo','stagea']){
 t(id+' sideArt v7605',cars.includes(`art/side/${id}.webp?v=7605`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7605',sw.includes('spoolclub-v7605'));t('index cars v7605',idx.includes('cars.js?v=7605'));
t('wheels raptor awd',wh.includes('"raptor":{"d":"awd","w":[[0.203571'));
t('wheels m5g90 awd',wh.includes('"m5g90":{"d":"awd","w":[[0.205714'));
t('wheels cosmo rwd',wh.includes('"cosmo":{"d":"rwd","w":[[0.217857'));
t('wheels stagea awd',wh.includes('"stagea":{"d":"awd","w":[[0.221429'));
t('nose new',idx.includes('NOSE_RIGHT={raptor:1,m5g90:1,cosmo:1,'));
console.log(`v7605 ${p}/${p+f}`);process.exit(f?1:0);
