const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['nitromonster','nitroqueen','sonicneedle','machneedle']){
 t(id+' sideArt v7869',cars.includes(`art/side/${id}.webp?v=7869`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>40000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
}
t('nitro exhaust zoomies',idx.includes('"nitromonster":[0.10,0.06]'));
t('queen exhaust zoomies',idx.includes('"nitroqueen":[0.14,0.10]'));
t('sonic exhaust jets',idx.includes('"sonicneedle":[0.01,0.52]'));
t('mach exhaust jets',idx.includes('"machneedle":[0.01,0.55]'));
t('sw v7869',sw.includes('spoolclub-v7869'));t('index cars v7869',idx.includes('cars.js?v=7869'));t('index wheels v7869',idx.includes('wheels.js?v=7869'));
t('wheels nitro',wh.includes('"nitromonster":{"d":"rwd","w":[[0.075714'));
t('wheels queen',wh.includes('"nitroqueen":{"d":"rwd","w":[[0.089286'));
t('wheels sonic 6',wh.includes('"sonicneedle":{"d":"rwd","w":[[0.139286')&&wh.includes('[0.546429,0.933333'));
t('wheels mach 6',wh.includes('"machneedle":{"d":"rwd","w":[[0.214286')&&wh.includes('[0.664286,0.925373'));
console.log(`v7869 ${p}/${p+f}`);process.exit(f?1:0);
