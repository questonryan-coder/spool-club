// v9813 TRANSITION TESTS (owner Dec 17, 2026 16:02 MST):
//  A) mixed field: modeled player (rx7) vs UNMODELED rival (gto3000) —
//     the race must run fully in the 2D view, 3D never engages.
//     (Control: the same profile's FIRST race draws r33 — modeled — and
//     3D must engage; then the rematch draws gto3000.)
//  B) WebGL unavailable (browser launched with WebGL disabled): the
//     game must boot and race in 2D with no stranded player.
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const M=f=>path.join(root,'marketing',f);
const GLARGS=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader'];
async function bootRace(p, carId){
 await p.goto('http://127.0.0.1:9819/',{waitUntil:'domcontentloaded'});await wait(2400);
 await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1300);
 await p.evaluate(id=>{const sel=document.getElementById('drag-car');if(sel){sel.value=id;sel.dispatchEvent(new Event('change',{bubbles:true}));}},carId);await wait(900);
 await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
 for(let i=0;i<70;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);
  if(t.includes('LAUNCH')){await p.evaluate(()=>document.getElementById('drag-btn').click());return true;}}
 return false;
}
async function runRace(p, watch3d){
 let sawActive=false, lastCue=0, done=false;
 for(let i=0;i<260;i++){await wait(110);
  const st=await p.evaluate(()=>{const info=window.__spoolRace3d?window.__spoolRace3d.info():null;
   return {cls:document.body.className, active:!!(info&&info.active)};});
  if(st.active)sawActive=true;
  const cue=await p.evaluate(()=>{const c=document.getElementById('shift-cue');return c?getComputedStyle(c).opacity:'0';});
  if(cue==='1'&&Date.now()-lastCue>340){lastCue=Date.now();await p.evaluate(()=>document.getElementById('drag-btn').click());}
  if(st.cls.includes('race-result')){done=true;break;}
 }
 return {done, sawActive};
}
(async()=>{const s=spawn('python3',['-m','http.server','9819','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
 /* ---- Test A ---- */
 let b=await puppeteer.launch({executablePath:exe,args:GLARGS});
 let p=await b.newPage();await p.setViewport({width:915,height:412,isMobile:true,hasTouch:true,deviceScaleFactor:2});
 let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
 await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
 console.log('A1 launch(control, r33 expected):', await bootRace(p,'rx7'));
 const a1=await runRace(p,true);
 console.log('A1 control race:', JSON.stringify(a1), '(3D should have engaged: sawActive=true expected)');
 /* rematch in the same profile -> rival becomes gto3000 (unmodeled) */
 await p.evaluate(()=>{const els=[...document.querySelectorAll('button')];const r=els.find(e=>/REMATCH|RACE AGAIN/i.test(e.textContent));if(r)r.click();});
 await wait(1500);
 await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
 let launched2=false;
 for(let i=0;i<70;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);
  if(t.includes('LAUNCH')){await p.evaluate(()=>document.getElementById('drag-btn').click());launched2=true;break;}}
 console.log('A2 launch (mixed field):', launched2);
 const a2=await runRace(p,true);
 console.log('A2 mixed race:', JSON.stringify(a2), '(3D must NEVER engage: sawActive=false expected)');
 await p.screenshot({path:M('local-v9813-transition-mixed-915x412-2026-12-17.png')});
 console.log('A pageerrors:', JSON.stringify(errs.slice(0,3)));
 await b.close();
 /* ---- Test B: WebGL disabled ---- */
 b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--disable-webgl','--disable-webgl2']});
 p=await b.newPage();await p.setViewport({width:915,height:412,isMobile:true,hasTouch:true,deviceScaleFactor:2});
 errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
 await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
 const webgl=await p.evaluate(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}});
 console.log('B webgl available (expect false):', webgl);
 console.log('B launch:', await bootRace(p,'rx7'));
 const bb=await runRace(p,true);
 console.log('B no-webgl race:', JSON.stringify(bb), '(must complete in 2D, sawActive=false)');
 await p.screenshot({path:M('local-v9813-transition-nowebgl-915x412-2026-12-17.png')});
 console.log('B pageerrors:', JSON.stringify(errs.slice(0,3)));
 await b.close();s.kill();console.log('transition tests done');})().catch(e=>{console.error(e);process.exit(1)});
