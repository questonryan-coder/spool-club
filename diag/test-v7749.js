const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['twinfang','podroller','crimsoncapsule','lumentrail']){
 t(id+' sideArt v7749',cars.includes(`art/side/${id}.webp?v=7749`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
}
t('twinfang exhaust pipe',idx.includes('"twinfang":[0.243,0.86]'));
t('podroller exhaust pipe',idx.includes('"podroller":[0.42,0.82]'));
t('crimson exhaust pipe',idx.includes('"crimsoncapsule":[0.154,0.814]'));
t('lumen exhaust pipe',idx.includes('"lumentrail":[0.564,0.888]'));
t('sw v7749',sw.includes('spoolclub-v7749'));t('index cars v7749',idx.includes('cars.js?v=7749'));t('index wheels v7749',idx.includes('wheels.js?v=7749'));
t('wheels twinfang',wh.includes('"twinfang":{"d":"rwd","w":[[0.128571'));
t('wheels podroller',wh.includes('"podroller":{"d":"awd","w":[[0.135714'));
t('wheels crimson',wh.includes('"crimsoncapsule":{"d":"awd","w":[[0.112857'));
t('wheels lumen',wh.includes('"lumentrail":{"d":"rwd","w":[[0.144286'));
console.log(`v7749 ${p}/${p+f}`);process.exit(f?1:0);
