const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sr=fs.readFileSync('showroom.js','utf8'),at=fs.readFileSync('attract.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('showroom front v8661',sr.includes('art/front/"+c.id+".webp?v=8661'));
t('showroom side v8661',sr.includes('"?v=8661"'));
t('showroom rear v8661',sr.includes('art/rear/"+c.id+".webp?v=8661'));
t('showroom no stale 8637',!sr.includes('8637'));
t('attract rear v8661',at.includes('art/rear/"+car.id+".webp?v=8661'));
t('index rear v8661',idx.includes('art/rear/"+car.id+".webp?v=8661'));
t('index attract v8661',idx.includes('attract.js?v=8661'));
t('index showroom v8661',idx.includes('showroom.js?v=8661'));
t('sw cache v8661',sw.includes('spoolclub-v8661'));
t('sw shell showroom v8661',sw.includes('showroom.js?v=8661'));
for(const id of ['ackattack','bandit1216']) for(const kind of ['front','rear']){
  const buf=fs.readFileSync(`art/${kind}/${id}.webp`);
  t(`${kind} ${id} cinematic big`,buf.length>70000);
  t(`${kind} ${id} webp`,buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP');
}
t('before contact exists',fs.existsSync('marketing/front-cinematic29-2026-12-17/before-contact.jpg'));
t('after contact exists',fs.existsSync('marketing/front-cinematic29-2026-12-17/contact-after.jpg'));
t('ack front keyed exists',fs.existsSync('marketing/front-cinematic29-2026-12-17/ackattack-front-keyed.png'));
t('bandit rear keyed exists',fs.existsSync('marketing/front-cinematic29-2026-12-17/bandit1216-rear-keyed.png'));
console.log(`v8661 ${p}/${p+f}`);process.exit(f?1:0);
