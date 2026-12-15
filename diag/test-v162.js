const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8'),panel=fs.readFileSync(path.join(root,'panel.js'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;const ok=(c,n,x)=>{c?(pass++,console.log('PASS',n,x||'')):(fail++,console.log('FAIL',n,x||''))};
// labels PASS kept (v161)
ok(index.includes('--cab-h:calc(var(--cab-btn)*2 + 122px)')&&panel.includes('white-space:nowrap'),'v161 labels kept');
// dock off STAGE + bottom nav pre-race
ok(panel.includes('classList.toggle("drag-inview",inview)'),'drag-inview any state');
ok(index.includes('body.drag-inview #xb-bar,body.drag-inview #store-note,body.drag-inview #dev-keys{display:none!important}'),'dock hidden drag in view portrait');
ok(index.includes('#drag-btn,#nos-btn{scroll-margin-bottom:110px}'),'STAGE scroll margin');
// panel off post-race text/timeslip
ok(index.includes('body.race-result #drag-msg{scroll-margin-bottom:calc(var(--cab-h) + 20px)}'),'slip scroll-margin above panel');
ok(index.includes('dm.scrollIntoView({block:"end"'),'result scrolls slip end portrait');
ok(index.includes('body.race-result #drag-body{padding-bottom:calc(var(--cab-h) + 28px)!important}'),'result padding reserve');
// marquee + tree
ok(index.includes('g.fillText(btxt,(W-bw)/2,82+TY*0.55)'),'marquee centered fitted');
ok(!index.includes('boff=-((px*ppm*0.55)%bw)'),'no clipped ticker scroll');
ok(index.includes('top:8px!important;left:6px!important;transform:scale(.52)!important'),'tree small above banner');
// sticky nav heading
ok(index.includes('html{scroll-padding-top:76px}')&&index.includes('scroll-margin-top:76px'),'sticky nav heading clear');
// YOU plate off sill
ok(index.includes('#plate-you{bottom:27%!important}'),'YOU plate above sill');
// rival nose
ok(index.includes('_rcx>_maxCx&&_rcx<W+rivW*0.25'),'rival nose soft clamp mid-race');
// cache bust
ok(panel.includes('version:5')&&index.includes('panel.js?v=162')&&sw.includes('spoolclub-v162'),'cache-bust v162');
ok(!index.includes('?v=161')&&!sw.includes('v161')&&!sw.includes('?v=160'),'no stale versions');
console.log(`\n${pass} pass, ${fail} fail`);process.exit(fail?1:0);
