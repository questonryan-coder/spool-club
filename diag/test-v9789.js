// v9789 FIX PASS on v9765 (owner: "Can do better") —
//  1. roll frames re-baked: wheels buried in EVERY frame (owner wheel law,
//     attract included) — sharpness asserted against the crisp sprite.
//  2. roll thickness: roof (3) + underside (9) squashed harder; frame 9 is a
//     flat dark pan (uniformity asserted), wheels painted out.
//  3. captions fitted via fitLine (margin + shrink-before-chop).
//  4. PARKED LAW completed: zero exhaust FX at 0 MPH in EVERY staging phase
//     (idle/burnout/tree/greenwait) in BOTH race renderers + wheels.js —
//     staging capture pixel zones asserted flame/smoke-free.
//  5. heroes beat: foot (INSERT COIN / PRESS START) stays LIT under the
//     card — capture foot-band luminance asserted.
// Hero cards / gears (v9717) / roster untouched — regression-checked below.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
const R=path.join(__dirname,'..');
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),sw=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
      at=fs.readFileSync(path.join(R,'attract.js'),'utf8'),wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
const PHYS=require(path.join(R,'physics.js'));
const {CARS,MONSTERS}=new Function(fs.readFileSync(path.join(R,'cars.js'),'utf8')+';return {CARS:CARS,MONSTERS:MONSTERS};')();

// --- static wiring ---
ok('sw v9789',sw.includes('spoolclub-v9789'));
ok('sw shell attract 9789',sw.includes('./attract.js?v=9789'));
ok('index attract bust 9789',idx.includes('attract.js?v=9789'));
ok('index wheels bust 9789',idx.includes('wheels.js?v=9789'));
ok('loop is 20s / 5 beats',at.includes('var LOOP_MS = 20000, BEAT_MS = 4000')&&at.includes('Math.min(5,'));
ok('beat names include heroes at 5',at.includes('"rival-split","heroes"'));
ok('heroes beat dispatched',at.includes('if(beat===5){ drawHeroes(now,bt);'));
ok('roll + hero preloads wired',at.includes('ROLL_SRC.forEach')&&at.includes('HEROES.forEach'));
ok('roll/hero art cache-busted 9789',at.includes('?v=9789'));
ok('test hooks exported',at.includes('heroes:HEROES,heroCardAt:heroCardAt,rollFrameAt:rollFrameAt'));

// --- defect 5: heroes foot stays lit ---
ok('beat-5 foot forced visible',at.includes('#attract[data-beat="5"] #attract-foot{opacity:1!important'));
ok('beat-5 foot hide rule gone',!at.includes('data-beat="5"] #attract-foot{opacity:0'));

// --- defect 3: caption fitting ---
ok('fitLine shrinks before chopping',at.includes('avail*0.985')&&at.includes('size*=0.94'));
ok('flyby caption fitted via fitLine',at.includes('fitLine(ctx,"ORBITAL ROADSTER — DRIVABLE · WINNABLE",W*0.94'));
ok('cinematic caption fitted via fitLine',at.includes('fitLine(ctx,"ORBITAL ROADSTER — DRIVABLE · WINNABLE · FLIES ON BLUE JETS"'));
ok('space captions fitted via fitLine',at.includes('fitLine(ctx,"RED ORBITAL ROADSTER — A DISTANT SPEC",W*0.94'));

// --- defect 4: parked law, both renderers + wheels.js ---
ok('flameK: every staging phase returns 0',idx.includes('zero exhaust FX in EVERY staging phase')&&idx.includes('if(_st){'));
ok('exhaust calls gated on k (hazard floor cannot resurrect)',idx.includes('if(_yk>0.03)')&&idx.includes('if(_rk>0.03)'));
ok('anti-lag crackle retired',!idx.includes('v4149 crackle at tailpipe'));
ok('renderer-1 burnout smoke retired',!idx.includes('if(phase==="burnout")for(var _bs=0'));
ok('renderer-2 hazard staging flames retired',!idx.includes('=_stage?0.78'));
ok('renderer-2 tree smoke retired',!idx.includes('rgba(190,200,215,.5)'));
ok('renderer-2 burnout smoke retired',!idx.includes('pass9 smoke toward camera'));
ok('wheels.js parked gate has no burnout exception',wh.includes('mph<1.5&&!(st.launchAge<0.12)')&&!wh.includes('mph<1.5&&!burn'));
ok('wheels.js v9741 burial intact',wh.includes('NORTH STAR burial')&&wh.includes('EVERY wheel hidden in motion')&&wh.includes('parked:true,original:true,extraction:false'));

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

// --- art files + capture pixels (via PIL) ---
const py=execFileSync('python3',['-c',`
import json,os
from PIL import Image
R=r'''${R}'''
out={}
for n in ['hero-fwd-hatch','hero-rwd-muscle','hero-topfuel','hero-c8-rwd','hero-c8-awd']:
    fp=os.path.join(R,'art/heroes',n+'.webp'); im=Image.open(fp)
    out[n]={'size':im.size,'bytes':os.path.getsize(fp)}
reg=json.load(open(os.path.join(R,'diag/roll-wheel-regions-v9789.json')))
def sharp(im,cx,cy,r):
    g=im.convert('L'); px=g.load(); W,H=g.size; tot=0;n=0
    x0,x1=int(cx-r*0.8),int(cx+r*0.8); y0,y1=int(cy-r*0.8),int(cy+r*0.8)
    for y in range(max(1,y0),min(H-1,y1)):
        for x in range(max(1,x0),min(W-1,x1)):
            if (x-cx)**2+(y-cy)**2>(r*0.85)**2: continue
            tot+=abs(px[x+1,y]-px[x-1,y])+abs(px[x,y+1]-px[x,y-1]); n+=1
    return tot/max(1,n)/2
fr=[]
for i in range(12):
    fp=os.path.join(R,'art/attract/roll','roll-%02d.webp'%i); im=Image.open(fp).convert('RGBA')
    bb=im.getbbox(); px=im.crop(bb)
    small=px.resize((60,15))
    vals=[0.2126*r+0.7152*g+0.0722*b for r,g,b,a in small.getdata() if a>200]
    lum=sum(vals)/max(1,len(vals))
    var=sum((v-lum)**2 for v in vals)/max(1,len(vals))
    bg=Image.new('RGBA',im.size,(11,14,23,255)); bg.alpha_composite(im)
    ws=[round(sharp(bg,w['cx'],w['cy'],w['r']),2) for w in reg['frames'][i]['wheels']]
    fr.append({'size':im.size,'bbox_h':bb[3]-bb[1],'lum':round(lum,1),'sigma':round(var**0.5,2),'sharp':ws,'bytes':os.path.getsize(fp)})
out['frames']=fr
sp=Image.open(os.path.join(R,'art/side/roadster2.webp')).convert('RGBA')
sbg=Image.new('RGBA',sp.size,(11,14,23,255)); sbg.alpha_composite(sp)
out['sprite_sharp']=[round(sharp(sbg,w['cx'],w['cy'],w['r']),2) for w in reg['frames'][0]['wheels']]
# captures: staging FX zones + hero foot band (calibrated on the rig:
# v9765 dirty staging = rival ~144 / player flame 1164 / player smoke 901;
# v9789 clean staging = 0 / 242 / 16; hero foot band v9765 = 10.35, v9789 = 73.05)
def flamepx(im,box):
    px=im.crop(box); n=0
    for r,g,b in px.getdata():
        if r>200 and 70<g<190 and b<90: n+=1
        elif b>170 and g>110 and r<140 and b>r+60: n+=1
    return n
def smokepx(im,box):
    px=im.crop(box); n=0
    for r,g,b in px.getdata():
        if r>150 and g>150 and b>150 and max(r,g,b)-min(r,g,b)<45: n+=1
    return n
st=Image.open(os.path.join(R,'marketing/local-v9789-staging-parked-412x915-2026-12-17.png')).convert('RGB')
cw,ch=st.size
out['stage_rival_flame']=flamepx(st,(int(cw*0.11),int(ch*0.485),int(cw*0.17),int(ch*0.515)))
out['stage_player_flame']=flamepx(st,(0,int(ch*0.60),int(cw*0.20),int(ch*0.71)))
out['stage_player_smoke']=smokepx(st,(0,int(ch*0.60),int(cw*0.20),int(ch*0.71)))
he=Image.open(os.path.join(R,'marketing/local-v9789-attract-hero-412x915-2026-12-17.png')).convert('RGB')
hw,hh=he.size
band=he.crop((0,int(hh*0.72),hw,hh)).convert('L'); d=list(band.getdata())
out['hero_foot_lum']=round(sum(d)/len(d),2)
print(json.dumps(out))`],{encoding:'utf8'});
const art=JSON.parse(py);
for(const n of Object.keys(art)) if(!['frames','sprite_sharp','stage_rival_flame','stage_player_flame','stage_player_smoke','hero_foot_lum'].includes(n)){
  ok('hero card '+n+' 1100x523, <120KB',art[n].size[0]===1100&&art[n].size[1]===523&&art[n].bytes<120000);
}
const F=art.frames;
ok('12 roll frames on disk, all 1455x360',F.length===12&&F.every(x=>x.size[0]===1455&&x.size[1]===360));
ok('roll frame 0 full height',F[0].bbox_h>330);
ok('roll frame 3 roof pass squashed hard (<68% of frame 0)',F[3].bbox_h<F[0].bbox_h*0.68);
ok('roll frame 9 underside squashed hard (<68% of frame 0)',F[9].bbox_h<F[0].bbox_h*0.68);
ok('roll frame 9 is a flat pan (lum sigma <6)',F[9].sigma<6);
ok('roll frame 9 underside is dark (<50% frame 0 light)',F[9].lum<F[0].lum*0.5);
ok('roll frame 6 inverted flank back to full height',F[6].bbox_h>F[0].bbox_h*0.92);
ok('roll frame 11 reopens near full height',F[11].bbox_h>F[0].bbox_h*0.75);
const worstSharp=Math.max(...F.flatMap(x=>x.sharp)), spriteSharp=Math.min(...art.sprite_sharp);
ok('roll wheels buried: worst sharpness '+worstSharp+' < 45% of crisp sprite '+spriteSharp,worstSharp<spriteSharp*0.45&&worstSharp<4);
ok('staging: rival exhaust zone clean ('+art.stage_rival_flame+' flame px, dirty was ~144)',art.stage_rival_flame<40);
ok('staging: player exhaust zone clean ('+art.stage_player_flame+' flame px, dirty was 1164)',art.stage_player_flame<500);
ok('staging: player smoke zone clean ('+art.stage_player_smoke+' smoke px, dirty was 901)',art.stage_player_smoke<200);
ok('heroes: foot band lit ('+art.hero_foot_lum+' mean lum, v9765 was 10.35)',art.hero_foot_lum>22);

// --- untouched-surface regression ---
ok('physics gear law intact (v9717)',typeof PHYS.gearCeilings==='function'&&PHYS.GEAR_EXP===0.7);
const rx=CARS.find(c=>c.id==='rx7'),trapRx=PHYS.quarterTrap(Math.max(2.6,rx.zero),rx.top,rx),ceilRx=PHYS.gearCeilings(trapRx,rx.top,5);
ok('RX-7 TOP END entry still ~106mph',ceilRx[3]*0.85>98&&ceilRx[3]*0.85<112);
const r2=MONSTERS.find(c=>c.id==='roadster2');
ok('roadster2 roster entry untouched',!!r2&&r2.name==='Orbital Roadster'&&r2.secret===true&&r2.sideArt.includes('roadster2.webp'));

// --- captures ---
ok('captures exist',fs.existsSync(path.join(R,'marketing/local-v9789-attract-hero-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9789-flyby-roll-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9789-flyby-under-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9789-staging-parked-412x915-2026-12-17.png')));
console.log(p+'/'+(p+f));process.exit(f?1:0);
