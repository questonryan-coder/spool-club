// v9813 HERO-GRADE OVERHAUL proof, 412x915 phone rig.
// (1) staging pair parked (ZR1 selected) (2) ZR1 at speed (3) RX-7 at
// speed (4) Monster (zr1xv4e) at speed (5) showroom RING mid-rotation
// on a non-modeled car (supra) (6) showroom TRUE-3D on modeled zr1
// (7) attract flyby mid-roll (3D frames if baked, else 2D fallback).
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const M=f=>path.join(root,'marketing',f);
(async()=>{const s=spawn('python3',['-m','http.server','9813','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
async function boot(carId){
 await p.goto('http://127.0.0.1:9813/',{waitUntil:'domcontentloaded'});await wait(2600);
 await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1400);
 if(carId) { await p.evaluate(c=>{const sel=document.getElementById('drag-car');if(sel){sel.value=c;sel.dispatchEvent(new Event('change',{bubbles:true}));}},carId); await wait(1000); }
}
const probe=()=>p.evaluate(()=>{const dash=document.getElementById('drag-dash');const m=(dash?dash.innerText:'').match(/(\d+)\s*MPH/);
 const g=document.getElementById('drag-gear');return {mph:m?+m[1]:0,gear:g?g.textContent.trim():'',cls:document.body.className};});
async function stageAndLaunch(){
 await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
 for(let i=0;i<60;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);if(t.includes('LAUNCH'))break;}
 await p.evaluate(()=>document.getElementById('drag-btn').click());
}
async function raceTo(targetMph,shotPath,label){
 await stageAndLaunch();
 let lastCue=0,shot=false;
 for(let i=0;i<200;i++){await wait(120);
  const st=await probe();
  if(!shot&&st.mph>=targetMph){await p.screenshot({path:shotPath});console.log(label,'shot @',st.mph,'mph gear',st.gear);shot=true;}
  const cue=await p.evaluate(()=>{const c=document.getElementById('shift-cue');return c?getComputedStyle(c).opacity:'0';});
  if(cue==='1'&&Date.now()-lastCue>350){lastCue=Date.now();await p.evaluate(()=>document.getElementById('drag-btn').click());}
  if(st.cls.includes('race-result')){console.log(label,'race done, shot=',shot);break;}
 }
 if(!shot)console.log(label,'TARGET MPH NOT REACHED');
 return shot;
}
/* (1) staging pair, parked */
await boot('zr1');
await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(900);
await p.screenshot({path:M('local-v9813-staging-pair-412x915-2026-12-17.png')});
console.log('staging pair shot');
/* (2) ZR1 at speed */
await raceTo(150,M('local-v9813-zr1-speed-412x915-2026-12-17.png'),'zr1-speed');
/* (3) RX-7 at speed */
await boot('rx7');
await raceTo(95,M('local-v9813-rx7-speed-412x915-2026-12-17.png'),'rx7-speed');
/* (4) Monster at speed */
await boot('zr1xv4e');
await raceTo(120,M('local-v9813-monster-speed-412x915-2026-12-17.png'),'monster-speed');
/* (5) showroom ring mid-rotation: supra (no GLB) — drag the stage part-way */
await boot('supra');
await p.evaluate(()=>{const g=document.querySelector('[data-goto="garage"]');if(g)g.click();});await wait(1200);
await p.evaluate(()=>{const e=document.getElementById('showroom360');if(e)e.scrollIntoView();});await wait(1800);
const ringInfo=await p.evaluate(()=>{const c=document.querySelector('#sr-stage canvas');const lab=document.getElementById('sr-mode');
 return {has3d:!!window.__sr3dActive,mode:lab?lab.textContent.slice(0,60):null,stop:(document.getElementById('sr-stop')||{}).textContent||null};});
console.log('ring info',JSON.stringify(ringInfo));
/* drag the ring stage ~40% across to land between stops */
await p.evaluate(()=>{const st=document.getElementById('sr-stage');const r=st.getBoundingClientRect();
 const o={bubbles:true,pointerId:7,pointerType:'touch',isPrimary:true};
 st.dispatchEvent(new PointerEvent('pointerdown',{...o,clientX:r.left+r.width*0.72,clientY:r.top+r.height*0.5}));
 st.dispatchEvent(new PointerEvent('pointermove',{...o,clientX:r.left+r.width*0.40,clientY:r.top+r.height*0.5}));
 st.dispatchEvent(new PointerEvent('pointerup',{...o,clientX:r.left+r.width*0.40,clientY:r.top+r.height*0.5}));});
await wait(700);
await p.screenshot({path:M('local-v9813-showroom-ring-412x915-2026-12-17.png')});
console.log('ring shot');
/* (6) showroom 3D: zr1 (modeled) */
await boot('zr1');
await p.evaluate(()=>{const g=document.querySelector('[data-goto="garage"]');if(g)g.click();});await wait(1200);
await p.evaluate(()=>{const e=document.getElementById('showroom360');if(e)e.scrollIntoView();});await wait(4500);
const d3=await p.evaluate(()=>({active:!!window.__sr3dActive,mode:(document.getElementById('sr-mode')||{}).textContent||null}));
console.log('3d info',JSON.stringify(d3));
await p.screenshot({path:M('local-v9813-showroom-3d-412x915-2026-12-17.png')});
console.log('3d shot');
/* (7) attract flyby mid-roll */
await p.goto('http://127.0.0.1:9813/?attract=1',{waitUntil:'domcontentloaded'});await wait(3200);
await p.evaluate(m=>window.__spoolAttract.seek(m),10050);await wait(400);
const rollInfo=await p.evaluate(()=>({f3:window.__spoolAttract.roll3dFrameAt(0.5),f2:window.__spoolAttract.rollFrameAt(0.5)}));
console.log('roll info',JSON.stringify(rollInfo));
await p.screenshot({path:M('local-v9813-flyby-roll3d-412x915-2026-12-17.png')});
console.log('errors',JSON.stringify(errs));await b.close();s.kill();console.log('done');})().catch(e=>{console.error(e);process.exit(1)});
