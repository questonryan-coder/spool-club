const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['jesko','venomf5','vector','m720']){
 t(id+' sideArt v7413',cars.includes(`art/side/${id}.webp?v=7413`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>80000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7413',sw.includes('spoolclub-v7413'));t('index cars v7413',idx.includes('cars.js?v=7413'));
t('wheels jesko new',wh.includes('"jesko":{"d":"rwd","w":[[0.182143'));
t('nose new',idx.includes('NOSE_RIGHT={jesko:1,vector:1,m720:1,'));
console.log(`v7413 ${p}/${p+f}`);process.exit(f?1:0);
