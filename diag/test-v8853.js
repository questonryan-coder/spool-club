const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),w=fs.readFileSync('wheels.js','utf8'),cars=fs.readFileSync('cars.js','utf8'),hz=fs.readFileSync('hazardfx.js','utf8');
t('hazardfx loaded v8853',idx.includes('hazardfx.js?v=8853'));
t('sw cache v8853 + shell hazardfx',sw.includes('spoolclub-v8853')&&sw.includes('hazardfx.js?v=8853'));
t('sideArt busts',cars.includes('art/side/hazardcrx.webp?v=8853')&&cars.includes('art/side/crxdrag.webp?v=8853'));
t('wheel DATA hazard measured AWD',w.includes('"hazardcrx":{"d":"awd","w":[[0.1865,0.761,0.0825,0.234],[0.7725,0.760,0.0805,0.233]]}'));
t('wheel DATA carbon measured AWD',w.includes('"crxdrag":{"d":"awd","w":[[0.2335,0.744,0.0885,0.242],[0.815,0.7415,0.079,0.2265]]}'));
t('wheel gate intact 0.45 feather',w.includes('car.bike?0.45')&&w.includes('car.bike?14:3'));
t('exhaust anchors re-measured',idx.includes('"hazardcrx":[0.672,0.256]')&&idx.includes('"crxdrag":[0.02,0.72]'));
t('quad zoomie tips measured',hz.includes('[0.672,0.256]')&&hz.includes('[0.759,0.262]'));
t('turbo spinner + spool-down',hz.includes('ls.omega')&&hz.includes('spool-down'));
t('wastegate 150ms blue backfire',hz.includes('_sa2<0.15')&&hz.includes('shiftPerfect'));
t('two-step staging pulse',hz.includes('Math.sin(t*26)'));
t('livery pulse N2O/green window',hz.includes('nosArmed')&&hz.includes('rpmPct>=0.78'));
t('particle caps mobile',hz.includes('st.lowFx?42:90'));
t('torque rock + micro-vibration',idx.includes('engine torque rock')&&idx.includes('Math.sin(tsec*92)*0.65'));
t('back intact',fs.readFileSync('nav.js','utf8').includes('global-back'));
for(const id of ['hazardcrx','crxdrag']){
 const b=fs.readFileSync(`art/side/${id}.webp`);
 t(`side ${id} webp`,b.length>80000&&b.slice(0,4).toString()==='RIFF');}
for(const s of ['crx-race','crx-fx','showroom-hazardside','showroom-carbonside'])
 t('capture '+s,fs.statSync(`marketing/local-v8853-${s}-412x915-2026-12-17.png`).size>100000);
t('contacts',fs.existsSync('marketing/side-crx-identity-2026-12-17/before-contact.jpg')&&fs.existsSync('marketing/side-crx-identity-2026-12-17/contact-after.jpg'));
console.log(`v8853 ${p}/${p+f}`);process.exit(f?1:0);
