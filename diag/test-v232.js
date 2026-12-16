// v232 arcade layer: initials/taunts/streak fire/combo/chant/attract table/marquee + Tesla eggs intact
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),arc=fs.readFileSync('arcade.js','utf8'),
 at=fs.readFileSync('attract.js','utf8'),pn=fs.readFileSync('panel.js','utf8'),
 sfx=fs.readFileSync('sfx.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),
 cs=fs.readFileSync('cloudsave.js','utf8'),cars=fs.readFileSync('cars.js','utf8');
ok(arc.includes('version:232')&&idx.includes('arcade.js?v=232'),'arcade layer wired v232');
ok(arc.includes('NEW HIGH SCORE')&&arc.includes('arc-letter')&&arc.includes('SAVE INITIALS'),'initials ceremony');
ok(arc.includes('qualifies')&&arc.includes('scores.slice(0,10)'),'top-10 qualification');
ok(idx.includes('__spoolArcade.taunt(rival.name)'),'rival taunt at staging');
ok(arc.includes('WIN STREAK')&&arc.includes('spool-on-fire'),'win-streak fire');
ok(idx.includes('__spoolArcade.combo(')&&arc.includes('PERFECT COMBO'),'perfect-shift combo hook');
ok(idx.includes('__spoolArcade.chant("close")')&&arc.includes('SPOOL! SPOOL! SPOOL!'),'crowd chant visual');
ok(sfx.includes('crowdChant:function'),'crowd chant audio');
ok(at.includes('HIGH SCORES')&&at.includes('spoolclub_arcade_v1'),'attract initials table');
ok(pn.includes('cabMarquee')&&pn.includes('version:232'),'cabinet marquee glow');
ok(idx.includes('__spoolArcade.finish({win:win'),'finish hook streak/combo/ceremony');
ok(cs.includes('spoolclub_arcade_v1'),'arcade save in cloud snapshot');
// Tesla/Rocket eggs intact + cooler
ok(idx.includes('orbitalStage')&&idx.includes('SHIFT plus NITROUS'),'Orbital Catch chord intact');
ok(idx.includes('maybeStarman()')&&idx.includes('maybeRoadster()'),'Starman + Roadster flybys intact');
ok(idx.includes('BARREL ROLL!')&&idx.includes('cvRollStart=simT'),'Rocket barrel roll intact');
ok(idx.includes('__spoolArcade.tesla("catch")'),'egg catch fanfare/chant');
ok(cars.includes('roadster2')&&cars.includes('thruster:true'),'Rocket machine intact');
ok(sw.includes('spoolclub-v232')&&sw.includes('arcade.js?v=232'),'sw v232 + arcade shell');
ok(!idx.includes('?v=231'),'no stale v231 refs');
// inline scripts syntax (skip JSON-LD)
const vm=require('vm');let n=0,bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){
 if(/ld\+json/.test(m[1])) continue; n++;
 try{ new vm.Script(m[2]); }catch(e){ bad++; console.log('inline syntax fail',e.message); }
}
ok(bad===0,'inline scripts syntax-clean ('+n+')');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
