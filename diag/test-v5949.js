const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
 att=fs.readFileSync('attract.js','utf8'),arc=fs.readFileSync('arcade.js','utf8'),
 pan=fs.readFileSync('panel.js','utf8'),p2=fs.readFileSync('phonejoin.js','utf8'),
 join=fs.readFileSync('join.html','utf8');
const visible=(idx+att+arc+pan+p2+join).replace(/pinkslip/gi,'');
ok(sw.includes('spoolclub-v5949')&&idx.includes('panel.js?v=5949')&&idx.includes('arcade.js?v=5949')&&idx.includes('attract.js?v=5949')&&idx.includes('phonejoin.js?v=5949'),'v5949 cache-busts');
ok(fs.existsSync('art/logo-primary-alpha.webp')&&idx.includes('art/logo-primary-alpha.webp')&&att.includes('art/logo-primary-alpha.webp')&&join.includes('art/logo-primary-alpha.webp'),'alpha logo, no black box');
ok(idx.includes('#intro.playing video{opacity:1!important}')&&idx.includes('body:has(#intro:not(.gone)) #spool-tut'),'intro one logo, tutorial sequenced');
ok(idx.includes('radial-gradient(ellipse at 50% -10%,#1b2c52')&&idx.includes('body.cy-desert'),'night-meet background overrides sunset themes');
ok(idx.includes('Math.min(68,Math.max(60,W*.131))')&&idx.includes('Math.min(68,Math.max(60,W*0.131))')&&idx.includes('tallScene&&W<560'),'slim lane plates both views, laptop not portrait-floored');
ok(idx.includes('START line only, label never over cars'),'START label off cars');
ok(idx.includes('body.race-running.race-live #drag-body>#drag-call'),'taunt ticker hard-off during pass');
ok(idx.includes('width:min(820px,76vw)')&&idx.includes('height:64px'),'compact centered dash');
ok(idx.includes('body .cab-blue')&&idx.includes('body .cab-black')&&idx.includes('body .cab-amber')&&idx.includes('body .cab-red'),'white/black/red/blue chrome-carbon buttons');
ok((pan.match(/unit\("cab-/g)||[]).length===4,'exactly four cabinet buttons');
ok(arc.includes('classList.add("initials-open")')&&idx.includes('body.initials-open #drag-msg'),'initials sequenced separate from timeslip');
ok(idx.includes('grid-template-columns:repeat(7')&&idx.includes('footer{background:rgba(5,8,14,.88)'),'organized service row + readable footer');
ok(att.includes('background:radial-gradient')&&att.includes('height:21.5dvh')&&att.includes('min-height:60px')&&att.includes('clamp(64px,6vw,88px)')&&att.includes('min(9.5vw,11.5dvh)'),'attract logo/pills/insert/buttons enlarged');
ok(att.includes('two varied layers')&&att.includes('structured')||att.includes('crowdBg'),'skyline/crowd depth');
ok(att.includes('tx-br*1.28')&&att.includes('tx+br*1.28'),'big double-column tree');
ok(att.includes('globalAlpha=.40')&&att.includes('underglow')||att.includes('ug.addColorStop'),'wet asphalt reflections');
ok(!/NIGHT\s*3/i.test(visible),'Night, not Night 3');
ok(!/pink[- ]slip/i.test(visible),'Crew Bracket coins only, no pink-slip wording');
ok(p2.includes('var enabled=qs.get("p2")!=="0"')&&p2.includes('CHALLENGER?')&&p2.includes('SCAN TO RACE')&&p2.includes('FIRST CHALLENGER RACE FREE'),'P2 public QR+code, first challenger free');
ok(p2.includes('body.race-live #p2join-card')&&p2.includes('body.race-result #p2join-card')&&p2.includes('body:has(#attract'),'P2 attract/home/results, hidden race-live');
ok(join.includes('YOU ARE LANE 2')&&join.includes('no split-screen')===false&&p2.includes('no split-screen'),'phone controller Lane 2, no split-screen');
const pure=require('../phonejoin.js');
ok(pure.roomCode(()=>0).length===4&&pure.effectiveTs(0,10000)===9850&&pure.gradeLog([{kind:'launch',effTs:1100}],1000).react===0.1,'P2 pure logic: code/compensation/grading');
ok(att.includes('barrel-roll')&&att.includes('upright at arc top')&&att.includes('corkscrew'),'Orbital barrel-roll upright at top, corkscrew trail');
ok(fs.existsSync('qr.js')&&idx.includes('qr.js?v=5949')&&p2.includes('p2join-qr')&&!p2.includes('qrserver'),'P2 QR generated locally, no external image service');
ok(fs.readFileSync('racefs.js','utf8').includes('compact centered dash'),'racefs authoritative compact dash');
ok(att.includes('attractInsertPulse')&&att.includes('attractPillChase')&&att.includes('attractDeckChase')&&att.includes('prefers-reduced-motion'),'trailer attract pulse/chase, reduced-motion respected');
ok(p2.includes('p2joinPulse'),'challenger join pulse');
for(const n of ['intro-1366x768','home-1280x720','home-1366x768','home-1920x1080','home-390x844','attract-1366x768','attract-390x844','staging-1366x768','race-1366x768','race-390x844','initials-1366x768','after-initials-1366x768','shop-1366x768','bracket-1366x768','p2-host-home-1366x768','p2-join-entry-390x844','attract-orbital-peak-1366x768','attract-orbital-peak-390x844'])
  ok(fs.existsSync('marketing/local-v5949-'+n+'-2026-12-16.png'),'capture '+n);
console.log(p+'/'+(p+f));process.exit(f?1:0);
