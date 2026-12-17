const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),w=fs.readFileSync('wheels.js','utf8');
t('wheels v8877 loaded',idx.includes('wheels.js?v=8877'));
t('sw cache v8877',sw.includes('spoolclub-v8877')&&sw.includes('wheels.js?v=8877'));
t('alias-free spin cap',w.includes('Math.min(16.5'));
t('visible squash',w.includes('0.10*Math.max(0,load)'));
t('contact patch reads',w.includes('1.02+0.45*Math.max(0,load)'));
t('streak by 35mph',w.includes('(om-6)/38'));
t('paint bake key',w.includes('_paintKey')&&idx.includes('c._paintKey=key'));
t('live drawCar hooked',idx.includes('SpoolWheels.drawCar(g,car,w,h,_sb'));
t('BACK clear plates',idx.includes('+ 172px'));
t('dash clear rpm',idx.includes('var(--cab-h) + 46px')&&idx.includes('#drag-clock'));
t('hazard fx intact',idx.includes('hazardfx.js?v=8877'));
for(const s of ['staging','burnout','launch','30','90','115'])
 t('live capture '+s,fs.statSync(`marketing/local-v8877-live-${s}-412x915-2026-12-17.png`).size>200000);
console.log(`v8877 ${p}/${p+f}`);process.exit(f?1:0);
