const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),wh=fs.readFileSync('wheels.js','utf8');
t('showroom front v8925',sr.includes('art/front/"+c.id+".webp?v=8925'));
t('showroom rear v8925',sr.includes('art/rear/"+c.id+".webp?v=8925'));
t('attract rear v8925',at.includes('art/rear/"+car.id+".webp?v=8925'));
t('index rear v8925',idx.includes('art/rear/"+car.id+".webp?v=8925'));
t('sw cache v8925',sw.includes('spoolclub-v8925'));
t('wheels v8925 scoped',idx.includes('wheels.js?v=8925')&&sw.includes('wheels.js?v=8925'));
t('per-wheel override',wh.includes('wh[4]||ratio')&&wh.includes('!wh[4]'));
t('stool ratios',wh.includes('0.162896,0.60')&&wh.includes('0.122172,0.74'));
t('mow ratios',wh.includes('0.201342,0.60')&&wh.includes('0.138702,0.74'));
t('hazardfx locked v8877',idx.includes('hazardfx.js?v=8877'));
t('back intact',fs.readFileSync('nav.js','utf8').includes('global-back'));
for(const id of ['podroller','crimsoncapsule'])for(const k of ['front','rear']){
 const b=fs.readFileSync(`art/${k}/${id}.webp`);
 t(`${k} ${id} webp1280`,b.length>60000&&b.slice(0,4).toString()==='RIFF');}
for(const s of ['podfront','podrear','crimfront','crimrear','stoolmow-wheels','race'])t('capture '+s,fs.statSync(`marketing/local-v8925-${s==='race'||s==='stoolmow-wheels'?s:'showroom-'+s}-412x915-2026-12-17.png`).size>400000);
t('contacts',fs.existsSync('marketing/front-cinematic32-2026-12-17/before-contact.jpg')&&fs.existsSync('marketing/front-cinematic32-2026-12-17/contact-after.jpg'));
console.log(`v8925 ${p}/${p+f}`);process.exit(f?1:0);
