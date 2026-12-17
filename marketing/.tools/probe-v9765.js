const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9767','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=0;p.on('pageerror',e=>{errs++;console.log('PAGEERROR',String(e.stack||e).slice(0,200))});
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9767/?attract=1',{waitUntil:'domcontentloaded'});
const snap=()=>p.evaluate(()=>({lt:Math.round(window.__spoolAttract.loopLt()),beat:window.__spoolAttract.beat(),name:window.__spoolAttract.beatName(),state:window.__spoolAttract.state()}));
await wait(6000); console.log('boot+6s (old crash window)',JSON.stringify(await snap()),'errors',errs);
await p.evaluate(m=>window.__spoolAttract.seek(m),16800);
for(let i=0;i<10;i++){await wait(200);console.log('seek5 t+'+((i+1)*200),JSON.stringify(await snap()));}
console.log('errors after seek',errs);
// natural ride: back to loop start, wait through wrap into beat 5 unaided
await p.evaluate(m=>window.__spoolAttract.seek(m),100);
let saw5=false;for(let i=0;i<46;i++){await wait(500);const q=await snap();if(q.beat===5){saw5=true;console.log('natural beat5 at',JSON.stringify(q));break;}}
console.log('natural beat5 reached',saw5,'errors',errs);
await b.close();s.kill();})().catch(e=>{console.error(e);process.exit(1)});
