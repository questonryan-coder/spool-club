#!/usr/bin/env python3
# Spool Club v38 — MONSTER TIER patch.
# Adds a separate CONCEPT monster class: Monster King boss (ZR1X V4-E), Golden Drop
# chase car (Jesko Absolut V4-E), Showdown exhibition monsters (HAZARD CR-X, Phantom
# Strike, carbon CR-X drag), and a Monster Vault trio. The 48 real cars are untouched.
# Run: python3 diag/patch-monsters-v38.py   (from repo root; strict anchor counts)
import io, sys

def edit(path, pairs):
    s = io.open(path, encoding="utf-8").read()
    for old, new in pairs:
        n = s.count(old)
        assert n == 1, "anchor count %d != 1 in %s: %r" % (n, path, old[:90])
        s = s.replace(old, new)
    io.open(path, "w", encoding="utf-8").write(s)
    print("patched", path, "(%d edits)" % len(pairs))

# ---------------------------------------------------------------- cars.js
MONSTERS_BLOCK = r'''
// ===== MONSTER CLASS (v38): CONCEPT / fantasy builds — NOT factory cars, NOT part of the real roster or its sets.
// The 48 cars above keep factory-true specs. Monsters live apart: stated numbers are concept claims, always labeled.
const MONSTERS = [
 {id:"zr1xv4e", monster:true, rarity:"Monster", role:"king", name:"Corvette ZR1X V4-E", art:"art/monster-zr1x.jpg", years:"2026 concept", engine:"LT7 5.5L twin-turbo V8 + dual axial-flux hub arrays (concept)", hp:2000, tq:1650, zero:1.42, top:250, et:7.85, trap:182, val:5000, story:"The Monster King. A concept Corvette pairing a fortified LT7 twin-turbo V8 with electric hub motors at all four corners — 2,000 fantasy horsepower and a leaderboard quarter of 7.85s no factory will ever sign. It does not exist. It does not care. Slay the Drag King, then come take its crown — win, and this card is yours."},
 {id:"jeskov4e", monster:true, rarity:"Monster", role:"chase", name:"Jesko Absolut V4-E", art:"art/monster-jesko.jpg", years:"2026 concept", engine:"5.0L twin-turbo V8 endurance-hybrid AWD (concept)", hp:1600, tq:1106, zero:1.35, top:315, et:7.42, trap:198, val:4200, story:"The apex chase car: a concept endurance-hybrid Jesko Absolut claiming 0-60 in 1.35s and a 7.42s quarter at 198 mph, with a projected top speed of 315. Pure fantasy — and the one car in the club quicker than the Monster King. It surfaces only on Golden Drops. When the gold day comes, be there."},
 {id:"hazardcrx", monster:true, rarity:"Monster", role:"exhibition", name:"Honda CR-X 'HAZARD'", art:"art/monster-hazard.jpg", years:"Concept build", engine:"Turbo K-series, hood-exit everything (concept)", hp:2000, tq:1400, zero:1.9, top:205, et:8.1, trap:172, val:900, story:"A CR-X with a turbo where its hood used to be, flames for exhaust tips and DANGER: 2000+ HP painted on the door. A special-event monster that rolls into Spec Showdown exhibitions uninvited. Concept build — the real CR-X made about 150 hp and minded its manners."},
 {id:"phantom", monster:true, rarity:"Monster", role:"exhibition", name:"Phantom Strike", art:"art/monster-phantom.jpg", years:"Concept build", engine:"4.0L twin-turbo hybrid V8 (concept)", hp:1350, tq:885, zero:1.8, top:280, et:8.3, trap:168, val:1500, story:"A Palm City custom-build showcase car: stealth aero, hybrid NOS, heat level 5, and a claimed 280+ mph. A concept monster that haunts Spec Showdown exhibitions. No factory ever built it — that is the point of the Monster class."},
 {id:"crxdrag", monster:true, rarity:"Monster", role:"exhibition", name:"Honda CR-X Carbon Drag", art:"art/monster-crx.jpg", years:"Concept build", engine:"Methanol turbo K-series, full carbon shell (concept)", hp:1150, tq:980, zero:2.0, top:198, et:8.4, trap:165, val:750, story:"A full-carbon CR-X drag car caught from behind at the strip — parachute packed, methanol in the tank, one enormous exhaust. A concept exhibition monster. The real CR-X was a 62-mpg commuter; this one commutes to 165 mph traps."},
 {id:"stormarc", monster:true, rarity:"Monster", role:"vault", name:"Stormarc Concept", art:"art/monster-storm.jpg", years:"2026 concept", engine:"Twin-arc plasma hybrid (concept)", hp:1450, tq:1200, zero:1.7, top:260, et:8.0, trap:175, val:1800, story:"An unnamed energy hypercar wreathed in its own lightning — orange fire on one flank, blue plasma on the other. A concept one-off from the Monster Vault. Nobody knows who built it. The club just keeps it charged."},
 {id:"carbonwraith", monster:true, rarity:"Monster", role:"vault", name:"Carbon Wraith Concept", art:"art/monster-wraith.jpg", years:"2026 concept", engine:"Twin-turbo V12 hybrid (concept)", hp:1280, tq:1050, zero:1.9, top:245, et:8.5, trap:162, val:1600, story:"A studio-shot carbon hypercar with red pinstripes and a wing like a guillotine. A concept one-off from the Monster Vault — all menace, no manufacturer."},
 {id:"nightforge", monster:true, rarity:"Monster", role:"vault", name:"Nightforge Concept", art:"art/monster-nightforge.jpg", years:"2026 concept", engine:"Arc-reactor hybrid, unknown origin (concept)", hp:1700, tq:1350, zero:1.6, top:290, et:7.8, trap:180, val:2200, story:"A moonlit sci-fi machine with lightning crawling across its armor and a reactor where a rear hub should be. The strangest concept in the Monster Vault. It only comes out at night, obviously."}
];
'''

if "const MONSTERS" not in io.open("cars.js", encoding="utf-8").read():
    edit("cars.js", [
        ('a feature, not a fault."\n];',
         'a feature, not a fault."\n];' + MONSTERS_BLOCK),
    ])
else:
    print("cars.js already has MONSTERS — skipped")

# ---------------------------------------------------------------- index.html
PURE_ADD = r'''
 function monsterById(id){ for(var i=0;i<MONSTERS.length;i++) if(MONSTERS[i].id===id) return MONSTERS[i]; return null; }
 function anyCar(id){ for(var i=0;i<CARS.length;i++) if(CARS[i].id===id) return CARS[i]; return monsterById(id); }
 function monsterKingCar(){ return monsterById("zr1xv4e"); }
 function mkUnlocked(ks){ return !!(ks&&(ks.weekOf||ks.date)); }
 function mkApplyWin(st,dateStr){ if(st.beaten) return 0; st.beaten=true; st.date=dateStr; return 1; }
 var MK_MUL=0.67; // Monster King tune: he races the endurance map at 67% of his solved launch constant (sim-tuned, diag/test-monsters-v38.js)
 var SD_METRICS=[{k:"hp",low:false},{k:"top",low:false},{k:"zero",low:true}];
 var SD_MONSTER_POOL=["hazardcrx","phantom","crxdrag"];
 function sdIsExhibition(d){ return d%4===3; }
 function sdPairFor(d){
  var mt=SD_METRICS[d%SD_METRICS.length];
  if(sdIsExhibition(d)){
   var m=monsterById(SD_MONSTER_POOL[(Math.floor(d/4)+(d%3))%SD_MONSTER_POOL.length]);
   var rc=CARS[(d*13+7)%CARS.length], g2=0;
   while(rc[mt.k]===m[mt.k]&&g2<60){ rc=CARS[(CARS.indexOf(rc)+1)%CARS.length]; g2++; }
   return [m,rc];
  }
  var a=CARS[(d*11+3)%CARS.length], b=CARS[(d*17+9)%CARS.length], guard=0;
  while((b.id===a.id||b[mt.k]===a[mt.k])&&guard<60){ b=CARS[(CARS.indexOf(b)+1)%CARS.length]; guard++; }
  return [a,b];
 }
 function sdWinnerFor(d){ var pr=sdPairFor(d), mt=SD_METRICS[d%SD_METRICS.length]; return mt.low?(pr[0][mt.k]<pr[1][mt.k]?pr[0]:pr[1]):(pr[0][mt.k]>pr[1][mt.k]?pr[0]:pr[1]); }
'''

MK_STATE_BLOCK = r'''
 var mkState=load("spoolclub_monsterking",{beaten:false,date:""});
 var mkMode=false;
 function renderGarageMonsterKing(){
  var g=document.getElementById("garage"); if(!g) return;
  var old=document.getElementById("monsterking-card"); if(old) old.remove();
  if(!mkState.beaten) return;
  var d=document.createElement("div");
  d.id="monsterking-card";
  d.style.cssText="margin-top:12px;background:#0d1015;border:1px solid #7c4dff;border-radius:12px;padding:12px;text-align:center";
  d.innerHTML='<img src="art/monster-zr1x.jpg" style="width:100%;max-width:340px;border-radius:8px;margin-bottom:8px"><div style="font-weight:800;font-size:16px">\u{1F47B} MONSTER KING SLAIN</div><div style="font-size:12.5px;color:var(--mut)">You outran the Corvette ZR1X V4-E — a 2,000 hp CONCEPT build running its endurance map — and its card joined your garage.'+(mkState.date?'<br>Crowned '+mkState.date:'')+'</div>';
  var anchor=document.getElementById("king-card")||document.getElementById("roadster-card")||document.getElementById("starman-card")||g;
  anchor.parentNode.insertBefore(d,anchor.nextSibling);
 }
 renderGarageMonsterKing();
'''

GOLDEN_MONSTER_IIFE = r'''
 // ===== Golden Monster (v38): on Golden Drop days the Jesko Absolut V4-E surfaces — claim its golden card =====
 (function(){
  var slot=document.getElementById("golden-monster"); if(!slot) return;
  if(!isGolden) return;
  var jm=monsterById("jeskov4e"); if(!jm) return;
  var owned=inGarage("jeskov4e");
  var gh2='<div class="card legendary" style="margin-top:14px;border-color:#7c4dff">';
  gh2+='<img class="cardart" src="art/monster-jesko-detail.jpg" alt="'+esc(jm.name)+' concept dossier">';
  gh2+='<div class="band legendary"><span>\u{1F47B}\u2728 GOLDEN MONSTER</span><span>CONCEPT CLASS</span></div>';
  gh2+='<div class="cbody"><div class="cname">'+esc(jm.name)+'</div><div class="cyears">'+esc(jm.years)+' \u00b7 MONSTER CLASS \u2014 FANTASY BUILD, NOT A FACTORY CAR</div>';
  gh2+='<div class="specs"><div class="spec wide"><span>Engine</span><b>'+esc(jm.engine)+'</b></div><div class="spec"><span>Power</span><b>'+jm.hp+' hp</b></div><div class="spec"><span>Torque</span><b>'+jm.tq+' lb-ft</b></div><div class="spec"><span>0\u201360 mph</span><b>'+jm.zero+' s</b></div><div class="spec"><span>Top speed</span><b>'+jm.top+' mph</b></div></div>';
  gh2+='<p class="story">'+esc(jm.story)+'</p>';
  gh2+='<div class="actions">';
  if(owned) gh2+='<div class="done-note">\u2713 The Golden Monster is in your garage \u2014 \u2728 GOLDEN edition, counts double</div>';
  else gh2+='<button class="btn-collect" id="b-gmonster" style="background:linear-gradient(180deg,#b388ff,#5e35b1);color:#fff">+ CLAIM THE GOLDEN MONSTER \u00b7 +10 COINS</button>';
  gh2+='</div></div></div>';
  slot.innerHTML=gh2;
  var gb=document.getElementById("b-gmonster");
  if(gb) gb.addEventListener("click",function(){ if(inGarage("jeskov4e")) return; garage.push({id:"jeskov4e",day:di,founding:founding,golden:true,monster:true}); save("spoolclub_garage",garage); earn("gmonster",10); playSting(jm,true); });
 })();
'''

MONSTER_VAULT_BLOCK = r'''
 // ===== Monster Vault (v38): concept one-offs, 300 coins each — fantasy builds, never the real roster =====
 (function(){
  var v2=document.getElementById("vault"); if(!v2||typeof MONSTERS==="undefined") return;
  var mv=MONSTERS.filter(function(m){ return m.role==="vault"; });
  if(!mv.length) return;
  var mh='<div style="margin-top:16px"><div style="font-weight:800;font-size:16px">\u{1F47B} THE MONSTER VAULT</div><p style="color:var(--mut);font-size:13.5px;margin:4px 0 10px">Concept one-offs — fantasy builds that never rolled out of any factory. They race in the Monster class at their stated concept numbers and never touch the real roster or its sets.</p><div class="mini-grid">';
  mv.forEach(function(m){
   var own=inGarage(m.id);
   mh+='<div class="mini monster">'+(m.art?'<img src="'+m.art+'" alt="">':'')+'<span class="r monster">MONSTER</span><b>'+esc(m.name)+'</b><span>'+m.hp+' hp \u00b7 '+esc(m.years)+'</span><div class="f" style="color:#b388ff">CONCEPT \u00bc \u2248 '+m.et.toFixed(2)+'s @ '+m.trap+' mph</div>'+(own?'<div class="f" style="color:var(--gold)">\u2713 IN YOUR GARAGE</div>':'<div style="margin-top:9px"><button class="btn-collect mv-btn" data-id="'+m.id+'" style="min-height:44px;font-size:14px;width:100%;background:linear-gradient(180deg,#b388ff,#5e35b1);color:#fff" '+(coins.bal<300?"disabled":"")+'>UNLOCK \u00b7 300 COINS</button></div>')+'</div>';
  });
  mh+='</div></div>';
  v2.insertAdjacentHTML("beforeend",mh);
  document.querySelectorAll(".mv-btn").forEach(function(b){ b.addEventListener("click",function(){
   if(coins.bal<300) return; var mid=b.getAttribute("data-id"); var mc=monsterById(mid); if(!mc||inGarage(mid)) return;
   coins.bal-=300; save("spoolclub_coins",coins); garage.push({id:mid,day:di,monster:true}); save("spoolclub_garage",garage); playSting(mc,false);
  });});
 })();
'''

MK_CARD_BLOCK = r'''   if(mkUnlocked(kingState)&&mkMode){ h+='<div style="text-align:center;font-size:13px;color:#cdb4ff;margin-top:4px">\u{1F47B} MONSTER KING RACE ARMED \u2014 the ZR1X V4-E awaits on its endurance map. Stage it when ready. <button id="mk-exit" style="background:none;border:1px solid #232833;border-radius:8px;color:var(--mut);font-size:12px;padding:4px 10px;cursor:pointer;min-height:30px">back to standard races</button></div>'; }
   else if(mkUnlocked(kingState)&&mkState.beaten){ h+='<div style="text-align:center;font-size:13px;color:#cdb4ff;margin-top:4px">\u{1F47B} MONSTER KING SLAIN \u2014 the ZR1X V4-E concept card is in your garage. Rematches are for pride.</div>'; }
   else if(mkUnlocked(kingState)){ h+='<button id="mk-btn" class="btn-collect" style="width:100%;margin-top:6px;background:linear-gradient(180deg,#b388ff,#5e35b1);color:#fff">\u{1F47B} MONSTER KING \u2014 face the Corvette ZR1X V4-E (CONCEPT) \u00b7 win its card</button>'; }
'''

MK_WIRING = r'''
   var mkb=el("mk-btn"); if(mkb) mkb.addEventListener("click",function(){ clr(); engStop(); kingMode=false; mkMode=true; keepRival=false; phase="idle"; render("\u{1F47B} The Monster King rolls to the line: a Corvette ZR1X V4-E \u2014 a 2,000 hp CONCEPT build that exists only here. He runs the endurance map: detuned to last, elite reaction, no stumbles. Beat him and his card joins your garage. He is beatable \u2014 barely. Bring your best car and a perfect run."); });
   var mkx=el("mk-exit"); if(mkx) mkx.addEventListener("click",function(){ clr(); engStop(); mkMode=false; keepRival=false; phase="idle"; render("Standard races. The Monster King waits beyond the King."); });
'''

MK_FINISH = r'''   if(mkMode){
    if(win){
     var mkFirst=mkApplyWin(mkState,new Date().toISOString().slice(0,10));
     if(mkFirst){ save("spoolclub_monsterking",mkState); if(!inGarage("zr1xv4e")){ garage.push({id:"zr1xv4e",day:di,monster:true}); save("spoolclub_garage",garage); } msg+="<br>\u{1F47B} <b>MONSTER KING SLAIN!</b> The Corvette ZR1X V4-E \u2014 a 2,000 hp concept build \u2014 is beaten, and its card is now in YOUR garage. Race it any time from the car picker."; }
     else msg+="<br>\u{1F47B} The Monster King falls again \u2014 his card is already yours. The crown stays.";
     renderGarageMonsterKing();
     mkMode=false;
    } else {
     msg+="<br><span style='font-size:13px'>\u{1F47B} The Monster King keeps his crown. Nothing lost \u2014 concept kings do not tire. Run it back.</span>";
    }
   }
'''

edit("index.html", [
    # CSS for monster minis / rarity chip
    ('.r.legendary{background:#f5c542;color:#191200}',
     '.r.legendary{background:#f5c542;color:#191200}.r.monster{background:#2a1650;color:#cdb4ff}.mini.monster{border-color:#7c4dff;box-shadow:0 0 14px rgba(124,77,255,.25)}'),
    # body slot for the Golden Monster card
    ('<div id="bonus-slot"></div>',
     '<div id="bonus-slot"></div>\n  <div id="golden-monster"></div>'),
    # pure-logic monster helpers inside the tested markers
    ('// --- end Drag King pure logic ---',
     PURE_ADD + '// --- end Drag King pure logic ---'),
    # monster king state + garage trophy renderer, right before the drag IIFE
    ('renderGarageKing();\n (function(){\n  var db=document.getElementById("drag-body");',
     'renderGarageKing();\n' + MK_STATE_BLOCK + ' (function(){\n  var db=document.getElementById("drag-body");'),
    # Golden Monster slot IIFE after the Saturday bonus IIFE
    (' // ===== Giveaway door (dark until launch',
     GOLDEN_MONSTER_IIFE + '\n // ===== Giveaway door (dark until launch'),
    # Monster Vault appended after the regular vault block
    (' // ===== Drag Strip v4: real cars, real quarter mile, timeslips =====',
     MONSTER_VAULT_BLOCK + '\n // ===== Drag Strip v4: real cars, real quarter mile, timeslips ====='),
    # effZero: monsters always run their stated concept number (no stages, no elite cut)
    ('function effZero(c){ if(c.id==="r35"',
     'function effZero(c){ if(c&&c.monster) return c.zero; if(c.id==="r35"'),
    # monsters cannot go "elite" (their number is already their concept best)
    ('function isElite(id){ return (wins[id]||0)>=3; }',
     'function isElite(id){ return (wins[id]||0)>=3&&!monsterById(id); }'),
    # garage grid: unified lookup + monster styling/badge + no stage buttons for monsters
    ('var c=CARS.filter(function(x){return x.id===e.id;})[0]; if(!c) return;',
     'var c=anyCar(e.id); if(!c) return;'),
    ("""gh+='<div class="mini"'+(e.golden?' style="border-color:var(--gold)"':'')+'>'""",
     """gh+='<div class="mini'+(c.monster?" monster":"")+'"'+(e.golden?' style="border-color:var(--gold)"':'')+'>'"""),
    ("""'</span>'+(e.founding?'<div class="f">★ FOUNDING SEASON</div>':'')""",
     """'</span>'+(c.monster?'<div class="f" style="color:#b388ff">\\u{1F47B} MONSTER CLASS \\u00b7 CONCEPT \u2014 FANTASY SPECS</div>':'')+(e.founding?'<div class="f">★ FOUNDING SEASON</div>':'')"""),
    ("""(modStage(c.id)<3?'<div style="margin-top:9px"><button class="btn-collect mod-btn\"""",
     """(c.monster?'<div class="f" style="color:#b388ff">MONSTER CLASS \u2014 NO STAGES. IT IS ALREADY BEYOND THEM.</div>':(modStage(c.id)<3?'<div style="margin-top:9px"><button class="btn-collect mod-btn\""""),
    ("""'★ FULLY BUILT')+'</div>')+'</div>';""",
     """'★ FULLY BUILT')+'</div>'))+'</div>';"""),
    # garage value counts monsters too
    ('var c=CARS.filter(function(x){return x.id===e.id;})[0]; if(c&&c.val)',
     'var c=anyCar(e.id); if(c&&c.val)'),
    # drag IIFE: unified car lookup
    ('function carById(id){ for(var i=0;i<CARS.length;i++) if(CARS[i].id===id) return CARS[i]; return null; }',
     'function carById(id){ return anyCar(id); }'),
    # pickRival: monster king branch first
    ('if(kingMode){ rival=kingCarOf(); rivalTuned=1; return; }',
     'if(mkMode){ rival=monsterKingCar(); rivalTuned=1; return; }\n   if(kingMode){ rival=kingCarOf(); rivalTuned=1; return; }'),
    # race setup: monster king runs the endurance map
    ('if(kingMode){ R.A0=solveA0(rival.zero,rival.top); R.react=0.10; R.stumbles=[]; }',
     'if(kingMode){ R.A0=solveA0(rival.zero,rival.top); R.react=0.10; R.stumbles=[]; }\n    if(mkMode){ R.A0=solveA0(rival.zero,rival.top)*MK_MUL; R.react=0.10; R.stumbles=[]; } // the Monster King: endurance map — detuned to last, still a monster'),
    # race cards: concept ET labels for monsters, real ET labels untouched for real cars
    (r""" mph<br>Real \u00bc \u2248 '+myETe.toFixed(2)+'s @ '+trapEst(effZero(pick))+' mph'""",
     r""" mph<br>'+(pick.monster?('Concept \u00bc \u2248 '+pick.et.toFixed(2)+'s @ '+pick.trap+' mph'):('Real \u00bc \u2248 '+myETe.toFixed(2)+'s @ '+trapEst(effZero(pick))+' mph'))"""),
    (r""" mph<br>Real \u00bc \u2248 '+rivETe.toFixed(2)+'s @ '+trapEst(rival.zero)+' mph'""",
     r""" mph<br>'+(rival.monster?('Concept \u00bc \u2248 '+rival.et.toFixed(2)+'s @ '+rival.trap+' mph'):('Real \u00bc \u2248 '+rivETe.toFixed(2)+'s @ '+trapEst(rival.zero)+' mph'))"""),
    (r"""(kingMode?"\u{1F451} THE KING \u00b7 ":"\u{1F7E5} ")""",
     r"""(mkMode?"\u{1F47B} MONSTER KING \u00b7 ":(kingMode?"\u{1F451} THE KING \u00b7 ":"\u{1F7E5} "))"""),
    # renderDrag: monster king card under the king card
    ("""   h+='<div style="text-align:center;font-size:12.5px;color:var(--mut);margin-top:10px">'+(ladder.cleared?""",
     MK_CARD_BLOCK + """   h+='<div style="text-align:center;font-size:12.5px;color:var(--mut);margin-top:10px">'+(ladder.cleared?"""),
    # button wiring: king button clears mkMode; monster buttons wired
    ('kb.addEventListener("click",function(){ clr(); engStop(); kingMode=true;',
     'kb.addEventListener("click",function(){ clr(); engStop(); mkMode=false; kingMode=true;'),
    (r'var kx=el("king-exit"); if(kx) kx.addEventListener("click",function(){ clr(); engStop(); kingMode=false; keepRival=false; phase="idle"; render("Standard races. The King keeps his crown \u2014 for now."); });',
     r'var kx=el("king-exit"); if(kx) kx.addEventListener("click",function(){ clr(); engStop(); kingMode=false; keepRival=false; phase="idle"; render("Standard races. The King keeps his crown \u2014 for now."); });' + MK_WIRING),
    # finish block: monster king win/lose handling before the king block
    ('   if(kingMode){\n    if(win){\n     var kpay=kingApplyWin',
     MK_FINISH + '   if(kingMode){\n    if(win){\n     var kpay=kingApplyWin'),
    # Showdown: shared pairing helper + exhibition banner + monster tag on options
    ('  var a=CARS[(di*11+3)%CARS.length], b=CARS[(di*17+9)%CARS.length], guard=0;\n  while((b.id===a.id||b[mt.k]===a[mt.k])&&guard<60){ b=CARS[(CARS.indexOf(b)+1)%CARS.length]; guard++; }\n  var winner=mt.low?(a[mt.k]<b[mt.k]?a:b):(a[mt.k]>b[mt.k]?a:b);',
     '  var pr=sdPairFor(di); var a=pr[0], b=pr[1];\n  var winner=sdWinnerFor(di);\n  var exh=!!(a.monster||b.monster);'),
    ("""  var h='<p style="font-weight:700;font-size:16.5px;margin-bottom:10px">'+mt.label+'</p><div class="opts">';""",
     """  var h=(exh?'<div style="text-align:center;font-weight:800;font-size:13px;color:#cdb4ff;border:1px solid #7c4dff;border-radius:10px;padding:7px;margin-bottom:10px">\\u{1F47B} EXHIBITION \u2014 MONSTER CLASS \\u00b7 CONCEPT BUILDS (fantasy specs, not factory cars)</div>':'')+'<p style="font-weight:700;font-size:16.5px;margin-bottom:10px">'+mt.label+'</p><div class="opts">';"""),
    ("""'>'+esc(c.name)+(played?(" — "+c[mt.k]+mt.unit):"")+'</button>'; });""",
     """'>'+(c.monster?"\\u{1F47B} ":"")+esc(c.name)+(played?(" — "+c[mt.k]+mt.unit):"")+'</button>'; });"""),
    # Yesterday recap: same shared helpers, no duplicated pairing math
    ('   var sa=CARS[(ydi*11+3)%CARS.length], sb2=CARS[(ydi*17+9)%CARS.length], gd=0;\n   while((sb2.id===sa.id||sb2[MT.k]===sa[MT.k])&&gd<60){ sb2=CARS[(CARS.indexOf(sb2)+1)%CARS.length]; gd++; }\n   var sw2=MT.low?(sa[MT.k]<sb2[MT.k]?sa:sb2):(sa[MT.k]>sb2[MT.k]?sa:sb2);',
     '   var sw2=sdWinnerFor(ydi);'),
    # Record book: monster bests count too
    ('var c=CARS.filter(function(x){ return x.id===id; })[0];',
     'var c=anyCar(id);'),
])

# ---------------------------------------------------------------- sw.js + v6 test pin
edit("sw.js", [("spoolclub-v37", "spoolclub-v38")])
edit("diag/test-drag-v6.js", [("spoolclub-v37", "spoolclub-v38"), ("SW bumped to v37", "SW bumped to v38")])
print("ALL PATCHES APPLIED")
