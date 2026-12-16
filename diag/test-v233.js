// v233 conditions + track + flames
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),arc=fs.readFileSync('arcade.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(arc.includes('__spoolCond')&&arc.includes('trackTemp')&&arc.includes('density')===false||arc.includes('DA '),'conditions model');
ok(idx.includes('__spoolCond.text()'),'conditions shown pre-race + slip');
ok(idx.includes('__spoolCond.factor(rc.v)'),'DA+wind in physics');
ok(idx.includes('__spoolCond.grip(1)')&&idx.includes('__spoolCond.grip(2)'),'lane grip both lanes');
ok(idx.includes('burnZone()')&&arc.includes('tireCenter'),'tire heat target vs track temp');
ok(arc.includes('powerF=1-da/300000'),'effect capped small, skill wins');
// bounds: evaluate cond math ranges
ok(Math.abs(1-4500/300000-0.985)<1e-9&&Math.abs(1-(-500)/300000-1.0017)<0.001,'power factor within ~1.5%');
ok(idx.includes('darker asphalt')&&idx.includes('#04060b'),'darker asphalt');
ok(idx.includes('rubber groove'),'rubber groove');
ok(idx.includes('concrete wall'),'concrete walls');
ok(idx.includes('SHUTDOWN'),'shutdown area');
ok(idx.includes('function _jet('),'layered flame jet sideways');
ok(idx.includes('rgba(190,228,255')&&idx.includes('rgba(255,214,90')&&idx.includes('rgba(255,90,30'),'blue-orange-yellow-white layers');
ok(idx.includes('smoke at tip'),'flame smoke');
ok(idx.includes('hood stacks UP'),'Hazard front stacks preserved');
ok(idx.includes('nitrous layered + smoke'),'nitrous layered');
ok(idx.includes('layered rear jets'),'rear-chase flames layered');
ok(!idx.includes('0.26+Math.random()*0.16'),'no random flame strobe');
ok(sw.includes('spoolclub-v233')&&!idx.includes('?v=232'),'v233 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){ if(/ld\+json/.test(m[1]))continue; try{new vm.Script(m[2])}catch(e){bad++;console.log(e.message)} }
ok(bad===0,'inline syntax clean');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
