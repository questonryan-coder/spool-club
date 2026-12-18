// v9813 3D RACE VIEW proof — LANDSCAPE 915x412 (concept layout).
// Player RX-7 (modeled). The matchmaker draws performance-near rivals;
// retry fresh boots until the rival is also modeled (r33-class), then
// capture staging / launch / mid / trap + an 8-frame sequence on that
// attempt and log renderer info (fps is SwiftShader software rendering —
// a floor, not a phone-GPU figure; calls/tris are the portable budget).
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const M=f=>path.join(root,'marketing',f);
(async()=>{const s=spawn('python3',['-m','http.server','9814','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const p=await b.newPage();await p.setViewport({width:915,height:412,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
const probe=()=>p.evaluate(()=>{const dash=document.getElementById('drag-dash');const m=(dash?dash.innerText:'').match(/(\d+)\s*MPH/);
 const g=document.getElementById('drag-gear');
 const info=window.__spoolRace3d?window.__spoolRace3d.info():null;
 const riv=(document.querySelector('#drag-call')||{}).innerText||'';
 return {mph:m?+m[1]:0,gear:g?g.textContent.trim():'',cls:document.body.className,info,riv:riv.slice(0,60)};});
async function boot(){
 await p.goto('http://127.0.0.1:9814/',{waitUntil:'domcontentloaded'});await wait(2400);
 await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1300);
 await p.evaluate(()=>{const sel=document.getElementById('drag-car');if(sel){sel.value='rx7';sel.dispatchEvent(new Event('change',{bubbles:true}));}});await wait(900);
}
async function stage(){
 await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
}
async function launch(){
 for(let i=0;i<70;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);
  if(t.includes('LAUNCH')){await p.evaluate(()=>document.getElementById('drag-btn').click());return true;}}
 return false;
}
let done=false;
for(let att=1; att<=8 && !done; att++){
 await boot(); await stage();
 await wait(500);
 await p.screenshot({path:M('local-v9813-3d-staging-915x412-2026-12-17.png')});
 const okLaunch=await launch();
 /* activation can take seconds (module import + GLB parse): poll for it
    while the race gets going; a fresh profile's FIRST_RACE rival for
    rx7 is sorted[p+3] = r33 (modeled) */
 let st1=null, active=false;
 for(let k=0;k<16;k++){ await wait(450); st1=await probe();
   if(st1.info&&st1.info.active){ active=true; break; }
   if(st1.mph>55) break; }
 console.log('attempt',att,'launched',okLaunch,'3d-active',active,JSON.stringify(st1&&st1.info),'mph',st1&&st1.mph);
 if(!active){ console.log('  rival not modeled or 3D init slow — retry'); continue; }
 /* successful 3D attempt: capture the run */
 await p.screenshot({path:M('local-v9813-3d-launch-915x412-2026-12-17.png')});
 let lastCue=0,seq=0,shotMid=false,shotTrap=false;
 for(let i=0;i<240;i++){await wait(115);
  const st=await probe();
  if(seq<8&&st.mph>8){await p.screenshot({path:M('local-v9813-3d-seq-0'+(seq+1)+'-915x412-2026-12-17.png')});seq++;}
  if(!shotMid&&st.mph>=62&&st.mph<=92){await p.screenshot({path:M('local-v9813-3d-mid-915x412-2026-12-17.png')});console.log('mid @',st.mph,JSON.stringify(st.info));shotMid=true;}
  if(!shotTrap&&st.mph>=100){await p.screenshot({path:M('local-v9813-3d-trap-915x412-2026-12-17.png')});console.log('trap @',st.mph,JSON.stringify(st.info));shotTrap=true;}
  const cue=await p.evaluate(()=>{const c=document.getElementById('shift-cue');return c?getComputedStyle(c).opacity:'0';});
  if(cue==='1'&&Date.now()-lastCue>340){lastCue=Date.now();await p.evaluate(()=>document.getElementById('drag-btn').click());}
  if(st.cls.includes('race-result')){console.log('race done');break;}
 }
 console.log('final probe',JSON.stringify(await probe()));
 done=true;
}
if(!done)console.log('NO MODELED RIVAL IN 8 ATTEMPTS');
console.log('errors',JSON.stringify(errs.slice(0,5)));await b.close();s.kill();console.log('done');})().catch(e=>{console.error(e);process.exit(1)});
