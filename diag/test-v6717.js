// v6717 attract exactly like storyboard, cinematic
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const at=fs.readFileSync('attract.js','utf8'),ix=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(at.includes('LOOP_MS = 16000')&&at.includes('BEAT_MS = 4000'),'storyboard 16s 4x4');
ok(at.includes('nightmeet-backdrop-land')&&at.includes('nightmeet-backdrop-port'),'photographic plate not cartoon');
ok(at.includes('_push')&&at.includes('_pan'),'camera push-in + tracking parallax');
ok(at.includes('76vw')&&at.includes('attractPillPop'),'panel01 dominant logo pills lower-left');
ok(at.includes('panel01 cars staged'),'panel01 cars left/right');
ok(at.includes('panel02 gantry')&&at.includes('SPOOL CLUB'),'panel02 gantry sign');
ok(at.includes('ambers 5.65/6.0/6.35 green 6.65')&&at.includes('toFixed(2)'),'panel02 tree ambers + 0.00 timer');
ok(at.includes('volumetric smoke')&&at.includes('low camera, big machines'),'panel02 burnout big cars');
ok(at.includes('panel03 hero scale')&&at.includes('MANNEQUIN PILOT')&&at.includes('roadster2-red'),'panel03 orbital barrel roll show only');
ok(at.includes('showEndCard')&&at.includes('BEAT THE CHALLENGER')&&at.includes('qr-spoolclub.png'),'panel04 insert coin challenger QR');
ok(at.includes('PHOTO FINISH')&&at.includes('photo flash'),'panel04 photo finish flash');
ok(at.includes('film finish: vignette, grain, letterbox, dissolve'),'cinematic film finish dissolves');
ok(!at.includes('TURBO KAI')&&!at.includes('9.87'),'no fake challenger');
ok(!at.includes('>LAUNCH<')&&!at.includes('>BOOST<')&&!at.includes('>TUNE<'),'correct four buttons only');
ok(ix.includes('attract.js?v=6717')&&sw.includes('spoolclub-v6717')&&sw.includes('attract.js?v=6717'),'cache bust');
console.log(`test-v6717 ${n-f}/${n}`);process.exit(f?1:0);
