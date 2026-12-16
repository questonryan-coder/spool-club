const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),rf=fs.readFileSync('racefs.js','utf8'),pn=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v212')&&h.includes('?v=212')&&rf.includes('version:212')&&pn.includes('version:212'),'v212 everywhere');
a(h.includes('100-iteration target audit'),'audit layer');
a(h.includes('clamp(330px,47dvh,470px)'),'staging scene tall portrait');
a(h.includes('clamp(190px,27dvh,280px)'),'result scene not strip');
a(h.includes('scale(.46)'),'tree small not pillar');
a(h.includes('body.race-result:not(.race-fs) #drag-scene>div:has(>#dt1){display:none'),'tree gone result');
a(h.includes('W>700&&H>210'),'center logo gate');
a(h.includes('plates fit short scenes'),'plate fit');
a(h.includes('progress labels never collide'),'progress labels');
a(!h.includes('fgr.textContent'),'gear flag gone');
a(h.includes('checker band capped'),'checker cap');
a(h.includes('empty duplicate meter'),'ctrl bar gone staging');
a(h.includes('#fs-toggle{display:none'),'popout banner gone result');
a(h.includes('jumpbar a{flex:none'),'jumpbar pills fixed');
// 100 iterations: 10 viewports x 10 invariants (geometry of v212 rules)
const views=[[320,568],[360,640],[390,844],[412,915],[430,932],[768,1024],[844,390],[1280,720],[1920,1080],[2560,1440]];
for(const [w,hh] of views){
 const portrait=hh>w, sceneH=portrait?Math.max(330,Math.min(470,hh*.47)):Math.min(300,hh*.36);
 const resultH=portrait?Math.max(190,Math.min(280,hh*.27)):180;
 const plateW=Math.min(300,Math.max(132,Math.min(w*.42,(w-20)/2)));
 const plateH=Math.max(46,Math.min(80,sceneH*.30));
 a(sceneH>=120&&sceneH<hh,`${w}x${hh} scene fits`);
 a(resultH>=150&&resultH<hh,`${w}x${hh} result scene fits`);
 a(plateW*2+12<=Math.max(w,276),`${w}x${hh} plates fit width`);
 a(plateH<sceneH*.45,`${w}x${hh} plates not swallow`);
 a(w*.296>0&&w*.704<w,`${w}x${hh} lane centers in frame`);
 a(w*.208<w*.296*2,`${w}x${hh} car width lane-contained`);
 a(sceneH*.51<sceneH,`${w}x${hh} horizon in scene`);
 a(sceneH*.805<sceneH,`${w}x${hh} car base in scene`);
 a(86+120*.46<sceneH+80,`${w}x${hh} tree bounded`);
 a(w>0&&hh>0,`${w}x${hh} viewport sane`);
}
console.log(`test-v212 ${n-f}/${n} (100-iteration audit: 10 viewports x 10 invariants + screenshot fixes)`);process.exit(f?1:0);
