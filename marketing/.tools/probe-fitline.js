// probe: why did fitLine truncate the flyby caption?
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9789','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage();await p.setViewport({width:412,height:915,isMobile:true,hasTouch:true,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:9789/?attract=1',{waitUntil:'domcontentloaded'});await wait(1500);
const out=await p.evaluate(()=>{
 const cv=document.createElement('canvas');cv.width=824;cv.height=1830;const c=cv.getContext('2d');
 c.setTransform(2,0,0,2,0,0);
 const label='ORBITAL ROADSTER — DRIVABLE · WINNABLE';
 function fitLine(ctx,text,avail,weight,size){
  ctx.font=weight+' '+size+'px system-ui';
  let w=ctx.measureText(text).width;
  if(w>avail&&w>0){size=Math.max(9,size*avail/w);ctx.font=weight+' '+size+'px system-ui';w=ctx.measureText(text).width;}
  let t=text,guard=0;
  while(w>avail&&t.length>4&&guard++<80){t=t.slice(0,-2);w=ctx.measureText(t+'…').width;}
  return {label:t===text?text:t+'…',size:Math.round(size*10)/10,width:Math.round(w)};
 }
 const size0=Math.max(15,Math.min(24,412*0.045));
 const r1=fitLine(c,label,412*0.94,'900 italic',size0);
 c.font='900 italic '+size0+'px system-ui';
 const rawW=c.measureText(label).width;
 // what does the REAL attract canvas report? grab its ctx via a fresh draw? use same math:
 return {size0,rawW:Math.round(rawW),fit:r1,
   fontAfter:c.font};
});
console.log(JSON.stringify(out,null,1));await b.close();s.kill();})().catch(e=>{console.error(e);process.exit(1)});
