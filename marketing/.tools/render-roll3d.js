// v9813: render the 14 true-3D barrel-roll frames from art/3d/roadster2.glb
// via the three.js harness (the same GLB the game ships). Blender Cycles
// was too slow on this VM (see report); frames are true 3D renders of the
// model either way. Output: art/attract/roll3d/roll3d-NN.png (1455x360,
// transparent) — then diag/roll3d-convert.py makes the webp set.
const puppeteer=require('puppeteer-core');const path=require('path');const {spawn}=require('child_process');
const root=path.resolve(__dirname,'../..');const exe=path.join(__dirname,'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=spawn('python3',['-m','http.server','9816','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});await wait(700);
const b=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const p=await b.newPage();await p.setViewport({width:1455,height:360});
p.on('pageerror',e=>console.log('pageerror',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9816/marketing/.tools/roll3d-harness.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>document.title==='READY',{timeout:60000});
for(let i=0;i<14;i++){
 await p.evaluate(a=>window.__setRoll(a), i*(Math.PI*2/14));
 await wait(120);
 await p.screenshot({path:path.join(root,'art/attract/roll3d','roll3d-'+String(i).padStart(2,'0')+'.png'),omitBackground:true});
 console.log('frame',i);
}
await b.close();s.kill();console.log('done');})().catch(e=>{console.error(e);process.exit(1)});
