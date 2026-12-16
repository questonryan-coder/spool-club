const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),at=fs.readFileSync('attract.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v208')&&h.includes('racefs.js?v=208')&&!h.includes('?v=207'),'v208 cache');
// legacy deleted
for(const s of ['sc-crowd','sc-banner','sc-boards','sc-finish','sc-divider','drag-speedlines','plate-you','plate-riv','drag-ghost','drag-you','drag-riv','nosflame','shiftflame','markerHTML(c','GANTRY DOORS open','moon + floodlight','headlight + taillight','v8 scene: parallax'])
  a(!h.includes(s),'deleted '+s);
a(!h.includes('.draglane{')&&!h.includes('.speedlines{')&&!h.includes('.nameplate{'),'legacy CSS gone');
// new style present
for(const s of ['v208 target sky','catch fence in front of crowd','4 floodlight pairs','target center divider','checkered board in perspective','target gantry spans barriers','finish band in road perspective','taillight bar glow only','gap as divider plate','rear exhaust jets toward camera','radial speed streaks','gantry doors DELETED','plate bar = race progress','target reaction bottom-left','tree on divider pole','dense warm heads'])
  a(h.includes(s),'new '+s);
a(h.includes('SHIFT!')&&!h.includes('▲▲ SHIFT'),'target SHIFT cue');
a(h.includes('body.race-live #drag-progress,body.race-fs #drag-progress{display:none'),'progress in plates');
// v207 geometry retained
a(h.includes('vanishing point dead center at 51%')&&h.includes('H*(tallScene?0.82:0.805)')&&h.includes('var laneMirror=isRear&&!isYou;'),'v207 retained');
// attract new style, old stacked lanes gone
a(at.includes('v208 attract = target style')&&at.includes('angular lane plate'),'attract target');
a(!at.includes('banner=')&&!at.includes('lanes.forEach'),'attract old lanes gone');
console.log(`test-v208 ${n-f}/${n}`);process.exit(f?1:0);
