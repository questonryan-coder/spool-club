const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),w=fs.readFileSync('wheels.js','utf8');
t('showroom front v8829',sr.includes('art/front/"+c.id+".webp?v=8829'));
t('showroom rear v8829',sr.includes('art/rear/"+c.id+".webp?v=8829'));
t('attract rear v8829',at.includes('art/rear/"+car.id+".webp?v=8829'));
t('index rear v8829',idx.includes('art/rear/"+car.id+".webp?v=8829'));
t('sw cache v8829',sw.includes('spoolclub-v8829'));
t('wheels gate intact 0.45 feather',w.includes('car.bike?0.45')&&w.includes('car.bike?14:3'));
t('wheels ref v8805 unchanged',idx.includes('wheels.js?v=8805'));
t('back intact',fs.readFileSync('nav.js','utf8').includes('global-back'));
for(const id of ['sonicpursuit','twinfang'])for(const k of ['front','rear']){
 const b=fs.readFileSync(`art/${k}/${id}.webp`);
 t(`${k} ${id} big webp`,b.length>150000&&b.slice(0,4).toString()==='RIFF');
 t(`${k} ${id} keyed`,fs.existsSync(`marketing/front-cinematic30-2026-12-17/${id}-${k}-keyed.png`));}
for(const s of ['sonicfront','sonicrear','twinfront','twinrear'])t('capture '+s,fs.statSync(`marketing/local-v8829-showroom-${s}-412x915-2026-12-17.png`).size>500000);
t('contacts',fs.existsSync('marketing/front-cinematic30-2026-12-17/before-contact.jpg')&&fs.existsSync('marketing/front-cinematic30-2026-12-17/contact-after.jpg'));
console.log(`v8829 ${p}/${p+f}`);process.exit(f?1:0);
