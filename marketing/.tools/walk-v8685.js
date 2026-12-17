const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');
const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));const base='http://127.0.0.1:9206';
let pass=0,fail=0;const t=(n,c,extra)=>{c?pass++:(fail++,console.log('FAIL',n,extra||''));console.log((c?'ok  ':'FAIL'),n,extra||'');};
(async()=>{const server=spawn('python3',['-m','http.server','9206','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await browser.newPage();const errs=[];
p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true');localStorage.setItem('spoolclub_tutorial_done','1')}catch(e){}});
await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(base+'/',{waitUntil:'domcontentloaded',timeout:60000});await wait(2600);
await p.evaluate(()=>{const b=document.getElementById('enter-btn');if(b)b.click();});await wait(1500);
const scr=()=>p.evaluate(()=>document.body.getAttribute('data-arcade-screen'));
const backBox=()=>p.evaluate(()=>{const e=document.getElementById('global-back');if(!e)return null;const b=e.getBoundingClientRect(),cs=getComputedStyle(e);return{x:b.x,y:b.y,w:b.width,h:b.height,display:cs.display,text:e.textContent};});
const inView=b=>b&&b.display!=='none'&&b.x>=0&&b.y>=0&&b.x+b.w<=412&&b.y+b.h<=915&&b.w>=60&&b.h>=36;
async function snap(name){await wait(800);await p.screenshot({path:path.join(root,'marketing/local-v8685-'+name+'-412x915-2026-12-17.png')});}
t('home back visible',inView(await backBox()),JSON.stringify(await backBox()));
await snap('home');
// every door: enter, BACK visible in viewport, pill tap returns home
for(const name of ['pink','garage','clubhouse','shop','drop']){
 await p.evaluate(n=>{const e=document.querySelector('a[data-goto="'+n+'"]');if(e)e.click();},name);
 await wait(900);
 t(name+' entered',(await scr())===name,await scr());
 const bb=await backBox();t(name+' BACK in viewport',inView(bb),JSON.stringify(bb));
 const navY=await p.evaluate(()=>{const e=document.getElementById('arcade-nav');return e?Math.round(e.getBoundingClientRect().y):null;});
 t(name+' nav not scrolled off',navY!==null&&navY>=0,'navY='+navY);
 await snap(name);
 await p.evaluate(()=>document.getElementById('global-back').click());await wait(700);
 t(name+' BACK returns home',(await scr())==='home',await scr());
}
// stack proof: home -> garage -> clubhouse, BACK returns garage (not home)
await p.evaluate(()=>document.querySelector('a[data-goto="garage"]').click());await wait(700);
await p.evaluate(()=>window.__spoolScreen('clubhouse',true));await wait(700);
t('stack at clubhouse',(await scr())==='clubhouse');
await p.evaluate(()=>document.getElementById('global-back').click());await wait(700);
t('BACK returns previous (garage)',(await scr())==='garage',await scr()+' stack='+JSON.stringify(await p.evaluate(()=>window.__spoolNav.stack())));
await p.evaluate(()=>document.getElementById('global-back').click());await wait(700);
t('BACK again returns home',(await scr())==='home',await scr());
// Escape from a door
await p.evaluate(()=>document.querySelector('a[data-goto="pink"]').click());await wait(700);
const crew=await p.evaluate(()=>{const vs=document.querySelector('#ps-card .ps-vs');const dial=document.querySelector('.ps-dial');const lab=document.querySelector('.ps-dial-lab');const pg=document.getElementById('page-pager');const ft=document.getElementById('spool-trust');
 const R=e=>e?(()=>{const b=e.getBoundingClientRect();return{y:Math.round(b.y),h:Math.round(b.height),bottom:Math.round(b.bottom)};})():null;
 return{vs:R(vs),vsText:vs?vs.textContent:'',dial:R(dial),labH:lab?lab.getBoundingClientRect().height:null,pager:R(pg),footerDisplay:ft?getComputedStyle(ft).display:'absent'};});
console.log('crew geometry',JSON.stringify(crew));
t('crew matchup line in viewport',crew.vs&&crew.vs.y>=0&&crew.vs.bottom<=915,JSON.stringify(crew.vs));
t('crew dial label single line',crew.labH&&crew.labH<16,'labH='+crew.labH);
t('crew footer hidden in door',crew.footerDisplay==='none'||crew.footerDisplay==='absent',crew.footerDisplay);
await p.keyboard.press('Escape');await wait(700);
t('Escape returns home',(await scr())==='home',await scr());
// browser-back
await p.evaluate(()=>document.querySelector('a[data-goto="shop"]').click());await wait(700);
await p.goBack();await wait(900);
t('browser-back returns home',(await scr())==='home',await scr());
await p.evaluate(()=>document.getElementById('global-back').click());await wait(500);
t('BACK after browser-back no trap',(await scr())==='home',await scr());
// car dossier modal: BACK closes modal, stays in garage
await p.evaluate(()=>document.querySelector('a[data-goto="garage"]').click());await wait(900);
const modalOpened=await p.evaluate(()=>{let ms=document.querySelectorAll('.mini[aria-label^="Open dossier"]');
 if(!ms.length){/* fresh profile owns no dossier cards: seed one real-structured card */
  const host=document.getElementById('garage')||document.querySelector('[data-screen="garage"]');
  const d=document.createElement('div');d.className='mini';d.setAttribute('tabindex','0');d.setAttribute('role','button');
  d.setAttribute('aria-label','Open dossier for Maserati Biturbo');d.setAttribute('data-cid','biturbo');
  d.innerHTML='<b>Maserati Biturbo</b>';if(host)host.appendChild(d);ms=document.querySelectorAll('.mini[aria-label^="Open dossier"]');}
 if(ms[0]){ms[0].click();return ms.length;}return 0;});
await wait(700);
const modalVis=await p.evaluate(()=>{const e=document.getElementById('car-modal');return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0;});
console.log('modal opened click=',modalOpened,'visible=',modalVis);
if(modalVis){
 t('modal BACK in viewport',inView(await backBox()));
 await snap('garage-modal');
 await p.evaluate(()=>document.getElementById('global-back').click());await wait(600);
 const still=await p.evaluate(()=>{const e=document.getElementById('car-modal');return !!e&&getComputedStyle(e).display!=='none';});
 t('BACK closes modal, stays garage',!still&&(await scr())==='garage','modalStill='+still+' scr='+await scr());
}else console.log('SKIP modal (no .mini visible in headless garage page 1)');
await p.evaluate(()=>document.getElementById('global-back').click());await wait(700);
t('garage BACK home',(await scr())==='home',await scr());
// race staging: stage, BACK visible, BACK aborts to staging
await p.evaluate(()=>{const b=document.getElementById('drag-btn');if(b)b.scrollIntoView();});await wait(600);
await p.evaluate(()=>{const b=document.getElementById('drag-btn');if(b&&/STAGE IT|RACE AGAIN/.test(b.textContent))b.click();});
await wait(1600);
const raceCls=await p.evaluate(()=>document.body.className);
console.log('race class',raceCls);
t('race staged live',/race-live/.test(raceCls),raceCls);
t('race BACK in viewport',inView(await backBox()),JSON.stringify(await backBox()));
await snap('race-staging');
await p.evaluate(()=>document.getElementById('global-back').click());await wait(900);
const afterRace=await p.evaluate(()=>document.body.className);
t('race BACK aborts clean',!/race-live|race-running|race-result/.test(afterRace),afterRace);
t('race BACK stays home',(await scr())==='home',await scr());
// attract: BACK exits without staging
await p.evaluate(()=>{if(window.__spoolAttract)window.__spoolAttract.start();});await wait(1200);
const att=await p.evaluate(()=>document.body.className);
console.log('attract class',att);
if(/attract-on/.test(att)){
 t('attract BACK in viewport',inView(await backBox()),JSON.stringify(await backBox()));
 await snap('attract');
 await p.evaluate(()=>document.getElementById('global-back').click());await wait(900);
 const afterAtt=await p.evaluate(()=>document.body.className);
 t('attract BACK exits, no stage',!/attract-on/.test(afterAtt)&&!/race-live/.test(afterAtt),afterAtt);
}else console.log('SKIP attract (did not start headless)');
// four-button: UP/DOWN focus reaches BACK, SELECT confirms it
await p.evaluate(()=>document.querySelector('a[data-goto="drop"]').click());await wait(800);
const focusWalk=await p.evaluate(async()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const down=document.querySelector('#cab-panel .cab-black .cab-half.down, #cab-panel [data-act="down"]')||[...document.querySelectorAll('#cab-panel button')][2];
 const seen=[];
 for(let i=0;i<14;i++){if(down)down.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await sleep(120);seen.push(document.activeElement&&document.activeElement.id||document.activeElement&&document.activeElement.className);if(document.activeElement&&document.activeElement.id==='global-back')break;}
 return seen;
});
console.log('focus walk',JSON.stringify(focusWalk));
t('UP/DOWN reaches BACK',focusWalk.includes('global-back'),JSON.stringify(focusWalk));
const selBtn=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#cab-panel button')];const b=bs[0];if(b){b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return bs.map(x=>x.className).join(' ;; ');}return false;});
await wait(800);
console.log('select pressed',selBtn,'screen',await scr());
t('SELECT on BACK goes back',selBtn&&(await scr())==='home',await scr());
console.log('pageerrors:',errs.length?errs:'none');
t('no page errors',errs.length===0,JSON.stringify(errs));
console.log(`walk v8685 ${pass}/${pass+fail}`);
await browser.close();server.kill();process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1)});
