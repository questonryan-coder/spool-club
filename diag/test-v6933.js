// v6933 storyboard cars identifiable, launching away (owner Dec 16, 2026)
const fs=require('fs');let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
const idx=fs.readFileSync('index.html','utf8'),att=fs.readFileSync('attract.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),spec=fs.readFileSync('marketing/storyboard-max-use-2026-12-16.md','utf8');
for(const f of ['art/storyboard/beat2-burnout-launch.webp','art/og-storyboard.jpg','marketing/storyboard-pack/hero-1920x1080.jpg','marketing/storyboard-pack/poster-720x1080.jpg','marketing/storyboard-pack/boxart-1080x1080.jpg','marketing/storyboard-pack/wide-620x300.jpg','marketing/storyboard-pack/reel-cover-1080x1920.jpg','attract.mp4','marketing/storyboard-pack/cabinet-attract-16s.mp4','marketing/storyboard-pack/attract-portrait-16s.mp4'])
  ok(fs.existsSync(f)&&fs.statSync(f).size>10000,'exists '+f);
ok(spec.includes('v6933')&&spec.includes('launching AWAY'),'spec car-identity fix recorded');
ok(idx.includes('attract.js?v=6933')&&att.includes('attract.mp4?v=6933')&&sw.includes('spoolclub-v6933'),'version bump v6933');
console.log(bad?bad+' FAIL':'ALL PASS');process.exit(bad?1:0);
