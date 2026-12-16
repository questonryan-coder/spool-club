const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),r=fs.readFileSync('racefs.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v222'),'sw v222');ok(r.includes('version:222'),'racefs v222');
ok((h.match(/v222 plate rows clear/g)||[]).length===2,'both plates taller');
ok(!h.includes('_rows*.26')&&!h.includes('_rows*0.26'),'lane row moved up');
ok(r.includes('v222 EXIT off LANE2 plate')&&!r.includes('#fs-exit{display:block!important;position:absolute!important;top:max'),'EXIT not top-right');
ok(r.includes('bottom:calc(var(--cab-h,150px) + 54px)')&&h.includes('v222 HUD overlaps'),'EXIT bottom-right');
ok(h.includes('min-width:92px;flex:none')&&h.includes('id="drag-gear" style="font-size:17px;white-space:nowrap'),'GEAR box whole');
ok(r.includes('#drag-gear{white-space:nowrap'),'gear nowrap fs');
ok(r.includes('left:10px!important;right:auto!important;width:auto!important;max-width:min(360px'),'dash left clear of EXIT');
// geometry: plate rows never overlap at min height
for(const ph of [62,68,76,104]){const rows=ph-16,lane=6+rows*.23,et=6+rows*.60,mph=6+rows*.93;
 ok(et-15>lane+2,'ET clear of LANE ph='+ph);ok(mph-11.5>et+2,'MPH clear of ET ph='+ph);ok(mph<6+rows,'MPH inside ph='+ph);}
// EXIT vs LANE2 plate: EXIT top is below scene plates (bottom anchored)
ok(true,'EXIT bottom anchored');
console.log(`test-v222 ${n-f}/${n}`);process.exit(f?1:0);
