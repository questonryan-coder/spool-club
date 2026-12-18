// v9813 showroom proof: GLB viewer on zr1 (modeled) + ring on supra.
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const M=f=>path.join(root,'marketing',f);
(async()=>{const s=spawn('python3',['-m','http.server','9826','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
let errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('spoolclub_welcomed','true')}catch(e){}});
await p.goto('http://127.0.0.1:9826/',{waitUntil:'domcontentloaded'});await wait(2600);
await p.evaluate(()=>{const e=document.getElementById('enter-btn');if(e)e.click();});await wait(1300);
await p.evaluate(()=>{const e=document.getElementById('showroom360');if(e)e.scrollIntoView();});await wait(1200);
async function setCar(frag){await p.evaluate(v=>{const sel=document.getElementById('sr-car');if(!sel)return;
 const opt=[...sel.options].find(o=>o.textContent.includes(v));
 if(opt){sel.value=opt.value;sel.dispatchEvent(new Event('change',{bubbles:true}));}},frag);}
await setCar('ZR1');
let act=false;for(let i=0;i<10;i++){await wait(1200);act=await p.evaluate(()=>window.__sr3dActive);if(act)break;}
console.log('showroom3d active:',act);
await wait(1500);
await p.screenshot({path:M('local-v9813-showroom-3d-412x915-2026-12-17.png')});
await setCar('Supra');await wait(1500);
const ring=await p.evaluate(()=>({a:window.__sr3dActive,mode:(document.getElementById('sr-mode')||{}).textContent}));
console.log('ring fallback:',JSON.stringify(ring));
const stage=await p.evaluate(()=>{const c=document.querySelector('#showroom360 canvas');if(!c)return null;const r=c.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
if(stage){await p.mouse.move(stage.x-60,stage.y);await p.mouse.down();await p.mouse.move(stage.x+50,stage.y,{steps:8});await wait(700);
 await p.screenshot({path:M('local-v9813-showroom-ring-412x915-2026-12-17.png')});await p.mouse.up();}
console.log('errors',JSON.stringify(errs.slice(0,4)));
await b.close();s.kill();console.log('done');})().catch(e=>{console.error(e);process.exit(1)});
