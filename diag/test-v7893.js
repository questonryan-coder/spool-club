const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['crushking','mudking','apexformula','indyapex']){
 t(id+' sideArt v7893',cars.includes(`art/side/${id}.webp?v=7893`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>40000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' nose right',idx.includes(id+':1'));}
t('crushking exhaust',idx.includes('"crushking":[0.03,0.47]'));
t('mudking exhaust',idx.includes('"mudking":[0.03,0.47]'));
t('apexformula exhaust',idx.includes('"apexformula":[0.01,0.70]'));
t('indyapex exhaust',idx.includes('"indyapex":[0.01,0.70]'));
t('sw v7893',sw.includes('spoolclub-v7893'));t('index cars v7893',idx.includes('cars.js?v=7893'));t('index wheels v7893',idx.includes('wheels.js?v=7893'));
t('wheels crushking',wh.includes('"crushking":{"d":"awd","w":[[0.158571'));
t('wheels mudking',wh.includes('"mudking":{"d":"awd","w":[[0.161429'));
t('wheels apexformula',wh.includes('"apexformula":{"d":"awd","w":[[0.083571'));
t('wheels indyapex',wh.includes('"indyapex":{"d":"awd","w":[[0.085714'));
console.log(`v7893 ${p}/${p+f}`);process.exit(f?1:0);
