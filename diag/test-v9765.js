// v9765 ATTRACT — hero showcase beat (5 renders, palette captions) +
// Orbital Roadster baked 12-frame barrel roll in the flyby beat.
// Wheels law (v9741) / gears (v9717) untouched — regression-checked below.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
const R=path.join(__dirname,'..');
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),sw=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
      at=fs.readFileSync(path.join(R,'attract.js'),'utf8'),wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
const PHYS=require(path.join(R,'physics.js'));
const {CARS,MONSTERS}=new Function(fs.readFileSync(path.join(R,'cars.js'),'utf8')+';return {CARS:CARS,MONSTERS:MONSTERS};')();

// --- static wiring ---
ok('sw v9765',sw.includes('spoolclub-v9765'));
ok('sw shell attract 9765',sw.includes('./attract.js?v=9765'));
ok('index attract bust 9765',idx.includes('attract.js?v=9765'));
ok('loop is 20s / 5 beats',at.includes('var LOOP_MS = 20000, BEAT_MS = 4000')&&at.includes('Math.min(5,'));
ok('beat names include heroes at 5',at.includes('"rival-split","heroes"'));
ok('heroes beat dispatched',at.includes('if(beat===5){ drawHeroes(now,bt);'));
ok('heroes CSS full-screen (head/foot hidden)',at.includes('#attract[data-beat="5"] #attract-head'));
ok('flyby uses baked roll frames',at.includes('ROLL_SRC[rollFrameAt(q)]')&&at.includes('BAKED BARREL ROLL'));
ok('flat 2D roll scale trick gone',!at.includes('barrel roll, never flattened'));
ok('flyby ground shadow planted on track plane',at.includes('shY=H*0.868')&&at.includes('1-0.42*lift'));
ok('flyby fallback to live sprite while frames load',at.includes('drawCarAt(car,cx,baseY,cw,184'));
ok('roll + hero preloads wired',at.includes('ROLL_SRC.forEach')&&at.includes('HEROES.forEach'));
ok('test hooks exported',at.includes('heroes:HEROES,heroCardAt:heroCardAt,rollFrameAt:rollFrameAt'));

// --- palette discipline in the heroes table ---
const heroBlock=at.slice(at.indexOf('var HEROES='),at.indexOf('var HERO_MS='));
const PALETTE=['#0b0e17','#f5b841','#00f0ff','#ff1e8a'];
const accents=[...heroBlock.matchAll(/c:"(#[0-9a-f]{6})"/g)].map(m=>m[1]);
ok('5 hero cards defined',accents.length===5);
ok('hero accents strictly locked palette',accents.every(c=>PALETTE.includes(c)));
ok('no real model names in captions',!/corvette|challenger|golf|mustang|camaro/i.test(heroBlock));

// --- functional: pure beat math extracted from the real source ---
const blk=at.slice(at.indexOf('var HEROES='),at.indexOf('function esc('));
const mk=red=>new Function('REDUCED',blk+';return {HEROES:HEROES,heroCardAt:heroCardAt,rollFrameAt:rollFrameAt,ROLL_N:ROLL_N};')(red);
const A=mk(false), AR=mk(true);
ok('12 roll frames in table',A.ROLL_N===12&&A.HEROES.length===5);
ok('roll: parked ends are frame 0',A.rollFrameAt(0)===0&&A.rollFrameAt(0.11)===0&&A.rollFrameAt(0.9)===0);
ok('roll: roof pass at q~0.34 (frame 3)',A.rollFrameAt(0.34)===3);
ok('roll: inverted flank at q=0.5 (frame 6)',A.rollFrameAt(0.5)===6);
ok('roll: underside pass at q~0.70 (frame 9)',A.rollFrameAt(0.70)===9);
ok('roll: monotonic sweep 0..11 across the roll',(()=>{let last=-1;for(let q=0.13;q<0.88;q+=0.01){const fr=A.rollFrameAt(q);if(fr<last)return false;last=fr;}return last===11;})());
ok('roll: reduced-motion frozen at frame 0',AR.rollFrameAt(0.34)===0&&AR.rollFrameAt(0.5)===0&&AR.rollFrameAt(0.7)===0);
ok('heroes: 800ms dwell cycle 0..4 then wrap',A.heroCardAt(0)===0&&A.heroCardAt(799)===0&&A.heroCardAt(800)===1&&A.heroCardAt(2400)===3&&A.heroCardAt(3999)===4&&A.heroCardAt(4000)===0);
ok('heroes: reduced-motion holds first card',AR.heroCardAt(2400)===0);
ok('heroes: negative bt can never index out of range',A.heroCardAt(-1)>=0&&A.heroCardAt(-1600)>=0&&A.heroCardAt(-1600)<5);
ok('drawRace lt normalized (stale-frame negative-lt fix)',at.includes('lt=((_ltms%LOOP_MS)+LOOP_MS)%LOOP_MS'));

// --- art files on disk (pixel checks via PIL) ---
const py=execFileSync('python3',['-c',`
import json,os
from PIL import Image
R=r'''${R}'''
out={}
for n in ['hero-fwd-hatch','hero-rwd-muscle','hero-topfuel','hero-c8-rwd','hero-c8-awd']:
    fp=os.path.join(R,'art/heroes',n+'.webp'); im=Image.open(fp)
    out[n]={'size':im.size,'bytes':os.path.getsize(fp)}
fr=[]
for i in range(12):
    fp=os.path.join(R,'art/attract/roll','roll-%02d.webp'%i); im=Image.open(fp).convert('RGBA')
    bb=im.getbbox(); px=im.crop(bb)
    import statistics
    small=px.resize((60,15))
    lum=sum(0.2126*r+0.7152*g+0.0722*b for r,g,b,a in small.getdata() if a>200)/max(1,sum(1 for r,g,b,a in small.getdata() if a>200))
    fr.append({'size':im.size,'bbox_h':bb[3]-bb[1],'lum':round(lum,1),'bytes':os.path.getsize(fp)})
out['frames']=fr
print(json.dumps(out))`],{encoding:'utf8'});
const art=JSON.parse(py);
for(const n of Object.keys(art)) if(n!=='frames'){
  ok('hero card '+n+' 1100x523, <120KB',art[n].size[0]===1100&&art[n].size[1]===523&&art[n].bytes<120000);
}
const F=art.frames;
ok('12 roll frames on disk, all 1455x360',F.length===12&&F.every(x=>x.size[0]===1455&&x.size[1]===360));
ok('roll frame 0 full height',F[0].bbox_h>330);
ok('roll frame 2 squashed (<65% of frame 0)',F[2].bbox_h<F[0].bbox_h*0.65);
ok('roll frame 3 roof pass differs from side (height + light)',F[3].bbox_h<F[0].bbox_h*0.8&&Math.abs(F[3].lum-F[0].lum)>4);
ok('roll frame 6 inverted flank back to full height',F[6].bbox_h>F[0].bbox_h*0.92);
ok('roll frame 9 underside is dark (<50% frame 0 light)',F[9].lum<F[0].lum*0.5);
ok('roll frame 11 reopens near full height',F[11].bbox_h>F[0].bbox_h*0.75);
ok('no frame alpha exceeds the sprite silhouette (no haze box)',F.every(x=>x.bbox_h<=F[0].bbox_h+4));

// --- untouched-surface regression ---
ok('wheels.js v9741 burial intact',wh.includes('NORTH STAR burial')&&wh.includes('EVERY wheel hidden in motion')&&wh.includes('parked:true,original:true,extraction:false'));
ok('physics gear law intact (v9717)',typeof PHYS.gearCeilings==='function'&&PHYS.GEAR_EXP===0.7);
const rx=CARS.find(c=>c.id==='rx7'),trapRx=PHYS.quarterTrap(Math.max(2.6,rx.zero),rx.top,rx),ceilRx=PHYS.gearCeilings(trapRx,rx.top,5);
ok('RX-7 TOP END entry still ~106mph',ceilRx[3]*0.85>98&&ceilRx[3]*0.85<112);
const r2=MONSTERS.find(c=>c.id==='roadster2');
ok('roadster2 roster entry untouched',!!r2&&r2.name==='Orbital Roadster'&&r2.secret===true&&r2.sideArt.includes('roadster2.webp'));

// --- captures ---
ok('captures exist',fs.existsSync(path.join(R,'marketing/local-v9765-attract-hero-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9765-flyby-roll-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9765-staging-parked-412x915-2026-12-17.png')));
console.log(p+'/'+(p+f));process.exit(f?1:0);
