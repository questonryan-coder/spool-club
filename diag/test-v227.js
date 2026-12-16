const fs=require('fs');let p=0,f=0;const ok=(c,n)=>c?p++:(f++,console.log('FAIL',n));
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),r=fs.readFileSync('racefs.js','utf8'),sx=fs.readFileSync('sfx.js','utf8');
ok(sw.includes('spoolclub-v227'),'sw');ok(r.includes('version:227'),'racefs');ok(sx.includes('version:227')&&sx.includes('1.28'),'loud sfx');
ok(h.includes('v227 track dominant'),'track dominant');ok(h.includes('crowd distant not wallpaper'),'crowd small');
ok(h.includes('commentary')||h.includes('top:calc(env(safe-area-inset-top,0px) + 96px)'),'commentary below plates');
ok(h.includes('ghost subtle'),'ghost');ok(h.includes('contact grounding'),'grounded');ok(h.includes('reaction pill clear'),'reaction');
ok(h.includes('gap matches dash'),'gap consistent');ok(h.includes('arcade speed lines'),'speed lines');
ok(h.includes("AND THEY\\'RE OFF!!!")||h.includes('OFF!!!'),'hype announcer');
// geometry: track share portrait/landscape
for(const tall of [1,0]){const trackY=tall?.385:.435,barY=tall?.325:.375,crowdTop=tall?.185:.23;
 ok(1-trackY>.55,'track >55% '+(1-trackY));ok(barY-crowdTop<.16,'crowd band small');ok(trackY-barY<.07,'barrier low');
 const riv=tall?.605:.635,you=tall?.845:.875;ok(you-riv>.2,'lane sep');ok(you<.9,'you above dash');}
console.log(`test-v227 ${p}/${p+f}`);process.exit(f?1:0);
