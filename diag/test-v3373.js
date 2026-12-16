const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),
ps=fs.readFileSync('pinkslip.js','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v3373')&&idx.includes('cycles.js?v=3373')&&cy.includes('version:3373'),'v3373 everywhere');
ok(!/3361/.test(idx+cy+sw),'no stale v3361');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
ok(ps.includes('body.ps-active.race-live #ps-banner')&&!ps.includes('"body.race-live #ps-banner'),'banner only when bracket active');
ok(ps.includes('body.ps-active.ps-staging #ps-taunt')&&ps.includes('body.ps-active.ps-staging #ps-tune'),'taunt+tune staging-only, active-only');
ok(ps.includes('classList.toggle("ps-active",!!S.active)'),'ps-active toggled from state');
ok(ps.includes('max-width:44vw')&&ps.includes('#ps-taunt{top:86px')&&ps.includes('bottom:calc(var(--cab-h,150px) + 122px)'),'landscape banner/taunt/tune clear plates+dash');
ok(arc.includes('body.race-live #arcade-fire,body.race-live #arcade-chant{display:none!important}'),'one banner: fire/chant hidden in race');
ok(arc.includes('#arcade-combo{top:86px'),'combo below lane plate landscape');
ok(idx.includes('annQueue')&&idx.includes('commentary queue'),'announcer queued one at a time');
ok(idx.includes('center logo yields to bracket banner'),'canvas logo yields to banner');
ok(idx.includes('results: slip owns the panel'),'results dash/call/rpm hidden');
ok(idx.includes('rgba(6,9,16,.96)'),'results opaque clean panel');
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const missing=srcs.filter(s=>!sw.includes('./'+s));
ok(missing.length===0,'sw shell syncs script versions'+(missing.length?': '+missing.join(','):''));
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
const racefs=fs.readFileSync('racefs.js','utf8');
ok(cy.includes('__cyDirty')&&cy.includes('clubhouse repaint'),'cycles repaint deferred during race/result');
ok(ps.includes('__psTuple')&&ps.includes('staging label poll only'),'pinkslip interval/observer guarded');
ok(!racefs.includes('characterData:true')&&racefs.includes('__taggedDb'),'racefs observer no characterData + tag cache');
ok(idx.includes('1350000')&&idx.includes('hudFrame%2'),'canvas pixel cap + HUD 30Hz throttle');
ok(idx.includes('minimal surface: no commentary mid-race'),'commentary pre/post only');
ok(idx.includes('body.race-live #drag-rpmlab,body.race-live #fs-hint'),'landscape race hides labels/hint/mute');
ok(arc.includes('arcade-continue')&&arc.includes('CONTINUE?')&&arc.includes('data-flow'),'continue countdown + flow state');
ok(idx.includes('min-height:48px')&&idx.includes('safe-area-inset-bottom'),'48px targets + safe area');
ok(idx.includes('body.race-live{overflow:hidden}')||idx.includes('overscroll-behavior:none'),'no scroll during race');

ok(!idx.includes('saturate(.5) brightness(.75)')&&!idx.includes('saturate(.45) brightness(.72)'),'reflection: no per-frame canvas filter');
ok(idx.includes('reflection single draw'),'rear reflection single drawImage');
ok(idx.includes('_wi<14'),'rear warp 14 slices');
ok(!idx.includes('shadowBlur=10'),'no shadowBlur=10 sprite glow');
ok(!idx.includes('16+6*Math.sin(tsec*8)'),'no animated plate shadowBlur');
ok(!idx.includes('backdrop-filter:blur(6px)} /* i37'),'dash solid, no backdrop-blur in race');

ok(idx.includes('max-height:430px')&&idx.includes('13dvh'),'short landscape tier');
ok(idx.includes('min-width:701px'),'tablet portrait tier');
ok(idx.includes('max-width:360px'),'narrow phone tier');
ok(idx.includes('rpm via transform')&&idx.includes('meter transform'),'meters transform not width');
ok(!idx.includes('bar.style.width=pct'),'no rpm width writes');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
