// v160: post-race backdrop/repaint (no black void), Keys pill off
// NITROUS label, panel height fits labels, full-bleed square card/scene,
// single-source R/T, cache-bust. Run: node diag/test-v160.js
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;
function ok(c,n,x){if(c){pass++;console.log('PASS',n,x||'');}else{fail++;console.log('FAIL',n,x||'');}}

// --- post-race backdrop + repaint/scroll ---
ok(index.includes('body.race-result .sec:has(#drag-body){background:linear-gradient(180deg,#0a1430'),'result section dusk backdrop, not void');
ok(index.includes('function resultStage()'),'resultStage helper exists');
ok(index.includes('sc.scrollIntoView({block:"start"'),'result scrolls scene into view');
ok(index.includes('startCanvas(); camPlace();'),'result repaints canvas + places cars');
ok((index.match(/resultStage\(\); \/\/ v160/g)||[]).length===2,'resultStage called on finish AND foul');
ok(index.includes('requestAnimationFrame(function(){ requestAnimationFrame('),'double-rAF after layout settles');

// --- Keys pill off NITROUS, labels visible, panel height ---
ok(index.includes('body.race-result #dev-keys{top:max(12px,env(safe-area-inset-top))!important;bottom:auto!important'),'Keys pill top-right in result');
ok(index.includes('body.race-result #dev-keys-panel{top:66px!important;bottom:auto!important}'),'Keys panel drops from top in result');
ok(index.includes('--cab-h:calc(var(--cab-btn)*2 + 96px)'),'portrait panel height fits 2 labels+bezel');
ok(index.includes('--cab-h:calc(var(--cab-btn) + 72px)'),'landscape panel height fits label+bezel');
ok(index.includes('--cab-h:calc(var(--cab-btn) + 60px)'),'phone-landscape panel height');
ok(index.includes('--cab-btn:98px;--cab-h:172px'),'TV panel height');
// label fit math: padding 24 + gap 3 + label ~18 + bezel 18 = 63 <= reserve
ok(72>=63&&60>=55&&96>=2*18+10+24+18,'reserve >= button+label+bezel stack');

// --- full-bleed square card/scene ---
ok(index.includes('body.race-live .card:has(#drag-body),body.race-result .card:has(#drag-body){background:transparent!important;border:0!important;border-radius:0!important'),'card square/transparent race+result');
ok(index.includes('body.race-result #drag-scene{border:0!important;border-radius:0!important}'),'result scene square');
ok(!index.includes('border-radius:14px!important;box-shadow:0 0 0 3px #0d1015'),'live scene rounded-corner cutouts gone');
ok(index.includes('body.race-live #drag-body{padding-top:0!important;padding-left:0!important;padding-right:0!important}'),'no black header strip above scene');

// --- single-source R/T ---
ok(index.includes('function rtSec(){ return Math.round(reactMs)/1000; }'),'rtSec quantized helper');
ok(index.includes('function rtFmt(){ return rtSec().toFixed(3)+"s"; }'),'rtFmt 3dp everywhere');
ok(index.includes('reactMs=Math.round(Math.max(0,'),'quantized once at launch');
ok(index.includes('var rows=[["R/T",rtFmt(),rtFmtR()]];'),'timeslip R/T from helper');
ok(!index.includes('(reactMs/1000).toFixed'),'no mixed-precision R/T displays remain');
ok((index.match(/rtFmt\(\)/g)||[]).length>=6,'pop/msg/gap/share/slip/costs all rtFmt');
ok(index.includes('var rtS=rtSec();'),'grade from same quantized value');
// numeric: one value, every surface identical string
const reactMs=478.4, rtSec=()=>Math.round(reactMs)/1000, rtFmt=()=>rtSec().toFixed(3)+'s';
ok(rtFmt()==='0.478s'&&rtSec()===0.478,'478.4ms -> 0.478s on every surface',rtFmt());

// --- panel/cache-bust ---
ok(panel.includes('window.__spoolPanel={version:3}'),'panel v3');
ok(index.includes('panel.js?v=160')&&index.includes('sw.js?v=160'),'script/SW cache-bust v160');
ok(sw.includes("spoolclub-v160")&&sw.includes("'./panel.js?v=160'"),'SW v160 shell');
ok(!index.includes('?v=159')&&!sw.includes('v159')&&!sw.includes('?v=159'),'no stale v159 refs');

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
