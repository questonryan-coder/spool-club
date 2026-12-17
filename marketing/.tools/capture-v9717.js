// v9717 gear-fix live proof, 412x915 phone rig (pattern: capture-v9693.js).
// Race 1: SPAM test — 6 rapid SHIFT taps right off the launch. Pre-fix this
// walked the box to TOP END at ~56 mph; the RPM floor must hold the gear.
// Race 2: cue-driven (tap only when the shift cue is lit = PERFECT zone);
// records the mph at which TOP END first appears (expect ~85-105% of trap).
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9717','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9717/',{waitUntil:'domcontentloaded'});await wait(2600);
await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1400);
await p.evaluate(()=>{const sel=document.getElementById('drag-car');if(sel){sel.value='rx7';sel.dispatchEvent(new Event('change',{bubbles:true}));}});
await wait(1000);
const probe=()=>p.evaluate(()=>{const dash=document.getElementById('drag-dash');const m=(dash?dash.innerText:'').match(/(\d+)\s*MPH/);
 const g=document.getElementById('drag-gear');const ck=document.getElementById('drag-clock');
 return {mph:m?+m[1]:0,gear:g?g.textContent.trim():'',cls:document.body.className,clock:ck?ck.textContent:''};});
async function stageAndLaunch(){
 await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
 for(let i=0;i<60;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);if(t.includes('LAUNCH'))break;}
 await p.evaluate(()=>document.getElementById('drag-btn').click());
}
console.log('--- race 1: spam floor test');
await stageAndLaunch();
let spam=null;
for(let i=0;i<6;i++){await p.evaluate(()=>document.getElementById('drag-btn').click());await wait(120);spam=await probe();
 const msg=await p.evaluate(()=>{const m=document.getElementById('drag-msg');return m?m.textContent.slice(0,50):'';});
 console.log('tap',i+1,JSON.stringify(spam),'msg:',msg); if(spam.mph>25)break;}
console.log('after spam taps:',JSON.stringify(spam));
let shotMid=false,lastCue=0;
for(let i=0;i<160;i++){await wait(130);
 const st=await probe();
 if(!shotMid&&st.mph>=42&&st.mph<=62){await p.screenshot({path:path.join(root,'marketing/local-v9717-gears-midbox-412x915-2026-12-17.png')});console.log('shot midbox mph',st.mph,'gear',st.gear);shotMid=true;}
 const cue=await p.evaluate(()=>{const c=document.getElementById('shift-cue');return c?getComputedStyle(c).opacity:'0';});
 if(cue==='1'&&Date.now()-lastCue>350){lastCue=Date.now();await p.evaluate(()=>document.getElementById('drag-btn').click());}
 if(st.cls.includes('race-result')){console.log('race 1 done');break;}
}
await wait(1200);
console.log('--- race 2: fresh page, cue-driven, TOP END entry');
await p.goto('http://127.0.0.1:9717/',{waitUntil:'domcontentloaded'});await wait(2600);
await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1400);
await p.evaluate(()=>{const sel=document.getElementById('drag-car');if(sel){sel.value='rx7';sel.dispatchEvent(new Event('change',{bubbles:true}));}});
await wait(1000);
await stageAndLaunch();
let topEndAt=null,lastCue2=0,lastGear='';
for(let i=0;i<170;i++){await wait(120);
 const st=await probe();
 if(st.gear!==lastGear){console.log('gear ->',st.gear,'@',st.mph,'mph',st.clock);lastGear=st.gear;}
 if(topEndAt===null&&st.gear.includes('TOP END')){topEndAt=st;await p.screenshot({path:path.join(root,'marketing/local-v9717-gears-topend-412x915-2026-12-17.png')});console.log('TOP END first seen:',JSON.stringify(st));}
 const cue=await p.evaluate(()=>{const c=document.getElementById('shift-cue');return c?getComputedStyle(c).opacity:'0';});
 if(cue==='1'&&Date.now()-lastCue2>350){lastCue2=Date.now();await p.evaluate(()=>document.getElementById('drag-btn').click());}
 if(st.cls.includes('race-result')){console.log('race 2 done');break;}
}
console.log('spam verdict:',spam.gear.includes('TOP END')?'FAIL — spam reached TOP END':'PASS — gear held at "'+spam.gear+'" @ '+spam.mph+' mph');
console.log('topend verdict:',topEndAt?('entry @ '+topEndAt.mph+' mph '+(topEndAt.mph>=90?'PASS (>=90 mph, ~85%+ of 115 trap)':'CHECK')):'NOT REACHED');
console.log('errors',JSON.stringify(errs));await b.close();s.kill();})().catch(e=>{console.error(e);process.exit(1)});
