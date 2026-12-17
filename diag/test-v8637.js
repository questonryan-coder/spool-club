const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('showroom front v8637',sr.includes('art/front/"+c.id+".webp?v=8637'));
t('showroom side v8637',sr.includes('"?v=8637"'));
t('showroom rear v8637',sr.includes('art/rear/"+c.id+".webp?v=8637'));
t('showroom no stale 8613',!sr.includes('8613'));
t('attract rear v8637',at.includes('art/rear/"+car.id+".webp?v=8637'));
t('index rear v8637',idx.includes('art/rear/"+car.id+".webp?v=8637'));
t('index attract v8637',idx.includes('attract.js?v=8637'));
t('index showroom v8637',idx.includes('showroom.js?v=8637'));
t('sw cache v8637',sw.includes('spoolclub-v8637'));
t('sw shell showroom v8637',sw.includes('showroom.js?v=8637'));
for(const kind of ['front','rear']){
  const buf=fs.readFileSync(`art/${kind}/carbonwraith.webp`);
  t(`${kind} carbonwraith cinematic big`,buf.length>80000);
  t(`${kind} carbonwraith webp`,buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP');
  const files=fs.readdirSync(`art/${kind}`).filter(x=>x.endsWith('.webp'));
  t(`${kind} count 96`,files.length===96);
  t(`${kind} all nonempty`,files.every(x=>fs.statSync(`art/${kind}/${x}`).size>5000));
}
t('carbon front keyed exists',fs.existsSync('marketing/front-cinematic28-2026-12-17/carbonwraith-front-keyed.png'));
t('carbon rear keyed exists',fs.existsSync('marketing/front-cinematic28-2026-12-17/carbonwraith-rear-keyed.png'));
t('before contact exists',fs.existsSync('marketing/front-cinematic28-2026-12-17/before-contact.jpg'));
t('after contact exists',fs.existsSync('marketing/front-cinematic28-2026-12-17/contact-after.jpg'));
console.log(`v8637 ${p}/${p+f}`);process.exit(f?1:0);
