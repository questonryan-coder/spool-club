const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['driftfang','stackrig','chromerig','nightscanner']){
 t(id+' sideArt v7797',cars.includes(`art/side/${id}.webp?v=7797`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
}
t('drift exhaust fans',idx.includes('"driftfang":[0.01,0.35]'));
t('stack exhaust stacks',idx.includes('"stackrig":[0.51,0.02]'));
t('chrome exhaust stacks',idx.includes('"chromerig":[0.52,0.02]'));
t('night exhaust pipe',idx.includes('"nightscanner":[0.21,0.86]'));
t('sw v7797',sw.includes('spoolclub-v7797'));t('index cars v7797',idx.includes('cars.js?v=7797'));t('index wheels v7797',idx.includes('wheels.js?v=7797'));
t('wheels drift none',wh.includes('"driftfang":{"d":"none","w":[]}'));
t('wheels stack',wh.includes('"stackrig":{"d":"awd","w":[[0.1275'));
t('wheels chrome',wh.includes('"chromerig":{"d":"awd","w":[[0.0775'));
t('wheels night',wh.includes('"nightscanner":{"d":"rwd","w":[[0.1375'));
console.log(`v7797 ${p}/${p+f}`);process.exit(f?1:0);
