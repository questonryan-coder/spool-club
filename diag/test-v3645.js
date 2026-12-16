const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),arc=fs.readFileSync('arcade.js','utf8'),sfx=fs.readFileSync('sfx.js','utf8');
ok(sw.includes('spoolclub-v3645')&&idx.includes('cycles.js?v=3645')&&cy.includes('version:3645'),'v3645 everywhere');
ok(arc.includes('setRecord')&&idx.includes('setRecord(rival.name,win)'),'best-of-3 set wired');
ok(arc.includes('crewRowHTML')&&idx.includes('crewRowHTML(rival.name)'),'crew select row');
ok(sfx.includes('crewSting')&&arc.includes('crewSting(t.bpm'),'sting playback at BPM');
ok(idx.includes('__crewAccent')&&!idx.includes('getComputedStyle(document.body).getPropertyValue("--crew-accent")'),'strip dressing cached accent');
ok(arc.includes('showJudge')&&arc.includes('SHOW MODE'),'show mode judged');
ok(arc.includes('VESPER')&&arc.includes('themeFor'),'crew themes retained');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','racefs.js','cloudsave.js','sw.js','sfx.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const opens=(idx.match(/<style[\s>]/g)||[]).length,closes=(idx.match(/<\/style>/g)||[]).length;
ok(opens===closes,'style balanced '+opens+'/'+closes);
const srcs=[...idx.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
ok(srcs.filter(s=>!sw.includes('./'+s)).length===0,'sw shell sync');
// functional: set + show judge in stub DOM
const store={};const el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},setAttribute(){},appendChild(){},remove(){}});
const sandbox={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
 document:{createElement:()=>el(),head:el(),body:Object.assign(el(),{getAttribute:()=>'home',classList:{contains:()=>false,add(){},remove(){},toggle(){}}}),getElementById:()=>null,addEventListener(){}},
 window:{},setTimeout,clearTimeout,setInterval,clearInterval,MutationObserver:undefined};
sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(arc,sandbox);
const A=sandbox.__spoolArcade;
ok(A&&A.version===3645,'arcade api v3645');
const l1=A.setRecord('Nissan Z',true),l2=A.setRecord('Nissan Z',true);
ok(/1–0/.test(l1)&&/SET CHAMPION/.test(l2),'set decides at 2 wins');
ok(A.setState().w===0,'set resets after decided');
const j=A.showJudge('Toyota Supra Mk4 Turbo',12.5);
ok(j.total>=55&&j.trophy.length>3,'show judge scores');
ok(A.crewRowHTML('Nissan Z').includes('VESPER'),'crew row renders all');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
