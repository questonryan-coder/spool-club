const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['stormarc','carbonwraith','nightforge','bandit1216']){
 t(id+' sideArt v7701',cars.includes(`art/side/${id}.webp?v=7701`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
}
for(const id of ['stormarc','carbonwraith','nightforge'])t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
t('bandit exhaust pipe',idx.includes('"bandit1216":[0.54,0.88]'));
t('sw v7701',sw.includes('spoolclub-v7701'));t('index cars v7701',idx.includes('cars.js?v=7701'));t('index wheels v7701',idx.includes('wheels.js?v=7701'));
t('wheels stormarc',wh.includes('"stormarc":{"d":"rwd","w":[[0.202143'));
t('wheels carbonwraith',wh.includes('"carbonwraith":{"d":"rwd","w":[[0.195'));
t('wheels nightforge',wh.includes('"nightforge":{"d":"rwd","w":[[0.180714'));
t('wheels bandit1216',wh.includes('"bandit1216":{"d":"rwd","w":[[0.132857'));
t('nose bandit',idx.includes('NOSE_RIGHT={bandit1216:1,'));
console.log(`v7701 ${p}/${p+f}`);process.exit(f?1:0);
