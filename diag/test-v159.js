// v159 landscape/TV cabinet integration: reserved panel-face zone,
// scene fills stage, dash above panel, consistent post-race panel,
// portrait holds. Run: node diag/test-v159.js
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
const racefs=fs.readFileSync(path.join(root,'racefs.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;
function ok(c,n,x){if(c){pass++;console.log('PASS',n,x||'');}else{fail++;console.log('FAIL',n,x||'');}}

// --- panel face zone, not void ---
ok(panel.includes('height:var(--cab-h'),'panel height = reserved --cab-h zone');
ok(panel.includes('border-top:3px solid #f5c542'),'gold trim on panel face');
ok(panel.includes('linear-gradient(180deg,#2a3140'),'brushed panel-face background');
ok(!panel.includes('rgba(10,12,16,.0)'),'old fade-to-black void gradient gone');
ok(panel.includes("content:'SPOOL CLUB'"),'center plate on panel face');
ok(panel.includes('@media(orientation:landscape) and (min-width:640px){.cab-col{flex-direction:row'),'landscape single button row (same groups)');
ok(panel.includes('SELECT — UP')&&panel.includes('SELECT — DOWN')&&panel.includes('SHIFT')&&panel.includes('NITROUS'),'4-button labels intact');
ok(panel.includes('cab-blue')&&panel.includes('cab-amber')&&panel.includes('cab-red'),'cabinet colors intact');

// --- post-race consistency ---
ok(panel.includes('body.race-result.cab-inview #cab-panel'),'same panel post-race (in view)');
ok(panel.includes("content:'SHIFT = RACE AGAIN'"),'post-race plate tells SHIFT action');
ok(panel.includes('body.race-result .cab-unit:has(.cab-red){opacity:.42'),'nitrous dimmed post-race, SELECT pair stays');
ok(index.includes('body.race-result #drag-body{margin-bottom:calc(var(--cab-h) + 18px)'),'post-race content reserves panel zone');
ok(panel.includes('cabInview'),'post-race panel tracks drag deck visibility');

// --- landscape grid: scene full stage, dash above panel, no dead row ---
ok(index.includes('grid-template-areas:"call call" "scene dash" "scene rpm" "progress msg"'),'landscape areas: scene spans stage rows');
ok(!index.includes('"progress msg" "nos btn"'),'invisible nos/btn row gone (landscape)');
ok(!index.includes('"msg msg" "nos btn"'),'invisible nos/btn row gone (portrait)');
ok(index.includes('--cab-btn:clamp(54px,11.5dvh,86px);--cab-h:calc(var(--cab-btn) + 56px)'),'landscape panel ~11.5dvh+56, not 35% void');
ok(index.includes('body.race-live #drag-scene{height:100%!important}'),'landscape scene fills cell height');
ok(index.includes('overflow:visible!important;background:linear-gradient(180deg,#1a2233'),'dash solid + unclipped');
ok(index.includes('clamp(64px,13dvh,96px)'),'landscape tach readable size');
ok(index.includes('@media (orientation:landscape) and (min-width:1400px)'),'TV cabinet tier');
ok(index.includes('--cab-btn:98px;--cab-h:158px'),'TV panel sized');
ok(index.includes('max-height:560px')&&index.includes('--cab-btn:clamp(46px,13dvh,62px)'),'phone-landscape compact cabinet');
ok(!index.includes('background:#05070d!important;border:0!important'),'black-void section background gone');

// --- portrait holds ---
ok(index.includes('--cab-btn:clamp(60px,16vw,92px);--cab-h:calc(var(--cab-btn)*2 + 82px)'),'portrait vertical pairs, reserved zone');
ok(index.includes('grid-template-areas:"call call" "scene scene" "progress progress" "dash dash" "rpm rpm" "msg msg"'),'portrait grid intact');
ok(index.includes('padding-bottom:calc(var(--cab-h) + 8px)!important} /* v159 reserve'),'portrait grid reserves panel zone');

// --- fullscreen deck integration ---
ok(racefs.includes('padding-bottom:calc(var(--cab-h,150px) + 10px)'),'fs deck reserves panel zone');
ok(!racefs.includes("'nos dash shift'"),'fs empty nos/shift columns gone');
ok(racefs.includes("'dash rpm'"),'fs dash+rpm above panel');

// --- layout math: panel share + stage remainder per viewport ---
function cabH(w,h){
  if(w>=1400&&w>h) return 158;
  if(w>h&&w>=640&&h<=560) return Math.min(62,Math.max(46,0.13*h))+48;
  if(w>h&&w>=640) return Math.min(86,Math.max(54,0.115*h))+56;
  return Math.min(92,Math.max(60,0.16*w))*2+82;
}
[[1280,720,'laptop'],[1920,1080,'TV'],[800,360,'phone landscape'],[390,844,'phone portrait'],[768,1024,'tablet portrait']].forEach(([w,h,n])=>{
  const c=cabH(w,h),share=c/h;
  ok(share<0.30,n+' panel share <30%',(share*100).toFixed(1)+'% cab='+Math.round(c)+'px stage='+Math.round(h-c)+'px');
});

// --- cache bust ---
ok(index.includes('panel.js?v=159')&&index.includes('sw.js?v=159'),'script/SW cache-bust v159');
ok(sw.includes("spoolclub-v159")&&sw.includes("'./panel.js?v=159'"),'SW v159 shell');
ok(!index.includes('?v=158')&&!sw.includes('v158'),'no stale v158 refs');

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
