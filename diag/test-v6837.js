// v6837 video attract + DOM boxes overlay
const fs=require('fs');let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
const a=fs.readFileSync('attract.js','utf8'),h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),pj=fs.readFileSync('phonejoin.js','utf8');
ok(a.includes('id="attract-video"')&&a.includes('attract.mp4?v=6837'),'video element');
ok(a.indexOf('attract-video')<a.indexOf('attract-head'),'video under head box');
ok(/#attract-video\{[^}]*z-index:0/.test(a),'video z0');
ok(/#attract-slide\{[^}]*z-index:2/.test(a),'insert-coin box above video');
ok(/#attract-head\{[^}]*z-index:5/.test(a)&&/#attract-foot\{[^}]*z-index:5/.test(a),'night pill + deck above video');
ok(pj.includes('body.attract-on #p2join-card')&&pj.includes('z-index:10002'),'P2 challenger box above attract');
ok(a.includes('vidOn')&&a.includes('cv.style.display="none"'),'canvas hidden when video plays');
ok(a.includes('addEventListener("error"'),'canvas fallback on video error');
ok(a.includes('REDUCED'),'reduced-motion fallback');
ok(a.includes('vid.muted=!unlocked'),'sound when unlocked, muted autoplay otherwise');
ok(h.includes('attract.js?v=6837')&&sw.includes('spoolclub-v6837'),'version bump');
ok(fs.existsSync('attract.mp4')&&fs.statSync('attract.mp4').size>1000000,'attract.mp4 present');
console.log(bad?bad+' FAIL':'ALL PASS');process.exit(bad?1:0);
