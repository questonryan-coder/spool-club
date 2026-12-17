const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');
const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const base='http://127.0.0.1:8997';let server,browser;
async function shot(p,n){const f='marketing/local-v5997-'+n+'-2026-12-16.png';await p.screenshot({path:path.join(root,f)});console.log('shot',f)}
(async()=>{server=spawn('python3',['-m','http.server','8997','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const ctx=await browser.createBrowserContext();const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('spoolclub_entered','1')}catch(e){}});
for(const [w,h,n] of [[1366,768,'attract-1366x768']]){
 await p.setViewport({width:w,height:h,isMobile:w<500,hasTouch:w<500});
 await p.goto(base+'/?attract=1&orbital=peak',{waitUntil:'domcontentloaded',timeout:60000});
 await p.waitForFunction(()=>{const r=document.getElementById('attract');return r&&getComputedStyle(r).display!=='none'},{timeout:20000});
 await wait(1600);
 console.log(n,await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]};
  return{head:q('#attract-head'),foot:q('#attract-foot'),p2:q('#p2join-card'),btns:document.querySelectorAll('.attract-btn').length,text:document.body.innerText.slice(0,120)}}));
 await shot(p,n);}
await p.setViewport({width:1366,height:768});
for(const h of ['shop','pink','garage','drop','clubhouse']){await p.goto(base+'/#'+h,{waitUntil:'networkidle2',timeout:60000});await wait(1300);await shot(p,h+'-1366x768');}
await p.goto(base+'/#pink',{waitUntil:'networkidle2',timeout:60000});await wait(1200);await shot(p,'bracket-crew-1366x768');
await p.goto(base+'/#clubhouse',{waitUntil:'networkidle2',timeout:60000});await wait(1000);
await p.evaluate(()=>{const e=document.getElementById('showroom360');if(e)e.scrollIntoView()});await wait(800);await shot(p,'showroom-1366x768');
console.log('pageerrors',errs);
await browser.close();server.kill();})().catch(async e=>{console.error(e);try{if(browser)await browser.close()}catch(_){}try{if(server)server.kill()}catch(_){}process.exit(1)});
