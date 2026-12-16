const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),cy=fs.readFileSync('cycles.js','utf8');
ok(sw.includes('spoolclub-v3693')&&idx.includes('pinkslip.js?v=3693'),'v3693 everywhere');
const visible=idx+ps+cy;
ok(!/pink[- ]slip/i.test(visible.replace(/pinkslip\.js/g,'')),'no pink-slip wording user-visible');
ok(idx.includes('CREW BRACKET')&&ps.includes('CREW BRACKET')&&ps.includes('WINNER TAKES THE POT'),'crew bracket naming');
ok(ps.includes('spoolclub_pinkslip_v1')&&idx.includes('data-goto="pink"'),'internal ids/save compat kept');
ok(ps.includes('never on the line — coins only'),'coins only copy');
ok(!ps.includes('“SLIP”')&&ps.includes('RICKY “KING” VALDEZ'),'ricky renamed');
ok((idx.match(/viewBox="0 0 120 100"/g)||[]).length===4,'turbo O logo retained');
let bad=0;for(const f of ['logo.js','arcade.js','cycles.js','pinkslip.js','sfx.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style balanced '+opens+'/'+closes);
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell sync');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
