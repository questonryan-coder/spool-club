const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),at=fs.readFileSync('attract.js','utf8'),nav=fs.readFileSync('nav.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),st=fs.readFileSync('store.js','utf8'),cars=fs.readFileSync('cars.js','utf8');
ok(!at.includes('Night 3')&&at.includes('NIGHT'),'Night');
ok(at.includes('SELECT')&&at.includes('UP/DOWN')&&at.includes('SHIFT')&&at.includes('NITROUS'),'4 buttons');
ok(st.includes('transition:opacity .6s}'),'store css');
ok(['icons.js','nav.js','wheels.js','leaderboard.js'].every(x=>sw.includes(x)),'sw fresh');
ok(!nav.includes('SELECT MODE</small>'),'dup select');
ok(nav.includes('Escape'),'escape');
const P=require('../phonejoin.js');let v=P.makeValidator();ok(v({kind:'shift',seq:1,ts:1000},1100).ok,'p2 input');ok(!v({kind:'shift',seq:1,ts:1000},1100).ok,'p2 seq');ok(P.effectiveTs(0,10000)===9850,'p2 cap');
ok(cars.toLowerCase().includes('white'),'white tesla');
console.log(p+'/'+(p+f));process.exit(f?1:0)
