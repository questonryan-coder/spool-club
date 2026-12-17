const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['snowkart','mowmonster','stoolracer']){
 t(id+' sideArt v7941',cars.includes(`art/side/${id}.webp?v=7941`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>40000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
 t(id+' wheels',wh.includes(`"${id}":{"d":"rwd"`));}
t('snow exhaust',idx.includes('"snowkart":[0.01,0.45]'));
t('mow exhaust',idx.includes('"mowmonster":[0.01,0.55]'));
t('stool exhaust',idx.includes('"stoolracer":[0.01,0.55]'));
t('sw v7941',sw.includes('spoolclub-v7941'));t('index cars v7941',idx.includes('cars.js?v=7941'));t('index wheels v7941',idx.includes('wheels.js?v=7941'));
console.log(`v7941 ${p}/${p+f}`);process.exit(f?1:0);
