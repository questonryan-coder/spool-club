const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');
const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9205','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(600);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
p.on('pageerror',e=>console.log('ERR',String(e).slice(0,200)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9205/',{waitUntil:'domcontentloaded'});await wait(2600);
await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1400);
await p.evaluate(()=>{const sel=document.getElementById('drag-car');sel.value='rx7';sel.dispatchEvent(new Event('change',{bubbles:true}));});
await wait(1200);
await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(400);
await p.evaluate(()=>document.getElementById('drag-btn').click());
for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
for(let i=0;i<40;i++){await wait(200);
 const btn=await p.evaluate(()=>document.getElementById('drag-btn').textContent);
 if(btn.includes('LAUNCH'))break;}
await p.evaluate(()=>document.getElementById('drag-btn').click());
const shots=[[35,'35'],[80,'80'],[90,'90'],[112,'115']];let si=0,lastShift=0;
for(let i=0;i<110;i++){await wait(140);
 const st=await p.evaluate(()=>({dash:(document.getElementById('drag-dash')||{}).innerText||'',body:document.body.className,ws:window.__wheelStreak||null}));
 const m=st.dash.match(/(\d+)\s*MPH/);const mph=m?+m[1]:0;
 if(si<shots.length&&mph>=shots[si][0]){
   await p.screenshot({path:path.join(root,'marketing/local-v8949-live-'+shots[si][1]+'-412x915-2026-12-17.png')});
   console.log('shot',shots[si][1],'mph',mph,'streak',JSON.stringify(st.ws));
   if(shots[si][1]==='90'){await wait(200);
     const st2=await p.evaluate(()=>({dash:(document.getElementById('drag-dash')||{}).innerText||'',ws:window.__wheelStreak||null}));
     await p.screenshot({path:path.join(root,'marketing/local-v8949-live-90b-412x915-2026-12-17.png')});
     console.log('shot 90b dash',st2.dash.replace(/\n/g,' '),'streak',JSON.stringify(st2.ws));}
   si++;}
 if(Date.now()-lastShift>1050&&mph>5&&!st.body.includes('race-result')){lastShift=Date.now();await p.evaluate(()=>document.getElementById('drag-btn').click());}
 if(st.body.includes('race-result')){console.log('done mph',mph);break;}
}
await b.close();s.kill();})().catch(e=>{console.error(e);process.exit(1)});
