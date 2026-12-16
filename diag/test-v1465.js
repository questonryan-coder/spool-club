const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["doubleheader","batch1465HTML()","cy-doubleheader-copy","DOUBLEHEADER","loop v1465"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1465')&&idx.includes('cycles.js?v=1465')&&cy.includes('version:1465')&&sw.includes('cycles.js?v=1465'),'v1465 everywhere');
ok(cy.includes('batch1429HTML()+batch1441HTML()+batch1453HTML()+batch1465HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[];let n=0;
const plan=[[1,[10,10.17]],[2,[10,13]],[3,[10,10.17,10.33,10.5]],[4,[6,9,12,15]],[5,[10,10.17]],[6,[10,13,16]]];
for(const [d,hs] of plan) for(const h of hs){seedLog.push({et:12.9-n*0.01+(n%3)*0.04,mph:112+n,win:n%3!==2,car:(n%4===1?'<b>Supra</b>':['Z','GT-R','Supra'][n%3]),rival:'Mia',ts:new Date(2026,11,d,Math.floor(h),Math.round((h%1)*60)).getTime()});n++;}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("DOUBLEHEADER")&&cardEl.innerHTML.includes("GAP TEMPO"),'v1465 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(cy.includes('DEEP STATS — TAP TO OPEN",batch1417HTML()+batch1405HTML()'),'declutter fold wired');
ok(cy.includes('RUN THE DOUBLE'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
