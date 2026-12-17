const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9693','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9693/',{waitUntil:'domcontentloaded'});await wait(2600);
await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1400);
await p.evaluate(()=>{const sel=document.getElementById('drag-car');if(sel){sel.value='rx7';sel.dispatchEvent(new Event('change',{bubbles:true}));}});
await wait(1000);
async function driveRace(capture){
 await p.evaluate(()=>document.getElementById('drag-body').scrollIntoView());await wait(300);
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 for(let i=0;i<5;i++){await wait(280);await p.evaluate(()=>document.getElementById('drag-btn').click());}
 for(let i=0;i<50;i++){await wait(200);const t=await p.evaluate(()=>document.getElementById('drag-btn').textContent);if(t.includes('LAUNCH'))break;}
 await p.evaluate(()=>document.getElementById('drag-btn').click());
 let lastShift=0,shotShift=false,shotMid=false;
 for(let i=0;i<130;i++){await wait(140);
  const st=await p.evaluate(()=>{const dash=document.getElementById('drag-dash');const m=(dash?dash.innerText:'').match(/(\d+)\s*MPH/);
   const fx=document.getElementById('fs-exit');const cue=document.getElementById('shift-cue');const db=document.getElementById('drag-body');
   const R=e=>e?e.getBoundingClientRect():null;const fr=R(fx),cr=R(cue),dr=R(dash),br=R(db);
   return {mph:m?+m[1]:0,cls:document.body.className,
    exit:fr&&br?{topPct:+(((fr.top+fr.height/2)-br.top)/br.height*100).toFixed(1),right:+(window.innerWidth-fr.right).toFixed(0),h:+fr.height.toFixed(0),vis:fr.height>0&&getComputedStyle(fx).display!=='none'}:null,
    cue:cr&&dr?{op:getComputedStyle(cue).opacity,bottomCss:getComputedStyle(cue).bottom,top:+cr.top.toFixed(0),dashTop:+dr.top.toFixed(0),gapVsDashTop:+(dr.top-cr.bottom).toFixed(0)}:null};});
  if(capture&&!shotMid&&st.mph>=55){await p.screenshot({path:path.join(root,'marketing/local-v9693-live-exit-rival-412x915-2026-12-17.png')});console.log('shot mid mph',st.mph,'exit',JSON.stringify(st.exit));shotMid=true;}
  if(capture&&!shotShift&&st.cue&&st.cue.op==='1'&&st.mph>10){await p.screenshot({path:path.join(root,'marketing/local-v9693-live-shiftcue-412x915-2026-12-17.png')});console.log('shot shiftcue mph',st.mph,'cue',JSON.stringify(st.cue));shotShift=true;}
  if(Date.now()-lastShift>1050&&st.mph>5&&!st.cls.includes('race-result')){lastShift=Date.now();await p.evaluate(()=>document.getElementById('drag-btn').click());}
  if(st.cls.includes('race-result')){console.log('race done');return st;}
 }
 return null;
}
console.log('--- race 1 (seeds YOUR BEST)');await driveRace(false);
await wait(1200);
await p.evaluate(()=>{const r=document.getElementById('rematch-btn');if(r)r.click();const d=document.getElementById('drag-btn');if(d&&/RACE AGAIN|STAGE/.test(d.textContent))d.click();});
await wait(1000);
console.log('--- race 2 (capture)');const fin=await driveRace(true);
console.log('final exit',JSON.stringify(fin&&fin.exit));
console.log('errors',JSON.stringify(errs));await b.close();s.kill();})().catch(e=>{console.error(e);process.exit(1)});
