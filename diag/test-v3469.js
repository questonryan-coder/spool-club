const fs=require('fs');let pass=0,fail=0;
const t=(n,c)=>{c?pass++:fail++;console.log((c?'PASS':'FAIL')+' '+n)};
const idx=fs.readFileSync('index.html','utf8'),arc=fs.readFileSync('arcade.js','utf8'),
sto=fs.readFileSync('store.js','utf8'),pan=fs.readFileSync('panel.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('mode select before race card',idx.indexOf('id="jumpbar"')<idx.indexOf('id="screen-race"'));
t('logo yields both paths',(idx.match(/\(W-2\*\_pw\)>200/g)||[]).length===2);
t('reaction under plate both paths',(idx.match(/_ry=6\+_ph\+24/g)||[]).length===2);
t('continue no reset',!arc.includes('contN=12; },{passive:true}'));
t('continue countdown ends',arc.includes('contN<=0'));
t('flowTick race early-exit',arc.includes('flowLast==="race") return'));
t('store sweep debounced+race defer',sto.includes('sweepSoon')&&sto.includes('race-live')&&sto.includes('},400)'));
t('panel layout throttle',pan.includes('250-(Date.now()-cabLast)'));
t('cab sublabel padding',idx.includes('padding-bottom:max(14px,env(safe-area-inset-bottom))'));
t('timeslip fit',idx.includes('max-height:min(64dvh,440px)'));
t('sw v3469',sw.includes('spoolclub-v3469'));
t('style blocks balanced',(idx.match(/<style/g)||[]).length===(idx.match(/<\/style>/g)||[]).length);
t('exactly 4 cab buttons',(pan.match(/unit\("cab-/g)||[]).length===4);
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
