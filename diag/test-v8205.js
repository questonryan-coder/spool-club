const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('showroom front v8205',sr.includes('art/front/"+c.id+".webp?v=8205'));
t('showroom side v8205',sr.includes('"?v=8205"'));
t('showroom rear v8205',sr.includes('art/rear/"+c.id+".webp?v=8205'));
t('showroom no stale 8157',!sr.includes('8157'));
t('attract rear v8205',at.includes('art/rear/"+car.id+".webp?v=8205'));
t('index rear v8205',idx.includes('art/rear/"+car.id+".webp?v=8205'));
t('index attract v8205',idx.includes('attract.js?v=8205'));
t('index showroom v8205',idx.includes('showroom.js?v=8205'));
t('sw cache v8205',sw.includes('spoolclub-v8205'));
t('sw shell showroom v8205',sw.includes('showroom.js?v=8205'));
for(const [kind,id] of [['front','amggt'],['rear','amggt'],['front','callaway'],['rear','callaway']]){
  const buf=fs.readFileSync(`art/${kind}/${id}.webp`);
  t(`${kind} ${id} cinematic big`,buf.length>55000);
  t(`${kind} ${id} webp`,buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP');
}
for(const kind of ['front','rear']){
  const files=fs.readdirSync(`art/${kind}`).filter(x=>x.endsWith('.webp'));
  t(`${kind} count 96`,files.length===96);
  t(`${kind} all nonempty`,files.every(x=>fs.statSync(`art/${kind}/${x}`).size>5000));
}
console.log(`v8205 ${p}/${p+f}`);process.exit(f?1:0);
