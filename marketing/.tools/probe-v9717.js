const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9718','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9718/',{waitUntil:'domcontentloaded'});await wait(2600);
await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1400);
await p.evaluate(()=>{const sel=document.getElementById('drag-car');if(sel){sel.value='rx7';sel.dispatchEvent(new Event('change',{bubbles:true}));}});
await wait(1000);
await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
await p.evaluate(()=>document.getElementById('drag-btn').click());
for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
for(let i=0;i<60;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);if(t.includes('LAUNCH'))break;}
await p.evaluate(()=>document.getElementById('drag-btn').click());
console.log('launched');
const sample=()=>p.evaluate(()=>{const dash=document.getElementById('drag-dash');const m=(dash?dash.innerText:'').match(/(\d+)\s*MPH/);
 const rpm=document.getElementById('drag-rpm');const tr=rpm?getComputedStyle(rpm).transform:'';
 const g=document.getElementById('drag-gear');const msg=document.getElementById('drag-msg');
 return {mph:m?+m[1]:0,gear:g?g.textContent.trim():'',rpm:tr,msg:msg?msg.textContent.slice(0,60):''};});
for(let i=0;i<30;i++){await wait(100);const st=await sample();console.log(i,JSON.stringify(st));
 if(i===3||i===5||i===7){await p.evaluate(()=>document.getElementById('drag-btn').click());console.log('  ^ clicked');}}
await b.close();s.kill();})().catch(e=>{console.error(e);process.exit(1)});
