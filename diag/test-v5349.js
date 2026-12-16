const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),rf=fs.readFileSync('racefs.js','utf8');
ok(sw.includes('spoolclub-v5349'),'sw v5349');
ok(idx.includes('rgba(16,20,28,.78),rgba(7,9,14,.72)'),'dash translucent .78/.72 belt');
ok(idx.includes('#drag-progress{background:rgba(5,8,14,.62)!important}'),'progress rail .62 belt');
ok(idx.includes('#fs-exit{background:rgba(13,16,21,.62)!important}'),'exit .62 belt');
ok(idx.includes('body.race-fs.race-result #drag-body>#drag-msg')&&idx.includes('background:rgba(6,9,16,.88)!important'),'result msg .88 belt');
ok(rf.includes('background:rgba(13,16,21,.62) /* v5349'),'racefs source exit .62');
ok(!rf.includes('#fs-exit{display:none;grid-area:exit;justify-self:end;position:static;box-sizing:border-box;max-width:100%;white-space:nowrap;background:rgba(13,16,21,.88)'),'racefs opaque exit gone');
ok(idx.includes('racefs.js?v=5349')&&sw.includes('racefs.js?v=5349'),'racefs cache-bust v5349 index+sw');
ok(idx.includes('#46536d')&&!idx.includes('#53496d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
ok(idx.includes('.timeslip{background:rgba(244,241,232,.92)!important'),'timeslip read kept');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
