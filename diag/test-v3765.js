const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),arc=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v3765'),'v3765');
ok(idx.includes('banner definitive')&&idx.includes('_gap=W-2*_bpw-28')&&idx.includes('_bw>=170&&_by+16<=_barY'),'banner gap-computed, below plates, yields if no fit');
ok(!idx.includes('g.fillRect(W*.30,_crowdTop+3,W*.40,15)'),'old fixed 40% banner gone');
ok(idx.includes('fullscreen slip fits without scroll')&&idx.includes('overflow:hidden!important;font-size:11.5px'),'fullscreen slip no-scroll');
ok(idx.includes('zoom:.72')&&idx.includes('zoom:.86'),'slip zoom tiers short/portrait');
ok(arc.includes('scouted weakness'),'crew board style/weakness depth');
// geometry proof: banner box never intersects plate boxes
function geom(W,H,tall){const pw=tall?Math.min((W-24)/2,W*.44):Math.min(340,Math.max(170,W*.235));let ph=Math.max(68,Math.min(tall?76:104,H*(tall?.13:.24)));if(W<560)ph=Math.max(68,Math.min(ph,76));let p2=pw;if(H<170){ph=62;p2=Math.min(pw,W*.40);}const gap=W-2*p2-28,bw=Math.min(W*.40,gap),bx=(W-bw)/2,crowdTop=H*(tall?.185:.23),barY=H*(tall?.325:.375),by=Math.max(crowdTop+3,6+ph+5);if(bw<170||by+16>barY)return 'yield';const plateR=6+p2,plateL=W-p2-6;return (bx>=plateR&&bx+bw<=plateL&&by>=6+ph)?'clean':'OVERLAP';}
let bad=[];for(const[W,H,t]of[[1920,800,0],[1280,600,0],[844,390,0],[740,360,0],[390,844,1],[360,740,1],[1024,768,1],[2560,1080,0]]) {const r=geom(W,H,t);console.log(W+'x'+H+(t?'P':'L'),r);if(r==='OVERLAP')bad.push(W+'x'+H);}
ok(bad.length===0,'banner geometry clean/yield all device classes');
let bad2=0;for(const f of ['logo.js','arcade.js','cycles.js','pinkslip.js','racefs.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad2++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad2++;console.log('inline',e.message)}}
ok(bad2===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style balanced '+opens+'/'+closes);
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell sync');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
