// v6693 attract storyboard blueprint 16s loop
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const at=fs.readFileSync('attract.js','utf8'),ix=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(at.includes('LOOP_MS = 16000')&&at.includes('BEAT_MS = 4000'),'16s loop 4x4 beats');
ok(at.includes('beatAt')&&at.includes('data-beat'),'beat clock');
ok(at.includes('attractPillPop')&&at.includes('74vw'),'beat1 dominant logo pills stagger');
ok(at.includes('BURNOUT')&&at.includes('treeT=2.8'),'beat2 burnout tree launch');
ok(at.includes('drawSpace')&&at.includes('RED ORBITAL ROADSTER')&&at.includes('MANNEQUIN PILOT'),'beat3 orbital barrel roll');
ok(at.includes('Earth limb')&&at.includes('roadster2-red'),'beat3 earth below red show only');
ok(at.includes('showEndCard')&&at.includes('BEAT THE CHALLENGER')&&at.includes('qr-spoolclub.png'),'beat4 challenger QR');
ok(at.includes('PHOTO FINISH')&&at.includes('INSERT COIN'),'beat4 photo finish insert coin');
ok(at.includes("'SELECT','START / MENU'")||at.includes('"SELECT"')||at.includes("'SELECT'"),'four buttons kept');
ok(!at.includes('>LAUNCH<')&&!at.includes('>BOOST<')&&!at.includes('>TUNE<'),'no forbidden button words');
ok(!at.includes('TURBO KAI')&&!at.includes('9.87'),'no fake challenger stats');
ok(at.includes('orbitalReveal')&&at.includes('orbitalStage(3)'),'beat audio cues');
ok(at.includes('prefers-reduced-motion')&&at.includes('REDUCED?0.5'),'reduced motion space');
ok(ix.includes('attract.js?v=6693')&&sw.includes('spoolclub-v6693')&&sw.includes('attract.js?v=6693'),'cache bust');
console.log(`test-v6693 ${n-f}/${n}`);process.exit(f?1:0);
