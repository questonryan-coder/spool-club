// v9765 hero capture retake: land mid-dwell (card 2) with CSS transitions settled.
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9766','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,500)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9766/?attract=1',{waitUntil:'domcontentloaded'});await wait(3200);
await p.evaluate(m=>window.__spoolAttract.seek(m),16800);await wait(1150);
console.log('beat',JSON.stringify(await p.evaluate(()=>({beat:window.__spoolAttract.beat(),name:window.__spoolAttract.beatName()}))));
await p.screenshot({path:path.join(root,'marketing/local-v9765-attract-hero-412x915-2026-12-17.png')});
console.log('errors',JSON.stringify(errs));await b.close();s.kill();console.log('done');})().catch(e=>{console.error(e);process.exit(1)});
