const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('showroom front v7965',sr.includes('art/front/"+c.id+".webp?v=7965'));
t('showroom side v7965',sr.includes('"?v=7965"'));
t('showroom rear v7965',sr.includes('art/rear/"+c.id+".webp?v=7965'));
t('showroom no stale 6813',!sr.includes('6813'));
t('attract rear v7965',at.includes('art/rear/"+car.id+".webp?v=7965'));
t('index rear v7965',idx.includes('art/rear/"+car.id+".webp?v=7965'));
t('index attract v7965',idx.includes('attract.js?v=7965'));
t('index showroom v7965',idx.includes('showroom.js?v=7965'));
t('sw cache v7965',sw.includes('spoolclub-v7965'));
t('sw shell cars current',sw.includes('cars.js?v=7941'));
t('sw shell wheels current',sw.includes('wheels.js?v=7941'));
t('sw shell showroom v7965',sw.includes('showroom.js?v=7965'));
for(const [kind,id] of [['front','f40'],['front','gto288'],['rear','f488'],['rear','jeskov4e']]){
  const buf=fs.readFileSync(`art/${kind}/${id}.webp`);
  t(`${kind} ${id} regenerated big`,buf.length>60000);
  t(`${kind} ${id} webp`,buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP');
}
for(const kind of ['front','rear']){
  const files=fs.readdirSync(`art/${kind}`).filter(x=>x.endsWith('.webp'));
  t(`${kind} count 96`,files.length===96);
  t(`${kind} all nonempty`,files.every(x=>fs.statSync(`art/${kind}/${x}`).size>5000));
}
console.log(`v7965 ${p}/${p+f}`);process.exit(f?1:0);
