const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const cars=fs.readFileSync('cars.js','utf8'),wh=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const id of ['z32','amggt','m4','bentley']){
 t(id+' sideArt v7557',cars.includes(`art/side/${id}.webp?v=7557`));
 const buf=fs.readFileSync(`art/side/${id}.webp`);t(id+' webp big',buf.length>70000);
 t(id+' spritebox full',idx.includes(`"${id}":[0.0,0.0,1.0,1.0]`));
 t(id+' exhaust rear',idx.includes(`"${id}":[0.005,0.84]`));
}
t('sw v7557',sw.includes('spoolclub-v7557'));t('index cars v7557',idx.includes('cars.js?v=7557'));
t('wheels z32 rwd',wh.includes('"z32":{"d":"rwd","w":[[0.2,0.736077'));
t('wheels amggt rwd',wh.includes('"amggt":{"d":"rwd","w":[[0.196429'));
t('wheels m4 awd',wh.includes('"m4":{"d":"awd","w":[[0.2,0.7471'));
t('wheels bentley awd',wh.includes('"bentley":{"d":"awd","w":[[0.205714'));
t('nose new',idx.includes('NOSE_RIGHT={z32:1,amggt:1,bentley:1,'));
console.log(`v7557 ${p}/${p+f}`);process.exit(f?1:0);
