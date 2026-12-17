const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['r34','f488','rx7','f40']){
 t(id+' sideArt v7341',cars.includes(`art/side/${id}.webp?v=7341`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp 1400w',buf.length>20000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
}
t('sw v7341',sw.includes('spoolclub-v7341'));t('index cars v7341',idx.includes('cars.js?v=7341'));
t('wheels r34 new',wh.includes('"r34":{"d":"awd","w":[[0.2, 0.768'));
console.log(`v7341 ${p}/${p+f}`);process.exit(f?1:0);
