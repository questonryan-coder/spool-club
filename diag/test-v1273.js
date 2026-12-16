const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["oneAndDone","batch1273HTML()","cy-oneanddone-copy","ONE-AND-DONE","loop v1273"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1273')&&idx.includes('cycles.js?v=1273')&&cy.includes('version:1273')&&sw.includes('cycles.js?v=1273'),'v1273 everywhere');
ok(cy.includes('batch1249HTML()+batch1261HTML()+batch1273HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];let n=0;const push=(day,hour,win)=>{seedLog.push({et:12.4+n*0.03,mph:112+n,win:win,car:n%3===0?'<b>Supra</b>':'Z',rival:n%2?'<i>Rex</i>':'Mia',ts:new Date(2026,11,day,hour).getTime()});n++;};
[1,2,3,4].forEach(d=>push(d,12,d%2===0));[6,7,8].forEach(d=>{for(let h=0;h<4;h++)push(d,10+h,h%2===0)});
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes('ONE-AND-DONE')&&cardEl.innerHTML.includes('LOSS SWITCH')&&cardEl.innerHTML.includes('One-and-done days:'),'v1273 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;i&gt;Rex&lt;/i&gt;'),'escaping still holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1225HTML()+batch1213HTML()+batch1201HTML()'),'declutter fold wired');
ok(cy.includes('MAKE IT COUNT'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
