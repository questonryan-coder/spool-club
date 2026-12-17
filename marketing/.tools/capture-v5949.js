const puppeteer=require('puppeteer-core');
const path=require('path');
const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');
const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const base='http://127.0.0.1:8949';
let server,browser;
async function newPage(entered=true){
 const ctx=await browser.createBrowserContext();
 const p=await ctx.newPage();
 p.__ctx=ctx;p.__errs=[];
 p.on('pageerror',e=>p.__errs.push(e.message.slice(0,240)));
 if(entered)await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('spoolclub_entered','1')}catch(e){}});
 return p;
}
async function closePage(p){try{await p.__ctx.close()}catch(e){}}
async function shot(p,n){const f='marketing/local-v5949-'+n+'-2026-12-16.png';await p.screenshot({path:path.join(root,f)});console.log('shot',f)}
async function audit(p,label){
 const a=await p.evaluate(()=>{
  const vis=el=>{if(!el)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
  const rect=el=>{if(!el)return null;const r=el.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]};
  const logos=[...document.querySelectorAll('img[src*="logo-primary"]')].filter(vis).map(el=>({src:el.getAttribute('src'),rect:rect(el),blend:getComputedStyle(el).mixBlendMode}));
  const dash=document.getElementById('drag-dash');
  const slip=document.querySelector('.timeslip');
  const ceremony=document.getElementById('arcade-ceremony');
  const text=document.body.innerText||'';
  return{
   screen:document.body.getAttribute('data-arcade-screen'),flow:document.body.getAttribute('data-flow'),cls:document.body.className,
   logos,bodyBg:getComputedStyle(document.body).backgroundImage.slice(0,100),
   introVis:vis(document.getElementById('intro')),tutorialVis:vis(document.getElementById('spool-tut')),
   dash:rect(dash),dashVis:vis(dash),cab:[...document.querySelectorAll('.cab-btn')].map(x=>({glyph:x.textContent.trim(),bg:getComputedStyle(x).backgroundImage.slice(0,90),rect:rect(x)})),
   cabLabels:[...document.querySelectorAll('.cab-lab')].map(x=>x.textContent.trim()),
   ceremonyVis:vis(ceremony),slipVis:vis(slip),slipRect:rect(slip),msgVis:vis(document.getElementById('drag-msg')),
   dragBtn:document.getElementById('drag-btn')?.textContent?.trim(),dragCallDisplay:document.getElementById('drag-call')?getComputedStyle(document.getElementById('drag-call')).display:null,headerVis:vis(document.querySelector('header')),footerVis:vis(document.querySelector('footer')),p2:(()=>{const e=document.getElementById('p2join-card');return e?{vis:vis(e),rect:rect(e),text:e.innerText.replace(/\s+/g,' ').slice(0,180),code:window.__spoolP2Join?.code||null}:null})(),attract:(()=>{const r=document.getElementById('attract');if(!r||getComputedStyle(r).display==='none')return null;const q=sel=>{const e=r.querySelector(sel);return e?{rect:rect(e),font:getComputedStyle(e).fontSize}:null};return{logo:q('#attract-logo img'),pill:q('.attract-pills span'),insert:q('#attract-insert'),btn:q('.attract-btn'),slideVis:vis(document.getElementById('attract-slide'))}})(),
   forbidden:{night3:/NIGHT\s*3/i.test(text),pinkSlip:/pink[- ]slip/i.test(text)}
  };
 });
 console.log(label,JSON.stringify(a));
 return a;
}
async function goto(p,url,w,h){
 await p.setViewport({width:w,height:h,isMobile:w<500,hasTouch:w<500,deviceScaleFactor:1});
 await p.goto(base+url,{waitUntil:'networkidle2',timeout:60000});
 await wait(1500);
}
async function raceFlow(w,h,suffix,full=true){
 const p=await newPage(true);
 await goto(p,'/#race',w,h);
 await p.waitForFunction(()=>/STAGE IT/.test(document.getElementById('drag-btn')?.textContent||''),{timeout:20000});
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 await wait(2450); // burnout done, staged bulbs, before amber sequence completes
 await audit(p,'staging'+suffix);await shot(p,'staging-'+suffix);
 await p.waitForFunction(()=>/LAUNCH!/.test(document.getElementById('drag-btn')?.textContent||''),{timeout:10000,polling:20});
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 await wait(1700);
 await audit(p,'race'+suffix);await shot(p,'race-'+suffix);
 // Shift on a human-ish cadence until result; never click during tree phases.
 const started=Date.now();
 while(Date.now()-started<45000){
  const st=await p.evaluate(()=>({cls:document.body.className,btn:document.getElementById('drag-btn')?.textContent||''}));
  if(/race-result/.test(st.cls))break;
  if(/SHIFT!|FLAT OUT/.test(st.btn))await p.evaluate(()=>document.getElementById('drag-btn')?.click());
  await wait(850);
 }
 await p.waitForFunction(()=>document.body.classList.contains('race-result'),{timeout:10000});
 await wait(350);
 await audit(p,'results'+suffix);await shot(p,'results-'+suffix);
 if(full){
  try{
   await p.waitForSelector('#arcade-ceremony',{visible:true,timeout:8000});
   await wait(250);
   await audit(p,'initials'+suffix);await shot(p,'initials-'+suffix);
   await p.click('#arc-skip');await wait(350);
   await audit(p,'after-initials'+suffix);await shot(p,'after-initials-'+suffix);
  }catch(e){console.log('initials not shown',suffix,e.message)}
 }
 console.log('pageerrors race'+suffix,p.__errs);
 await closePage(p);
}
(async()=>{
 server=spawn('python3',['-m','http.server','8949','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
 await wait(700);
 browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 // Intro: fresh context, no entered flag.
 let p=await newPage(false);
 await goto(p,'/',1366,768);await audit(p,'intro1366');await shot(p,'intro-1366x768');
 await goto(p,'/',390,844);await audit(p,'intro390');await shot(p,'intro-390x844');
 console.log('pageerrors intro',p.__errs);await closePage(p);
 // Home at every laptop size + portrait. Entered flag is set before page scripts.
 p=await newPage(true);
 for(const [w,h,name] of [[1280,720,'1280x720'],[1366,768,'1366x768'],[1920,1080,'1920x1080'],[390,844,'390x844']]){
  await goto(p,'/#race',w,h);await audit(p,'home'+name);await shot(p,'home-'+name);
 }
 await goto(p,'/#shop',1366,768);await audit(p,'shop1366');await shot(p,'shop-1366x768');
 await goto(p,'/#pink',1366,768);await audit(p,'bracket1366');await shot(p,'bracket-1366x768');
 for(const [w,h,name] of [[1280,720,'1280x720'],[1366,768,'1366x768'],[1920,1080,'1920x1080'],[390,844,'390x844']]){
  await p.setViewport({width:w,height:h,isMobile:w<500,hasTouch:w<500});
  await p.goto(base+'/?attract=1',{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForFunction(()=>{const r=document.getElementById('attract');return r&&getComputedStyle(r).display!=='none'},{timeout:20000});
  await wait(850);await audit(p,'attract'+name);await shot(p,'attract-'+name);
 }
 console.log('pageerrors surfaces',p.__errs);await closePage(p);
 {const p=await newPage(true);await p.setViewport({width:1366,height:768});await p.goto(base+'/?attract=1&orbital=peak',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>{const r=document.getElementById('attract');return r&&getComputedStyle(r).display!=='none'},{timeout:20000});await wait(700);await audit(p,'attract-orbital-peak1366x768');await shot(p,'attract-orbital-peak-1366x768');await closePage(p);}
 {const p=await newPage(true);await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await p.goto(base+'/?attract=1&orbital=peak',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>{const r=document.getElementById('attract');return r&&getComputedStyle(r).display!=='none'},{timeout:20000});await wait(700);await shot(p,'attract-orbital-peak-390x844');await closePage(p);}
 await raceFlow(1366,768,'1366x768',true);
 await raceFlow(390,844,'390x844',false);
 // Public P2: real host + phone-controller contexts over Supabase Realtime.
 const host=await newPage(true);
 await goto(host,'/#race',1366,768);
 await host.waitForSelector('#p2join-card',{visible:true,timeout:15000});
 const code=await host.evaluate(()=>window.__spoolP2Join&&window.__spoolP2Join.code);
 console.log('P2 host code',code);await audit(host,'p2-host-home');await shot(host,'p2-host-home-1366x768');
 const join=await newPage(true);
 await join.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
 await join.goto(base+'/join.html?room='+encodeURIComponent(code||''),{waitUntil:'domcontentloaded',timeout:60000});
 await wait(2500);
 console.log('P2 join status',await join.evaluate(()=>document.getElementById('status')?.textContent));
 await shot(join,'p2-join-entry-390x844');
 try{
  await host.waitForSelector('#p2join-accept',{visible:true,timeout:20000});
  await audit(host,'p2-host-accept');await shot(host,'p2-host-accept-1366x768');
  await host.click('#p2join-accept');
  await join.waitForFunction(()=>!document.getElementById('deck').hidden,{timeout:20000});
  await wait(600);
  console.log('P2 join accepted status',await join.evaluate(()=>document.getElementById('status')?.textContent));
  await shot(join,'p2-join-controller-390x844');
  await audit(host,'p2-host-accepted');await shot(host,'p2-host-accepted-1366x768');
 }catch(e){console.log('P2 live handshake not completed',e.message)}
 console.log('pageerrors p2 host/join',host.__errs,join.__errs);
 await closePage(join);await closePage(host);
 await browser.close();server.kill();
})().catch(async e=>{console.error(e);try{if(browser)await browser.close()}catch(_){}try{if(server)server.kill()}catch(_){}process.exit(1)});
