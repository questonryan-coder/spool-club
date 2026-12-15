const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const attract=fs.readFileSync(path.join(root,'attract.js'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n))};
// cold attract before paint
ok(index.indexOf('attract-cold')<index.indexOf('<style>')+2000&&index.includes('html.attract-cold #intro{display:none!important}'),'cold attract hides intro before paint');
ok(index.includes('window.__attractCold')&&index.includes('introVid.removeAttribute("src")'),'intro video never loads on cold attract');
ok(attract.includes('if(ATTRACT_Q){ booted=true; start(); }'),'cold attract synchronous start, no timer race');
ok(sw.includes("e.request.mode === 'navigate'")&&sw.includes('network-first'),'SW navigate network-first, no stale shell');
// idle pause race+hold+slip
ok(attract.includes('raceBusy()')&&attract.includes('"race-live"')&&attract.includes('"race-finish-hold"')&&attract.includes('"race-result"'),'attract idle pauses race+finish hold+slip');
ok(attract.includes('!raceBusy() && introGone()'),'idle recheck respects busy');
// plate 3-digit
function extract(src,name){const i=src.indexOf('function '+name+'(');let d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]=='{')d++;if(src[k]=='}'){d--;if(!d)return src.slice(i,k+1);}}throw name;}
eval(extract(attract,'layoutCalc'));eval(extract(attract,'fitPlate'));
let ctx={font:'',measureText(s){const size=parseFloat(this.font.match(/([\d.]+)px/)[1]);return{width:s.length*size*0.62};}};
for(const [W,H] of [[390,844],[540,1170],[844,390],[1920,1080]]){
 const L=layoutCalc(W,H),p=fitPlate(ctx,W,H,L.trackL,'Koenigsegg Jesko Absolut V4-E Monster King','512 mph');
 ok(p.speedX<=W-8&&p.speedX-p.sW>=L.trackL+p.nW+13&&p.specAvail<=p.speedX-p.sW-18-L.trackL+1,`${W}x${H} 3-digit plate/spec no overlap/clip`);
}
// black bands / leaderboard void
ok(attract.includes('fill every band')&&attract.includes('lane2Bottom,W,H-LAY.lane2Bottom'),'race black bands filled runoff/barrier');
ok(attract.includes('min-height:min(58vh,560px)')&&attract.includes('linear-gradient(180deg,rgba(10,20,48'),'leaderboard slide fills void');
// slip unclip
ok(index.includes('innerHeight-ph-64')&&index.includes('100dvh - var(--cab-h) - 168px')&&index.includes('padding-bottom:72px'),'slip bottom unclipped above panel');
// tap to race
ok(attract.includes('TAP TO RACE: first tap exits AND stages')&&attract.includes('/STAGE IT|RACE AGAIN/')&&attract.includes('btn.click()'),'first tap exits into race');
ok(attract.includes('Date.now()-exitAt<400'),'double pointer/touch tap guarded');
// cache
ok(index.includes('attract.js?v=169')&&sw.includes('spoolclub-v169')&&panel.includes('version:12'),'cache-bust v169');
ok(!index.includes('?v=168')&&!sw.includes('v168'),'no stale v168 refs');
console.log(`\n${pass} pass, ${fail} fail`);process.exit(fail?1:0);
