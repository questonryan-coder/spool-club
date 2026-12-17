const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['ct6v','sho','skyline2027','phantom']){
 t(id+' sideArt v7677',cars.includes(`art/side/${id}.webp?v=7677`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7677',sw.includes('spoolclub-v7677'));t('index cars v7677',idx.includes('cars.js?v=7677'));t('index wheels v7677',idx.includes('wheels.js?v=7677'));
t('wheels ct6v rwd',wh.includes('"ct6v":{"d":"rwd","w":[[0.202857'));
t('wheels sho awd',wh.includes('"sho":{"d":"awd","w":[[0.214286'));
t('wheels skyline2027 rwd',wh.includes('"skyline2027":{"d":"rwd","w":[[0.2,'));
t('wheels phantom rwd',wh.includes('"phantom":{"d":"rwd","w":[[0.182143'));
t('nose ct6v',idx.includes('NOSE_RIGHT={ct6v:1,'));
console.log(`v7677 ${p}/${p+f}`);process.exit(f?1:0);
