const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('showroom front v8901',sr.includes('art/front/"+c.id+".webp?v=8901'));
t('showroom rear v8901',sr.includes('art/rear/"+c.id+".webp?v=8901'));
t('attract rear v8901',at.includes('art/rear/"+car.id+".webp?v=8901'));
t('index rear v8901',idx.includes('art/rear/"+car.id+".webp?v=8901'));
t('sw cache v8901',sw.includes('spoolclub-v8901'));
t('wheels locked v8877',idx.includes('wheels.js?v=8877'));
t('hazardfx locked v8877',idx.includes('hazardfx.js?v=8877'));
t('back intact',fs.readFileSync('nav.js','utf8').includes('global-back'));
for(const id of ['stoolracer','mowmonster'])for(const k of ['front','rear']){
 const b=fs.readFileSync(`art/${k}/${id}.webp`);
 t(`${k} ${id} webp`,b.length>80000&&b.slice(0,4).toString()==='RIFF');}
for(const s of ['stoolfront','stoolrear','mowfront','mowrear','race'])t('capture '+s,fs.statSync(`marketing/local-v8901-${s==='race'?'race':'showroom-'+s}-412x915-2026-12-17.png`).size>500000);
t('contacts',fs.existsSync('marketing/front-cinematic31-2026-12-17/before-contact.jpg')&&fs.existsSync('marketing/front-cinematic31-2026-12-17/contact-after.jpg'));
console.log(`v8901 ${p}/${p+f}`);process.exit(f?1:0);
