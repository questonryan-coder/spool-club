const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),wh=fs.readFileSync('wheels.js','utf8');
t('v8973 bust',idx.includes('wheels.js?v=8973')&&sw.includes('spoolclub-v8973')&&sw.includes('wheels.js?v=8973'));
t('muddy smear deleted',!wh.includes('rk<19')&&!wh.includes('75deg streak arc'));
t('deep cavity',wh.includes("'#07080a'"));
t('speed arcs uneven',wh.includes('_arcs=')&&wh.includes('snap head'));
t('sampled metallic',wh.includes('_bs.push')&&wh.includes('_spec'));
t('glint layer',wh.includes('specular glint')&&wh.includes("'lighter'"));
t('micro-chatter 80+',wh.includes('micro-chatter')&&wh.includes('(mph-80)/35'));
t('dust streaks',wh.includes('air/dust streaks'));
t('valve kept',wh.includes('valve stem'));
t('streak speed-driven',wh.includes('(mph-8)/27'));
t('hazard locked',idx.includes('hazardfx.js?v=8877'));
t('back intact',fs.readFileSync('nav.js','utf8').includes('global-back'));
const {execSync}=require('child_process');
for(const s of ['front','rear']){const d=execSync(`python3 -c "from PIL import Image;im=Image.open('art/${s}/stormarc.webp');print(im.width)"`).toString().trim();t('stormarc '+s+' 1280',d==='1280');}
for(const s of ['showroom-stormfront','showroom-stormrear','stoolmow-live','live-35','live-90','live-90b','live-115'])t('capture '+s,fs.statSync(`marketing/local-v8973-${s}-412x915-2026-12-17.png`).size>200000);
for(const s of ['35','90','115'])t('crop '+s,fs.existsSync(`marketing/local-v8973-live-${s}-wheelcrop-2026-12-17.png`));
console.log(`v8973 ${p}/${p+f}`);process.exit(f?1:0);
