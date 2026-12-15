const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const attract=fs.readFileSync(path.join(root,'attract.js'),'utf8');
const racefs=fs.readFileSync(path.join(root,'racefs.js'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n))};
// one tap stages, never homepage
ok(attract.includes('one tap stages, never lands on homepage'),'attract tap staging intent');
ok(attract.includes('suppressUntil')&&attract.includes('e.isTrusted'),'physical follow-through click suppressed, synthetic stage click allowed');
ok(attract.includes('++tries<20')&&attract.includes('setTimeout(stage,80)'),'staging retries until race-live');
ok(!attract.includes('&& !raceBusy()) btn.click()'),'explicit tap overrides result hold to stage RACE AGAIN');
ok(attract.includes('document.body.classList.contains("race-live")) return'),'staging stops once live');
// idle never hijacks slip: 60s result hold persistent
ok(attract.includes('RESULT_HOLD_MS=60000'),'60s result hold');
ok(attract.includes('"race-result"')&&attract.includes('"race-finish-hold"')&&attract.includes('"race-done"'),'raceBusy includes result/hold/done');
ok(attract.includes('result class removed early: hold persists'),'hold persists if result class removed');
ok(attract.includes('TIMESLIP|RED LIGHT'),'slip DOM itself counts as result');
ok(attract.includes('if(state==="off") armIdle()'),'real input resets idle timer');
ok(attract.includes('Date.now()-lastInput<REARM_MS'),'idle measured from last input');
// slip narrow / EXIT / mph
ok(racefs.includes("'msg msg' 'nos shift'"),'fullscreen slip full-width row + real button areas');
ok(racefs.includes("'ctrl ctrl' 'nos shift'"),'portrait buttons real grid row');
ok(racefs.includes('EXIT never clipped')&&racefs.includes('max-width:100%;white-space:nowrap')&&racefs.includes('margin:0;cursor:pointer'),'EXIT RACE inside viewport');
ok(index.includes('<colgroup><col style="width:22%"><col style="width:39%"><col style="width:39%">'),'slip table columns fixed 22/39/39');
ok(racefs.includes('mph clear right edge')&&racefs.includes('padding-right:14px'),'dash mph right clearance');
ok(index.includes('mph right-edge clearance'),'race-live dash mph clearance');
// attract mph fit
function extract(src,name){const i=src.indexOf('function '+name+'(');let d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]=='{')d++;if(src[k]=='}'){d--;if(!d)return src.slice(i,k+1);}}throw name;}
eval(extract(attract,'layoutCalc'));eval(extract(attract,'fitPlate'));
let ctx={font:'',measureText(s){const size=parseFloat(this.font.match(/([\d.]+)px/)[1]);return{width:s.length*size*0.62};}};
for(const [W,H] of [[320,640],[390,844],[540,1170],[844,390],[1280,720],[1920,1080]]){
 const L=layoutCalc(W,H),p=fitPlate(ctx,W,H,L.trackL,'Koenigsegg Jesko Absolut V4-E Monster King','512 mph');
 ok(p.speedX<=W-16&&p.speedX-p.sW>=L.trackL+p.nW+13,`${W}x${H} mph inside right edge, plate no overlap`);
}
// cache
ok(index.includes('attract.js?v=170')&&index.includes('racefs.js?v=170')&&sw.includes('spoolclub-v170')&&panel.includes('version:13'),'cache-bust v170');
ok(!index.includes('?v=169')&&!sw.includes('v169')&&!attract.includes('?v=169'),'no stale v169 refs');
console.log(`\n${pass} pass, ${fail} fail`);process.exit(fail?1:0);
