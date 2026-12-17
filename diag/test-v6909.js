// v6909 storyboard max use everywhere (owner Dec 16, 2026)
const fs=require('fs');let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
const read=f=>fs.readFileSync(f,'utf8');
const idx=read('index.html'),att=read('attract.js'),sw=read('sw.js'),tr=read('trailer.html'),wa=read('watch.html'),jo=read('join.html'),spec=read('marketing/storyboard-max-use-2026-12-16.md');
for(const b of ['beat1-night-meet','beat2-burnout-launch','beat3-orbital-drift','beat4-photo-finish']){
  ok(fs.existsSync('art/storyboard/'+b+'.webp'),'plate '+b);
  ok(sw.includes('art/storyboard/'+b+'.webp'),'plate SW-cached '+b);
  ok(tr.includes('art/storyboard/'+b+'.webp'),'trailer beat strip '+b);
}
ok(fs.existsSync('brand/attract-storyboard-blueprint.jpg'),'canonical blueprint in repo');
ok(fs.existsSync('art/og-storyboard.jpg')&&idx.includes('og-storyboard.jpg')&&tr.includes('og-storyboard.jpg'),'storyboard OG on index+trailer');
ok(tr.includes('attract.mp4')&&tr.includes('ATTRACT LOOP')&&!tr.includes('93 machines')&&tr.includes('96 machines'),'trailer attract loop + 96 machines');
ok(wa.includes('beat1-night-meet'),'watch night-meet backdrop');
ok(jo.includes('beat4-photo-finish'),'join challenger backdrop');
for(const f of ['hero-1920x1080.jpg','poster-720x1080.jpg','boxart-1080x1080.jpg','wide-620x300.jpg','reel-cover-1080x1920.jpg','cabinet-attract-16s.mp4','attract-portrait-16s.mp4','README.md'])
  ok(fs.existsSync('marketing/storyboard-pack/'+f),'pack '+f);
ok(spec.includes('59,900')&&spec.includes('SELECT')&&spec.includes('not')&&spec.includes('screenshot'),'spec corrections + screenshot limit');
ok(idx.includes('attract.js?v=6909')&&att.includes('attract.mp4?v=6909')&&sw.includes('spoolclub-v6909'),'version bump v6909');
console.log(bad?bad+' FAIL':'ALL PASS');process.exit(bad?1:0);
