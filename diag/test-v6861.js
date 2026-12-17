// v6861 primary logo is the ONLY logo display (owner Dec 16, 2026)
const fs=require('fs');let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
const read=f=>fs.readFileSync(f,'utf8');
const logo=read('logo.js'),idx=read('index.html'),att=read('attract.js'),sw=read('sw.js');
const panel=read('panel.js'),pink=read('pinkslip.js'),nav=read('nav.js');
const pages=['index.html','attract.js','panel.js','pinkslip.js','nav.js','join.html','watch.html','trailer.html','privacy.html','terms.html'].map(read).join('\n');
ok(logo.includes('art/logo-primary-alpha.webp'),'logo.js renders primary asset');
ok(!/turboSVG|logo-sp|logo-club|fillText\("SP|fillText\("L/.test(logo),'no SVG/text logo recreation in logo.js');
ok(!/logo-sp|logo-club|mix-blend-mode:screen/.test(pages),'no text-logo CSS or blend mode on any surface');
ok(!/fillText\("SPOOL/.test(pages),'no canvas text wordmark');
ok(!pages.includes('★ SPOOL CLUB ★'),'no text logo strip');
ok(panel.includes('art/logo-primary-alpha.webp')&&pink.includes('art/logo-primary-alpha.webp'),'panel + bracket banner use primary asset');
ok(!nav.includes('<small>SPOOL CLUB</small>'),'nav text logo removed');
ok(!fs.existsSync('brand/spool-club-logo.svg'),'alternate SVG logo removed');
ok(fs.readFileSync('art/logo-primary.webp').equals(fs.readFileSync('art/logo-primary-alpha.webp')),'logo-primary.webp identical to approved asset');
ok(fs.readFileSync('brand/spool-club-logo-primary.webp').equals(fs.readFileSync('art/logo-primary-alpha.webp')),'brand copy identical to approved asset');
for(const f of ['art/og-logo.jpg','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','marketing/store-logos/spool-club-logo-300x300.png'])
  ok(fs.existsSync(f)&&fs.statSync(f).size>1000,'derived from primary: '+f);
ok(idx.includes('logo.js?v=6861')&&idx.includes('attract.js?v=6861')&&sw.includes('spoolclub-v6861'),'version bump v6861');
console.log(bad?bad+' FAIL':'ALL PASS');process.exit(bad?1:0);
