const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['dawnscanner','superkart','blendzall','jetkart']){
 t(id+' sideArt v7821',cars.includes(`art/side/${id}.webp?v=7821`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
}
t('dawn exhaust pipe',idx.includes('"dawnscanner":[0.205,0.75]'));
t('super exhaust',idx.includes('"superkart":[0.14,0.36]'));
t('blend exhaust stacks',idx.includes('"blendzall":[0.015,0.46]'));
t('jet exhaust muffler',idx.includes('"jetkart":[0.20,0.42]'));
t('sw v7821',sw.includes('spoolclub-v7821'));t('index cars v7821',idx.includes('cars.js?v=7821'));t('index wheels v7821',idx.includes('wheels.js?v=7821'));
t('wheels dawn',wh.includes('"dawnscanner":{"d":"rwd","w":[[0.145'));
t('wheels super',wh.includes('"superkart":{"d":"rwd","w":[[0.16'));
t('wheels blend',wh.includes('"blendzall":{"d":"rwd","w":[[0.22'));
t('wheels jet',wh.includes('"jetkart":{"d":"rwd","w":[[0.138'));
console.log(`v7821 ${p}/${p+f}`);process.exit(f?1:0);
