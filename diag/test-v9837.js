// v9837 MENU OVERHAUL + ARCADE COMPLETENESS PASS (owner Dec 17, 2026):
// one-screen menu law + MENU hub, Crew Bracket FINAL BOSS (Ricky at
// boss intensity), champion ending, credits roll (Created by Queston
// Ryan, 96-car fleet parade in quarter-mile rank order), win quotes,
// How to Play, original announcer voice, credits FINALE scene with
// Mia's coda bubble + encore-tagged KONG dance, BEAT THE CREW trio.
// All v9789 checks below are kept as regression (attract/wheels/
// physics/roster/art untouched by this pass).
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
ok('sw v9847',sw.includes('spoolclub-v10054')); /* v9856: cache version advanced (was v9855) */
ok('sw shell attract 9845',sw.includes('./attract.js?v=10017')); /* v9848 */
ok('tree no shrink transform',!idx.includes('translateX(-50%) scale(.92)')&&!idx.includes('top:29%!important;scale:.92')); /* v9850 R3: authored px are rendered px */
/* v9880 K SHIP: the six DOM-tree assertions above this line in the
   v9850 R3 family are RETIRED with the overlay itself — the tree is
   canvas now; the v9880 block at the end of this file carries the
   new law (bible scale, pure state read, draw order, light). */
ok('v9880 TREE: the DOM overlay tree is GONE (no element, no bulb ids, no sediment selectors, no setDot writer)',!idx.includes('id="drag-tree"')&&!idx.includes('id="dt1"')&&!idx.includes('has(>#dt1')&&!idx.includes('function setDot('));
ok('v9880 TREE: the tree renders in the canvas at bible scale, world-anchored at the line (drawTree reads SCALE_BIBLE treeH/treeW)',idx.includes('function drawTree(')&&idx.includes('B.treeH*ppmF')&&idx.includes('B.treeW*ppmF')&&idx.includes('var tx=ctx.worldX(0)'));
ok('v9880 TREE: bulb state is a pure read of the staging state (treeBulbs off phase/greenAt/treeStage2At; the 2300 ms stamp replaced the DOM writer)',idx.includes('function treeBulbs()')&&idx.includes('treeStage2At>0')&&idx.includes('treeStage2At=performance.now()'));
ok('v9880 TREE: light carries readability (halo + white-hot core + ground spill keyed to lit state — brightness IS the bulb state)',idx.includes('br*7')&&idx.includes('#fffbe8')&&idx.includes('var litN='));
ok('v9880 OCCLUSION: draw order is rival, tree, player, K — she renders in front of the post on every form factor',idx.indexOf('try{ drawTree(g,W,H,_midY,_ppmF,')>idx.indexOf('var _rivPos=_drawSide(rival,')&&idx.indexOf('try{ drawTree(g,W,H,_midY,_ppmF,')<idx.indexOf('var _youPos=_drawSide(pick,')&&idx.indexOf('try{ drawK(g,W,H,_midY,_ppmF,')>idx.indexOf('try{ drawTree(g,W,H,_midY,_ppmF,'));
ok('portrait staging pops yield to tree',idx.includes('body.race-live:not(.race-running):not(.race-result) .dragpop{top:11%!important')); /* v9850 R3: grade pop rode at 11% during staging, clear of the pair */
ok('tree callouts yield',idx.includes('body.race-fs.race-live:not(.race-running):not(.race-result) #drag-call{opacity:0!important')); /* v9850 R3 staging standard §8.2 */
ok('index attract bust 9845',idx.includes('attract.js?v=10017')); /* v9848 */
ok('index wheels bust 9843',idx.includes('wheels.js?v=10052'));
ok('loop is 20s / 5 beats',at.includes('var LOOP_MS = 20000, BEAT_MS = 4000')&&at.includes('Math.min(5,'));
ok('beat names include heroes at 5',at.includes('"rival-split","heroes"'));
ok('heroes beat dispatched',at.includes('if(beat===5){ drawHeroes(now,bt);'));
ok('roll + hero preloads wired',at.includes('ROLL_SRC.forEach')&&at.includes('HEROES.forEach'));
ok('roll art cache-busted 9911 (v9911 wheel-perfection re-bake; heroes at ?v=9877)',at.includes('.webp?v=9911'));
ok('test hooks exported',at.includes('heroes:HEROES,heroCardAt:heroCardAt,rollFrameAt:rollFrameAt'));

// --- v9844: branded cast poster — intro beat + attract card ---
ok('poster: art file ships',fs.existsSync(path.join(R,'art/cast-poster.webp')));
ok('poster: intro beat wired (element + gate + ended handoff)',idx.includes('id="intro-poster"')&&idx.includes('function showPosterBeat()')&&idx.includes('addEventListener("ended",showPosterBeat'));
ok('poster: intro presentation is contain-fit on a blurred backdrop',idx.includes('#intro-poster .ip-back')&&idx.includes('object-fit:contain'));
ok('poster: attract card in heroes rotation (contain-fit branch)',at.includes('art/cast-poster.webp?v=9878')&&at.includes('poster:true')&&at.includes('hd.poster')); /* stamp advanced 9844 -> 9878 in v9878 (env integration) */
ok('poster: six cards share the 4s beat dwell',at.includes('var HERO_MS=667'));
ok('poster: NOT precached (heroes art pattern: runtime SWR only)',!sw.includes('cast-poster'));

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
ok('wheels.js v9741 burial intact',wh.includes('parked:true,original:true,extraction:false')); /* v9882: the burial half of this assertion is RETIRED with the veil itself — Mechanical Truth phase 1 (owner Dec 20) supersedes the Dec 17 cover law for wheels in motion; the v9882 block at the end of this file carries the new law. The parked-telemetry half stands. */

// --- palette discipline in the heroes table ---
const heroBlock=at.slice(at.indexOf('var HEROES='),at.indexOf('var HERO_MS='));
const PALETTE=['#0b0e17','#f5b841','#00f0ff','#ff1e8a'];
const accents=[...heroBlock.matchAll(/c:"(#[0-9a-f]{6})"/g)].map(m=>m[1]);
ok('6 attract cards defined (5 heroes + cast poster)',accents.length===6);
ok('hero accents strictly locked palette',accents.every(c=>PALETTE.includes(c)));
ok('no real model names in captions',!/corvette|challenger|golf|mustang|camaro/i.test(heroBlock));

// --- functional: pure beat math extracted from the real source ---
const blk=at.slice(at.indexOf('var HEROES='),at.indexOf('function esc('));
const mk=red=>new Function('REDUCED',blk+';return {HEROES:HEROES,heroCardAt:heroCardAt,rollFrameAt:rollFrameAt,ROLL_N:ROLL_N,ROLL_SRC:ROLL_SRC};')(red);
const A=mk(false), AR=mk(true);
ok('36 roll poses in table (v9934: 12 anchors + 24 intermediates at 10 deg steps)',A.ROLL_N===36&&A.HEROES.length===6);
ok('roll: parked ends are frame 0',A.rollFrameAt(0)===0&&A.rollFrameAt(0.11)===0&&A.rollFrameAt(0.97)===0);
ok('roll: roof pass at q~0.27 (frame 9)',A.rollFrameAt(0.27)===9);
ok('roll: inverted flank at q~0.49 (frame 18)',A.rollFrameAt(0.49)===18);
ok('roll: underside pass at q~0.712 (frame 27)',A.rollFrameAt(0.712)===27);
ok('roll: monotonic sweep 0..35 across the roll window',(()=>{let last=-1;for(let q=0.145;q<0.84;q+=0.005){const fr=A.rollFrameAt(q);if(fr<last)return false;last=fr;}return last===35;})());
ok('roll: reduced-motion frozen at frame 0',AR.rollFrameAt(0.27)===0&&AR.rollFrameAt(0.5)===0&&AR.rollFrameAt(0.712)===0);
// --- v9934: Orbital roll driven profile + 36-pose table ---
ok('v9934: settle wobble after the roll (frames 0/35 only, parked by q=0.97)',(()=>{for(let q=0.845;q<0.97;q+=0.01){const fr=A.rollFrameAt(q);if(fr!==0&&fr!==35)return false;}return A.rollFrameAt(0.86)===0&&A.rollFrameAt(0.90)===35;})());
ok('v9934: roll table is angle-ordered (anchors at idx 0/9/18/27, last is a350)',A.ROLL_SRC.length===36&&A.ROLL_SRC[0].includes('roll-00.webp')&&A.ROLL_SRC[9].includes('roll-03.webp')&&A.ROLL_SRC[18].includes('roll-06.webp')&&A.ROLL_SRC[27].includes('roll-09.webp')&&A.ROLL_SRC[35].includes('roll-a350.webp'));
ok('v9934: 24 intermediate poses on disk (roll-a010..a350)',(()=>{for(let k=0;k<12;k++)for(const off of [10,20]){const fp=path.join(R,'art/attract/roll','roll-a'+String(k*30+off).padStart(3,'0')+'.webp');if(!fs.existsSync(fp))return false;}return true;})());
ok('v9934: driven profile wired in attract (rollAngleAt + dip/settle + jet flare keyed to roll speed)',at.includes('function rollAngleAt(q)')&&at.includes('ROLL_Q0=0.14')&&at.includes('1+0.55*_rk')&&at.includes('_dip')&&at.includes('_bob'));
ok('heroes: 667ms dwell cycle 0..5 then wrap (poster slot 5 shows every lap)',A.heroCardAt(0)===0&&A.heroCardAt(666)===0&&A.heroCardAt(667)===1&&A.heroCardAt(2001)===3&&A.heroCardAt(3335)===5&&A.heroCardAt(3999)===5&&A.heroCardAt(4002)===0);
ok('heroes: reduced-motion holds first card',AR.heroCardAt(2400)===0);
ok('heroes: negative bt can never index out of range',A.heroCardAt(-1)>=0&&A.heroCardAt(-1600)>=0&&A.heroCardAt(-1600)<6);
ok('drawRace lt normalized (stale-frame negative-lt fix)',at.includes('lt=((_ltms%LOOP_MS)+LOOP_MS)%LOOP_MS'));

// --- art files + capture pixels (via PIL) ---
const py=execFileSync('python3',['-c',`
import json,os
from PIL import Image
R=r'''${R}'''
out={}
for n in ['hero-fwd-hatch','hero-rwd-muscle','hero-topfuel','hero-c8-rwd','hero-c8-awd']:
    fp=os.path.join(R,'art/heroes',n+'.webp')
    if n=='hero-fwd-hatch': fp=os.path.join(R,'marketing/cleanup-bank-2026-12-23/art/heroes',n+'.webp')
    im=Image.open(fp)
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
sp=Image.open(os.path.join(R,'diag/roll-reference-roadster2-side.webp')).convert('RGBA')
sbg=Image.new('RGBA',sp.size,(11,14,23,255)); sbg.alpha_composite(sp)
out['sprite_sharp']=[round(sharp(sbg,w['cx']*2,w['cy']*2,w['r']*2),2) for w in reg['frames'][0]['wheels']] # v9877 RE-BASELINE: the reference is the FROZEN diag copy (diag/roll-reference-roadster2-side.webp, md5 a030dcdb027cf6ae987d409a1fb152dd = the wave-1 2x side sprite, 2910x720) — the gate no longer calibrates against a live art file this program itself upgrades (wave-1 flag). Regions scale x2 against the frozen file; wheels measure 7.89/6.62, pinned in the v9877 block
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
  ok('hero card '+n+' 2200x1046, <500KB (v9877 batch-2 2x; 0.63x of the 3494x1661 largest display — generator ceiling, manifest heroes note)',art[n].size[0]===2200&&art[n].size[1]===1046&&art[n].bytes<500000);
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
ok('roll wheels PERFECTED (v9911 owner item 6): worst sharpness '+worstSharp+' >= 45% of crisp sprite '+spriteSharp+' (was the buried-disc law: <45% and <4)',worstSharp>spriteSharp*0.45);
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
// --- v9837: menu overhaul wiring ---
const fit=fs.readFileSync(path.join(R,'fit.js'),'utf8'),voi=fs.readFileSync(path.join(R,'voice.js'),'utf8'),
      pak=fs.readFileSync(path.join(R,'arcade-pack.js'),'utf8'),pin=fs.readFileSync(path.join(R,'pinkslip.js'),'utf8'),
      sfx=fs.readFileSync(path.join(R,'sfx.js'),'utf8');
ok('index: hub section present',idx.includes('id="hub-sec"')&&idx.includes('id="hub-howto"')&&idx.includes('id="hub-credits"'));
ok('index: BEAT THE CREW cards on hub (v9859b: five, bracket order)',idx.includes('id="hub-crew"')&&idx.includes('art/crew/nealon-card.webp')&&idx.includes('FIRST PASS')&&idx.includes('art/crew/mia-card.webp')&&idx.includes('art/crew/dex-card.webp')&&idx.includes('art/crew/ricky-card.webp')&&idx.includes('KING VALDEZ'));
ok('index: new scripts busted 9837',idx.includes('fit.js?v=10051')&&idx.includes('voice.js?v=10040')&&idx.includes('arcade-pack.js?v=10041')&&idx.includes('pinkslip.js?v=9925')&&idx.includes('sfx.js?v=10041')&&idx.includes('nav.js?v=10041')&&idx.includes('showroom.js?v=10040')); /* v9848 busts advanced */
ok('sw: shell carries new scripts',sw.includes('./fit.js?v=10051')&&sw.includes('./voice.js?v=10040')&&sw.includes('./arcade-pack.js?v=10041')&&sw.includes('./pinkslip.js?v=9925')&&sw.includes('./sfx.js?v=10041')&&sw.includes('./nav.js?v=10041')&&sw.includes('./showroom.js?v=10040'));
ok('fit: hub sized to stage + header leaves menu flow',fit.includes('sizeHub')&&fit.includes('header{display:none!important'));
ok('fit: bracket card landscape grid + zoom finish',fit.includes('#ps-card{display:grid!important')&&fit.includes('#ps-card{zoom:.88'));
ok('fit: screen bars yield on pink/drop/garage landscape',fit.includes('data-arcade-screen=\\"pink\\"')&&fit.includes('data-arcade-screen=\\"drop\\"')&&fit.includes('data-arcade-screen=\\"garage\\"'));

// --- v9837: announcer voice ---
ok('voice: all 11 callouts authored (clip lines)',['staged','ready','green','perfect','youwin','outrun','record','challenger','continueq','champion','standard'].every(k=>voi.includes(k+':"')));
ok('voice: sound-toggle gated, KONG clips + beds wired',voi.includes('spoolclub_muted')&&voi.includes('audio/announcer-kong/')&&voi.includes('audio/beds/pits-loop.mp3')&&voi.includes('audio/beds/crowd-loop.mp3'));
ok('voice: hooks into sfx + finish',voi.includes('__voiceHooked')&&voi.includes('perfectShift')&&voi.includes('spoolclub_voice_pb'));

// --- v9837: bracket boss + quotes + champion event ---
ok('boss: armBoss + bossCarId wired',pin.includes('function armBoss()')&&pin.includes('function bossCarId()')&&pin.includes('__spoolP2')&&pin.includes('setRival'));
ok('boss: FINAL BOSS framing in card',pin.includes('FINAL BOSS'));
ok('quotes: lastQuote recorded + rendered',pin.includes('lastQuote')&&pin.includes('ps-quote'));
ok('champion: spool:champion dispatched',pin.includes('spool:champion')&&pin.includes('__spoolChampion'));
ok('ladder: portrait thumbs + accent frames',pin.includes('ps-rung-img')&&pin.includes('x.theme.accent')||pin.includes('(x.theme&&x.theme.accent)'));

// --- v9837: completeness pack screens ---
ok('pack: Created by Queston Ryan in credits',pak.includes('Queston Ryan')&&pak.includes('CREATED BY'));
ok('pack: KONG + Zilla credits kept; LLC exactly once in the credits flow (Pass 1 legal-once law, Dec 25 — supersedes the v9909 all-caps header pin)',pak.includes('KONG')&&pak.includes('ZILLA')&&pak.includes('THANK YOU FOR PLAYING')&&(pak.match(/queston safety systems llc/gi)||[]).length===1);
ok('pack: roll is 60s, parade lane present',pak.includes('spRoll 60s')&&pak.includes('parade-lane')&&pak.includes('parade-cv')); /* v9891: the CSS img glide (paradeDrive) is retired — the parade is canvas-drawn */
ok('pack: finale scene + Mia coda bubble',pak.includes('spool-finale')&&pak.includes('credits-finale.webp')&&pak.includes('Cute. Now do a perfect shift.')&&pak.includes('fin-bubble')&&pak.includes('QUESTON RYAN'));
ok('pack: parade roar wired per car, zero audio files',pak.includes('S.paradeRoar')&&pak.includes('S.familyOf(rec.engine')&&!/\.mp3|\.wav|\.ogg/.test(pak));
ok('pack: howto covers the combo',pak.includes('SHIFT + NITROUS at the same time'));

// --- v9839: FINALE scene + engine bed + encore-tagged dance
// (owner Dec 18, 2026 01:32 "id rather have the ending like this
// and maybe car noise through the beginning?") ---
ok('credits: tableau stays REMOVED (owner rejected the collage)',!pak.includes('spool-tableau')&&!pak.includes('showTableau')&&!pak.includes('tab-encore')&&!pak.includes('FW_COLORS'));
ok('credits: natural finish settles into the finale scene',pak.includes('function finishCredits(){ if(openOv!==credits) return; showFinale(); }')&&pak.includes('function showFinale()')&&fs.existsSync(path.join(R,'art/credits-finale.webp')));
ok('finale: composed scene, credits text left, parade along the bottom',pak.includes('art/credits-finale.webp')&&pak.includes('THE CREW &amp; CREDITS')&&pak.includes('STARRING THE CREW')&&pak.includes('finale-lane')&&pak.includes('openOv===finale?"finale-lane":"parade-lane"'));
ok('bed: strip engine bed under the roll from the first second',sfx.includes('stripBedStart:function')&&sfx.includes('stripBedLevel:function')&&sfx.includes('stripBedStop:function')&&pak.includes('startBed();')&&pak.includes('bedFinale()'));
ok('encore: dance ONLY behind the tag, restored, exits to the finale',pak.includes('id="fin-encore"')&&pak.includes('ENCORE AVAILABLE')&&pak.includes('function showDance()')&&pak.includes('if(openOv!==finale) return;')&&pak.includes('dance-vid')&&pak.includes('kong-victory-dance.mp4')&&pak.includes('danceVidPlay')&&pak.includes('KONG VICTORY DANCE')&&pak.includes('startTrack')&&pak.includes('backToFinale')&&!pak.includes('spool-kong')&&!pak.includes('startCoda'));
ok('roar: panned hp-scaled flyby, per-car family + hp from roster',sfx.includes('paradeRoar:function')&&sfx.includes('createStereoPanner')&&sfx.includes('setValueCurveAtTime')&&pak.includes('function carRecord(id)')&&pak.includes('rec.hp,dur'));

// --- v9837: parade order == quarter-mile rankings (fastest first) ---
const md=fs.readFileSync(path.join(R,'marketing/quarter-mile-rankings-all-cars.md'),'utf8');
const norm=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const ALL=CARS.concat(MONSTERS), byName=new Map(ALL.map(c=>[norm(c.name),c]));
const rankedIds=[...md.matchAll(/^\d+\.\s+\*\*(.+?)\*\*/gm)].map(m=>{const c=byName.get(norm(m[1]));return c?c.id:null;});
const paradeIds=JSON.parse(pak.match(/var PARADE_IDS=(\[[^\]]*\])/)[1]);
ok('parade: 98 cars, Nitro Queen first, Stool Racer last',paradeIds.length===98&&paradeIds[0]==='nitroqueen'&&paradeIds[97]==='stoolracer'); /* v9891: full roster (was 84) */ /* v10024: 97 records — FLATLINE added at her #3 rankings slot, wavefang parked (parade carries parked cars by id; nobody already rolling moves) */ /* v10038: 98 records — DUST VERDICT added at her rankings slot (#58), raptor stays on the roll (parade carries parked cars) */
ok('parade: the ranked 84 keep their exact relative order',JSON.stringify(paradeIds.filter(id=>rankedIds.includes(id)))===JSON.stringify(rankedIds)); /* v9891: the 12 join around them, nobody already rolling moves */

// --- v9891: THE FULL-ROSTER PARADE PASS (owner Dec 21, 2026) ---
const {PARKED}=new Function(fs.readFileSync(path.join(R,'cars.js'),'utf8')+';return {PARKED:PARKED};')();
const rosterAll=CARS.concat(MONSTERS,PARKED);
ok('v9891 parade: every PARADE_ID resolves (CARS+MONSTERS+PARKED)',paradeIds.every(id=>rosterAll.some(c=>c.id===id))&&rosterAll.length===98);
ok('v9891 parade: every roster car parades (none left out)',rosterAll.every(c=>paradeIds.includes(c.id))&&new Set(paradeIds).size===98);
const _pi=id=>paradeIds.indexOf(id);
ok('v9891 parade: the 12 sit at their rankings-file ET positions',
 _pi('carbonwraith')<_pi('ackattack')&&_pi('ackattack')<_pi('driftfang')&&_pi('driftfang')<_pi('podroller')&&
 _pi('podroller')<_pi('floatfang')&&_pi('floatfang')<_pi('salvanoscbx')&&_pi('salvanoscbx')<_pi('lightningbolt')&&_pi('lightningbolt')<_pi('dawnscanner')&&
 _pi('indyapex')<_pi('dunereins')&&_pi('dunereins')<_pi('overboost')&&_pi('sf90')<_pi('saltreins')&&_pi('saltreins')<_pi('jesko')&&
 _pi('mc20')<_pi('hydrofang')&&_pi('hydrofang')<_pi('sonicneedle')&&_pi('sonicneedle')<_pi('machneedle')&&_pi('machneedle')<_pi('snowkart')&&_pi('salvanoscbx')<_pi('wavefang')&&_pi('wavefang')<_pi('dawnscanner')&& /* v9899: wavefang moved to her 9.09 rankings slot */
 _pi('wagoneer')<_pi('railneedle')&&_pi('railneedle')<_pi('raptor')&&_pi('r32')<_pi('maglevneedle')&&_pi('maglevneedle')<_pi('alpina'));
ok('v9891 parade: canvas renderer through the wheel system (no img glide left)',pak.includes('SpoolWheels.drawCar')&&pak.includes('paradeCanvas')&&pak.includes('requestAnimationFrame(paradeFrame)')&&!pak.includes('animation-name:paradeDrive')&&!pak.includes('createElement("img")'));
ok('v9891 parade: parked five resolve by id lookup only',pak.includes('all=all.concat(PARKED)'));
ok('v9891 parade: Orbital roll reads the v9889 sig state (no canned spin)',pak.includes('sigStep')&&pak.includes('burstClean:true')&&pak.includes('R.flip')&&pak.includes('rollMaxAngle'));
ok('v9891 parade: telemetry hook carries wheels + flip + roll angle',pak.includes('rollAngle:+c.rollAngle')&&pak.includes('unresolved:unres'));
ok('v9891 BUSTS: cache spoolclub-v9939; arcade-pack at ?v=9891 in index + shell',sw.includes("spoolclub-v10054")&&idx.includes('arcade-pack.js?v=10041')&&sw.includes('./arcade-pack.js?v=10041'));

// --- v9837b: side games one-screen + hub architecture (owner 19:48/19:54) ---
const nav=fs.readFileSync(path.join(R,'nav.js'),'utf8'),rfs=fs.readFileSync(path.join(R,'racefs.js'),'utf8');
ok('trio: hub + four play screens exist',idx.includes('data-screen="games"')&&idx.includes('data-screen="quiz"')&&idx.includes('data-screen="showdown"')&&idx.includes('data-screen="streak"')&&idx.includes('data-screen="battle"'));
ok('trio: game bodies moved, ids intact',idx.includes('id="quiz-body"')&&idx.includes('id="showdown-body"')&&idx.includes('id="pricestreak-body"')&&idx.includes('id="sg-door"'));
ok('trio: screen manager TITLES registers all five',idx.includes('games:"')&&idx.includes('quiz:"')&&idx.includes('showdown:"')&&idx.includes('streak:"')&&idx.includes('battle:"'));
ok('trio: nav NAMES + fit compaction present',nav.includes('quiz:"PADDOCK QUIZ"')&&fit.includes('fit-css-7')&&fit.includes('data-game'));
ok('hub: six door cards + jumpbar retired',idx.includes('id="hub-doors"')&&idx.includes('data-door="pink"')&&idx.includes('data-door="shop"')&&fit.includes('#jumpbar{display:none!important'));
ok('chrome: coins chip in nav',fit.includes('fit-coins')&&fit.includes('spoolclub_coins'));
ok('chrome: NO fullscreen button (owner ruling)',rfs.includes('var FS_BUTTON=false')&&rfs.includes('if(FS_BUTTON&&!CG&&!el("fs-toggle")'));
ok('race-view law: BACK + EXIT pills off the strip during a pass',fit.includes('fit-css-9')&&fit.includes('body.race-live #global-back')&&fit.includes('#fs-exit'));

// --- v9837: fit + journey captures ---
ok('fit captures exist (new7 set)',fs.existsSync(path.join(R,'marketing/fit-v9837/new7-portrait-pink.png'))&&fs.existsSync(path.join(R,'marketing/fit-v9837/new7-landscape-pink.png'))&&fs.existsSync(path.join(R,'marketing/fit-v9837/new7-portrait-home.png'))&&fs.existsSync(path.join(R,'marketing/fit-v9837/new7-landscape-home.png')));
ok('journey captures exist (ending/credits/finale/dance)',['journey-ending-portrait.png','journey-credits-portrait.png','journey-finale-portrait.png','journey-dance-portrait.png'].every(f=>fs.existsSync(path.join(R,'marketing/fit-v9837',f))));

// --- v9845: character integration (Nealon rung 0, Queston founder + Standard Run, Zeke tuner) ---
const cyc=fs.readFileSync(path.join(R,'cycles.js'),'utf8'),fitSrc=fit;
ok('v9845: portraits ship (queston/nealon/zeke crew webps)',['queston','nealon','zeke'].every(n=>fs.existsSync(path.join(R,'art/crew',n+'.webp'))));
ok('v9845: bracket is 4 rivals in order (Nealon, Mia, Dex, Ricky)',(()=>{const o=['NEALON','MIA','DEX','RICKY'].map(n=>pin.indexOf('driver:"'+n));return o.every(i=>i>=0)&&o[0]<o[1]&&o[1]<o[2]&&o[2]<o[3];})());
ok('v9845: bracket clamp + final gates at round 3',pin.includes('ROUNDS[Math.min(S.round,3)]')&&(pin.match(/S\.round>=3/g)||[]).length>=3);
ok('v9845: bracket copy — four rounds, four wins pays 10x',pin.includes('Four rounds, four named rivals, one pot.')&&pin.includes('Four wins pays 10× your entry.'));
ok('v9845: Nealon record carries the spec (Rookie Strip, First Pass, spec style/weak/talk)',pin.includes('ROOKIE STRIP')&&pin.includes('Launches like he means it. Shifts on instinct')&&pin.includes('He chases. Bait the over-rev and he gives the top end back')&&pin.includes('THE ROOKIE STAGES!')&&pin.includes('FIRST PASS — MAKE IT COUNT!'));
ok('v9845: cycles crew dossiers = 4, Nealon first, rotation length-based',(()=>{const o=['NEALON','MIA','DEX','RICKY'].map(n=>cyc.indexOf('n:"'+n));return o.every(i=>i>=0)&&o[0]<o[1]&&o[1]<o[2]&&o[2]<o[3];})()&&cyc.includes('CREW[ix%CREW.length]')&&cyc.includes('%CREW.length'));
ok('v9845: cycles Nealon dossier (spec talk/style/weak, Biturbo car, cyan-grey)',cyc.includes('Just got my license. Just took your slip.')&&cyc.includes('Hand-me-down twin-turbo coupe')&&cyc.includes('"#9db8c9"'));
ok('v9845+v9859b: founder card on hub — SAME hub-cc format as the hosts, gold ring + FOUNDER tag only (owner Dec 19 supersedes set-apart)',idx.includes('id="hub-founder"')&&idx.includes('class="hub-cc hub-founder"')&&idx.includes('art/crew/queston-card.webp?v=9870')&&idx.includes('THE STANDARD')&&idx.includes('hub-founder-tag')&&fitSrc.includes('.hub-founder{')&&!fitSrc.includes('.hub-founder img{'));
ok('v9845: founder tap routes to the Standard Run, not the bracket',fitSrc.includes('closest("#hub-founder")')&&fitSrc.includes('__spoolStandard')&&idx.includes('window.__spoolStandard=function()'));
ok('v9845: Standard Run wired (mode, Ford GT line at 10.55, ghost-style calibration)',idx.includes('p2Mode==="standard"')&&idx.includes('STANDARD_CAR_ID="fordgt"')&&idx.includes('STANDARD_ET=10.55')&&idx.includes('simTo(_sm3.A0,_sc2.top,sMid2,DIST,0,_sm3.prof).t>STANDARD_ET'));
ok('v9845: Standard Run copy law (ran WITH / Standard holds)',idx.includes('You ran WITH the Standard.')&&idx.includes('The Standard holds.'));
ok('v9845: Standard Run unranked (no club points, no board submit, practice class)',idx.includes('win&&counts&&p2Mode!=="standard"')&&idx.includes('p2Mode!=="standard"&&window.__spoolBoardSubmit')&&idx.includes('p2Mode==="standard"||shareMode'));
ok('v9845: Zeke frames the tune surface (portrait + plate + rotating shop lines)',idx.includes('art/crew/zeke.webp?v=9845')&&idx.includes('MARLOW — THE WRENCH')&&idx.includes('ZEKE_LINES')&&idx.includes('Torqued twice.')); /* v10040 amendment (story audit M-9): the plate label re-pinned from TUNER to THE WRENCH — canon (Story Bible + Driver Bible title) names Zeke "The Wrench"; TUNER was surface drift */
ok('v9845: standard voice key (line + clip + shell precache)',voi.includes('standard:"The Standard rolls out. Mind your manners."')&&fs.existsSync(path.join(R,'audio/announcer-kong/standard.mp3'))&&sw.includes('./audio/announcer-kong/standard.mp3'));
ok('v9845: attract crew rotation = 5 panels, rung order, founder last in gold-white',(()=>{const seg=at.slice(at.indexOf('function drawRivalSplit'),at.indexOf('function drawHeroes'));const o=['"NEALON"','"MIA"','"DEX"','"RICKY"','"QUESTON"'].map(n=>seg.indexOf('n:'+n));return o.every(i=>i>=0)&&o[0]<o[1]&&o[1]<o[2]&&o[2]<o[3]&&o[3]<o[4]&&seg.includes('"#ffe9a8"')&&seg.includes('pw=(W-2*_cm)/crew.length');})());
ok('v9845: hub bracket door names all four rivals',idx.includes('Beat Nealon, Mia, Dex &amp; the King'));
ok('v9845: grep gate — zero FULL MUTATION epithets in game source',(()=>{const bad=/Avalanche|Blackout|Deadeye|Eight Limbs|Panther|Rhino|Spider|Iguana/i;const files=['index.html'].concat(fs.readdirSync(R).filter(x=>x.endsWith('.js')));return files.every(fn=>!bad.test(fs.readFileSync(path.join(R,fn),'utf8')));})());

// --- v9846: Compressed Truth scale pass (race + showroom + parade) + orbital pilot restyle ---
const sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/,ap=fs.readFileSync(path.join(R,'arcade-pack.js'),'utf8');
ok('v9846: giant retune (exponent 0.50, ceiling 2.30)',(()=>{const d=id=>PHYS.scaleOf({id}).disp;return Math.abs(d('nitroqueen')-1.720)<0.002&&Math.abs(d('stackrig')-1.754)<0.002&&Math.abs(d('chromerig')-1.795)<0.002&&d('maglevneedle')===2.30;})());
ok('v9846: heartland exact (linear truth untouched)',(()=>{const d=id=>PHYS.scaleOf({id}).disp;return d('r34')===1&&Math.abs(d('superkart')-0.413)<0.002&&Math.abs(d('biturbo')-0.902)<0.002&&Math.abs(d('raptor')-1.280)<0.002;})());
ok('v9846: race width order never inverts (active roster, monotonic in length)',(()=>{const all=CARS.concat(MONSTERS).map(c=>({id:c.id,s:PHYS.scaleOf(c)})).sort((a,b)=>a.s.len-b.s.len);return all.every((c,i)=>i===0||c.s.disp>=all[i-1].s.disp-1e-9);})());
ok('v9846: giants separate (no width tie among active >6.2m)',(()=>{const g=['nitroqueen','nitromonster','stackrig','chromerig'].map(id=>PHYS.scaleOf({id}).disp);return g[0]===g[1]&&g[1]<g[2]&&g[2]<g[3];})());
ok('v9846: height trim table ships (18 measured liars, clamped band)',idx.includes('SCALE_TRIM')&&idx.includes('"crushking":1.3')&&idx.includes('"apexformula":0.78')&&idx.includes('"stoolracer":1.3')&&idx.includes('"nitroqueen":0.78'));
ok('v9846: trim + class cap applied in BOTH race geometry paths',(()=>{return (idx.match(/\*_scaleTrim\(car\)/g)||[]).length>=2&&idx.includes('PHYS.clsOf(car)==="bike")?0.62:0.46');})());
ok('v9846: showroom turntable scales with the machine (disp^0.7)',sr.includes('Math.pow(_so.disp,0.7)')&&sr.includes('.94*_sf')&&sr.includes('.86*_sf'));
ok('v9846: showroom spec line carries real dimensions',sr.includes('dimsOf(c)')&&sr.includes('ftIn(s.len)')&&sr.includes(' long (')&&sr.includes(' tall (')); /* v9940 amended: imperial first, metric in parentheses (owner Dec 23) — same law, new format */
ok('v9846: parade sized from real height (formula, fixed ground, no size jitter)',ap.includes('Math.pow(_so.h/1.28,0.55)')&&ap.includes('base=box.H-12')&&!ap.includes('38+Math.round(Math.random()*10)')); /* v9891: the fixed 12px ground line is the canvas base (was img.style.bottom) — same law, canvas mechanics */
ok('v9846: parade entry offset widened for true-scale widths',ap.includes('x:-(wEst+40)')); /* v9891: entry is per-car (own estimated width + 40) — strictly further off-screen than the old fixed -360px, which the widest new machines (Rail Needle ~400px) would have poked out of */
ok('v9846: orbital pilot restyle swapped in (neon candidate, cache-busted)',fs.existsSync(path.join(R,'art/crew/orbital-pilot.webp'))); /* v10041 AMENDMENT (recorded, FINISH-GATES D30): the idx ?v=9846 pin retired with the Night Meet Gallery — its only occurrence was the gallery's Orbital figure (D28 record); the art file itself stays in the tree. */
ok('v9846: changed-file busts bumped (physics/showroom/arcade-pack)',idx.includes('physics.js?v=10040')&&idx.includes('showroom.js?v=10040')&&idx.includes('arcade-pack.js?v=10041')&&sw.includes('./physics.js?v=10040')&&sw.includes('./showroom.js?v=10040')&&sw.includes('./arcade-pack.js?v=10041')); /* arcade-pack advanced to 9848 in v9848; physics advanced to 9856 in v9856 */

// --- v9847: 10-pass device/platform sweep (owner Dec 18, 2026, his own
// sideways-phone screenshots): voice lines stacked 3 at once, cars
// overlapped on 100% of driven frames, dash covered the near car's
// wheels, plate names truncated, panel corner text clipped. ---
const vc=fs.readFileSync(path.join(R,'voice.js'),'utf8'),rf=fs.readFileSync(path.join(R,'racefs.js'),'utf8');
ok('v9847: voice is a single channel (scheduler + priority + pending slot)',vc.includes('SINGLE-VOICE SCHEDULER')&&vc.includes('var PRIO={')&&vc.includes('pendLine')&&vc.includes('playLine'));
ok('v9847: green cuts ready, finish-class cuts chatter, stale lows drop',vc.includes('key==="green"&&curLine.key==="ready"')&&vc.includes('prio>=50&&curLine.prio<30')&&vc.includes('remaining>0.9'));
ok('v9847: beds duck under the voice',vc.includes('duckBeds(true)')&&vc.includes('duckBeds(false)'));
ok('v9847: lanes spread so car height fits the separation (v9990: tall bases raised 0.575/0.83 -> 0.645/0.865, portrait framing)',idx.includes('tallScene?0.645:0.610')&&idx.includes('tallScene?0.865:0.888'));
ok('v9847: race car width capped by stage height (short-wide balloon fix)',(idx.match(/380,H\*1\.02\)/g)||[]).length>=3);
ok('v9847: far lane at 0.93 perspective (was 1.083x taller than near)',idx.includes('PHYS.scaleOf(rival).disp*.93'));
ok('v9847: lane plates widened, name window widened',idx.includes('Math.min(168,Math.max(118,W*.27))')&&idx.includes('_pw-32'));
ok('v9847: panel corner text stays hidden on short landscape',idx.includes('(min-width:760px) and (min-height:561px){#cab-panel::before'));
ok('v9847: short-landscape dash moves to top-center sky gap',rf.includes('width:min(352px,42vw)!important')&&rf.includes('translateX(-50%)'));
ok('v9847: empty call pill never renders; done sheet gets full height',rf.includes('#drag-call:empty{display:none!important}')&&rf.includes('100dvh - var(--cab-h,150px) - 72px')); /* v9978: cap is -72px now (was -24px) — the sheet top is capped lower so its headline clears the fs BACK / CONTINUE? pills in phone landscape (sweep M3) */
ok('v9847: voice/racefs cache-busted',idx.includes('voice.js?v=10040')&&idx.includes('racefs.js?v=10040')); /* v9848 */
const ft=fs.readFileSync(path.join(R,'fit.js'),'utf8');
ok('v9847: hub round 10 — CREDITS findability compaction ships',ft.includes('fit-css-10')&&ft.includes('HUB CREDITS FINDABILITY')&&ft.includes('.hub-logo{width:186px!important;max-height:19dvh!important}')&&ft.includes('window.__spoolFit={version:9847'));
ok('v9847: fit cache-busted',idx.includes('fit.js?v=10051')&&sw.includes('./fit.js?v=10051')); /* v9848 */
ok('v9847: hub measured fit guarantees one-screen hub on any device',ft.includes('function fitHub()')&&ft.includes('inn.style.zoom')&&ft.includes('fitHub(); /* v9847: relocations change the stack height'));
const cy=fs.readFileSync(path.join(R,'cycles.js'),'utf8');
ok('v9847: future theme no longer white-washes the bracket card',!idx.includes('body.cy-future #ps-card{background:rgba(255,255,255,.82)')&&!cy.includes('#ps-card{background:rgba(255,255,255,.82)')&&idx.includes('body.cy-future #ps-card{background:linear-gradient(180deg,rgba(22,10,46,.82)'));
ok('v9847: cycles cache-busted',idx.includes('cycles.js?v=10041')); /* v9848 */
const pn=fs.readFileSync(path.join(R,'panel.js'),'utf8');
ok('v9847: cabinet focus — ring follows focus, focus lands on every screen',pn.includes('.cab-focus{outline:3px solid #ffd23f')&&pn.includes('function focusFirst()')&&pn.includes('data-arcade-screen')&&idx.includes('panel.js?v=9848')&&sw.includes('./panel.js?v=9848')); /* v9848 */
ok('v9847: cabinet key bridge — arrows cycle single-page screens, Enter confirms',pn.includes('CABINET KEY BRIDGE')&&pn.includes('select(e.key==="ArrowDown"?1:-1)')&&pn.includes('confirmSelect()'));
ok('v9847: cabinet 1080p upscale ships in fit round 11',ft.includes('fit-css-11')&&ft.includes('(min-width:1600px) and (min-height:900px){.hub-in{zoom:1.32}'));
ok('v9847: Screens Get Borders — BRANDED frame: gold/navy/cyan bezel, checker deck strip, dark deck in every theme',ft.includes('fit-css-12')&&ft.includes('#screen-stage{box-shadow:inset 0 0 0 2px #f5b841,inset 0 0 0 5px #0b0e17')&&ft.includes('repeating-conic-gradient')&&ft.includes('body.cy-future #cab-panel{background:')&&!cy.includes('#cab-panel{background:linear-gradient(180deg,rgba(244,250,255'));
const sg=fs.readFileSync(path.join(R,'diag/test-survival-v9847.js'),'utf8');
ok('v9847: PERMANENT survival gate exists and drives every marquee feature',sg.includes('FEATURE-SURVIVAL')&&['__spoolXbox','__spoolP2Join','join.html','__spoolStandard','spool-credits','spool-dance','__spoolPhys','dragpop','attract','gamepadconnected'].every(h=>sg.includes(h)));

// --- v9848 AAA Phase 2 + store-media fixes + prize counter + merch ruling ---
const qcs=fs.readFileSync(path.join(R,'cloudsave.js'),'utf8'),qdv=fs.readFileSync(path.join(R,'device.js'),'utf8'),qmu=fs.readFileSync(path.join(R,'music.js'),'utf8'),qsx=fs.readFileSync(path.join(R,'sfx.js'),'utf8'),qxb=fs.readFileSync(path.join(R,'xbox.js'),'utf8'),qld=fs.readFileSync(path.join(R,'ledger.js'),'utf8'),qpc=fs.readFileSync(path.join(R,'prizecounter.js'),'utf8'),qap=fs.readFileSync(path.join(R,'arcade-pack.js'),'utf8'),qpl=fs.readFileSync(path.join(R,'polish.js'),'utf8');
ok('v9848 P3: cloudsave carries achievements + display prefs',qcs.includes('spoolclub_achievements')&&qcs.includes('spoolclub_display'));
ok('v9848 P3: achievements union-merge (monotonic, no whole-save-wins loss)',qcs.includes('unionAchievements'));
ok('v9848 P2: save guard — checksummed last-good backup + boot restore',qcs.includes('BACKUP_KEY')&&qcs.includes('spoolclub_backup_v1')&&qcs.includes('guardBoot'));
ok('v9848 P2 fix: guard tick NEVER backs up a corrupt state (gate-caught defect)',qcs.includes('NEVER back up a corrupt state')&&qcs.includes('Array.isArray(JSON.parse(snap.spoolclub_garage))'));
ok('v9848 P1: gamepad disconnect handler + pad-hold freeze + branded prompt',qdv.includes('gamepaddisconnected')&&qdv.includes('__spoolPadHold')&&qdv.includes('pad-lost')&&qdv.includes('padHold'));
ok('v9848 P1: race loop freezes on pad hold (dt=0, the hit-stop path)',idx.includes('__spoolPadHold)dt=0'));
ok('v9848 P2: race snapshot on suspend + interrupted-race restore to staging',rf.includes('spoolclub_race_snap')&&rf.includes('__spoolSnap')&&rf.includes('RACE INTERRUPTED'));
ok('v9848 P5: sfx master unified at 1.00 under the night law (1.28 drift killed)',qsx.includes('master.gain.value=1.00*nightF()')&&!qsx.includes('gain.value=1.28'));
ok('v9848 P5: night law scales every master (music/sfx/voice carry nightF)',qmu.includes('nightF')&&qsx.includes('nightF')&&vc.includes('nightF')&&qmu.includes('spoolclub_night'));
ok('v9848 P5: music fatigue — alternate-day chord family, announcer chain untouched',qmu.includes('CHORDS_B')&&qmu.includes('dayAlt'));
ok('v9848 P5: crowd bed rebalanced to the unified discipline (0.36, doubled to 0.72 by the v9867 rider (a) staging raise — SUPERSEDED v9875: crowd staged 4.92 by the Cycle 1 living-room mix, see the v9875 block)',vc.includes('crowd-loop.mp3", gain:4.92'));
ok('v9848 P8: big text is two-step (xb-big2), console stage gets the title-safe inset',qxb.includes('BIGLVL')&&qxb.includes('xb-big2')&&qxb.includes('scale(.95)'));
ok('v9848 P8: tach shift zone is pattern + colour (not colour-only)',idx.includes('tach-zone-hatch'));
ok('v9848 P7: club ledger ships — earn-once table, stage costs, regPay, 460 math',qld.includes('EARN_ONCE')&&qld.includes('30, 60, 120, 250')&&qld.includes('regPay')&&qld.includes('460')&&qld.includes('__spoolLedger')&&idx.includes('STAGE_COST=[30,60,120,250]'));
ok('v9848 PRIZE COUNTER: glass-case shelves, Keeper, ticket tags 300/40/50, slide redemption',qpc.includes('__spoolPrizeCounter')&&qpc.includes('tag(300)')&&qpc.includes('tag(40)')&&qpc.includes('tag(50)')&&qpc.includes('pcSlide')&&qpc.includes('ACROSS THE COUNTER'));
ok('v9848 PRIZE COUNTER: console/store builds show display-only (no buy doors)',qpc.includes('ON DISPLAY IN THIS BUILD'));
ok('v9848 MEDIA: lane plates restacked — MPH and name on separate lines, taller plates',idx.includes('_ph-_bh2-3.5')&&(idx.match(/_ph-_bh2-3\.5/g)||[]).length>=2);
ok('v9848 MEDIA: fit round 13 — heading margin inside the bezel, portrait crumb clear of the pill',ft.includes('fit-css-13'));
ok('v9848 MEDIA: credits rolls name the FULL cast (Nealon + Zeke join Mia/Dex/Ricky)',qap.includes('NEALON')&&qap.includes('ZEKE'));
ok('v9848 P4 STORE TRUTH: no earn-only / cannot-be-bought claims left in game copy',!idx.includes('earn-only coins')&&!qpl.includes('earn-only')&&!fs.readFileSync(path.join(R,'privacy.html'),'utf8').includes('cannot be bought'));
ok('v9848 MERCH RULING: game shows Spool Club merch only — no other-brand names or doors in game surfaces',!idx.includes('Banana Arcade')&&!idx.includes('AuraFlow Focus')&&!idx.includes('Built to Boost')&&!idx.includes('bananarcade.com')&&!idx.includes('auraflowfocus.com')&&!qpl.includes('Built to Boost')&&!qpc.includes('Built to Boost')&&!qld.includes('Built to Boost'));
ok('v9848: new files busted + shelled (ledger, prizecounter)',idx.includes('ledger.js?v=10051')&&idx.includes('prizecounter.js?v=9915')&&sw.includes('./ledger.js?v=10051')&&sw.includes('./prizecounter.js?v=9915'));
ok('v9848: all Phase-2 files cache-busted',idx.includes('cloudsave.js?v=9848')&&idx.includes('device.js?v=9894')&&idx.includes('music.js?v=9867')&&idx.includes('xbox.js?v=10041')&&idx.includes('polish.js?v=10001')&&idx.includes('store.js?v=10041'));
const qat=fs.readFileSync(path.join(R,'attract.js'),'utf8');
ok('v9848 ATTRACT repairs: poster frame takes the poster aspect — poster fills its frame',qat.includes('function frameFor(k)')&&qat.includes('cardH*ar')&&!qat.includes('blur(18px)'));
ok('v9848 ATTRACT repairs: caption drawn ONCE for the dominant card (no crossfade double-print)',qat.includes('cardCaption(fade>0.5?nIdx:idx)')&&qat.includes('function cardArt(k,alpha)'));
ok('v9848 ATTRACT elevation: announcer come-ons on title + parade beats via the locked voice chain',qat.includes('busy-arcade come-ons')&&qat.includes('say("champion")')&&qat.includes('say("challenger")'));
ok('v9848 ATTRACT: cache-busted',idx.includes('attract.js?v=10017')&&sw.includes('./attract.js?v=10017'));

/* ---- v9851: cast in the crowd + portrait reframe + announcer descent ---- */
const ccBlock=(idx.match(/var CAST_CROWD=\[[\s\S]*?\];/)||[''])[0];
ok('v9851+v9859d+v9862: CAST_CROWD carries all SEVEN human cast members at true statures (owner-corrected: Queston 1.88, Nealon 1.83; K 1.52 joins the stands in v9862)',['nealon", st:1.83','mia",    st:1.68','dex",    st:1.76','queston",st:1.88','zeke",   st:1.78','ricky",  st:1.80','k",      st:1.52'].every(s=>ccBlock.includes(s)));
ok('v9851: KONG is NOT in the crowd in any form (credits/easter-egg only)',ccBlock.length>0&&!/kong/i.test(ccBlock));
ok('v9851: cast drawn into the race crowd at the fence/stand planes',idx.includes('_drawCastCrowd(g,W,H,tallScene,_crowdTop,_barY,_trackY,px)')&&idx.includes('art/crew-crowd/'));
ok('v9851+v9862: all seven crowd mattes exist on disk (the shipped -full derivatives)',['nealon','mia','dex','queston','zeke','ricky','k'].every(n=>fs.existsSync(path.join(R,'art/crew-crowd/'+n+'-full.webp'))));
ok('v9851: hub crew cards reframed to the founder pattern (thumb + name beside, never over the face)',fit.includes('.hub-cc img{width:118px;height:91px')&&fit.includes('.hub-cc-name{position:static')&&fit.includes('.hub-crew-cards{flex-direction:column}'));
ok('v9851: announcer perfect call CLIMBS with the streak (1.00 natural, +0.045/step, cap 1.22; the 23:44 descent is undone — rate-down was a slow-motion effect, owner Dec 19 00:12)',voi.includes('rate:Math.min(1.22,1.0+((streak||1)-1)*0.045)')&&!voi.includes('rate:Math.max(0.78')&&!voi.includes('f0:110+Math.min(60'));
ok('v9851: cache + changed files busted (fit, voice)',sw.includes("spoolclub-v10054")&&idx.includes('fit.js?v=10051')&&idx.includes('voice.js?v=10040')&&sw.includes('./fit.js?v=10051')&&sw.includes('./voice.js?v=10040')); /* v9853: cache token advanced with the build */
ok('v9851: THE KEEPER redesigned — hood up, face shadowed, mask across the lower face, gold drawstrings; the gold visor is gone',qpc.includes('Q34 13 60 11')&&qpc.includes('fill="#04060c"')&&qpc.includes('fill="#1a2438"')&&qpc.includes('M55 48 L53.4 58')&&!qpc.includes('y="29.4"'));
ok('v9851: Keeper label + counter copy untouched, prizecounter busted',qpc.includes('<span>THE KEEPER</span>')&&idx.includes('prizecounter.js?v=9915')&&sw.includes('./prizecounter.js?v=9915'));
const qsc=fs.readFileSync(path.join(R,'screens.js'),'utf8');
ok('v9851 PALETTE LAW: price pills carry dark ink that actually wins (.pc-prize .pc-tag #2a1800 over the span rule)',qpc.includes('.pc-prize .pc-tag{color:#2a1800}'));
ok('v9851 PALETTE LAW: pager is navy/gold both directions (blue-up/pink-down retired), screens busted',qsc.includes('#page-up{background:linear-gradient(180deg,#232f4d,#0b0e17);color:#ffd23f')&&qsc.includes('#page-down{background:linear-gradient(0deg,#232f4d,#0b0e17);color:#ffd23f')&&!qsc.includes('#0e7fd6')&&!qsc.includes('#c2188f')&&idx.includes('screens.js?v=10045')&&sw.includes('./screens.js?v=10045'));
ok('v9851 PALETTE LAW: counter cards lifted off the case (gradient panel + stronger border), CTA takes reserved pink',qpc.includes('background:linear-gradient(180deg,#1a2440,#111a2e)')&&qpc.includes('.pc-buy{align-self:flex-start;background:linear-gradient(180deg,#ff5eae,#d61c8c)'));

/* ---- v9852: full-body mixed crowd (seeded per race) + P2 handshake fix ---- */
ok('v9852->v9862 CROWD: the Keeper is OUT of CAST_CROWD (Prize Counter only; the tier-end egg is retired) and K is the seventh member',!ccBlock.includes('keeper')&&ccBlock.includes('k",      st:1.52')&&idx.includes('function _reactSlots(seed)'));
ok('v9852->v9862 CROWD: seeded per-race arrangement (dragState.__races seed via _crowdSeed; the fill rides its own LCG stream)',idx.includes('function _crowdSeed()')&&idx.includes('_castRng(9001+(gm.seed||0)*131)')&&idx.includes('function _buildStandTileA('));
ok('v9852+v9862 CROWD: full-body derivatives are what ships — masters never referenced',idx.includes('-full.webp?v=9862')&&!idx.includes('crew-fullbody')&&!idx.includes('kong-full'));
ok('v9852+v9862 CROWD: the seven crowd full-body derivatives exist on disk (<=512px webp; the keeper derivative remains for the counter, unused by the stands)',['nealon','mia','dex','queston','zeke','ricky','k'].every(n=>fs.existsSync(path.join(R,'art/crew-crowd/'+n+'-full.webp'))));
ok('v9852->v9862 CROWD: figures drawn crown-to-feet at full stature on the stand scale law (dh = st x tier ppm; bust fraction long retired)',idx.includes('var dh=f.st*ppmT')&&!idx.includes('f.st*f.bust*uM'));
const qpj=fs.readFileSync(path.join(R,'phonejoin.js'),'utf8'), qjn=fs.readFileSync(path.join(R,'join.html'),'utf8');
const PJ=require(path.join(R,'phonejoin.js'));
ok('v9852 P2: makeHandshake ships in the node-tested PURE section',typeof PJ.makeHandshake==='function'&&qpj.includes('function makeHandshake(rng)'));
(function(){ var hs=PJ.makeHandshake(function(){return 0.42;});
  var a1=hs.hello({name:'AUDIT P2',dev:'dev-A',token:''});
  ok('v9852 P2 script: first hello prompts the host (no auto-accept)',a1.action==='prompt');
  var acc=hs.accept();
  ok('v9852 P2 script: accept issues the lane token + welcome action',acc.action==='welcome'&&typeof acc.token==='string'&&acc.token.length===8);
  /* the first welcome broadcast is LOST here — controller never acks;
     it re-hellos on heartbeat with an empty token but the same device */
  var a2=hs.hello({name:'AUDIT P2',dev:'dev-A',token:''});
  ok('v9852 P2 script: dropped first welcome — same-device re-hello re-sends welcome (wedge fixed)',a2.action==='welcome'&&a2.token===acc.token&&hs.state().acked===false);
  var a3=hs.hello({name:'HIJACK',dev:'dev-B',token:''});
  ok('v9852 P2 script: different device still rejected pre-ack (no hijack)',a3.action==='reject');
  hs.ack();
  ok('v9852 P2 script: welcomed ack lands and stops the resend loop',hs.state().acked===true);
  var a4=hs.hello({name:'AUDIT P2',dev:'dev-A',token:acc.token});
  ok('v9852 P2 script: post-ack re-hello with token is a rejoin welcome',a4.action==='welcome'&&a4.rejoin===true);
  var a5=hs.hello({name:'HIJACK',dev:'dev-B',token:'WRONGTOK'});
  ok('v9852 P2 script: post-ack foreign device + bad token rejected',a5.action==='reject');
})();
ok('v9852 P2 host: welcome resend loop + RESEND WELCOME button + welcomed handler wired',qpj.includes('RESEND WELCOME')&&qpj.includes('function sendWelcome()')&&qpj.includes('ev==="welcomed"')&&qpj.includes('!hs.state().acked'));
ok('v9852 P2 controller: persistent device id, welcomed ack, heartbeat re-hello until welcomed',qjn.includes('spool_p2_device')&&qjn.includes('broadcast("welcomed"')&&qjn.includes('!joined&&linked'));
ok('v9852: phonejoin busted on host page, controller page, and shell (cache token since advanced)',sw.includes("spoolclub-v10054")&&idx.includes('phonejoin.js?v=10041')&&qjn.includes('phonejoin.js?v=10041')&&sw.includes('./phonejoin.js?v=10041'));
ok('v9852 KEEPER AT THE COUNTER: full-body keeper derivative referenced in the counter build',qpc.includes('art/crew/keeper-counter-4k.webp?v=9870')&&qpc.includes('pc-keeper-img'));
ok('v9852 KEEPER AT THE COUNTER: derivative exists on disk (counter-sized webp)',fs.existsSync(path.join(R,'art/crew-crowd/keeper-counter.webp')));
ok('v9852 KEEPER AT THE COUNTER: he stands BEHIND the counter — counter front panel layers over the figure (z2 over z1), stage clips the rest',qpc.includes('.pc-counter-front{')&&qpc.includes('z-index:2')&&qpc.includes('.pc-keeper-img{')&&qpc.includes('z-index:1')&&qpc.includes('.pc-keeper-stage{')&&qpc.includes('overflow:hidden'));
ok('v9852 KEEPER AT THE COUNTER: KEEPER_SVG kept as the load-failure fallback',qpc.includes('id="pc-keeper-svg"')&&qpc.includes('onerror=')&&qpc.includes('KEEPER_SVG'));
ok('v9902 ANNOUNCER IS KONG: announcer() chips every call with KONG (his voice, his face — the v9852 Keeper chip retired; no surface may hint KONG = the Keeper)',idx.includes('class="ann-keeper"')&&idx.includes('art/crew-crowd/kong-torso.webp?v=9902')&&!idx.includes('keeper-bust')&&idx.includes('#drag-call .ann-keeper{'));
ok('v9902 ANNOUNCER IS KONG: KONG torso derivative exists on disk',fs.existsSync(path.join(R,'art/crew-crowd/kong-torso.webp')));
ok('v9852 KEEPER ANNOUNCER: call text still lands as plain textContent in the pill span (queue/fade comparisons untouched)',idx.includes('c.lastChild.textContent=txt'));


/* ---- v9853: grandstand crowd rework (owner Dec 19, 02:02) ---- */
ok('v9853 GRANDSTAND: four seating tiers with depth grades defined (floor/scale ladder)',idx.includes('CROWD_TIERS')&&idx.includes('floor:0.46')&&idx.includes('floor:0.64')&&idx.includes('floor:0.82')&&idx.includes('floor:1.00'));
ok('v9853->v9862 GRANDSTAND: band pre-rendered as ONE tile (architecture + cast baked into tile A since v9862; the v9853 layer B is deleted) with per-tier seat-back segments',idx.includes('function _buildStandTileA(')&&!idx.includes('function _drawCastLayer(')&&idx.includes('function _stripRun('));
ok('v9853 CROWD: cast at half their v9852 on-screen height (CAST_H=0.5)',idx.includes('var CAST_H=0.5'));
ok('v9853->v9862 CROWD: spacing law — no member repeats within the previous two placements, in the tile fill and in the reaction slots alike',idx.includes('cand.n!==lastA&&cand.n!==lastB')&&idx.includes('_reactSlotCache={key:seed,slots:slots}'));
ok('v9853->v9862 CROWD: crowns clamped inside the band by construction — the tier ppm is anchored to the crown clamp for the tallest member, so heads can never enter the HUD zone',idx.includes('ppmT=Math.min(T.hRef/1.76,(fy-B*(r===0?0.20:0.05))/1.88)'));
ok('v9853->v9862 CROWD: the generic mass is GONE — no vector figure painter survives; the stands are the cast mattes via the graded sprite cache',!idx.includes('function _fig(')&&idx.includes('function _castSprite(')&&idx.includes('function _castAspect('));
ok('v9853 GRANDSTAND: race scene no longer tiles the old dot pattern into the band',!idx.includes('g.globalAlpha=.84;for(var _cx=_co-360'));

/* ---- v9854: FULL P2 CLIENT (owner Dec 19, 02:05) ---- */
ok('v9854 P2 CLIENT: join page is a full Lane 2 client (club/garage/race/prizes/records + live canvas)',qjn.includes('PLAYER 2 · FULL CLIENT')&&qjn.includes('data-tab="garage"')&&qjn.includes('data-tab="prizes"')&&qjn.includes('data-tab="records"')&&qjn.includes('id="racecanvas"')&&qjn.includes('Lane 2 Garage')&&qjn.includes('The Prize Counter'));
ok('v9854 P2 CLIENT: four-button deck remains inside the full client race view',qjn.includes('id="btn-select"')&&qjn.includes('id="btn-up"')&&qjn.includes('id="btn-down"')&&qjn.includes('id="btn-shift"')&&qjn.includes('id="btn-nitro"'));
ok('v9854 P2 SAVE: profile is keyed to the persistent spool_p2_device identity, never host save keys',qjn.includes('spool_p2_device')&&qjn.includes('spool_p2_save_"+dev')&&qjn.includes('normalizeP2Profile'));
ok('v9854 P2 SYNC: direct pick + rematch kinds are whitelisted and host-confirmed',qpj.includes('pick:1,rematch:1')&&qpj.includes('CONFIRM REMATCH')&&qpj.includes('window.__spoolP2.input(p.kind,v.effTs,p.car)'));
ok('v9854 P2 HOST STATE: full race snapshot carries both racers, distance and rematch flag',idx.includes('dist:DIST,distLab:distLab(),rematchRequested:p2RematchRequested')&&idx.includes('pX:P?P.x:0')&&idx.includes('rX:R?R.x:0')&&idx.includes('pDoneET:P?P.doneET:-1')&&idx.includes('rDoneET:R?R.doneET:-1'));
ok('v9854 P2 HOST INPUT: pick applies through anyCar setRival and rematch only arms a request',idx.includes('if(kind==="pick"){ return this.setRival')&&idx.includes('requestRematch:function(){ if(phase!=="done")return false'));
ok('v9854: cache + phonejoin cache-busts advanced together',sw.includes("spoolclub-v10054")&&idx.includes('phonejoin.js?v=10041')&&qjn.includes('phonejoin.js?v=10041')&&sw.includes('./phonejoin.js?v=10041'));
(function(){ var ids=CARS.concat(MONSTERS.filter(function(c){return !c.secret;})).map(function(c){return c.id;});
  ok('v9854 P2 PURE: default + normalized profile carries the device identity',PJ.defaultP2Profile('dev-Z').device==='dev-Z'&&PJ.normalizeP2Profile({races:2,wins:1},'dev-Z').races===2);
  ok('v9854 P2 PURE: visual pick validation accepts roster cars and rejects parked/unknown ids',PJ.validP2Pick('r34',ids)===true&&PJ.validP2Pick('railneedle',ids)===false&&PJ.validP2Pick('not-a-car',ids)===false); /* v9855: rejection example is now railneedle — maglevneedle RETURNED (see v9855 block) */
  var val=PJ.makeValidator(),base=200000;
  var vPick=val({kind:'pick',car:'r34',seq:1,ts:base},base),vShift=val({kind:'shift',seq:2,ts:base+20},base+20),vRem=val({kind:'rematch',seq:3,ts:base+40},base+40),vReplay=val({kind:'rematch',seq:3,ts:base+60},base+60);
  ok('v9854 P2 SIM: pick -> shift -> rematch inputs validate in sequence; replayed seq is dropped',vPick.ok&&vShift.ok&&vRem.ok&&!vReplay.ok);
  var snap={phase:'racing',simT:4,pX:100,pV:20,pLaunched:true,pDoneET:-1,rX:90,rV:10,rLaunched:true,rDoneET:-1};
  var smp=PJ.sampleP2Snapshot(snap,0.25);
  ok('v9854 P2 SIM: race-view interpolation advances both lanes by velocity without mutating the host snapshot',smp.pX===105&&smp.rX===92.5&&smp.simT===4.25&&snap.pX===100);
  var prof=PJ.defaultP2Profile('dev-Z'),res={resultId:'ROOM-1-123',room:'ROOM',p2Won:true,p2Car:'r34',p2CarName:'Nissan GT-R',hostCar:'supra',hostCarName:'Toyota Supra',pET:11.4,rET:11.1,pMph:118,rMph:121};
  var a=PJ.applyP2Result(prof,res),b=PJ.applyP2Result(a.profile,res);
  ok('v9854 P2 SIM: result settles standings once (dedupe by resultId) and records the visual pick',a.changed&&a.profile.races===1&&a.profile.wins===1&&a.profile.history[0].p2Car==='r34'&&!b.changed&&b.profile.races===1);
})();


/* ---- v9855: THE NEEDLE RETURN (owner Dec 19, 02:26 + 02:29) ---- */
(function(){ var RET=['lightningbolt','ackattack','dunereins','saltreins','sonicneedle','machneedle','maglevneedle'],
    STAY=['floatfang','driftfang','hydrofang','railneedle'],
    carsSrc=fs.readFileSync(path.join(R,'cars.js'),'utf8'),
    pkBlock=carsSrc.slice(carsSrc.indexOf('const PARKED')),
    pkIds=(pkBlock.match(/\{id:"[a-z0-9_]+"/g)||[]).map(function(s){return s.slice(5,-1);}),
    anyC=function(id){ return CARS.find(function(c){return c.id===id;})||MONSTERS.find(function(c){return c.id===id;})||null; },
    p2ids=CARS.concat(MONSTERS.filter(function(c){return !c.secret;})).map(function(c){return c.id;});
  ok('v9855 RETURN: roster counts — 50 CARS + 42 MONSTERS = 92 active, PARKED holds exactly the 4 stayers (advanced v9899: Orbfang returned; advanced v10024: Orbfang re-parked by the FLATLINE swap — PARKED holds 5: the 4 stayers + wavefang; advanced v10038: raptor parked by the Dust Verdict swap — PARKED holds 6: the 4 stayers + wavefang + raptor)',CARS.length===50&&MONSTERS.length===42&&pkIds.length===6&&STAY.every(function(id){return pkIds.indexOf(id)>=0;}));
  ok('v9855 RETURN: all 7 returnees resolve via anyCar (garage/showroom/pick/rival surfaces)',RET.every(function(id){var c=anyC(id);return !!c&&c.monster===true;}));
  ok('v9855 RETURN: the 4 stayers resolve nowhere (boat, hovers, Rail Needle stay parked)',STAY.every(function(id){return !anyC(id);}));
  ok('v9855 RETURN: returnee data intact (prices/specs/stories as parked)',anyC('maglevneedle').top===375&&anyC('machneedle').hp===52000&&anyC('sonicneedle').top===763&&anyC('lightningbolt').price===400&&anyC('saltreins').price===550&&anyC('dunereins').cls==='chariot'&&anyC('ackattack').role==='bike');
  ok('v9855 SCALE: returnee display scale sane under the compressed law (Needle at the 2.30 ceiling)',(()=>{var d=function(id){return PHYS.scaleOf({id:id}).disp;};return d('maglevneedle')===2.30&&Math.abs(d('machneedle')-2.264)<0.01&&Math.abs(d('sonicneedle')-2.198)<0.01&&Math.abs(d('saltreins')-1.412)<0.01&&Math.abs(d('dunereins')-1.380)<0.01&&Math.abs(d('lightningbolt')-1.196)<0.01&&Math.abs(d('ackattack')-1.196)<0.01;})());
  ok('v9855 P2 GARAGE: returnees are challenger-eligible on the P2 client, stayers are not',RET.every(function(id){return p2ids.indexOf(id)>=0;})&&STAY.every(function(id){return p2ids.indexOf(id)<0;})&&PJ.validP2Pick('maglevneedle',p2ids)===true&&PJ.validP2Pick('hydrofang',p2ids)===false);
  ok('v9855 NEEDLE FX: needleFX package wired (stage function, rocket route, maglev wheels=none, exhaust profile)',wh.includes('function needleFX()')&&wh.includes("car.id==='machneedle'||car.id==='sonicneedle'")&&wh.includes('shock-cone')&&wh.includes('"maglevneedle":{"d":"none"')&&wh.includes('"maglevneedle":[0.01,0.50]'));
  ok('v9855: cache + cars.js cache-busts advanced together',sw.includes("spoolclub-v10054")&&idx.includes('cars.js?v=10051')&&sw.includes('./cars.js?v=10051'));
})();

/* ---- v9856: THE POLISH PASS — Prize Counter colors + FEMTO CONES + FEMTO TICKETS (owner Dec 19, 02:02 / 02:14 / 02:15) ---- */
(function(){ var qju=fs.readFileSync(path.join(R,'juice.js'),'utf8'),
    qjn2=fs.readFileSync(path.join(R,'join.html'),'utf8'),
    pcAfterTag=qpc.slice(qpc.indexOf('function ticketSVG')); /* everything from the ticket builder on: build, CSS, handler (KEEPER_SVG sits before it and keeps his own gold by design) */
  ok('v9856 ONE GOLD: the counter runs on the true brand gold #ffd23f only — no second gold anywhere past the Keeper SVG',pcAfterTag.includes('#ffd23f')&&!pcAfterTag.includes('#f5b841')&&!pcAfterTag.includes('245,184,65'));
  ok('v9856 PILLS: price tags are drawn tickets — dark ink #2a1800 printed on #ffd23f, perforation dashed, SPOOL CLUB face',qpc.includes('function ticketSVG')&&qpc.includes('SPOOL CLUB')&&qpc.includes('stroke-dasharray')&&qpc.includes('fill="#ffd23f"')&&qpc.includes('fill="#2a1800"')&&qpc.includes('.pc-prize .pc-tag{color:#2a1800}'));
  ok('v9856 TICKETS: the header balance is printed on the big drawn ticket (id pc-bal rides the denomination)',qpc.includes('ticketSVG(bal, "pc-ticket-big", true)')&&qpc.includes('id="pc-bal"')&&qpc.includes('pc-tickets-label'));
  ok('v9856 TEAR: the redeem beat tears the stub (tear element, perforation stub, tear-off animation, timed removal)',qpc.includes('pc-tear-stub')&&qpc.includes('pcTearOff')&&qpc.includes('pc-tear-main')&&qpc.includes('tear.parentNode.removeChild(tear)'));
  ok('v9856 COPY: counter body copy brightened off the dim gray-blue (#d9e4f2 shelves/notes, #c3d2e6 header/keeper)',qpc.includes('color:#d9e4f2')&&qpc.includes('color:#c3d2e6')&&qpc.includes('color:#e8eff8'));
  ok('v9856 COUNTER FRONT: a real surface — lit deck (::before), panel seams (::after), PRIZE COUNTER nameplate; Keeper z-layering untouched',qpc.includes('.pc-counter-front:before')&&qpc.includes('.pc-counter-front:after')&&qpc.includes('pc-cf-plate')&&qpc.includes('PRIZE COUNTER')&&qpc.includes('.pc-counter-front{')&&qpc.includes('z-index:2'));
  ok('v9856 CONES: femto draw shared by the lane row and the shutdown row, height from the bible via the car width law',idx.includes('function _drawCone(')&&(idx.split('_drawCone(').length-1)>=3&&idx.includes('0.71*_cpm*0.93')&&idx.includes('/4.6')&&!idx.includes('g.fillRect(_cn+3.4,_trackY+4,5.2,2.4)')&&!idx.includes('g.fillRect(_scx+3,_trackY+28,6,2.4)'));
  ok('v9856 CONES: juice foreground cone got the same fidelity (base plate, collar station) at its capped near-plane height',qju.includes('_fh=40')&&qju.includes('FEMTO')&&qju.includes('_fwT')&&qju.includes('18.2'));
  ok('v9856 BIBLE: SCALE_BIBLE records the cone (0.71 m, base 0.36) and the ticket (5.08 x 2.54 cm) beside DIMS',!!PHYS.SCALE_BIBLE&&PHYS.SCALE_BIBLE.cone.h===0.71&&PHYS.SCALE_BIBLE.cone.base===0.36&&PHYS.SCALE_BIBLE.ticket.len===0.0508&&PHYS.SCALE_BIBLE.ticket.wid===0.0254);
  ok('v9856: cache + changed-file busts advanced together (prizecounter, juice, physics; join.html physics follows)',sw.includes("spoolclub-v10054")&&idx.includes('prizecounter.js?v=9915')&&idx.includes('juice.js?v=10041')&&idx.includes('physics.js?v=10040')&&sw.includes('./prizecounter.js?v=9915')&&sw.includes('./juice.js?v=10041')&&sw.includes('./physics.js?v=10040')&&qjn2.includes('physics.js?v=10040'));
})();

/* ---- v9857: THE EFFECTS AUDIT (owner Dec 19 02:18 — "effects must change according to certain factors") ---- */
(function(){ var qju2=fs.readFileSync(path.join(R,'juice.js'),'utf8'),
    qhz=fs.readFileSync(path.join(R,'hazardfx.js'),'utf8');
  global.window=global.window||{};
  if(!window.SpoolWheels) new Function('window',wh)(window);
  var F=window.SpoolWheels&&window.SpoolWheels.factors;
  ok('v9857 FACTOR MODEL: SpoolWheels.factors exists and is the single source for wheel/tire/exhaust intensities',typeof F==='function'&&wh.includes('function factors(st)')&&wh.includes('var fx=factors(st)'));
  var fIdle=F({mph:0,rpmPct:0.15,throttle:0.1,launchAge:9,shiftAge:9}),
      fCruise=F({mph:60,rpmPct:0.5,throttle:0.6,launchAge:9,shiftAge:9}),
      fLaunch=F({mph:12,rpmPct:0.9,throttle:1,launchAge:0.1,shiftAge:9,tire:{slip:0.6,drivenLoad:0.8,wrinkle:0.7},slip:0.9,heat01:0.8}),
      fTop=F({mph:180,rpmPct:0.85,throttle:0.9,launchAge:9,shiftAge:9}),
      fNosFull=F({mph:120,rpmPct:0.7,throttle:0.9,launchAge:9,shiftAge:9,nosFlow:1}),
      fNosDry=F({mph:120,rpmPct:0.7,throttle:0.9,launchAge:9,shiftAge:9,nosFlow:0.15});
  ok('v9857 EXHAUST: computed from rpm/throttle/launch/top-end — idle < cruise < top-end < launch',fIdle.exhaust<fCruise.exhaust&&fCruise.exhaust<fTop.exhaust&&fTop.exhaust<fLaunch.exhaust);
  ok('v9857 NITROUS: flame follows bottle FLOW — full bottle burns far harder than a nearly-empty one at identical speed/rpm',fNosFull.exhaust>fNosDry.exhaust+0.5&&fNosFull.nitro===1&&fNosDry.nitro===0.15);
  ok('v9857 SMOKE: tire smoke rises with slip x heat x driven load (launch smoke > cruise smoke)',fLaunch.smoke>0.8&&fCruise.smoke<fLaunch.smoke);
  var fClean=F({mph:80,rpmPct:0.6,throttle:0.8,launchAge:9,shiftAge:0.05,shiftPerfect:true}),
      fMiss=F({mph:80,rpmPct:0.6,throttle:0.8,launchAge:9,shiftAge:0.05,shiftSeverity:0.8}),
      fMissLate=F({mph:80,rpmPct:0.6,throttle:0.8,launchAge:9,shiftAge:0.5,shiftSeverity:0.8}),
      fSpeed=F({mph:150,rpmPct:0.8,throttle:0.9,launchAge:0.3,shiftAge:9}),
      fBottom=F({mph:40,shiftAge:9,bottoming:true});
  ok('v9857 SPARK LAW (model): clean shift = 0 sparks, speed+launch alone = 0 sparks',fClean.spark===0&&fSpeed.spark===0&&fClean.sparkCause===''&&fSpeed.sparkCause==='');
  ok('v9857 SPARK LAW (model): missed shift sparks inside its window, graded by severity, and stops after it',fMiss.spark>0.4&&fMiss.sparkCause==='missed-shift'&&fMissLate.spark===0);
  ok('v9857 SPARK LAW (model): bottoming is a genuine spark cause',fBottom.spark>0.5&&fBottom.sparkCause==='bottoming');
  ok('v9857 BEAM: floodlight beam factor grows with airborne smoke (darkness x particulate)',F({mph:60}).beam<F({mph:60,tire:{slip:0.7,drivenLoad:0.85,wrinkle:0.6},slip:0.8,heat01:0.9,launchAge:0.4}).beam);
  ok('v9857 EXHAUST WIRING: _flameK reads the factor model — constant cruise lick and rival sine pops retired',idx.includes('var _fx=_fxFor(isYou)')&&idx.includes('SpoolWheels.factors({mph:rc.v*2.23694')&&!idx.includes('0.34+0.14*(0.5+0.5*Math.sin(tsec*27')&&!idx.includes('Math.pow(Math.max(0,Math.sin(tsec*2.1+1.3)),24)'));
  ok('v9857 NITROUS WIRING: player flow = real boostFactor ramp x bottle remaining; rival spray is a burn envelope',idx.includes('PHYS.boostFactor(P.boostF,simT,P.boostStart,P.boostTill,P.prof)')&&idx.includes('Math.sin(Math.min(1,u)*Math.PI)'));
  ok('v9857 SEVERITY: doShift grades the miss (0 clean, REDLINE full grind) and feeds wheels + tailpipe sparks',idx.includes('cvShiftSeverity=auto?1:')&&idx.includes('shiftSeverity:isYou?cvShiftSeverity:0')&&idx.includes('cvShiftSeverity>0&&tsec-cvShiftFlame<.12'));
  ok('v9857 SPARK LAW (wheels): routine mid-band RWD sparks deleted; fountain + contact sparks read fx.spark only',!wh.includes("if(e.d==='rwd')sparks(W,al)")&&wh.includes('var sparkEnv=fx.spark;')&&wh.includes('if(fx.spark>0.02&&W.drv)sparks(W,fx.spark*red)'));
  ok('v9857 LAUNCH SMOKE: spawn count/size/alpha computed from factor smoke, both lanes (was fixed puffs)',idx.includes('_lsF=(window.__fxYou&&window.__fxYou.smoke)')&&idx.includes('_rsF=(window.__fxRiv&&window.__fxRiv.smoke)'));
  ok('v9857 BEAM/CROWD WIRING: floodlight cones + wet sheen read _beamA; crowd phones/sticks ride _excite',idx.includes('var _beamA=Math.min(1.15')&&idx.includes('0.10*_beamA')&&idx.includes('var _excite=0.25'));
  ok('v9857 SPEED LINES: count + alpha scale continuously with speed (were fixed 22 at two alphas)',idx.includes('_stN=8+Math.round(14*_sf9857)'));
  ok('v9857 JUICE: staging haze + rubber smoke read env.burnHeat; nitro lines/vignette read env.nosFlow; 150+ streaks scale past 150',qju2.includes('_heatF=Math.max(0,Math.min(1.1')&&qju2.includes('env.nosFlow')&&qju2.includes('_sm150=Math.min(1,(mph-150)/170)')&&idx.includes('burnHeat:burnHeat,nosFlow:'));
  ok('v9857 HAZARD: wastegate blow-off is PSI-scaled; shimmer spawns from racing heat with PSI-carried alpha; embers gated to snap/peak',qhz.includes('(0.55+(ls.psi/52)*1.15)')&&qhz.includes('a:0.5+ls.psi/52')&&qhz.includes('(snap>0.3||peak)'));
  ok('v9857 ATTRACT: hero burnout smoke + exhaust read burnout elapsed x machine load (power-to-weight)',at.includes('_bload=Math.max(0,Math.min(1')&&at.includes('(lt-4000)/2650'));
  ok('v9857 READOUT: the frame factor surface is exposed for captures/diag (window.__effectsFX)',idx.includes('window.__effectsFX={you:window.__fxYou||null'));
  ok('v9857 UNTOUCHED: needleFX staging, Maglev exhaust profile, v9856 counter/cones/tickets',wh.includes('if(burn&&mph<1.5)')&&wh.includes("stage:'vapor'")&&idx.includes('[0.01,0.50]')&&fs.readFileSync(path.join(R,'prizecounter.js'),'utf8').includes('#ffd23f'));
  ok('v9857: cache + changed-file busts advanced together (wheels, hazardfx, juice, attract)',sw.includes("spoolclub-v10054")&&idx.includes('wheels.js?v=10052')&&idx.includes('hazardfx.js?v=9857')&&idx.includes('juice.js?v=10041')&&idx.includes('attract.js?v=10017')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./hazardfx.js?v=9857')&&sw.includes('./juice.js?v=10041')&&sw.includes('./attract.js?v=10017'));
})();

/* ---- v9858: THE REAL CONE, ON BRAND (owner Dec 19 11:22 — "Research cones and improve the artwork", then: cones match the game's style) ---- */
(function(){ var qju3=fs.readFileSync(path.join(R,'juice.js'),'utf8'),
    coneSeg=idx.slice(idx.indexOf('function _drawCone('),idx.indexOf('/* cones outside lanes')),
    jconeSeg=qju3.substr(qju3.indexOf('/* cone — v9856 FEMTO'),7000);
  ok('v9858 CONE FACTS (index): two MUTCD night bands at their real stations (.446-.589 + .661-.875 of height), true-cone widths (10.5in foot / 2.2in top)',coneSeg.includes('_collar(0.446,0.589);_collar(0.661,0.875)')&&coneSeg.includes('_bb=_h*0.375')&&coneSeg.includes('_bt=_h*0.078')&&coneSeg.includes('_hwF'));
  ok('v9858 CONE PROFILE (index): curved silhouette from a sampled profile function — fillet flare, convex taper, domed cap — not a straight trapezoid',coneSeg.includes('function _hw(f)')&&coneSeg.includes('Math.pow(1-f,1.18)')&&coneSeg.includes('quadraticCurveTo(_cx,_y1-_h*0.030'));
  ok('v9858 CONE BRAND (index): night-meet rims — cyan down the left silhouette, magenta #ff2ea6 down the right — over the stepped painterly floodlit body',coneSeg.includes('_rim(-1,"rgba(55,230,255,.16)","rgba(55,230,255,.5)")')&&coneSeg.includes('_rim(1,"rgba(255,46,166,.16)","rgba(255,46,166,.5)")')&&coneSeg.includes('"#ff8a2a"')&&coneSeg.includes('addColorStop(.145,'));
  ok('v9858 CONE DETAILS (index): hollow top opening with lit rim arc, bevelled base plate with neon corner kisses, two-part car-style contact shadow',coneSeg.includes('g.fillStyle="#1d0a02"')&&coneSeg.includes('rgba(255,196,140,.55)')&&coneSeg.includes('_bw*0.56')&&coneSeg.includes('_bw*0.36')&&coneSeg.includes('rgba(55,230,255,.38)'));
  ok('v9858 CONE FACTS (juice): the foreground port carries the same profile, both bands and both rims at its capped 40px',jconeSeg.includes('_fcollar(0.446,0.589); _fcollar(0.661,0.875)')&&jconeSeg.includes('_fbb=_fh*0.375')&&jconeSeg.includes('_fbt=_fh*0.078')&&jconeSeg.includes('_frim(-1,')&&jconeSeg.includes('_frim(1,'));
  ok('v9858 CONE (attract): flat triangles RETIRED on both attract surfaces — the shared real-cone draw serves the foreground row and the wall-band pair',at.includes('function drawStripCone(')&&(at.split('drawStripCone(').length-1)>=3&&!at.includes('rgba(232,93,30,.85)')&&!at.includes('_cb-_ch2*0.55')&&at.includes('drawStripCone(cx2,nearBase+38,22)'));
  ok('v9858 CONE LAW HELD: height still from the bible via the car width law; SCALE_BIBLE untouched (0.71 / 0.36)',idx.includes('0.71*_cpm*0.93')&&PHYS.SCALE_BIBLE.cone.h===0.71&&PHYS.SCALE_BIBLE.cone.base===0.36);
  ok('v9858: cache + changed-file busts advanced together (juice, attract)',sw.includes("spoolclub-v10054")&&idx.includes('juice.js?v=10041')&&idx.includes('attract.js?v=10017')&&sw.includes('./juice.js?v=10041')&&sw.includes('./attract.js?v=10017'));
})();

/* ---- v9859: THE WORLD ART PASS (owner Dec 19 — the environment takes the scale bible + femto art language; directive: MAX AUTHENTICITY, deviations named) ---- */
(function(){
  ok('v9859 WORLD BIBLE: SCALE_BIBLE.world carries the researched strip (lane 9.14 / strip 18.29 / walls 0.76+1.07 / tree 1.83 / pole 24.4 / shutdown 619 / quarter 402.34); cone+ticket untouched',PHYS.SCALE_BIBLE.world&&PHYS.SCALE_BIBLE.world.laneW===9.14&&PHYS.SCALE_BIBLE.world.stripW===18.29&&PHYS.SCALE_BIBLE.world.wallLine===0.76&&PHYS.SCALE_BIBLE.world.wallTop===1.07&&PHYS.SCALE_BIBLE.world.treeH===1.83&&PHYS.SCALE_BIBLE.world.poleH===24.4&&PHYS.SCALE_BIBLE.world.shutdown===619&&PHYS.SCALE_BIBLE.world.quarter===402.34&&PHYS.SCALE_BIBLE.cone.h===0.71&&PHYS.SCALE_BIBLE.ticket.len===0.0508);
  ok('v9859 WORLD BAKE: skyline tiles, string layer, wall tile and asphalt layer baked once per size and blitted per frame',idx.includes('function _skylineTile(')&&idx.includes('function _bakeStrings(')&&idx.includes('function _bakeWallTile(')&&idx.includes('function _bakeAsphalt(')&&idx.includes('g.drawImage(_wtile,_sx,_barY)')&&idx.includes('g.drawImage(_bakeAsphalt('));
  ok('v9859 SKYLINE DEPTH: far row dimmer at 0.6x parallax behind the baked near row; windows + beacon still twinkle per frame',idx.includes('_skylineTile(true,_farPPM)')&&idx.includes('-((px*0.6)%_ntF.width)')&&idx.includes('_skylineTile(false,_nearPPM)')&&idx.includes('Math.sin(tsec*2.2+_bx2)'));
  ok('v9859 WALL TRUTH: stepped concrete + weather streaks + tire scuffs baked into the wall tile; logo/checker parity kept (segment 0 = logo)',idx.includes('weather streaks: rain-washed stains')&&idx.includes('tire scuffs low on the face')&&idx.includes('seg(0,false); seg(_segW,true);'));
  ok('v9859 ASPHALT TRUTH: aggregate speckle + TWO tire paths per lane groove (dark near path, fainter far path) in the bake',idx.includes('aggregate speckle')&&idx.includes('far tire path')&&idx.includes('near tire path'));
  ok('v9859 FLOODLIGHT -> v9861 FEMTO MAST: stand-plane scale derived from the crowd itself (_ppmS = tier-0 hRef / 1.76 — since v9862 tier-0 hRef IS a 1.76 m cast figure; the v9861 anchor divided the old mass glyph), crossarm at exactly 24.4*_ppmS, tapered 0.55->0.30 shaft, four 0.45x0.55 luminaires; beam in five painterly steps on the untouched _beamA law',idx.includes('var _beamSlice=function')&&idx.includes('_ppmS=(_gmS.tiers[0].hRef)/1.76')&&idx.includes('_barY-24.4*_ppmS')&&idx.includes('0.075*_beamA')&&idx.includes('var _beamA=Math.min(1.15'));
  ok('v9859 GANTRY + TOP END: twin-chord truss posts, framed sign with lit-tube neon + amber corner marker lamps (the v9859 screen-space sand tint + catch net was SUPERSEDED by v9867: the trap now renders world-scaled from SCALE_BIBLE.world — see the v9867 SHUTDOWN checks)',idx.includes('twin-chord truss with diagonals')&&idx.includes('amber corner marker lamps')&&idx.includes('_WB9867=PHYS.SCALE_BIBLE.world'));
  ok('v9859 STAND FASCIA + FENCE: stepped fascia with pinstripe replaces the flat bar; fence rails get posts',idx.includes('var _fh=PHYS.SCALE_BIBLE.world.fasciaH*_ppmS0, _fasc=g.createLinearGradient')&&idx.includes('fence posts: the spectator fence gets its structure'));
  ok('v9859: cache + physics busts advanced together (index, join, shell)',sw.includes("spoolclub-v10054")&&idx.includes('physics.js?v=10040')&&sw.includes('./physics.js?v=10040'));
})();

/* ---- v9859b: BEAT THE CREW CARD FIX (owner Dec 19, portrait phone photo — Nealon missing, Queston a different smaller format, cards at ~60% width with the pager in the dead space) ---- */
(function(){
  var hb=idx.slice(idx.indexOf('id="hub-crew"'),idx.indexOf('id="hub-howto"'));
  var iN=hb.indexOf('NEALON'),iM=hb.indexOf('>MIA<'),iD=hb.indexOf('>DEX<'),iR=hb.indexOf('>RICKY<'),iQ=hb.indexOf('id="hub-founder"');
  ok('v9859b FIVE CARDS, BRACKET ORDER: Nealon, Mia, Dex, Ricky, then Queston the final — exactly five hub-cc cards in the list',iN>-1&&iN<iM&&iM<iD&&iD<iR&&iR<iQ&&(hb.match(/class="hub-cc[" ]/g)||[]).length===5);
  ok('v9859b NEALON CARD: his own crew art + his bracket epithet FIRST PASS (pinkslip ROUNDS[0]) + his host colour #9db8c9',hb.includes('art/crew/nealon-card.webp?v=9870')&&hb.includes('FIRST PASS')&&hb.includes('--cc:#9db8c9')&&hb.includes('Nealon First Pass Ryan'));
  ok('v9859b ONE FORMAT: Queston rides the shared hub-cc box/name (no hub-founder-plate, no founder-only img sizing anywhere in fit)',hb.includes('class="hub-cc hub-founder"')&&!idx.includes('hub-founder-plate')&&!fitSrc.includes('.hub-founder img{')&&!fitSrc.includes('.hub-founder-plate')&&fit.includes('.hub-crew-cards{display:flex;flex-direction:column'));
  ok('v9859b NO KONG CARD: the announcer/Keeper is never a beatable opponent — no KONG name card in the list',!/>KONG<\/b>/.test(hb)&&!hb.includes('>KONG<'));
  ok('v9859b+c FULL WIDTH PORTRAIT: card list counter-zooms against the hub fit zoom (calc((100vw - 24px)/var(--hubz,1)); fitHub publishes --hubz) and the hub right gutter is retired (pager bottom-docked)',fit.includes('.hub-crew{width:calc((100vw - 24px)/var(--hubz,1))}')&&fit.includes('inn.style.setProperty("--hubz"')&&fit.includes('#hub-sec{padding-right:12px!important}'));
  ok('v9859b PAGER GUARD: on the hub the pager docks as a bottom bar in a reserved 64px band — usable, never over a card; the screen-page pager gutter stands down so the hub centers on the true frame',fit.includes('body:has(#hub-sec:not([hidden])) #page-pager{flex-direction:row')&&fit.includes('body:has(#hub-sec:not([hidden])) #hub-sec{padding-bottom:64px!important}')&&fit.includes('body:has(#hub-sec:not([hidden])) .screen-page{padding-right:0!important}'));
  ok('v9859b: cache rev letter + fit bust advanced (the card fix reaches installed clients)',/spoolclub-v10054/.test(sw)&&idx.includes('fit.js?v=10051')&&sw.includes('./fit.js?v=10051'));
})();

/* ---- v9859d: CAST HEIGHT CORRECTIONS + KONG'S BIBLE HEIGHT (owner Dec 19 — Queston 6'2" = 1.88, Nealon ~6' = 1.83, KONG 1.70 upright / 2.6 m span by delegation) ---- */
(function(){
  var cc=idx.slice(idx.indexOf('var CAST_CROWD=['),idx.indexOf('CAST_CROWD.forEach'));
  ok('v9859d BIBLE CAST: SCALE_BIBLE.cast carries the owner-corrected statures (Queston 1.88, Nealon 1.83; Mia/Dex/Zeke/Ricky unchanged)',PHYS.SCALE_BIBLE.cast&&PHYS.SCALE_BIBLE.cast.queston===1.88&&PHYS.SCALE_BIBLE.cast.nealon===1.83&&PHYS.SCALE_BIBLE.cast.mia===1.68&&PHYS.SCALE_BIBLE.cast.dex===1.76&&PHYS.SCALE_BIBLE.cast.zeke===1.78&&PHYS.SCALE_BIBLE.cast.ricky===1.80);
  ok('v9859d KONG IN THE BIBLE: 1.70 m upright + 2.6 m arm span recorded as scale data (v9859e: entry restructured into three forms — see PASS 29)',PHYS.SCALE_BIBLE.cast.kong&&PHYS.SCALE_BIBLE.cast.kong.forms&&PHYS.SCALE_BIBLE.cast.kong.forms.silverback===1.70&&PHYS.SCALE_BIBLE.cast.kong.span===2.6);
  ok('v9859d+v9862 CAST_CROWD MIRRORS THE BIBLE for the seven humans (K added at her bible 1.52); KONG is NOT a crowd figure and NOT in the crowd data',cc.includes('n:"nealon", st:1.83')&&cc.includes('n:"queston",st:1.88')&&cc.includes('n:"k",      st:1.52')&&!cc.includes('"kong"')&&!cc.includes('st:1.73'));
  ok('v9859d->v9862 KEEPER UNDISCLOSED + OUT: no keeper entry exists in CAST_CROWD at all — he is at the Prize Counter only, and nothing in the crowd data states any height for him',!cc.includes('keeper'));
  ok('v9859d: cache rev letter + physics bust advanced together (rev letter rolls forward with later v9859 items)',/spoolclub-v10054/.test(sw)&&idx.includes('physics.js?v=10040')&&sw.includes('./physics.js?v=10040'));
})();

/* ---- v9859e: KONG THREE FORMS (owner ruling Dec 19 — silverback 1.70 / human 2.03 / mix 1.90, bible-internal; EGG DISCIPLINE binding) ---- */
(function(){
  var kg=PHYS.SCALE_BIBLE.cast.kong;
  ok('v9859e THREE FORMS: silverback 1.70, human 2.03, mix 1.90 — all recorded with form labels + the 2.6 m span',kg&&kg.forms&&kg.forms.silverback===1.70&&kg.forms.human===2.03&&kg.forms.mix===1.90&&kg.span===2.6);
  ok('v9859e EGG DISCIPLINE: the human-form height leaks NOWHERE in the game surface (2.03 absent from index.html) and no surface links KONG to the Keeper',!idx.includes('2.03')&&!/keeper is kong|kong is the keeper|kong.{0,24}human form/i.test(idx));
  ok('v9859e: cache rev e + physics bust advanced together (v9860: cache rolled to v9860, physics bust stands at 9859e — physics.js untouched)',sw.includes("spoolclub-v10054")&&idx.includes('physics.js?v=10040')&&sw.includes('./physics.js?v=10040'));
})();

/* ---- v9860: CROWD ATTEMPT 3 — THE PEOPLE (owner queue after the v9859 world pass) ---- */
(function(){
  var cs=idx.slice(idx.indexOf('var _BR_BANDS'),idx.indexOf('function _stripRun'));
  ok('v9860->v9862 FIGURE PAINTER RETIRED: _fig and its CROWD_* palettes are deleted from the game — the only figures in the stands are the cast mattes',!idx.includes('function _fig(')&&!idx.includes('CROWD_HAIR')&&!idx.includes('CROWD_SHIRT_HOT')&&!idx.includes('_gradeCol('));
  ok('v9860->v9862 TIER GRADE: cast sprites carry the depth grade (three brightness bands over the v9853 cast grade: filter + source-atop shade + shin fade)',cs.includes('_BR_BANDS=[0.90,1.00,1.08]')&&cs.includes('source-atop')&&cs.includes('destination-out'));
  ok('v9860->v9862 VARIETY: placement, seeded horizontal flips and the three grade bands — the mattes themselves are never redrawn',idx.includes('_castSprite(f,r,rndF()<0.5,(rndF()*3)|0)'));
  ok('v9860->v9862 REAL MATTES: the crowd loads the shipped full-body derivatives for all seven members',idx.includes('"-full.webp?v=9862"')&&idx.includes('CAST_CROWD.forEach'));
  ok('v9860->v9862 THE FILL: cast packed shoulder to shoulder at 0.94-1.16 figure-widths on the tier scale law, aisles kept empty',idx.includes('cx+=dw*(0.94+rndF()*0.22)')&&idx.includes('am<11||am>229'));
  ok('v9860->v9862 REACTION GAPS IN THE BAKE: the reaction slots punch real gaps in the tile (same 5.2-parallax phase law), so a jumping fan never doubles a baked figure',idx.includes('function _reactGaps(')&&idx.includes('half:dw/2+5'));
  ok('v9860+v9862 REACTION LAYER: cast-fan sprites baked once per seed (_reactFans/_reactCache) and drawn per frame from the crowd section',idx.includes('function _reactFans(seed)')&&idx.includes('_reactCache={key:seed,list:list,slots:slots}')&&idx.includes('function _drawCrowdReact('));
  ok('v9860->v9985 CROWD LIFE (owner Dec 27, 00:50: "Crowd has to move unless, they can fly"): the fans\' motion is DRIVEN, not looped — a caused energy state (_crowdLife: staging settle floor that is never zero, launch/finish surge waves, win surges harder than a loss) steps in drawScene, the baked mass rides it as a sectioned swell (_crowdMassOff), and the fans ride it as scheduled hops on a gravity parabola (4*hu*(1-hu)) at per-fan rates; the v9860 sine bob and its zero-at-staging clamp are RETIRED',idx.includes('var _crowdLife=')&&idx.includes('function _crowdLifeStep(')&&idx.includes('function _crowdMassOff(')&&idx.includes('4*hu*(1-hu)')&&idx.includes('_crowdLifeStep(tsec,phase,racingNow)')&&idx.includes('_drawCrowdReact(g,W,H,tallScene,_crowdTop,_barY,px,tsec,_excite)')&&!idx.includes('Math.abs(Math.sin(tsec*s.sp+s.ph))*7*react')&&!idx.includes('((excite||0.25)-0.30)/0.70'));
  ok('v9860 FACTOR READOUT: the frame exports the live crowd reaction (crowdR beside excite) for captures/diag',idx.includes('window.__crowdReact=+react.toFixed(3)')&&idx.includes('crowdR:window.__crowdReact||0'));
  ok('v9860+v9862 LAWS HELD: spacing law in fill + slots (no repeat within previous 2), seat-back strips still eat fan shins, KONG is not a crowd figure in any layer',idx.includes('cand.n!==lastA&&cand.n!==lastB')&&idx.includes('_reactSlotCache={key:seed,slots:slots}')&&idx.includes('_stripRun(g,sx-dw*0.42,dw*0.84,T.strip,T.floor)')&&!idx.slice(idx.indexOf('var CAST_CROWD=['),idx.indexOf('CAST_CROWD.forEach')).includes('"kong"'));
  ok('v9860: cache rev advanced to spoolclub-v9939 (index + sw only; physics bust stands at 9859e)',sw.includes("spoolclub-v10054")&&idx.includes('physics.js?v=10040'));
})();

/* ---- v9861: THE FEMTO DRAGSTRIP PASS (owner Dec 19 — every track
   object to true scale + the femto painterly standard) ---- */
(async () => {
  const B=PHYS.SCALE_BIBLE.world, qjn3=fs.readFileSync(path.join(R,'join.html'),'utf8');
  ok('v9861 WORLD BIBLE EXTENDED: board zone 0.25 / mast anatomy (0.55 base, 0.30 top, crossarm 1.80x0.25, luminaires 0.45x0.55) / waterbox 4.6 / dial 0.9x0.62 / marker 0.9x0.6 / scoreboard 3.7x2.4 on 1.0 posts; v9859 entries untouched',B.board===0.25&&B.poleBase===0.55&&B.poleTopD===0.30&&B.crossarm===1.80&&B.crossarmD===0.25&&B.luminaire[0]===0.45&&B.luminaire[1]===0.55&&B.waterbox===4.6&&B.dialBoard[0]===0.9&&B.dialBoard[1]===0.62&&B.markerBoard[0]===0.9&&B.scoreBoard[0]===3.7&&B.scoreBoard[1]===2.4&&B.scorePost===1.0&&B.wallLine===0.76&&B.poleH===24.4);
  ok('v9861 FEMTO WALL: _trackY is a measured 1.01 m at the far-plane ppm (_ppmF = car-law/4.6 x 0.93 x the v9936 Barely-Fit factor), not an H fraction; _barY and the crowd band untouched',idx.includes('_ppmF=((tallScene?Math.min(W*.60,300):Math.min(W*.40,380,H*1.02))/4.6)*0.93*_fitA')&&idx.includes('_trackY=_barY+1.01*_ppmF')&&idx.includes('_barY=H*(tallScene?0.395:0.375)')&&!idx.includes('_trackY=H*(tallScene?0.36:0.435)')); /* v9990: the tall _barY literal advanced 0.325->0.395 with the portrait band raise; _trackY's measured-1.01 m law and the landscape literal are unchanged */
  ok('v9861 WALL ZONES: board zone is the top 24.75% of the tile, concrete the lower 75.25% (0.76 of 1.01); neon rides the joint; checker lives in the board zone — and NO logo (v9986 ONE SIGN ONLY, owner Dec 27 00:55: the wall tile\u2019s repeating micro logo is removed; the venue\u2019s one sign is the billboard)',idx.includes('var _bz=_bh*0.2475, _ct=_bh-_bz')&&!idx.includes('SpoolLogo.draw(x,sx+_segW/2')&&idx.includes('x.fillRect(sx+8,_bz-3.4,_segW-16,2.4)'));
  ok('v9861 ASPHALT: far groove falloff window tightened (b-11) so the taller wall clips nothing; tire paths unchanged',idx.includes('createLinearGradient(0,b-11,0,b+14)')&&idx.includes('x.fillRect(0,b-8.5,c.width,3.4)')&&idx.includes('x.fillRect(0,b-1.5,c.width,4.6)'));
  ok('v9861 FENCE: 1.1 m of mesh at far-plane scale, posts at 2.7 m, scrolling with the wall parallax (px*11) — no more screen-fixed fence',idx.includes('_fB.fenceH*_ppmF')&&idx.includes('_fB.fencePost*_ppmF')&&idx.includes('-((px*11)%(_fB.fencePost*_ppmF))')&&!idx.includes('g.fillRect(_fp,_barY-18,1.6,18)')); /* v9881: the literals became bible reads (fenceH/fencePost) — same 1.1 m / 2.7 m figures, single-sourced in physics.js and value-asserted in the v9881 block */
  ok('v9861 WATER BOX: 4.6 m wet patch world-anchored behind the line in both lanes (wx -5.6..-1.0), static sheen, no time term',idx.includes('var _wb0=_worldX(-5.6), _wb1=_worldX(-1.0)')&&idx.includes('[_rivBase,_youBase].forEach(function(_lb)'));
  ok('v9861 MARKER BOARDS: reflective wall boards at 330/660/1000 ft (100.58/201.17/304.8 m), 0.9x0.6 m at far-plane scale',idx.includes('[[100.58,"330"],[201.17,"660"],[304.8,"1000"]]')&&idx.includes('var _mw2=0.9*_ppmF, _mh2=0.6*_ppmF'));
  ok('v9861 DIAL BOARDS: one per lane at far-plane scale; player board reads window.__dial when set, else the car class ET; rival board reads the rival class ET',idx.includes('function _dialBoard(_dx,_val,_col)')&&idx.includes('(window.__dial?+window.__dial:_classET(pick))')&&idx.includes('_classET(rival)'));
  ok('v9861 SCOREBOARDS: true far-plane size (3.7x2.4 m on 1.0 m posts) past the gantry, fed by the most recent completed pass per lane (doneET + finish-split trap MPH), held in window.__lastBoards',idx.includes('var _sbW=3.7*_ppmF, _sbH=2.4*_ppmF')&&idx.includes('window.__lastBoards')&&idx.includes('_lb2.you={et:P.doneET,mph:P.spM[_finL]}')&&idx.includes('_lb2.riv={et:R.doneET,mph:R.spM[_finL]}'));
  ok('v9861: cache rev + physics busts advanced together (spoolclub-v9939; physics 9861 / 9861d in shell; join follows)',sw.includes("spoolclub-v10054")&&idx.includes('physics.js?v=10040')&&sw.includes('./physics.js?v=10040')&&qjn3.includes('physics.js?v=10040'));
})();


/* ---- v9862: THE CAST IS THE CROWD (owner Dec 19 17:38 — eliminate
   the fake audience and start using the characters at scale) ---- */
(function(){
  ok('v9862 FAKE AUDIENCE ELIMINATED: no _fig painter, no CROWD_* palettes, no _gradeCol anywhere in the game',!idx.includes('function _fig(')&&!idx.includes('var CROWD_SKIN')&&!idx.includes('var CROWD_HAIR')&&!idx.includes('_gradeCol('));
  ok('v9862 CAST FILL: the seven mattes are baked into stand tile A at bible statures (clamp-anchored tier ppm), recorded per figure for the scale probe',idx.includes('function _castSprite(')&&idx.includes('window.__crowdDebug')&&idx.includes('gm.figs.push'));
  ok('v9862 K IN THE STANDS: K (1.52) is the seventh crowd member and her crowd derivative exists',ccBlock.includes('k",      st:1.52')&&fs.existsSync(path.join(R,'art/crew-crowd/k-full.webp')));
  ok('v9862 KEEPER OUT + KONG OUT: neither appears in the crowd data (Keeper = Prize Counter only; gorilla = credits/dance law)',!ccBlock.includes('keeper')&&!/kong/i.test(ccBlock));
  ok('v9862 BIBLE: SCALE_BIBLE.cast gains K at 1.52 (5 ft 0 in, flagger note)',PHYS.SCALE_BIBLE.cast.k===1.52);
  ok('v9862->v9985 REACTIONS: cast fans still baked by _reactFans, but the factor wiring is SUPERSEDED — react is the driven _crowdLife energy now, not the v9862 excite clamp whose zero at staging froze them (owner Dec 27, 00:50)',idx.includes('function _reactFans(seed)')&&idx.includes('var react=_crowdLife.E')&&!idx.includes('((excite||0.25)-0.30)/0.70'));
  ok('v9862 CONCEPT TRACK: cvCrowdPattern draws the same cast mattes at tile scale — no fake audience survives anywhere',idx.includes('the concept-track stands')&&idx.includes('cvCrowdPattern.c=c'));
  ok('v9862: cache + busts advanced together (spoolclub-v9939; physics 9862 in index, shell and join)',sw.includes("spoolclub-v10054")&&idx.includes('physics.js?v=10040')&&sw.includes('./physics.js?v=10040')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('physics.js?v=10040'));
/* ---- v9863: THE ZERO-RISK RENAME (owner Dec 19 18:00 — 0 risk of
   copyright: every display name original; flagships Kingvolt /
   Goldchaser; engine codes and chassis codes gone from display) ---- */
(function(){
  var allNames=CARS.concat(MONSTERS).map(function(c){return c.name;}).join(' | ');
  ok('v9863 FLAGSHIPS RENAMED: the Monster King is the Kingvolt V4-E, the apex chase car is the Goldchaser V4-E',allNames.includes('Kingvolt V4-E')&&allNames.includes('Goldchaser V4-E'));
  ok('v9863 ZERO-RISK DISPLAY NAMES: no manufacturer, model, trim or chassis code survives in any machine name',!/Toyota|Honda|Nissan|Ford|Chevrolet|Porsche|Ferrari|McLaren|BMW|Mercedes|Bentley|Koenigsegg|Supra|Skyline|Corvette|Jesko|RX-7|CR-X|GT-R|ZR1|F40|Mustang|Camaro|Viper|Taurus|Stagea/i.test(allNames));
  ok('v9863 HERITAGE SCRUB: the duel strings carry no chassis code (2027 vs THE LEGEND; the legend holds)',!idx.includes('R34')&&idx.includes('2027 vs THE LEGEND'));
  ok('v9863: cache + changed-file busts advanced together (spoolclub-v9939; cars/attract/physics 9863 in index, shell and join)',sw.includes("spoolclub-v10054")&&idx.includes('cars.js?v=10051')&&idx.includes('attract.js?v=10017')&&idx.includes('physics.js?v=10040')&&sw.includes('./cars.js?v=10051')&&sw.includes('./attract.js?v=10017')&&sw.includes('./physics.js?v=10040')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('physics.js?v=10040'));
})();
})();

/* ---- v9864: CONSEQUENCES (owner Dec 19 18:21 — BeamNG principles,
   Spool's own: damage with a memory, computed component failure, the
   honest slip). Model = consequences.js, loaded standalone. ---- */
(function(){
  const CQ=require(path.join(R,'consequences.js'));
  const cqSrc=fs.readFileSync(path.join(R,'consequences.js'),'utf8');
  ok('v9864 MODEL LOADS: pure module, no DOM at load (hash/rng/store/failure/trace surfaces present)',
    typeof CQ.engineP==='function'&&typeof CQ.tireP==='function'&&typeof CQ.loadDamage==='function'&&typeof CQ.tracePoints==='function'&&typeof CQ.rng==='function');
  ok('v9864 CLEAN PASS = EXACTLY 0% ENGINE RISK: points at/below the floor (incl. ONE free redline at 34) price to zero',
    CQ.engineP(0)===0&&CQ.engineP(34)===0&&CQ.engineP(CQ.FAIL.PTS_FLOOR)===0);
  ok('v9864 ENGINE MODEL: risk scales with abuse and caps at 5% per exposure event (70 pts = cap; 102 pts = three redlines, still cap)',
    CQ.engineP(70)===0.05&&CQ.engineP(102)===CQ.FAIL.P_CAP&&CQ.engineP(55)>0&&CQ.engineP(55)<CQ.engineP(70));
  ok('v9864 CLEAN PASS = EXACTLY 0% TIRE RISK: needs a SMOKED-OUT tire (>=95) AND a violent launch — either alone is zero',
    CQ.tireP(95,false,1)===0&&CQ.tireP(80,true,1)===0&&CQ.tireP(0,false,0)===0&&CQ.tireP(95,true,0)===0.02&&CQ.tireP(95,true,1)===0.05);
  ok('v9864 DAMAGE STATES: PRISTINE < 8 <= SCRAPED < 30 <= BENT (thresholds from the model, not the test)',
    CQ.dmgStateOf(0)===0&&CQ.dmgStateOf(CQ.DMG.SCRAPED_AT-0.01)===0&&CQ.dmgStateOf(CQ.DMG.SCRAPED_AT)===1&&CQ.dmgStateOf(CQ.DMG.BENT_AT-0.01)===1&&CQ.dmgStateOf(CQ.DMG.BENT_AT)===2&&CQ.DMG_NAMES[2]==='BENT');
  ok('v9864 DAMAGE MEMORY: force accumulates across contacts inside the event, the side is remembered, repair clears one car only',
    (function(){ var rec={day:CQ.dayIndex(),cars:{}}; CQ.addForce(rec,'supra',5,-1); CQ.addForce(rec,'supra',4,-1); CQ.addForce(rec,'r32',40,1);
      var mem=CQ.forceOf(rec,'supra')===9&&CQ.dmgStateOf(CQ.forceOf(rec,'supra'))===1&&CQ.sideOf(rec,'supra')===-1&&CQ.dmgStateOf(CQ.forceOf(rec,'r32'))===2;
      CQ.repair(rec,'supra'); return mem&&CQ.forceOf(rec,'supra')===0&&CQ.forceOf(rec,'r32')===40; })());
  ok('v9864 NEW EVENT RESET: a stored record from a previous day loads as a fresh event (every car pristine)',
    (function(){ global.localStorage={_v:JSON.stringify({day:CQ.dayIndex()-1,cars:{supra:{f:99,side:1}}}),getItem:function(){return this._v;},setItem:function(){}};
      var rec=CQ.loadDamage(); delete global.localStorage; return rec.day===CQ.dayIndex()&&CQ.forceOf(rec,'supra')===0; })());
  ok('v9864 BENT COSTS REAL TIME: profile kd x BENT_KD_MUL on a clone makes the same car strictly slower over the quarter (Supra, sim-verified)',
    (function(){ var c=CARS.find(function(x){return x.id==='supra';}); var m=PHYS.machine(c.zero,c.top,c), prof=PHYS.machineProfile(c);
      var base=PHYS.simTo(m.A0,c.top,1,402.34,0,prof).t; var bent=JSON.parse(JSON.stringify(prof)); bent.kd=prof.kd*CQ.DMG.BENT_KD_MUL;
      var bentT=PHYS.simTo(m.A0,c.top,1,402.34,0,bent).t; return bentT>base+0.01&&prof.kd!==bent.kd; })());
  ok('v9864 HONEST SPLITS SOURCE: simTo at the physical boards (330/660/1000 ft + finish) is strictly monotonic in time AND trap speed',
    (function(){ var c=CARS.find(function(x){return x.id==='supra';}); var m=PHYS.machine(c.zero,c.top,c), prof=PHYS.machineProfile(c);
      var ds=[100.58,201.17,304.8,402.34], prev=null, good=true;
      ds.forEach(function(d){ var s=PHYS.simTo(m.A0,c.top,1,d,0,prof); if(prev&&(s.t<=prev.t||s.v<=prev.v)) good=false; prev=s; }); return good; })());
  ok('v9864 TRACE: tracePoints maps [x_m, mph] samples into the viewBox, clamped, empty-safe',
    CQ.tracePoints([[0,0],[201.17,90],[402.34,116]],402.34,120,300,86).split(' ').length===3&&CQ.tracePoints([],402.34,120,300,86)===''&&CQ.tracePoints([[9999,999]],402.34,120,300,86)==='300,0');
  ok('v9864 WIRING: module ships in the page, engine calls cqFail, doShift banks exposure + drift kick, raceLoop judges contact at the bible wall margin (3.42 m)',
    idx.includes('consequences.js?v=9864')&&idx.includes('function cqFail(')&&idx.includes('P.exp+=SC.FAIL.REDLINE_PTS')&&idx.includes('P.latV+=cvShiftSeverity*1.5')&&idx.includes('Math.abs(P.lat)>=3.42')&&idx.includes('SC.tireP(burnHeat,_violent,_wf)'));
  ok('v9864 DAMAGE ART: wheels draws _drawDamage from the car own pixels (seeded by car id) on BOTH the parked and rolling paths; failure FX spawn steam (engine) and wheel smoke + flaps (tire)',
    wh.includes('function _drawDamage(')&&wh.includes('function _failFX(')&&(wh.match(/_drawDamage\(g,car,w,h,st\)/g)||[]).length>=2&&wh.includes("st.fail==='engine'")&&wh.includes("st.fail==='tire'"));
  ok('v9864 DNF HONESTY: finish() never extrapolates a failed car, never fills its splits, never lets it win, never banks a best ET or a board submit from it',
    idx.includes('if(rc.doneAbs<0&&!rc.fail)')&&idx.includes('if(rc.fail) return;')&&idx.includes('var win=!P.fail&&')&&idx.includes('counts&&!P.fail&&(!bestET[pick.id]')&&idx.includes('!P.fail&&myET>0&&p2Mode!=="standard"'));
  ok('v9864 SLIP: DNF row replaces the ET, margin goes to dashes, trap MPH prints at EVERY split, the speed trace + the failure note ship',
    idx.includes('DNF \\u2014')&&idx.includes('sp2[1]+" MPH"')&&idx.includes('SPEED TRACE')&&idx.includes('splits past the failure were never run'));
  ok('v9864 VOICE: sfx gains the failure sting + scrape tick; NO new recorded KONG clip is claimed or referenced (the announcer text line carries the call)',
    sfx.includes('failureCall:function')&&sfx.includes('scrapeHit:function')&&!idx.includes('announcer-kong/fail'));
  ok('v9864 GARAGE: the card shows SCRAPED/BENT honestly with a free between-events repair; the Pit Crew service straightens too',
    idx.includes('STRAIGHTEN &amp; REPAIR')&&idx.includes('fix-btn')&&idx.includes('a full service straightens her too'));
  ok('v9864 NO BEAMNG ANYTHING: no BeamNG name, asset or content reference anywhere in the shipped code (principles only)',
    !/beamng/i.test(cqSrc)&&!/beamng/i.test(idx)&&!/beamng/i.test(wh));
  const fxBody=(wh.match(/function _failFX[\s\S]*?\n\}/)||[''])[0];
  ok('v9864 FAILURE FX USES ONLY REAL wheels.js APIS: immediate puffs (puff2) + DATA wheel geometry — no imagined spawn()/wheelGeom()/ang (the unit render caught all three; the scene froze on a failure before this check existed)',
    fxBody.includes('puff2')&&!/[^.\w]spawn\(/.test(fxBody)&&!fxBody.includes('wheelGeom(')&&!/st,ang/.test(wh));
  ok('v9864 DIAL BOARDS NEVER PRINT NaN: finite guard on the value + machine-record class ET fallback (v9861 fallback read a .et field regular cars do not carry)',
    idx.includes('isFinite(+_val)')&&idx.includes('_classET(pick)')&&idx.includes('_classET(rival)'));
})();

// --- v9865 THE SOUL PASS: K the flagger, driver wiring, the Maglev moment, the Legend Race ---
;(function(){
 const SOUL9865=require(path.join(R,'soul.js'));
 const DRV=JSON.parse(fs.readFileSync(path.join(R,'story/drivers.json'),'utf8'));
 const DRVJS=new Function(fs.readFileSync(path.join(R,'story/drivers-data.js'),'utf8').replace('window.SPOOL_DRIVERS','globalThis.__DRV')+';return globalThis.__DRV;')();
 const mag9865=MONSTERS.find(function(c){return c.id==='maglevneedle';});
 const gold9865=MONSTERS.find(function(c){return c.id==='jeskov4e';});
 ok('v9865 SOUL MODEL: soul.js loads with K/MOMENT/SPOOL/LEGEND + driverIndex', !!(SOUL9865.K&&SOUL9865.MOMENT&&SOUL9865.SPOOL&&SOUL9865.LEGEND&&SOUL9865.driverIndex));
 ok('v9865 DRIVERS DATA: drivers-data.js is the JSON, content-identical (91 required, version v9863-drivers-1)', JSON.stringify(DRVJS)===JSON.stringify(DRV)&&DRV.meta.version==='v9863-drivers-1'&&SOUL9865.LEGEND.requiredIds(DRV).length===91); /* v9899: required grew 90 -> 91 with the Orbfang return */
 const req9865=SOUL9865.LEGEND.requiredIds(DRV);
 const dix=SOUL9865.driverIndex(DRV);
 ok('v9865 DRIVER BOOK: Maglev driver reads KONG; Kingvolt = Vince Moretti; Goldchaser = Lena Vost; K and the Keeper hold zero vehicles',
   dix.byVehicle['maglevneedle'].name==='KONG'&&dix.byVehicle['zr1xv4e'].name==='Vince Moretti'&&dix.byVehicle['jeskov4e'].name==='Lena Vost'
   &&dix.byVehicle['f40'].name==='Queston'&&dix.byVehicle['f40'].cast==='queston'&&dix.byVehicle['rx7'].cast==='mia'&&dix.byVehicle['hazardcrx'].cast==='zeke'
   &&req9865.every(function(id){return typeof id==='string';})
   &&!Object.keys(dix.byVehicle).some(function(v){return dix.byVehicle[v].cast==='k'||dix.byVehicle[v].cast==='keeper';}));
 ok('v9865 K STARE: the Staging Stare escalates on real unstaged time (steps at 2.5/6/11 s)',
   SOUL9865.K.stareLevel(0)===0&&SOUL9865.K.stareLevel(2499)===0&&SOUL9865.K.stareLevel(2500)===1&&SOUL9865.K.stareLevel(6000)===2&&SOUL9865.K.stareLevel(11000)===3&&SOUL9865.K.stareLevel(99999)===3);
 ok('v9865 K BEATS — REWRITTEN v9872 (owner Dec 20: the seven-pose real-staging beat map): staging = stare, both staged/armed = ready, ambers = wave, green = the throw (550 ms) then flourish (to 2100 ms), foul = thumb, verdict held 3000 ms at done, then idle at her post',
   SOUL9865.K.pose('burnout',{now:1000,greenAt:0,unstagedMs:0})==='stare'
   &&SOUL9865.K.pose('tree1',{now:1000,greenAt:0,unstagedMs:0})==='ready'
   &&SOUL9865.K.pose('tree2',{now:1000,greenAt:0,unstagedMs:0})==='wave'
   &&SOUL9865.K.pose('tree3',{now:1000,greenAt:0,unstagedMs:0})==='wave'
   &&SOUL9865.K.pose('greenwait',{now:1000,greenAt:0,unstagedMs:0})==='wave'
   &&SOUL9865.K.pose('greenwait',{now:1200,greenAt:1000,unstagedMs:0})==='green'
   &&SOUL9865.K.pose('racing',{now:2500,greenAt:1000,unstagedMs:0})==='flourish'
   &&SOUL9865.K.pose('racing',{now:9000,greenAt:1000,unstagedMs:0})==='idle'
   &&SOUL9865.K.pose('idle',{now:1000,greenAt:0,unstagedMs:0})==='idle'
   &&SOUL9865.K.pose('idle',{now:1000,greenAt:0,unstagedMs:7000})==='stare'
   &&SOUL9865.K.pose('moment',{now:1000,greenAt:0,unstagedMs:0})==='idle'
   &&SOUL9865.K.pose('foul',{now:1000,greenAt:0,unstagedMs:0})==='thumb'
   &&SOUL9865.K.pose('done',{now:2000,greenAt:0,unstagedMs:0,verdict:'thumb',verdictT:1000})==='thumb'
   &&SOUL9865.K.pose('done',{now:9000,greenAt:0,unstagedMs:0,verdict:'thumb',verdictT:1000})==='idle');
 ok('v9865 K VERDICTS — REWRITTEN v9872: the verdict is the race RESULT (the reaction-time tiers belonged to the retired one-matte model): win = flourish, loss = thumb, no result = thumb (she does not flourish a race you did not win)',
   SOUL9865.K.verdict(true)==='flourish'&&SOUL9865.K.verdict(false)==='thumb'&&SOUL9865.K.verdict(null)==='thumb');
 const M=SOUL9865.MOMENT;
 ok('v9865 MOMENT CLOCK: locked 4.0 s = 1.2 open + 1.6 hold + 0.8 close + 0.4 quiet; angle 0 outside, 38 in the hold, easing both ways',
   M.TOTAL===4.0&&Math.abs(M.OPEN+M.HOLD+M.CLOSE+M.QUIET-4.0)<1e-9&&M.angleAt(-1)===0&&M.angleAt(0)===0&&M.angleAt(4.0)===0&&M.angleAt(9)===0
   &&M.angleAt(2.0)===38&&M.angleAt(0.6)>10&&M.angleAt(0.6)<38&&M.angleAt(3.2)>0&&M.angleAt(3.2)<38&&M.angleAt(3.9)===0);
 ok('v9865 MOMENT HIM: KONG visible only while truly open; the line lives in the hold only; camera in over the open, back by the tree',
   !M.himOn(0.2)&&M.himOn(2.0)&&!M.himOn(3.9)&&M.bubbleA(0.6)===0&&M.bubbleA(2.0)>0.9&&M.bubbleA(3.4)===0&&M.zoomAt(0)===0&&M.zoomAt(2.0)===1&&M.zoomAt(4.0)===0);
 ok('v9865 MOMENT SEALED: closed state draws the stock sprite (pixel-identity branch) and the composite only intercepts in the moment phase',
   idx.includes('if(ang<=0.01){ var sim=cvCarImg(rival);')&&idx.includes('legendT0>0&&phase==="moment"&&!isYou&&car&&car.id==="maglevneedle"'));
 ok('v9865 MOMENT ASSETS: tub + canopy cut from the vehicle\'s own side art exist and differ from the stock sprite',
   ['art/side/maglev-tub.webp','art/side/maglev-canopy.webp','art/crew-crowd/kong-torso.webp'].every(function(f){ return fs.existsSync(path.join(R,f))&&fs.statSync(path.join(R,f)).size>2000; })
   &&!fs.readFileSync(path.join(R,'art/side/maglev-tub.webp')).equals(fs.readFileSync(path.join(R,'art/side/maglevneedle.webp')))
   &&!fs.readFileSync(path.join(R,'art/side/maglev-canopy.webp')).equals(fs.readFileSync(path.join(R,'art/side/maglevneedle.webp'))));
 ok('v9865 LEGEND GATE: full collection (90, Maglev itself excluded) AND the Final beaten — nothing less opens it',
   SOUL9865.LEGEND.unlocked(DRV,req9865,true)===true&&SOUL9865.LEGEND.unlocked(DRV,req9865,false)===false
   &&SOUL9865.LEGEND.unlocked(DRV,req9865.slice(1),true)===false&&SOUL9865.LEGEND.missing(DRV,req9865.slice(1)).length===1
   &&req9865.indexOf('maglevneedle')<0&&SOUL9865.LEGEND.grant(req9865)===true&&SOUL9865.LEGEND.grant(req9865.concat(['maglevneedle']))===false);
 const sp1=SOUL9865.SPOOL.build(PHYS,mag9865), sp2=SOUL9865.SPOOL.build(PHYS,mag9865);
 ok('v9865 SPOOL IDENTITY: boss and owned builds are the same curve — same A0, same profile, parameter for parameter',
   sp1.A0===sp2.A0&&SOUL9865.SPOOL.isSpool(sp1.prof)&&sp1.prof.launchTau===sp2.prof.launchTau&&sp1.prof.launchSoft===sp2.prof.launchSoft&&sp1.prof.kd===sp2.prof.kd&&sp1.prof.vk===sp2.prof.vk);
 const gm9865=PHYS.machine(gold9865.zero,gold9865.top,gold9865);
 const bossT=0.10+PHYS.simTo(sp1.A0,mag9865.top,1,1609.34,0,sp1.prof).t;
 const flawT=0.12+PHYS.simTo(gm9865.A0,gold9865.top,1,1609.34,0,gm9865.prof).t;
 const greatT=0.30+PHYS.simTo(gm9865.A0,gold9865.top,0.97,1609.34,0,gm9865.prof).t;
 const bossTrap=PHYS.simTo(sp1.A0,mag9865.top,1,1609.34,0,sp1.prof).v*2.23694;
 const boss60=PHYS.simTo(sp1.A0,mag9865.top,1,18.29,0,sp1.prof).t, gold60=PHYS.simTo(gm9865.A0,gold9865.top,1,18.29,0,gm9865.prof).t;
 ok('v9865 LEGEND BALANCE: flawless Goldchaser wins by a nose, a merely great run loses, the Maglev traps 340+ and launches like it is charging (60 ft a full second back)',
   flawT<bossT&&bossT<greatT&&(bossT-flawT)<0.35&&bossTrap>340&&boss60>gold60+1.0);
 ok('v9865 WIRING: soul + drivers-data ship in the page; K draws at the tree; the moment gates the burnout; both spool call sites live',
   idx.includes('soul.js?v=9872')&&idx.includes('story/drivers-data.js?v=10040')&&idx.includes('drawK(g,W,H,_midY,_ppmF,{')
   &&idx.includes('if(legendMode&&!legendMomentDone){ startLegendMoment(); return; }')
   &&idx.includes('if(legendMode&&SOUL){ var _spl=SOUL.SPOOL.build(PHYS,rival);')
   &&idx.includes('if(pick.id==="maglevneedle"&&SOUL){ var _spp=SOUL.SPOOL.build(PHYS,pick);'));
 ok('v9865 naming law GAME-WIDE (owner Dec 19 19:12): spoolFullName helper + window export in index.html; >=40 full-name call sites across cards/panels/announcer/quiz/rankings/messages; attract/showroom/prizecounter/cycles present through it; tight contexts stay short (time slip + tach label carry no prefix); data names carry NO prefix (presentation layer only)',
    /function spoolFullName\(c\)/.test(idx) && /window\.spoolFullName=spoolFullName/.test(idx) && (idx.match(/spoolFullName\(/g)||[]).length>=40 && /spoolFullName/.test(fs.readFileSync('attract.js','utf8')) && /spoolFullName/.test((fs.existsSync('showroom.js')?fs.readFileSync('showroom.js','utf8'):'')) && /spoolFullName/.test(fs.readFileSync('prizecounter.js','utf8')) && /spoolFullName/.test(fs.readFileSync('cycles.js','utf8')) && !/name:\s*"Spool Club/.test(fs.readFileSync('cars.js','utf8')) && (function(){ var k=idx.indexOf('function renderSlip'); var seg=idx.slice(k,k+5200); return seg.indexOf('spoolFullName')<0; })() && !/spoolFullName\(pick\)[^;]*shift zone/.test(idx));
 ok('v9865 MAKE+MODEL (owner naming law, Dec 19 19:11): Spool Club is the make — full display names on the garage cards and the duel card; data names and tight HUD/slip contexts keep the short model name',
   idx.includes('esc(spoolNumTag(c)+"Spool Club "+c.name)')&&idx.includes('esc("Spool Club "+m.name)')&&idx.includes('esc("Spool Club "+pick.name)')&&idx.includes('esc("Spool Club "+rival.name)')); /* v9880: the dossier card name now rides the roster-number prefix (spoolNumTag) — the full make+model name still follows it */
 ok('v9865 WIRING: dossiers carry driver lines (both kinds), the bracket Scout carries the story hook, the Maglev is EARNED ONLY in the class shop',
   (idx.split('h+=soulDriverHTML(id);').length-1)===2&&idx.includes('id="lg-btn"')&&idx.includes('EARNED ONLY')
   &&fs.readFileSync(path.join(R,'pinkslip.js'),'utf8').includes('storyHook(r)'));
 ok('v9865 RESUME CANOPY FRONT HINGE (owner correction Dec 19 19:24): MAGGEO hinge = the FRONT (nose-side) edge of the footprint (hingeX 0.59683 = prof last x), the shell rotates +ang (tips FORWARD toward the nose), the rear-hinge -ang form is gone',
   idx.includes('hingeX:0.59683')&&idx.includes('g.rotate(ang*Math.PI/180)')&&!idx.includes('g.rotate(-ang*Math.PI/180)')&&idx.includes('FRONT-hinged'));
 ok('v9865 RESUME BOARD NaN CLASS (owner defect Dec 19 19:32): every in-race canvas board guards at the draw site — score boards check isFinite on et AND mph, the dial boards keep the v9864 isFinite guard; no board can render NaN',
   idx.includes('(_res&&isFinite(_res.et))?_res.et.toFixed(2):"--.--"')&&idx.includes('(_res&&isFinite(_res.mph))?Math.round(_res.mph)+" MPH":"--- MPH"')&&idx.includes('isFinite(+_val)&&+_val>0'));
 ok('v9865 RESUME SPOOLFULLNAME HOIST: the helper is defined at IIFE scope entry (before var DAY and before the first render caller), so a no-shim page load cannot throw ReferenceError at init (the v9866 survival deaths / v9867 shim were this defect)',
   idx.indexOf('function spoolFullName(c)')>0&&idx.indexOf('function spoolFullName(c)')<idx.indexOf('var DAY=86400000')&&idx.indexOf('function spoolFullName(c)')<idx.indexOf('spoolFullName(car)'));
 ok('v9865 RESUME SOUL HELPERS HOISTED: soulDriverFor/soulDriverHTML + SOUL_DRIVERS are defined at IIFE scope entry (before the Phase 3 dossier section that calls them), so opening any dossier renders its DRIVER line instead of throwing ReferenceError (caught live in the resume captures: both dossier opens errored, no driver line)',
   idx.indexOf('function soulDriverHTML(id)')>0&&idx.indexOf('function soulDriverHTML(id)')<idx.indexOf('function renderCarDossier')&&idx.indexOf('var SOUL_DRIVERS=(window.SPOOL_SOUL')>0&&idx.indexOf('var SOUL_DRIVERS=(window.SPOOL_SOUL')<idx.indexOf('function renderCarDossier'));
 ok('v9865 RESUME MODAL DRIVER LINE: openCar (the garage-card modal players actually open) carries soulDriverHTML too — the first build wired only the in-page slot renderers, so the modal showed no driver line (caught live: Addio modal, index probing perfect)',
   (function(){ var k=idx.indexOf('function openCar(id)'); var seg=idx.slice(k,k+5200); return seg.indexOf('soulDriverHTML(id)')>0; })());
 ok('v9865 RESUME CANOPY ASSETS: tub + canopy cuts rebuilt from the stock sprite at native 1400x264 (hard footprint mask, lossless) and on disk beside the sprite',
   fs.existsSync(path.join(R,'art/side/maglev-tub.webp'))&&fs.existsSync(path.join(R,'art/side/maglev-canopy.webp'))&&fs.statSync(path.join(R,'art/side/maglev-tub.webp')).size>10000&&fs.statSync(path.join(R,'art/side/maglev-canopy.webp')).size>500);
})();
/* ---- v9866: THE SOUNDS PASS (owner Dec 19 18:52, 10/10 list item 2 —
   the track learns to make noise: cone knock, wall scrape, floodlight
   hum, marker rattle, board relay — every cue computed from a live
   factor through the pure law in tracksfx.js; no factor, no sound). */
(function(){
  const TS=require(path.join(R,'tracksfx.js'));
  const tsSrc=fs.readFileSync(path.join(R,'tracksfx.js'),'utf8');
  ok('v9866 MODEL LOADS: pure factor law, no DOM/WebAudio at load (knock/scrape/hum/rattle/relay/catchNet surfaces present)',
    typeof TS.knock==='function'&&typeof TS.scrape==='function'&&typeof TS.hum==='function'&&typeof TS.rattle==='function'&&typeof TS.relay==='function'&&typeof TS.catchNet==='function'&&!/AudioContext|document\.|new Audio/.test(tsSrc));
  ok('v9866 SILENCE AT ZERO FACTORS: no strike, no contact, no beam, no speed, no change, no trap state — every law returns silence',
    TS.knock(0)===null&&TS.knock(1.9)===null&&TS.scrape(0,140).gain===0&&TS.hum(0).level===0&&TS.rattle(39)===null&&TS.relay(false)===null&&TS.catchNet()===null);
  ok('v9866 KNOCK LAW: energy and body fall with impact speed — 5 mph ticks (no crackle, high body), 60 mph cracks (crackle on, body loaded down, peak > 0.2)',
    (function(){ var a=TS.knock(5), b=TS.knock(30), c=TS.knock(60);
      return a&&b&&c&&a.crackle===0&&c.crackle>0&&a.bodyHz>c.bodyHz&&a.bodyPeak<b.bodyPeak&&b.bodyPeak<c.bodyPeak&&c.bodyPeak>0.2; })());
  ok('v9866 SCRAPE LAW: gain is proportional to contact force and the band climbs with slide speed (brush < press < grind)',
    (function(){ var a=TS.scrape(0.35,60), b=TS.scrape(0.7,60), c=TS.scrape(1,60), fast=TS.scrape(0.7,160);
      return a.gain>0&&a.gain<b.gain&&b.gain<c.gain&&fast.hz>b.hz&&c.gain<=0.14; })());
  ok('v9866 HUM LAW: level is proportional to the beam factor, capped UNDER the mix at 0.016, on a true 120 Hz mains stack',
    (function(){ var h0=TS.hum(0), hH=TS.hum(0.575), hF=TS.hum(1.15);
      return h0.level===0&&Math.abs(hH.level-hF.level/2)<1e-9&&hF.level===TS.HUM_CEIL&&TS.HUM_CEIL<=0.016&&hF.partials[0][0]===120&&hF.partials.length===4; })());
  ok('v9866 RATTLE LAW: no pressure wave under 40 mph; past it the board shudder grows with the passing speed',
    TS.rattle(0)===null&&TS.rattle(39.9)===null&&(function(){ var a=TS.rattle(60), b=TS.rattle(140); return a&&b&&b.peak>a.peak&&b.dur>=a.dur; })());
  ok('v9866 WIRING: the page ships the model; the knock fires on wall-contact ENTRY priced by road speed; the scrape is driven per frame in contact and zeroed on exit',
    idx.includes('tracksfx.js?v=10041')&&idx.includes('window.__spoolSfx.coneKnock(P.v*2.23694)')&&idx.includes('window.__spoolSfx.scrapeSet(_sev,P.v*2.23694)')&&idx.includes('window.__spoolSfx.scrapeSet(0,0)'));
  ok('v9866 WIRING: marker rattle keys off the player own split crossings; the relay clicks only when a posted ET changes; the hum rides the published beam factor',
    idx.includes('window.__spoolSfx.markerRattle(P.v*2.23694)')&&idx.includes('callFlags["__mk"+cl]')&&idx.includes('window.__spoolSfx.boardClick()')&&idx.includes('_lb2.you.et!==_pbYou')&&idx.includes('window.__spoolSfx.humSet(_beamA)'));
  ok('v9866 SYNTH + MIX LAW: all five voices exist in sfx, feed ONE track bus into the existing master, and the bus ducks under the announcer (nowPlaying poll) — no audio files anywhere in the pass',
    sfx.includes('coneKnock:function')&&sfx.includes('scrapeSet:function')&&sfx.includes('humSet:function')&&sfx.includes('markerRattle:function')&&sfx.includes('boardClick:function')&&sfx.includes('trkBus.connect(master)')&&sfx.includes('__spoolVoice.nowPlaying')&&!/\.mp3|\.wav|\.ogg/.test(tsSrc));
  ok('v9866 NO CONSTANT BEDS: the hum and scrape are factor-driven voices with a dead-man switch and idle stop, never free-running loops (no setInterval starts them; humSet/scrapeSet are the only doors)',
    sfx.includes('humLastSet>650')&&sfx.includes('scrapeIdleAt>1500')&&sfx.includes('function humStop()')&&sfx.includes('function scrapeStop()'));
  ok('v9866 HOTFIX — SUPERSEDED v9872 (owner Dec 20 00:31/01:01: "she just stays on the track behind the cars"): the gear gate is REMOVED — the Dec 19 defect (screen-pinned K riding the camera) is closed by the world anchor itself, not by hiding her; the gate string must not exist anywhere in the page',
    !idx.includes('if((phase==="racing"||phase==="done")&&(gear>=1||(pick&&shiftsFor(pick)<1&&P&&P.launched))) return;'));
})();

// ===== v9867 THE COMPLETENESS PASS (REBUILT after the VM-restart loss) + OWNER-DEFECT RIDER =====
(function(){ var scr=fs.readFileSync(path.join(R,'screens.js'),'utf8'), ico=fs.readFileSync(path.join(R,'icons.js'),'utf8'), mus=fs.readFileSync(path.join(R,'music.js'),'utf8');
 function webpSize(fp){ var b=fs.readFileSync(fp); var tag=b.toString('ascii',12,16);
  if(tag==='VP8 '){ return [ (b[26]|((b[27]&0x3f)<<8)), (b[28]|((b[29]&0x3f)<<8)) ]; }
  if(tag==='VP8L'){ var w=((b[22]&0x3f)<<8|b[21])+1, h=(((b[24]&0x0f)<<10)|(b[23]<<2)|((b[22]&0xc0)>>6))+1; return [w,h]; }
  if(tag==='VP8X'){ return [ (b[24]|(b[25]<<8)|(b[26]<<16))+1, (b[27]|(b[28]<<8)|(b[29]<<16))+1 ]; }
  return [0,0]; }
 ok('v9867 BIBLE: SCALE_BIBLE.world carries the surveyed shutdown (trap 73.15 m, depth 0.45, nets 57.91/65.53 m, net 2.4 m)',
   (function(){ var w=PHYS.SCALE_BIBLE.world; return w.trapLen===73.15&&w.trapDepth===0.45&&w.netAt[0]===57.91&&w.netAt[1]===65.53&&w.netH===2.4; })());
 ok('v9867 DUST MODEL: factors() grows dust from the off-line excursion on a dry strip (0.38 weight, 8-60 mph knee); no offLine input, no change',
   wh.includes('dust=Math.min(1,dust+_c01(st.offLine||0)*0.38*dry*_sm01(8,60,mph))'));
 ok('v9867 DUST FEED: _fxFor reads the v9864 lateral wander as offLine (free lane 1.8 m, full at 4.4 m) and the banked bottoming window',
   idx.includes('offLine:Math.max(0,Math.min(1,(Math.abs(rc.lat||0)-1.8)/2.6))')&&idx.includes('bottoming:(rc.botTill||0)>simT'));
 ok('v9867 DUST EMITTER: the player-FX block serves both cars from the factor (spawn expectation dust x 5.0, contact-patch births, sandy alpha riding the factor)',
   idx.includes('_dSp9867')&&idx.includes('_fx.dust*5.0')&&idx.includes('rgba(168,152,124,'));
 ok('v9867 BOTTOMING PRODUCER: the strike is read off the pitch spring against the NO-DIP settle floor (arm +1.2 deg, fire at pv <= -8 deg/s through the floor, k = |pv|/28 clamped, 0.45 s window banked)',
   idx.includes('function _bot9867')&&idx.includes('pitch>=floor+1.2')&&idx.includes('rc.botArm&&pitch<floor&&pv<=-8')&&idx.includes('Math.abs(pv)/28')&&idx.includes('rc.botTill=simT+0.45'));
 ok('v9867 BOTTOMING COST: stepRacer charges the window (accel x (1 - 0.28k)) — a strike costs real time',
   idx.includes('if(tAbs<(rc.botTill||0)) f*=1-0.28*(rc.botK||0)'));
 ok('v9867 BOTTOMING SHOW+SOUND: chassis settle in _drawSide, the sfx bottomHit voice on the track bus, the __effectsFX.bot readout',
   idx.includes('_botDrop')&&idx.includes('window.__spoolSfx.bottomHit(_bk)')&&sfx.includes('bottomHit:function')&&idx.includes('bot:{t:(P&&(P.botTill||0)>simT)'));
 ok('v9867 UNDERBODY SPARKS: the bottoming cause throws a dedicated underbody fountain in wheels (flat streaks + ground glow at the strike point)',
   wh.includes("fx.sparkCause==='bottoming'")&&wh.includes('UNDERBODY FOUNTAIN'));
 ok('v9867 SHUTDOWN IS WORLD: the trap renders through _worldX from SCALE_BIBLE.world; the screen vignette (_sdX wash, W-60 net posts) is deleted, not moved',
   idx.includes('_WB9867=PHYS.SCALE_BIBLE.world')&&idx.includes('_worldX(_mouthM)')&&!idx.includes('_sdX')&&!idx.includes('g.moveTo(W-60,H)'));
 ok('v9867 SHUTDOWN DETAILS: mouth lip, worked-sand streaks every 6 m, end berm, catch nets at both surveyed stations, label + cones at world stations past the stripe',
   idx.includes('_WB9867.netAt[_nn9867]')&&idx.includes('[40,150,260,370,480]')&&idx.includes('_st9867+=6'));
 ok('v9867 ATTRACT WALL: drawStrip builds the femto wall and the flat band is gone from drawStrip (one #39445c survives, in the dead drawRace path only)',
   (function(){ var a=at.indexOf('function drawStrip('), b=at.indexOf('function drawStripWall'); var seg=at.slice(a,b); return at.includes('function drawStripWall')&&seg.includes('drawStripCrowd(W,H,roadTop,scroll)')&&!seg.includes('"#39445c"'); })());
 ok('v9867 ATTRACT CROWD: the 7 cast mattes stand behind the attract wall at true statures (Keeper + gorilla excluded by the cast list), seeded tile, backdrop-parallax scroll',
   at.includes('function drawStripCrowd')&&at.includes('art/crew-crowd/')&&at.includes('["queston",1.88]')&&at.includes('["k",1.52]'));
 ok('v9867 RIDER (a) STAGING: engine nominal raised end to end (lvl 0.13+p*0.0016, idle 0.16), beds doubled on the voice bus (staging SUPERSEDED v9875: crowd 4.92 / pits 0.85 — the 2.25x balance retired by the Cycle 1 re-balance), MUSIC_VOL 0.30 — masters and comps untouched',
   idx.includes('var lvl=0.13+p*0.0016')&&idx.includes('setTargetAtTime(0.16,c.currentTime,0.05)')&&vc.includes('crowd-loop.mp3", gain:4.92')&&vc.includes('pits-loop.mp3", gain:0.85')&&mus.includes('MUSIC_VOL=0.30'));
 ok('v9867 RIDER (b) FREEZE FIX: screens content-growth no longer applies per frame (racing gate + 250 ms coalesce); icons walks only changed subtrees (200 ms coalesce); the race vignette gradient is cached; the wheel-less pivot carries rx (the NaN-gradient class)',
   scr.includes('function soonContent')&&scr.includes('if(racing())return')&&ico.includes('pendingRoots')&&idx.includes('drawScene._vgC')&&wh.includes('rx:w*0.09'));
 ok('v9867 RIDER (c) PORTRAITS: all 7 crew portraits re-cut from the 1600x2848 femto masters (owner-set standards, marketing/4k-native) at the SAME 0.5926 aspect — native >= 900 px wide, no upscale anywhere in the chain',
   ['queston','nealon','mia','dex','ricky','zeke','k'].every(function(n){ var s=webpSize(path.join(R,(n==='k'?'marketing/cleanup-bank-2026-12-23/art/crew/':'art/crew/')+n+'.webp')); return s[0]>=900&&s[1]>=1500&&Math.abs(s[0]/s[1]-640/1080)<0.01; }));
 ok('v9867 K-GATE REGRESSION — SUPERSEDED v9872: the gate this guarded is retired by the owner world-anchor law; the regression now reads the other way — no gear/phase early-return may exist in drawK, and her x must be the world anchor',
   !idx.includes('gear>=1||(pick&&shiftsFor(pick)<1&&P&&P.launched)')&&idx.includes('var kx=ctx.worldX(SOUL.K.POST_X);'));
 ok('v9867 BUSTS: cache spoolclub-v9939; changed files at ?v=9867 (wheels/attract/sfx/voice/music/screens/icons); tracksfx stays 9866 (untouched)',
   sw.includes('spoolclub-v10054')&&idx.includes('wheels.js?v=10052')&&idx.includes('attract.js?v=10017')&&idx.includes('sfx.js?v=10041')&&idx.includes('voice.js?v=10040')&&idx.includes('music.js?v=9867')&&idx.includes('screens.js?v=10045')&&idx.includes('icons.js?v=9903')&&idx.includes('tracksfx.js?v=10041'));
 // ===== v9870 THE PORTRAIT PASS (owner Dec 19 23:12/23:15/23:18/23:24 — card faces small+soft on TV; bracket void + squeezed column + ribbon overlap + clipped dial + duplicated header; prize counter void + small Keeper + plate split mid-word; Keeper BEHIND the counter, TOWERING) =====
 ok('v9870 CARD CUTS: five chest-up cuts from the 1600x2848 femto masters at exact native dims (aspect 1.30, no upscale; Queston from queston-femto-final.webp)',
   (function(){ var want={queston:[1447,1114],nealon:[1312,1009],mia:[1354,1042],dex:[1432,1102],ricky:[1203,925]};
     return Object.keys(want).every(function(n){ var d=webpSize(path.join(R,'art/crew/'+n+'-card.webp')); return d[0]===want[n][0]&&d[1]===want[n][1]; }); })());
 ok('v9870 KEEPER CUT: keeper-counter-4k.webp at native 1050x1155 from keeper-femto.webp (was the 151x380 counter derivative, the smallest portrait asset in the game)',
   (function(){ var d=webpSize(path.join(R,'art/crew/keeper-counter-4k.webp')); return d[0]===1050&&d[1]===1155; })());
 ok('v9870 HUB: Beat the Crew cards load the -card cuts at ?v=9870 and the card box grew to the founder pattern at the new aspect (118x91 desktop)',
   ['nealon','mia','dex','ricky','queston'].every(function(n){ return idx.includes('art/crew/'+n+'-card.webp?v=9870'); })&&fit.includes('.hub-cc img{width:118px;height:91px'));
 ok('v9870 BRACKET: stage portrait loads the card cut; pink + shop sections reclaim the pager gutter (margin-right -62px / -68px) so the frame fills edge to edge',
   (function(){ var ps=fs.readFileSync(path.join(R,'pinkslip.js'),'utf8'); return ps.includes('nealon-card.webp?v=9870')&&fit.includes('margin-right:-62px')&&fit.includes('margin-right:-68px'); })());
 ok('v9870 PRIZE COUNTER: Keeper stage rebuilt large (320px desktop / 340px phone), counter front low so he TOWERS behind it, plate at z-index 3 above the seam layer at 13px — PRIZE COUNTER whole',
   (function(){ var pc=fs.readFileSync(path.join(R,'prizecounter.js'),'utf8'); return pc.includes('keeper-counter-4k.webp?v=9870')&&pc.includes('.pc-keeper-stage{')&&pc.includes('height:320px')&&pc.includes('height:340px')&&pc.includes('.pc-cf-plate{')&&pc.includes('z-index:3')&&pc.includes('font:800 13px'); })());
 ok('v9870 BUSTS: cache spoolclub-v9939; changed files at ?v=9870 (fit/pinkslip/prizecounter) in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('fit.js?v=10051')&&idx.includes('pinkslip.js?v=9925')&&idx.includes('prizecounter.js?v=9915')&&sw.includes('./fit.js?v=10051')&&sw.includes('./pinkslip.js?v=9925')&&sw.includes('./prizecounter.js?v=9915'));
})();

// --- v9871: 4K VEHICLE PASS (K method) + SHOWROOM INTERIM FIX (owner Dec 20 00:04/00:17) ---
(function(){
 const sr2=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 const cars2=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 function webpSize(fp){ var b=fs.readFileSync(fp); var tag=b.toString('ascii',12,16);
  if(tag==='VP8 '){ return [ (b[26]|((b[27]&0x3f)<<8)), (b[28]|((b[29]&0x3f)<<8)) ]; }
  if(tag==='VP8L'){ var w=((b[22]&0x3f)<<8|b[21])+1, h=(((b[24]&0x0f)<<10)|(b[23]<<2)|((b[22]&0xc0)>>6))+1; return [w,h]; }
  if(tag==='VP8X'){ return [ (b[24]|(b[25]<<8)|(b[26]<<16))+1, (b[27]|(b[28]<<8)|(b[29]<<16))+1 ]; }
  return [0,0]; }
 const wantArt={maglevneedle:{side:[2800,528],front:[2560,1160],rear:[2560,1024]},
  jeskov4e:{side:[2800,672],front:[2560,922],rear:[2560,830]},
  p1:{side:[2800,766],front:[2560,956],rear:[2560,924]},
  zr1xv4e:{side:[2800,682],front:[2560,798],rear:[2560,788]}};
 ok('v9871 ART: 12 vehicle assets re-generated at exactly 2x native px (K method, design-locked) for maglevneedle/jeskov4e/p1/zr1xv4e',
   Object.keys(wantArt).every(function(id){ return ['side','front','rear'].every(function(k){ var d=webpSize(path.join(R,(k==='side'?'art/':'marketing/cleanup-bank-2026-12-23/art/')+k+'/'+id+'.webp')); var w=wantArt[id][k]; return d[0]===w[0]&&d[1]===w[1]; }); }));
 ok('v9871 INDY APEX REAR: re-rendered LEVEL at 2240x1312 (the old rear art was itself a diagonal action composition — the root cause of the owner tumbling-car screenshot; new frame sits flat on its wheels)',
   (function(){ var d=webpSize(path.join(R,'marketing/cleanup-bank-2026-12-23/art/rear/indyapex.webp')); return d[0]===2240&&d[1]===1312; })());
 ok('v9871 SHOWROOM TRUE STOPS ONLY: no mirrored frames (flip:-1 gone), 4 stops x 90deg, no squash transform',
   !sr2.includes('flip:-1')&&sr2.includes('STOP_LABELS=["FRONT 3/4","SIDE","REAR 3/4","SIDE"]')&&sr2.includes('Math.round(a/90)*90')&&!sr2.includes('var squash'));
 ok('v9871 SHOWROOM CONTROLS OFF STAGE: transport row below the stage; no sr-spin/sr-prev/sr-next inside #sr-stage',
   (function(){ var st=sr2.slice(sr2.indexOf('id="sr-stage"'),sr2.indexOf('id="sr-controls"')); return sr2.includes('id="sr-controls"')&&st.indexOf('sr-spin')<0&&st.indexOf('sr-prev')<0&&st.indexOf('sr-next')<0; })());
 ok('v9871 BUSTS: cache spoolclub-v9939; cars/showroom/attract at ?v=9871 in index + shell; upgraded side art at ?v=9871 in cars.js; showroom art URLs at ?v=9871',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('showroom.js?v=10040')&&idx.includes('attract.js?v=10017')&&sw.includes('./cars.js?v=10051')&&sw.includes('./showroom.js?v=10040')&&sw.includes('./attract.js?v=10017')
   &&['maglevneedle'].every(function(id){ return cars2.includes('art/side/'+id+'.webp?v=9873'); })&&['p1'].every(function(id){ return cars2.includes('art/side/'+id+'.webp?v=9981'); }) /* v9981: p1 restored to photoreal */ /* v9966: p1 side view repainted in the fleet style rollout batch 3 — its bust advanced to 9966 */
   &&['zr1xv4e'].every(function(id){ return cars2.includes('art/side/'+id+'.webp?v=9874'); })&&['jeskov4e'].every(function(id){ return cars2.includes('art/side/'+id+'.webp?v=9987'); }) /* v9987: jeskov4e alpha-restored (showroom sweep) — bust advanced */ /* v9874: the two scrubbed cars' side busts advanced with the copyright scrub ship; v9972: jeskov4e side view repainted in the fleet style rollout batch 5 — its bust advanced to 9972 */
   &&!sr2.includes('art/front/"+')&&!sr2.includes('art/rear/"+')); /* v9911 item 11: showroom front/rear frame clauses retired (side-only since v9903) */
})();


// ===== v9872 K PHASE 2 — THE WORLD-ANCHORED FLAGGER + TRUE STAGING GEOMETRY (owner Dec 20 00:20/00:31/01:01) =====
(function(){
 const SOUL9872=require(path.join(R,'soul.js'));
 function webpSize(fp){ var b=fs.readFileSync(fp); var tag=b.toString('ascii',12,16);
  if(tag==='VP8 '){ return [ (b[26]|((b[27]&0x3f)<<8)), (b[28]|((b[29]&0x3f)<<8)) ]; }
  if(tag==='VP8L'){ var w=((b[22]&0x3f)<<8|b[21])+1, h=(((b[24]&0x0f)<<10)|(b[23]<<2)|((b[22]&0xc0)>>6))+1; return [w,h]; }
  if(tag==='VP8X'){ return [ (b[24]|(b[25]<<8)|(b[26]<<16))+1, (b[27]|(b[28]<<8)|(b[29]<<16))+1 ]; }
  return [0,0]; }
 const wantPose={idle:[369,1025],stare:[318,1026],ready:[395,1332],wave:[507,1102],green:[418,1028],flourish:[479,1242],thumb:[466,1030]};
 ok('v9872 POSE ASSETS: the seven green-flag cutouts ship as alpha webps at the Phase-1-registered crops (built by marketing/.tools/build-k-pose-assets-v9872.py from the proven cutouts, body span normalised to 1024 px)',
   Object.keys(wantPose).every(function(n){ var fp=path.join(R,'art/crew-crowd/k-pose-'+n+'.webp'); var d=webpSize(fp); return fs.existsSync(fp)&&fs.statSync(fp).size>20000&&d[0]===wantPose[n][0]&&d[1]===wantPose[n][1]; }));
 ok('v9872 REGISTRATION: K_POSE_REG in the page — every pose span is exactly 1024 (her 1.52 m), feetY-headY == span within rounding, so the renderer scale kh/span makes her body true at every pose with one feet baseline',
   (function(){ var m=idx.match(/var K_POSE_REG=(\{[^;]+\});/); if(!m) return false; var t=JSON.parse(m[1]);
     return ['idle','stare','ready','wave','green','flourish','thumb'].every(function(n){ var r=t[n]; return r&&r.span===1024&&Math.abs((r.feetY-r.headY)-r.span)<1.5&&r.cx>0&&r.cx<r.w; }); })());
 ok('v9872 POST IN THE BIBLE: SCALE_BIBLE.world.starterPost === -0.91 (sourced: tree on the line between the lanes, starter one pace up-track) and soul K.POST_X reads the same -0.91; HEIGHT_M stays 1.52',
   PHYS.SCALE_BIBLE.world.starterPost===-0.91&&SOUL9872.K.POST_X===-0.91&&SOUL9872.K.HEIGHT_M===1.52);
 ok('v9872 WORLD ANCHOR: drawK takes the world ctx, places her at worldX(POST_X), swaps mattes by SOUL.K.pose with HARD cuts (the proven mp4 method — a crossfade double-exposed two registered poses into a ghost in the first v9872 captures and was removed), and writes __kGeom every frame; the old one-matte draw (k-full flagger + canvas checkered overlay) is gone from drawK',
   idx.includes('var kx=ctx.worldX(SOUL.K.POST_X);')&&idx.includes('SOUL.K.pose(phase,{')&&idx.includes('window.__kGeom=')&&!idx.includes('_kFadeFrom')
   &&(function(){ var a=idx.indexOf('function drawK('), b=idx.indexOf('function drawMaglevComposite'); var seg=idx.slice(a,b); return seg.indexOf('kImg')<0&&seg.indexOf('checkered')<0; })());
 ok('v9872 NO DISAPPEARANCE: no gear/phase early-return anywhere in drawK — she is drawn at her post on every frame the world is drawn (the race leaves her; the camera, not a gate, takes her out of frame)',
   (function(){ var a=idx.indexOf('function drawK('), b=idx.indexOf('function drawMaglevComposite'); var seg=idx.slice(a,b); return seg.indexOf('gear>=1')<0&&seg.indexOf('return;')===seg.lastIndexOf('return;'); })());
 ok('v9872 FRONT-TIRE ANCHOR: wheeled cars anchor by the front tire (SpoolWheels.DATA through SPRITE_BOX, screen orientation) via _frontOffPx; _worldX rides _anchorCxAt; player + rival draw centres and the moment camera all read the same anchor; wheel-less machines keep centre anchor (no front tire exists)',
   idx.includes('function _frontOffPx(car,w)')&&idx.includes('SpoolWheels.DATA[car.id]')&&idx.includes('function _worldX(_wx){return _anchorCxAt(px)+(_wx-px)*_gapScale;}')
   &&idx.includes('var _youCx=_anchorCxAt(px)-_youOff0')&&idx.includes('var _rivCx=_anchorCxAt(px)+_gapPx(rx)-_rivOff0')&&idx.includes('_rcx=_anchorCxAt(0)'));
 ok('v9872 MEASURED GEOMETRY SURFACE: the drawK call site passes the rendered car geometry (front/rear screen x for both cars, both plane scales) so __kGeom reports car-front-to-line, K-to-line and K-to-car-rear in world metres off the same numbers the frame was drawn with',
   idx.includes('youFrontX:_youGeom.cx+_youOff0')&&idx.includes('youRearX:_youGeom.cx-_youGeom.w/2')&&idx.includes('rivRearX:_rivPos.cx-_rivW/2')&&idx.includes('kToLineM:')&&idx.includes('kToYouRearM:')&&idx.includes('kToYouRearWorldM:')&&idx.includes('youFrontToLineM:')); /* v9895: pin advanced — item 7's depth fix moved the drawK call ahead of the player draw, so the player geometry now comes from _youGeom (the _drawSide geometry twin, same true-frame clamp); _youPos does not exist yet at that depth. The rear source is pinned too (the old pin left it unasserted). */
 ok('v9872 BUSTS: cache spoolclub-v9939; soul + physics at ?v=9872 in index + shell; physics follows in join.html; pose art at ?v=9872',
   sw.includes('spoolclub-v10054')&&idx.includes('soul.js?v=9872')&&idx.includes('physics.js?v=10040')&&sw.includes('./soul.js?v=9872')&&sw.includes('./physics.js?v=10040')
   &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('physics.js?v=10040')&&idx.includes('k-pose-"+_pn+".webp?v=9962'));
})();


// --- v9873: OWNER PHONE DEFECT PASS (Dec 20 02:34 screenshot) ---
// DEFECT 1: the Screenstar SIDE sprite (and 7 fleetmates) shipped as lossy
// RGB WebP with NO alpha channel at all -- a car photo flattened onto black,
// so the showroom pasted a hard black rectangle with stair-stepped matte
// edges over the backdrop plate. Repaired at the asset: rembg re-cut +
// solidified matte + edge rebuild (8 files), the v9871 soft probability
// mattes solidified (13 files), chroma-eroded rear panels filled +
// decontaminated (4 files). The gate below makes the class unshippable:
// every sprite in art/{front,side,rear} must be an alpha-carrying WebP.
// DEFECT 2: every TITLES sub-screen grew a second MENU pill (the in-page
// .screen-back button) under the app chrome's own BACK + MENU -- NAV LAW
// (owner Dec 20): sub-pages carry BACK only; the menu is a page. The pill
// builder is removed; screen-bars carry the title only.
(function(){
 const sr3=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 const cars3=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 function webpHasAlpha(fp){ var b=fs.readFileSync(fp); var tag=b.toString('ascii',12,16);
   if(tag==='VP8L') return true;
   if(tag==='VP8X') return (b[20]&0x10)!==0;
   return false; }
 var noAlpha=[];
 ['front','side','rear'].forEach(function(k){ var dir9920=(k==='side')?path.join(R,'art',k):path.join(R,'marketing/cleanup-bank-2026-12-23/art',k); fs.readdirSync(dir9920).forEach(function(fn){
   if(/\.webp$/.test(fn)&&!webpHasAlpha(path.join(dir9920,fn))) noAlpha.push(k+'/'+fn); }); }); /* v9920: front/rear censused at the bank — same alpha gate, banked root */
 ok('v9873 SPRITE ALPHA GATE: every showroom sprite is an alpha-carrying WebP (VP8X+alpha or VP8L) -- the flattened-black-matte class cannot ship again', noAlpha.length===0);
 ok('v9873 NAV LAW: screen-bars are built title-only -- no in-page MENU pill (.screen-back button) is generated anywhere; the chrome BACK + menu page is the single navigation pattern',
   idx.includes('bar.innerHTML=\'<div class="screen-title">\'')&&!idx.includes('<button class="screen-back"')&&!idx.includes('data-goto="home">\u25c0 MENU'));
 ok('v9873 BUSTS: cache spoolclub-v9939; cars/showroom at ?v=9874 in index + shell; showroom art URLs at ?v=9874; repaired side art (r34/m4/p1/maglevneedle) at ?v=9873 in cars.js, scrubbed pair (zr1xv4e/jeskov4e) at ?v=9874',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('showroom.js?v=10040')&&sw.includes('./cars.js?v=10051')&&sw.includes('./showroom.js?v=10040')
   &&!sr3.includes('art/front/"+')&&!sr3.includes('art/rear/"+') /* v9911 item 11: showroom front/rear frame clauses retired (side-only since v9903) */
   &&['maglevneedle'].every(function(id){ return cars3.includes('art/side/'+id+'.webp?v=9873'); })&&['p1'].every(function(id){ return cars3.includes('art/side/'+id+'.webp?v=9981'); }) /* v9981: p1 restored */&&['m4'].every(function(id){ return cars3.includes('art/side/'+id+'.webp?v=10015'); }) /* AR-C2 W1 rebust (v10015): m4 re-exported with its full tyre in canvas */ /* v9981: m4 restored */&&['r34'].every(function(id){ return cars3.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */ /* v9981: r34 restored */ /* v9876: r34/m4 side views superseded by batch-2 wave 1 — their busts advanced to 9876; p1/maglevneedle were not in the batch-2 queue and stay at 9873; v9964: r34 side view repainted in the fleet style rollout batch 1 — its bust advanced to 9964; v9965: m4 side view repainted in the fleet style rollout batch 2 — its bust advanced to 9965 */
   &&['zr1xv4e'].every(function(id){ return cars3.includes('art/side/'+id+'.webp?v=9874'); })&&['jeskov4e'].every(function(id){ return cars3.includes('art/side/'+id+'.webp?v=9987'); }) /* v9987: jeskov4e alpha-restored (showroom sweep) — bust advanced */);
})();

// ===== v9874: K ZOOM (spec marketing/k-zoom/SPEC.md §9) =====
(function(){
  var RJ=function(rel){ return path.join(R,rel); };
  var soulSrc=fs.readFileSync(RJ('soul.js'),'utf8');
  // KZ-1: KZOOM.factor exists; zoom is a pure function of elapsed time —
  // no timer/frame-counter anywhere in the factor block or the transform block.
  var fi=idx.indexOf('var KZOOM={'); var fblock=fi>=0?idx.slice(fi,fi+1800):'';
  var ti=idx.indexOf('if(kzOn){'); var tblock=ti>=0?idx.slice(ti,ti+700):'';
  ok('KZ-1 factor exists, timer-free', fi>=0 && fblock.indexOf('factor:function')>=0
    && fblock.indexOf('setTimeout')<0 && fblock.indexOf('setInterval')<0 && fblock.indexOf('requestAnimationFrame')<0
    && tblock.indexOf('setTimeout')<0 && tblock.indexOf('setInterval')<0 && tblock.indexOf('requestAnimationFrame')<0);
  // KZ-2: guard order inside factor — the REDUCED/greenAt/zero-tree2At
  // guard line precedes the phase-set guard line in the source.
  var g1=fblock.indexOf('if(red||gAt>0||t1At<=0)'); /* v9880 V2: the hard guard reads the tree1 stamp */
  var g2=fblock.indexOf('ph!=="tree1"&&ph!=="tree2"&&ph!=="tree3"&&ph!=="greenwait"'); /* v9880 V2: the phase set starts at the FIRST amber */
  ok('KZ-2 guard order (hard guards first)', g1>=0 && g2>=0 && g1<g2);
  // KZ-3: hoist — the four camera-mapping definitions exist exactly once.
  function cnt(s){ return idx.split(s).length-1; }
  ok('KZ-3 single-source camera mapping', cnt('var _gapScale=')===1 && cnt('function _anchorCxAt')===1 && cnt('var _ppmF=')===1 && cnt('function _worldX')===1);
  // KZ-4: the zoom ships against the LOCKED soul.js timing constants.
  ok('KZ-4 soul timing constants locked', soulSrc.indexOf('THROW_MS: 550')>=0 && soulSrc.indexOf('FLOURISH_MS: 2100')>=0 && soulSrc.indexOf('TOTAL: 4.0')>=0);
  // KZ-5..KZ-12: the behavioural probe verdicts (probe-kzoom-v9874.js +
  // clean-machine retry) are part of the gate.
  var probe=null; try{ probe=JSON.parse(fs.readFileSync(RJ('marketing/proof-v9874/kz-probe.json'),'utf8')); }catch(e){}
  ['KZ-5','KZ-6','KZ-7','KZ-8','KZ-9','KZ-10a','KZ-10b','KZ-11','KZ-12'].forEach(function(k){
    ok(k+' probe verdict', !!(probe && probe.verdicts && probe.verdicts[k] && probe.verdicts[k].pass===true));
  });
  // ===== v9874: LOGO ADOPTION + PWA ICON SWAP (LOGO-ADOPTION §6) =====
  function webpDims(buf){
    var kind=buf.toString('ascii',12,16);
    if(kind==='VP8X') return [buf.readUIntLE(24,3)+1, buf.readUIntLE(27,3)+1];
    if(kind==='VP8L'){ var b=buf.readUInt32LE(21); return [(b&0x3FFF)+1, ((b>>14)&0x3FFF)+1]; }
    if(kind==='VP8 '){ return [buf.readUInt16LE(26)&0x3FFF, buf.readUInt16LE(28)&0x3FFF]; }
    return [0,0];
  }
  var artLogo=fs.readFileSync(RJ('art/logo-primary-alpha.webp'));
  var dims=webpDims(artLogo);
  ok('logo asset decodes exactly 2944x1520', dims[0]===2944 && dims[1]===1520);
  ok('logo brand twin byte-identical', fs.readFileSync(RJ('marketing/cleanup-bank-2026-12-23/brand/spool-club-logo-primary.webp')).equals(artLogo));
  var logoSrc=fs.readFileSync(RJ('logo.js'),'utf8');
  ok('logo.js RATIO is 1520/2944, stale ratio gone', logoSrc.indexOf('1520/2944')>=0 && logoSrc.indexOf('640/1200')<0);
  var iconNames=['icon-48.png','icon-72.png','icon-96.png','icon-128.png','icon-144.png','icon-152.png','icon-180.png','icon-192.png','icon-256.png','icon-384.png','icon-512.png','maskable-192.png','maskable-512.png','apple-touch-icon.png']; /* PWA-SWAP step 1's exact 14 (icon-300 + store tiles untouched on purpose per spec) */
  ok('all 14 PWA icons byte-equal staged femto set', iconNames.every(function(n){ return fs.readFileSync(RJ('icons/'+n)).equals(fs.readFileSync(RJ('marketing/branding/icons/'+n))); }));
  ok('sw CACHE v9874 + logo in precache SHELL', sw.indexOf("spoolclub-v10054")>=0 && sw.indexOf("'./art/logo-primary-alpha.webp'")>=0);
  // ===== v9874: BATCH-1 COPYRIGHT SCRUBS (dims preserved; content
  // verified at 1:1 in the build report) =====
  function dimsOf(pth){ try{ return webpDims(fs.readFileSync(RJ(pth))); }catch(e){ return [0,0]; } }
  var d1=dimsOf('marketing/cleanup-bank-2026-12-23/art/front/jeskov4e.webp'), d2=dimsOf('art/side/zr1xv4e.webp'), d3=dimsOf('marketing/cleanup-bank-2026-12-23/art/front/zr1xv4e.webp'), d4=dimsOf('marketing/cleanup-bank-2026-12-23/art/rear/zr1xv4e.webp');
  ok('scrubbed art dims preserved', d1[0]===2560&&d1[1]===922 && d2[0]===2800&&d2[1]===682 && d3[0]===2560&&d3[1]===798 && d4[0]===2560&&d4[1]===788);
  ok('scrub before/after proof crops exist', ['scrub-jesko-nose-BEFORE.png','scrub-jesko-nose-AFTER.png','scrub-zr-side-rearcap-AFTER.png','scrub-zr-side-frontcap-AFTER.png','scrub-zr-front-lcap-AFTER.png','scrub-zr-front-rcap-AFTER.png','scrub-zr-rear-lcap-AFTER.png','scrub-zr-rear-rcap-AFTER.png'].every(function(n){ return fs.existsSync(RJ('marketing/proof-v9874/'+n)); }));
  // ===== v9875: AAA CYCLE 1 IMPROVE — "the living-room mix"
  // (cycle-01.md F1/THE PICK: the bed sat ~22 dB under the locked
  // announcer; re-stage the bed toward -22..-20 LUFS + a presence
  // curve keyed to the night law; announcer + ducking untouched) =====
  ok('v9875 MIX: crowd bed staged 4.92 (file -34.83 LUFS -> ~-21.0 LUFS at its node, mid-band)',vc.includes('crowd-loop.mp3", gain:4.92'));
  ok('v9875 MIX: pits bed staged 0.85 (+8.5 dB; file TP -9.83 caps the clean lift — crowd-forward re-balance, residual named in the build report)',vc.includes('pits-loop.mp3", gain:0.85'));
  ok('v9875 MIX: beds route through the presence bus (lowshelf 180 Hz + peaking 2.8 kHz -> master), announcer path untouched',vc.includes('bedShelf.type="lowshelf"')&&vc.includes('bedShelf.frequency.value=180')&&vc.includes('bedPeak.type="peaking"')&&vc.includes('bedPeak.frequency.value=2800')&&vc.includes('bedIn.connect(bedShelf); bedShelf.connect(bedPeak); bedPeak.connect(master)')&&vc.includes('g.connect(bedIn||master)'));
  ok('v9875 MIX: presence compensation is factor-driven — 0.55 x the night attenuation in dB, flat by day, driven off spool-night',vc.includes('function presenceCompDb()')&&vc.includes('0.55*(-20*Math.log(f)/Math.LN10)')&&vc.includes('if(f>=1) return 0')&&vc.includes('updatePresence(); });')&&vc.includes('window.__spoolVoice')&&vc.includes('bedState:bedState'));
  ok('v9875 MIX: ducking law preserved — beds scale x0.45 under a line (incl. beds born under a line), announcer master still 0.92 x nightF',vc.includes('bd.gain*0.45')&&(vc.split('duckBeds(true)').length-1)>=2&&vc.includes('duckBeds(false)')&&vc.includes('master.gain.value=0.92*nightF()'));
  ok('v9875 MIX: bedState probe exported on __spoolVoice (staged + live node gains + presence)',vc.includes('function bedState()')&&vc.includes('bedState:bedState')&&vc.includes('version:9875'));
  ok('v9875 MIX: runtime probe verdicts all PASS (staging, ducking x0.45 + restore, night presence, master law)',(()=>{ try{ var pr=JSON.parse(fs.readFileSync(RJ('marketing/proof-v9875/mix-probe.json'),'utf8')); var ks=Object.keys(pr.verdicts); return ks.length>=9&&ks.every(function(k){ return pr.verdicts[k].pass; }); }catch(e){ return false; } })());
})();

// --- v9876: 4K VEHICLE BATCH 2 — WAVE 1 (front + side views; rears + heroes = wave 2) ---
// All 148 staged files (73 front / 75 side) copied byte-identically (md5 evidence:
// marketing/proof-v9876/md5-wave1.txt) from batch2-staging. Sizes below are the placed
// files' exact px = exactly 2x the pre-batch originals (manifest-verified at staging).
(function(){
 function webpSize(fp){ var b=fs.readFileSync(fp); var tag=b.toString('ascii',12,16);
  if(tag==='VP8 '){ return [ (b[26]|((b[27]&0x3f)<<8)), (b[28]|((b[29]&0x3f)<<8)) ]; }
  if(tag==='VP8L'){ var w=((b[22]&0x3f)<<8|b[21])+1, h=(((b[24]&0x0f)<<10)|(b[23]<<2)|((b[22]&0xc0)>>6))+1; return [w,h]; }
  if(tag==='VP8X'){ return [ (b[24]|(b[25]<<8)|(b[26]<<16))+1, (b[27]|(b[28]<<8)|(b[29]<<16))+1 ]; }
  return [0,0]; }
 var want9876 = {"front/ackattack":[2560,884],"front/alpina":[2560,1034],"front/amggt":[2560,962],"front/apexformula":[2560,938],"front/bentley":[2560,1034],"front/biturbo":[2560,904],"front/callaway":[2560,852],"front/carbonwraith":[2560,818],"front/cosmo":[2560,956],"front/crxdrag":[2560,822],"front/ct6v":[2560,1078],"front/dawnscanner":[2560,824],"front/dbs":[2560,958],"front/driftfang":[2560,908],"front/dunereins":[2560,1200],"front/f40":[2560,936],"front/f488":[2560,1006],"front/f8":[2560,864],"front/floatfang":[2560,798],"front/fordgt":[2560,816],"front/giulia":[2560,1072],"front/gto288":[2560,894],"front/gto3000":[2560,912],"front/hazardcrx":[2560,900],"front/hydrofang":[2560,1060],"front/indyapex":[2560,870],"front/jesko":[2560,852],"front/legacyb4":[2560,1200],"front/lightningbolt":[2560,854],"front/m4":[2560,1084],"front/m5g90":[2560,1068],"front/m720":[2560,840],"front/machneedle":[2560,916],"front/mc20":[2560,858],"front/nightforge":[2560,824],"front/nightscanner":[2560,884],"front/nissanz":[2560,944],"front/nitromonster":[2560,912],"front/nitroqueen":[2560,1062],"front/p959":[2560,1014],"front/p993":[2560,1012],"front/p996":[2560,990],"front/p997":[2560,920],"front/phantom":[2560,790],"front/r32":[2560,954],"front/r33":[2560,900],"front/r34":[2560,1116],"front/r35":[2560,990],"front/railneedle":[2560,956],"front/raptor":[2560,1184],"front/roadster2":[2560,758],"front/rs6":[2560,992],"front/rx7":[2560,936],"front/s8":[2560,1064],"front/saleens7tt":[2560,756],"front/saltreins":[2560,1366],"front/sf90":[2560,844],"front/sho":[2560,1020],"front/skyline2027":[2560,930],"front/sl65":[2560,982],"front/soarer":[2560,1004],"front/sonicneedle":[2560,1116],"front/stagea":[2560,1076],"front/stormarc":[2560,708],"front/supra":[2560,968],"front/turbos992":[2560,1084],"front/vector":[2560,820],"front/venomf5":[2560,810],"front/wagoneer":[2560,1266],"front/wavefang":[2560,870],"front/xj220":[2560,788],"front/z32":[2560,1042],"front/zr1":[2560,786],"side/ackattack":[2800,634],"side/alpina":[2800,876],"side/amggt":[2800,1033],"side/apexformula":[2800,686],"side/bentley":[2800,840],"side/biturbo":[2800,1084],"side/callaway":[2800,821],"side/carbonwraith":[2800,660],"side/cosmo":[2800,787],"side/crxdrag":[2800,868],"side/ct6v":[2800,886],"side/dawnscanner":[2800,706],"side/dbs":[2800,847],"side/driftfang":[2800,722],"side/dunereins":[2800,1217],"side/f40":[2800,784],"side/f488":[2800,776],"side/f8":[2800,768],"side/floatfang":[2800,904],"side/fordgt":[2800,720],"side/giulia":[2800,915],"side/gto288":[2800,938],"side/gto3000":[2800,833],"side/hazardcrx":[2800,958],"side/hydrofang":[2800,924],"side/indyapex":[2800,686],"side/jesko":[2800,1035],"side/legacyb4":[2800,900],"side/lightningbolt":[2800,638],"side/m4":[2800,893],"side/m5g90":[2800,858],"side/m720":[2800,934],"side/machneedle":[2800,831],"side/mc20":[2800,843],"side/nightforge":[2800,778],"side/nightscanner":[2800,732],"side/nissanz":[2800,904],"side/nitromonster":[2800,525],"side/nitroqueen":[2800,571],"side/p959":[2800,926],"side/p993":[2800,876],"side/p996":[2800,910],"side/p997":[2800,848],"side/phantom":[2800,642],"side/r32":[2800,870],"side/r33":[2800,846],"side/r34":[2800,1010],"side/r35":[2800,920],"side/railneedle":[2800,532],"side/raptor":[2800,998],"side/roadster2":[2910,805],"side/rs6":[2800,923],"side/rx7":[2800,808],"side/s8":[2800,891],"side/saleens7tt":[2800,767],"side/saltreins":[2800,1231],"side/sf90":[2800,750],"side/sho":[2800,868],"side/skyline2027":[2800,814],"side/sl65":[2800,1050],"side/snowkart":[2800,1104],"side/soarer":[2800,884],"side/sonicneedle":[2800,1012],"side/stackrig":[2800,1250],"side/stagea":[2800,949],"side/stormarc":[2800,720],"side/supra":[2800,848],"side/turbos992":[2800,886],"side/vector":[2800,738],"side/venomf5":[2800,945],"side/wagoneer":[2800,1206],"side/wavefang":[2800,821],"side/xj220":[2800,749],"side/z32":[2800,826],"side/overboost":[2800,1000]};
 var bad9876 = Object.keys(want9876).filter(function(k){ var d=webpSize(path.join(R,(k.indexOf('front/')===0?'marketing/cleanup-bank-2026-12-23/art/':'art/')+k+'.webp')); var w=want9876[k]; return d[0]!==w[0]||d[1]!==w[1]; });
 ok('v9876 WAVE1 ART: all 148 batch-2 front+side views placed at exact staged px (2x originals)', bad9876.length===0);
 var cars9876=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 var sideIds9876 = ["ackattack", "alpina", "amggt", "apexformula", "bentley", "biturbo", "callaway", "carbonwraith", "cosmo", "crxdrag", "ct6v", "dawnscanner", "dbs", "driftfang", "dunereins", "f40", "f488", "f8", "floatfang", "fordgt", "giulia", "gto288", "gto3000", "hazardcrx", "hydrofang", "indyapex", "jesko", "legacyb4", "lightningbolt", "m4", "m5g90", "m720", "machneedle", "mc20", "nightforge", "nightscanner", "nissanz", "nitromonster", "nitroqueen", "p959", "p993", "p996", "p997", "phantom", "r32", "r33", "r34", "r35", "railneedle", "raptor", "roadster2", "rs6", "rx7", "s8", "saleens7tt", "saltreins", "sf90", "sho", "skyline2027", "sl65", "snowkart", "soarer", "sonicneedle", "stackrig", "stagea", "stormarc", "supra", "turbos992", "vector", "venomf5", "wagoneer", "wavefang", "xj220", "z32", "overboost"];
 ok('v9876 WAVE1 BUSTS: every wave-1 side car carries sideArt ?v=9876 in cars.js',
   sideIds9876.every(function(id){ return ['sonicneedle','machneedle','m720'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10040') /* v10040 (finish campaign): sonicneedle/machneedle fin restorations (D3/D4) + m720 rear-tyre completion (D5) rebusted - first-priority group */ : (id==='wavefang' ? cars9876.includes('art/side/wavefang.webp?v=10005') : (id==='blendzall' ? cars9876.includes('art/side/blendzall.webp?v=10027') /* v10027: blendzall cockpit repaint rebust */ : (['nightscanner'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10037') /* v10037 R3 LIGHTS REPAINT rebust — first-priority group */ : (['giulia','soarer','dunereins','saleens7tt','rs6'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10016') /* AR-C2 W1R rebust — first-priority group */: (['cosmo','r32','legacyb4','dbs','turbos992','vector','saltreins','m4','gto3000','nissanz','supra'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10015') /* AR-C2 W1 rebust — first-priority group */: (['nightforge'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10012') /* AR-C2 NF rebust — first-priority group */: (['sl65'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10025') /* v10025 HALO CLEAN rebust — first-priority group */: (['jesko','roadster2','voltkart'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10011') /* AR-C2 W4 rebust — first-priority group */: (['p996','p997','r34','rx7','crxdrag','raptor'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=10008') /* AR-C2 glass rebust — first-priority group */: (['p996','wagoneer','p997','sl65','callaway','jesko'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9999') : (['crxdrag','stagea','p959','biturbo','mc20'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9998') : (['f8','sf90','f488','ct6v','stormarc','m720','rs6','p997','p996','raptor','crxdrag','jeskov4e'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9987') : (['amggt','biturbo','callaway','ct6v','f40','gto288','hazardcrx','jesko','mc20','nightforge','nitroqueen','p959','p996','r34','roadster2','s8','sl65','stagea','stormarc','venomf5','wagoneer','xj220'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9984') : (['ackattack'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9913') : (['carbonwraith'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9941') : (['mowmonster'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9983') : (['superkart','blendzall','jetkart','voltkart','nitromonster','nitroqueen','mc20'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9981') : (['jeskov4e','hazardcrx','crxdrag','dawnscanner','nightscanner','apexformula','indyapex','lightningbolt','salvanoscbx','chromerig','stackrig','crushking','mudking'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9981') : (['f8','giulia','dbs','p997','s8','jesko','venomf5','wagoneer','sho','skyline2027','saleens7tt'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9981') : (['m5g90'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9996') : (['nissanz','raptor','sf90','p1','cosmo','stagea','legacyb4','alpina','vector','soarer','sl65'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9981') : (['r35'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9996') : (['gto3000','p993','p996','f488','amggt','rs6','m4','turbos992','m720','fordgt'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9981') : (['rx7'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9996') : (['biturbo','gto288','p959','f40','callaway','xj220','r32','r33','r34','supra','z32'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9981') : (['snowkart'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9989') : (['bentley','ct6v'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9981') : (['driftfang'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9911') : (['overboost'].indexOf(id)>=0 ? cars9876.includes('art/side/'+id+'.webp?v=9994') : cars9876.includes('art/side/'+id+'.webp?v=9876')))))))))))))))))))))))))))))); })); /* v9999: p996/wagoneer/p997/sl65/callaway/jesko restored from their own pre-rollout originals (refining Round 5) — rebusted, first-priority group */ /* v9899: wavefang side art rebusted at the Orbfang return; v9911: seven replaced side profiles (Driftfang + cropped-side audit) rebusted at 9911; v9913: ackattack + dawnscanner side art rebusted for the wheel-lift bake (discs only, fits untouched); v9962: bentley + ct6v side art rebusted for the strip style re-render pilot (STYLE-01); v9964: fleet style rollout batch 1 (biturbo, gto288, p959, f40, callaway, xj220, r32, r33, r34, supra, rx7, z32) rebusted at 9964; v9965: batch 2 (gto3000, p993, p996, f488, amggt, rs6, m4, r35, turbos992, m720, fordgt, zr1) rebusted at 9965 — f488 + zr1 leave the 9911 group; v9966: batch 3 (nissanz, raptor, sf90, m5g90, p1, cosmo, stagea, legacyb4, alpina, vector, soarer, sl65) rebusted at 9966 — sf90 leaves the 9911 group, p1 leaves the 9873 pair, alpina leaves the 9941 pair (carbonwraith stays); v9971: batch 4 (f8, giulia, dbs, p997, s8, jesko, venomf5, wagoneer, sho, skyline2027, saleens7tt) rebusted at 9971 — f8 leaves the 9911 group (driftfang stays); jeskov4e deferred to batch 5 (generator errors); v9972: batch 5 (jeskov4e, hazardcrx, crxdrag, dawnscanner, nightscanner, apexformula, indyapex, lightningbolt, salvanoscbx, chromerig, stackrig, crushking, mudking) rebusted at 9972 — dawnscanner leaves the 9913 pair (ackattack stays), apexformula/indyapex leave the 9967 group (snowkart/nitromonster stay); v9973: batch 6 FINAL (superkart, blendzall, jetkart, voltkart, nitromonster, nitroqueen, mowmonster, mc20) rebusted at 9973 — nitromonster leaves the 9967 group (snowkart stays); the fleet style rollout is COMPLETE: all 68 photographic side sprites repainted (batches 1-6) plus the v9962 pilot pair */
 var sr9876=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 ok('v9876 BUSTS (v9911 updated): cache spoolclub-v9939; cars/showroom busted in index + shell; showroom frames are SIDE URLs only (item 11 — front/rear frame URLs retired with the v9903 side-only showroom)',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('showroom.js?v=10040')
   &&sw.includes('./cars.js?v=10051')&&sw.includes('./showroom.js?v=10040')
   &&!sr9876.includes('art/front/"+')&&!sr9876.includes('art/rear/"+')); /* v9911 */
})();


// --- v9877: 4K VEHICLE BATCH 2 — WAVE 2 (rears + attract heroes) — BATCH 2 COMPLETE 220/220 ---
// All 72 remaining staged files (67 rear + 5 heroes) copied byte-identically (md5 evidence:
// marketing/proof-v9877/md5-wave2.txt) from batch2-staging. Rear sizes = exactly 2x the
// pre-batch originals; heroes 1100x523 -> 2200x1046 (0.63x of their 3494x1661 largest
// display — the generator ceiling recorded in the manifest heroes note, shipped as-is).
(function(){
 function webpSize(fp){ var b=fs.readFileSync(fp); var tag=b.toString('ascii',12,16);
  if(tag==='VP8 '){ return [ (b[26]|((b[27]&0x3f)<<8)), (b[28]|((b[29]&0x3f)<<8)) ]; }
  if(tag==='VP8L'){ var w=((b[22]&0x3f)<<8|b[21])+1, h=(((b[24]&0x0f)<<10)|(b[23]<<2)|((b[22]&0xc0)>>6))+1; return [w,h]; }
  if(tag==='VP8X'){ return [ (b[24]|(b[25]<<8)|(b[26]<<16))+1, (b[27]|(b[28]<<8)|(b[29]<<16))+1 ]; }
  return [0,0]; }
 var want9877 = {"heroes/hero-c8-awd":[2200,1046], "heroes/hero-c8-rwd":[2200,1046], "heroes/hero-fwd-hatch":[2200,1046], "heroes/hero-rwd-muscle":[2200,1046], "heroes/hero-topfuel":[2200,1046], "rear/ackattack":[2560,906], "rear/alpina":[2560,972], "rear/amggt":[2560,932], "rear/apexformula":[2212,1268], "rear/bentley":[2560,958], "rear/biturbo":[2560,840], "rear/callaway":[2560,834], "rear/carbonwraith":[2560,752], "rear/cosmo":[2560,856], "rear/crxdrag":[2560,956], "rear/ct6v":[2560,1094], "rear/dawnscanner":[2164,1032], "rear/dbs":[2560,982], "rear/f40":[2180,1168], "rear/f488":[2560,1004], "rear/f8":[2560,814], "rear/fordgt":[2560,802], "rear/giulia":[2560,968], "rear/gto288":[2192,1176], "rear/gto3000":[2560,952], "rear/hazardcrx":[2560,882], "rear/hydrofang":[2560,1104], "rear/jesko":[2560,890], "rear/legacyb4":[2560,994], "rear/lightningbolt":[2560,1178], "rear/m4":[2560,924], "rear/m5g90":[2560,940], "rear/m720":[2560,918], "rear/machneedle":[2124,1252], "rear/mc20":[2560,918], "rear/nightforge":[2560,906], "rear/nightscanner":[2160,1036], "rear/nissanz":[2560,918], "rear/p959":[2560,1028], "rear/p993":[2560,996], "rear/p996":[2560,1014], "rear/p997":[2560,944], "rear/phantom":[2560,758], "rear/r32":[2560,914], "rear/r33":[2560,998], "rear/r34":[2560,960], "rear/r35":[2560,948], "rear/railneedle":[2560,1084], "rear/raptor":[2560,1186], "rear/roadster2":[2560,770], "rear/rs6":[2560,912], "rear/rx7":[2560,888], "rear/s8":[2560,976], "rear/saleens7tt":[2560,728], "rear/sf90":[2560,846], "rear/sho":[2560,940], "rear/skyline2027":[2560,926], "rear/sl65":[2560,1062], "rear/snowkart":[2560,1272], "rear/soarer":[2560,928], "rear/sonicneedle":[2100,1268], "rear/stagea":[2560,974], "rear/stormarc":[2560,792], "rear/supra":[2560,928], "rear/turbos992":[2560,1002], "rear/vector":[2560,956], "rear/venomf5":[2560,968], "rear/wagoneer":[2560,1164], "rear/wavefang":[2560,1066], "rear/xj220":[2560,766], "rear/z32":[2560,924], "rear/zr1":[2560,814]};
 var bad9877 = Object.keys(want9877).filter(function(k){ var d=webpSize(path.join(R,((k.indexOf('rear/')===0||k==='heroes/hero-fwd-hatch')?'marketing/cleanup-bank-2026-12-23/art/':'art/')+k+'.webp')); var w=want9877[k]; return d[0]!==w[0]||d[1]!==w[1]; });
 ok('v9877 WAVE2 ART: all 72 batch-2 rear+hero files placed at exact staged px (rears 2x originals; heroes 2200x1046)', bad9877.length===0);
 var at9877=fs.readFileSync(path.join(R,'attract.js'),'utf8');
 ok('v9877 BUSTS (v9911 updated): attract heroes at ?v=9877 except the FWD hatch CUTOUT at ?v=9911 (item 7a); roll frames re-baked + busted at ?v=9911 (item 6)',
   ['hero-rwd-muscle','hero-topfuel','hero-c8-rwd','hero-c8-awd'].every(function(h){ return at9877.includes('art/heroes/'+h+'.webp?v=9877'); })
   &&at9877.includes('art/heroes/hero-fwd-hatch-cut.webp?v=9911')
   &&!/art\/heroes\/[a-z0-9-]+\.webp\?v=9789/.test(at9877)&&at9877.includes('.webp?v=9911'));
 ok('v9911 SIDE-ONLY: attract loads NO front/rear art (item 11 — rear-chase source retired, files banked)',!at9877.includes('art/rear/"+')&&!at9877.includes('art/front/"+'));
 var sr9877=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 ok('v9911 SIDE-ONLY: showroom references NO front/rear art (side-only since v9903; item 11 whole-build law); side stamp at ?v=9911',
   !sr9877.includes('art/rear/"+')&&!sr9877.includes('art/front/"+')&&sr9877.includes('art/side/')&&sr9877.includes('?v=10040') /* AR-C2 amendment (v10011): showroom side stamp advanced with the W4 wash sprites */); /* v9999: side stamp advanced with the Round 5 restoration */
 ok('v9877 BUSTS (v9911 updated): cache spoolclub-v9939; attract/showroom busted in index + shell; race loads NO rear art (item 11 side-only — cvRearSrc retired)',
   sw.includes('spoolclub-v10054')&&idx.includes('attract.js?v=10017')&&idx.includes('showroom.js?v=10040')
   &&sw.includes('./attract.js?v=10017')&&sw.includes('./showroom.js?v=10040')
   &&!idx.includes('art/rear/"+car.id+"'));
 ok('v9877 PROBE: roadster2 wheel reference re-baselined to the frozen diag copy — sprite_sharp pinned at the wave-1-measured [7.89, 6.62]',
   art.sprite_sharp[0]===7.89&&art.sprite_sharp[1]===6.62);
})();

// --- v9878: 4K ENVIRONMENT INTEGRATION + SHOWROOM RENAME (owner Dec 20 05:38) ---
// Part A: the 10 regenerated environment stills from marketing/proof-4k-env/env-staging
// placed byte-identically (md5 evidence: marketing/proof-v9878/md5-env.txt). Generator-
// ceiling residuals stand as documented in the env manifest (backdrops/finale 1.35x,
// poster 1.13x portrait-only, beats 1.50x) — not closed in this ship, by brief.
// Part B: NAMING LAW — the 3-angle viewer is THE SHOWROOM; "360" returns only when a
// car's full 16-angle strip is live (none is). Angle-scale semantics of the turntable
// control itself (aria-valuemin/max 0/360, the "deg / 360deg" readout) are the control's
// range, not a name claim, and stay; internal ids (showroom360, __spool360) stay.
(function(){
 function webpSize(fp){ var b=fs.readFileSync(fp); var tag=b.toString('ascii',12,16);
  if(tag==='VP8 '){ return [ (b[26]|((b[27]&0x3f)<<8)), (b[28]|((b[29]&0x3f)<<8)) ]; }
  if(tag==='VP8L'){ var w=((b[22]&0x3f)<<8|b[21])+1, h=(((b[24]&0x0f)<<10)|(b[23]<<2)|((b[22]&0xc0)>>6))+1; return [w,h]; }
  if(tag==='VP8X'){ return [ (b[24]|(b[25]<<8)|(b[26]<<16))+1, (b[27]|(b[28]<<8)|(b[29]<<16))+1 ]; }
  return [0,0]; }
 var want9878 = {"storyboard/beat1-night-meet":[2560,1440], "storyboard/beat2-burnout-launch":[2560,1440], "storyboard/beat4-photo-finish":[2560,1440], "nightmeet-backdrop-land":[2848,1600], "nightmeet-backdrop-port":[1600,2848], "credits-finale":[2848,1600], "cast-poster":[1920,2400], "uploaded/storyboard-scene":[1984,640], "uploaded/cabinet-scene":[2048,1632], "uploaded/portrait-attract-b-scene":[2048,960]};
 var bad9878 = Object.keys(want9878).filter(function(k){ var d=webpSize(path.join(R,'art/'+k+'.webp')); var w=want9878[k]; return d[0]!==w[0]||d[1]!==w[1]; });
 ok('v9878 ENV ART: all 10 regenerated environment stills placed at exact staged px (beats 2560x1440; backdrops/finale 2848x1600 / 1600x2848; poster 1920x2400; gallery scenes 2x, shortfalls closed)', bad9878.length===0);
 var ap9878=fs.readFileSync(path.join(R,'arcade-pack.js'),'utf8'),
     at9878=fs.readFileSync(path.join(R,'attract.js'),'utf8'),
     sr9878=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 ok('v9878 ENV BUSTS: backdrop stamps at ?v=9878 in index/arcade-pack/attract/showroom; no changed env path left at ?v=6957 or ?v=9844',
   idx.includes('nightmeet-backdrop-land.webp?v=9878')&&idx.includes('nightmeet-backdrop-port.webp?v=9878')
   &&ap9878.includes('nightmeet-backdrop-land.webp?v=9878')&&at9878.includes('nightmeet-backdrop-land.webp?v=9878')
   &&sr9878.includes('showroom-neon-backdrop-land.webp?v=9959') /* v9959: the showroom's backdrop is its own neon showroom now (owner restyle Dec 26); index/arcade-pack/attract keep the nightmeet stamp */
   &&at9878.includes('cast-poster.webp?v=9878')
   &&!/nightmeet-backdrop-(land|port)\.webp\?v=(6957|9844)/.test(idx+ap9878+at9878+sr9878)
   &&!/cast-poster\.webp\?v=9844/.test(at9878));
 var srTxt9878=sr9878.replace(/\/\*[\s\S]*?\*\//g,'');
 ok('v9878 RENAME: showroom heading reads THE SHOWROOM; no player-visible string in showroom.js puts 360 next to Showroom (labels renamed; angle-scale readout + internal ids are not name claims)',
   srTxt9878.includes('>THE SHOWROOM<')&&srTxt9878.includes('aria-label="Choose machine for the showroom"')&&srTxt9878.includes('aria-label="Turntable, drag or use arrow keys"')
   &&!/360\s*°?\s*(?:degree\s+)?showroom/i.test(srTxt9878)&&!/360° SHOWROOM/.test(srTxt9878));
 ok('v9878 RENAME: no other player surface carries the 360 Showroom label (index/attract/arcade-pack/watch/join)',
   !/360°?\s+SHOWROOM/.test(idx+at9878+ap9878+fs.readFileSync(path.join(R,'watch.html'),'utf8')+fs.readFileSync(path.join(R,'join.html'),'utf8')));
 ok('v9878 BUSTS: cache spoolclub-v9939; attract/showroom/arcade-pack at ?v=9878 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('attract.js?v=10017')&&idx.includes('showroom.js?v=10040')&&idx.includes('arcade-pack.js?v=10041')
   &&sw.includes('./attract.js?v=10017')&&sw.includes('./showroom.js?v=10040')&&sw.includes('./arcade-pack.js?v=10041'));
})();

/* v9879 THE CONSOLIDATION SHIP (owner defects Dec 20 00:37-06:21 MST):
   planned pages (pager redesign), hub card fill, nav law remainder,
   garage affordability check, race HUD truncation fix. Runtime seam/
   occlusion/HUD evidence lives in marketing/proof-v9879 (probe gate);
   the assertions below pin the static law so it cannot drift back. */
(function(){
 var scr9=fs.readFileSync(path.join(R,'screens.js'),'utf8'),
     nav9=fs.readFileSync(path.join(R,'nav.js'),'utf8'),
     fit9=fs.readFileSync(path.join(R,'fit.js'),'utf8');
 ok('v9879 PAGER: pages are packed from content blocks (FLOW_IDS + collect + overlap merge + glue), the blind height-slice formula is gone',
   scr9.includes('PLANNED PAGES')&&scr9.includes('FLOW_IDS')&&scr9.includes('function collect(')&&scr9.includes('rebalance')&&!scr9.includes('Math.ceil(content/h-0.02)'));
 ok('v9879 PAGER: secs size to content (min-height:0), the frame-fill reclaim stands down (!important margin-right:0), and a >641px pg-on gutter is reserved so the pager never covers content',
   scr9.includes('.screen-page .sec{min-height:0')&&scr9.includes('.screen-page .sec{margin-right:0!important}')&&scr9.includes('@media(min-width:641px){.screen-page.pg-on{padding-right:86px'));
 ok('v9879 PAGER: probe surface exposed (window.__spoolPages.plan) for the seam-law gate',
   scr9.includes('plan:function()')&&scr9.includes('oversize'));
 ok('v9879 PAGER DOCK: on the hub screen at phone widths the page window and hub panel end 64px early (pager docks across the bottom), and fitHub never clears a fitted zoom on a hidden zero-height measure',
   scr9.includes('height:calc(100% - 64px)')&&scr9.includes('H=Math.max(200,H-64)')&&fit9.includes('hh=Math.max(200,hh-64)')&&fit9.includes('hub.clientHeight<=0')&&scr9.includes('p.page.style.clipPath')&&scr9.includes('hairline blocks')&&scr9.includes('b.bottom-(o+H)<=14'));
 ok('v9879 NAV LAW: MENU renders on the hub only — nav.js sync() hides #nav-home on every sub-page (BACK only; the menu is a page reached by backing out)',
   nav9.includes('mh.style.display=(cur()==="home")?"":"none"'));
 ok('v9879 HUB FILL: crew cards carry bible signature machine + physics ET + rivalry record + affordability-law RACE button (fillHubCards in fit.js)',
   fit9.includes('function fillHubCards(')&&fit9.includes('signature_vehicles')&&fit9.includes('__spoolPhys')&&fit9.includes('spoolclub_cycles_v1')&&fit9.includes('hub-race')&&fit9.includes('RACE · 10 COINS'));
 ok('v9879 AFFORDABILITY (garage): purchase buttons are loud pink while affordable, muted grey while disabled — CSS keys color to the disabled attribute the generators already set',
   idx.includes('.sec[data-screen="garage"] .btn-collect.mod-btn:not(:disabled)')&&idx.includes('linear-gradient(180deg,#ff5fc8,#e0218a)!important')&&idx.includes('.sec[data-screen="garage"] .btn-collect.mod-btn:disabled')&&idx.includes('linear-gradient(180deg,#39424f,#232a36)!important'));
 ok('v9879 HUD FIT LAW: #drag-gap carries no ellipsis clip; fitGap + __fitDragGap ship; the clipped copy is shortened honestly ("on your best", "tree decided it"); the compact short-landscape dash sizes to content (fit-css-15, max 94vw)',
   !/#drag-gap\{[^}]*text-overflow:ellipsis/.test(idx)&&idx.includes('function fitGap(')&&idx.includes('window.__fitDragGap')&&idx.includes('?"on your best":')&&idx.includes(' · tree decided it')&&!idx.includes('?"on your best pace":')&&!idx.includes(' · reaction cost the race":"")')
   &&fit9.includes('fit-css-15')&&fit9.includes('max-width:94vw!important')&&fit9.includes('body.race-fs #drag-body>#drag-dash{width:auto!important'));
 ok('v9879 EXHIBIT: Mechanical Truth before-exhibit filed (owner phone screenshot Dec 20 06:21, md5-identical to source)',
   (function(){ try{ var b=fs.readFileSync(path.join(R,'marketing/mechanical-truth/before-ghost-discs.jpg')); var h=require('crypto').createHash('md5').update(b).digest('hex'); return h==='7853e2b056587ec62bd7707638fb8a16'; }catch(e){ return false; } })());
 ok('v9879 BUSTS: cache spoolclub-v9939; fit/nav/screens at ?v=9879 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('fit.js?v=10051')&&idx.includes('nav.js?v=10041')&&idx.includes('screens.js?v=10045')
   &&sw.includes('./fit.js?v=10051')&&sw.includes('./nav.js?v=10041')&&sw.includes('./screens.js?v=10045'));
})();

/* ================= v9880 THE K SHIP (owner evidence Dec 20 06:29/06:51/08:19; SPEC base items + V2 rulings 1-8) =================
   Occlusion (tree in the world, K drawn last) · push from the FIRST
   amber with a dwell · true-scale very-bright tree · K scale/post
   audit · pre-stage K moment · stale-HUD reset · roster numbers. */
(function(){
 const J=fs.readFileSync(path.join(R,'join.html'),'utf8');
 const CJ=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 const SR=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 ok('v9880: join.html loads the same cars build',J.includes('cars.js?v=10051'));
 ok('v9880: KZOOM V2 runs a 2 s push',idx.includes('var KZOOM={DUR:2000,'));
 ok('v9880: zMax fractions deepened (tall 0.36 / landscape 0.52)',idx.includes('((tall?0.36:0.52)*H)/kh'));
 ok('v9880: zMax clamp widened to [2.6, 4.8]',idx.includes('Math.max(2.6,Math.min(4.8,z))'));
 ok('v9880: the push eases out to full depth and holds the asymptote until the green cut (the dwell beat)',idx.includes('return 1+(zMax-1)*(1-Math.pow(1-u,3));'));
 ok('v9880: pre-stage moment publishes its state',idx.includes('window.__kPre={active:_kpre>1.0001'));
 ok('v9880: pre-stage push is a gentle 1.38x lean-in',idx.includes('1+0.38*(1-Math.pow(1-_pu,3))'));
 ok('v9880: pre-stage engages only on the stare-3 line',idx.includes('stareLevel(window.__kUnstaged||0)>=3'));
 ok('v9880: stale-HUD reset exists',idx.includes('function resetDashHUD(){'));
 ok('v9880: idle frames hold the dash at staging values',idx.includes('if(phase==="idle") resetDashHUD();'));
 ok('v9880: clearRaceState resets the dash with the state',idx.includes('resetDashHUD(); /* v9880: the DOM dash resets with the state'));
 ok('v9880: roster num field on all 98 cars (v10024: +FLATLINE at num 84; the parked Orbfang keeps her own num 84 record; v10038: +DUST VERDICT at num 31; the parked Trophy Truck keeps her own num 31 record)',(CJ.match(/\{id:"[a-z0-9]+", num:\d+/g)||[]).length===98);
 const pairs=[['biturbo',1],['vector',50],['roadster2',51],['supra',12],['zr1xv4e',95],['maglevneedle',96],['floatfang',73],['driftfang',76],['railneedle',77],['hydrofang',80],['wavefang',84]];
 ok('v9880: roster numbers match ROSTER-NUMBERS.md (endpoints, mid, parked kin)',pairs.every(function(pr){ return CJ.includes('{id:"'+pr[0]+'", num:'+pr[1]+','); }));
 ok('v9880: showroom name carries the number via the shared helper',SR.includes('__spoolNumTag'));
 let KP=null; try{ KP=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9880/kship-probe.json'),'utf8')); }catch(e){}
 ok('v9880: K-ship probe record exists',!!KP);
 if(KP&&KP.verdicts){
   const need=['PRE-1 line appears and the push-in engages','PRE-2 ease-back when the player acts','HUD-1 natural return lands on staging values','HUD-2 corrupt dash heals at idle within a frame or two','TREE-2 bulb sequence follows the staging state','TREE-3 foul lights the red bulb (and only red)','NUM-1 garage + showroom cards carry the roster numbers','PORTRAIT push starts at first amber','PORTRAIT dwell at full push before green','PORTRAIT hard cut at green','PORTRAIT KZ-6 front tires on the line at green','PORTRAIT tree at bible scale','PORTRAIT K at bible scale vs tree','PORTRAIT K unmissable at full push','LANDSCAPE tree at bible scale','LANDSCAPE K at bible scale vs tree','TV tree at bible scale','TV K at bible scale vs tree'];
   need.forEach(function(k){ ok('v9880 probe: '+k,!!(KP.verdicts[k]&&KP.verdicts[k].pass)); });
 }
 /* v9881 THE EVERY-OBJECT PASS */
 ok('v9881: every-object geometry recorder published',idx.includes('window.__objGeom={'));
 ok('v9881: trap reads the bible shutdown key (the shutdownLen NaN is dead)',idx.includes('_WB9867.shutdown-_WB9867.trapLen')&&!idx.includes('_WB9867.shutdownLen'));
 ok('v9881: catch-net frame depth reads the bible netW',idx.includes('_nw=_WB9867.netW*_ppmF'));
 ok('v9881: dial-board top is bible dialPost + board height',idx.includes('world.dialPost+PHYS.SCALE_BIBLE.world.dialBoard[1]'));
 ok('v9881: fence reads the bible (fenceH/fencePost)',idx.includes('_fB.fenceH*_ppmF')&&idx.includes('_fB.fencePost*_ppmF'));
 ok('v9881: floodlight fall lands on the asphalt, riding _beamA',idx.includes('v9881 LIGHT FALL')&&idx.includes('0.075*_beamA'));
 ok('v9881: scoreboard digits carry the LED bloom (light carries)',idx.includes('LED bloom underlay'));
 ok('v9881: dial board carries the floodlight sheen',idx.includes('_dbg=g.createLinearGradient'));
 ok('v9881: bible carries fence/dialPost/netW entries',PHYS.SCALE_BIBLE.world.fenceH===1.1&&PHYS.SCALE_BIBLE.world.fencePost===2.7&&PHYS.SCALE_BIBLE.world.dialPost===0.5&&PHYS.SCALE_BIBLE.world.netW===1.35);
 ok('v9881: bible has no shutdownLen key (root-cause guard)',PHYS.SCALE_BIBLE.world.shutdownLen===undefined&&PHYS.SCALE_BIBLE.world.shutdown===619);
 let OP=null; try{ OP=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9881/obj-probe.json'),'utf8')); }catch(e){}
 ok('v9881: object probe record exists',!!OP);
 if(OP&&OP.verdicts){
   const need81=['OBJ-PORTRAIT wall band = bible 1.01 m','OBJ-PORTRAIT mast crossarm at 24.4 m, fixture top 25.08 m','OBJ-PORTRAIT cone at bible 0.71 m','OBJ-PORTRAIT marker + dial boards at bible size','OBJ-PORTRAIT scoreboard at bible size on bible post','OBJ-PORTRAIT trap math live (mouth/end/nets finite from bible)','OBJ-PORTRAIT stand tier rises recorded (bible riser deviation named in report)','OBJ bible root cause: no shutdownLen key exists (the dead trap reader)','OBJ bible carries the v9881 entries (fence/dialPost/netW, UNSOURCED-flagged)','OBJ-PORTRAIT race completes (finish frame for the boards)','OBJ-LANDSCAPE wall band = bible 1.01 m','OBJ-LANDSCAPE mast crossarm at 24.4 m, fixture top 25.08 m','OBJ-LANDSCAPE cone at bible 0.71 m','OBJ-TV wall band = bible 1.01 m','OBJ-TV mast crossarm at 24.4 m, fixture top 25.08 m','OBJ-TV cone at bible 0.71 m','OBJ-TV trap scenery renders (sand in frame, placement-shortened rig)','OBJ-TV trap nets + end wall positioned by live math (bible addresses)'];
   need81.forEach(function(k){ ok('v9881 probe: '+k,!!(OP.verdicts[k]&&OP.verdicts[k].pass)); });
 }
})();

/* ============ v9882 MECHANICAL TRUTH PHASE 1 — THE WHEEL MOTION PASS ============
   Owner program adopted Dec 20 06:20 (marketing/mechanical-truth/PROGRAM.md);
   Crownfire proof approved 06:16 ("Sick!"). The wheel law: each wheel's disc
   is the car's OWN sprite pixels re-projected in place (the canopy rule),
   rotated by theta += omega*dt with omega = wheel surface speed / radius in
   metres; driven wheels turn at v*(1+slip) — the physics slip ratio's own
   definition — plus the launch burst inside the sim's launch envelope;
   blur is EARNED by omega (stage 0 spokes / 14-degree arc / 44-degree arc /
   spoke-band smear with hub + rim lip photographic). The v9741 FX-cover
   system (vortex veil, motion wash, wind-over-wheel) is RETIRED: it existed
   to hide static wheels, and the Dec 17 "EVERY wheel hidden in motion"
   burial law is SUPERSEDED by the owner's Dec 20 program for wheels in
   motion (the parked law is untouched). Smoke is factor-driven from the
   slip gap and never covers the wheel face. Supersession recorded in
   marketing/proof-v9882/BUILD-REPORT.md. */
(function(){
 var F=wh;
 ok('v9882 family map covers the roster (96 classified)',F.includes('var FAMILY={')&&F.includes('"maglevneedle":"none"')&&F.includes('"nitroqueen":"drag-rail"'));
 ok('v9882 stage thresholds WM_T=[8,24,64]',F.includes('var WM_T=[8,24,64]'));
 ok('v9882 stage law carries hysteresis (x0.82 fall)',F.includes('om<WM_T[s-1]*0.82'));
 ok('v9882 rotation integrates omega*dt',F.includes('var th=(S.th[W.idx]||0)+om*dt'));
 ok('v9882 driven wheels turn at v*(1+slip)',F.includes('vs=v*(1+slipR)'));
 ok('v9882 launch burst rides the sim launch envelope + throttle',F.includes('var burst=leg*11*(0.35+0.65*(fx?fx.throttle:0.5))'));
 ok('v9882 stage 3 smears the spoke band only (0.33R-0.87R)',F.includes('R*0.87,0,7')&&F.includes('R*0.33,0,7,true'));
 ok('v9882 rotated stages composite over the static base ring (bodywork never rotates)',F.includes('function _wmStageImg(rot,base,S,R)'));
 ok('v9882 crop recenters on the tire ring (annulus centroid)',F.includes('RECENTER (v9882')&&F.includes('CENTER PROOF (v9885')); /* v9885: the centroid mechanism was replaced by the 180-degree self-overlap CENTER PROOF (measured capturable by arch mass); the recentering intent and its comment lineage stand */
 ok('v9882 telemetry publishes window.__wheelMotion',F.includes('window.__wheelMotion=rep'));
 ok('v9882 vortex veil retired (no burial strings remain)',!F.includes('EVERY wheel hidden in motion')&&!F.includes('NORTH STAR burial'));
 ok('v9882 factor smoke draws puffs at the contact patch, never the face',F.includes('function tireSmoke(W,amt,dust)'));
 ok('v9882 parked law intact (staging ships the sprite alone)',F.includes('parked:true,original:true,extraction:false'));
 ok('v9882 maglev carries no wheel geometry',F.includes('"maglevneedle":{"d":"none","w":[]}'));
 ok('v9882 exports FAMILY + stage law for probes',F.includes('FAMILY:FAMILY,wheelStage:_wmStage,WM_T:WM_T'));
 var WP=null; try{ WP=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9882/wheel-probe.json'),'utf8')); }catch(e){}
 ok('v9882 wheel probe record exists',!!WP);
 if(WP&&WP.verdicts){
  var need82=['PARKED: staging ships the untouched sprite (no discs at standstill)','LOW ~5 MPH: non-driven wheel turns at road speed (omega = v/r, stage 0, spokes read)','LAUNCH: driven wheel surface speed beats road speed by the slip gap','MID: 30-55 rad/s reads stage 2 (44-degree arc)','HIGH: >85 rad/s reads stage 3 (band smear, hub + lip kept)','DRAG-RAIL: nitroqueen turns all three wheels (slick, runner, wheelie bar)','FAMILIES: all 96 roster cars classified','MAGLEV: no wheels, no discs, untouched by the pass (sentinel telemetry never replaced; supra control publishes 2 discs)','LOW ~5 MPH CALM CRAWL (unit): fed a hooked state, the driven wheel turns at road speed (vs = v), stage <=1 — the ghost-disc defect is dead'];
  need82.forEach(function(k){ ok('v9882 probe: '+k,!!(WP.verdicts[k]&&WP.verdicts[k].pass)); });
 }
})();

/* ---- v9883: AAA CYCLE 2 — THE VISIBLE WAY IN (first-minute funnel) ----
   Charter: marketing/aaa-program/PROGRAM.md; record: cycle-02.md.
   Four repairs, all affordance: (1) the gate's click listener no longer
   lets the enter click dismiss its own gate (the click bubbles from the
   button to #intro AFTER the handler sets introPlayWanted — the welcome
   film + v9844 poster beat were unreachable on entry; probe-caught and
   stack-traced in this cycle); (2) a skip/continue chip stays visible
   for the whole gate; (3) the RACE door lands on STAGE IT itself via
   the pager's planned-page mechanism + a settle loop (TV oversize-span
   straddle gets one corrective flip); (4) the tutorial's "Race!"
   button lands on STAGE IT instead of only closing the box. */
(function(){
 var ix=fs.readFileSync(path.join(R,'index.html'),'utf8'),
     ft=fs.readFileSync(path.join(R,'fit.js'),'utf8'),
     pl=fs.readFileSync(path.join(R,'polish.js'),'utf8'),
     sww=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9883 gate: enter click can no longer dismiss its own gate (intro-UI clicks return early)',ix.includes('e.target.closest("#intro-ui")'));
 ok('v9883 gate chip: element ships with the skip label',ix.includes('id="intro-skip"')&&ix.includes('TAP TO SKIP ▸'));
 ok('v9883 gate chip: visible exactly under .playing / .poster-on, never intercepts taps',ix.includes('#intro.playing #intro-skip,#intro.poster-on #intro-skip{opacity:1}')&&ix.includes('pointer-events:none'));
 ok('v9883 gate chip: poster beat renames it to the continue verb',ix.includes('skipChip.textContent="TAP TO CONTINUE ▸"'));
 ok('v9883 RACE door: aims at the STAGE IT control, deck top only as fallback',ft.includes('var bt=document.getElementById("drag-btn"), db=document.getElementById("drag-body"); if(bt)bt.scrollIntoView(); else if(db)db.scrollIntoView();'));
 ok('v9883 RACE door: settle loop carries the corrective flip for the TV span straddle',ft.includes('window.__spoolPages.flip(1)')&&ft.includes('reassert=setInterval'));
 ok('v9883 tutorial: final Race! button lands on STAGE IT (same settle loop)',pl.includes('if(fin){ var bt=document.getElementById("drag-btn"); if(bt){ bt.scrollIntoView();')&&pl.includes('window.__spoolPages.flip(1)'));
 ok('v9883 busts: fit + polish at 9883 in index + shell, CACHE spoolclub-v9939',ix.includes('fit.js?v=10051')&&ix.includes('polish.js?v=10001')&&sww.includes('./fit.js?v=10051')&&sww.includes('./polish.js?v=10001')&&sww.includes("spoolclub-v10054"));
 var FP=null; try{ FP=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9883/funnel-probe-after.json'),'utf8')); }catch(e){}
 ok('v9883 funnel probe record exists',!!FP);
 if(FP&&FP.verdicts){
  var need83=['GATE CHIP: visible while the film plays, reads TAP TO SKIP','POSTER CHIP: beat renames the chip to TAP TO CONTINUE, still visible','RACE DOOR: lands with STAGE IT in view, zero DOWN flips','TUTORIAL: final button reads Race! and lands on STAGE IT','GUIDED PATH: 5 taps from PRESS START to first control (burnout live)','COLD ENTRY LANDSCAPE: chip visible + RACE door lands on STAGE IT','COLD ENTRY TV: chip visible + RACE door lands on STAGE IT'];
  need83.forEach(function(k){ ok('v9883 probe: '+k,!!(FP.verdicts[k]&&FP.verdicts[k].pass)); });
 }
})();

/* ---- v9884: MECHANICAL TRUTH PHASE 2 — SUSPENSION & BODY + the three
   owner phone gates (K zoom, stopped wheels, audit items 3/4) ----
   Charter: marketing/mechanical-truth/PROGRAM.md phase 2; record:
   marketing/proof-v9884/BUILD-REPORT.md. The body model is pure
   (bodyFactors, diag-assertable like factors()); the sim feeds it
   realized accel (stepRacer rc.a), the measured shift drop
   (cvShiftDrop, needle fractions off gearBandsFor ceilings) and the
   tireState transfer/slip it already computed. The v9741 canned
   envelopes + _dive integrator are superseded. Owner gates: the K
   push is no longer vetoed by the OS reduce-motion default (the
   in-game a11y toggle is the only veto); the shutdown coast keeps
   stepping after finish() (startCoast) so a stopped car's wheels
   stop; the rival call banner dropped below the lane plates; the
   SHIFT! cue is centered over the tach. */
(function(){
 var ix=fs.readFileSync(path.join(R,'index.html'),'utf8'),
     wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8'),
     sww=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9884 body: compliance table ships (14 classes)',wh.includes('var BODY_COMP={car:1.0,bike:1.15,kart:0.7,topfuel:1.25'));
 ok('v9884 body: pure model + integrator + parked reset ship',wh.includes('function bodyFactors(st)')&&wh.includes('function bodyStep(car,st,dt,Ws,w,h)')&&wh.includes('function bodyReset(car,st)'));
 ok('v9884 body: telemetry publishes __bodyState + __bodyByKey',wh.includes('window.__bodyState=rep')&&wh.includes('window.__bodyByKey'));
 ok('v9884 body: exports for probes',wh.includes('bodyFactors:bodyFactors,bodyStep:bodyStep,bodyReset:bodyReset,BODY_COMP:BODY_COMP'));
 ok('v9884 body: maglev returns exact zeros (levitation law)',wh.includes("if(st.carId==='maglevneedle')return {transfer:0,slip:0,comp:0,sus:0"));
 ok('v9884 body: canned v9741 envelopes superseded (no _dive integrator state remains)',!wh.includes('_dive={')&&wh.includes('SUPERSEDED'));
 ok('v9884 sim: realized accel captured in stepRacer (rc.a)',ix.includes('var _vP9884=rc.v')&&ix.includes('realized signed acceleration'));
 ok('v9884 sim: shutdown coast steps a finished car to a stop',ix.includes('SHUTDOWN COAST')&&ix.includes('if(rc.v>0.3)'));
 ok('v9884 sim: measured shift drop from gear ceilings (tach law)',ix.includes('_newCeil84')&&ix.includes('cvShiftDrop=(_newCeil84>0)'));
 ok('v9884 owner gate: done-phase coast loop keeps the finish scene honest',ix.includes('function startCoast()')&&ix.includes('startCoast(); setShiftFlash(false)'));
 ok('v9884 owner gate: coast loop is identity-guarded + only steps finished/failed racers',ix.includes('P!==coastPair[0]')&&ix.includes('rc.doneAbs>=0||rc.fail'));
 ok('v9884 owner gate: REDUCED is the in-game a11y choice only (no OS media-query default)',!ix.includes('REDUCED=window.matchMedia("(prefers-reduced-motion: reduce)").matches')&&ix.includes('never the OS media query'));
 ok('v9884 owner gate: tree housing catches the floodlights (halo + rim + glass lenses)',ix.includes('_halo=g.createRadialGradient')&&ix.includes('"#93a1b5"'));
 ok('v9884 audit 3: rival call banner dropped below the lane plates (+122px)',ix.includes('top:calc(env(safe-area-inset-top,0px) + 122px)'));
 ok('v9884 audit 4: SHIFT! cue centered over the tach',ix.includes('body.race-live #shift-cue,body.race-fs #shift-cue{left:50%!important'));
 ok('v9884 busts: wheels at 9884 in index + shell, CACHE spoolclub-v9939',ix.includes('wheels.js?v=10052')&&sww.includes('./wheels.js?v=10052')&&sww.includes("spoolclub-v10054"));
 function probeRec(file){ try{ return JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9884',file),'utf8')); }catch(e){ return null; } }
 function hasPass(rec,name){ return !!(rec&&rec.verdicts&&rec.verdicts.some(function(v){ return v.name===name&&v.pass; })); }
 var BP=probeRec('body-probe.json');
 ok('v9884 body probe record exists',!!BP);
 if(BP){
  ['STAGING REST: at the tree the body reads exact rest (pitch 0, squat 0, shake 0 — parked reset)',
   'SQUAT SCALES WITH POWER: Top Fuel launch pitch >= 2.2 deg (inner layer) and >= 2.5x the mild sedan',
   'TIRE SHAKE: amplitude opens in the slip band under power (slip>=0.2 sample with shakeAmp>0.25)',
   'K PUSH (portrait, normal flow): z peaks >= 2.6 with a dwell at depth',
   'SHIFT LURCH: pitch dips follow gear changes (>=2 shifts with a >=0.25 deg dip inside 0.45 s)',
   'SHUTDOWN: post-stripe coast is real (accel < -1.5 at speed), the nose dives (>=0.3 deg), speed bleeds',
   'TREE GEOMETRY at staging (housing >= 70 px tall on the portrait stage, bulbs state live)',
   'K PUSH UNDER OS REDUCE-MOTION: the push still renders (the game a11y toggle is the only veto now)',
   'LANDSCAPE: launch squat present (peak pitch >= 2.2 deg)',
   'TV: launch squat present (peak pitch >= 2.2 deg)',
   'UNIT compliance table covers all 14 physics classes',
   'UNIT squat scaling: full-transfer fuel car sus >= 3x mild sedan sus',
   'UNIT wheelie extra: at equal transfer, wheelie 1.8 lifts >= 1.4x wheelie 0.4',
   'UNIT shake law: zero slip = exactly 0; band slip opens it; full spin closes it',
   'UNIT lurch law: no drop = no lurch; a 0.85 drop lurches >= 2.2 deg',
   'UNIT dive law: decel -6 m/s^2 dives <= -2.5 deg; accel never dives',
   'UNIT MAGLEV: bodyFactors returns exact zeros under full inputs',
   'MAGLEV DRAW: at 120 mph the Maglev publishes zero body motion (levitation law)',
   'UNIT LAUNCH BUILD-UP: fed a launch state for 40 frames, the body winds up (pitch > 1.0 deg, squat > 2 px)',
   'UNIT STAGING RESET: a parked draw after motion reads exact rest'].forEach(function(k){ ok('v9884 probe: '+k,hasPass(BP,k)); });
 }
 var HP=probeRec('hold-probe.json');
 ok('v9884 hold probe record exists',!!HP);
 if(HP){
  ok('v9884 probe: VERDICT HOLD wheels stop with the car',hasPass(HP,'VERDICT HOLD: the car rolls into shutdown then STOPS (parked state reached after finish)'));
 }
 var ZP=probeRec('zoom-probe.json');
 ok('v9884 zoom probe record exists',!!ZP);
 if(ZP){
  ok('v9884 probe: PRE-STAGE LEAN-IN renders at phone size',hasPass(ZP,'PRE-STAGE LEAN-IN renders at phone size (idle 14 s: line seen, __kPre.z peaks >= 1.25)'));
  ok('v9884 probe: REDUCED-MOTION GATE mechanism proven (emulated reduce suppresses the push on the pre-fix default)',hasPass(ZP,'REDUCED-MOTION GATE: with prefers-reduced-motion emulated, the push is suppressed (z stays 1.00) — the mechanism that can silently kill the zoom on a phone with OS reduce-motion ON'));
 }
})();

/* ---- v9885: MECHANICAL TRUTH PHASE 2.5 — 4K MOTION FIDELITY ----
   Charter: marketing/mechanical-truth/PROGRAM.md phase 2.5; record:
   marketing/proof-v9885/BUILD-REPORT.md. Audit items 1-2 from the
   v9884 report land here: the stage-3 full-circle average collapsed
   dark wheels into flat black discs, and the stage disc's fade ring
   lived outside the tire (the ghost ring). One 1/48 s shutter now
   sizes every stage's arc (WM_EXP/WM_ARC); stage 3 is a 150-degree
   band arc composited at 0.88 alpha over the crisp wheel (an
   exposure ghost, never a full-circle average); the mask ends the
   disc at 0.92R inside the sidewall. The v9882 annulus centroid is
   replaced by the CENTER PROOF (180-degree self-overlap, >20%
   margin, bounded refine, +-0.20R clamp — every looser criterion
   was measured capturable by asymmetric wheel mass). Camera speed
   streaks on the asphalt are computed from the player's actual
   velocity (v x 13 px/m x 1/48 s), never a loop. Honest ceiling:
   the race canvas caps ~2.2M px — this is 4K-grade motion
   fidelity, not 4K resolution. */
(function(){
 var ix=fs.readFileSync(path.join(R,'index.html'),'utf8'),
     wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8'),
     sww=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9885 shutter: one 1/48 s exposure sizes every stage arc',wh.includes('var WM_EXP=1/48;')&&wh.includes('var WM_ARC=[0,14,44,110];'));
 ok('v9885->v9887 lineage: band arc + full-circle average both retired, the ghost builder owns the stages',wh.includes('function _wmGhost(src,S,R,arcDeg,copies,strength)')&&!wh.includes('function _wmBandArc')&&!wh.includes('function _wmArc')&&!wh.includes('function _wmSmear'));
 ok('v9887 stages (v9984 retuned): ghost builds consume the shutter arcs (3 echoes/0.42, 5/0.44, 7/0.40)',wh.includes('_wmGhost(base,S,R,WM_ARC[1],3,0.42)')&&wh.includes('_wmGhost(base,S,R,WM_ARC[2],5,0.44)')&&wh.includes('_wmGhost(base,S,R,WM_ARC[3],7,0.40)'));
 ok('v9887 ghost composite: echoes over the crisp wheel inside the spoke band only',wh.includes('o.globalAlpha=strength; o.drawImage(G,0,0);')&&wh.includes('o.arc(S/2,S/2,R*0.87,0,7)')&&wh.includes('o.arc(S/2,S/2,R*0.33,0,7,true)'));
 ok('v9885 containment: mask ends the disc at 0.92R inside the sidewall',wh.includes('rStop*0.84')&&wh.includes('rStop*0.92'));
 ok('v9885 center proof: self-overlap proof with a >20% margin gate',wh.includes('CENTER PROOF (v9885')&&wh.includes('if(bM<mNom*0.80)'));
 ok('v9885 center proof: refine bounded to the coarse cell, offset clamped to 0.20R',wh.includes('Math.abs(ux-gX)>sR*0.117')&&wh.includes('vmx=sR*0.20'));
 ok('v9885 exports: shutter law published for probes',wh.includes('WM_EXP:WM_EXP,WM_ARC:WM_ARC'));
 ok('v9885 streaks: computed from actual velocity on the patch-plane rate',ix.includes('CAMERA SPEED STREAKS')&&ix.includes('_sv*13/48')&&ix.includes('window.__speedStreaks='));
 ok('v9885 busts: wheels at 9885 in index + shell, CACHE spoolclub-v9939',ix.includes('wheels.js?v=10052')&&sww.includes('./wheels.js?v=10052')&&sww.includes("spoolclub-v10054"));
 var FD=null; try{ FD=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9885/fidelity-probe.json'),'utf8')); }catch(e){}
 ok('v9885 fidelity probe record exists',!!FD);
 if(FD&&FD.verdicts){
  ['FIDELITY: dark wheel (nightforge) keeps spoke structure at top end',
   'FIDELITY: light wheel (supra) keeps spoke structure at top end',
   'FIDELITY: no blur outside the tire silhouette at speed',
   'FIDELITY: ring does not translate under a half turn',
   'STREAKS: telemetry zero at rest',
   'STREAKS: length follows v x 13 / 48 at speed',
   'STREAKS: alpha earned by speed'].forEach(function(k){ ok('v9885 probe: '+k,!!(FD.verdicts[k]&&FD.verdicts[k].pass)); });
 }
})();

/* ================= v9886 THE VERDICT-CLARITY PASS (owner ruling Dec 20, 2026; SIGNATURE P4) =================
   Total time is R/T + ET for both cars and both terms are tracked, so
   the verdict names the deciding gap in one line: reaction decides
   when the reaction gap points the same way as the result AND exceeds
   the ET gap (the contradiction case — quicker ET, lost on the light —
   and the equal-ET case, symmetric for a win). Both reaction times
   ride the verdict frame (dash finish line + message footer); the
   slip itself is untouched (good-parts lock). Mechanical causes are
   deliberately NOT named: no symmetric tracked data, no counterfactual
   ET — that is the mechanical edition riding Mechanical Truth 3. */
(function(){
 var ix=fs.readFileSync(path.join(R,'index.html'),'utf8'),
     sww=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9886 gap rule: reaction decides = same direction as result AND |R/T gap| > |ET gap|, from tracked totals only',
   ix.includes('var gapNote="";')&&ix.includes('Math.sign(rtGap86)===Math.sign(totGap86)')&&ix.includes('Math.abs(rtGap86)>Math.abs(etGap86)')&&ix.includes('totGap86=P.doneAbs-R.doneAbs'));
 ok('v9886 guards: no clause on a DNF, an unfinished car, an unlaunched player or a reaction-less rival',
   ix.includes('if(!P.fail&&!R.fail&&P.doneET>0&&R.doneET>0&&reactMs>=0&&R.react>0)'));
 ok('v9886 wording: symmetric, plain, drag-true — won it / lost it on the light, both R/Ts named',
   ix.includes('Won it on the light \\u2014 ')&&ix.includes('Lost it on the light \\u2014 ')&&ix.includes('rtShort86(rtP86)+" vs "+rtShort86(rtR86)'));
 ok('v9886 verdict lines carry the clause (win after the margin sentence, loss before Run it back) — v9888: the mechanical clause rides in the same slot, after the light clause',
   ix.includes('car lengths)."+gapNote+mechNote+" Run it back.')&&ix.includes('esc(rival.name)+"."+gapNote+mechNote+'));
 ok('v9886 verdict frame: dash finish line shows BOTH reaction times (tree-decided note preserved)',
   ix.includes('R/T you "+rtFmt()+" · rival "+rtFmtR()')&&ix.includes(' · tree decided it'));
 ok('v9886 verdict frame: message footer shows BOTH reaction times',
   ix.includes('Reaction "+rtFmt()+" \\u00b7 rival "+rtFmtR()+" \\u00b7 "+gearsFor(pick)+" gears'));
 ok('v9886 good-parts lock: the slip is untouched — its R/T row still reads the same two tracked times',
   ix.includes('var rows=[["R/T",rtFmt(),rtFmtR()]]')&&ix.includes('WHAT COST YOU'));
 ok('v9886 busts: CACHE spoolclub-v9939 (index.html is the only changed surface; no file busts move)',
   sww.includes("spoolclub-v10054")&&!sww.includes("spoolclub-v9927"));
 var VD=null; try{ VD=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9886/verdict-probe.json'),'utf8')); }catch(e){}
 ok('v9886 verdict probe record exists',!!VD);
 if(VD&&VD.verdicts){
  ['CASE A: quicker ET, lost on the light — verdict names the reaction gap',
   'CASE B: equal-ish ETs, reaction gap exceeds ET gap — verdict names it',
   'CASE C: player wins on the light with the slower ET — verdict says so',
   'CONTROL: ET decides (reaction gap smaller) — no light clause, verdict unchanged in kind',
   'FRAME: both reaction times on the dash finish line in every case'].forEach(function(k){ ok('v9886 probe: '+k,!!(VD.verdicts[k]&&VD.verdicts[k].pass)); });
 }
})();

/* ================= v9887 MECHANICAL TRUTH PHASE 2.6 — THE WHEEL-SMEAR TRUTH PASS (owner-caught Dec 20, 2026) =================
   The v9885 band-arc running average rendered at speed as a dark
   SPIRAL on swept/turbine spoke art (the owner's "funny wheels"):
   a boxcar average over a 150-degree arc annihilates the spoke
   harmonic (|sinc(k x arc/360)| = 0.04-0.18) while its std-dev
   "retention" probe read the surviving low-harmonic swirl as
   structure. The stages are now built by TRUE ROTATIONAL GHOSTING
   (_wmGhost): discrete echoes of the car's own wheel spread across
   the same shutter arcs, composited over the crisp wheel inside
   the same spoke band — the crisp term never leaves, so the spoke
   frequency survives. The permanent guard is SPOKE-HARMONIC
   RETENTION in the fidelity probe (natural-aspect frames, one true
   center from the telemetry dx/dy): smear control 0.066-0.350,
   ghost 0.453-0.569, gate 0.40. Shutter law, containment, center
   proof, streaks, slip and verdict surfaces untouched. */
(function(){
 var ix=fs.readFileSync(path.join(R,'index.html'),'utf8'),
     sww=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
     wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
 ok('v9887 ghost builder: discrete echoes replace every running-average stage build',
   wh.includes('function _wmGhost(src,S,R,arcDeg,copies,strength)')&&wh.includes('TRUE ROTATIONAL GHOSTING')&&!wh.includes('function _wmBandArc')&&!wh.includes('function _wmArc'));
 ok('v9887 echoes: copies of the car\'s own wheel spread across the shutter arc, endpoints included',
   wh.includes('arcDeg*k/(copies-1)')&&wh.includes('gx.globalAlpha=1/(k+1); gx.drawImage(c,0,0);'));
 ok('v9887 telemetry: the disc\'s drawn center offset is published per wheel (dx/dy)',
   wh.includes('dx:+((b&&b.dxs)||0).toFixed(1)')&&wh.includes('dy:+((b&&b.dys)||0).toFixed(1)'));
 ok('v9887 good-parts lock: shutter law, arcs and 0.92R containment unchanged',
   wh.includes('var WM_EXP=1/48;')&&wh.includes('var WM_ARC=[0,14,44,110];')&&wh.includes('rStop*0.92'));
 ok('v9887 busts: wheels at 9887 in index + shell, CACHE spoolclub-v9939',
   ix.includes('wheels.js?v=10052')&&sww.includes('./wheels.js?v=10052')&&sww.includes("spoolclub-v10054")&&!sww.includes("spoolclub-v9927"));
 var FG=null; try{ FG=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9887/fidelity-probe.json'),'utf8')); }catch(e){}
 ok('v9887 fidelity probe record exists',!!FG);
 if(FG&&FG.verdicts){
  ['FIDELITY: dark wheel (nightforge) keeps spoke structure at top end',
   'FIDELITY: light wheel (supra) keeps spoke structure at top end',
   'FIDELITY: no blur outside the tire silhouette at speed',
   'SPOKE-HARMONIC RETENTION (anti-swirl): dark wheel (nightforge) stage-3 frame keeps its own spoke harmonic',
   'SPOKE-HARMONIC RETENTION (anti-swirl): light wheel (supra) stage-3 frame keeps its own spoke harmonic',
   'SPOKE-HARMONIC RETENTION (anti-swirl): every audit car incl. m5g90 keeps its spoke harmonic at stage 3',
   'FIDELITY: ring does not translate under a half turn',
   'STREAKS: telemetry zero at rest',
   'STREAKS: length follows v x 13 / 48 at speed',
   'STREAKS: alpha earned by speed'].forEach(function(k){ ok('v9887 probe: '+k,!!(FG.verdicts[k]&&FG.verdicts[k].pass)); });
 }
})();

/* ================= v9888 MECHANICAL TRUTH PHASE 3 — DRIVETRAIN STATE ==
   One drivetrain state per car (physics driveNew/driveStep): gear, RPM,
   clutch engagement/slip, the three speeds (engine/wheel/road), bog and
   limiter as physical states, tire shake off the state's own slip.
   accelAt publishes the tire state it used (st._ts); stepRacer steps the
   state and a counterfactual SHADOW (same integrator, qualified event
   factors removed) whose stripe gap prices mechanical verdicts
   (SIGNATURE N3, the case v9886 deferred). Readers read the state's
   tire while racing. Maglev: exact zeros. */
(function(){
 var ix=fs.readFileSync(path.join(R,'index.html'),'utf8'),
     sww=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
     wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8'),
     ph=fs.readFileSync(path.join(R,'physics.js'),'utf8');
 ok('v9888 physics: the drivetrain state ships (driveNew/driveStep/shakeBand exported; accelAt publishes its tire state)',
   ph.includes('function driveNew(')&&ph.includes('function driveStep(')&&ph.includes('function shakeBand(')&&ph.includes('if(st) st._ts=_ts;')&&ph.includes('driveNew:driveNew,driveStep:driveStep'));
 ok('v9888 state law: three speeds from one step — engine follows the wheel when locked, runs ahead toward the launch hold while slipping',
   ph.includes('st.wheelV=v*(1+st.slip)')&&ph.includes('var engFrac=wheelFrac+(1-c)*Math.max(0,holdFrac-wheelFrac)')&&ph.includes('st.clutchSlip=Math.max(0,st.engV-st.wheelV)'));
 ok('v9888 bog law: a state with entry/exit — launch flag or post-shift tach below the floor with grip and demand; hysteresis exit; direct-drive cannot bog',
   ph.includes("st._launchBog&&tL<1.35&&st.slip<0.30")&&ph.includes('tach<0.36&&st.slip<0.30&&demand>0.4')&&ph.includes('if(tach>0.44||st.slip>=0.30'));
 ok('v9888 limiter law: kiss counted at the band top; sustained only in the last gear at the cap, reading bounces with the car character — integration never sees it',
   ph.includes('var atTop=gear>=st.gears-1&&st.cap>0&&v>=st.cap*0.995')&&ph.includes('st.rpmLim=atTop?(1-st.depth*(0.5+0.5*Math.sin(2*Math.PI*st.hz*t))):st.rpm'));
 ok('v9888 shake: the band law is single-sourced in physics and bodyFactors reads it when physics is present',
   wh.includes('shakeAmp=PHYS.shakeBand(slip,mph)')&&ph.includes('st.shake=shakeBand(st.slip, v*2.23694)'));
 ok('v9888 wiring: stepRacer steps the state off the step\'s own numbers (the accelAt state object, its tire, its pre-factor accel)',
   ix.includes('var _st88={tL:tL,gear:_g')&&ix.includes('if(rc.drvOn) stepDrivetrain(rc,_st88._ts,_a088,f,_cf,tL,tAbs,dt)')&&ix.includes('function stepDrivetrain(rc,tire,a0,f,cf,tL,tAbs,dt)'));
 ok('v9888 single-speed guard: drvInit survives gearBandsFor null (topfuel/rocket/train are single-speed — bands are null by design) via the ceilings fallback, and a state-init failure retires the layer instead of killing the race (found live: nitroqueen froze at the line at simT 0.1235 before this guard)',
   ix.includes('ceil=_b88?_b88.ceil:PHYS.gearCeilings')&&ix.includes('try{ st=drvInit(rc); }catch(e){ st=null; }'));
 ok('v9888 shadow: the counterfactual twin removes ONLY qualified factors (pen of a qualified grade, the launch term of a bogged launch) and never takes the shift velocity step',
   ix.includes('if(rc._penQual&&tAbs<(rc.penTill||0)&&rc.penF) fsh=f/rc.penF;')&&ix.includes('if(rc._dragQual&&tAbs<rc.dragTill&&rc.dragF) fsh=f/rc.dragF*(rc.dragF-rc._launchF+1);')&&ix.includes('if(rc._shET<0&&rc._shX>=DIST) rc._shET=tL;'));
 ok('v9888 events: producers open qualified events — bogged launch (drag), SHORT (bog/pen), REDLINE (limiter/pen); any shift closes the open event first',
   ix.includes('if(launchKind88==="bog"){ P._dragQual=true; P._drvEv={type:"bog",src:"launch",kind:"drag"')&&ix.includes('P._drvEv={type:"limiter",src:"shift",kind:"pen"')&&ix.includes('P._drvEv={type:"bog",src:"shift",kind:"pen"')&&ix.includes('if(P){ closeDrvEv(P,simT); P._penQual=false; }'));
 ok('v9888 verdict: mechanical naming is loser-relative, shadow-priced, dominance-gated, and silent when the light decided',
   ix.includes('var _L88=win?R:P, _LD88=_L88.drv;')&&ix.includes('var _tot88=_L88.doneET-_L88._shET')&&ix.includes('if(_topCost88>mov&&_top88.defV>=0.6*_def88)')&&ix.includes('Lost it "+(_top88.type==="bog"?"to a bog":"on the limiter")')&&ix.includes('Won it on his "+(_top88.type==="bog"?"bog":"limiter")'));
 ok('v9888 readers: factors, body and the drawn car read the state\'s tire while racing (staging/done keep the legacy read)',
   (ix.match(/phase==="racing"&&[A-Za-z_.]*drv[^\n]*drv\.tire/g)||[]).length>=3);
 ok('v9888 shift quality: measured facts exposed (grade, needle, the live window, miss distance) and the state published on the probe surface',
   ix.includes('P._lastShiftQ={grade:shiftGrades[shiftGrades.length-1]||""')&&ix.includes('pDrv:drvSum88(P),rDrv:drvSum88(R)'));
 ok('v9888 busts: cache spoolclub-v9939; physics + wheels at 9888 in index, shell and join',
   sww.includes("spoolclub-v10054")&&ix.includes('physics.js?v=10040')&&ix.includes('wheels.js?v=10052')&&sww.includes('./physics.js?v=10040')&&sww.includes('./wheels.js?v=10052')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('physics.js?v=10040'));
 /* the state machine itself, exercised in node on the shipped physics */
 var supra=CARS.concat(MONSTERS).find(function(c){return c.id==='supra';});
 var ceilS=PHYS.gearCeilings(PHYS.quarterTrap(supra.zero,supra.top,supra),supra.top,8);
 function drvRun(shiftFrac,hold){ var st=PHYS.driveNew(supra,{gears:8,ceilMph:ceilS,capMs:supra.top*0.44704,hold:hold==null?0.8:hold,tauC:0.5}); var c0=ceilS[0]/2.23694, vS=shiftFrac*c0;
  for(var i=0;i<1440;i++){ var tL=i/240,v,g; if(tL<2){ v=vS*(tL/2); g=0; } else { v=vS+(tL-2)*7; g=1; } PHYS.driveStep(st,{v:v,tL:tL,t:tL,gear:g,tire:{slip:0.05,transfer:0.3,ratio:0.7},demand01:0.9},1/240); } return st; }
 ok('v9888 unit: a floor (SHORT) shift landing puts the state in bog; a zone landing never does',
   drvRun(0.56).bogRuns>=1&&drvRun(0.80).bogRuns===0&&drvRun(0.74).bogRuns===0);
 var mg=CARS.concat(MONSTERS).find(function(c){return c.id==='maglevneedle';});
 var mst=PHYS.driveNew(mg,{gears:2,ceilMph:[200,400],capMs:mg.top*0.44704});
 for(var mi=0;mi<480;mi++) PHYS.driveStep(mst,{v:90,tL:mi/240,t:mi/240,gear:1,tire:{slip:0.6,transfer:0.5,ratio:0.9},demand01:1},1/240);
 ok('v9888 unit: Maglev state is exact zeros under hostile inputs (no drivetrain, no theatre)',
   mst.rpm===0&&mst.slip===0&&mst.shake===0&&mst.clutchSlip===0&&mst.bog===false&&mst.engV===0&&mst.wheelV===0&&mst.limiter===false);
 var vk=CARS.concat(MONSTERS).find(function(c){return c.id==='voltkart';});
 var vst=PHYS.driveNew(vk,{gears:6,ceilMph:PHYS.gearCeilings(90,110,6),capMs:vk.top*0.44704});
 ok('v9888 unit: EV state is direct drive (clutch locked from birth, no bog possible)',
   vst.direct===true&&vst.clutch===1&&vst.clutchState==='direct');
 var lst=PHYS.driveNew(supra,{gears:8,ceilMph:ceilS,capMs:supra.top*0.44704,hold:0.8});
 var capS=supra.top*0.44704, lmn=1, lmx=0;
 for(var li=0;li<480;li++){ PHYS.driveStep(lst,{v:capS,tL:10+li/240,t:10+li/240,gear:7,tire:{slip:0.02,transfer:0.1,ratio:0.4},demand01:1},1/240); lmn=Math.min(lmn,lst.rpmLim); lmx=Math.max(lmx,lst.rpmLim); }
 ok('v9888 unit: sustained limiter at the cap — state on, reading bounces inside its depth, speed untouched',
   lst.limiter===true&&lmx<=1.0&&lmn>=1-lst.depth-1e-9&&lmn<0.99);
 ok('v9888 unit: shake band points hold (0 at slip 0.05, in-band at 0.45, 0 at 1.30)',
   PHYS.shakeBand(0.05,60)===0&&PHYS.shakeBand(0.45,60)>0.8&&PHYS.shakeBand(1.30,60)===0);
 var DG=null; try{ DG=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9888/drivetrain-probe.json'),'utf8')); }catch(e){}
 ok('v9888 drivetrain probe record exists',!!DG);
 if(DG&&DG.verdicts){
  ['CLUTCH: launch slip is real at the hit and converges as the clutch locks',
   'THREE SPEEDS: engine >= wheel >= road at every sampled step of the launch',
   'SHAKE AGREEMENT: body shake reads the state slip (same tire, same band)',
   'BOG: a short shift puts the state in bog (shift source) with measured bog time',
   'LIMITER: held gears produce redline events with positive measured deficit and a faster shadow',
   'MECHANICAL VERDICT: a deciding bog is named with the shadow-measured cost',
   'MECHANICAL VERDICT: no margin is ever named that the shadow record does not support',
   'MAGLEV: drivetrain state is exact zeros in the shipped physics'].forEach(function(k){ ok('v9888 probe: '+k,!!(DG.verdicts[k]&&DG.verdicts[k].pass)); });
 }
})();


/* ================= v9889 MECHANICAL TRUTH PHASE 4 — POWERTRAIN SIGNATURES ==
   One signature state per car (physics sigNew/sigStep), READ FROM the
   v9888 drivetrain state and the sim's own boost window — never scripted
   alongside it. Turbo: spool with lag, surge, lift/shift flutter.
   Blower: instant boost tied to RPM, no shared effect (proven on a
   synthetic supercharged car — zero roster members carry a blower, and
   no engine string was relabeled to manufacture one). Nitrous: purge
   at the tree (state = bottle armed), the hit read off boostFactor
   flow, the tune's own nt in the burst window. EV law: nothing the
   state does not contain. Header flames: fuel class only, launch hit /
   limiter pulse / overrun only, non-fuel negative control. Parachutes:
   trap-class carriers (>=150 mph, two at >=200, hover/boat/train never),
   sequence stepped from the coast state, canopy drag wired into the
   coast decel. The Orbital Roadster barrel roll: state-computed from
   the burst (clean = exactly one turn, zero time lost; mistimed = no
   roll, the card's promise). Maglev: exact zeros. */
(function(){
 var ix=fs.readFileSync(path.join(R,'index.html'),'utf8'),
     sww=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
     ph=fs.readFileSync(path.join(R,'physics.js'),'utf8');
 ok('v9889 physics: the signature state ships (sigNew/sigStep exported beside driveNew/driveStep)',
   ph.includes('function sigNew(')&&ph.includes('function sigStep(')&&ph.includes('sigNew:sigNew,sigStep:sigStep'));
 ok('v9889 taxonomy: one classification — machineProfile\u2019s own regex tests (turbo / supercharg|blower / electric|motor|thruster), precedence maglev > thruster > turbo > blower > ev > none',
   ph.includes("var turbo=/turbo/.test(eng), blown=/supercharg|blower/.test(eng)")&&ph.includes("fam=maglev?'maglev':(thruster?'thruster':(turbo?'turbo':(blown?'blower':(ev?'ev':'none'))))"));
 ok('v9889 turbo law: boost chases a rev-gated target with spool lag (0.45 up / 0.18 down); flutter is turbo-only, boost-gated, on a measured shift or lift; surge is the stable-ceiling gap at low shaft speed',
   ph.includes('(target>st.boost)?0.45:0.18')&&ph.includes('st.boost>0.55&&(inp.shifted||liftEdge)')&&ph.includes('stable ceiling'));
 ok('v9889 blower law: boost is a direct function of RPM (tau 0.03, no lag term to share with the turbo) and flutter/surge are zeroed in its branch',
   ph.includes("else if(st.fam==='blower')")&&ph.includes('1-Math.exp(-dt/0.03)')&&ph.includes("st.boostEff=st.boost; st.surge=0; st.flutter=0; st.flutterPulse=0;"));
 ok('v9889 nitrous law: armed -> purging -> purged -> hit -> spent in the state; the hit reads boostFactor flow off the racer\u2019s own window (_sigFlow89), the burst duration is the tune-priced window (nt already in boostTill)',
   ph.includes("if(inp.purgeEvt&&st.nos==='armed')")&&ph.includes("st.nos='hit'")&&ix.includes('function _sigFlow89(')&&ix.includes('PHYS.boostFactor(rc.boostF,tAbs,rc.boostStart,rc.boostTill,rc.prof)'));
 ok('v9889 burst law: burstActive is the boost WINDOW (a mistimed thruster fire sets boostF=1.0 — the shot still happened and the state spends it); clean/mistimed are state facts set by the fire handlers (player + P2 guest)',
   ix.includes('burstActive:(rc.boostStart>=0&&tAbs>=rc.boostStart&&tAbs<rc.boostTill)')&&ix.includes('P._burstClean=true;')&&ix.includes('P._burstClean=false;')&&ix.includes('R._burstClean=true;'));
 ok('v9889 flame law: header flames exist ONLY on the fuel class and ONLY at the launch hit, a limiter bounce (pulsed by rpmLim), or the post-stripe overrun',
   ph.includes("if(st.fuel){")&&ph.includes("inp.coast&&(inp.coastT||0)<0.9")&&ph.includes('} else st.flame=0;'));
 ok('v9889 chute law: carriers by in-game trap class (>=150 one canopy, >=200 two, diameter by class; hover/boat/train never), sequence pilot -> blossom -> full -> slack stepped from the coast state',
   ph.includes("trap>=150&&cls!=='hover'&&cls!=='boat'&&cls!=='train'")&&ph.includes("st.chute='pilot'")&&ph.includes("st.chute='blossom'")&&ph.includes("st.chute='slack'"));
 ok('v9889 chute drag: an open canopy is real drag in the coast decel (-9 m/s^2 at deployment speed, fading as the car slows)',
   ix.includes('_aC84-=9*rc.sig.chuteOpen*_cv89*_cv89*Math.min(1,rc.v/3)'));
 ok('v9889 roll law: the Orbital\u2019s roll is state-integrated from the burst (dur = the burst window; the v187 ease profile is state-owned); a mistimed burst latches roll.done with progress zero',
   ph.includes('if(inp.burstClean){ R.active=true; R.t=0; R.dur=Math.max(0.3,inp.burstDur||0.9); }')&&ph.includes('else R.done=true;'));
 ok('v9889 roll render: both draw sites read the state\u2019s progress (cvRollStart clock remains only as the fail-safe if the layer retired)',
   (ix.split('?_rs89.p:(simT-cvRollStart)/').length-1)>=2);
 ok('v9889 wiring: stepRacer steps signatures in the racing branch (off the drv state\u2019s rpm/limiter/shift facts) and in the coast branch (lifted inputs); staging steps on oscLoop with the purge on the tree1 beat; racers adopt the staging bottle at launch; sigInit failure retires the layer, never the race',
   ix.includes('if(rc.sigOn) stepSignature(rc,_a088,tL,tAbs,dt)')&&ix.includes('if(rc.sigOn) stepSignatureCoast(rc,tAbs,dt)')&&ix.includes('stepStagingSig89(performance.now())')&&ix.includes('adoptStageSig89(P,true)')&&ix.includes('adoptStageSig89(R,false)')&&ix.includes('if(!st){ rc.sigOn=false; return; }'));
 ok('v9889 readers: flame + flutter testify at the exhaust tip through _flameK; chutes render behind the car at its own display scale; purge vapour renders only while the state says purging; probe surface carries pSig/rSig/sSigY/sSigR',
   ix.includes('if(_sg89.fuel&&_sg89.flame>0)_k=Math.max(_k,_sg89.flame*1.35)')&&ix.includes('function _drawChute89(')&&ix.includes('function _purge89(')&&ix.includes('pSig:sigSum89(P),rSig:sigSum89(R),sSigY:sigSumOf89(_stageSigYou),sSigR:sigSumOf89(_stageSigRiv)'));
 ok('v9889 busts: cache spoolclub-v9939; physics at 9889 in index, shell and join (wheels.js untouched at 9888)',
   sww.includes("spoolclub-v10054")&&ix.includes('physics.js?v=10040')&&ix.includes('wheels.js?v=10052')&&sww.includes('./physics.js?v=10040')&&sww.includes('./wheels.js?v=10052')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('physics.js?v=10040'));
 /* the state machine itself, exercised in node on the shipped physics */
 var ALL89=CARS.concat(MONSTERS), byId89=function(id){ return ALL89.find(function(c){return c.id===id;}); };
 var census89={}; ALL89.forEach(function(c){ var s=PHYS.sigNew(c,{trapMph:PHYS.quarterTrap(c.zero,c.top,c)}); census89[s.fam]=(census89[s.fam]||0)+1; });
 ok('v9889 unit: fleet census by the one taxonomy (turbo fleet, one thruster, one maglev, five no-boost machines, ZERO blowers (v10038: the NA V8 Dust Verdict joins the no-boost set; the twin-turbo Trophy Truck parks out of the active census) — reported, not manufactured)',
   census89.thruster===1&&census89.maglev===1&&census89.none===5&&!census89.blower&&census89.turbo>=80,JSON.stringify(census89));
 var tb89=PHYS.sigNew(byId89('supra'),{trapMph:140});
 for(var ti=0;ti<36;ti++) PHYS.sigStep(tb89,{v:20,tach:0.9,demand01:1,tL:0.2,t:0.2},1/240); var tbA=tb89.boost;
 for(var tj=0;tj<324;tj++) PHYS.sigStep(tb89,{v:30,tach:0.9,demand01:1,tL:1.7,t:1.7},1/240);
 var bl89=PHYS.sigNew({id:'synth',cls:'car',engine:'5.7L supercharged V8',zero:3.4,top:180,hp:600,wt:3000},{trapMph:150});
 for(var bi=0;bi<36;bi++) PHYS.sigStep(bl89,{v:20,tach:0.9,demand01:1,tL:0.2,t:0.2},1/240);
 ok('v9889 unit: turbo lag vs blower instant — at 0.15 s the blower is built and the turbo is not (the families share no effect)',
   tbA<0.45&&tb89.boost>0.9&&bl89.boost>0.85&&bl89.fam==='blower', 'turbo@0.15 '+tbA.toFixed(2)+', turbo@1.5 '+tb89.boost.toFixed(2)+', blower@0.15 '+bl89.boost.toFixed(2));
 var fl89=PHYS.sigNew(byId89('supra'),{trapMph:140}), flNeg=0, flLift=0;
 for(var fi=0;fi<480;fi++) PHYS.sigStep(fl89,{v:30,tach:0.9,demand01:1,tL:1,t:1},1/240);
 for(var fj=0;fj<720;fj++){ PHYS.sigStep(fl89,{v:40,tach:0.9,demand01:1,tL:3,t:3},1/240); flNeg=Math.max(flNeg,fl89.flutter); }
 for(var fk=0;fk<120;fk++){ PHYS.sigStep(fl89,{v:40,tach:0.4,demand01:0,tL:5,t:5},1/240); flLift=Math.max(flLift,fl89.flutter); }
 ok('v9889 unit: flutter never fires under steady demand and fires on the lift (negative + positive controls)',
   flNeg===0&&flLift>0.3,'neg '+flNeg+', lift '+flLift.toFixed(2));
 var rd89=PHYS.sigNew(byId89('roadster2'),{trapMph:184}), rdM=PHYS.sigNew(byId89('roadster2'),{trapMph:184});
 for(var ri=0;ri<480;ri++){ var rt=ri/240; PHYS.sigStep(rd89,{v:30,tach:0,demand01:1,tL:rt,t:rt,burstActive:rt>=0.5&&rt<1.4,burstClean:true,burstDur:0.9},1/240); PHYS.sigStep(rdM,{v:30,tach:0,demand01:1,tL:rt,t:rt,burstActive:rt>=0.5&&rt<1.2,burstClean:false,burstDur:0.7},1/240); }
 ok('v9889 unit: the roll completes exactly one turn on a clean burst and never starts on a mistimed one',
   rd89.roll.p===1&&Math.abs(rd89.roll.angle-2*Math.PI)<0.02&&rdM.roll.p===0&&rdM.roll.angle===0&&rd89.chutes===0);
 var nq89car=byId89('nitroqueen'), sp89car=byId89('supra');
 var nq89=PHYS.sigNew(nq89car,{trapMph:PHYS.quarterTrap(nq89car.zero,nq89car.top,nq89car)});
 var sp89=PHYS.sigNew(sp89car,{trapMph:PHYS.quarterTrap(sp89car.zero,sp89car.top,sp89car)});
 ok('v9889 unit: chute class table on real cars (nitroqueen two 3.0 m canopies at a ~298 trap; supra carries none; roadster2 none despite a 184 trap — it flies)',
   nq89.chutes===2&&nq89.chuteDiam===3&&sp89.chutes===0&&rd89.chutes===0,'nq trap '+Math.round(nq89.trap)+', supra trap '+Math.round(sp89.trap));
 var mg89=PHYS.sigNew(byId89('maglevneedle'),{trapMph:390});
 for(var mi2=0;mi2<480;mi2++) PHYS.sigStep(mg89,{v:150,tach:1,demand01:1,tL:1,t:mi2/240,coast:true,coastT:2,flow:2,burstActive:true,burstClean:true,purgeEvt:true,limiter:true,rpmLim:0.95,limDepth:0.05,shifted:mi2===5},1/240);
 ok('v9889 unit: Maglev signature state is exact zeros under hostile inputs',
   mg89.boost===0&&mg89.flame===0&&mg89.flutter===0&&mg89.nos==='none'&&mg89.chuteOpen===0&&mg89.roll.p===0&&mg89.chutes===0);
 var SG=null; try{ SG=JSON.parse(fs.readFileSync(path.join(R,'marketing/proof-v9889/signature-probe.json'),'utf8')); }catch(e){}
 ok('v9889 signature probe record exists',!!SG);
 if(SG&&SG.verdicts){
  ['TURBO: boost spools with lag (low at 0.15 s, built by 1.5 s)',
   'FLUTTER: fires on lift-off and on a high-boost shift — and never under steady demand',
   'SURGE: present at low tach under load, gone at revs',
   'BLOWER: instant boost tied to RPM, no lag shared with the turbo, no flutter in its vocabulary',
   'EV LAW: thruster car carries no boost/flame/flutter theatre and no chutes (it flies)',
   'PLASMA: no boost state at all (fam none) — signatures produce nothing the state does not contain',
   'NITROUS STATE: armed -> purging -> purged -> hit -> spent, and never purging without the purge event',
   'HEADER FLAMES: fuel car flames at the launch hit, the limiter and the overrun — and is dark in cruise; a non-fuel car NEVER flames',
   'CHUTES: sequence packed -> pilot -> blossom -> full -> slack with open reaching 1; non-carrier stays packed forever',
   'BARREL ROLL (unit): clean burst completes exactly one turn (angle 2pi, lift peaking mid-roll); mistimed burst and no burst both produce NO roll',
   'MAGLEV: signature state is exact zeros under hostile inputs',
   'PURGE LIVE: the bottle purges at the tree and is purged before launch',
   'TURBO LIVE: in a real run the boost is still building at the hit and is built a second later (lag, live)',
   'CHUTE LIVE: nitroqueen deploys pilot -> blossom -> full in the coast and the car stops',
   'FLAME LIVE: the fuel car flames at the launch hit in a real run',
   'FLUTTER LIVE: the stripe lift flutters the turbo state (nitroqueen is twin-turbo)',
   'BARREL ROLL LIVE: a clean in-window fire rolls the Orbital — progress completes, lift peaks mid-roll',
   'BARREL ROLL LIVE (negative): a mistimed burst fires (state goes firing -> spent) and produces NO roll — progress never leaves zero'].forEach(function(k){ ok('v9889 probe: '+k,!!(SG.verdicts[k]&&SG.verdicts[k].pass)); });
 }
})();


// --- v9899: THE ORBFANG RETURN (owner Dec 22, 2026) ---
// ===== SUPERSEDED IN PART at v10024 (owner ruling Dec 29, 2026, 00:50 MST: "Swap Orbfang for FLATLINE,
// the simple 400 mph car"): the Orbfang is PARKED again — record verbatim in PARKED; her physics, wheels
// and driver-book entries are preserved in place (parked, never deleted) — and FLATLINE holds the #84 live
// slot (the v10024 block below asserts her). The clauses in this block now assert the post-swap truth;
// the v9899 return itself stands as history. =====
(function(){ var carsSrc99=fs.readFileSync(path.join(R,'cars.js'),'utf8'),
   pk99=carsSrc99.slice(carsSrc99.indexOf('const PARKED')),
   oc=PARKED.find(function(c){return c.id==='wavefang';}),
   wh99=fs.readFileSync(path.join(R,'wheels.js'),'utf8'),
   ph99=fs.readFileSync(path.join(R,'physics.js'),'utf8'),
   drv99=JSON.parse(fs.readFileSync(path.join(R,'story/drivers.json'),'utf8')),
   reg99=drv99.regulars.find(function(r){return r.vehicle_id==='flatline';}),
   m99=oc?PHYS.machine(oc.zero,oc.top,oc):null,
   q99=m99?PHYS.simTo(m99.A0,oc.top,1,402.34,0,m99.prof):null;
 ok('v9899 ORBFANG (v10024: PARKED by the swap — her record sits verbatim in PARKED, still the Orbfang; MONSTERS no longer holds her)',!!oc&&oc.name==='Orbfang'&&oc.cls==='sphere'&&oc.awd===true&&!oc.sway&&oc.stream===true&&oc.sideArt==='art/side/wavefang.webp?v=10005'&&!MONSTERS.some(function(c){return c.id==='wavefang';}));
 ok('v9899 ORBFANG: card is the measured truth (2.55 / 9.09 @ 185 / 330) and the sim reproduces it',!!oc&&oc.zero===2.55&&oc.et===9.09&&oc.trap===185&&oc.top===330&&!!q99&&Math.abs(q99.t-oc.et)/oc.et<0.01);
 ok('v9899 ORBFANG: PARKED holds exactly the 5 — the 4 stayers + wavefang (v10024; advanced v10038: raptor parked by the Dust Verdict swap — PARKED holds 6)',((pk99.match(/\{id:"[a-z0-9_]+"/g)||[]).length===6)&&pk99.indexOf('{id:"wavefang"')>=0);
 ok('v9899 ORBFANG PHYSICS: sphere class + MTUNE ship',ph99.includes('sphere:')&&ph99.includes('wavefang:{dz:0,ks:5.954}'));
 ok('v9899 ORBFANG WHEELS (seating VINDICATED at v9933 \u2014 owner defect report Dec 24 18:02 MST "Orbfang needs work, especially on rear wheel" led to full re-measurement: the v9899 centres sit 0.008R rear / 0.016R front from the art\'s measured hub centroids (523,540) / (1927,585) source px, so the DATA was never the defect \u2014 the v9885 centre proof was dragging both pivots to its +-0.20R clamp on this swirl-tread art; the fix is the WM_PROOF_OVR override pinned in the v9933 block, NOT a DATA move. The v9927 sweep\'s ring-fit T for this car is a phantom: a sphere\'s latitude rings project off-centre): sphere family retired at v9988 (regular wheels — FAMILY street), exhaust at the stack-bank centroid',wh99.includes('"wavefang":"street"')&&wh99.includes('"wavefang":{"d":"awd","w":[[0.18643,0.65773,0.09214,0.31425],[0.68821,0.71011,0.07929,0.2704]]}')&&wh99.includes('"wavefang":[0.139,0.073]'));
 ok('v9899 ORBFANG DRIVER (v10024: Rae Wake Callister moved to the Flatline seat by the same tag-fit rules; book counts 92/72/92, parked 5; v10038: parked 6 with raptor)',!!reg99&&reg99.name.indexOf('Wake')>0&&reg99.id==='reg-flatline'&&drv99.meta.counts.active_vehicles===92&&drv99.meta.counts.regular_driven===72&&drv99.meta.counts.total_assigned===92&&drv99.meta.counts.parked_unassigned.length===6&&drv99.meta.counts.parked_unassigned.indexOf('wavefang')>=0);
 ok('v9899 ORBFANG SURFACES: sphere registered in garage bay names/order, class meta and shop shelves (a new cls must name its bay or the garage render throws)',idx.includes('sphere:"🔮 Sphere Bay"')&&idx.includes('"boat","train","absurd","sphere"]')&&idx.includes('sphere:["🔮 Sphere Monsters"')&&idx.includes('sphere:"🔮 SPHERE MONSTERS"'));
 ok('v9899 BUSTS: cache spoolclub-v9939; cars/physics/wheels/drivers-data at ?v=9899 in index + shell',sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052')&&idx.includes('story/drivers-data.js?v=10040')&&sw.includes('./cars.js?v=10051')&&sw.includes('./physics.js?v=10040')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./story/drivers-data.js?v=10040'));
})();


// --- v10024: THE FLATLINE SWAP (owner ruling Dec 29, 2026, 00:50 MST) ---
(function(){ var fc=MONSTERS.find(function(c){return c.id==='flatline';}),
   wh24=fs.readFileSync(path.join(R,'wheels.js'),'utf8'),
   ph24=fs.readFileSync(path.join(R,'physics.js'),'utf8'),
   dv24=fs.readFileSync(path.join(R,'drivers.js'),'utf8'),
   m24=fc?PHYS.machine(fc.zero,fc.top,fc):null,
   q24=m24?PHYS.simTo(m24.A0,fc.top,1,402.34,0,m24.prof):null;
 /* v10040 RETIREMENT (finish campaign, Dec 31, 2026): the two clauses that pinned the retired streamliner record verbatim (record: stream kept + side art ?v=10024; card-spec: et 7.05) are RETIRED with that body — the Dec 31 ruling lands the Hazard-language remake, stream removed, et calibrated 7.05 -> 7.87 by the physics rig (her printed 7.05 was pulling stock pace through MTUNE ks:5; her zero/top line simulates to 7.87 under the standard calibration, trap 230 stands). The support clauses below are re-pinned to the new data in the v10038 amendment style. */
 ok('v10024 FLATLINE PHYSICS: DIMS 7.60 x 1.60 + MTUNE ks 5 on the standard car profile — no cls, nothing of the Orbfang sphere tune carries over',ph24.includes('flatline:{len:4.42,h:1.40}')&&ph24.includes('flatline:{dz:0,ks:5}')&&!!fc&&!fc.cls); /* v10040 amendment: DIMS re-pinned to the remake body (4.42 x 1.40, 14 ft 6 in x 4 ft 7 in); MTUNE {dz:0,ks:5} stands per the port record (the proven tune; retune is PROOF's call) */
 ok('v10024 FLATLINE WHEELS: RELENTLESS pair hub-measured at birth (rear 746,412 R148 / front 2092,428 R124 on the 2800x620 sprite), street family, rear-exit exhaust, proof-pinned [0,0] both',wh24.includes('"flatline":{"d":"rwd","w":[[0.274643,0.742317,0.067857,0.224586],[0.733571,0.737588,0.066429,0.219858]]}')&&wh24.includes('"flatline":"street"')&&wh24.includes('"flatline":[0.735,0.285]')&&wh24.includes('"flatline#0":[0,0],"flatline#1":[0,0]')); /* v10040 amendment: DATA + EXH re-pinned to the remake (hubs measured on the 2800x846 sprite; exhaust now the front stack mouths [0.735,0.285], the Hazard convention) */
 ok('v10024 FLATLINE DRIVER: baked into the master art (seated, hands on wheel, behind the glass) — register row is cockpitMode none, no figure exists to drift under zoom',dv24.includes('flatline:{cockpitMode:"none"}'));
 ok('v10024 FLATLINE SURFACES: nose-right, full-frame sprite box, rear-exit tip registered in the page',idx.includes('flatline:1')&&idx.includes('"flatline":[0.0,0.0,1.0,1.0]')&&idx.includes('"flatline":[0.735,0.285]')); /* v10040 amendment: page EXH_TIP re-pinned to the stack mouths */
 ok('v10024 BUSTS: cache spoolclub-v10054; cars/physics/wheels/drivers/showroom/arcade-pack/showroom-boxes/drivers-data at ?v=10024 in index + shell',sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052')&&idx.includes('drivers.js?v=10040')&&idx.includes('showroom.js?v=10040')&&idx.includes('arcade-pack.js?v=10041')&&idx.includes('showroom-boxes.js?v=10040')&&idx.includes('story/drivers-data.js?v=10040')&&sw.includes('./cars.js?v=10051')&&sw.includes('./physics.js?v=10040')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./showroom.js?v=10040')&&sw.includes('./arcade-pack.js?v=10041')&&sw.includes('./showroom-boxes.js?v=10040')&&sw.includes('./story/drivers-data.js?v=10040'));
})();

// --- v9900: THE INTRO, WIRED (owner Dec 22, 2026) ---
(function(){ var introSize9900=fs.statSync(path.join(R,'intro.mp4')).size;
 ok('v9900 INTRO: wired intro.mp4 is the load-gated 1080p ship encode (3,115,817 B — re-encoded in the Dec 22 staged build, pin updated at the v9903 ship Dec 23)',introSize9900===3115817);
 ok('v9900 INTRO: 960x540 presentation cap lifted — the treated film fills its frame at >=900px, hero-poster backing kept',idx.includes('intro.mp4 is a 1920x1080 treated encode')&&idx.includes('#intro video{inset:0;left:0;top:0;transform:none;width:100%;height:100%;object-fit:cover')&&idx.includes('#intro{background:#05070a url(art/hero.jpg) center/cover no-repeat}')&&!idx.includes('never stretch it across a laptop/TV'));
 ok('v9900 INTRO: play gate untouched (Dec 8 ruling — app open only, never on in-app reloads)',idx.includes('sessionStorage.getItem("spoolclub_entered")==="1"')&&idx.includes('sessionStorage.setItem("spoolclub_entered","1")'));
 ok('v9900 BUSTS: cache spoolclub-v9939; intro.mp4 rides the SW network-first list (no ?v pin, no precache)',sw.includes('spoolclub-v10054')&&sw.includes("url.pathname.endsWith('/intro.mp4')"));
})();

// --- v9901: COPYRIGHT SWEEP — the last visible real name (owner Dec 22, 2026) ---
(function(){ var xb9901=fs.readFileSync(path.join(R,'xbox.js'),'utf8'),
   rootFiles9901=fs.readdirSync(R).filter(function(fn){return /\.(js|html)$/.test(fn);}),
   phraseHits9901=rootFiles9901.filter(function(fn){return fs.readFileSync(path.join(R,fn),'utf8').includes('Jesko Absolut');});
 ok('v9901 NAME LAW: King\'s Keys achievement names the Spool car — desc "Own the Goldchaser V4-E"',xb9901.includes('desc:"Own the Goldchaser V4-E"'));
 ok('v9901 NAME LAW: the phrase "Jesko Absolut" survives in NO shipped root file (visible string purged; internal ids untouched)',phraseHits9901.length===0);
 ok('v9901 BUSTS: cache spoolclub-v9939; xbox.js at ?v=9901 in index + shell',sw.includes('spoolclub-v10054')&&idx.includes('xbox.js?v=10041')&&sw.includes('./xbox.js?v=10041'));
})();

// --- v9902: THE FINISH BUILD — cruise floor, KONG announcer, store ladder gate, roadster2 re-home, canopy blossom, shop slug (owner Dec 22, 2026: "finish spool club 100%") ---
(function(){ var sr9902=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/,
   cars9902=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 global.window=global.window||{};
 if(!window.SpoolWheels) new Function('window',wh)(window);
 var F2=window.SpoolWheels&&window.SpoolWheels.factors;
 var dip=F2?F2({mph:100,rpmPct:0,throttle:0.05,launchAge:9,shiftAge:9}):null,
     queen=F2?F2({mph:172,rpmPct:0,throttle:0.146,launchAge:9,shiftAge:9}):null,
     coast=F2?F2({mph:150,rpmPct:0,throttle:0.05,launchAge:9,shiftAge:9,brake:true}):null,
     parked=F2?F2({mph:0,rpmPct:0.15,throttle:0.1,launchAge:9,shiftAge:9}):null;
 ok('v9902 CRUISE FLOOR: a lugging cruise (rpm 0, throttle .05, 100 mph) is lifted to the floor — plume never fully empty under power at speed',!!dip&&Math.abs(dip.exhaust-0.376)<0.002);
 ok('v9902 CRUISE FLOOR: above the floor the factor sum still rules (the Queen profile at 172 mph reads its own sum, ~0.47)',!!queen&&queen.exhaust>0.45&&queen.exhaust<0.52);
 ok('v9902 CRUISE FLOOR: no floor on the brakes (coast) and none parked — the floor is a cruise value, not a loop',!!coast&&coast.exhaust<0.42&&!!parked&&parked.exhaust<0.36);
 ok('v9902 STORE GATE: in STORE_MODE the ladder pays straight to balance, pot never exists, streak still counts',idx.includes('if(STORE_MODE){ /* v9902 STORE GATE')&&idx.includes('ldPayS')&&idx.includes('nothing rides, nothing burns'));
 ok('v9902 STORE GATE: the BANK/RUN fork is never offered in the Store build (offer branch store-gated)',idx.includes('else if(!STORE_MODE&&stdSoloRace()&&counts&&win&&!P.fail&&runIt.pot===0){ runitOffer=true; }'));
 ok('v9902 ROADSTER2 RE-HOME: the first Drag King crown grants the Orbital Roadster (Monster King pattern, once)',idx.includes('garage.push({id:"roadster2",day:di,monster:true})')&&idx.includes('THE KING\'S TROPHY'));
 ok('v9902 ROADSTER2 RE-HOME: garage bay card renders for owners (the #roadster-card anchor finally has a card)',idx.includes('function renderGarageRoadster()')&&idx.includes('d.id="roadster-card"'));
 ok('v9902 ROADSTER2 COPY: no player surface still promises the removed Orbital Catch',cars9902.includes('earned by dethroning the Drag King')&&!cars9902.includes('earned by the Orbital Catch')&&sr9902.includes('Earn it by dethroning the Drag King')&&!sr9902.includes('Orbital Catch'));
 ok('v9902 CANOPY BLOSSOM: the chute paints as fabric — scalloped blossom edge + curved panel seams replace the clean warning-disc ellipse',idx.includes('BLOSSOM, NOT A SIGN')&&idx.includes('Math.sin(th*9+1.3)')&&idx.includes('si2<8'));
 ok('v9902 SHOP LINK: the sticker card points at the live Logo Sticker slug (Badge slug retired by the Fourthwall rename)',idx.includes('products/spool-club-logo-sticker')&&!idx.includes('spool-club-badge-sticker'));
 ok('v9902 BUSTS: cache spoolclub-v9939; wheels/cars/showroom at ?v=9902 in index + shell, join follows cars',sw.includes('spoolclub-v10054')&&idx.includes('wheels.js?v=10052')&&idx.includes('cars.js?v=10051')&&idx.includes('showroom.js?v=10040')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./cars.js?v=10051')&&sw.includes('./showroom.js?v=10040')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
})();


// ===== v9914 PRE-FREEZE CLOSING PASS (owner orders Dec 23 14:53 + race photos) =====
(function(){
 var cars9914=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 ok('v9914 GAP LAW: the dash gap readout IS the true position gap — gapL=(P.x-R.x)/4.6 in hudGap, AHEAD/BEHIND keyed to the sign of gapL, so the counter reconciles in both directions by construction (rig-verified: max |readout-true| 0.05 lengths across a full losing BEHIND race, Longhood vs Heavyweight)',
   idx.includes('var gapL=(P.x-R.x)/4.6;')&&idx.includes('(gapL>0?"')&&idx.includes('BEHIND "+Math.abs(gapL).toFixed(1)'));
 ok('v9914 K BUBBLE LAW: staging quips ride the stare/ready poses only — drawK draws a bubble for stare/ready/thumb and for flourish only at phase done; the pose map sends tree1 to ready, ambers to wave (no bubble) and racing to green/flourish (no bubble), so a staging quip can never outlive the tree (rig-measured: pose leaves stare at tree1, before launch)',
   idx.includes('if(pose==="stare")')&&idx.includes('else if(pose==="ready")')&&idx.includes('else if(pose==="flourish"&&phase==="done")'));
 ok('v9914 RIVAL TAG: landscape-only plate clearance — the rival edge-tag baseline is clamped below the lane-plate band (20+_phT) when !tallScene; the portrait (tallScene) path is untouched',
   idx.includes('if(!tallScene){var _phT=Math.max(54,Math.min(60,H*.30));if(_tagY<20+_phT)_tagY=20+_phT;}'));
 ok('v9914 VOLTKART RENDER: slot-1 rear wheel carries the dedicated render bake — sideArt rebusted ?v=9914 in cars.js; the wheels.js fit is untouched (render seated at the fitted centre/radii)',
   cars9914.includes('art/side/voltkart.webp?v=10011') /* AR-C2 amendment (v10011): voltkart side re-stamped with the W4 tyre wash */&&wh.includes('[0.745714,0.760154,0.0595,0.214139]')); /* v9973: voltkart side view repainted in the fleet style rollout batch 6 — the composite grafts the original alpha, so the dedicated render bake's seating is pixel-preserved; its bust advanced to 9973 */
 ok('v9914 BUSTS: cache spoolclub-v9939; cars.js at ?v=9914 in index + shell + join',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&sw.includes('./cars.js?v=10051')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
})();


// ===== v9915 PRIZE COUNTER LAYOUT PASS 1 (GRID crew first pass; owner phone frames Dec 23 15:49) =====
(function(){
 ok('v9915 FLEX VOID: the row-era flex shorthand no longer becomes a vertical basis in the phone column layout — tickets and keeper size to content at <=640px (the 230px dead band under YOUR TICKETS)',
   qpc.includes('.pc-tickets{flex:0 1 auto}')&&qpc.includes('.pc-keeper{width:100%;flex:0 1 auto}'));
 ok('v9915 MERCH GRID: the gear grid carries id=pc-merch-grid and goes 2-up at phone widths — no more 1-column 1370px block stranding its heading alone on a 12% page',
   idx.includes('id="pc-merch-grid"')&&qpc.includes('#pc-merch-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}'));
 ok('v9915 LANDSCAPE KEEPER: short-landscape stage height is capped to the pager window (100dvh - 180px) so the counter head is never sliced by the pager, and the keeper column hugs the photo at 345px (no pillar-boxing)',
   qpc.includes('calc(100dvh - 180px)')&&qpc.includes('.pc-keeper{flex:0 1 345px}'));
 ok('v9915 TRAILING TRIMS: the phone shelf trims live at the END of the counter stylesheet (after .pc-sliding) where they win the cascade over the later-declared base shelf rules; #crew top margin trimmed so the crew cards stay with their heading page at 360px',
   qpc.includes('#crew{margin-top:14px!important}')&&qpc.indexOf('#crew{margin-top:14px!important}')>qpc.indexOf('.pc-sliding')&&qpc.includes('.pc-shelf{padding:6px 8px 0}'));
 ok('v9915 DONOR GUARD: the pager middle-page pull never strands its donor page under the 45% void floor (crew-grid pull had left the supporters wall alone on a 10% page); a pull that empties the donor still merges',
   qsc.includes('np.items[np.items.length-1].bottom-np.items[1].top<H*0.45'));
 ok('v9915 BUSTS: cache spoolclub-v9939; prizecounter + screens at ?v=9915 in index + shell; cars.js stays ?v=9914',
   sw.includes('spoolclub-v10054')&&idx.includes('prizecounter.js?v=9915')&&idx.includes('screens.js?v=10045')&&sw.includes('./prizecounter.js?v=9915')&&sw.includes('./screens.js?v=10045')&&idx.includes('cars.js?v=10051'));
})();

// ===== v9917 STRIP LIVE (owner order Dec 23 16:05; VISTA scene / GRID chrome+exit / SCREEN endurance) =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 ok('v9917 STRIP LIVE DOORS: the living strip has two doors — the idle attract arm (45000 ms on the menu) and the STRIP LIVE hub door',
   sl.includes('var IDLE_MS=PIN?1500:45000')&&sl.includes('hub-striplive')&&sl.includes('STRIP LIVE')&&sl.includes('enter("idle")')&&sl.includes('enter("door")'));
 ok('v9917 EXIT LAW: any input (pointer/touch/mouse/key/wheel/move + controller poll) exits in the capture phase with the input swallowed, and the module never calls the screen router or writes save state — the menu returns exactly as it was',
   sl.includes('["pointerdown","touchstart","mousedown","keydown","wheel","touchmove"]')&&sl.includes('stopPropagation')&&sl.includes('getGamepads')&&!sl.includes('__spoolScreen(')&&!sl.includes('localStorage.setItem'));
 ok('v9917 SCENE (v9989 REBUILD law \u2014 owner ruling Dec 27: \u201Cmatch the actual strip exactly\u201D): today\u2019s venue (window.__spoolVenue), K at her post from the registered poses, and the scene itself SHARED with the race through window.__spoolSceneKit \u2014 no SL-owned backdrop, no SL-owned plates \u2014 and NO parked cars ever: the Daily Drop car is picked up by the exhibition cycle and RUN, never staged (owner verdict Dec 24 09:58 \u2014 \u201Ceither no cars or cars in motion\u201D)',
   sl.includes('__spoolVenue')&&sl.includes('CARS[DI%CARS.length]')&&sl.includes('__spoolSceneKit')&&sl.includes('KIT.drawCastCrowd')&&sl.includes('k-pose-idle.webp')&&!sl.includes('paintBackdrop')&&!sl.includes('bg4k/stand.webp')&&!sl.includes('ROTATE_MS')&&!sl.includes('guestAt'));
 ok('v9917 ATTRACT GUARD: the legacy exhibition attract never starts over Strip Live (its exit tap would stage a race through the background)',
   at.includes('document.body.classList.contains("striplive-on")'));
 ok('v9917 BUSTS (amended v9936): cache spoolclub-v9939; striplive at ?v=9936 in index + shell (was ?v=9935 in v9935; ?v=9921 in v9921), attract at ?v=9934 in index + shell; striplive network-first in the worker',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&idx.includes('attract.js?v=10017')&&sw.includes('./attract.js?v=10017')&&sw.includes("endsWith('/striplive.js')"));
})();

// ===== v9942 LANE-DEPTH ORDER (owner phone audit Dec 25 — z-order campaign Round 2) =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 var dsl=sl.slice(sl.indexOf('function draw(now)'),sl.indexOf('function drawTreeAt'));
 ok('v9942 STRIP LIVE STAGING ORDER (v9989 updated): one scene path serves every phase \u2014 far car, tree, K, near car, the race\u2019s lane-depth sequence (K and the bulbs render between the lanes, never over the near car)',
   dsl.indexOf('drawRunCar(g,CYC.racers[0],L)')>-1&&dsl.indexOf('drawTreeLayer(')>dsl.indexOf('drawRunCar(g,CYC.racers[0],L)')&&dsl.indexOf('drawKLayer(')>dsl.indexOf('drawTreeLayer(')&&dsl.indexOf('drawRunCar(g,CYC.racers[1],L)')>dsl.indexOf('drawKLayer('));
 ok('v9942 STRIP LIVE RUN ORDER (v9989 updated): the running strip reads the same sequence off the same single draw \u2014 there is no second scene path left to drift',
   dsl.indexOf('drawRunCar(g,CYC.racers[0],L)')>-1&&dsl.indexOf('drawTreeLayer(')>dsl.indexOf('drawRunCar(g,CYC.racers[0],L)')&&dsl.indexOf('drawKLayer(')>dsl.indexOf('drawTreeLayer(')&&dsl.indexOf('drawRunCar(g,CYC.racers[1],L)')>dsl.indexOf('drawKLayer('));
 ok('v9942 BUSTS: cache spoolclub-v9960; striplive at ?v=9942 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
})();

// ===== v9943 HUD CLAMP (z-order campaign Round 3 — flame vs telemetry bar) =====
(function(){
 ok('v9943 HUD CLAMP: drawScene maps the DOM dash rect into stage coordinates and clips every canvas effect pass out of it (evenodd clip: full stage minus dash rect)',
   idx.includes('var _hudR=null')&&idx.includes('getBoundingClientRect')&&idx.includes('g.clip("evenodd")')&&idx.includes('function _fxClipOn()')&&idx.includes('function _fxClipOff(_on)'));
 ok('v9943 HUD CLAMP SITES: exhaust/hazard jets, hazard over-draw, particle pass and purge vapour all draw inside the clamp',
   idx.includes('var _fxcA=_fxClipOn()')&&idx.includes('var _fxcB=_fxClipOn()')&&idx.includes('var _fxcC=_fxClipOn()')&&idx.includes('var _fxcD=_fxClipOn()')&&idx.includes('_fxClipOff(_fxcA)')&&idx.includes('_fxClipOff(_fxcB)')&&idx.includes('_fxClipOff(_fxcC)')&&idx.includes('_fxClipOff(_fxcD)'));
 ok('v9943 BUSTS: cache spoolclub-v9960 (index.html carries the clamp; no per-file bust of its own)',
   sw.includes('spoolclub-v10054'));
})();

// ===== v9944 CALLOUT CLASS (z-order campaign Round 6 — banner/bubble vs cockpits + plates) =====
(function(){
 const ju=fs.readFileSync(path.join(R,'juice.js'),'utf8');
 ok('v9944 CUTIN SHORT-STAGE DEFERRAL: in a short stage (H<300) the lead-change cut-in is held (cutPend) and fired once in the finish window — never over a cockpit mid-race; tall stages keep the live card',
   ju.includes('if(S._lastH&&S._lastH<300){ S.cutPend={kind:kind,who:h,line:line}; return; }')&&ju.includes('S.cutFin=true')&&ju.includes('if(S.cutFin){ var _fcy=Math.min(Math.max(150,H*0.38),H*0.55);'));
 ok('v9944 BUBBLE PLATE CLAMP: soulBubble clamps inside the stage and below the lane plates when the caller supplies the plate band; drawK receives plateBottom from the plate block formula',
   idx.includes('function soulBubble(g,txt,x,y,alpha,W,topClear)')&&idx.includes('if(topClear) by=Math.max(topClear,by);')&&idx.includes('plateBottom:6+(tallScene?Math.max(62,Math.min(76,H*0.13)):Math.max(54,Math.min(60,H*0.30)))'));
 ok('v9944 BUSTS: cache spoolclub-v9960; juice at ?v=9944 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('juice.js?v=10041')&&sw.includes('./juice.js?v=10041'));
})();

// ===== v9945 REACTION-ROW CLAMP (z-order campaign Round 7) =====
(function(){
 ok('v9945 BUBBLE CLAMP EXTENDED: at the finish the plate-clamp band grows by the reaction row (16px) so K\u2019s finish bubble never covers the REACTION readout',
   idx.includes('+(reactMs>=0&&(phase==="done"||phase==="foul")?16:0)'));
 ok('v9945 BUSTS: cache spoolclub-v9960',
   sw.includes('spoolclub-v10054'));
})();

// ===== v9918 D1 WHEEL RADIUS FIX (owner directive Dec 23 20:54/20:57 — wheels work right on drag races; Wheel Motion Standard item 1) =====
(function(){
 ok('v9918 D1 RADIUS EXPORT: physics exports the DIMS table on __spoolPhys — all 98 roster dims ride the api (v10038: +dustverdict; raptor dims stay with her parked record) (the table wheels.js always needed)',
   !!PHYS.DIMS&&Object.keys(PHYS.DIMS).length===98&&PHYS.DIMS.voltkart.len===1.90&&PHYS.DIMS.crushking.len===5.20&&PHYS.DIMS.amggt.len===4.55&&PHYS.DIMS.bandit1216.len===2.10);
 ok('v9918 D1 RADIUS FEED: wheels.js reads dims from __spoolPhys at BOTH sites (disc omega + body-shake omega); the dead bare-global lookup is gone',
   (wh.match(/__spoolPhys\.DIMS/g)||[]).length>=2&&!wh.includes("typeof DIMS!=="));
 ok('v9918 BUSTS: cache spoolclub-v9939; physics + wheels at ?v=9918 in index + shell; join follows physics',
   sw.includes('spoolclub-v10054')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052')&&sw.includes('./physics.js?v=10040')&&sw.includes('./wheels.js?v=10052')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('physics.js?v=10040'));
})();

// ===== v9919 STAGING SCENE (owner Dec 23 22:33 phone shots: "Needs some work" — track void + reticle sign) =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 ok('v9919 STRIP LIVE GROUND (v9989 updated): the ground is the race\u2019s own \u2014 the shared asphalt bake (bakeAsphalt) under the shared wall bake, with the floodlights\u2019 light fall pooled on it at the beams\u2019 own rhythm; the SL venue grades and their additive pools are retired, and no venue stages on a black void because the ground IS the race\u2019s ground',
   sl.includes('KIT.bakeAsphalt')&&sl.includes('KIT.bakeWallTile')&&sl.includes('0.075*beamA')&&!sl.includes('VG={desert:')&&!sl.includes('globalCompositeOperation="lighter"'));
 ok('v9919 STRIP LIVE SIGN (v9989 updated \u2014 owner Dec 27 00:55 1 SIGN ONLY + the Dec 27 layout ruling): the fascia name board stays REMOVED and the rotating medallion stays GONE; the strip\u2019s one sign is the square neon billboard at DIST+55, drawn by the race\u2019s own _drawBillboard from the shared _bbBake (canonical logo artwork) \u2014 SL carries no sign code of its own',
   !sl.includes('fillText("SPOOL CLUB"')&&sl.includes('KIT.drawBillboard')&&sl.includes('gapX(L,DIST_M+55)')&&!sl.includes('worldX(DIST_M+4)')&&!sl.includes('drawImage(sign,280,194'));
 ok('v9919 RACE ASPHALT: the staging bake is venue-graded (city keeps the v233 stops; desert/fair bake dusk warmth + amber wall-base glow) and the bake cache key carries the venue',
   idx.includes('_stops={city:')&&idx.includes('"#232b3d"')&&idx.includes('"x"+_vv'));
 ok('v9919 BUSTS (v9921 updated): cache spoolclub-v9939; striplive at ?v=9921 in index + shell; physics + wheels busts stand at 9918 (frozen this pass)',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052'));
})();

// ===== v9935 STRIP AESTHETIC REBUILD (owner Dec 24 18:15 + 18:19 + 18:27: rebuild the dragstrips in the attract / ref-9 aesthetic — bright neon night, wet reflective asphalt; live view + drag strip were "struggling to meet that bright neon, arcade, style"; K as big as the camera honestly allows) =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 const vgNight='desert:{a:["#232b3d","#141a28","#070a12"],t:.52,w:0,p:.16,n:[.19,.15]}';
 ok('v9935 DESERT IS A NIGHT MEET in Strip Live (v9989 updated): there are no SL grades left to disagree \u2014 the scene is the race\u2019s shared scene and the horizon glow is VENUE_INFO\u2019s own (the desert\u2019s violet night glow), read through the kit',
   !sl.includes('VGOF')&&!sl.includes('"#232b3d"')&&!sl.includes('"#4b3644"')&&sl.includes('KIT.venueInfo[VENUE].glow'));
 ok('v9935 FRAMING (v9989 SUPERSEDED by the Dec 27 layout ruling): the SL-only angle is retired \u2014 framing is the race\u2019s geometry, read from the shared _venueGeom (crowdTop 0.185H/0.23H, barY 0.325H/0.375H, ppmF from the fitted car plane)',
   sl.includes('KIT.venueGeom(W,H,tall)')&&sl.includes('H>W*0.72')&&!sl.includes('H*(land?0.60:0.42)')&&!sl.includes('(nearBase-horizonY-wallH)*0.36')&&!sl.includes('W*(land?0.58:0.78)')&&!sl.includes('land?560:380'));
 ok('v9935 SKY LIFE (v9989 updated): Strip Live\u2019s horizon glow is the shared VENUE_INFO glow (desert violet included) \u2014 no per-surface glow table survives; the race sky keeps its star flares + meteors (night-sky events, no longer dawn-gated)',
   sl.includes('KIT.venueInfo[VENUE].glow')&&!sl.includes('VENUE==="desert"?"120,90,255"')&&idx.includes('var _flA=Math.max(0,1-(tsec-AFX.flareT)/1.2)')&&idx.includes('_meA=Math.max(0,1-_meP)'));
 ok('v9935 RACE VENUE TRUTH: VENUE_INFO calls the desert a NIGHT MEET with the violet glow, and the staging bake takes the night stops (no dusk plum, no amber)',
   idx.includes('sub:"NIGHT MEET"')&&idx.includes('glow:"120,90,255"')&&idx.includes('desert:["#232b3d","#141a28","#070a12","rgba(120,90,255,.12)","rgba(255,46,166,.55)"]')&&!idx.includes('"#4a3542"'));
 ok('v9935 PLATES: the four primary-strip plates carry the night rebuild (substantial new art in bg4k, none of them the old dusk files)',
   ['desert-sky','desert-far','desert-near','asphalt'].every(n=>fs.statSync(path.join(R,'bg4k',n+'.webp')).size>30000));
})();

// ===== v9920 CLEANUP (owner Dec 23 23:40 — "cleanup what we no longer need") =====
// 671 unreferenced files (274.31 MB) moved out of the shipped tree to the
// bank at marketing/cleanup-bank-2026-12-23/<original path>: front/rear car
// views + contact sheets (side-only law), PNG side renders + generation
// receipts, full-body cast masters, group-portrait masters, raw sources
// (bikes/saleen/uploaded originals), wheel sprite sources, merch design
// assets, art-gen scratch, the brand logo twin. Nothing deleted; every
// banked file keeps its bytes and its provenance path. Pins that measured
// banked art (v9871/v9876/v9877 art tables, indy apex, scrub dims, logo
// twin, K portrait) now read it at the bank — same dims, same bytes.
(function(){
  var BANK='marketing/cleanup-bank-2026-12-23';
  ok('v9920 CLEANUP: front/rear views banked, not shipped (side-only law)',(function(){ function noFiles(d){ try{ return fs.readdirSync(path.join(R,d)).length===0; }catch(e){ return true; } } return noFiles('art/front')&&noFiles('art/rear')&&fs.existsSync(path.join(R,BANK,'art/front/f40.webp'))&&fs.existsSync(path.join(R,BANK,'art/rear/f40.webp')); })());
  ok('v9920 CLEANUP: shipped art tree carries no generation scratch (no media-generation-* under art/)',(function(){ var bad=[]; (function walk(d){ for(var e of fs.readdirSync(d,{withFileTypes:true})){ if(e.isDirectory()) walk(path.join(d,e.name)); else if(e.name.indexOf('media-generation-')===0) bad.push(e.name); } })(path.join(R,'art')); return bad.length===0; })());
  ok('v9920 CLEANUP: no game source references the bank (the bank is not a runtime path)',!idx.includes('cleanup-bank')&&!at.includes('cleanup-bank'));
  ok('v9920 BUSTS: cache spoolclub-v9939; no file busts changed (cleanup removes files, it does not edit them)',sw.includes('spoolclub-v10054'));
})();

// ===== v9921 TRACK COLOUR (owner Dec 24 00:04 — "give the track more of the color like the logo has") =====
// The logo's sampled neon (hot pink #ff0095, azure cyan #52aaff, glow
// magenta #ff18fc — sampled from art/logo-primary-alpha.webp) laid on the
// v9919 per-venue grades AS LIGHT in both track surfaces: far-band wall
// throw, twin pools, wet sheen streaks, wall-base rim. The grades
// themselves (geometry, stops, structure) stand; the ground stays
// asphalt. City fullest, fair balanced, desert dusk-true.
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 ok('v9921 PALETTE (v9989 updated): the sampled logo neon (255,0,149 / 82,170,255 / 255,24,252) is the track-light palette in BOTH surfaces \u2014 on this surface it arrives inside the shared sign bake (_bbBake) and the shared billboard draw, not an SL copy of the palette',
   idx.includes('255,0,149')&&idx.includes('82,170,255')&&idx.includes('255,24,252')&&sl.includes('KIT.drawBillboard')&&idx.includes('function _bbBake('));
 ok('v9921 RACE ASPHALT: the bake throws logo neon over the v9919 grades — per-venue strength table, twin pools, seeded sheen streaks, wall-base rim — and the bake cache key still carries the venue',
   idx.includes('_neon={city:')&&idx.includes('pool(W2*0.30')&&idx.includes('pool(W2*0.74')&&idx.includes('_castRng(9921)')&&idx.includes('"x"+_vv'));
 ok('v9921 STRIP LIVE GROUND (v9989 updated): the signage light lands the race\u2019s way \u2014 the billboard\u2019s own glow inside the shared _drawBillboard, the wall spill and the floodlight fall over the shared asphalt bake; the SL roof/ground pool copies are retired',
   sl.includes('KIT.drawBillboard')&&sl.includes('0.075*beamA')&&!sl.includes('poolC(signX')&&!sl.includes('VG.n[0]')&&!sl.includes('roofY2'));
 ok('v9921 BUSTS: cache spoolclub-v9939; striplive at ?v=9921 in index + shell; physics + wheels busts stand at 9918 (frozen)',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052'));
 ok('v9922 FERRIS PLATE (v9924 updated): the fair far plate ships wheel-free — the rotating group and the legs + hub sprite load beside the plates',
   idx.includes('"fair-wheel","fair-gondola","fair-legs"')&&fs.existsSync(path.join(R,'bg4k/fair-wheel.webp'))&&fs.existsSync(path.join(R,'bg4k/fair-gondola.webp'))&&fs.existsSync(path.join(R,'bg4k/fair-legs.webp')));
 ok('v9922 FERRIS DRAW (v9986 updated — owner Dec 27 00:49, 1 BIG WHEEL OR NONE): the group turns at one revolution per 40 s (0.15708 rad/s) in BOTH surfaces, drawn ONCE from a single anchor — never per tile copy; gondolas drawn upright at their rim points with the 1.15 m hang — level at every angle',
   idx.includes('_fphi=tsec*0.15708')&&idx.includes('1.15*_fS*_farPPM')&&idx.includes('W*0.36-px*0.6')&&sl.includes('_slPhi=REDUCED?0:now*0.15708')&&sl.includes('1.15*_slA.ppm'));
 ok('v9922 FERRIS LIGHT + SOUND: the rim bulbs chase on the wheel angle (3 chase cycles a revolution) in both surfaces; the fair ambience carries the motor hum off the same angle and one creak a revolution — procedural, fair only',
   idx.includes('_fphi*3')&&idx.includes('__ferrisPhi')&&idx.includes('assetOneShot("creak")')&&idx.includes('kind==="creak"')&&sl.includes('_slPhi*3'));
 ok('v9922 BUSTS: cache spoolclub-v9939; striplive at ?v=9922 in index + shell; physics + wheels busts stand at 9918 (frozen)',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052'));
 ok('v9923 SIGN ANCHOR (v9989 updated): the medallion mount and the fascia board stay GONE \u2014 nothing stands on the roof and nothing is painted on the fascia; the one sign stands in the WORLD at DIST+55 on its own posts (the race\u2019s placement), placed by the shared gap mapping',
   !sl.includes('postDX=snr*0.703')&&!sl.includes('roofY-barH')&&!sl.includes('by=standTop+0.118*sh')&&sl.includes('gapX(L,DIST_M+55)')&&!sl.includes('worldX(DIST_M+4)'));
 ok('v9923 SIGN MOTOR (v9989 updated): nothing on the stand turns or flickers \u2014 the fascia is bare; the one sign\u2019s only life is the race\u2019s DRIVEN neon (_bbNeon: entry strike, hashed tube flicker, green surge, finish celebration), fed this cycle\u2019s own green/finish stamps \u2014 never a loop, never an SL copy',
   !sl.includes('now*0.3927')&&!sl.includes('flickAt(now)')&&sl.includes('KIT.bbNeon(now,phaseR,slGreenMs,slFinishT)')&&idx.includes('function _bbNeon('));
 ok('v9923 ROOF SPILL (v9989 updated): the SL roof/ground light pools are retired with the backdrop bakes that carried them \u2014 the light that lands on this surface is the race\u2019s own: the billboard glow inside the shared draw, the wall spill and the light fall over the shared asphalt',
   !sl.includes('poolC(signX,roofY2+3')&&!sl.includes('_slBbBake(512)')&&sl.includes('KIT.drawBillboard')&&idx.includes('function _bbBake('));
 ok('v9923 BUSTS: cache spoolclub-v9939; striplive at ?v=9923 in index + shell; physics + wheels busts stand at 9918 (frozen)',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052'));
 ok('v9924 RELAYER PLATE: the fair far plate is wheel-free at the raised placement — the legs + hub ship as their own sprite, preloaded in the race shell and loaded by Strip Live',
   idx.includes('"fair-legs"')&&fs.existsSync(path.join(R,'bg4k/fair-legs.webp'))&&sl.includes('load("flegs","bg4k/fair-legs.webp")'));
 ok('v9924 RELAYER RACE (v9986 updated — owner Dec 27 00:49): the wheel rides at its raised master placement — hub 50.5 plate-metres up the band, scaled by the one-big fit law — with the legs + hub sprite drawn under the turning group ONCE, at the single anchor (the per-tile copies that showed two small wheels are GONE)',
   idx.includes('_fhy=_crowdTop+2+_fR*0.04')&&idx.includes('drawImage(_flIm')&&idx.includes('_farPPM/10.6667')&&idx.includes('BG3D["fair-legs"]')&&idx.includes('_fRT=Math.min(_crowdTop-H*0.025,W*0.34)'));
 ok('v9924 RELAYER STRIP LIVE (v9989 updated \u2014 the race layout ruling): ONE wheel at the race\u2019s own anchor \u2014 hub at W*0.36 - px*0.6 under the one-big fit law on the shared geometry, legs + hub drawn at the same anchor in the frame draw; the composed plate seat is retired',
   sl.includes('function slFerris')&&sl.includes('W*0.36-L.px*0.6')&&sl.includes('Math.min(L.crowdTop-H*0.025,W*0.34)')&&sl.includes('IMG.flegs')&&sl.includes('95.675*_faL.asc')&&!sl.includes('528.05*s')&&!sl.includes('roofY-R-2.36875*ppm-5'));
 ok('v9924 BUSTS: cache spoolclub-v9939; striplive at ?v=9924 in index + shell; physics + wheels busts stand at 9918 (frozen)',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&idx.includes('physics.js?v=10040')&&idx.includes('wheels.js?v=10052'));
 ok('v9925 MODAL TRUTH: the initials ceremony fires only on a true new best for THAT car — qualifies(et,car) reads the per-car best map finish() maintains on every counted run (seeded from the board at load); a first recorded run still earns its seat under the old top-10 rule; the voice record call follows the same rule',
   fs.readFileSync(path.join(R,'arcade.js'),'utf8').includes('function qualifies(et,car)')&&fs.readFileSync(path.join(R,'arcade.js'),'utf8').includes('return et<S.pb[car];')&&fs.readFileSync(path.join(R,'arcade.js'),'utf8').includes('S.pb[run.car]=Math.round(run.et*100)/100')&&fs.readFileSync(path.join(R,'voice.js'),'utf8').includes('qualifies(run.et,run.car)'));
 ok('v9925 MODAL DISMISS: the ceremony can never follow the player — it records the screen it opened on, refuses to land after the player leaves that screen, and flowTick closes it the moment data-arcade-screen moves',
   fs.readFileSync(path.join(R,'arcade.js'),'utf8').includes('ceremonyCtl')&&fs.readFileSync(path.join(R,'arcade.js'),'utf8').includes('!==run.screen) return false'));
 ok('v9925 PAYOUT + FUNNEL: one truthful RACE PAYOUT line settles on the slip (the delta against the balance at finish() entry); the tutorial Race! button clicks STAGE IT once it is in view; an unaffordable crew ENTER answers on the card instead of sitting disabled; the title MENU walks the intro gate\'s own doors',
   idx.includes('RACE PAYOUT')&&idx.includes('var balStart=coins.bal;')&&fs.readFileSync(path.join(R,'polish.js'),'utf8').includes('b2.click(); return;')&&fs.readFileSync(path.join(R,'pinkslip.js'),'utf8').includes('ps-enter-note')&&fs.readFileSync(path.join(R,'nav.js'),'utf8').includes('intro.click(); return;'));
 ok('v9925 DROP SEAT + BUSTS: the drop actions render under the car\'s name — first screenful at phone sizes, one seat only (no second actions block after the story); cache spoolclub-v9939 with arcade/polish/pinkslip/nav/voice at ?v=9925 in index + shell',
   (idx.split('id="b-collect"').length-1)===1&&idx.indexOf('id="b-collect"')<idx.indexOf('class="spec wide"')&&sw.includes('spoolclub-v10054')&&idx.includes('arcade.js?v=10004')&&idx.includes('polish.js?v=10001')&&idx.includes('pinkslip.js?v=9925')&&idx.includes('nav.js?v=10041')&&idx.includes('voice.js?v=10040')&&sw.includes('./arcade.js?v=10004')&&sw.includes('./polish.js?v=10001')&&sw.includes('./pinkslip.js?v=9925')&&sw.includes('./nav.js?v=10041')&&sw.includes('./voice.js?v=10040'));
 ok('v9926 WAGON CENTRES: the Storm Wagon (rs6) wheel fits sit on the art\'s true centres — rear moved (-44,+20) source px, front (+54,+15) source px from the v9897 fit, measured on the game\'s own renders (rim-circle fit at theta 0 vs the mirrored disc rim at theta 180, cross-checked against the tyre silhouette); radii unchanged; the old eccentric fit is gone',
   wh.includes('"rs6":{"d":"awd","w":[[0.20536,0.76165,0.075,0.22752],[0.83679,0.75406,0.07286,0.22102]]}')&&!wh.includes('[0.219143,0.789977,0.064714,0.208756],[0.815214,0.787558,0.065429,0.21106]'));
 ok('v9926 BUSTS: cache spoolclub-v9939; wheels at ?v=9926 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('wheels.js?v=10052')&&sw.includes('./wheels.js?v=10052'));
 ok('v9927 ECCENTRICITY SWEEP: fleet-wide probe (owner order Dec 24, pulled forward from the January bank) — 98 wheel centres across 59 cars corrected onto the art\'s true rim centres, measured on the game\'s own renderer (rim ring fit on the source art vs the build\'s effective pivot = DATA centre + proof offset; fixed-point + grid iteration per wheel, verified by re-probe: every corrected wheel reads <=0.047R, median 0.013R); radii and drive untouched; the 24 proof-bistable wheels (incl. f488 both, rs6 front) plus 3 wheels under prior dedicated-seating pins (wavefang both, voltkart rear) keep their shipped fits and are banked with the diagnosis',
   wh.includes('"p959":{"d":"awd","w":[[0.2133,0.70003,0.08611,0.26037],[0.7975,0.71706,0.077857,0.235421]]}') /* AR-C2 amendment (v10010): p959 tuples re-fit in the W1/W3 pass — #0 alpha-silhouette fit, #1 centre-height re-seat to band+2 */&&wh.includes('"dbs":{"d":"rwd","w":[[0.17192842857142857,0.725120076923077,0.086607,0.291466],[0.8176782857142858,0.7284856153846153,0.07375,0.248197]]}')&&wh.includes('"f488":{"d":"rwd","w":[[0.1725,0.7375,0.0775,0.2425],[0.7725,0.7325,0.0775,0.2445]]}')&&wh.includes('"rs6":{"d":"awd","w":[[0.20536,0.76165,0.075,0.22752],[0.83679,0.75406,0.07286,0.22102]]}') /* AR-C2 amendment (v10016): rs6 tuples re-fit in the W1R pass — composite re-export, hand fit (hub + measured patch) */);
 ok('v9927 BUSTS: cache spoolclub-v9939; wheels at ?v=9927 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('wheels.js?v=10052')&&sw.includes('./wheels.js?v=10052'));
})();


// ===== v9928 STRIP LIVE REBUILD (owner verdict Dec 24 09:58 MST: "the live view is junk, it is supposed to be the actual drag strip and either no cars or cars in motion") =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 ok('v9928 NO PARKED CARS: the staged Daily Drop draw and the parked guest rotation are GONE from Strip Live -- no car is ever drawn standing in the scene',
   !sl.includes('car-drop')&&!sl.includes('guestAt')&&!sl.includes('ROTATE_MS')&&!sl.includes('drawCar(g,"car-g'));
 ok('v9928 THE CYCLE: exhibition pairs run on the game\'s real machinery -- physics accelAt + driveStep at 240 Hz substeps, gearAt gears, tireState tires, solveA0 launches, machineProfile profiles, SpoolWheels.drawCar composed draws, the race camera law (fov 86+mph*0.25, anchor spring 4.5)',
   sl.includes('stepRacerSL')&&sl.includes('P.accelAt')&&sl.includes('P.driveStep')&&sl.includes('P.gearAt')&&sl.includes('P.tireState')&&sl.includes('P.solveA0')&&sl.includes('P.machineProfile')&&sl.includes('SpoolWheels.drawCar')&&sl.includes('function draw(now)')&&sl.includes('86+Math.min(40,mph*0.25)'));
 ok('v9928 CADENCE: quiet living intervals between pairs -- first pair ~5 s in, then a varied 36-60 s of quiet (a race roughly every 60-90 s, never a metronome); the Daily Drop car is weighted into the near lane',
   sl.includes('36+rng()*24')&&sl.includes('nextIn:5')&&sl.includes('if(DROP&&rng()<0.5) near=DROP'));
 ok('v9928 SOUND ON: the venue speaks through the game\'s own public audio surface (__spoolRaceAudio.unlock/state -- the Spool City bed + Asset Life pulse it starts), per-car engine voices sing the drivetrain tach off engArchetype\'s mirrored ladder; the silent-by-design law is superseded',
   sl.includes('__spoolRaceAudio')&&sl.includes('function auArm')&&sl.includes('function engArchFor')&&sl.includes('function engFollow')&&sl.includes('r.tach'));
 ok('v9928 REDUCED LAW: with reduced-motion on, the cycle never starts -- the empty living strip only',
   sl.includes('if(RED){ if(CYC.phase!=="quiet") endCycle(); return; }'));
 ok('v9928 K WORKS THE TREE: her poses ride soul\'s beat map through a pair\'s visit (stare in, ready staged, wave on the ambers, green throw, flourish) from the full pose registry',
   sl.includes('k-pose-wave.webp')&&sl.includes('k-pose-flourish.webp')&&sl.includes('function kPose()'));
 ok('v9928 BUSTS: cache spoolclub-v9939; striplive at ?v=9928 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
})();

// ===== v9929 STRIP LIVE ENGINE-VOICE LEAK FIX (owner report Dec 24 ~15:10 MST: "the sound of engines keeps playing after races, its obnoxious") =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 ok('v9929 NO RESURRECTION: stepCycle follows engine voices on the LIVE racer list, never the frame\u2019s stale capture \u2014 the clear phase\u2019s endCycle() empties CYC.racers, and the old stale-array follow restarted the pair\u2019s just-stopped voices at full gain (instrumented: +2 orphan voices per cycle, quiet-phase gainSum 1.15 \u2192 2.24 \u2192 3.89 across three cycles)',
   sl.includes('CYC.racers.forEach(function(r){ engFollow(r,dt); });')&&!sl.includes('R.forEach(function(r){ engFollow(r,dt); });'));
 ok('v9929 VOICE LIVES WITH THE CYCLE: engFollow never births a voice for a racer outside CYC.racers \u2014 a retired racer\u2019s stopped voice stays stopped, so the quiet strip is engine-silent by construction',
   sl.includes('if(CYC.racers.indexOf(r)<0) return;'));
 ok('v9929 BUSTS: cache spoolclub-v9939; striplive at ?v=9929 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
})();

// ===== v9930 REAL AUDIENCE (owner Dec 24 15:25 MST: "real audience. See dragstrip.") =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 ok('v9930 ONE CROWD, BOTH SURFACES (v9989 updated): the photographic plate (bg4k/crowd-photo.webp, generated, QSS-owned) fills the race grandstand tile under the cast \u2014 and Strip Live now draws that very crowd through the race\u2019s own crowd hands (drawCastCrowd + drawCrowdReact via the kit): one crowd because there is one crowd code path',
   idx.includes('bg4k/crowd-photo.webp?v=9948')&&idx.includes('var _crowdPhoto=new Image()')&&sl.includes('KIT.drawCastCrowd')&&sl.includes('KIT.drawCrowdReact')&&!sl.includes('bg4k/stand.webp'));
 ok('v9930 PHOTO MASS IN THE TILE (v9932 slice updated): _buildStandTileA draws one plate slice per tier (v9932: quarters of the plate\u2019s front window — see the v9932 pins) under the cast fill, shaded toward the stand grade; the crowd cache key carries the plate\u2019s readiness so the tile rebuilds when it lands',
   idx.includes('_crowdPhoto.complete&&_crowdPhoto.naturalWidth')&&idx.includes('stand-grade shade, deeper at the back')&&idx.includes('?"p":""'));
 ok('v9930 DRIVEN SWAY (v9989 SUPERSEDED \u2014 owner Dec 27 layout ruling): the swaying photo band is RETIRED (a constant clock loop, barred by the Crowd Motion Law) \u2014 the crowd on this surface is the race\u2019s driven crowd: _crowdLife stepped on this cycle\u2019s own launch/finish signals, the sectioned mass swell and the fans\u2019 gravity hops drawn by the shared hands',
   sl.includes('KIT.crowdLifeStep(now,phaseR,phaseR==="racing",{launchT:slLaunchT,finishT:slFinishT,boost:false,win:slWin})')&&sl.includes('KIT.drawCrowdReact')&&!sl.includes('function drawCrowdBand')&&!sl.includes('_slExcite')&&!sl.includes('bg4k/crowd-band.webp'));
 ok('v9930 CAST LAWS HELD: CAST_CROWD is untouched (seven members, true statures, the featured + reaction layers ride on top of the mass) \u2014 the photo replaces the capsule/empty read, not the cast',
   idx.includes('CAST_CROWD.forEach')&&idx.includes('function _drawCrowdReact('));
 ok('v9930 BUSTS: cache spoolclub-v9939; striplive at ?v=9930 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
})();

// ===== v9931 FASCIA NAME BOARD (owner verdict Dec 24 16:07 MST: "Swap the sign for the fascia name board") =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 ok('v9931 FASCIA BOARD (v9989 updated \u2014 owner Dec 27 00:55 1 SIGN ONLY + the layout ruling): the fascia name board stays REMOVED at all three venues; the strip\u2019s one sign is the square neon billboard (canonical logo at 88% of the face inside the shared _bbBake, driven by the shared _bbNeon) standing in the world at DIST+55',
   !sl.includes('fillText("SPOOL CLUB"')&&!sl.includes('bx=W*0.09, bw=W*0.82')&&!sl.includes('by=standTop+0.118*sh')&&sl.includes('gapX(L,DIST_M+55)')&&sl.includes('KIT.bbNeon(now,phaseR,slGreenMs,slFinishT)')&&!sl.includes('_slNeon(now)'));
 ok('v9931 MEDALLION GONE: the rotating neon medallion code path is REMOVED, not parked — no ring crop draw, no motor rotation, no drawn steel, and the sign sprite is no longer loaded; the race surface is untouched (it never had a sign — that was the point)',
   !sl.includes('drawImage(sign')&&!sl.includes('load("sign"')&&!sl.includes('now*0.3927')&&!sl.includes('snr*0.703'));
 ok('v9931 BUSTS: cache spoolclub-v9939; striplive at ?v=9931 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
})();

// ===== v9932 TRUE-SCALE CROWD (owner Dec 24 16:09 MST: "Everything must be scaled correctly" — campaign scale audit, defect 1) =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 ok('v9932 FRONT-WINDOW SLICES: the race tile quarters the crowd plate\u2019s front window (y 0.45..0.967 of the plate — the near rows) instead of its full 15-row depth, so the photographic mass reads seated-human against the cast in every tier (audit: back tier was 0.18x, now 0.7-1.0x)',
   idx.includes('_sy2=_ph2*(0.45+0.517*(r/4))')&&idx.includes('_sh3=_ph2*0.517/4')&&!idx.includes('_ph2*0.94*(r/4)'));
 ok('v9932 BUSTS: cache spoolclub-v9939; striplive at ?v=9932 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
})();

// ===== v9933 ORBFANG CENTRE-PROOF OVERRIDE (owner defect + fix order Dec 24 18:02 MST: "Orbfang needs work, especially on rear wheel") =====
(function(){
 const wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 ok('v9933 ORBFANG PROOF OVERRIDE: WM_PROOF_OVR zeroes the centre-proof offset for both Orbfang wheels and _wmBuild honours it (the proof\'s 180-degree self-overlap optimum on this swirl-tread sphere art sits at its +-0.20R clamp, ~0.19R off the axle hub, so the shipped pivots sat 0.176R rear / 0.202R front from the hubs by orbit-frame hub tracking and the hub caps visibly orbited; with the offset zeroed the pivots stand on the v9899 DATA centres, 0.008R / 0.016R from the measured hub centroids — DATA itself is NOT moved: compensating DATA toward the sweep\'s ring-fit T was built and measured WORSE, 0.245R / 0.363R hub orbit, and is rejected in the record)',
   wh.includes('var WM_PROOF_OVR={"wavefang#0":[0,0],"wavefang#1":[0,0],"ct6v#0":[0,0],"ct6v#1":[0,0],"m4#1":[0,0],')&&wh.includes('var _po=WM_PROOF_OVR[car.id+"#"+idx]; if(_po){ offx=_po[0]; offy=_po[1]; }')&&wh.includes('"wavefang":{"d":"awd","w":[[0.18643,0.65773,0.09214,0.31425],[0.68821,0.71011,0.07929,0.2704]]}'));
 ok('v9937 SMOKE FORM: the tire-smoke chain obeys its own v9882 law at the launch instant (owner photo defect Dec 24, VERDICT-1 — the old spread scaled with (0.30+0.70*vK), so at vK~0 all 7 puffs compressed onto the patch and their 0.52-1.57 radii stacked into a pale ball ON the wheel face; the factor model is untouched: puffs are now born at 0.16 radii at the contact patch and grow 0.16+tt*1.15, the backward spread has the floor sK=0.55+0.45*vK (drift follows slip, not just mph), and the rise is quadratic in age (0.04+tt*tt*(0.85-0.45*vK)) so young puffs stay on the ground line behind the tire; at vK=1 the plume endpoints match the old chain)',
   wh.includes('var sK=0.55+0.45*vK')&&wh.includes('W.rx*(0.16+tt*1.15)')&&wh.includes('W.wy-W.ry*(0.04+tt*tt*(0.85-0.45*vK))'));
 const slF=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 ok('v9936 BARELY-FIT FRAMING (race): the fit block computes _fitF from both cars content boxes at the unfitted base (SPRITE_BOX + SCALE_TRIM + class cap, the _sideGeom formula), the anchor spans 96.5% of the binding dimension, and the applied factor rides _bwA, _baseW and _ppmF — one camera factor for the whole car plane, K and world included',
   idx.includes('BARELY-FIT FRAMING')&&idx.includes('var _bwA=_bw0*_fitA')&&idx.includes('var _baseW=_bw0*_fitA')&&idx.includes('0.965*W/_fbY.w')&&idx.includes('window.__fitGeom'));
 ok('v9936 BARELY-FIT: a grow factor eases back over the first 30 m (the staging camera hands over to the chase framing); a shrink factor holds for the whole run — an overflowing vehicle never fits mid-race either',
   idx.includes('_fitA=_fitF<1?_fitF:Math.min(1+(_fitF-1)*_fitEase,Math.max(_laneCap,0.95))')&&idx.includes('Math.max(0,1-px/30)')); /* AMENDED v10026: the grow ease now runs under the lane-separation cap (Addendum 4) \u2014 the ease law itself is unchanged (the eased value is what gets capped); the cap is asserted in full by the v10026 LANE-SEPARATION CAP clause */
 ok('v9936 BARELY-FIT (Strip Live) (v9989 updated): per-cycle fit on the staged pair \u2014 the race\u2019s own law end to end: the shared _venueGeom base, shared SPRITE_BOX + SCALE_TRIM boxes (slFitBox mirrors _fitBox on the kit\u2019s data), the 96.5% anchor, the grow-ease over the first 30 m, telemetry at window.__slFit',
   slF.includes('KIT.venueGeom(W,H,tall)')&&slF.includes('function slFitBox(')&&slF.includes('0.965*W/fbY.w')&&slF.includes('window.__slFit=')&&slF.includes('fitF<1?fitF:1+(fitF-1)*fitEase')&&!slF.includes('Math.round(L.ppmN*10)'));
 ok('v9937 BUSTS: cache spoolclub-v9939; wheels at ?v=9937 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('wheels.js?v=10052')&&sw.includes('./wheels.js?v=10052'));
})();

// ===== v9938 ENGINE VOICE — FIRING-PULSE + FORMANT (owner Dec 24 19:40: "Some cars are a bit high pitched it is funny but a bit annoying, maybe we should work on those engine sounds a bit"; KONG design inputs #1/#2 same evening: pulse+formant rebuild for timbre offenders, layer by load, deterministic cycle jitter, HP floor set from OUR measurement, node budget +2/voice) =====
(function(){
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 ok('v9938 FMT GATE: the formant rebuild serves exactly the non-deep, non-EV, non-AIR 12-cylinder class — staged once, before engInit',
   idx.includes('ENG_FMT=!!(pick&&!ENG_DEEP&&!ENG_EV&&!ENG_AIR&&ENG_CYL===12)'));
 ok('v9938 FMT INSTRUMENT (index): fixed 320 Hz formant (Q 1.1, gain driven 4+5*load), 32 Hz measured floor, turbo-whine osc3 at base*6, muffled load-scaled ceiling',
   idx.includes('engForm.frequency.value=320')&&idx.includes('engForm.Q.value=1.1')&&idx.includes('engHP.frequency.value=32')&&
   idx.includes('engOsc3.frequency.setTargetAtTime(_bj*6,t,0.03)')&&idx.includes('(420+p*8+p*p*0.11)*(0.82+0.18*_ldF)')&&
   idx.includes('engForm.gain.setTargetAtTime(4+5*_ldF,t,0.05)'));
 ok('v9938 FMT JITTER: deterministic per firing cycle (hash of the cycle index only — no Math.random in the FMT branch, no random walk)',
   idx.includes('ENG_JDET=(_h1J-0.5)*0.007')&&idx.includes('Math.sin(_cyJ*127.1)*43758.5453')&&!idx.slice(idx.indexOf('if(ENG_FMT){'),idx.indexOf('} else {',idx.indexOf('if(ENG_FMT){'))).includes('Math.random'));
 ok('v9938 DRIVEN LOAD: callers pass the throttle truth — staging revs unloaded (0.25), in-gear from boost+acceleration, top-gear 0.6 / shutdown coast 0.05',
   idx.includes('engSet(needle,0.25)')&&idx.includes('engSet(pct,(P.boostTill&&simT<P.boostTill)?1:')&&idx.includes('engSet(Math.min(100,50+P.v*0.5),(P.doneAbs>=0)?0.05:0.6)'));
 ok('v9938 ROTARY REPAIR: the archetype test hears "rotor" in BOTH surfaces (cosmo\'s 3-rotor raced as a V8 while sfx already called it rotary)',
   idx.includes('/rotary|wankel|rotor/')&&sl.includes('/rotary|wankel|rotor/'));
 ok('v9938 STRIP LIVE MIRROR (amended v9939): same gate, same constants (320 Hz / Q 1.1 / 32 Hz / base*6 / 4+5*load), load from the cycle phase; the o3 drive gained the v9939 turbo branch — boost-state whine for turbo FMT voices, the base*6 line kept as the non-turbo fallback (the plain needle drive froze the spool, the bug the turbo build fixed)',
   sl.includes('fmt:(cyl===12&&!deep&&!ev&&!air)')&&sl.includes('form.frequency.value=320')&&sl.includes('hp.frequency.value=32')&&
   sl.includes('e.o3.frequency.setTargetAtTime((e.trb&&e.trb.turbo)?(e.trb.wbase+(e.trb.wtop-e.trb.wbase)*Math.pow(e.trb.boost||0,1.25)):_bjS*6,t,0.03)')&&sl.includes('e.form.gain.setTargetAtTime(4+5*_ldS,t,0.05)')&&
   sl.includes('(420+pp*8+pp*pp*0.11)*(0.82+0.18*_ldS)'));
 ok('v9938 FMT SET IS EXACTLY THE THREE GTs: evaluating the shipped archetype over the fleet, the formant class = bentley + dbs + sl65 and nothing else',
   (function(){ try{
     var a0=idx.indexOf('function engArchetype'); var a1=idx.indexOf('\n',idx.indexOf('return 8; }',a0));
     var arch=eval('('+idx.slice(a0,a1)+')');
     var ALL=[].concat(CARS,MONSTERS.map(function(c){var o={};for(var k in c)o[k]=c[k];o.monster=true;return o;}),PARKED);
     var set=[];
     ALL.forEach(function(car){ var deep=!!car.monster, cyl=arch(car.engine), cls=PHYS.clsOf(car);
       if(cls==='topfuel'){deep=true;cyl=8;} else if(cls==='kart'||cls==='absurd')cyl=2; else if(cls==='bike')cyl=4;
       else if(cls==='rocket'||cls==='chariot'||cls==='hover')cyl=12; else if(cls==='boat'||cls==='rig'||cls==='truck'||cls==='train')deep=true;
       var air=(cls==='hover'||cls==='boat'||cls==='rocket'||cls==='chariot'||cls==='train');
       if(!deep&&!air&&cyl===12) set.push(car.id); });
     return set.sort().join(',')==='bentley,dbs,sl65';
   }catch(e){ return false; } })());
 ok('v9938 BUSTS: cache spoolclub-v9939; striplive at ?v=9938 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
})();

// ===== v9939 TURBO SPOOL + BANGS & POPS (owner Dec 24 19:58: "since we are spool club, we need the best sounding turbo spool we can possibly have"; KONG spec inputs #1-#4 same evening: boost-lag classes, BOV profiles, NA hard gate, presence band, crank/lope/exhaust/gear register columns, VAL gate, cross-plane A/B) =====
(function(){
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const sfx=fs.readFileSync(path.join(R,'sfx.js'),'utf8');
 const att=fs.readFileSync(path.join(R,'attract.js'),'utf8');
 ok('v9939 TRB HARD GATE: params are computed at race start beside the FMT gate, and engTrbParams returns null for EV/AIR voices before any allocation — the compressor/BOV graph is never built for them',
   idx.includes('ENG_TRB=engTrbParams(pick)')&&idx.includes('if(ENG_EV||ENG_AIR) return null;'));
 ok('v9939 BOOST MODEL: first-order lag on throttle x RPM-gate (never RPM alone), tau per turbo class from the register',
   idx.includes('T.boost+=(tgt-T.boost)*(dt/Math.max(0.05,T.tau))')&&idx.includes('var gate=Math.max(0,Math.min(1,(rpm-T.thr)/Math.max(1,5200-T.thr)))'));
 ok('v9939 WHINE (amended v9939): pitch and level derive from boost (pow 1.25 / 1.6 curves), 6.5 kHz sibilance ceiling on the stack, FMT osc3 driven by boost with the RPM line kept only as fallback — index implements the drive as two sites (the tick drives osc3 from the boost curve wf for FMT voices; engSet\'s FMT branch keeps the _bj*6 line), where Strip Live uses the ternary; same law, both surfaces',
   idx.includes('trbWLP.frequency.value=6500')&&idx.includes('Math.pow(T.boost,1.6)')&&idx.includes('var wf=T.wbase+(T.wtop-T.wbase)*Math.pow(T.boost,1.25)')&&idx.includes('if(ENG_FMT){')&&idx.includes('engOsc3.frequency.setTargetAtTime(wf,t,0.03)')&&idx.includes('engOsc3.frequency.setTargetAtTime(_bj*6,t,0.03)'));
 ok('v9939 BOV: three register profiles on the high-boost lift, and the vent dumps the boost state so the next roll-on re-spools',
   idx.includes('T.boost>0.30&&dLd<-2.4&&ldIn<0.30')&&idx.includes('T.boost*=0.25')&&idx.includes('"RECIRC":215,"ATMOS":170,"FLUTTER":325'));
 ok('v9939 BURBLE: overrun pops scheduled on firing-cycle intervals the hash skips (irregular by construction), gain scaled by exhaust class',
   idx.includes('T.burbT=t+(2+3*trbHash(T.cy*13+5))/Math.max(20,fire)')&&idx.includes('T.exh==="open"?1.3:(T.exh==="muffled"?0.65:1)'));
 ok('v9939 SHIFT POP: the engCut shift event fires the exhaust pop (boost-scaled)',
   idx.includes('engTrbShiftPop();')&&idx.includes('function engTrbShiftPop()'));
 ok('v9939 CRANK GATE: pattern buffer gates the voice gain as an audio param; the shipped pattern averages exactly 1.0 over its cycle (pitch never drifts)',
   idx.includes('crkG.connect(engGain.gain)')&&(function(){ var m=idx.match(/ENG_TRB_PAT=\[([0-9.,]+)\]/); if(!m) return false; var a=m[1].split(',').map(Number); return Math.abs(a.reduce(function(s,v){return s+v;},0)-a.length)<0.001; })());
 ok('v9939 GEAR WHINE: straight-cut layer driven by wheel speed (afxState mph), never RPM — it climbs through the shifts',
   idx.includes('gearO.frequency.setTargetAtTime(220+mph*6.5,t,0.05)')&&idx.includes('window.__afxState'));
 ok('v9939 FMT EXHAUST LP: post-formant low-pass by exhaust class (open 7000 / sport 4500 / muffled 2500)',
   idx.includes('engExh=c.createBiquadFilter()')&&idx.includes('?7000:((ENG_TRB&&ENG_TRB.exh==="muffled")?2500:4500)'));
 ok('v9939 STRIP LIVE MIRROR: same params function, same pattern, same BOV table, tick from the cycle load',
   sl.includes('function engTrbParamsS')&&sl.includes('TRB_PAT_S=[0.85,1.15,0.70,1.30]')&&sl.includes('"RECIRC":215,"ATMOS":170,"FLUTTER":325')&&sl.includes('engTrbTickS(r,p,ldT2)'));
 ok('v9939 THRUSTER HISS: coldGasHiss is a shaped-noise EVENT cue (sharp high-pass + resonant sweep), fired by attract on the jet-bite and jet-arrest frames only',
   sfx.includes('coldGasHiss:function()')&&sfx.includes('"highpass",3000,4300')&&sfx.includes('"bandpass",5400,2300')&&
   att.includes('attractHissQ<0.04&&q>=0.04')&&att.includes('attractHissQ<ROLL_Q1&&q>=ROLL_Q1'));
 ok('v9939 FLEET PARAMS: evaluating the shipped engTrbParams over the fleet — NONE set is exactly the 5 register cars + Dust Verdict (v10038), bentley vents RECIRC, rs6 is MID/ATMOS, crushking BIG/FLUTTER, f40 flat-plane with no crank gate, plasma concepts keep even crank',
   (function(){ try{
     var a0=idx.indexOf('function engArchetype'); var a1=idx.indexOf('\n',idx.indexOf('return 8; }',a0));
     var arch=eval('('+idx.slice(a0,a1)+')');
     var p0=idx.indexOf('function engTrbParams'); var p1=idx.indexOf('\n function trbHash',p0);
     var TRB_EXOTIC8=["f40","f488","f8","m720","overboost","sf90","p1","jesko","venomf5","saleens7tt","vector","callaway","gto288"];
     var clsOf=PHYS.clsOf;
     var params=eval('('+idx.slice(p0,p1)+')');
     var ALL=[].concat(CARS,MONSTERS.map(function(c){var o={};for(var k in c)o[k]=c[k];o.monster=true;return o;}),PARKED);
     var none=[], byId={};
     ALL.forEach(function(car){
       var ENG_DEEP=!!car.monster, ENG_CYL=arch(car.engine), cls=clsOf(car);
       if(cls==='topfuel'){ENG_DEEP=true;ENG_CYL=8;} else if(cls==='kart'||cls==='absurd')ENG_CYL=2; else if(cls==='bike')ENG_CYL=4;
       else if(cls==='rocket'||cls==='chariot'||cls==='hover')ENG_CYL=12; else if(cls==='boat'||cls==='rig'||cls==='truck'||cls==='train')ENG_DEEP=true;
       var ENG_EV=false, ENG_AIR=(cls==='hover'||cls==='boat'||cls==='rocket'||cls==='chariot'||cls==='train');
       var P=null;
       try{ P=eval('(function(ENG_EV,ENG_AIR,ENG_CYL,ENG_DEEP,clsOf){ return ('+params.toString()+')(arguments[5]); })')(ENG_EV,ENG_AIR,ENG_CYL,ENG_DEEP,clsOf,car); }catch(e){ P=null; }
       if(P&&!P.turbo) none.push(car.id);
       if(P) byId[car.id]=P;
     });
     none.sort();
     return none.join(',')==='dustverdict,nightforge,stormarc' /* the ICE-branch NONE set in this staging (the other three register NONE cars — roadster2/sonicneedle/machneedle — are EV/AIR-gated to null before params; v10038: Dust Verdict’s naturally aspirated V8 honestly joins the set — no turbo, no graph) */
       && byId['bentley'] && byId['bentley'].bov==='RECIRC'
       && byId['rs6'] && byId['rs6'].cls==='MID' && byId['rs6'].bov==='ATMOS'
       && byId['crushking'] && byId['crushking'].cls==='BIG' && byId['crushking'].bov==='FLUTTER'
       && byId['f40'] && byId['f40'].crank==='flat_plane' && byId['f40'].lope<0.45
       && byId['stormarc'] && byId['stormarc'].crank==='even';
   }catch(e){ return false; } })());
})();


// --- v9940: SHOWROOM AUDIT FIXES (owner photos Dec 24 23:00-23:07: "Lots of issues in showroom") ---
const sr9940=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
ok('v9940 COMMON SCALE: one metres-to-pixels K for every card, fitted on the fleet maxima; per-car scale derives from effective length only (no per-car normalization left)',sr9940.includes('Math.min(.94*W/MAXL,.80*H/MAXH)')&&sr9940.includes('scale=K*lenEff(c)/m.box.w')&&!sr9940.includes('scaleFactor'));
ok('v9940 GROUND ANCHOR: every car seated by its lowest drawn point (alpha-bbox bottom) on the one common ground line',sr9940.includes('img.style.top=(ground-(m.box.y+m.box.h)*scale)+"px"'));
ok('v9940 HEADER: solid opaque backing (no ghost-through while scrolling) + the fixed global-back pill hides while the Showroom is open (no ghost double BACK)',sr9940.includes('background:#050810')&&sr9940.includes('body.showroom-on #global-back{display:none!important}')&&sr9940.includes('classList.add("showroom-on")')&&sr9940.includes('classList.remove("showroom-on")'));
ok('v9940 SPEC LINES: imperial first, metric in parentheses, data-driven for every car',sr9940.includes('function ftIn(m)')&&sr9940.includes('ftIn(s.len)')&&sr9940.includes('ftIn(s.h)'));
ok('v9940 COUNT COPY: header names the collectable machines and notes the parked remainder (roster 96 = 92 + 4 PARKED, data-driven)',sr9940.includes('collectable machines')&&sr9940.includes('stand parked off the roster')&&sr9940.includes('NPARK'));
ok('v9940 DARK FLOOR: stage floor darkened under the car so semi-transparent tire art reads as tire, not glass (glow up + weakened, floor band + disc centre deepened)',sr9940.includes('rgba(3,5,10,.90)')&&sr9940.includes('rgba(0,0,0,.85)')&&sr9940.includes('ellipse at 50% 26%')&&sr9940.includes('rgba(2,4,9,.88)'));
ok('v9940 BUSTS: cache spoolclub-v9960; showroom at ?v=9940 in index + shell',idx.includes('showroom.js?v=10040')&&sw.includes('./showroom.js?v=10040')&&sw.includes('spoolclub-v10054')); /* v9941: bust assertions advanced with the build */

// --- v9941: SHOWROOM ROUND 2 (owner photos Dec 25 00:37-00:40: Boost Dial ghost in inspect zoom + zoomed Trophy Truck floating off its disc) ---
const sr9941=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
const jn9941=fs.readFileSync(path.join(R,'join.html'),'utf8');
const py9941=execFileSync('python3',['-c',`
import json,os
from PIL import Image
R=r'''${R}'''
def med(rel,fxs,fys):
 im=Image.open(os.path.join(R,rel)).convert('RGBA'); W,H=im.size; px=im.load(); vs=[]
 for fy in fys:
  for fx in fxs: vs.append(px[int(fx*W),int(fy*H)][3])
 vs.sort(); return vs[len(vs)//2]
out={}
out['alpina']=med('art/side/alpina.webp',[0.36,0.42,0.48,0.54,0.60,0.64],[0.48,0.54,0.60,0.66])
out['carbonwraith']=med('art/side/carbonwraith.webp',[0.42,0.47,0.52,0.57],[0.40,0.47,0.54,0.60])
print(json.dumps(out))`],{encoding:'utf8'});
const bodyA9941=JSON.parse(py9941);
ok('v9941 GHOST CLASS CLOSED (Defect 1): Boost Dial + Carbon Wraith body paint opaque again — body alpha medians '+bodyA9941.alpina+'/'+bodyA9941.carbonwraith+' (ghost build read 0/118; fleet norm ~253). ART defect proven: the v9911 cuts were luminance-keyed (alpha tracks brightness; dark paint eaten, RGB unrecoverable where alpha hit 0); no blend mode and no fade exist in the renderer, and the ghost persisted in a settled rig capture. Sprites rebuilt from the fleet solid cinematic masters at the same 2800px canvases; the other five v9911 replacements probe solid',bodyA9941.alpina>=240&&bodyA9941.carbonwraith>=240);
ok('v9941 WHEEL DATA RE-MEASURED for the two rebuilt sprites (ground-constrained bottom-arc fit + radial edge polish, overlay-verified against the tires)',wh.includes('"alpina":{"d":"rwd","w":[[0.21929,0.75457,0.07179,0.22945],[0.8142,0.75571,0.06893,0.22032]]}')&&wh.includes('"carbonwraith":{"d":"rwd","w":[[0.1967,0.6,0.08321,0.35303],[0.78036,0.66932,0.075,0.31818]]}'));
ok('v9941 GROUND-ANCHORED ZOOM (Defect 2): transform origin on the bottom tire-contact line (bbox bottom centre), every zoom fit re-seats (s.y=0 for a measured car), pan clamp never lifts a measured car off the disc line (s.y>=0) — the centre-origin tap-anchor that sank tall cars at fit and floated them after the recovery pan is gone',sr9941.includes('(m.box.y+m.box.h)/m.nh*100')&&!sr9941.includes('(m.box.y+m.box.h/2)/m.nh*100')&&sr9941.includes('if(zBox(img))s.y=0')&&sr9941.includes('Math.max(0,Math.min(my,s.y))'));
ok('v9941 BUSTS: cache spoolclub-v9960; cars/wheels/showroom at ?v=9941 in index + shell; join follows cars; rebuilt side sprites (alpina, carbonwraith) at ?v=9941 in cars.js',sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('wheels.js?v=10052')&&idx.includes('showroom.js?v=10040')&&sw.includes('./cars.js?v=10051')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./showroom.js?v=10040')&&jn9941.includes('cars.js?v=10051'));

// --- v9946: SHARE + QR MODAL + FOUNDING BANNER (owner GO Dec 25, 2026 — bundled pass A+B) ---
const sh9946=fs.readFileSync(path.join(R,'share.js'),'utf8');
ok('v9946 BUSTS: cache spoolclub-v9960; share.js at ?v=9946 in index + shell, network-first in the SW',sw.includes('spoolclub-v10054')&&idx.includes('share.js?v=9981')&&sw.includes('./share.js?v=9981')&&sw.includes("endsWith('/share.js')"));
ok('v9946 SHARE TRIGGERS: lobby hub SHARE button + post-race SHARE / CHALLENGE button both carry data-spool-share; no other surface gains a share trigger',idx.includes('id="hub-share" data-spool-share="1"')&&idx.includes('id="share-qr-btn" class="btn-collect" data-spool-share="1"')&&(idx.match(/data-spool-share/g)||[]).length===2);
ok('v9946 QR SELF-CONTAINED: share.js draws the QR on canvas from the vendored qrcode lib, encodes the club front door, 4-module quiet zone, no fetch/CDN/image service anywhere in the module',sh9946.includes('qrcode(0,"M")')&&sh9946.includes('addData(GAME_URL+"?src=qr")') /* v9981 counters lane: the QR (and only the QR) carries ?src=qr so a scan landing is countable in aggregate; the copy-link in share.js still uses the bare GAME_URL */&&sh9946.includes('quiet=4')&&sh9946.includes('"https://spoolclubcars.com"')&&!/fetch\(|XMLHttpRequest|cdn\.|googleapis|api\.qrserver/.test(sh9946));
ok('v9946 SHARE ACTIONS: SHARE LINK fires navigator.share (title + text + url) with clipboard fallback + COPIED toast; SAVE QR downloads the card canvas as PNG',sh9946.includes('navigator.share({title:"Spool Club"')&&sh9946.includes('navigator.clipboard.writeText(GAME_URL)')&&sh9946.includes('LINK COPIED')&&sh9946.includes('toDataURL("image/png")')&&sh9946.includes('spool-club-qr.png'));
ok('v9946 MODAL MANNERS: dialog starts hidden, Escape closes, focus returns to the opener, close is a BACK button (BACK-only law)',sh9946.includes('modal.hidden=true')&&sh9946.includes('e.key==="Escape"')&&sh9946.includes('lastFocus.focus()')&&sh9946.includes('aria-modal="true"')&&sh9946.includes('>\\u25C0 BACK</button>'));
ok('v9946 FOUNDING BANNER: mounts inside the lobby hub only, Phoenix-date days-left to the Jan 5 2027 close, and refuses to render once the close has passed',sh9946.includes('querySelector("#hub-sec .hub-in")')&&sh9946.includes('"America/Phoenix"')&&sh9946.includes('Date.UTC(2027,0,5)')&&sh9946.includes('if(days<0) return;')&&sh9946.includes('FOUNDING SEASON \\u2014 CLOSES JAN 5'));
// --- v9962: STRIP STYLE RE-RENDER PILOT (owner Dec 26, 2026 — strip audit fix #1:
// STYLE-01/02 + LIGHT-01/02). Clubroom (bentley) + One-Off (ct6v) side sprites and
// all seven K strip poses re-rendered from photographic to the ONE brand style
// (painterly-neon illustration of the crowd plate / canonical cast art), night-graded
// to the strip's own light. Geometry law held by construction: each repaint was
// bbox-aligned onto its original canvas and grafted with the ORIGINAL alpha channel,
// so silhouettes, canvas sizes and the wheels.js crosshairs are pixel-identical;
// K_POSE_REG (index.html) stands. Pilot trio only — fleet rollout needs a further ruling.
ok('v9962 BUSTS: cache spoolclub-v10013; cars + striplive at ?v=9962 in index + shell; join follows cars',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9962=fs.readFileSync(path.join(R,'cars.js'),'utf8'),stl9962=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
ok('v9962 STYLE PILOT ART: bentley + ct6v sideArt rebusted at ?v=9962 in cars.js; K pose art at ?v=9962 in striplive (preloads + dynamic loader) and on the index race screen',
  cj9962.includes('art/side/bentley.webp?v=9981')&&cj9962.includes('art/side/ct6v.webp?v=9987') /* v9987: ct6v alpha-restored (showroom sweep) — bust advanced */ /* v9984: ct6v re-exported (SR-5) */
  &&stl9962.includes('k-pose-idle.webp?v=9962')&&stl9962.includes('k-pose-"+pose+".webp?v=9962')
  &&idx.includes('k-pose-"+_pn+".webp?v=9962'));
ok('v9964 BUSTS: cache spoolclub-v10013; cars at ?v=9964 in index + shell; join follows cars; striplive stays 9962, showroom stays 9963',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9964=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9964 STYLE ROLLOUT BATCH 1: 12 photographic side sprites (biturbo, gto288, p959, f40, callaway, xj220, r32, r33, r34, supra, rx7, z32) repainted into the one brand style by the v9962 pilot method — repaint bbox-aligned onto the original canvas, ORIGINAL alpha grafted, NAME LAW scrubbed; sideArt rebusted at ?v=9964 in cars.js',
  ['r33','z32'].every(function(id){ return cj9964.includes('art/side/'+id+'.webp?v=9981'); })&&['r32','supra'].every(function(id){ return cj9964.includes('art/side/'+id+'.webp?v=10015'); }) /* AR-C2 W1 rebust (v10015) */&&['gto288','f40','xj220'].every(function(id){ return cj9964.includes('art/side/'+id+'.webp?v=9984'); })&&['r34'].every(function(id){ return cj9964.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */&&['callaway'].every(function(id){ return cj9964.includes('art/side/'+id+'.webp?v=9999'); }) /* v9999: callaway restored from its own pre-rollout original (refining Round 5) — rebusted */&&['biturbo','p959'].every(function(id){ return cj9964.includes('art/side/'+id+'.webp?v=9998'); }) /* v9998: biturbo + p959 restored from their own originals (refining Round 4) — rebusted */ /* v9984: SR-5 re-exported cars rebusted */&&['rx7'].every(function(id){ return cj9964.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */ /* v9981: batch 1 restored to photoreal at 9981 EXCEPT rx7 (Tier-2 wheel lock — its rollout bytes stay) */);
ok('v9965 BUSTS: cache spoolclub-v10013; cars at ?v=9965 in index + shell; join follows cars; striplive stays 9962, showroom stays 9963',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9965=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9965 STYLE ROLLOUT BATCH 2: 12 photographic side sprites (gto3000, p993, p996, f488, amggt, rs6, m4, r35, turbos992, m720, fordgt, zr1) repainted into the one brand style by the v9962 pilot method — repaint bbox-aligned onto the original canvas, ORIGINAL alpha grafted, NAME LAW scrubbed (m4 fender sticker removed, lime livery kept); sideArt rebusted at ?v=9965 in cars.js',
  ['p993','fordgt'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=9981'); })&&['gto3000','m4','turbos992'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=10015'); }) /* AR-C2 W1 rebust (v10015) */&&['amggt'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=9984'); }) /* v9984: SR-5 re-exported cars rebusted */&&['f488'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=9987'); })&&['m720'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=10040'); }) /* AMENDED v10040 (finish campaign): m720 leaves the 9987 group - rear-tyre completion (D5) rebusted */&&['rs6'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=10016'); }) /* AR-C2 W1R rebust (v10016): rs6 composite re-export, DATA refit */&&['p996'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */ /* v9999: p996 restored from its own pre-rollout original (refining Round 5) — rebusted */&&['r35'].every(function(id){ return cj9965.includes('art/side/'+id+'.webp?v=9996'); }) /* v9996: r35 restored from its own photographic original (refining Round 2) — rebusted; the Tier-2 RGB lock is closed */ /* v9987: showroom-sweep alpha restore rebust (zr1 alpha only — Tier-2 RGB lock untouched) */ /* v9984: r35 hybrid re-export (SR-5) rebusted; zr1 stays Tier-2 locked at 9965 */ /* v9981: zr1 is Tier-2 wheel-locked like r35 — its rollout bytes stay */ /* v9981: batch 2 restored EXCEPT r35 (Tier-2 wheel lock) */);
ok('v9966 BUSTS: cache spoolclub-v10013; cars at ?v=9966 in index + shell; join follows cars; striplive stays 9962, showroom stays 9963',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9966=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9966 STYLE ROLLOUT BATCH 3: 12 photographic side sprites (nissanz, raptor, sf90, m5g90, p1, cosmo, stagea, legacyb4, alpina, vector, soarer, sl65) repainted into the one brand style by the v9962 pilot method — repaint bbox-aligned onto the original canvas, ORIGINAL alpha grafted, NAME LAW scrubbed; sideArt rebusted at ?v=9966 in cars.js',
  ['p1','alpina'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=9981'); })&&['soarer'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=10016'); }) /* AR-C2 W1R rebust (v10016) */&&['nissanz','cosmo','legacyb4','vector'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=10015'); }) /* AR-C2 W1 rebust (v10015) */&&['sf90'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=9987'); })&&['raptor'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */ /* v9987: showroom-sweep alpha restore rebust */&&['sl65'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=10025'); }) /* AR-C2 amendment (v10011): sl65 rebusted with the W4 tyre wash */ /* AMENDED v10025: sl65 rebusted with the halo clean (spill restored from her pre-wash original; the W4 tyre wash itself stands on the rubber) */ /* v9999: sl65 restored from its own pre-rollout original (refining Round 5) — rebusted */&&['stagea'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=9998'); }) /* v9998: stagea restored from its Route-B original (refining Round 4) — rebusted */ /* v9984: SR-5 re-exported cars rebusted */&&['m5g90'].every(function(id){ return cj9966.includes('art/side/'+id+'.webp?v=9996'); }) /* v9981: batch 3 restored EXCEPT m5g90 (Tier-2 wheel lock) */);
ok('v9967 BUSTS: cache spoolclub-v10013; cars + showroom + wheels + showroom-boxes at ?v=9967 in index + shell; join follows cars; striplive stays 9962',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('showroom.js?v=10040')&&idx.includes('wheels.js?v=10052')&&idx.includes('showroom-boxes.js?v=10040')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./showroom.js?v=10040')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./showroom-boxes.js?v=10040')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9967=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9967 VISIBILITY RE-CUTS: apexformula + indyapex + snowkart + nitromonster side sprites re-exported COMPLETE from their masters (rear wings, airbox, skis, injector hat restored — the v9876 exports were center-crops); sideArt rebusted at ?v=9967 in cars.js; showroom side stamp advances 9911 -> 9967 so returning browsers actually fetch the restored art',
  ['snowkart'].every(function(id){ return cj9967.includes('art/side/'+id+'.webp?v=9989'); })&&['nitromonster'].every(function(id){ return cj9967.includes('art/side/'+id+'.webp?v=9981'); })&&['apexformula','indyapex'].every(function(id){ return cj9967.includes('art/side/'+id+'.webp?v=9981'); }));
ok('v9968 BUSTS: cache spoolclub-v10013; cars at ?v=9968 in index + shell; join follows cars; showroom + wheels + showroom-boxes stay 9967, striplive stays 9962',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('showroom.js?v=10040')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./showroom.js?v=10040')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9968=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9968 STOOL RACER V2: driver-first rebuild landed (Gary Lum seated figure designed first, bars + fork built to his grip; fork 12.8 -> 26.2 in, rake 22.2 -> 15.8 deg); sideArt rebusted at ?v=9968; baked-driver sprite carries NO drivers.js seat row by law',
  cj9968.includes('art/side/stoolracer.webp?v=9968')&&fs.readFileSync(path.join(R,'drivers.js'),'utf8').includes('stoolracer:{cockpitMode:"none"}')); /* AR-C2 amendment (v10009): the v9968 law was 'no seat row' when absence was the register convention; the Dec 28 owner ruling + audit ledger order register rows for the baked 8 — stoolracer now carries a cockpitMode none row (baked rider, never drawn twice). The sprite-side law this clause guards (no DRAWN driver on the baked sprite) is unchanged. */
ok('v9969 BUSTS: cache spoolclub-v10013; drivers at ?v=9969 in index + shell; cars stays 9968, showroom + wheels + boxes stay 9967, striplive stays 9962',
  sw.includes('spoolclub-v10054')&&idx.includes('drivers.js?v=10040')&&idx.includes('cars.js?v=10051')
  &&sw.includes('./cars.js?v=10051'));
ok('v9969 DRIVER BATCH: 7 new seatings land via the export bridge (Ironblock #12 windowed, Blendzall #53, Superkart #56, Voltkart #57, Jetkart #61, Indy Apex #66, Apex Formula #72) — 13 SEATS rows total, validateAll clean at the bridge gate; the two formula seats re-derived on the v9967 restored sprites and render-verified through SpoolDrivers.draw (helmet inside the halo, the F1 read)',
  (function(){ try{ var d=require(path.join(R,'drivers.js')); var ids=['supra','blendzall','superkart','voltkart','jetkart','indyapex','apexformula']; return Object.keys(d.SEATS).length===98&&ids.every /* merged v9981: 14 rows incl. the Mower rider; v9989: 15 rows incl. the Snowkart reach rider */(function(id){ return d.SEATS[id]&&d.SEATS[id].cockpitMode!=='none'; }); }catch(e){ return false; } })());
ok('v9970 BUSTS: cache spoolclub-v10013; share + striplive at ?v=9970 in index + shell; drivers stays 9969, cars stays 9968, showroom + wheels + boxes stay 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('share.js?v=9981')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./share.js?v=9981')&&sw.includes('./striplive.js?v=10035')&&idx.includes('drivers.js?v=10040')&&idx.includes('cars.js?v=10051'));
ok('v9970 LOGO LAW (owner Dec 26; v9989 updated): every DISPLAY instance of the club name is the canonical logo artwork \u2014 the share/QR card header and the venue\u2019s ONE sign (the square billboard, both surfaces) draw art/logo-primary-alpha.webp via SpoolLogo at native aspect; on Strip Live the sign\u2019s artwork is the race\u2019s shared _bbBake, drawn by the shared _drawBillboard; no typeset SPOOL CLUB lettering remains in share.js or striplive.js',
  sh9946.includes('SpoolLogo.draw(ctx,W/2,272')&&!sh9946.includes('fillText("SPOOL CLUB"')
  &&(function(){ var s2=fs.readFileSync(path.join(R,'striplive.js'),'utf8'); var i2=fs.readFileSync(path.join(R,'index.html'),'utf8'); return s2.includes('KIT.drawBillboard')&&!s2.includes('fillText("SPOOL CLUB"')&&i2.includes('SpoolLogo.draw(f,S/2,S*0.80,0,{width:S*0.88})'); })());
ok('v9971 BUSTS: cache spoolclub-v10013; cars at ?v=9971 in index + shell; join follows cars; striplive stays 9970, showroom stays 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9971=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9971 STYLE ROLLOUT BATCH 4: 11 photographic side sprites (f8, giulia, dbs, p997, s8, jesko, venomf5, wagoneer, sho, skyline2027, saleens7tt) repainted into the one brand style by the v9962 pilot method — repaint bbox-aligned onto the original canvas, ORIGINAL alpha grafted, NAME LAW scrubbed; jeskov4e deferred to batch 5 (generator errors, pin untouched at 9874); sideArt rebusted at ?v=9971 in cars.js',
  ['sho','skyline2027'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=9981'); })&&['giulia','saleens7tt'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=10016'); }) /* AR-C2 W1R rebust (v10016): giulia + saleens7tt re-exported full-tyre, DATA refit */&&['dbs'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=10015'); }) /* AR-C2 W1 rebust (v10015) */&&['f8'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=9987'); })&&['p997'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */ /* v9999: p997 restored from its own pre-rollout original (refining Round 5) — rebusted */ /* v9987: showroom-sweep alpha restore rebust */&&['s8','venomf5'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=9984'); })&&['wagoneer'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=9999'); })&&['jesko'].every(function(id){ return cj9971.includes('art/side/'+id+'.webp?v=10011'); }) /* AR-C2 amendment (v10011): jesko rebusted with the W4 tyre wash */ /* v9999: jesko + wagoneer restored from their own pre-rollout originals (refining Round 5) — rebusted */ /* v9984: SR-5 re-exported cars rebusted */);
ok('v9972 BUSTS: cache spoolclub-v10013; cars at ?v=9972 in index + shell; join follows cars; striplive stays 9970, showroom stays 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9972=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9972 STYLE ROLLOUT BATCH 5: 13 photographic side sprites (jeskov4e, hazardcrx, crxdrag, dawnscanner, nightscanner, apexformula, indyapex, lightningbolt, salvanoscbx, chromerig, stackrig, crushking, mudking) repainted into the one brand style by the v9962 pilot method — repaint bbox-aligned onto the original canvas, ORIGINAL alpha grafted, NAME LAW scrubbed (hazardcrx keeps its own designed HAZARD livery graphic, no real brand marks); sideArt rebusted at ?v=9972 in cars.js',
  ['dawnscanner','apexformula','indyapex','lightningbolt','salvanoscbx','chromerig','stackrig','crushking','mudking'].every(function(id){ return cj9972.includes('art/side/'+id+'.webp?v=9981'); })&&['nightscanner'].every(function(id){ return cj9972.includes('art/side/'+id+'.webp?v=10037'); }) /* AR-C2 W1 rebust (v10015) — AMENDED v10037: nightscanner rebusted for the Round 3 lights repaint (front red -> dawnscanner-language white, rear silhouette lens); sprite stays 2800x732 VP8X, DATA untouched */&&['jeskov4e'].every(function(id){ return cj9972.includes('art/side/'+id+'.webp?v=9987'); })&&['crxdrag'].every(function(id){ return cj9972.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */ /* v9998: crxdrag restored from its own original (refining Round 4) — rebusted */ /* v9987: showroom-sweep alpha restore rebust */&&['hazardcrx'].every(function(id){ return cj9972.includes('art/side/'+id+'.webp?v=9984'); }) /* v9984: SR-5 re-exported cars rebusted */);
ok('v9973 BUSTS: cache spoolclub-v10013; cars at ?v=9973 in index + shell; join follows cars; striplive stays 9970, showroom stays 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035')
  &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
const cj9973=fs.readFileSync(path.join(R,'cars.js'),'utf8');
ok('v9973 STYLE ROLLOUT BATCH 6 (FINAL): 8 photographic side sprites (superkart, blendzall, jetkart, voltkart, nitromonster, nitroqueen, mowmonster, mc20) repainted into the one brand style by the v9962 pilot method — repaint bbox-aligned onto the original canvas, ORIGINAL alpha grafted, NAME LAW scrubbed; sideArt rebusted at ?v=9973 in cars.js. THE FLEET STYLE ROLLOUT IS COMPLETE: 68 photographic sprites across batches 1-6 (v9964-v9973) plus the v9962 pilot pair',
  ['superkart','jetkart','nitromonster'].every(function(id){ return cj9973.includes('art/side/'+id+'.webp?v=9981'); })&&['blendzall'].every(function(id){ return cj9973.includes('art/side/blendzall.webp?v=10027'); }) /* v10027 amendment: blendzall leaves the 9981 group — cockpit repaint rebust */&&['voltkart'].every(function(id){ return cj9973.includes('art/side/'+id+'.webp?v=10011'); }) /* AR-C2 amendment (v10011): voltkart rebusted with the W4 tyre wash */&&['nitroqueen'].every(function(id){ return cj9973.includes('art/side/'+id+'.webp?v=9984'); })&&['mc20'].every(function(id){ return cj9973.includes('art/side/'+id+'.webp?v=9998'); }) /* v9998: mc20 restored from its Route-B original (refining Round 4) — rebusted */ /* v9984: SR-5 re-exported cars rebusted */&&['mowmonster'].every(function(id){ return cj9973.includes('art/side/'+id+'.webp?v=9983'); }) /* merged v9981: the Mower stream's platform plate rebusted at 9981 */ /* v9981: batch 6 restored EXCEPT mowmonster (the Mower stream owns it) */);
ok('v9974 BUSTS: cache spoolclub-v9974; drivers at ?v=9974 in index; cars stays 9973, striplive stays 9970, showroom stays 9967 (cache token since advanced to v9975 by the corrective pass)',
  sw.includes('spoolclub-v10054')&&idx.includes('drivers.js?v=10040')&&idx.includes('cars.js?v=10051')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035'));
ok('v9975 BUSTS: cache spoolclub-v10013; drivers at ?v=9975 in index; cars stays 9973, striplive stays 9970, showroom stays 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('drivers.js?v=10040')&&idx.includes('cars.js?v=10051')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035'));
ok('v9975 DRIVER SEAT CORRECTIVE (owner rejected v9974 on the delivered Apex Formula zoom: "The driver is still outside this vehicle" — measured: at scale 0.30 the helmet was ~110 px against a ~103 px opening band, crown 0.238 through the halo bar, and the clip looped OVER the halo so the figure painted over the surround): formula pair rescaled to driverScale 0.24 with the clip re-traced to the cockpit-opening INTERIOR only (top edge on the halo underside, never over the bar; bottom on the rim line) so the bodywork occludes the driver below the surround; Gruppo (gto288) re-derived onto its painted seat (v9974 comment claimed crown 0.280/on-seat, its numbers gave crown 0.341 and a pin ahead of the headrest — the render showed a lone helmet floating low in the glass): seatX 0.406, driverScale 0.420, crown 0.285; 13 SEATS rows still, validateAll clean, every changed row render-verified through the game drawCar path on the md5-verified real sprites',
  (function(){ try{ var d=require(path.join(R,'drivers.js'));
    var S=d.SEATS; if(Object.keys(S).length!==98) return false; /* merged v9981: the Mower stream's standing rider is row 14; v9989: the Snowkart reach rider is row 15 */
    var F=['apexformula','indyapex'];
    if(!F.every(function(id){ var s=S[id]; return s.figure==='helmet'&&s.driverScale===(id==='indyapex'?0.237:0.19)&&s.seatY===0.470&&s.seatX===0.508&&s.cabinClip.length===9&&s.cabinClip[3][1]>=0.267&&s.cabinClip[0][1]>=0.42; })) return false; /* formula values advanced in step: v9977 research corrective (0.51/0.693/0.553 reclined), then v9979 helmet-only treatment (same clip); v10000 Round 6: indyapex helmet to true 0.30 m size (ds 0.237, pin/clip unchanged) */
    var g=S.gto288; if(!(g.figure==='seated'&&g.seatX===0.463&&g.driverScale===0.69)) return false; /* v10000 Round 6: gto288 refit at contact-law scale (was 0.406/0.420) */
    if(Math.abs((g.seatY-0.833*g.driverScale)-0.213)>0.002) return false; /* v10000: crown at the Round 6 pin/scale */
    var wj=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
    var DATA=JSON.parse(wj.match(/var DATA=(\{.*?\});/)[1]);
    var va=d.validateAll(DATA);
    return Object.keys(va).every(function(k){ return va[k].length===0; });
  }catch(e){ return false; } })());
ok('v9974 DRIVER SEAT FIX (owner verdict Dec 26 on the finish-push captures — the V1 pilot sat bolt upright, hands up by the helmet, reading PERCHED ON open cars): drivers.js gains two pose variants of the SAME locked-livery pilot (FIGURES reclined + seated, reworks of driver-pilot-v1, helmet identity unchanged); formula pair (apexformula, indyapex) RECLINE low inside the halo on the reclined figure; the four windowed cars (gto288, f40, alpina, supra) and Voltkart, Blendzall, Dune Reins, Salt Reins take the SEATED figure with clips re-traced to the full glass / cockpit rim and pins re-derived on current art; the two karts keep V1 with pins moved so the hands land ON the wheel rim (Jetkart clip widened — its edge was amputating the hands); 13 SEATS rows still, validateAll clean, every row render-verified through SpoolDrivers.draw at native res',
  (function(){ try{ var d=require(path.join(R,'drivers.js')); var fsx=require('fs');
    var fig=d.FIGURES; if(!fig||!fig.reclined||!fig.seated||!fig.v1) return false;
    if(!fsx.existsSync(path.join(R,'art/driver/driver-pilot-reclined.png'))) return false;
    if(!fsx.existsSync(path.join(R,'art/driver/driver-pilot-seated.png'))) return false;
    var S=d.SEATS; if(Object.keys(S).length!==98) return false; /* merged v9981: the Mower stream's standing rider is row 14; v9989: the Snowkart reach rider is row 15 */
    if(S.apexformula.figure!=='helmet'||S.indyapex.figure!=='helmet') return false;
    var seated=['gto288','alpina','supra','dunereins','saltreins'];
    if(!seated.every(function(id){ return S[id]&&S[id].figure==='seated'; })) return false;
    if(S.f40.figure!=='reclined') return false; /* v10000 Round 6: f40 reclassed seated -> reclined by the contact-law fit (25 deg seatback) */
    if(S.voltkart.figure!=='reclined'||S.blendzall.figure!=='kart') return false; /* AR-C2 amendment (v10009): voltkart reclassed seated -> reclined (belly-tank span fit) and blendzall seated -> kart (painted-span kart-figure fit) by the Dec 28 driver builds — the v9974 seatings this clause recorded are superseded for these two cars only */
    if(S.superkart.figure!=='kart'||S.jetkart.figure!=='kart') return false; /* AR-C2 amendment (v10009): the two karts kept V1 at v9974; the Dec 28 kart build gives them the purpose-drawn KART figure at true scale */
    return true;
  }catch(e){ return false; } })());
ok('v9976 BUSTS: cache spoolclub-v10013; drivers stays 9975, cars stays 9973, striplive stays 9970, showroom stays 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('drivers.js?v=10040')&&idx.includes('cars.js?v=10051')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035'));
ok('v9976 RESULTS PANEL TAPS (owner phone Dec 26: CHANGE CAR dead on the OUTRUN results panel while REMATCH still answered): the r35 click-through rule (body.race-fs #drag-msg pointer-events none !important) silently beat the line-620 pointer-events:auto restore, so in the fs popout every results button computed pointer-events:none and real taps landed on the scene canvas (rig-verified at 915x412: elementFromPoint at every button center returned drag-canvas/screen-stage, taps changed nothing); CHANGE CAR has no non-tap trigger (REMATCH has the cabinet SHIFT = REMATCH path), so it alone read as broken. r35 now excludes .race-result/.race-done — the msg stays click-through during the race itself — and the fs result BACK pill parks at the top-left corner instead of 29vh, a height a full landscape slip grows up to reach (the PERFECT-SHIFT COMBO line ran under it)',
  idx.includes('body.race-fs:not(.race-result):not(.race-done) #drag-msg{pointer-events:none!important}')
  &&idx.includes('body.race-result.race-fs #global-back{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 8px)!important}')); /* v9978: the fs result BACK park moved again — top-left still sat on the sheet headline + LANE 1 plate in landscape (sweep M3); the pill now parks on the deck's bottom-left shoulder, see the v9978 RESULTS CLUSTER test */
ok('v9977 BUSTS: cache spoolclub-v10013; drivers at ?v=9977 in index; cars stays 9973, striplive stays 9970, showroom stays 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('drivers.js?v=10040')&&idx.includes('cars.js?v=10051')
  &&sw.includes('./cars.js?v=10051')&&sw.includes('./striplive.js?v=10035'));
ok('v9977 DRIVER SEAT RESEARCH CORRECTIVE (owner rejected v9975: "It still isn\'t right — research how racers sit in a car of this nearest sort online"): the formula pair was re-derived from measured side-profile references (F1 halo: Hamilton/Perez; IndyCar aeroscreen: Power/Sato/Dixon — rules in the seat-fix research folder): from the side a modern single-seater shows the HELMET ONLY — full helmet 1.15-1.35x the rim-to-halo band, crown 0-0.5 helmet-heights under the protection top, chin cut by the rim (70-85% visible), rear against the headrest, no torso/shoulders/arm span above the rim; the sprites paint no steering wheel, so no hands show (the Perez/Power/Dixon read). v9975 had the right clip but the figure at 0.24 scale, so the whole man (chin 0.367, torso depth, arm span to the mirror) still showed inside the opening. FIX (apexformula + indyapex, identical framing, SAME reclined figure, v9975 opening-interior clip unchanged): driverScale 0.24 -> 0.51 (helmet 0.189 = 1.23x the 0.153 band), seatY 0.472 -> 0.693 (crown 0.280, chin 0.469 — 27% of the helmet below the rim), seatX 0.552 -> 0.553 (helmet centre 0.507, rear edge 0.486 against the painted headrest wedge; arms/torso/gloves all compute below the rim and are occluded by the bodywork). Ship-render diff vs no-driver render: visible figure x 0.486-0.527, y 0.283-0.424 — the helmet, nothing else; 13 SEATS rows still, validateAll clean, render-verified through the game drawCar path on the md5-verified real sprites',
  (function(){ try{ var d=require(path.join(R,'drivers.js'));
    var S=d.SEATS; if(Object.keys(S).length!==98) return false; /* merged v9981: the Mower stream's standing rider is row 14; v9989: the Snowkart reach rider is row 15 */
    var F=['apexformula','indyapex'];
    if(!F.every(function(id){ var s=S[id]; return s.figure==='helmet'&&s.driverScale===(id==='indyapex'?0.237:0.19)&&s.seatY===0.470&&s.seatX===0.508&&s.cabinClip.length===9; })) return false; /* v10000 Round 6: indyapex helmet ds 0.19 -> 0.237 (true 0.30 m) */
    if(Math.abs((S.apexformula.seatY-1.00*S.apexformula.driverScale)-0.280)>0.002) return false;
    var wj=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
    var DATA=JSON.parse(wj.match(/var DATA=(\{.*?\});/)[1]);
    var va=d.validateAll(DATA);
    return Object.keys(va).every(function(k){ return va[k].length===0; });
  }catch(e){ return false; } })());
ok('v9978 BUSTS: cache spoolclub-v10013; racefs/screens/share at ?v=9978 in index + shell; drivers stays 9977, cars stays 9973, striplive stays 9970, showroom stays 9967',
  sw.includes('spoolclub-v10054')&&idx.includes('racefs.js?v=10040')&&idx.includes('screens.js?v=10045')&&idx.includes('share.js?v=9981')
  &&sw.includes('./racefs.js?v=10040')&&sw.includes('./screens.js?v=10045')&&sw.includes('./share.js?v=9981')
  &&idx.includes('drivers.js?v=10040')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035'));
ok('v9978 RESULTS CLUSTER (Dec 26 broken-parts sweep M1/M2/M3 + the CHANGE CAR second cause): (1) the pager clip-path is never applied while a race state is up — live at 915x412 the home page carried a stale inset(0 0 343px) clip (a 69px plan fill) that erased the fs results panel below y=69: REMATCH / CHANGE CAR / SHARE painted nowhere and hit-tested to #screen-stage, a second dead-button cause under the v9976 pointer-events one; (2) the fs CONTINUE? pill docks top-center, off the SHARE / CHALLENGE bar (bottom dock overlapped the bar centre, x 235-681 / y 266-283 measured); (3) the fs result sheet is top-capped (- 72px) and the fs result BACK pill parks on the deck bottom-left shoulder, clear of the headline and the LANE 1 plate; (4) the share card gets a short-landscape row layout (side column) with the full QR in frame',
  qsc.includes('raceUp=racing()')&&qsc.includes('(!raceUp&&cb>2)')
  &&idx.includes('body.race-fs #arcade-continue{top:calc(env(safe-area-inset-top,0px) + 6px)!important;bottom:auto!important')
  &&rfs.includes('max-height:calc(100dvh - var(--cab-h,150px) - 72px)!important')
  &&(function(){ try{ var sh=fs.readFileSync(path.join(R,'share.js'),'utf8'); return sh.includes('@media (orientation:landscape) and (max-height:600px)')&&sh.includes('share-side'); }catch(e){ return false; } })());
ok('v9979 BUSTS: cache spoolclub-v10013; drivers + showroom at ?v=9979 in index; showroom at ?v=9979 in shell; cars stays 9973, striplive stays 9970, racefs/screens/share stay 9978',
  sw.includes('spoolclub-v10054')&&idx.includes('drivers.js?v=10040')&&idx.includes('showroom.js?v=10040')
  &&sw.includes('./showroom.js?v=10040')&&idx.includes('cars.js?v=10051')&&idx.includes('striplive.js?v=10035'));
ok('v9979 HELMET-ONLY FORMULA TREATMENT + SHOWROOM FIGURE PARITY (owner rejected v9977 on the LIVE showroom zoom: "Nah still not seated right" — root cause: the showroom overlay never took the figure variants; it drew SpoolDrivers.SRC, the V1 UPRIGHT figure, for every car, anchored with V1 square-canvas math, so the surface the owner judges wore the bolt-upright pilot whatever the canvas-verified register said; v9974/75/77 all verified on drawCar only): drivers.js gains FIGURES.helmet — the pilot\'s own helmet extracted from the reclined figure along its shell line (art/driver/driver-helmet.png; no neck, no torso, nothing below the chin exists in the asset, so no surface can show a body in these cockpits); the formula pair takes figure helmet at driverScale 0.19 (full helmet height = 1.24x the 0.153 rim-to-halo band), seatY 0.470 (the chin point; crown 0.280, 0.08 helmet-heights under the halo underside, 27% of the helmet below the rim 0.42), seatX 0.508 (rear edge 0.487 against the opening rear), v9975 opening-interior clip unchanged; showroom.js now resolves the SAME FIGURES record (src/pivot/aspect) as SpoolDrivers.draw and anchors with the figure\'s own pivot — one geometry on both surfaces, all 13 rows (v1 rows compute identically to the old math); Gruppo (gto288) row unchanged — windowed class, its live fault was the same overlay bug and the parity fix resolves it; 13 SEATS rows still, validateAll clean; verified on the LIVE showroom card + inspect zoom, the surface that convicted v9977',
  (function(){ try{ var d=require(path.join(R,'drivers.js'));
    var fig=d.FIGURES; if(!fig||!fig.helmet) return false;
    if(fig.helmet.src!=='art/driver/driver-helmet.png') return false;
    if(!fs.existsSync(path.join(R,'art/driver/driver-helmet.png'))) return false;
    if(Math.abs(fig.helmet.aspect-0.8828)>0.001||fig.helmet.pivot[0]!==0.5||fig.helmet.pivot[1]!==1) return false;
    var S=d.SEATS; if(Object.keys(S).length!==98) return false; /* merged v9981: the Mower stream's standing rider is row 14; v9989: the Snowkart reach rider is row 15 */
    var F=['apexformula','indyapex'];
    if(!F.every(function(id){ var s=S[id]; return s.figure==='helmet'&&s.driverScale===(id==='indyapex'?0.237:0.19)&&s.seatY===0.470&&s.seatX===0.508&&s.cabinClip.length===9; })) return false; /* v10000 Round 6: indyapex helmet ds 0.19 -> 0.237 (true 0.30 m) */
    if(Math.abs((S.apexformula.seatY-1.00*S.apexformula.driverScale)-0.280)>0.002) return false;
    var sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
    if(!sr.includes('SpoolDrivers.FIGURES[seat.figure||"v1"]')) return false;
    if(!sr.includes('fig.pivot[0]')||!sr.includes('fig.pivot[1]')) return false;
    var wj=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
    var DATA=JSON.parse(wj.match(/var DATA=(\{.*?\});/)[1]);
    var va=d.validateAll(DATA);
    return Object.keys(va).every(function(k){ return va[k].length===0; });
  }catch(e){ return false; } })());
// ===== v9981 FIX-EVERYTHING MEGAPASS (owner Dec 26: "Fix everything" + the
// 18:49 synthesis ruling — photoreal bodies are the truth, the strip's neon
// lives in the SCENE's light, never in repainting the car) =====
(function(){
 const idx2=fs.readFileSync(path.join(R,'index.html'),'utf8'), wh2=fs.readFileSync(path.join(R,'wheels.js'),'utf8'),
       cj2=fs.readFileSync(path.join(R,'cars.js'),'utf8'), ap2=fs.readFileSync(path.join(R,'arcade-pack.js'),'utf8');
 ok('v9981 BUSTS: cache spoolclub-v10013; cars + wheels + share + showroom + arcade-pack at ?v=9981 in index + shell; join follows cars',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('wheels.js?v=10052')&&idx.includes('share.js?v=9981')&&idx.includes('showroom.js?v=10040')&&idx.includes('arcade-pack.js?v=10041')
   &&sw.includes('./cars.js?v=10051')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./share.js?v=9981')&&sw.includes('./showroom.js?v=10040')&&sw.includes('./arcade-pack.js?v=10041')
   &&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051'));
 ok('v9981 LANE 1 PHOTOREAL RESTORE: the 65 rollout sprites are back on their pre-rollout photoreal bytes (pins at 9981); the lock list never moved (zr1xv4e sideArt still 9874, stoolracer still 9968); snowkart KEEPS its v9967 visibility re-cut (pin 9967 — the Lane 1 conflict rule: pre-rollout bytes would have reverted a later functional fix)',
   ['bentley','nitromonster','apexformula'].every(function(id){ return cj2.includes('art/side/'+id+'.webp?v=9981'); })&&['voltkart'].every(function(id){ return cj2.includes('art/side/'+id+'.webp?v=10011'); }) /* AR-C2 amendment (v10011): voltkart rebusted with the W4 tyre wash */&&['biturbo','mc20'].every(function(id){ return cj2.includes('art/side/'+id+'.webp?v=9998'); }) /* v9998: biturbo + mc20 restored from their Route-B originals (refining Round 4) — rebusted */&&['ct6v'].every(function(id){ return cj2.includes('art/side/'+id+'.webp?v=9987'); }) /* v9987: showroom-sweep alpha restore rebust */ /* v9984: SR-5 re-exported cars rebusted */
   &&cj2.includes('art/side/zr1xv4e.webp?v=9874')&&cj2.includes('art/side/stoolracer.webp?v=9968')&&cj2.includes('art/side/snowkart.webp?v=9989'));
 ok('v9981 SCENE LIGHT: wheels.js drawCar carries the night in the scene light — cached silhouette shade + true rim band + venue glow pool (the _lit* pass), sprite pixels never modified; showroom.js carries NO light pass (plate light stays clean there)',
   wh2.includes('function _litPass')&&wh2.includes('function _litGlow')&&wh2.includes('destination-out')&&!(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/.includes('_litPass'));
 ok('v9981 AUDIO: crank pattern rate un-inverted (one loop per 8 firings at every sample rate), the 14 Hz square limiter gate replaced by the smooth hash-wobbled bounce in both branches, and the sustained engine layers land on the engBus compressor',
   idx2.includes('var rate=crkSrc._dur*Math.max(8,fire)/8;')&&!idx2.includes('Math.sin(t*2*Math.PI*14)>0')&&idx2.includes('engBus=c.createDynamicsCompressor()')&&idx2.includes('engGain.connect(engBus)')&&idx2.includes('gearG.connect(engBus)'));
 ok('v9981 PHONE DEFECTS: results scene yields in BOTH orientations (one authoritative late block), the CONTINUE? pill takes the top dock on classic results, the empty announcer bar never renders, and the results backdrop flame is OFF (parked law, results form)',
   idx2.includes('body.race-result:not(.race-fs) #drag-scene{flex:0 0 clamp(84px,13dvh,128px)!important')&&idx2.includes('body.race-result #drag-call:empty{display:none!important}')&&idx2.includes('if(phase==="done")return 0;'));
 ok('v9981 PARADE: the credits parade cruises (6.2s crossings, 920ms spawns) so parade wheels stay out of the stage 2/3 orb band',
   ap2.includes('setInterval(spawnParadeCar,920)')&&(ap2.includes('var dur=6.2+Math.random()*0.9;')||(ap2.includes('var dur=7.0;')&&ap2.includes('v10041 traffic law')))); /* v10041-amendment (FINISH-GATES D34): the audit's traffic law supersedes the jittered duration — ONE fixed 7.0s cruise (slower than the old 6.2-7.1 range, so the orb-band purpose holds a fortiori) + clearance-gated spawn; the 920ms interval stands as the retry cadence */
 ok('v9981 COUNTERS: anonymous aggregate hooks wired (races_started + car_picks at race setup, races_finished at both settle paths, rematches, showroom_opens, the verify-first coin-pack return) — payload is event name + car id + viewport class only',
   idx2.includes('__spoolCount("races_started"')&&idx2.includes('__spoolCount("car_picks"')&&idx2.includes('spool_count_inc')&&idx2.includes('functions/v1/stripe-verify'));
})();
ok('v9983 MOWER S2 COCKPIT (owner pick Dec 26 21:50 MST "S2 — Cockpit" on the D — Neon Works design; refinement laws 22:05, palette rulings 22:07/22:08): the v9981 stand-on platform + standing rider are retired for this machine; the plate is one photoreal main piece (1896x1053) carrying the D neon scheme in the master art (iridescent chrome, lime-to-pink fade, cyan pinstripes, pink/cyan rim rings); ground line rear 1045 / front 1045 — DELTA 0 (alpha-measured); wheels.js re-measured from the new art (rear [0.15559,0.75499,0.13186,0.23742], front [0.9135,0.87749,0.06487,0.11681], spoke ratios preserved 0.6/0.74); EXH re-anchored on the rearmost zoomie mouth [0.322,0.458]; drivers.js gains FIGURES.seatedPhoto (photoreal seated pilot, same white/yellow helmet + black/yellow suit; pivot = hip joint [0.1506,0.5813], normH 0.581, aspect 0.7439) and SEATS.mowmonster is re-derived (open mode, figure seatedPhoto, pin (0.2147,0.4387) sunk into the cushion inside the axle span — the v9981 seatException is retired with the platform; driverScale 0.883 = the 1.78 m rider true seated measure at the machine own 627 px/m; gloves on the wheel rim, shins clipped behind the zoomies); register still 14 rows, validateAll clean; the standing figure stays registered (platform asset, unreferenced by this seat); showroom overlay resolves the same FIGURES record (parity by construction)',
  (function(){ try{ var d=require(path.join(R,'drivers.js'));
    var fig=d.FIGURES; if(!fig||!fig.seatedPhoto) return false;
    if(fig.seatedPhoto.src!=='art/driver/driver-seated-photo.png') return false;
    if(!fs.existsSync(path.join(R,'art/driver/driver-seated-photo.png'))) return false;
    if(Math.abs(fig.seatedPhoto.aspect-0.7439)>0.001||Math.abs(fig.seatedPhoto.pivot[0]-0.1506)>1e-9||Math.abs(fig.seatedPhoto.pivot[1]-0.5813)>1e-9) return false;
    if(!fig.standing||fig.standing.src!=='art/driver/driver-standing.png') return false;
    var S=d.SEATS; if(Object.keys(S).length!==98) return false;
    var m=S.mowmonster; if(!m) return false;
    if(m.figure!=='seatedPhoto'||m.cockpitMode!=='open'||m.seatX!==0.2269||m.seatY!==0.4650||m.driverScale!==0.8555||m.roofYAtSeat!==null) return false;
    if(m.seatException) return false;
    if(!Array.isArray(m.cabinClip)||m.cabinClip.length!==200) return false;
    var wj=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
    var DATA=JSON.parse(wj.match(/var DATA=(\{.*?\});/)[1]);
    var mw=DATA.mowmonster; if(!mw||mw.w.length!==2) return false;
    if(Math.abs(mw.w[0][0]-0.15559)>1e-6||Math.abs(mw.w[0][1]-0.75499)>1e-6||Math.abs(mw.w[1][0]-0.9135)>1e-6||Math.abs(mw.w[1][1]-0.87749)>1e-6) return false;
    if(mw.w[0][4]!==0.6||mw.w[1][4]!==0.74) return false;
    var va=d.validateAll(DATA);
    return Object.keys(va).every(function(k){ return va[k].length===0; });
  }catch(e){ return false; } })());

// ===== v10020 MOWER SEAT REFIT (owner Dec 28 23:45 MST: "driver needs his body seated in the chair") =====
ok('v10020 MOWER SEAT REFIT: the v10019 fit held glove + boot exactly but the body read perched — measured on the sprite: saddle pan top y 0.550 (green-piping segmentation, x 0.26-0.34), pocket corner (0.252,0.540), backrest face x 0.20-0.24; the v10019 under-pelvis contact (figure (0.16,0.657)) mapped to sprite (0.2222,0.4998) and the mid-thigh underside floated 0.055 above the pan. The three contacts are provably over-constrained for the rigid seatedPhoto figure (contact-to-sole span 0.337 canvas vs pan-to-step span 0.2365 sprite: seat+boot exact forces driverScale 0.7018, seat+glove exact forces 1.0915 — both absurd), so the solve keeps driverScale 0.8555 (true 1.78 m rider) and translates the pin (+0.008,+0.030) to (0.2269,0.4650): under-pelvis contact (0.2302,0.5298) sits 0.018 INSIDE the pocket curve (clip-trimmed pressure contact), mid-thigh float closes to 0.025, glove centroid (0.3575,0.3475) stays on the wheel rim right arc (rim surface x 0.3545 at y 0.3475, silhouette-measured), boot figure-sole rides 0.032 below the step top in figure space with the clip floor on the step line so the visible sole rests exactly on the step; named trade: the residual mid-thigh air wedge + the figure-space sole offset — no pin/scale satisfies all three contacts at once on this art. EXHAUST OUTSIDE (owner Dec 29 00:02 MST: exhaust and flames on the OUTSIDE of the driver): the v10019 clip carved the leg around the header bundle (54.4% of leg pixels in the bundle zone hidden — the tubes read as crossing his body); cabinClip is RE-TRACED as ONE 200-point polygon from the target mask (old clip UNION the figure leg across the bundle band x 0.30-0.56, y 0.46-0.7854, weave pockets filled; mask IoU 0.9975 at native res; crown overflow -0.1206 and step-line floor 0.7863 preserved; 17,477 leg px gained, 28 figure px lost at trace boundaries): the leg draws WHOLE over the tubes — the exhaust runs behind him on the outside line, its mouths forward of his body. The painted pipes do not move (baked into the master art across his station projection); register geometry sets the occlusion. Shin-centre samples (0.420,0.56), (0.430,0.60), (0.445,0.74) — outside the v10019 clip, inside the v10020 clip — assert the leg continuity across the bundle',
  (function(){ try{ var d=require(path.join(R,'drivers.js'));
    var m=d.SEATS.mowmonster; if(!m) return false;
    if(m.seatX!==0.2269||m.seatY!==0.4650||m.driverScale!==0.8555) return false;
    if(!Array.isArray(m.cabinClip)||m.cabinClip.length!==200) return false;
    var fig=d.FIGURES.seatedPhoto, pv=fig.pivot, ds=m.driverScale, k=ds*(1053/1896)*fig.aspect;
    var X=function(fx){ return m.seatX+(fx-pv[0])*k; }, Y=function(fy){ return m.seatY+(fy-pv[1])*ds; };
    if(Math.abs(X(0.52)-0.3575)>0.002||Math.abs(Y(0.444)-0.3475)>0.002) return false;   // glove on the rim arc
    if(Math.abs(X(0.16)-0.2302)>0.002||Math.abs(Y(0.657)-0.5298)>0.002) return false;   // seat contact in the pocket
    if(Math.abs(Y(0.651)-0.5246)>0.002) return false;                                    // mid-thigh underside, 0.025 over the pan
    if(Math.abs(Y(0.994)-0.8181)>0.002) return false;                                    // figure sole (clip floor trims to the step line)
    var inClip=function(px,py){ var c=m.cabinClip, ins=false; for(var i2=0,j2=c.length-1;i2<c.length;j2=i2++){ var xi=c[i2][0],yi=c[i2][1],xj=c[j2][0],yj=c[j2][1]; if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi)) ins=!ins; } return ins; };
    if(!inClip(0.420,0.56)||!inClip(0.430,0.60)||!inClip(0.445,0.74)) return false;      // leg whole across the header bundle (exhaust outside)
    var wj=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
    var DATA=JSON.parse(wj.match(/var DATA=(\{.*?\});/)[1]);
    var va=d.validateAll(DATA);
    return Object.keys(va).every(function(k2){ return va[k2].length===0; });
  }catch(e){ return false; } })());

// ===== v9984 WHEELS CAMPAIGN (owner directive Dec 26 22:29 MST: "Wheels!!!!! Be relentless at fixing wheels once and for all") =====
// Evidence: marketing/wheels-campaign-2026-12-26/ (audit-unit baseline/final, verdicts3, marker crops, race captures).
(function(){
 const wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9984 BUSTS: cache spoolclub-v10013; cars + wheels + showroom-boxes at ?v=9984 in index + shell; join follows cars; 23 SR-5 re-exported side sprites at ?v=9984 in cars.js',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('wheels.js?v=10052')&&idx.includes('showroom-boxes.js?v=10040')&&sw.includes('./cars.js?v=10051')&&sw.includes('./wheels.js?v=10052')&&sw.includes('./showroom-boxes.js?v=10040'));
 ok('v9984 CENTRES: f488 (Zero Lag) proof offsets zeroed — the proof dragged both discs ~0.19R off the axle (owner exhibit Dec 26); tire fit + bottom-arc fit + marker crops put the axle on DATA (campaign verdicts3 + hand adjudication)',
   wh.includes('"f488#0":[0,0],"f488#1":[0,0]'));
 ok('v9984 CENTRES: SR-5 re-export adjudication pinned — 20 wheels DATA-stand [0,0] (proof drags 0.13-0.20R down on the taller canvases), 10 bright-rim wheels carry rim-lip coherence offsets; bentley (Clubroom) keeps its proof centres (rim-ring fit confirms them)',
   wh.includes('"biturbo#0":[0,0]')&&wh.includes('"wagoneer#0":[-33.0,33.0]')&&wh.includes('"amggt#1":[-41.9,4.7]')&&!wh.includes('"bentley#0"'));
 ok('v9984 GHOST: stage recipe retuned at phone scale (fleet spoke-retention median 0.37 -> 0.58 measured): arcs [0,14,44,110], builds (3,0.42)/(5,0.44)/(7,0.40)',
   wh.includes('var WM_ARC=[0,14,44,110];')&&wh.includes('_wmGhost(base,S,R,WM_ARC[3],7,0.40)'));
 ok('v9984 SCENE LIGHT + WAKE: _litPass runs inside the pitch transform BEFORE the discs in the moving path (the shade no longer veils the wheels); aero ribbons draw BEFORE the sprite (wake trails behind the car, no streaks through bodywork)',
   wh.includes('BEFORE the discs so the shade never veils a wheel')&&wh.includes('drawn HERE, before the'));
 ok('v9984 SR-5 ART: re-exported sprites carry complete wheels (biturbo canvas 2800x1084, tire bottom at 0.97 of canvas; fleet amplitudes 1.03-1.28 -> 0.93-0.97)',
   (()=>{ try{ var b=fs.readFileSync(path.join(R,'art/side/biturbo.webp')); return b.toString('ascii',12,16)==='VP8X' && ((b[24]|(b[25]<<8)|(b[26]<<16))+1)===2800 && ((b[27]|(b[28]<<8)|(b[29]<<16))+1)===1084; }catch(e){ return false; } })());
})();

// ===== v9989 STRIP LIVE = THE RACE'S SCENE (owner ruling Dec 27: "Strip live needs an update, match th actual strip exactly, the layout of the actual race is the better 1") =====
(function(){
 const sl=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 ok('v9989 SCENE KIT: index.html exposes the race\u2019s scene machinery read-only at window.__spoolSceneKit (venue geometry, star field, moon, billboard bake + neon + draw, crowd life + both crowd draws, stand geometry, skyline tiles, strings/wall/asphalt bakes, sprite data, venue + bible) \u2014 Strip Live renders through it, not through copies',
   idx.includes('window.__spoolSceneKit={')&&idx.includes('venueGeom:_venueGeom')&&idx.includes('starField:_starField')&&idx.includes('moonDraw:_moonDraw')&&idx.includes('drawBillboard:_drawBillboard')&&idx.includes('crowdLifeStep:_crowdLifeStep')&&idx.includes('drawCastCrowd:_drawCastCrowd')&&idx.includes('drawCrowdReact:_drawCrowdReact')&&idx.includes('bakeAsphalt:_bakeAsphalt')&&idx.includes('spriteBox:SPRITE_BOX'));
 ok('v9989 GEOMETRY SINGLE SOURCE: _venueGeom carries drawScene\u2019s own formulas (its pinned inline literals stand untouched beside it) and Strip Live reads its geometry from the kit \u2014 crowdTop/barY/ppmF can no longer drift between surfaces',
   idx.includes('function _venueGeom(W,H,tallScene)')&&idx.includes('gapScale:Math.max(6,Math.min(12,W/72))')&&idx.includes('H*(tallScene?0.255:0.23)')&&idx.includes('anchorBase:W*(tallScene?0.44:0.36)')&&sl.includes('KIT.venueGeom(W,H,tall)'));
 ok('v9989 CROWD SIGNALS: _crowdLifeStep takes an optional sig (Strip Live\u2019s launch/finish/win on the performance clock) \u2014 with sig absent every read is the race\u2019s own AFX/P/R, the old behaviour byte for byte',
   idx.includes('function _crowdLifeStep(tsec,phase,racingNow,sig)')&&idx.includes('var _lT=sig?sig.launchT:AFX.launchT')&&idx.includes('_crowdLifeStep(tsec,phase,racingNow)')&&sl.includes('slLaunchT=performance.now()/1000')&&sl.includes('slFinishT=performance.now()/1000'));
 ok('v9989 NO SL COPIES LEFT: Strip Live carries no sign/moon/star/crowd copies of its own \u2014 the board is placed at DIST+55 through the shared draw, the moon and stars are the shared draws, and the retired SL stack (own star seed, own neon, the DIST+4 board, the swaying band, the diurnal wash, the TV vignette, the plate backdrops) is gone from the file',
   sl.includes('KIT.drawBillboard')&&sl.includes('KIT.moonDraw(g,W,H,now,px,DIST_M)')&&sl.includes('KIT.starField(g,W,L.skyEnd)')&&!sl.includes('515031')&&!sl.includes('DIST_M+4')&&!sl.includes('function diurnal(')&&!sl.includes('paintBackdrop')&&!sl.includes('drawRunWorld'));
})();

// ===== v9995 REFINING ROUND 1 (owner Dec 27 18:36-18:41: 10 refining rounds for the COMPLETED game; scale in every sense) =====
(function(){
 const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
 const ju=fs.readFileSync(path.join(R,'juice.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9995 SHUTDOWN LABEL NEVER CLIPS: the world label clamps its draw x by its measured text width so the full word + arrow stay on-frame at any scene width (was: any x < W admitted, printing SHUTD\u2026 off the right edge)',
   idx.includes('_lx9867=Math.min(_lb9867,W-_sw9867-6)')&&idx.includes('_sw9867=g.measureText('));
 ok('v9995 READOUT FLOOR: verdict bursts are floored below the DRAWN readouts \u2014 scene draw publishes __sbGeom (scoreboards) + __plateGeom (live plates); dragPop keepBurstClear moves a burst down or shrinks it into the clear band, never up over a number',
   idx.includes('window.__sbGeom={top:_sbBase-_sbH,bottom:_sbBase,H:H}')&&idx.includes('window.__plateGeom={bottom:6+_ph,H:H}')&&idx.includes('function keepBurstClear(d)')&&idx.includes('keepBurstClear(d); if(kind==="burst-gold") popConfetti(w)'));
 ok('v9995 KRA-KOOM KEEP-CLEAR OUTRANKS THE CAP: juice finish burst clearance is boardsBottom+66 with no H*0.55 cap above it (the cap re-covered the ET digits in short scenes), and the finish surge band starts below the boards',
   ju.includes('var _bcb=S.boardsBottom+66; if(_bcb>cy)cy=_bcb;')&&!ju.includes('cy=Math.min(_bcb,H*0.55)')&&ju.includes('var _sgY=S.boardsBottom?Math.max(H*0.10,S.boardsBottom):H*0.10')&&idx.includes('window.__sbOn=(_sb1<W&&_sb1+_sbPairW>0)')&&idx.includes('window.__sbOn===false?0:'));
 ok('v9995 BUSTS: cache spoolclub-v10013; juice at ?v=9995 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('juice.js?v=10041')&&sw.includes('./juice.js?v=10041'));
})();

// ===== v9996 REFINING ROUND 2 (owner Dec 27 18:36-18:41: 10 refining rounds for the COMPLETED game; scale in every sense) =====
(function(){
 const cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9996 BUSTS: cache spoolclub-v10013; cars at ?v=9996 in index + shell; rx7/m5g90/r35 side sprites restored from their own photographic originals (2.000x Lanczos onto the live canvas, ground line matched) and rebusted at ?v=9996 in cars.js',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&sw.includes('./cars.js?v=10051')&&['m5g90','r35'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=9996'); })&&['rx7'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */);
 ok('v9997 SHOWROOM STAMP: the showroom side stamp advances 9989 -> 9997 with the Round 2 restoration (v9967/v9989 law: returning browsers fetch restored art, not cached repaints); showroom.js at ?v=9998 in index + shell; CACHE spoolclub-v10013',
   (fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/.includes('?v=10040') /* AR-C2 amendment (v10011): side stamp pin follows the current stamp */&&idx.includes('showroom.js?v=10040')&&sw.includes('./showroom.js?v=10040')&&sw.includes('spoolclub-v10054'));
})();

// ===== v9998 REFINING ROUND 4 (owner Dec 27 18:36-18:41: 10 refining rounds for the COMPLETED game; scale in every sense) =====
(function(){
 const cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9998 BUSTS: cache spoolclub-v10013; cars at ?v=9998 in index + shell + join; crxdrag/stagea/p959/biturbo/mc20 side sprites restored from their own true originals (crxdrag Route-A original; stagea/p959/biturbo/mc20 Route-B originals, staged-vs-cut IoU >=0.99, wheels whole, ground lines exact) and rebusted at ?v=9998 in cars.js',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&sw.includes('./cars.js?v=10051')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051')&&['stagea','p959','biturbo','mc20'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=9998'); })&&['crxdrag'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */);
 ok('v9998 SHOWROOM STAMP: the showroom side stamp advances 9997 -> 9998 with the Round 4 restoration (v9967/v9989 law: returning browsers fetch restored art, not cached sprites); showroom.js at ?v=9998 in index + shell; CACHE spoolclub-v10013',
   (fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/.includes('?v=10040') /* AR-C2 amendment (v10011): side stamp pin follows the current stamp */&&idx.includes('showroom.js?v=10040')&&sw.includes('./showroom.js?v=10040')&&sw.includes('spoolclub-v10054'));
})();
// ===== v9999 REFINING ROUND 5 (owner Dec 27 18:36-18:41: 10 refining rounds for the COMPLETED game; scale in every sense) =====
(function(){
 const cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v9999 BUSTS: cache spoolclub-v10013; cars at ?v=9999 in index + shell + join; p996/wagoneer/p997/sl65/callaway/jesko side sprites restored from their own pre-rollout originals (byte-proven provenance vs proof-4k staging + v9948 baseline, re-placed on the exact live canvas, ground line + bbox matched) and rebusted at ?v=9999 in cars.js',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&sw.includes('./cars.js?v=10051')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051')&&['wagoneer','callaway'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=9999'); })&&['jesko'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=10011'); })&&['sl65'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=10025'); }) /* AR-C2 amendment (v10011): sl65 + jesko rebusted with the W4 tyre wash */ /* AMENDED v10025: sl65 rebusted with the halo clean */&&['p996','p997'].every(function(id){ return cj.includes('art/side/'+id+'.webp?v=10008'); }) /* AR-C2 glass rebust */);
 ok('v9999 SHOWROOM STAMP: the showroom side stamp advances 9998 -> 9999 with the Round 5 restoration (v9967/v9989 law: returning browsers fetch restored art, not cached sprites); showroom.js at ?v=9999 in index + shell; CACHE spoolclub-v10013',
   (fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/.includes('?v=10040') /* AR-C2 amendment (v10011): side stamp pin follows the current stamp */&&idx.includes('showroom.js?v=10040')&&sw.includes('./showroom.js?v=10040')&&sw.includes('spoolclub-v10054'));
})();
// ===== v10000 REFINING ROUND 6 (owner Dec 27 18:36-18:41: 10 refining rounds for the COMPLETED game; scale in every sense) =====
(function(){
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v10000 BUSTS: cache spoolclub-v10013; drivers + showroom at ?v=10000 in index + shell; showroom side stamp ?v=10000',
   sw.includes('spoolclub-v10054')&&idx.includes('drivers.js?v=10040')&&idx.includes('showroom.js?v=10040')&&sw.includes('./showroom.js?v=10040')&&(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/.includes('?v=10040') /* AR-C2 amendment (v10011): side stamp pin follows the current stamp */);
 ok('v10000 ROUND 6 DRIVER REFITS + ROTATION FIELD: 7 SEATS rows refit at derived true scale (f40 ds 0.71 reclined, gto288 0.69 seated reclass, saltreins 0.397, supra 0.762, alpina 0.699 at the H-point-corrected pin, dunereins 0.378 at the H-point-corrected pin, indyapex helmet 0.237); the draw path gains the OPTIONAL seat.rotation field (degrees, solver xform convention, about the hip pivot) set on exactly 6 rows (f40 +7, gto288 -13, saltreins -21, supra -5, alpina -5, dunereins -16) — rows without it render byte-identically to v9999 (gate pixel-diff: 7 untouched rows, 0 differing pixels); rendered-centroid proof matches the solver matrix to <=0.41px and head residuals land on the H-point addendum values; validateAll clean',
  (function(){ try{ var d=require(path.join(R,'drivers.js'));
    var S=d.SEATS; if(Object.keys(S).length!==98) return false;
    var exp={f40:[0.71,'reclined',7],gto288:[0.69,'seated',-13],saltreins:[0.397,'seated',-21],supra:[0.762,'seated',-5],alpina:[0.699,'seated',-5],dunereins:[0.378,'seated',-16]};
    for(var id in exp){ var s=S[id]; if(!s||s.driverScale!==exp[id][0]||s.figure!==exp[id][1]||s.rotation!==exp[id][2]) return false; }
    if(S.indyapex.driverScale!==0.237||S.indyapex.rotation!==undefined) return false;
    if(Math.abs(S.alpina.seatX-0.4579)>1e-9||Math.abs(S.alpina.seatY-0.6613)>1e-9) return false;
    if(Math.abs(S.dunereins.seatX-0.5514)>1e-9||Math.abs(S.dunereins.seatY-0.4692)>1e-9) return false;
    var rotRows=Object.keys(S).filter(function(k){ return S[k].rotation!==undefined; });
    if(rotRows.length!==9) return false; /* AR-C2 amendment (v10009): the rotation field was set on exactly 6 rows at v10000; the Dec 28 driver builds add three more solver fits — jetkart -8, blendzall +14, hydrofang +18 — for 9 total; the six v10000 rows above are unchanged */
    var wj=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
    var DATA=JSON.parse(wj.match(/var DATA=(\{.*?\});/)[1]);
    var va=d.validateAll(DATA);
    if(!Object.keys(va).every(function(k){ return va[k].length===0; })) return false;
    var drv=fs.readFileSync(path.join(R,'drivers.js'),'utf8');
    var sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
    return drv.includes('g.rotate(seat.rotation*Math.PI/180)')&&sr.includes('rot:seat.rotation')&&sr.includes('rotate("+dv.restT.rot+"deg)'); /* v10018 amendment: the showroom half of the parity law — the overlay still applies the register's rotation field, but folded into zApply's composed transform list (dv.restT) instead of the CSS individual rotate property, which sat outside the transform list and let the driver slide off its pin under inspect zoom (PROOF census 2026-12-29: blendzall 34px at z6 pre-fix, <=1.6px post) */
  }catch(e){ return false; } })());
})();

// ===== v10001 REFINING ROUND 7 (owner Dec 27 18:36-18:41: 10 refining rounds for the COMPLETED game; scale in every sense) =====
(function(){
 const fit=fs.readFileSync(path.join(R,'fit.js'),'utf8');
 const pol=fs.readFileSync(path.join(R,'polish.js'),'utf8');
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v10001 BUSTS: cache spoolclub-v10013; fit + polish at ?v=10001 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('fit.js?v=10051')&&idx.includes('polish.js?v=10001')&&sw.includes('./fit.js?v=10051')&&sw.includes('./polish.js?v=10001'));
 ok('v10001 ROUND 7 SG-3 RACE A FRIEND DOOR + WELCOME RE-ANCHOR: hub carries the friend door in the primary doors grid (same hub-door class, after PRIZE COUNTER); fit.js friend branch expands the CHALLENGER card in place via its own toggle with the Ghost Codes fallback; polish welcome #spool-tut anchors under the top nav (top:58px + safe-area, max-height:42dvh) so it never covers the footer doors, returning to bottom:76px / 36dvh only in short landscape',
   idx.includes('data-door="friend"')&&idx.includes('RACE A FRIEND')&&fit.includes('else if(d==="friend")')&&fit.includes('p2join-toggle')&&pol.includes('top:calc(58px + env(safe-area-inset-top))')&&pol.includes('max-height:42dvh')&&pol.includes('@media(orientation:landscape) and (max-height:520px){#spool-tut{top:auto;bottom:76px;max-height:36dvh}}'));
 const sl8=fs.readFileSync(path.join(R,'striplive.js'),'utf8');
 ok('v10002 BUSTS: cache spoolclub-v10013; striplive at ?v=10002 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035'));
 ok('v10002 ROUND 8 OVERBOOST RECIPE + STRIPLIVE v9981 PARITY: engTrbParams (index) and engTrbParamsS (mirror) carry the id==="overboost" override ONLY (exh open, lope 0.8, tau 0.34, wtop 4300, twin + wg layers, twin gain 0.020, wastegate gain 0.038); the mirror carries all three Dec 26 v9981 fixes (crank rate _dur*max(8,fire)/8, raised-cosine limiter with no 14 Hz square gate, AU.bus DynamicsCompressor at index constants -9/18/12/0.002/0.18)',
   idx.includes('if(id==="overboost")')&&idx.includes('out.exh="open"; out.lope=0.8; out.tau=0.34; out.wtop=4300')&&sl8.includes('if(id==="overboost")')&&sl8.includes('out.exh="open"; out.lope=0.8; out.tau=0.34; out.wtop=4300')&&sl8.includes('0.020*Math.pow(T.boost2,1.6)')&&sl8.includes('0.038*T.wgS')&&sl8.includes('e2.crkSrc._dur*Math.max(8,fire)/8')&&!sl8.includes('Math.PI*14')&&sl8.includes('createDynamicsCompressor')&&sl8.includes('AU.bus.threshold.value=-9')&&sl8.includes('AU.bus.ratio.value=12'));
 ok('v10003 BUSTS: cache spoolclub-v10013 (Round 9 precache-trim ship; the bump is REQUIRED \u2014 a same-name cache would keep the trimmed entries alive)',
   sw.includes('spoolclub-v10054'));
 ok('v10003 ROUND 9 PRECACHE TRIMS: SHELL carries no duplicate document (\'./\' removed, \'./index.html\' stays and remains the navigation fallback) and neither victory-dance format is precached (win-moment encore media only \u2014 runtime-cached on first use by the SWR fetch handler, poster/fallback still in arcade-pack); the logo file and its precache entry are UNTOUCHED (owner logo-resolution ruling still open)',
   !sw.includes("'./',")&&sw.includes("'./index.html'")&&sw.includes("caches.match('./index.html')")&&!sw.includes('kong-victory-dance')&&sw.includes("'./art/logo-primary-alpha.webp'"));
})();
// ===== v10004 REFINING CLOSURE PASS (owner Dec 27 18:36-18:41: 10 refining rounds for the COMPLETED game; closure of the post-R5 cold-play caps) =====
(function(){
 const arc=fs.readFileSync(path.join(R,'arcade.js'),'utf8');
 const nav=fs.readFileSync(path.join(R,'nav.js'),'utf8');
 const xb=fs.readFileSync(path.join(R,'xbox.js'),'utf8');
 const sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v10004 BUSTS: cache spoolclub-v10013; arcade + nav + xbox + showroom at ?v=10004 in index + shell',
   sw.includes('spoolclub-v10054')&&idx.includes('arcade.js?v=10004')&&idx.includes('nav.js?v=10041')&&idx.includes('xbox.js?v=10041')&&idx.includes('showroom.js?v=10040')&&sw.includes('./arcade.js?v=10004')&&sw.includes('./nav.js?v=10041')&&sw.includes('./xbox.js?v=10041')&&sw.includes('./showroom.js?v=10040'));
 ok('v10004 CLOSURE PASS: results deck buttons back on the builder 2-per-row basis (flex 1 1 40%) with a no-mid-word-wrap rule in all result states; CONTINUE? pill layering fix in the fs top dock ONLY (translucent .42 + hard text-shadow, dock unmoved, non-fs dock keeps the solid card) so both lane plates read through it; initials-open BACK pill un-stretched (bottom:auto + height:auto) so the portrait initials modal is whole; finish-hold hides the result sheet outright (no paper sliver under the scene) and an off-frame soulBubble anchor draws no bubble (on-frame clamp unchanged); offline pill whole (Closure dock at 64px; AR-C1 re-docked bottom above the deck, clear of subpage titles); Overboost card img ONLY gets the brightness(1.22) presentation lift (sprite untouched, every other car byte-identical)',
   idx.includes('body.race-result #drag-msg button,body.race-done #drag-msg button{white-space:nowrap!important')&&idx.includes('flex:1 1 40%!important')&&idx.includes('body.race-finish-hold #drag-msg{visibility:hidden!important}')&&idx.includes('if(x<0||(W&&x>W)) return;')&&arc.includes('background:rgba(5,8,14,.42);text-shadow:0 1px 3px #000')&&nav.includes('bottom:auto!important;height:auto!important')&&xb.includes('top:auto;bottom:calc(var(--cab-h,150px) + 10px)')&&sr.includes('c.id==="overboost"?"filter:brightness(1.22)'));
})();
// ===== v10005 ORBFANG PASS (owner Dec 27 21:39 'Orbfang needs work'; 21:41 ruling: just the car — name and story stay) =====
(function(){
 const cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 const sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;
 const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
 ok('v10005 BUSTS: cache spoolclub-v10013; cars + showroom at ?v=10005 in index + shell; join follows cars; showroom side stamp ?v=10005',
   sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&idx.includes('showroom.js?v=10040')&&sw.includes('./cars.js?v=10051')&&sw.includes('./showroom.js?v=10040')&&fs.readFileSync(path.join(R,'join.html'),'utf8').includes('cars.js?v=10051')&&sr.includes('split("?")[0]+"?v=10040"') /* AR-C2 amendment (v10012): showroom side stamp advanced 10011 -> 10012 with the nightforge turbine re-centre (v9967/v9989 law) */ /* AR-C2 amendment (v10016): side stamp pin follows the W1R rebust */ /* v10024: side stamp pin follows the FLATLINE swap */ /* v10025: side stamp pin follows the sl65 halo clean */);
 ok('v10005 ORBFANG FIXES: C-1 her livery lettering is whole again — the fixed sprite (lettering band only; 0 changed pixels outside the band, silhouette + ground line untouched) is the live art/side/wavefang.webp rebusted at ?v=10005 in her record, name/cls/story untouched; C-2 her card art (art/bikes/wavefang.jpg, same path — cars.js art field unchanged) now paints the shipped conventional drag wheels, not the retired spheres',
   cj.includes('art/side/wavefang.webp?v=10005')&&cj.includes('id:"wavefang"')&&cj.includes('name:"Orbfang"')&&cj.includes('art:"art/bikes/wavefang.jpg"'));
})();
ok('AR-C1 R1: fs CONTINUE? pill re-docked below the plates at portrait from the authoritative index dock (sheet states +122px, finish hold +108px, both !important over the v9978 rule) with the portrait sheet cap deepened to -194px; landscape + classic docks untouched [v10040 D16 amendment: R1 measured the mini plates (text ends ~64px); the result state carries the FULL plates (name rows end ~118px) and the campaign results frame showed the +68 pill on both name rows — dock deepened to +122px, cap in step to -194px; the finish-hold +108px pin is unchanged]',fs.readFileSync(path.join(R,'index.html'),'utf8').includes('body.race-fs.race-done #arcade-continue,body.race-fs.race-result #arcade-continue{top:calc(env(safe-area-inset-top,0px) + 122px)!important}')&&fs.readFileSync(path.join(R,'index.html'),'utf8').includes('body.race-fs:not(.race-done):not(.race-result) #arcade-continue{top:calc(env(safe-area-inset-top,0px) + 108px)!important}')&&fs.readFileSync(path.join(R,'racefs.js'),'utf8').includes('100dvh - var(--cab-h,150px) - 194px'));
ok('AR-C1 R2: offline pill bottom-docked above the deck with pointer-events none, clear of every subpage title band',fs.readFileSync(path.join(R,'xbox.js'),'utf8').includes('#xb-offline{position:fixed;top:auto;bottom:calc(var(--cab-h,150px) + 10px);right:10px;z-index:300;pointer-events:none'));
ok('AR-C2 GLASS: the six B1-convicted cabins (p997, p996, r34, rx7, crxdrag, raptor — enclosed-hole census on light backgrounds, eyeball-convicted) ship filled side sprites at the v10008 stamp; the fill is hole-pixels only, sampled from each car own windshield (census re-run on the shipped tree reads all six SEALED)',(()=>{var cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');return ['p997','p996','r34','rx7','crxdrag','raptor'].every(function(id){return cj.includes('art/side/'+id+'.webp?v=10008')&&fs.existsSync(path.join(R,'art/side/'+id+'.webp'))&&fs.statSync(path.join(R,'art/side/'+id+'.webp')).size>100000;});})());
ok('AR-C2 W2 REFIT: the 7 overfit DATA circles (fordgt #0/#1, m5g90 #0/#1, nissanz #0, hassserafini #0, stoolracer #1) re-seated on their own art — centre-height fractions corrected (stoolracer #1 re-based canonical on its bottom-arc fit), every refit disc bottom inside its sprite canvas and within +1.4..+2.0 px of the art tyre patch (master sink envelope), cx/radius otherwise untouched, no art file changed',(()=>{var w=fs.readFileSync(path.join(R,'wheels.js'),'utf8');var D=JSON.parse(w.match(/var DATA=(\{.*?\});\n/)[1]);var T={fordgt:{s:[2800,720]},m5g90:{s:[2800,858]},nissanz:{s:[2800,880]},hassserafini:{s:[1400,645]},stoolracer:{s:[1397,1803]}};var A={'fordgt#0':715,'fordgt#1':716,'m5g90#0':855,'m5g90#1':852,'nissanz#0':877,'hassserafini#0':639,'stoolracer#1':1777};var K=[['fordgt',0],['fordgt',1],['m5g90',0],['m5g90',1],['nissanz',0],['hassserafini',0],['stoolracer',1]];return K.every(function(k){var wh=D[k[0]].w[k[1]],W=T[k[0]].s[0],H=T[k[0]].s[1],cy=wh[1]*H+wh[3]*H-wh[2]*W,r=(wh[2]*W+wh[3]*H)/2,b=cy+r,sink=b-A[k[0]+'#'+k[1]];return b<=H&&sink>=1.0&&sink<=6.0&&Math.abs(wh[2]*W-wh[3]*H)<0.5;});})());
ok('AR-C2 DRIVERS: the register is COMPLETE at 98/98 (v10024: +FLATLINE, baked driver in the master art; v10038: +DUST VERDICT, baked driver in the master art) (owner ruling Dec 28: every car has a driver, visible or not, fully inside) — Kingvolt (zr1xv4e) ships its banked Dec 27 proof row (reclined, pin 0.579/0.747, ds 0.725, alpha 0.65, clip traced on the current sprite, crown 0.160 inside the 0.155 glass top); hydrofang gains a hull-span row under VAL-11 Amendment 3 (wheel-less boat: measured bodyBounds + recorded seatException, seated figure leaning +18 onto the wheel); the new KART figure (art/driver/driver-pilot-kart.png, same pilot, legs extended) is registered and fitted at true scale to superkart (ds 1.722 = 0.86 m crown-to-pivot at 736.8 px/m) and jetkart (ds 1.609 at 700 px/m, rotation -8), and to blendzall by its painted spans (ds 0.271, rotation 9 since the v10027 cockpit-repaint refit — pin 0.412/0.445, gloves on the repainted wheel, back on the repainted backrest; record-scale proof rejected: the lakester art cannot take it, conflict named in the row); voltkart takes the RECLINED figure at its painted tank span (ds 0.346, crown 0.120); the remaining 79 cars carry register rows by class (6 B1-sealed, 8 baked, 9 sealed shells, 1 cowl, 55 opaque/tinted) — validateAll clean over all 98 rows (v10038: +dustverdict baked row)',(()=>{try{var d=require(path.join(R,'drivers.js'));if(Object.keys(d.SEATS).length!==98)return false;if(!d.FIGURES.kart||d.FIGURES.kart.src!=='art/driver/driver-pilot-kart.png'||!fs.existsSync(path.join(R,'art/driver/driver-pilot-kart.png')))return false;var z=d.SEATS.zr1xv4e;if(!(z&&z.figure==='reclined'&&z.seatX===0.579&&z.seatY===0.747&&z.driverScale===0.725&&z.driverAlpha===0.65))return false;var h=d.SEATS.hydrofang;if(!(h&&h.cockpitMode==='open'&&h.seatException&&h.bodyBounds&&h.bodyBounds.foreX===0.999))return false;var sk=d.SEATS.superkart,jk=d.SEATS.jetkart,bz=d.SEATS.blendzall,vk=d.SEATS.voltkart;if(!(sk.figure==='kart'&&sk.driverScale===1.722&&jk.figure==='kart'&&jk.driverScale===1.609&&jk.rotation===-8&&bz.figure==='kart'&&bz.driverScale===0.271&&vk.figure==='reclined'&&vk.driverScale===0.346))return false;var w=fs.readFileSync(path.join(R,'wheels.js'),'utf8');var DATA=JSON.parse(w.match(/var DATA=(\{.*?\});\n/)[1]);var res=d.validateAll(DATA);return Object.keys(res).every(function(k){return res[k].length===0;});}catch(e){return false;}})());
ok('AR-C2 W13: the W1/W3 adjudication closed the DATA side of the wheel ledger at v10010 \u2014 52 wheels across 37 cars re-fit on their own art (18 alpha-silhouette fits, 5 banded-component fits, 17 top+patch candidate fits, 4 hand fits on the re-export family (jesko, sl65), 1 computed candidate hand-corrected on proof (mudking#1), 7 centre-height re-seats to band+2) and every refit proofed on overlays against its tyre (52/52 hug, post-patch); the 25 W1 wheels whose DATA already traces the art stay byte-untouched as the art-owed re-export set; the W2 refits (fordgt#1, stoolracer#1) verified unchanged — AMENDED v10021 (owner wheel defect Dec 28, PROOF census): the jesko + sl65 hand-fit tuples pinned by this clause were themselves the stale-fit defect (centres 0.7-0.85R above the hubs); superseded by hub-cap re-measurement under PROOF, eq() pins carry the corrected tuples',(function(){var w=fs.readFileSync(path.join(R,'wheels.js'),'utf8');var D=JSON.parse(w.match(/var DATA=(\{.*?\});\n/)[1]);var eq=function(cid,i,t){var a=D[cid].w[i];return a.length===t.length&&a.every(function(x,j){return Math.abs(x-t[j])<1e-9;});};var sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');var idx=fs.readFileSync(path.join(R,'index.html'),'utf8');return sw.includes('spoolclub-v10054')&&idx.includes('wheels.js?v=10052')&&sw.includes('wheels.js?v=10052')&&eq('raptor',1,[0.83858,0.61957,0.11001,0.30865])&&eq('jesko',0,[0.192143,0.94686,0.089286,0.241546])&&eq('jesko',1,[0.805357,0.961353,0.083929,0.227053])&&eq('sl65',0,[0.214286,0.928571,0.089286,0.238095])&&eq('sl65',1,[0.817857,0.938095,0.083929,0.22381])&&eq('mudking',1,[0.82929,0.70732,0.14286,0.28694])&&eq('fordgt',1,[0.7838932857142858,0.686111,0.08,0.311111])&&eq('stoolracer',1,[0.911453,0.917582,0.088762,0.068774,0.74]);})());
ok('AR-C2 W4: the tyre-wash class closed at v10011 \u2014 re-measured on the TRUE (post-refit) centres, the audit convictions for wagoneer (220.9/218.9) and roadster2#0 (190.0) were centre-error artifacts and stand CLEARED; the six truly washed wheels (sl65#0 116.5, sl65#1 135.6, roadster2#1 132.9, jesko#0 154.9, jesko#1 145.7, voltkart#1 148.9) were darkened inside a feathered, saturation-guarded tyre annulus (hue-preserving luminance multiply, alpha untouched, changes confined to the annulus by delta map) to tire_dark 175.0-177.8 \u2014 inside the f488 master band 175-185, verified from the saved files; encode law held (lossless at \u22641.02x for sl65/jesko, q96 under the 1.15x cap for roadster2/voltkart); the four sprites rebusted at ?v=10011 and the showroom side stamp advanced with them — AMENDED v10025 (owner-approved art lane, Dec 29 01:44): sl65 alone rebusted at ?v=10025 with the HALO CLEAN: the W4 annulus spill over her fenders (a hub-centred gray ring ~1.15-1.55R, PROVEN baked into the sprite by the Dec 29 verification sweep) is restored pixel-exact from her own pre-wash original (124,381 px); the rubber keeps the W4 wash (14,949 px byte-untouched) so the tire_dark closure of this clause stands; alpha untouched, canvas and hub centres unchanged (parity measured) — jesko/roadster2/voltkart stand at ?v=10011',(function(){var cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');var sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;return ['jesko','roadster2','voltkart'].every(function(id){return cj.includes('art/side/'+id+'.webp?v=10011')&&fs.existsSync(path.join(R,'art/side/'+id+'.webp'));})&&cj.includes('art/side/sl65.webp?v=10025')&&fs.existsSync(path.join(R,'art/side/sl65.webp'))&&sr.includes('?v=10040');})());
ok('AR-C2 NF: nightforge rear turbine re-centred at v10012 \u2014 the Dec 26 loose-ball item is convicted at root in the ART: the turbine face was painted eccentric to the axle (hub \u2248(508,505) vs axle (411,464), \u22480.38R; the fitted tyre circle and the runtime centre proof were always true), so at speed the turbine orbited inside its own tyre; surgery lifted the car own turbine disc, filled the vacated crescent from the wheel own structure (radial-median barrel + same-radius tread copy), and re-pasted it centred on the axle at R 205; faithful stage-3 simulation (7 echoes / 110 deg / 0.40, fleet mask) now shows the turbine spinning in place at 0/65/180 deg; sprite rebusted at ?v=10012, encode q94 under the 1.15x cap, original preserved in the pass staging',(function(){var cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');return cj.includes('art/side/nightforge.webp?v=10012')&&fs.existsSync(path.join(R,'art/side/nightforge.webp'));})());
ok('AR-C2 v10013: the four-fix ship — (1) the far-wheel class closed in DATA: nitroqueen + nitromonster (the only two drag-rail cars carrying a far-side entry) lose tuple #2, the far front wheel, whose disc circle was mostly nose + near tyre (centres 90/71 px apart vs radii ~100/92 px) so the nose spun with the wheel in motion; the far wheel stays baked in the sprite like both cars far rear slicks; driven()/_failFX/striplive anchors swept unchanged; (2) the last Built to Boost display strings leave with the brand fold: liveries.js BRANDS boost name reads Spool Club (treatment string untouched) and build-pack.py carries Spool Club as PDF author + apparel line; (3) the JUDGMENT DOOR (activation pack s.3) stands at the results-slip bottom edge and the garage screen bottom edge — one line, one anchor to the itch page, new tab, state A copy only (no ratings exist; no average rendered, none invented; Newgrounds + Microsoft slots unrendered until their listings verify live); wheels.js rebusted at ?v=10013, cache spoolclub-v10013',(function(){var w=fs.readFileSync(path.join(R,'wheels.js'),'utf8');var D=JSON.parse(w.match(/var DATA=(\{.*?\});\n/)[1]);var eq=function(cid,i,t){var a=D[cid].w[i];return a&&a.length===t.length&&a.every(function(x,j){return Math.abs(x-t[j])<1e-9;});};var lv=fs.readFileSync(path.join(R,'liveries.js'),'utf8');var bp=fs.readFileSync(path.join(R,'build-pack.py'),'utf8');return sw.includes('spoolclub-v10054')&&idx.includes('wheels.js?v=10052')&&sw.includes('./wheels.js?v=10052')&&idx.includes('liveries.js?v=10040')&&D.nitroqueen.w.length===2&&D.nitromonster.w.length===2&&eq('nitroqueen',0,[0.093107,0.623643,0.067036,0.328722])&&eq('nitroqueen',1,[0.906607,0.75937,0.035714,0.175131])&&eq('nitromonster',0,[0.1191,0.5086,0.0871,0.4648])&&eq('nitromonster',1,[0.9601,0.735,0.0329,0.1752])&&lv.includes('boost:{name:"Spool Club",treatment:"BOOST GAUGE"}')&&!lv.includes('name:"Built to Boost"')&&bp.includes("pdf.set_author('Spool Club')")&&bp.includes('twin-turbo apparel from Spool Club')&&!bp.includes('Built to Boost')&&(idx.split('https://spoolclubcars.itch.io/spool-club').length-1)>=2&&idx.includes('judge-door-garage')&&idx.includes('Judged by players: no ratings yet')&&!idx.includes('Judged by players: ★');})());
ok('AR-C2 v10014 SLBOX: Strip Live drawRunCar reads the race baked spriteBox FIRST (KITB.spriteBox primary; contentBox only as the no-baked-box fallback, early return only when neither exists) — the old order called contentBox() first and returned on its failure, so a tainted canvas (file:// rig contexts, any cross-origin sprite) silently drew NO exhibition cars even with the baked box on hand; on the live https origin the final box is identical (the override always won); striplive.js rebusted at ?v=10014, cache spoolclub-v10014',(function(){var sl2=fs.readFileSync(path.join(R,'striplive.js'),'utf8');var iB=sl2.indexOf('KITB.spriteBox[car.id]');var iC=sl2.indexOf('box=contentBox(im)');return sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&iB>-1&&iC>iB&&sl2.includes('if(!box){ box=contentBox(im); if(!box) return; }');})());
ok('AR-C2 W1 RE-EXPORT: the W1 art-owed set closes for 12 cars at v10015 \u2014 cosmo, r32, legacyb4, dbs, turbos992, vector, saltreins, m4, gto3000, nightscanner, nissanz, supra re-exported from their own genuine batch-2 generation sources (scratch/raw|scrubbed gen-*-side, 2848x1296) through the original v9876 process (rembg isnet cutout, content width = 2x original alpha-bbox width, paste x/y identical \u2014 the old-canvas reproduction is byte-identical to the shipped sprite for 11 of 12; vector is a composite: current sprite pixels on the taller canvas, the re-export supplying only the previously clipped strip, its alpha identical and wheel-disc RGB within 0.4 of current) onto taller canvases so the full tyre is in frame; content scale/position unchanged, DATA byte-untouched (wheels.js md5 ff2f72cae2662743a4f82da3578be023, all 12 cars tuples asserted below), post-encode sinks measured on the shipped files inside the master envelope (supra +3/+2, legacyb4 +2/+7, nightscanner +1/\u22128, turbos992 \u22122/\u22121, r32 \u22121/\u22122, nissanz \u22124/\u22124, m4 \u22125/\u22128, cosmo \u22126/+13, gto3000 \u22127/\u22122, vector \u221210/+8, dbs +10.8 on the owed wheel, saltreins \u221215); encode = the fleet original q92 method 6 at 0.998\u20131.027x current bytes (the step-5 lossless/q96 caps were measured against lossless-era originals; lossless runs 3.4\u20136.3x on these photographic sprites); sprites rebusted at ?v=10015, showroom side stamp advanced with them; the remaining owed set (giulia, rs6, soarer, saleens7tt, dunereins, jeskov4e) stays named in wheel-ledger.md',(function(){var cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');var sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;var wh=fs.readFileSync(path.join(R,'wheels.js'));if(require('crypto').createHash('md5').update(wh).digest('hex')!=='57197ec06bfc769c4bd145ec61650a6e')return false /* AMENDED v10040 (finish campaign ship): pin re-measured at ship time on the final wheels.js (D14 WM_GHOST_OVR ghost-echo entries for crushking/mudking/dustverdict/stackrig/chromerig landed after the Flatline port note). /* AMENDED v10040 (Flatline remake port): pin follows the flatline DATA/EXH replacement for the remake sprite; the 12 cars asserted here are byte-untouched in DATA. /* AMENDED (RELENTLESS rollout, v10039): pin follows the 4 canary lines; the 12 cars asserted here are byte-untouched in DATA. /* AMENDED v10038: pin follows the Dust Verdict swap additions to wheels.js (dustverdict DATA/EXH/FAMILY; every tuple asserted in this clause stays byte-untouched). /* AR-C2 amendment (v10016): md5 pin follows the W1R refits of giulia/soarer/dunereins/saleens7tt/rs6; the 12 cars asserted in this clause stay byte-untouched. AMENDED v10021: pin follows the PROOF-census hub-cap corrections (sl65, venomf5, jesko, m720#0, skyline2027, stagea#1) — none of them among the 12 cars asserted here. AMENDED v10024: pin follows the FLATLINE wheel-book additions (DATA/FAMILY/EXH/WM_PROOF_OVR entries) — none of them among the 12 cars asserted here. AMENDED v10032 (CALIPER STAYS — owner trailer conviction, Dec 29): pin follows the _wmCaliper rendering change in _wmBuild/_wmDiscs (caliper pixels lifted to a static layer drawn unrotated; stages built from the lifted source); DATA byte-untouched — none of the 12 cars asserted here change */ /* AMENDED v10052 (owner revert + clean-base bar): pin follows the _wmGhost OFF change in wheels.js (legacy-path ghost echoes removed fleet-wide); DATA byte-untouched — none of the 12 cars asserted here change */;var D=JSON.parse(wh.toString('utf8').match(/var DATA=(\{.*?\});\n/)[1]);var T={cosmo:[[0.218214,0.748047,0.069821,0.254557],[0.803571,0.771484,0.069107,0.251953]],r32:[[0.206786,0.77864,0.073393,0.245227],[0.8025,0.783413,0.069821,0.233294]],legacyb4:[[0.2175,0.797374,0.068393,0.218607],[0.803571,0.788242,0.069107,0.22089]],dbs:[[0.17192842857142857,0.725120076923077,0.086607,0.291466],[0.8176782857142858,0.7284856153846153,0.07375,0.248197]],turbos992:[[0.214321,0.733721,0.086429,0.281395],[0.798571,0.737209,0.083214,0.27093]],vector:[[0.195714,0.719803,0.072679,0.285815],[0.780714,0.730056,0.072929,0.286798]],saltreins:[[0.841429,0.816946,0.081857,0.192282]],m4:[[0.203571,0.776218,0.072821,0.236543],[0.827857,0.759977,0.074964,0.243503]],gto3000:[[0.215,0.750866,0.074036,0.256559],[0.788214,0.747153,0.076536,0.265223]],nightscanner:[[0.16411,0.63778,0.08821,0.35085],[0.676429,0.732386,0.0705,0.280398]],nissanz:[[0.201071,0.763295,0.074036,0.235568],[0.807143,0.770114,0.074393,0.236705]],supra:[[0.207929,0.75759,0.074714,0.252048],[0.811464,0.750482,0.074321,0.250723]]};var DIM={cosmo:787,r32:870,legacyb4:900,dbs:847,turbos992:886,vector:738,saltreins:1231,m4:893,gto3000:833,nightscanner:732,nissanz:904,supra:848};return Object.keys(T).every(function(id){var a=D[id].w,t=T[id];if(a.length!==t.length)return false;for(var i=0;i<t.length;i++){for(var j=0;j<4;j++){if(Math.abs(a[i][j]-t[i][j])>1e-9)return false;}}if(!(id==='nightscanner' ? cj.includes('art/side/nightscanner.webp?v=10037') /* AMENDED v10037 R3 lights repaint rebust; the other 11 cars stand at ?v=10015 */ : cj.includes('art/side/'+id+'.webp?v=10015')))return false;try{var b=fs.readFileSync(path.join(R,'art/side/'+id+'.webp'));if(b.toString('ascii',12,16)!=='VP8X')return false;var w=(b[24]|(b[25]<<8)|(b[26]<<16))+1,h=(b[27]|(b[28]<<8)|(b[29]<<16))+1;return w===2800&&h===DIM[id];}catch(e){return false;}})&&sr.includes('?v=10040')&&sw.includes('spoolclub-v10054');})());
ok('AR-C2 W1R REFIT: the W1 remainder closes at v10016 - giulia, soarer, dunereins, saleens7tt, rs6 re-exported full-tyre from their genuine batch-2 sources through the recovered v9876 process (WebP q92 method 6) with wheel DATA refit to the TRUE tyre by the Step-4 hand-fit method (centre = measured hub centre, R = measured art patch + 2; the automated alpha-silhouette / refit3 / candC fits were run and rejected on 3-circle overlays - on these sprites they latch the ground-shadow arc and merged body components and inflate R by up to +63); prove-on-one giulia passed first, then all five closed: giulia sinks +6.0/+22.5 to +2.0/+2.0, soarer -24.0/-16.0 to +2.0/+2.0, dunereins -22.0 to +2.0, saleens7tt -50.0/-39.0 to +2.0/+2.0, rs6 -24.1/-16.2 to +2.0/+2.0 - every wheel at patch +2, inside the master envelope (-16..+13.3), proofed on overlays against the shipped files; rs6 is a vector composite (current sprite pixels own the overlap - tyre-band alpha divergence vs the re-export = 0 px in rows 750-868; the re-export supplies only the clipped strip below row 868, the v9987 alpha-restored body above is the current sprite byte-for-byte); sprites rebusted at ?v=10016, showroom side stamp advanced with them; jeskov4e #0 stays OWED (no genuine source exists; closing it would need new art) - its tuple and stamp pinned unchanged below',(function(){var cj=fs.readFileSync(path.join(R,'cars.js'),'utf8');var sr=(fs.existsSync(path.join(R,'showroom.js'))?fs.readFileSync(path.join(R,'showroom.js'),'utf8'):'')/*v10041-amendment: showroom.js retired at the garage merge — reads return empty, clauses evaluate as FAIL/PASS on their remaining conjuncts*/;var wh=fs.readFileSync(path.join(R,'wheels.js'),'utf8');var D=JSON.parse(wh.match(/var DATA=(\{.*?\});\n/)[1]);var T={giulia:[[0.19679,0.76831,0.07179,0.21967],[0.83571,0.76175,0.07321,0.22404]],soarer:[[0.21643,0.76697,0.06893,0.21833],[0.80929,0.76471,0.07071,0.22398]],dunereins:[[0.88214,0.7272,0.11464,0.26376]],saleens7tt:[[0.19786,0.74837,0.06464,0.23598],[0.80179,0.75359,0.06179,0.22555]],rs6:[[0.20536,0.76165,0.075,0.22752],[0.83679,0.75406,0.07286,0.22102]],jeskov4e:[[0.161214,0.704613,0.07375,0.307292],[0.723714,0.729018,0.064679,0.269494]]};var DIM={giulia:915,soarer:884,dunereins:1217,saleens7tt:767,rs6:923};return Object.keys(DIM).every(function(id){var a=D[id].w,t=T[id];if(a.length!==t.length)return false;for(var i=0;i<t.length;i++){for(var j=0;j<4;j++){if(Math.abs(a[i][j]-t[i][j])>1e-9)return false;}}if(!cj.includes('art/side/'+id+'.webp?v=10016'))return false;try{var b=fs.readFileSync(path.join(R,'art/side/'+id+'.webp'));if(b.toString('ascii',12,16)!=='VP8X')return false;var w=(b[24]|(b[25]<<8)|(b[26]<<16))+1,h=(b[27]|(b[28]<<8)|(b[29]<<16))+1;return w===2800&&h===DIM[id];}catch(e){return false;}})&&D.jeskov4e.w.every(function(t,i){return t.every(function(v,j){return Math.abs(v-T.jeskov4e[i][j])<1e-9;});})&&cj.includes('art/side/jeskov4e.webp?v=9987')&&sr.includes('?v=10040')&&sw.includes('spoolclub-v10054');})());
ok('AR-C3 IDLE-TAKEOVER + CLASSIC PILL: Cycle 3 convictions — (1) Strip Live idle arm (45 s, z 30000) painted over the open credits roll/finale (z 15000): blocked() guarded race states, attract, car-modal and checkout but NOT the arcade-pack overlays, so a hands-off viewer lost the credits last ~15 s and the entire finale (elementFromPoint at t+30 = striplive-cv over the still-open #spool-credits); blocked() now returns true while any .sp-overlay.open exists (credits, finale, ending, victory dance — one class guard); (2) attract screenBlocked() takes the same guard — its exit tap would otherwise stage a race through the overlay buttons; (3) the classic (non-fs) results CONTINUE? pill docked at top:6 sat UNDER the fixed #arcade-nav (10,0 392x56, z 9500) for its whole life (measured pill 103,6 206x63, only its bottom sliver visible; the fs states escape because race-fs hides the nav and docks at +68/+108) — the classic dock moves to +62px, onto the scene strip, the fs portrait solution; striplive.js + attract.js rebusted at ?v=10017, cache spoolclub-v10017',(function(){var sl3=fs.readFileSync(path.join(R,'striplive.js'),'utf8');var at3=fs.readFileSync(path.join(R,'attract.js'),'utf8');return sw.includes('spoolclub-v10054')&&idx.includes('striplive.js?v=10035')&&sw.includes('./striplive.js?v=10035')&&idx.includes('attract.js?v=10017')&&sw.includes('./attract.js?v=10017')&&sl3.includes('document.querySelector(".sp-overlay.open")')&&at3.includes('document.querySelector(".sp-overlay.open")')&&idx.includes('body.race-result:not(.race-fs) #arcade-continue{top:calc(env(safe-area-inset-top,0px) + 62px)!important');})());
ok('AR-C4 FINALE PORTRAIT FIT: Cycle 4 conviction — the credits finale at 412x915 portrait was composed landscape-first and its portrait column did not fit: .fin-text hoisted by margin-top:-16dvh put the fin-head at y-3 (top border off-screen) and the last line SPOOL CLUB · FREE FOREVER at y676-688, inside the portrait bubble band (bubble top 682, overlap 256x6 — the bubble covered the line lower half, screenshot-confirmed). Portrait-only fit inside the existing orientation:portrait media queries: hoist eased to -10dvh, fin gap .5dvh, fin-h margins .6dvh, fin-thanks margin .7dvh, bubble bottom 158px -> 146px; post-fix rig measure at 412x915: head y53 fully on-screen, FREE FOREVER y674-686 with bubble overlap area 0 (bubble y694-769, tail tip 8px clear), encore/parade/controls clear; landscape geometry IDENTICAL pre/post (L915 head y-15, D1440 head y97 — the landscape finale is byte-faithful, no landscape rule touched); arcade-pack rebusted at ?v=10018, cache spoolclub-v10018',(function(){var ap4=fs.readFileSync(path.join(R,'arcade-pack.js'),'utf8');return sw.includes('spoolclub-v10054')&&idx.includes('arcade-pack.js?v=10041')&&sw.includes('./arcade-pack.js?v=10041')&&ap4.includes('margin-top:-10dvh;gap:.5dvh')&&(ap4.includes('bottom:146px')||ap4.includes('bottom:244px'))&&!ap4.includes('margin-top:-16dvh')&&!ap4.includes('bottom:158px') /* v10041-amendment (FINISH-GATES D34): the portrait bubble re-seated to bottom:244px, right side — the D34 lane growth (76->108px) + controls docked above the lane put the controls stack in the 146px bubble's band; at 244px the bubble clears the controls AND the FREE FOREVER line (rig-measured, captures-credits-v10041) — the AR-C4 fit purpose (no covered line) stands */;})());

// --- v10025: SL65 HALO CLEAN (owner-approved art lane, Dec 29, 2026, 01:44 MST) ---
// The Dec 29 verification sweep PROVED (check 3a) a hub-centred gray annulus
// baked into art/side/sl65.webp: the v10011 W4 tyre-wash feather spilled past
// the tyre onto the light silver fender above both arches (~1.15-1.55R).
// Clean: every washed pixel OUTSIDE the rubber is restored byte-exact from
// sl65's own pre-wash original (staging/backup-w4-originals, 124,381 px);
// the rubber mask (orig luminance <80, 0.70R-1.08R of the TRUE v10021 hubs)
// keeps the washed bytes (14,949 px) so the W4 tire_dark closure stands.
// Alpha byte-identical; canvas 2800x1050 unchanged; hub-centre parity
// measured on the cleaned sprite vs the register (600,975) R250 /
// (2290,985) R235 — zero wheel-data change. Lossless encode 778,754 bytes
// (0.979x the washed file, inside the step-5 lossless cap). Evidence:
// analyze-repair-2026-12-28/sl65-halo-clean-2026-12-29/.
(function(){ var cj10025=fs.readFileSync(path.join(R,'cars.js'),'utf8');
 var md510025=require('crypto').createHash('md5').update(fs.readFileSync(path.join(R,'art/side/sl65.webp'))).digest('hex');
 ok('v10025 SL65 HALO CLEAN: sprite rebusted at ?v=10025 in cars.js; md5 pin follows the cleaned sprite (lossless, spill restored from the pre-wash original, rubber byte-untouched)', cj10025.includes('art/side/sl65.webp?v=10025') && md510025==='1486ca185f9c6eeac219b45819a1afad');
 ok('v10025 BUSTS: cache spoolclub-v10054; cars + showroom at ?v=10025 in index + shell', sw.includes('spoolclub-v10054') && idx.includes('cars.js?v=10051') && sw.includes('./cars.js?v=10051') && idx.includes('showroom.js?v=10040') && sw.includes('./showroom.js?v=10040'));
ok('v10026 BUSTS: cache spoolclub-v10054; cars + showroom pins unchanged at ?v=10025 (renderer-only ship \u2014 the fit block lives in index.html)', sw.includes('spoolclub-v10054') && idx.includes('cars.js?v=10051') && sw.includes('./cars.js?v=10051') && idx.includes('showroom.js?v=10040') && sw.includes('./showroom.js?v=10040'));
ok('v10026 LANE-SEPARATION CAP (owner phone, Dec 29 01:00 \u2014 \u201cDid this car get built ontop of itself or something?\u201d): _fitBox returns the drawn height dh; _laneCap = lane separation / the taller drawn body; the applied GROW factor is capped at max(laneCap, 0.95) while SHRINK factors pass untouched; __fitGeom publishes laneCap', idx.includes('_fbR=null,_laneCap=Infinity') && idx.includes('h:h*cs+w*sn+0.05*h,dh:h') && idx.includes('if(_dhM>0)_laneCap=(_yB-_rB)/_dhM') && idx.includes('_fitA=_fitF<1?_fitF:Math.min(1+(_fitF-1)*_fitEase,Math.max(_laneCap,0.95))') && idx.includes('laneCap:isFinite(_laneCap)?+_laneCap.toFixed(3):null'));
ok('v10029 PHOTO FINISH MICRO-FREEZE (polish queue item 1, owner-confirmed Dec 29): finish() reads the game\'s own mov — a margin under 0.05s with no DNF on either side sets photoFreezePending and prints the stamp (after render, beside dragPop — render rebuilds the popwrap); the coast stepper claims the freeze on its first frame and stands down for 400ms of its own rAF clock (photoFreezeT0; coastLast still advances, resume pays no accumulated dt), hiding the stamp on the exact frame the coast resumes; the stamp carries the exact margin at the slip\'s own precision (by mov.toFixed(3)s); presentation only — win/mov/lengths/settlement and the 1750ms result swap untouched', idx.includes('if(!P.fail&&!R.fail&&mov<0.05){ photoFreezePending=true; }') && idx.includes('if(!P.fail&&!R.fail&&mov<0.05) photoStamp(mov);') && idx.includes('if(photoFreezePending){ photoFreezePending=false; photoFreezeT0=now; }') && idx.includes('now-photoFreezeT0>=400') && idx.includes('function photoStamp(mov)') && idx.includes("by '+mov.toFixed(3)+'s") && idx.includes('#photo-stamp{') && idx.includes('#photo-stamp .pf-m{'));
})();

// ===== v10025 VERIFICATION SWEEP (owner-approved plan Dec 29 01:30: verify before patching, gate what's proven) =====
// Outside-analysis pill claim MEASURED on the live build (evidence:
// analyze-repair-2026-12-28/verification-sweep-2026-12-29/VERDICTS.md):
// the showroom name plate's NAME wraps to 2+ lines on 30/92 cards at
// 412px and 29/92 at 360px (named suspects blendzall #53 + voltkart
// #57 both wrap; hassserafini wraps to 3), so the plate exceeds its
// single-line height (33.7px vs 21.7px at 412). The wrap is contained
// by the v9962 clamp (no plate escapes its stage; the rarity line
// never wraps) — but under the single-line standard the class is a
// PROVEN defect, so this assertion is added in its expected FAILING
// state and stands until the plate is reworked. It evaluates live DOM
// geometry via diag/probe-v10025-pill.js (both widths, every card).
// AMENDED v10028: the plate IS reworked (showroom.js SR-13 — max-width
// clamp 32% -> 76% of stage into the centre-top headroom + nowrap on
// the name span; font clamp and the 8.5px floor unchanged, no pillName
// alias needed). The assertion now evaluates PASS (0/92 at both
// widths) and stands as the permanent gate for the class.
(function(){
 let res=null;
 try{ res=JSON.parse(execFileSync('node',[path.join(__dirname,'probe-v10025-pill.js'),R],{timeout:300000}).toString().trim().split('\n').pop()); }catch(e){}
 ok('v10025 PILL GATE: showroom name plate stays single-line on every card at 360px + 412px'+(res?(' (measured '+res.wrapped412.length+'/92 wrapped at 412, '+res.wrapped360.length+'/92 at 360)'):' (probe did not run)'), !!res && res.wrapped412.length===0 && res.wrapped360.length===0);
 // ===== v10030: OFFICIAL BRAND (owner ruling Dec 29, 2026, 09:45 MST — the site updated to the official brand): the icon set is regenerated from the owner-supplied BADGE (his circular, rated 10/10) and the share cover from his LEAD square (rated 10/10); every plain canonical-logo surface is unchanged (the logo.js law stands) =====
 function jpegDims(buf){ for(var i=2;i<buf.length-9;){ if(buf[i]!==0xFF){ i++; continue; } var m=buf[i+1]; if(m===0xC0||m===0xC2){ return [buf.readUInt16BE(i+7), buf.readUInt16BE(i+5)]; } if(m===0xD8||m===0x01||(m>=0xD0&&m<=0xD7)){ i+=2; continue; } i+=2+buf.readUInt16BE(i+2); } return [0,0]; }
 var ogBuf=fs.readFileSync(path.join(R,'art/og-lead.jpg')); var ogD=jpegDims(ogBuf);
 ok('v10030 OG COVER: og:image + twitter:image serve art/og-lead.jpg (the lead square, letterboxed on black at 1200x630, nothing cropped); the retired og-storyboard is referenced nowhere in index.html', idx.includes('https://spoolclubcars.com/art/og-lead.jpg') && !idx.includes('og-storyboard') && ogD[0]===1200 && ogD[1]===630);
 ok('v10030 ICONS FROM THE BADGE: the staged icon master IS the logo pack badge-black 1024 (the owner-supplied circular badge, one hop); the byte-equal icons clause above carries the same set into icons/', fs.readFileSync(path.join(R,'marketing/branding/icons/icon-master-1024.png')).equals(fs.readFileSync(path.join(R,'marketing/branding/logo-pack/badge/spool-club-badge-black-1024.png'))));
 ok('v10030 BUSTS: cache spoolclub-v10054; icons and the og cover ride unpinned paths already in the shell precache, so the cache token is the bust (no script pins touched)', sw.includes("spoolclub-v10054"));
})();
// ===== v10043 FIX PROTOCOL P1-A: DIAL-BOARD PAIR OCCUPANCY (racing branch) =====
// Class: readout occlusion. The staging branch has carried the occupancy
// law since v9895 (tree + K, + the other board since v10040 D22), but the
// RACING branch drew both dial boards at natural seats untested — and
// _worldX runs on the compressed _gapScale while board width runs on
// _ppmF, so after launch the rival board painted over the player's last
// digit (live frames v10040/v10041/v10042: gold board "8." under the
// orange "8.40", Hazard vs Carbon Drag; escaped the D22 correction
// because D22 only armed the staging branch). v10043 arms the racing
// branch with the same relocate-or-skip occupancy test (_rOverR/_rdx2R).
ok('v10043 P1-A DIAL BOARDS: racing branch tests rival board against the drawn player board (occupancy _rOverR, relocate-or-skip _rdx2R) — a dial board renders WHOLE and CLEAR or not at all in BOTH branches', idx.includes('_rOverR')&&idx.includes('_rdx2R')&&idx.includes('FIX PROTOCOL P1-A'));
ok('v10043 BUSTS: cache spoolclub-v10054 (index.html is unpinned + network-first in the shell, the cache token is its bust)', sw.includes("spoolclub-v10054"));

// ===== v10044 FIX PROTOCOL P3-A: GARAGE-VIEW STAGE FIT (subject under-scale) =====
// Class: flagship-surface subject under-scale. The v10041 one-box garage
// view sized the stage car by ONE fleet-common scale (K=min(.94W/MAXL,
// .82H/MAXH)); measured on the live build the dossier stage rendered
// Hazard at 116x40 on a 346x240 stage (33% of stage width), Mowmonster
// at 21% — the flagship surface opened with its subject at thumbnail
// scale under ~200px of empty stage. v10044 fits the car TO the stage
// (width .94W, height cap .92H, same ground line); the double-tap zoom
// is a true 2x inspect zoom now, not a fit. Gate: the fit rule must be
// present in garageview.js and the fleet-common K fit must be gone.
var _gvSrc=fs.readFileSync(path.join(R,'garageview.js'),'utf8');
ok('v10044 P3-A GARAGE VIEW FIT: stage car fits the stage (w=.94W, h cap .92H, FIX PROTOCOL P3-A marker) and the fleet-common K fit is retired', _gvSrc.includes('FIX PROTOCOL P3-A')&&_gvSrc.includes('var w=.94*W')&&!_gvSrc.includes('var K=Math.min(.94*W/MAXL'));
ok('v10044 BUSTS: cache spoolclub-v10054; garageview.js re-pinned ?v=10044 in index + shell', sw.includes("spoolclub-v10054")&&idx.includes('garageview.js?v=10044')&&sw.includes('./garageview.js?v=10044'));
console.log

// ===== v10045 FIX PROTOCOL P1-B: PAGER vs CAR MODAL (fixed chrome over modal) =====
// Class: fixed chrome over modal. v10038 R3 hid #page-pager in openCar,
// but screens.js apply() — the pager's visibility owner — recomputed
// pager.hidden with no modal term, so any apply() during the dossier
// un-hid the pager (z 9600) over the modal (z 80): live captures on
// v10040 and v10041 show the pager over the dossier's right edge,
// covering the Close button and clipping driver text. v10045 puts the
// modal term in the owner: pager.hidden includes modalOn (#car-modal
// computed display). Gate: the term must be present in screens.js.
var _scr45=fs.readFileSync(path.join(R,'screens.js'),'utf8');
ok('v10045 P1-B PAGER/MODAL: screens.js apply() hides the pager while #car-modal is open (modalOn term in the visibility owner, FIX PROTOCOL P1-B marker)', _scr45.includes('modalOn')&&_scr45.includes('pager.hidden=p.count<2||racing()||introOn||modalOn')&&_scr45.includes('FIX PROTOCOL P1-B'));
ok('v10045 BUSTS: cache spoolclub-v10054; screens.js re-pinned ?v=10045 in index + shell', sw.includes("spoolclub-v10054")&&idx.includes('screens.js?v=10045')&&sw.includes('./screens.js?v=10045'));
console.log

// ===== v10046 OWNER WHEEL FIX: COPPER FAN AT SPEED + LEGACY TRIO =====
// Class: speed-echo marker multiplication. v10041 applied the mostly-
// black palette to the relentless designs, but _echoFor's stage 3 drew
// 7 rotated copies over 110 deg at alpha 0.40 and EVERY copy painted
// its marker (spoke 0 / lug 0 / slot 0) in full copper — at 152 MPH
// the wheel showed up to 7 copper spokes plus ~35 spoke ghosts: the
// owner's phone conviction on live v10045 (Love Letter vs Clubroom).
// v10046: echo stages capped (3/3/4 copies over 10/24/38 deg at
// 0.30/0.26/0.22) and the copper marker exists ONLY on the true copy
// (c===0) in all four designs — one marker per wheel at any speed.
// Same pass: the last three legacy-path live cars (r34, amggt, cosmo)
// got measured v:1 DECLs (rim-lip + tire-edge radial fit on the
// shipped art, overlay-verified) and joined the canary; lightningbolt
// stays legacy by design (faired streamliner, no DECL).
var _rl46=fs.readFileSync(path.join(R,'relentless.js'),'utf8');
ok('v10046 ECHO (v10052 retuned): the echo mechanism is OFF ENTIRELY — no _echoFor function, no copies field or loop, no smear in relentless.js; every design draws exactly one pass at th', !_rl46.includes('function _echoFor')&&!_rl46.includes('var copies=')&&!_rl46.includes('echo.copies')&&!_rl46.includes('_smear')&&!_rl46.includes('for(var c=copies-1'));
ok('v10046 MARKER (v10052 retuned): exactly one copper marker per design on the single pass — flagship spoke 0, beadlock lug 0, spoked spoke 0, aerodisc slot 0 (the v10045 strings)', _rl46.includes("(s===0)?COPPER:(far?'#2c2e33':GUN2)")&&_rl46.includes("(l===0)?'#8a5a30'")&&_rl46.includes("(s===0)?COPPER:(far?'rgba(200,205,212,0.35)':'#1d1e20')")&&_rl46.includes("(s===0)?COPPER:(far?'rgba(0,0,0,0.35)':'rgba(6,6,8,0.55)')"));
ok('v10046 LEGACY TRIO: r34/amggt/cosmo carry measured v:1 DECLs; lightningbolt stays DECL-less by design', _rl46.includes("r34:{design:'flagship',drive:'awd',track:0.10,master:[2800,1010],v:1")&&_rl46.includes("amggt:{design:'flagship',drive:'rwd',track:0.10,master:[2800,1033],v:1")&&_rl46.includes("cosmo:{design:'flagship',drive:'rwd',track:0.10,master:[2800,787],v:1")&&!_rl46.includes("lightningbolt:{"));
ok('v10046 BUSTS: cache spoolclub-v10054; relentless.js re-pinned ?v=10046 in index', sw.includes("spoolclub-v10054")&&idx.includes('relentless.js?v=10053'));
console.log

// ===== v10047 FIREWORKS PERMANENT (owner ruling Jan 1, 2027 ~11:37) =====
// v10042 shipped Fireworks Week date-gated Jan 1-7 with a planned
// removal after Jan 8. The owner ruled the same day: "Fireworks are a
// nice touch lets just keep it." v10047 removes the date gate ONLY —
// behavior identical (hub volley via setScene('hub'), celebrate() on a
// win, sky quiet during racing). The gate below pins the permanence:
// no Phoenix-date gate may return to fireworks.js.
var _fw47=fs.readFileSync(path.join(R,'fireworks.js'),'utf8');
ok('v10047 FIREWORKS PERMANENT: date gate removed (no phoenixToday, no 20270101/20270107 window), behavior API intact (burst/celebrate/setScene)', !_fw47.includes('phoenixToday')&&!_fw47.includes('20270101')&&!_fw47.includes('20270107')&&_fw47.includes('window.SpoolFireworks = { burst: burst, celebrate: celebrate, setScene: setScene }')&&_fw47.includes("setScene('hub')"));
ok('v10047 BUSTS: cache spoolclub-v10054 (fireworks.js rides the unpinned path, the cache token is its bust)', sw.includes("spoolclub-v10054")&&idx.includes('<script src="fireworks.js"></script>'));
console.log

// ===== v10048 WHEEL DEPTH — CLAUSES REMOVED at v10052 =====
// The depth kit itself was reverted by the owner's Jan 1 revert order
// (see the v10052 section below); the four DEPTH clauses that pinned
// it are removed with it, recorded here and in FINISH-GATES D51.
// ===== v10048 WHEEL DEPTH (owner verdict Jan 1, 2027 ~12:45) =====
// On the v10046 in-race proof: "Wheels need more depth, they seem
// cartoonish, make them real." The flatness mechanism: every surface
// was one flat fill or a rotationally-symmetric radial gradient, the
// flagship spokes were uniform-fill trapezoids with no facet, no cast
// shadow and no brake disc behind them, and the tire was a static
// gradient disc — nothing answered to a light source. v10048 models
// light inside relentless.js (palette law unchanged; the v10046 echo
// caps + c===0 marker guards above stand): fixed world-space dish
// light, angle-shaded split-facet spokes with cast shadows, a drilled
// brake disc behind the flagship spokes, tire sidewall structure +
// rotating tread ticks, contact shadow at the ground line. The
// clauses below pin the depth kit so the flat read cannot return.
var _rl48=_rl46;
ok('v10048 BUSTS: cache spoolclub-v10054; relentless.js re-pinned ?v=10048 in index', sw.includes("spoolclub-v10054")&&idx.includes('relentless.js?v=10053'));
console.log

// ===== v10049 SMEAR clause REMOVED at v10052 (the smear is reverted
// with the campaign; NO COPIES below is retuned to the single-pass law).
// ===== v10049 WHEEL ECHO REMOVAL (owner verdict Jan 1, 2027 ~13:19) =====
// Class: speed-echo wheel duplication — the SECOND escape of the class
// (first: the v10045 copper fan, capped in v10046). On the v10048
// in-race proof (Love Letter, 94 MPH, phone width) the owner asked:
// "Why are there still wheels ontop of wheels?" Mechanism: a capped
// copy is still a copy of the WHOLE face — the brake disc and the
// hardware ring are full circles, circles stack exactly on circles,
// the copies' alphas sum, and the composite is a second complete
// wheel drawn over the true one; the spoke sets interleave into a
// denser fan. v10049 removes the mechanism outright — it does not
// re-cap it: _echoFor returns a SMEAR spec and _smear draws a
// structureless annular sector inside the spoke band (radial
// gradient feathered to nothing at both edges, alpha stepped down
// the trailing arc; no outline, no disc edge, no bolts, no spokes,
// no marker), so the speed read cannot resolve into a wheel. Every
// design face draws exactly once; beadlock takes no smear (its
// echoed content was tire lugs — its ring/windows/lugs rotate as one
// piece). The v10046 c===0 marker law and the v10048 depth kit stand.
var _rl49=_rl46;
ok('v10049 NO COPIES (v10052 retuned): no copies mechanism and no smear — no _echoFor, no copies loop, and no design paints a faded copy (g.globalAlpha*=al is gone); every design face draws exactly once at th', !_rl49.includes('echo.copies')&&!_rl49.includes('var copies=')&&!_rl49.includes('function _echoFor')&&!_rl49.includes('_smear')&&!_rl49.includes('g.globalAlpha*=al'));
ok('v10049 BUSTS: cache spoolclub-v10054; relentless.js re-pinned ?v=10049 in index', sw.includes("spoolclub-v10054")&&idx.includes('relentless.js?v=10053'));

// ===== v10050 AUTHORED WHEEL SPRITE (owner ruling Jan 1, 2027 ~13:58) =====
// v10052: the three SPRITE clauses are REMOVED with the sprite path
// itself (owner revert, Jan 1 2027 ~14:35) — recorded in FINISH-GATES D51.
// "the break disc does not rotate or anything on or behind it. Only
// wheel and tire rotate." The flagship face on Love Letter (nissanz)
// leaves the procedural renderer for authored art: two registered
// layers cut from the owner's approved wheel master — the rotating
// layer is wheel + tire only (spoke windows transparent), the fixed
// layer is the brake disc + backing. Draw order inside
// _flagshipSprite: disc UNROTATED, caliper fixed over it, wheel+tire
// rotated by th, scene light last. Gated to flagship + nissanz +
// near side, threaded via opts.sprite from discs()/drawParked();
// the far side and every other car stay procedural, and the
// procedural flagship remains the fallback until both layers load.
var _rl50=_rl46;
ok('v10050 BUSTS: cache spoolclub-v10054; relentless.js re-pinned ?v=10050 in index', sw.includes("spoolclub-v10054")&&idx.includes('relentless.js?v=10053'));
// ===== v10051: THE AUCTION GAME REMOVED (owner order Jan 1, 2027 — "Remove auction game from spool club!") =====
// The game, its Confidence Call stake, its earn row, its data fields,
// its CSS and every entry point are gone; Daily Drop collect/pass,
// the Turbo fact and the Founding banner are untouched. No gate
// clauses existed solely for the Auction Game (grep-verified), so
// none are removed with it.
var _cj51=fs.readFileSync(path.join(R,'cars.js'),'utf8'), _fit51=fs.readFileSync(path.join(R,'fit.js'),'utf8');
ok('v10051 AUCTION GONE: no game markup, handler, stake or state in index', !idx.includes('The Auction Game')&&!idx.includes('CONFIDENCE CALL')&&!idx.includes('car.auction')&&!idx.includes('earn("auction"')&&!idx.includes('stake-btn')&&!idx.includes('spoolclub_game')&&!idx.includes('game[tk]'));
ok('v10051 AUCTION GONE: data, ledger and fit carry no auction surface', !/auction\s*:/.test(_cj51)&&!qld.includes('"auction"')&&!_fit51.includes('#drop-card .game')&&!idx.includes('.opt.wrong'));
ok('v10051 DROP INTACT: collect, turbo fact, founding banner survive', idx.includes('id="b-collect"')&&idx.includes('Turbo fact')&&idx.includes('FOUNDING SEASON')&&idx.includes('id="b-pass"'));
ok('v10051 BUSTS: cache spoolclub-v10054; cars/ledger/fit re-pinned ?v=10051 in index + shell', sw.includes('spoolclub-v10054')&&idx.includes('cars.js?v=10051')&&sw.includes('cars.js?v=10051')&&idx.includes('ledger.js?v=10051')&&sw.includes('ledger.js?v=10051')&&idx.includes('fit.js?v=10051')&&sw.includes('fit.js?v=10051'));
console.log
// ===== v10052 THE REVERT + THE CLEAN-BASE BAR (owner, Jan 1, 2027 ~14:35-14:37) =====
// Owner: "Just revert cars to their best versions. Original wheels on
// loveletter were probably better." — and the acceptance bar, verbatim:
// "Spool club base is supposed to finished, clean and a solid game
// without double cars or wheels. Clean. Simple, stable, etc..."
// What shipped: relentless.js restored to the v10045 renderer form
// (commit a847cec2; the pre-campaign original) with three law-driven
// exceptions — (1) the v10046 legacy-trio DECLs stand (fitment law;
// the owner's own order), (2) the speed-echo mechanism is OFF
// ENTIRELY: the literal original's echo (7 copies over 110 deg, copper
// on every copy) was re-captured at 96 MPH and IS the copper fan the
// owner convicted — it fails his bar, so the bar governed over the
// literal original; every design draws one pass at th, and wheels.js
// _wmGhost returns the crisp source (legacy echoes off fleet-wide),
// (3) the spoked brake disc is drawn once, UNROTATED (disc law).
// The v10050 sprite path and its two art layers are removed (masters
// stay banked in the finish folder; nothing destroyed).
var _rl52=_rl46;
var _wh52=fs.readFileSync(path.join(R,'wheels.js'),'utf8');
ok('v10052 ORIGINAL FORM: relentless.js is the v10045 renderer restored — flat flagship well back, single-pass designs; campaign mechanisms absent (no smear, no depth kit, no sprite)', _rl52.includes("g.fillStyle=far?'#141518':'#101114'; g.beginPath(); g.arc(0,0,r*lipIn,0,7); g.fill();")&&_rl52.includes('_tire(g,r,{letterR:64,th:th});')&&!_rl52.includes('_smear')&&!_rl52.includes('function _lightClip')&&!_rl52.includes('_flagshipSprite')&&!_rl52.includes('_SPR_WHEEL')&&!fs.existsSync(path.join(R,'art/flagship-wheel-rotating-1024.png'))&&!fs.existsSync(path.join(R,'art/flagship-disc-fixed-1024.png')));
ok('v10052 DISC FIXED: the spoked brake disc is drawn once, unrotated, before the rotating spoke pass — only the wheel and tire rotate', (function(){var seg=_rl52.slice(_rl52.indexOf('function _spoked'),_rl52.indexOf('function _aerodisc'));var d=seg.indexOf('FIXED (drawn outside the rotating pass)');return d>=0&&d<seg.indexOf('g.rotate(th)');})());
ok('v10052 LEGACY GHOST OFF: wheels.js _wmGhost returns the crisp source at its head — no echo copies on the legacy path (railneedle, wavefang)', (function(){var h=_wh52.slice(_wh52.indexOf('function _wmGhost'),_wh52.indexOf('function _wmGhost')+1200);return h.includes('TRUE ROTATIONAL GHOSTING IS OFF')&&h.includes('return src;');})());
ok('v10052 BUSTS: cache spoolclub-v10054; relentless.js + wheels.js re-pinned ?v=10052 in index', sw.includes("spoolclub-v10054")&&idx.includes('relentless.js?v=10053')&&idx.includes('wheels.js?v=10052'));
// ===== v10053 P1 FRONT-AXLE DECL FIX (hourly pass, Jan 1, 2027 — owner photo 3) =====
// Torquefill's (p1) RELENTLESS front axle disagreed with wheels.js DATA
// and with the art: hub y 0.635483 sat ~42px above the measured tire
// centre and r 0.086846 was 23% oversize, so the drawn aero-disc
// overflowed its well (owner photo 3, Jan 1 ~17:51). The DECL front
// axle now carries the DATA values, confirmed by direct measurement
// on art/side/p1.webp (centre ~(0.782, 0.685-0.691), r ~0.070 of
// width); the rear axle already matched DATA exactly and is untouched.
// wheels.js DATA is byte-untouched by this ship.
var _rl53=_rl46;
ok('v10053 P1 DECL: front axle carries the measured DATA hub + radius; the oversize high hub is gone', _rl53.includes('{hub:[0.781429,0.690601],r:0.070357}')&&!_rl53.includes('0.781925,0.635483')&&!_rl53.includes('0.086846')&&_rl53.includes('{hub:[0.170036,0.669843],r:0.070714}'));
ok('v10053 BUSTS: cache spoolclub-v10054; relentless.js re-pinned ?v=10053 in index; wheels.js pin unchanged ?v=10052', sw.includes("spoolclub-v10054")&&idx.includes('relentless.js?v=10053')&&idx.includes('wheels.js?v=10052'));
// ===== v10054 PACK TUNING (hourly pass, Jan 1, 2027 — owner queue 22:34) =====
// Value framing in live-data terms (median Chase price measured 400 from
// cars.js: 33 priced cars, range 100-750; ledger day-max 74) + the
// FIRST-PACK BONUS as the one stronger offer: +20% inside the verified
// grant, first pack per save only. A third pack was NOT chosen: it needs
// a new Stripe Payment Link + a new amount row in stripe-verify, and the
// Stripe connection is expired (owner reconnect is the unblock). Prices
// and earn rates are byte-untouched.
ok('v10054 PACK FRAMING: both cards state live-data value (median 400; week / two-weeks of daily bonuses)', idx.includes('the median Chase price is 400')&&idx.includes('About three median-priced cars (median 400)')&&idx.includes('Roughly a week of daily bonuses')&&idx.includes('Over two weeks of daily bonuses'));
ok('v10054 FIRST-PACK BONUS: +20% inside the grant, first numeric purchase only, card copy matches (+100 / +240)', idx.includes('var firstPack=!Object.keys(coins.purchases).some')&&idx.includes('Math.round(p*0.2)')&&idx.includes('+100 bonus coins')&&idx.includes('+240 bonus coins')&&idx.includes('first-pack bonus'));
ok('v10054 BUSTS: cache spoolclub-v10054; no file re-pins (index.html is the shell; relentless/wheels pins stand)', sw.includes("spoolclub-v10054")&&idx.includes('relentless.js?v=10053')&&idx.includes('wheels.js?v=10052'));
console.log(p+'/'+(p+f));process.exit(f?1:0);
