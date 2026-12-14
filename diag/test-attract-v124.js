// v124 attract mode diag: card validity, physics sanity, safety invariants.
const fs=require('fs'), path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const src=fs.readFileSync(path.join(root,'attract.js'),'utf8');
const carsSrc=fs.readFileSync(path.join(root,'cars.js'),'utf8');
let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++;};

// wiring
ok(html.includes('<script src="attract.js"></script>'),'index loads attract.js');
ok(/spoolclub-v1[0-9][0-9]/.test(sw),'SW bumped v124+');
ok(sw.includes("'./attract.js'")&&sw.includes('qr-spoolclub.png'),'SW shell caches attract + QR');
ok(fs.existsSync(path.join(root,'art/qr-spoolclub.png')),'QR asset exists');

// safety invariants: exhibition only, instant exit, idle-gated
for(const k of ['TAP TO RACE','pointerdown','touchstart','keydown','IDLE_MS','introGone','?kiosk','exhibition'])
  ok(src.includes(k),'present: '+k);
ok(!/localStorage|sessionStorage/.test(src),'attract never writes save/storage');
ok(!/__spoolBoardSubmit|spool_submit|fetch\(/.test(src),'attract never posts times / fetches');
ok(src.includes('60000'),'website idle gate is 60s (never interrupts active player)');

// roster + card
eval(carsSrc.replace(/const CARS/,'global.CARS').replace(/const MONSTERS/,'global.MONSTERS'));
const all=[...CARS,...MONSTERS];
const byId=id=>all.find(c=>c.id===id);

// extract pure physics + card from attract.js without DOM
const cardSrc=src.match(/var CARD = (\[[\s\S]*?\n\]);/)[1];
const CARD=eval(cardSrc);
const phys=src.slice(src.indexOf('var VK=26'),src.indexOf('// --- overlay DOM'));
eval(phys.replace('function runPass','global.runPass=function').replace('function posAt','global.posAt=function'));
const DIST={"8":201.17,"4":402.34,"2":804.67,"1":1609.34};

ok(CARD.length>=6,'card has >=6 matchups ('+CARD.length+')');
const classes=new Set();
for(const m of CARD){
  const A=byId(m.a),B=byId(m.b);
  ok(!!A&&!!B,'matchup ids exist: '+m.a+' vs '+m.b);
  if(!A||!B) continue;
  classes.add(A.cls||(A.bike?'bike':'car')); classes.add(B.cls||(B.bike?'bike':'car'));
  ok(!!(A.sideArt||A.art)&&!!(B.sideArt||B.art),'art present: '+m.a+'/'+m.b);
  for(const [car,seed] of [[A,1],[B,2]]){
    const p=runPass(car,DIST[m.d],seed);
    ok(p.et>2&&p.et<40,m.a+'/'+m.b+' '+car.id+' ET sane '+p.et.toFixed(2)+'s');
    ok(p.mph>40&&p.mph<=car.top+1,car.id+' trap '+Math.round(p.mph)+' <= top '+car.top);
    const mid=posAt(p,p.et/2);
    ok(mid.x>0&&mid.x<DIST[m.d],car.id+' mid-track position sane');
    ok(posAt(p,0).x===0&&posAt(p,p.et).x===DIST[m.d],car.id+' trace endpoints exact');
  }
}
for(const need of ['topfuel','kart','chariot','rocket'])
  ok(classes.has(need),'card covers class: '+need);
ok(CARD.some(m=>m.a==='jeskov4e'&&m.b==='nitroqueen'),'Jesko vs Nitro Queen headline');
ok(CARD.some(m=>m.a==='ackattack'&&m.d==='1'),'Ack Attack mile on card');

// headline physics: Top Fuel beats Jesko in quarter (exhibition exception), Jesko beats ZR1X
const j=runPass(byId('jeskov4e'),DIST['4'],3), q=runPass(byId('nitroqueen'),DIST['4'],4),
      z=runPass(byId('zr1xv4e'),DIST['4'],3);
console.log('jesko',j.et.toFixed(2),'nitroqueen',q.et.toFixed(2),'zr1x',z.et.toFixed(2));
ok(q.et<j.et,'Nitro Queen beats Jesko in exhibition quarter');
ok(j.et<z.et,'Jesko still beats ZR1X (balance untouched)');

console.log(fails?('\n'+fails+' FAILURES'):'\nALL PASS');
process.exit(fails?1:0);
