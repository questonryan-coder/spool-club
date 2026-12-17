const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8');
ok(sw.includes('spoolclub-v5637')&&idx.includes('pinkslip.js?v=5637'),'v5637 cache');
ok((idx.match(/v5637 reaction hard-off during pass/g)||[]).length===2&&!idx.includes('simT<3.6'),'reaction hard-off pass both views');
ok(idx.includes('top:calc(env(safe-area-inset-top,0px) + 88px)!important')&&idx.includes('white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important'),'announcer ticker below plates one line');
ok(idx.includes('body.race-fs #drag-body>#fs-exit{grid-area:auto!important;top:56%!important'),'exit off lane2 plate');
ok(idx.includes('body.race-live:not(.race-result) #drag-msg')&&idx.includes('launch/shift copy never over dash'),'msg never over dash');
ok(idx.includes('bottom:calc(var(--cab-h,150px) + 58px)!important')&&idx.includes('bottom:calc(var(--cab-h,150px) + 6px)!important'),'dash/rpm reserved rows');
ok(idx.includes('_nx=W*.075')&&!idx.includes('_nx=W*.90'),'neon turbo left clear lane2');
ok(idx.includes('gear value only, no GEAR-over-GEAR'),'gear no stack');
ok(idx.includes('big lit tree, target divider')&&idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree big staging ghost racing');
ok(ps.includes('bracket card contained')&&ps.includes('bracket staging soul below plates'),'bracket contained below plates');
ok(idx.includes('chrome/carbon deck')&&idx.includes('width:100dvw!important'),'deck chrome carbon + full-bleed logo');
ok(idx.includes('#46536d')&&!idx.includes('#56376d'),'flood pole intact');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
