const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["sameDayRematch","batch1585HTML()","cy-samedayrematch-copy","SAME-DAY REMATCH","loop v1585"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1585')&&idx.includes('cycles.js?v=1585')&&cy.includes('version:1585')&&sw.includes('cycles.js?v=1585'),'v1585 everywhere');
ok(cy.includes('batch1549HTML()+batch1561HTML()+batch1573HTML()+batch1585HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];let n=0;
const plan=[[1,'Mia'],[1,'Mia'],[1,'Dex'],[1,'Dex'],[2,'Mia'],[2,'Mia'],[2,'Ricky'],[3,'Mia'],[3,'Dex'],[4,'Ricky'],[5,'Mia'],[6,'Dex']];
for(const [d,rival] of plan){seedLog.push({et:12.9-n*0.02+(n%3)*0.05,mph:112+n,win:n%3!==2,car:(n===5?'<b>Supra</b>':['Z','GT-R','Supra'][n%3]),rival,ts:new Date(2026,11,d,10,10+n).getTime()});n++;}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("SAME-DAY REMATCH")&&cardEl.innerHTML.includes("REPEAT SLIP"),'v1585 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1537HTML()+batch1525HTML()'),'declutter fold wired');
ok(cy.includes('RUN ROUND TWO'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
