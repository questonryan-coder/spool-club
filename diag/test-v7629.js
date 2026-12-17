const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['legacyb4','alpina','soarer','sl65']){
 t(id+' sideArt v7629',cars.includes(`art/side/${id}.webp?v=7629`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7629',sw.includes('spoolclub-v7629'));t('index cars v7629',idx.includes('cars.js?v=7629'));
t('wheels legacy awd',wh.includes('"legacyb4":{"d":"awd","w":[[0.198571'));
t('wheels alpina rwd',wh.includes('"alpina":{"d":"rwd","w":[[0.201429'));
t('wheels soarer rwd',wh.includes('"soarer":{"d":"rwd","w":[[0.205714'));
t('wheels sl65 rwd',wh.includes('"sl65":{"d":"rwd","w":[[0.194286'));
t('nose new',idx.includes('NOSE_RIGHT={soarer:1,sl65:1,'));
console.log(`v7629 ${p}/${p+f}`);process.exit(f?1:0);
