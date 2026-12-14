const fs=require('fs'),assert=require('assert');
const idx=fs.readFileSync('index.html','utf8'),pol=fs.readFileSync('polish.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ['heat shimmer','finish slow-mo','crowdSwell','buzz([20,30,60])','clsOf(pick)==="topfuel"','polish.js','attract.js']) assert(idx.includes(s),s);
for(const s of ['spoolclub_tutorial_done','lowfx','privacy.html','terms.html','auraflof@gmail.com','no account needed']) assert(pol.includes(s),s);
assert(/spoolclub-v1[0-9][0-9]/.test(sw)&&sw.includes('polish.js'));
for(const f of ['privacy.html','terms.html','attract.js','art/qr-spoolclub.png']) assert(fs.existsSync(f),f);
// balance untouched markers
assert(idx.includes('Jesko')||fs.readFileSync('cars.js','utf8').includes('jesko'));
console.log('test-polish-v125 ALL PASS');
