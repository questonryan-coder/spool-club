const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');
const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const base='http://127.0.0.1:9121';
(async()=>{const server=spawn('python3',['-m','http.server','9121','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const p=await browser.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('spoolclub_entered','1');localStorage.setItem('spoolclub_welcomed','true');localStorage.setItem('spoolclub_tutorial_done','true');localStorage.setItem('spoolclub_muted','true');}catch(e){}});
await p.setViewport({width:1280,height:720}); /* itch embed size */
await p.goto(base+'/',{waitUntil:'domcontentloaded',timeout:60000});await wait(2500);
const probe=()=>p.evaluate(()=>{const d=id=>{const e=document.getElementById(id);return e?getComputedStyle(e).display:'absent'};
 return{cls:document.body.className,screen:document.body.getAttribute('data-arcade-screen'),
 featureMap:d('feature-map'),jumpbar:d('jumpbar'),arcadeNav:d('arcade-nav'),pageBar:d('page-bar'),modepills:d('modepills'),
 btn:(document.getElementById('drag-btn')||{}).textContent};});
console.log('home',JSON.stringify(await probe()));
await p.screenshot({path:path.join(root,'marketing/local-v6381-home-1280x720-2026-12-16.png')});
await p.waitForFunction(()=>/STAGE IT/.test(document.getElementById('drag-btn')?.textContent||''),{timeout:20000});
await p.evaluate(()=>document.getElementById('drag-btn').click());await wait(900);
console.log('staging/burnout',JSON.stringify(await probe()));
await p.screenshot({path:path.join(root,'marketing/local-v6381-race-staging-1280x720-2026-12-16.png')});
/* drive the race: click through burnout/tree/launch/shifts */
for(let i=0;i<40;i++){const st=await probe();
 if(/SHIFT!|LAUNCH!|FLAT OUT|BURNOUT|STAGE|HEAT/.test(st.btn||''))await p.evaluate(()=>document.getElementById('drag-btn')?.click());
 if(i===14){console.log('mid-race',JSON.stringify(st));await p.screenshot({path:path.join(root,'marketing/local-v6381-race-mid-1280x720-2026-12-16.png')});}
 if(/AGAIN|REMATCH/.test(st.btn||''))break;await wait(450);}
console.log('end',JSON.stringify(await probe()));
await p.screenshot({path:path.join(root,'marketing/local-v6381-race-end-1280x720-2026-12-16.png')});
console.log('errors',errs.length,errs.slice(0,3));
await browser.close();server.kill();})().catch(e=>{console.error(e);process.exit(1)});
