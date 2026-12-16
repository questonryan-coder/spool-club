const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const ps=require('fs').readFileSync('pinkslip.js','utf8');const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),att=fs.readFileSync('attract.js','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v3885'),'v3885');
ok(att.includes('py=tall?Math.max(176,H*0.24)'),'plates below header portrait');
ok(!idx.includes('TWIN-TURBO NIGHT'),'top banner deleted, cannot overlap plates');
ok(!idx.includes('zoom:.72')&&!idx.includes('132dvw'),'fs slip no zoom/off-screen width');
ok(idx.includes('font-size:min(11px,2dvh)'),'fs slip dvh-sized, 1/4 MPH fits');
ok(att.includes('#attract-sub{display:none}')&&att.includes('#attract-meta{display:none}'),'minimal attract portrait: sub+meta hidden, one event line');
ok(idx.includes('art/logo-primary.webp')&&idx.includes('og-logo.jpg'),'primary logo header+OG');
ok(require('fs').readFileSync('attract.js','utf8').includes('logo-primary'),'primary logo attract');
ok(ps.includes('ps-stage')&&ps.includes('ps-bubble')&&ps.includes('ps-dial'),'rich staging VS slice');
ok(ps.includes('RICKY “KING” VALDEZ'),'Ricky King');
ok(arc.includes('CALLED OUT AND DELIVERED')&&arc.includes('SHOW_CLASSES'),'crew callout + show classes carried');
// geometry: portrait header (logo<=40 + title<=20 + padding ~24 = 84) < py; plates leave center gap
let bad=[];
for(const[W,H]of[[390,844],[360,740],[430,932],[768,1024],[844,390],[1920,1080],[1280,720]]){
 const tall=H>W, pw=tall?Math.min(170,W*0.36):Math.min(300,Math.max(140,Math.min(W*0.42,(W-20)/2)));
 const gap=W-2*pw-12, py=tall?Math.max(176,H*0.24):Math.min(226,H*0.34), header=tall?170:Math.min(200,H*0.24+30);
 const clean=py>=header&&gap>40; console.log(W+'x'+H,'py',Math.round(py),'pw',Math.round(pw),'gap',Math.round(gap),clean?'clean':'OVERLAP');
 if(!clean)bad.push(W+'x'+H);
}
ok(bad.length===0,'attract geometry clean all device classes');
const all=['index.html','arcade.js','cycles.js','pinkslip.js','attract.js'].map(f=>fs.readFileSync(f,'utf8')).join('');
ok(!/pink[- ]slip/i.test(all.replace(/pinkslip/gi,'')),'no pink-slip wording');
let b=0;for(const f of ['logo.js','arcade.js','cycles.js','pinkslip.js','racefs.js','attract.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){b++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){b++;console.log('inline',e.message)}}
ok(b===0,'syntax clean');
const o=(idx.match(/<style[\s>]/g)||[]).length,c=(idx.match(/<\/style>/g)||[]).length;
ok(o===c,'style balanced '+o+'/'+c);
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell sync');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
