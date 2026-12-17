const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['biturbo','p996','rs6','nissanz']){
 t(id+' sideArt v7581',cars.includes(`art/side/${id}.webp?v=7581`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>60000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7581',sw.includes('spoolclub-v7581'));t('index cars v7581',idx.includes('cars.js?v=7581'));
t('wheels biturbo rwd',wh.includes('"biturbo":{"d":"rwd","w":[[0.189286'));
t('wheels p996 awd',wh.includes('"p996":{"d":"awd","w":[[0.198571'));
t('wheels rs6 awd',wh.includes('"rs6":{"d":"awd","w":[[0.205714'));
t('wheels nissanz rwd',wh.includes('"nissanz":{"d":"rwd","w":[[0.2, 0.761364'));
t('nose new',idx.includes('NOSE_RIGHT={biturbo:1,p996:1,rs6:1,nissanz:1,'));
console.log(`v7581 ${p}/${p+f}`);process.exit(f?1:0);
