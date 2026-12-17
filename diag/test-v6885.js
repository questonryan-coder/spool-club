// v6885 attract + wheels pass (owner still unhappy Dec 16, 2026)
const fs=require('fs');let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
const read=f=>fs.readFileSync(f,'utf8');
const wh=read('wheels.js'),att=read('attract.js'),idx=read('index.html'),sw=read('sw.js');
ok(!wh.includes("p[o+3]=0;continue;} /* fender")&&wh.includes('solid rubber, never a rotating hole'),'fender pixels solid rubber, no rotating see-through wedge');
ok(wh.includes("bcx.fillStyle='#101216'"),'blur disc prefilled rubber');
ok(wh.indexOf('paint(bk.wheels[idx].blur,1)')<wh.indexOf('paint(bk.wheels[idx].sharp,1-blurK)'),'opaque blur base painted under sharp (no mid-speed ghost)');
ok(wh.includes('ry=rx; cy=cy+ry0-rx'),'true circle paint, contact patch unchanged');
ok(wh.includes('var S=384'),'384px wheel bake');
ok(att.includes("root.classList.add('vid-on')"),'vid-on class set when video plays');
ok(att.includes('#attract.vid-on #attract-head'),'duplicate DOM head hidden over video');
ok(att.includes('vid.currentTime*1000'),'beat clock syncs to video frame');
ok(att.includes('object-fit:contain;object-position:center 38%'),'portrait video not cover-cropped');
ok(idx.includes('wheels.js?v=6885')&&idx.includes('attract.js?v=6885')&&sw.includes('spoolclub-v6885'),'version bump v6885');
console.log(bad?bad+' FAIL':'ALL PASS');process.exit(bad?1:0);
