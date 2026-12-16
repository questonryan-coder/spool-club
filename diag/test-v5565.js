const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),lb=fs.readFileSync('leaderboard.js','utf8');
ok(sw.includes('spoolclub-v5565'),'sw v5565');
ok(!idx.includes('linear-gradient(135deg,#14240f,#12151c')&&idx.includes('rgba(20,36,15,.82)'),'calbanner translucent');
ok(idx.includes('#top3gear .calbanner img{background:rgba(0,0,0,.82)!important}'),'calbanner img belt');
ok(!idx.includes('background:#0a0e15')&&idx.includes('.adv-wrap{background:rgba(10,14,21,.82)!important}'),'adv-wrap translucent');
ok(!idx.includes('background:#07130c')&&idx.includes('.first-race-note{background:rgba(7,19,12,.82)!important}'),'first-race translucent');
ok(!idx.includes('background:#0d2b18')&&idx.includes('#coin-claim{background:rgba(13,43,24,.82)!important}'),'coin-claim translucent');
ok(!ps.includes('background:#1c2431')&&ps.includes('background:rgba(28,36,49,.62)')&&idx.includes('.ps-tunebar{background:rgba(28,36,49,.62)!important}'),'tunebar track translucent');
ok(!lb.includes('"#2a2103"')&&lb.includes('rgba(42,33,3,.82)')&&lb.includes('rgba(13,16,21,.82)'),'lb tabs translucent');
ok(idx.includes('leaderboard.js?v=5565')&&sw.includes('leaderboard.js?v=5565')&&idx.includes('pinkslip.js?v=5565')&&sw.includes('pinkslip.js?v=5565'),'cache-bust lb+pinkslip');
ok(idx.includes('#46536d')&&!idx.includes('#55656d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
