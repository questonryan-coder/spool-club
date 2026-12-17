const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('showroom front v7989',sr.includes('art/front/"+c.id+".webp?v=7989'));
t('showroom side v7989',sr.includes('"?v=7989"'));
t('showroom rear v7989',sr.includes('art/rear/"+c.id+".webp?v=7989'));
t('showroom no stale 7965',!sr.includes('7965'));
t('attract rear v7989',at.includes('art/rear/"+car.id+".webp?v=7989'));
t('index rear v7989',idx.includes('art/rear/"+car.id+".webp?v=7989'));
t('index attract v7989',idx.includes('attract.js?v=7989'));
t('index showroom v7989',idx.includes('showroom.js?v=7989'));
t('sw cache v7989',sw.includes('spoolclub-v7989'));
t('sw shell showroom v7989',sw.includes('showroom.js?v=7989'));
for(const [kind,id] of [['front','r35'],['rear','r35'],['front','supra'],['rear','supra']]){
  const buf=fs.readFileSync(`art/${kind}/${id}.webp`);
  t(`${kind} ${id} cinematic big`,buf.length>60000);
  t(`${kind} ${id} webp`,buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP');
}
for(const kind of ['front','rear']){
  const files=fs.readdirSync(`art/${kind}`).filter(x=>x.endsWith('.webp'));
  t(`${kind} count 96`,files.length===96);
  t(`${kind} all nonempty`,files.every(x=>fs.statSync(`art/${kind}/${x}`).size>5000));
}
console.log(`v7989 ${p}/${p+f}`);process.exit(f?1:0);
