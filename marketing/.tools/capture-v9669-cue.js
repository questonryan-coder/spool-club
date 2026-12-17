const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9670','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9670/',{waitUntil:'domcontentloaded'});await wait(2600);
await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1400);
await p.evaluate(()=>{const sel=document.getElementById('drag-car');if(sel){sel.value='rx7';sel.dispatchEvent(new Event('change',{bubbles:true}));}});
await wait(1000);await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
await p.evaluate(()=>document.getElementById('drag-btn').click());
for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
for(let i=0;i<50;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);if(t.includes('LAUNCH'))break;}
await p.evaluate(()=>document.getElementById('drag-btn').click());
let got=null;
for(let i=0;i<220&&!got;i++){await wait(60);
 const st=await p.evaluate(()=>{const cue=document.getElementById('shift-cue');const dash=document.getElementById('drag-dash');const m=(dash?dash.innerText:'').match(/(\d+)\s*MPH/);
  if(!cue||getComputedStyle(cue).opacity!=='1')return null;
  const cr=cue.getBoundingClientRect(),dr=dash.getBoundingClientRect();
  return {mph:m?+m[1]:0,bottomCss:getComputedStyle(cue).bottom,cueTop:+cr.top.toFixed(1),cueBottom:+cr.bottom.toFixed(1),dashTop:+dr.top.toFixed(1),cueAboveDashBy:+(dr.top-cr.bottom).toFixed(1)};});
 if(st&&st.mph>3){got=st;await p.screenshot({path:path.join(root,'marketing/local-v9669-live-shiftcue-412x915-2026-12-17.png')});}
}
console.log('cue',JSON.stringify(got));console.log('errors',JSON.stringify(errs));
await b.close();s.kill();})().catch(e=>{console.error(e);process.exit(1)});
