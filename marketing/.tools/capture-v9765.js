// v9765 attract proof, 412x915 phone rig (pattern: capture-v9333.js).
// (a) heroes beat card, (b) flyby mid-roll (roof + underside candidates),
// (c) tap-exit staging surface (race untouched proof).
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9765/?attract=1',{waitUntil:'domcontentloaded'});await wait(3200);
const info=()=>p.evaluate(()=>({beat:window.__spoolAttract.beat(),name:window.__spoolAttract.beatName(),state:window.__spoolAttract.state(),
  heroes:window.__spoolAttract.heroes.length,roll0:window.__spoolAttract.rollFrameAt(0.34),rollMid:window.__spoolAttract.rollFrameAt(0.5)}));
console.log('boot',JSON.stringify(await info()));
// (a) heroes beat: seek into beat 5 (lt 16000+), land mid card 1
await p.evaluate(m=>window.__spoolAttract.seek(m),16850);await wait(550);
console.log('heroes',JSON.stringify(await info()));
await p.screenshot({path:path.join(root,'marketing/local-v9765-attract-hero-412x915-2026-12-17.png')});
// (b1) flyby roof pass: beat 3 starts 8000; q~0.34 -> bt~1360
await p.evaluate(m=>window.__spoolAttract.seek(m),9250);await wait(230);
console.log('flyby-roof',JSON.stringify(await info()));
await p.screenshot({path:path.join(root,'marketing/local-v9765-flyby-roll-412x915-2026-12-17.png')});
// (b2) flyby underside candidate: q~0.70 -> bt~2800 (kept as spare, not a deliverable)
await p.evaluate(m=>window.__spoolAttract.seek(m),10750);await wait(230);
console.log('flyby-under',JSON.stringify(await info()));
await p.screenshot({path:path.join(root,'marketing/local-v9765-flyby-under-412x915-2026-12-17.png')});
// (c) tap exit -> staging (parked car, STAGE IT) proves race surface intact
await p.touchscreen.tap(206,420);await wait(2200);
console.log('staging',JSON.stringify(await p.evaluate(()=>({state:window.__spoolAttract.state(),
  attractOn:document.body.classList.contains('attract-on'),raceLive:document.body.classList.contains('race-live'),
  btn:(document.getElementById('drag-btn')||{}).textContent||null}))));
await p.screenshot({path:path.join(root,'marketing/local-v9765-staging-parked-412x915-2026-12-17.png')});
console.log('errors',JSON.stringify(errs));await b.close();s.kill();console.log('done');})().catch(e=>{console.error(e);process.exit(1)});
