const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['salvanoscbx','hassserafini','lightningbolt','ackattack']){
 t(id+' sideArt v7725',cars.includes(`art/side/${id}.webp?v=7725`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
}
t('salvano exhaust pipe',idx.includes('"salvanoscbx":[0.314,0.82]'));
t('hass exhaust pipe',idx.includes('"hassserafini":[0.307,0.915]'));
t('lightning exhaust stack',idx.includes('"lightningbolt":[0.03,0.58]'));
t('ack exhaust pipes',idx.includes('"ackattack":[0.02,0.58]'));
t('sw v7725',sw.includes('spoolclub-v7725'));t('index cars v7725',idx.includes('cars.js?v=7725'));t('index wheels v7725',idx.includes('wheels.js?v=7725'));
t('wheels salvano',wh.includes('"salvanoscbx":{"d":"rwd","w":[[0.122857'));
t('wheels hass',wh.includes('"hassserafini":{"d":"rwd","w":[[0.127143'));
t('wheels lightning',wh.includes('"lightningbolt":{"d":"rwd","w":[[0.198571'));
t('wheels ack',wh.includes('"ackattack":{"d":"rwd","w":[[0.153571'));
console.log(`v7725 ${p}/${p+f}`);process.exit(f?1:0);
