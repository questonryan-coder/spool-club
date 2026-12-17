const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['p959','xj220','f8','sf90']){
 t(id+' sideArt v7389',cars.includes(`art/side/${id}.webp?v=7389`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>40000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
}
t('sw v7389',sw.includes('spoolclub-v7389'));t('index cars v7389',idx.includes('cars.js?v=7389'));
t('wheels xj220 new',wh.includes('"xj220":{"d":"rwd","w":[[0.19'));
t('nose new',idx.includes('NOSE_RIGHT={p959:1,f8:1,sf90:1,'));
console.log(`v7389 ${p}/${p+f}`);process.exit(f?1:0);
