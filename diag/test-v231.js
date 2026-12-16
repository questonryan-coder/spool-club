// v231 brand: SPOOL CLUB concept style, BOTH O's turbos, exactly 2 per logo
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const logo=fs.readFileSync('logo.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
 at=fs.readFileSync('attract.js','utf8'),pn=fs.readFileSync('panel.js','utf8'),
 sw=fs.readFileSync('sw.js','utf8');
ok((logo.match(/\+turboSVG\(cls\)/g)||[]).length===2,'logo.html exactly 2 turbo SVGs');
ok((logo.match(/turbo\(ctx,x\+d\/2/g)||[]).length===2,'logo.draw exactly 2 canvas turbos');
ok(logo.includes('version:231')&&logo.includes('#ff7a1a')&&logo.includes('#e8eef6'),'silver/orange brand, v231');
ok(!logo.includes('#3d7bd6')&&!idx.includes('#3d7bd6'),'no blue brand gradient left');
const inline=idx.match(/class="spool-logo"/g)||[];
ok(inline.length===2,'header+intro inline logos present ('+inline.length+')');
idx.split('class="spool-logo"').slice(1).forEach((s,i)=>{
  ok((s.split('</span></div>')[0].match(/class="to"/g)||[]).length===2,'inline logo '+(i+1)+' exactly 2 turbos');});
ok(!idx.includes('★ SPOOL CLUB ★'),'marquee plain-text logo gone');
ok(idx.includes('v231 marquee both-O logo'),'marquee uses shared logo');
ok(!at.includes('#7c4dff')||at.indexOf('#7c4dff')>at.indexOf('attract-slide'),'attract logo not gold/purple');
ok(at.includes('A R C A D E'),'attract concept subtitle, no plain duplicate title');
ok(pn.includes('SpoolLogo.html()'),'panel logo shared');
ok(idx.includes('SpoolLogo.html()'),'timeslip logo shared');
ok((idx.match(/SpoolLogo\.draw/g)||[]).length>=6,'canvas logo surfaces >=6 (barrier/finish/center/billboard/gantry/marquee)');
ok((at.match(/SpoolLogo\.draw/g)||[]).length===2,'attract barrier+gantry logos');
['watch.html','trailer.html'].forEach(f=>{const s=fs.readFileSync(f,'utf8');
  ok((s.match(/class="to"/g)||[]).length===2,f+' exactly 2 turbos');});
const brand=fs.readFileSync('brand/spool-club-logo.svg','utf8');
ok((brand.match(/r="70"/g)||[]).length===2,'brand SVG exactly 2 turbos');
ok(sw.includes('spoolclub-v231'),'sw v231');
// icon blades orange, not blue (sample center-left turbo blade area via PNG bytes check skipped: palette scan)
const {execSync}=require('child_process');
const out=execSync("python3 -c \"from PIL import Image;im=Image.open('icons/icon-512.png').convert('RGB');px=list(im.getdata());print(sum(1 for r,g,b in px if r>150 and 60<g<190 and b<90),sum(1 for r,g,b in px if b>120 and b>r*1.6))\"").toString().trim().split(' ');
ok(+out[0]>2000&&+out[1]<200,'icon orange blades, blue gone ('+out.join('/')+')');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
