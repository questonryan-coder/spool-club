const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['sonicpursuit','dunereins','saltreins','floatfang']){
 t(id+' sideArt v7773',cars.includes(`art/side/${id}.webp?v=7773`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));
}
t('sonic exhaust pipe',idx.includes('"sonicpursuit":[0.082,0.32]'));
t('dune exhaust jets',idx.includes('"dunereins":[0.01,0.425]'));
t('salt exhaust jets',idx.includes('"saltreins":[0.01,0.5]'));
t('float exhaust fans',idx.includes('"floatfang":[0.01,0.42]'));
t('sw v7773',sw.includes('spoolclub-v7773'));t('index cars v7773',idx.includes('cars.js?v=7773'));t('index wheels v7773',idx.includes('wheels.js?v=7773'));
t('wheels sonic',wh.includes('"sonicpursuit":{"d":"rwd","w":[[0.139286'));
t('wheels dune',wh.includes('"dunereins":{"d":"rwd","w":[[0.864286'));
t('wheels salt',wh.includes('"saltreins":{"d":"rwd","w":[[0.853571'));
t('wheels float none',wh.includes('"floatfang":{"d":"none","w":[]}'));
console.log(`v7773 ${p}/${p+f}`);process.exit(f?1:0);
