const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["sixthSlip","batch1957HTML()","cy-sixthslip-copy","SIXTH SLIP","loop v1957"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1957')&&idx.includes('cycles.js?v=1957')&&cy.includes('version:1957')&&sw.includes('cycles.js?v=1957'),'v1957 everywhere');
ok(cy.includes('batch1921HTML()+batch1933HTML()+batch1945HTML()+batch1957HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];for(let d=0;d<3;d++)for(let n=0;n<6;n++)seedLog.push({car:n===5&&d===1?'<b>Skyline</b>':'Supra',et:n===5?(d===1?12.50:13.00+d*0.1):13.40-n*0.05, mph:115+n,win:n===5,rival:'Mia',ts:new Date(2026,10,3+d,10,n).getTime()});
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("SIXTH SLIP")&&cardEl.innerHTML.includes("RIVAL TRAP TWIN"),'v1957 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch1909HTML\(\)\+batch1897HTML/.test(cy),'declutter fold wired');
ok(cy.includes('RUN PASS SIX'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
