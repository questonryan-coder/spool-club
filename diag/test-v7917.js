const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['hydrofang','wavefang','maglevneedle','railneedle']){
 t(id+' sideArt v7917',cars.includes(`art/side/${id}.webp?v=7917`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>40000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));}
t('hydrofang exhaust',idx.includes('"hydrofang":[0.01,0.42]'));
t('wavefang exhaust',idx.includes('"wavefang":[0.01,0.40]'));
t('maglevneedle exhaust',idx.includes('"maglevneedle":[0.01,0.50]'));
t('railneedle exhaust',idx.includes('"railneedle":[0.01,0.52]'));
t('sw v7917',sw.includes('spoolclub-v7917'));t('index cars v7917',idx.includes('cars.js?v=7917'));t('index wheels v7917',idx.includes('wheels.js?v=7917'));
t('wheels hydrofang none',wh.includes('"hydrofang":{"d":"none","w":[]}'));
t('wheels wavefang none',wh.includes('"wavefang":{"d":"none","w":[]}'));
t('wheels maglevneedle none',wh.includes('"maglevneedle":{"d":"none","w":[]}'));
t('wheels railneedle six',wh.includes('"railneedle":{"d":"rwd","w":[[0.2,0.864662'));
console.log(`v7917 ${p}/${p+f}`);process.exit(f?1:0);
