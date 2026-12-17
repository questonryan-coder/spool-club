const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['p1','fordgt','turbos992','gto288']){
 t(id+' sideArt v7365',cars.includes(`art/side/${id}.webp?v=7365`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>40000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
}
t('sw v7365',sw.includes('spoolclub-v7365'));t('index cars v7365',idx.includes('cars.js?v=7365'));
t('wheels p1 new',wh.includes('"p1":{"d":"rwd","w":[[0.1607'));
t('nose p1 fordgt',idx.includes('NOSE_RIGHT={p1:1,fordgt:1,'));
console.log(`v7365 ${p}/${p+f}`);process.exit(f?1:0);
