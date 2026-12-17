const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const server=spawn('python3',['-m','http.server','9211','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
for(const mode of ['strip','launch']){
 const p=await browser.newPage();const errs=[];p.on('console',m=>console.log(mode,m.text()));p.on('pageerror',e=>errs.push(String(e)));
 await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await p.goto('http://127.0.0.1:9211/marketing/.tools/wheel-gate-v8805.html?mode='+mode,{waitUntil:'load',timeout:60000});
 await p.waitForFunction(()=>document.title==='READY',{timeout:30000});await wait(300);
 const out=path.join(root,'marketing/wheels-gate-v8805-'+mode+'-412x915-2026-12-17.png');
 await p.screenshot({path:out});console.log(out,'errors',errs);await p.close();
}
await browser.close();server.kill();})().catch(e=>{console.error(e);process.exit(1)});
