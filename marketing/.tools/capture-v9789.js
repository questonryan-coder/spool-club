// v9789 proof captures, 412x915 phone rig (pattern: capture-v9765.js).
// (a) flyby mid-roll at the SAME phase as the v9765 capture (seek 9250 ->
// frame 4, inverted+squashed), (b) flyby underside window (frame 9 pan),
// (c) tap-exit parked staging (zero exhaust FX proof), (d) heroes beat with
// the foot LIT (INSERT COIN / PRESS START legible under the card).
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9789','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9789/?attract=1',{waitUntil:'domcontentloaded'});await wait(3200);
const info=()=>p.evaluate(()=>({beat:window.__spoolAttract.beat(),name:window.__spoolAttract.beatName(),state:window.__spoolAttract.state()}));
console.log('boot',JSON.stringify(await info()));
// (d) heroes beat: seek into beat 5, land mid card-2 dwell, transitions settled
await p.evaluate(m=>window.__spoolAttract.seek(m),16800);await wait(1150);
console.log('heroes',JSON.stringify(await info()));
await p.screenshot({path:path.join(root,'marketing/local-v9789-attract-hero-412x915-2026-12-17.png')});
// (a) flyby mid-roll, same seek recipe as the v9765 roll capture (frame 4)
await p.evaluate(m=>window.__spoolAttract.seek(m),9250);await wait(230);
console.log('flyby-roll',JSON.stringify(await info()));
await p.screenshot({path:path.join(root,'marketing/local-v9789-flyby-roll-412x915-2026-12-17.png')});
// (b) flyby underside window (frame 9)
await p.evaluate(m=>window.__spoolAttract.seek(m),10750);await wait(230);
console.log('flyby-under',JSON.stringify(await info()));
await p.screenshot({path:path.join(root,'marketing/local-v9789-flyby-under-412x915-2026-12-17.png')});
// (c) tap exit -> parked staging, 0 MPH: exhaust zones must be clean
await p.touchscreen.tap(206,420);await wait(2200);
console.log('staging',JSON.stringify(await p.evaluate(()=>({state:window.__spoolAttract.state(),
  attractOn:document.body.classList.contains('attract-on'),raceLive:document.body.classList.contains('race-live')}))));
await p.screenshot({path:path.join(root,'marketing/local-v9789-staging-parked-412x915-2026-12-17.png')});
console.log('errors',JSON.stringify(errs));await b.close();s.kill();console.log('done');})().catch(e=>{console.error(e);process.exit(1)});
