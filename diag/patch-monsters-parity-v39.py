#!/usr/bin/env python3
# Monster Parity Pass v39 — raise the v38 Monster tier to the same quality
# standard as the 48 real twin-turbo cars (Queston, Dec 9 00:51 MST).
# Closes: (1) progression parity — MONSTER STAGES (Endurance Map tunes, same
# spoolclub_mods key/costs as real Stages) + APEX elite-equivalent (3 drag
# wins, same spoolclub_wins key); displayed concept ET tunes with the maps.
# The drag solveA0 ceiling rises 30 -> 34 so sub-1.35 concept launches are
# expressible at all (v38 physics saturates at A0=30); proven inert for every
# real car (quickest solves at 17.7) and for the boss (1.42 solves at 28.8).
# (2) collection parity — MONSTER set row with owned/total + the same +100
# completion bonus (spoolclub_setbonus["monster"]), garage-head counts 6
# sets, dossier access for owned monsters. (3) records/audio parity — APEX
# tags in picker + Record Book + finish note (best slips already generic),
# deeper monster engine profile in the Drag Strip v6 synth (gearRev branch
# + ENG_DEEP continuous engine). (4) Pit Crew services monsters too.
# The 48 real cars, SETS and every real-car system are untouched; monster
# raw data in cars.js is untouched (tuning happens at runtime via effZero/
# effET, exactly like real-car Stages). ZERO new localStorage keys.
# Run from repo root: python3 diag/patch-monsters-parity-v39.py
import io, sys

IDX = "index.html"
SW = "sw.js"
TD6 = "diag/test-drag-v6.js"
TM38 = "diag/test-monsters-v38.js"

def sub(path, old, new, count=1):
    s = io.open(path, encoding="utf-8").read()
    n = s.count(old)
    if n != count:
        print("ANCHOR FAIL %s: count=%d expected=%d :: %r" % (path, n, count, old[:90]))
        sys.exit(1)
    io.open(path, "w", encoding="utf-8").write(s.replace(old, new))
    print("ok:", old[:70].replace("\n", " "))

# ---------------------------------------------------------------- E1 stages
sub(IDX,
""" var STAGE_NAMES=["Intake & Tune","Bigger Turbos","Sticky Tires & Lightweight"];
 var STAGE_COST=[30,60,120];
 var STAGE_CUT=[0,0.15,0.40,0.75];
 function modStage(id){ return (mods||{})[id]||0; }
 var wins=load("spoolclub_wins",{}); function isElite(id){ return (wins[id]||0)>=3&&!monsterById(id); }
 function effZero(c){ if(c&&c.monster) return c.zero;""",
""" var STAGE_NAMES=["Intake & Tune","Bigger Turbos","Sticky Tires & Lightweight"];
 var MSTAGE_NAMES=["Endurance Map I \\u2014 Hot Tune","Endurance Map II \\u2014 Full Boost","Endurance Map III \\u2014 Unrestricted"];
 var STAGE_COST=[30,60,120];
 var STAGE_CUT=[0,0.15,0.40,0.75];
 var MSTAGE_CUT=[0,0.04,0.10,0.18];
 var MSTAGE_ET_CUT=[0,0.15,0.38,0.65];
 function modStage(id){ return (mods||{})[id]||0; }
 var wins=load("spoolclub_wins",{}); function isElite(id){ return (wins[id]||0)>=3&&!monsterById(id); }
 function isApex(id){ return !!monsterById(id)&&(wins[id]||0)>=3; }
 function effZero(c){ if(c&&c.monster){ var mz=Math.max(1.0,Math.round((c.zero-MSTAGE_CUT[modStage(c.id)])*100)/100); if(isApex(c.id)) mz=Math.max(1.0,Math.round((mz-0.03)*100)/100); return mz; }""")

sub(IDX,
"""function solveA0(zero,top){ var lo=2,hi=30,mid=10;""",
"""function solveA0(zero,top){ var lo=2,hi=34,mid=10;""")

sub(IDX,
""" function stageName(c,st){ return (c.id==="r35"&&st===2)?"ALPHA BUILD":STAGE_NAMES[st]; }""",
""" function effET(c){ if(!c||!c.monster) return null; return Math.round((c.et-MSTAGE_ET_CUT[modStage(c.id)])*100)/100; }
 function stageName(c,st){ if(c&&c.monster) return MSTAGE_NAMES[st]; return (c.id==="r35"&&st===2)?"ALPHA BUILD":STAGE_NAMES[st]; }""")

# ------------------------------------------------- E2..E8 garage presentation
sub(IDX,
"""'<div class="mini'+(c.monster?" monster":"")+'"\'""",
"""'<div class="mini'+(c.monster?" monster":"")+'"'+(c.monster?' data-mid="'+c.id+'"':'')""")

sub(IDX,
"""(isElite(c.id)?'<div class="f" style="color:var(--gold)">\u2b50 ELITE \u00b7 DIALED IN \u00b7 +5% VALUE</div>':'')""",
"""(isElite(c.id)?'<div class="f" style="color:var(--gold)">\u2b50 ELITE \u00b7 DIALED IN \u00b7 +5% VALUE</div>':'')+(isApex(c.id)?'<div class="f" style="color:#cdb4ff">\U0001f47b\u2b50 APEX \u00b7 FULLY UNLEASHED \u00b7 +5% VALUE</div>':'')""")

sub(IDX,
"""\u2699 STAGE '+modStage(c.id)+' \u00b7 0\u201360 '""",
"""\u2699 '+(c.monster?'ENDURANCE MAP ':'STAGE ')+modStage(c.id)+' \u00b7 0\u201360 '""")

sub(IDX,
"""(c.monster?'<div class="f" style="color:#b388ff">MONSTER CLASS \u2014 NO STAGES. IT IS ALREADY BEYOND THEM.</div>':(modStage(c.id)<3?""",
"""(modStage(c.id)<3?""")

sub(IDX,
"""data-id="'+c.id+'" style="min-height:44px;font-size:13.5px;width:100%" '""",
"""data-id="'+c.id+'" style="min-height:44px;font-size:13.5px;width:100%'+(c.monster?';background:linear-gradient(180deg,#b388ff,#5e35b1);color:#fff':'')+'" '""")

sub(IDX,
"""\u2699 STAGE '+(modStage(c.id)+1)+' \u00b7 '""",
"""\u2699 '+(c.monster?'MAP ':'STAGE ')+(modStage(c.id)+1)+' \u00b7 '""")

sub(IDX,
"""(isAlpha(c)?'\U0001f451 ALPHA BUILD \u2014 FASTEST ON THE STRIP':'\u2605 FULLY BUILT')+'</div>'))+'</div>';""",
"""(isAlpha(c)?'\U0001f451 ALPHA BUILD \u2014 FASTEST ON THE STRIP':(c.monster?'\U0001f47b FULLY UNLEASHED \u2014 NOTHING LEFT ON THE TABLE':'\u2605 FULLY BUILT'))+'</div>')+'</div>';""")

sub(IDX, r"""\u{1F47B} MONSTER CLASS \u00b7 CONCEPT """ + "\u2014" + r""" FANTASY SPECS</div>""",
         r"""\u{1F47B} MONSTER CLASS \u00b7 CONCEPT """ + "\u2014" + r""" FANTASY SPECS \u00b7 TAP CARD FOR DOSSIER</div>""")

sub(IDX,
"""total+=c.val*(e.golden?2:1)*(1+0.15*modStage(c.id))*(isElite(c.id)?1.05:1);""",
"""total+=c.val*(e.golden?2:1)*(1+0.15*modStage(c.id))*((isElite(c.id)||isApex(c.id))?1.05:1);""")

# -------------------------------------------- E9/E10 collection (monster set)
sub(IDX,
"""setsDone:0)+' of '+Object.keys(SETS).length+'.""",
"""setsDone:0)+' of '+(Object.keys(SETS).length+1)+'.""")

sub(IDX,
""" document.getElementById("sets").innerHTML=sh;""",
""" var mAll=MONSTERS.length, mGot=MONSTERS.filter(function(m){return inGarage(m.id);}).length, mDone=(mGot===mAll);
 if(mDone){ setsDone++; if(!setBonus["monster"]){ setBonus["monster"]=true; save("spoolclub_setbonus",setBonus); coins.bal+=100; save("spoolclub_coins",coins); var scm=document.getElementById("st-coins"); if(scm) scm.textContent=coins.bal; } }
 sh+='<div class="setrow"><div class="top"><b>\U0001f47b Monster Class <span style="color:var(--mut);font-weight:600">\u00b7 CONCEPT BUILDS</span>'+(mDone?' <span style="color:var(--gold)">\u2605 COMPLETE \u00b7 +100 COINS</span>':'')+'</b><span>'+mGot+' / '+mAll+'</span></div><div class="bar"><i style="width:'+Math.round(mGot/mAll*100)+'%;'+(mDone?'background:linear-gradient(90deg,#8a6d1f,#f5c542)':'background:linear-gradient(90deg,#5e35b1,#b388ff)')+'"></i></div><div style="font-size:12px;color:var(--mut);margin-top:4px">Fantasy builds that never rolled out of any factory \u2014 the King, the golden chase, the exhibitions and the Vault trio. Counted apart from the five real sets, completed exactly the same way.</div></div>';
 document.getElementById("sets").innerHTML=sh;""")

# ------------------------------------------------------- E11/E12 the dossier
sub(IDX,
"""<div id="garage"></div>""",
"""<div id="garage"></div>
  <div id="monster-dossier"></div>""")

sub(IDX,
"""     coins.bal-=STAGE_COST[st]; save("spoolclub_coins",coins); mods[id]=st+1; save("spoolclub_mods",mods); try{ coinSound(); }catch(e){} location.reload();
   });});""",
"""     coins.bal-=STAGE_COST[st]; save("spoolclub_coins",coins); mods[id]=st+1; save("spoolclub_mods",mods); try{ coinSound(); }catch(e){} location.reload();
   });});
   document.querySelectorAll(".mini.monster[data-mid]").forEach(function(mn){ mn.style.cursor="pointer"; mn.title="Open the concept dossier"; mn.addEventListener("click",function(ev){ if(ev.target&&ev.target.tagName==="BUTTON") return; renderMonsterDossier(mn.getAttribute("data-mid")); }); });""")

sub(IDX,
""" // vault: missed past drops can be recovered for 50 coins (no founding stamp \u2014 that window closed)""",
""" // Monster dossier (v39 parity): an owned monster opens its full concept card \u2014
 // spec-sheet art where it exists, full specs, story, build state and best slip.
 function renderMonsterDossier(id){
  var slot=document.getElementById("monster-dossier"); if(!slot) return;
  var m=monsterById(id); if(!m){ slot.innerHTML=""; return; }
  var det=(id==="zr1xv4e")?"art/monster-zr1x-detail.jpg":((id==="jeskov4e")?"art/monster-jesko-detail.jpg":null);
  var st=modStage(id);
  var h='<div class="card" style="margin-top:14px;border:1px solid #7c4dff">';
  h+='<img class="cardart" src="'+(det||m.art)+'" alt="'+esc(m.name)+' concept dossier">';
  h+='<div class="band" style="background:linear-gradient(90deg,#311b92,#7c4dff)"><span>\U0001f47b MONSTER DOSSIER</span><span>CONCEPT CLASS</span></div>';
  h+='<div class="cbody"><div class="cname">'+esc(m.name)+'</div><div class="cyears">'+esc(m.years)+' \u00b7 MONSTER CLASS \u2014 FANTASY BUILD, NOT A FACTORY CAR</div>';
  h+='<div class="specs"><div class="spec wide"><span>Engine</span><b>'+esc(m.engine)+'</b></div><div class="spec"><span>Power</span><b>'+m.hp+' hp</b></div><div class="spec"><span>Torque</span><b>'+m.tq+' lb-ft</b></div><div class="spec"><span>0\u201360 mph</span><b>'+effZero(m).toFixed(2)+' s'+(st?' \u00b7 Map '+st:'')+'</b></div><div class="spec"><span>Top speed</span><b>'+m.top+' mph</b></div><div class="spec"><span>Concept \u00bc</span><b>'+effET(m).toFixed(2)+'s @ '+m.trap+' mph</b></div><div class="spec"><span>Status</span><b>'+(isApex(id)?'\U0001f47b\u2b50 APEX':(st>=3?'\U0001f47b Fully Unleashed':(st?'Endurance Map '+st:'Stock Concept')))+'</b></div></div>';
  h+='<p class="story">'+esc(m.story)+'</p>';
  if(typeof bestET!=="undefined"&&bestET[id]) h+='<div class="done-note">\U0001f3c1 Your best slip in this monster: '+bestET[id].toFixed(2)+'s'+(bestMPH[id]?' @ '+Math.round(bestMPH[id])+' mph':'')+'</div>';
  h+='<div class="actions"><button class="btn-pass" id="mdoss-close" style="flex:1">Close dossier</button></div></div></div>';
  slot.innerHTML=h;
  var cb=document.getElementById("mdoss-close"); if(cb) cb.addEventListener("click",function(){ slot.innerHTML=""; });
  try{ slot.scrollIntoView({behavior:"smooth",block:"nearest"}); }catch(e){}
 }

 // vault: missed past drops can be recovered for 50 coins (no founding stamp \u2014 that window closed)""")

# ------------------------------------------------------------ E13 pit parity
sub(IDX,
"""function carOf(id){ for(var i=0;i<CARS.length;i++) if(CARS[i].id===id) return CARS[i]; return null; }""",
"""function carOf(id){ return anyCar(id); }""")

print("part 1 done")

# ------------------------------------- E14..E17 drag picker / cards / records
sub(IDX, r"""(modStage(c.id)?' \u00b7 STG '+modStage(c.id):'')""",
         r"""(modStage(c.id)?(c.monster?' \u00b7 MAP '+modStage(c.id):' \u00b7 STG '+modStage(c.id)):'')""")

sub(IDX, r"""(isElite(c.id)?' \u00b7 \u2B50 ELITE':'')""",
         r"""((isElite(c.id)||isApex(c.id))?' \u00b7 '+(c.monster?'\u{1F47B} APEX':'\u2B50 ELITE'):'')""")

sub(IDX, """pick.et.toFixed(2)""", """effET(pick).toFixed(2)""")

sub(IDX, r"""eliteNote = wins[pick.id]===3 ? "<br>\u2B50 <b>ELITE!</b> "+esc(pick.name)+" now has 3 drag wins \u2014 dialed in for good: quicker 0\u201360, +5% garage value." : (isElite(pick.id)?"<br>\u2B50 Elite win \u2014 "+wins[pick.id]+" career drag wins in this car.":"");""",
         r"""eliteNote = wins[pick.id]===3 ? (pick.monster?"<br>\u{1F47B}\u2B50 <b>APEX!</b> "+esc(pick.name)+" now has 3 drag wins \u2014 fully unleashed for good: quicker concept 0\u201360, +5% garage value.":"<br>\u2B50 <b>ELITE!</b> "+esc(pick.name)+" now has 3 drag wins \u2014 dialed in for good: quicker 0\u201360, +5% garage value.") : (isElite(pick.id)?"<br>\u2B50 Elite win \u2014 "+wins[pick.id]+" career drag wins in this car.":(isApex(pick.id)?"<br>\u{1F47B}\u2B50 Apex win \u2014 "+wins[pick.id]+" career drag wins in this monster.":""));""")

sub(IDX, r"""(isElite(r.c.id)?' \u2B50 ELITE':'')""",
         r"""((isElite(r.c.id)||isApex(r.c.id))?' '+(r.c.monster?'\u{1F47B} APEX':'\u2B50 ELITE'):'')""")

sub(IDX, """'+m.et.toFixed(2)+'""", """'+effET(m).toFixed(2)+'""")

# ------------------------------------------------------------- E18/E19 audio
sub(IDX,
"""  function gearRev(dur){
   try{
    tone(240+pick.hp*0.35, 720+pick.hp*0.85, Math.max(0.3,dur*0.96), "sawtooth", 0.026);""",
"""  function gearRev(dur){
   try{
    if(pick&&pick.monster){ tone(105+pick.hp*0.06, 300+pick.hp*0.16, Math.max(0.34,dur*0.98), "sawtooth", 0.042); tone(52+pick.hp*0.03, 128+pick.hp*0.07, Math.max(0.34,dur*0.98), "square", 0.03, 0.02); tone(420+pick.hp*0.2, 1100, Math.max(0.3,dur*0.9), "sine", 0.012, 0.05); return; }
    tone(240+pick.hp*0.35, 720+pick.hp*0.85, Math.max(0.3,dur*0.96), "sawtooth", 0.026);""")

sub(IDX,
"""var engOsc=null, engOsc2=null, engGain=null, engLast=-1;""",
"""var engOsc=null, engOsc2=null, engGain=null, engLast=-1, ENG_DEEP=false;""")

sub(IDX, """flt.frequency.value=900""", """flt.frequency.value=ENG_DEEP?420:900""")

sub(IDX,
"""engOsc.frequency.setTargetAtTime(60+p*2.6,t,0.03); engOsc2.frequency.setTargetAtTime(30+p*1.3,t,0.03);""",
"""if(ENG_DEEP){ engOsc.frequency.setTargetAtTime(32+p*1.45,t,0.03); engOsc2.frequency.setTargetAtTime(16+p*0.72,t,0.03); } else { engOsc.frequency.setTargetAtTime(60+p*2.6,t,0.03); engOsc2.frequency.setTargetAtTime(30+p*1.3,t,0.03); }""")

sub(IDX, """phase="tree1"; engInit();""", """phase="tree1"; ENG_DEEP=!!(pick&&pick.monster); engInit();""")

# ------------------------------------------------------------- SW + test pins
sub(SW, "const CACHE = 'spoolclub-v38';", "const CACHE = 'spoolclub-v39';")
sub(TD6, """check("engine: created from the STAGE tap", html.includes('phase="tree1"; engInit();'));""",
         """check("engine: created from the STAGE tap", html.includes('phase="tree1"; ENG_DEEP=!!(pick&&pick.monster); engInit();'));""")
sub(TD6, 'check("SW bumped to v38", sw.includes("spoolclub-v38"));',
         'check("SW bumped to v39", sw.includes("spoolclub-v39"));')
sub(TM38, 'check("SW bumped to v38", sw.includes("spoolclub-v38"));',
          'check("SW bumped to v39", sw.includes("spoolclub-v39"));')
sub(TM38, """check("effZero guard: monsters always run their stated concept number", html.includes("if(c&&c.monster) return c.zero;"));""",
          """check("monster concept data unchanged in cars.js (parity tunes at runtime)", monsterById("jeskov4e").zero === 1.35 && monsterById("zr1xv4e").zero === 1.42 && monsterById("zr1xv4e").et === 7.85);""")
sub(TM38, """check("no stage buttons for monsters", html.includes("NO STAGES. IT IS ALREADY BEYOND THEM."));""",
          """check("v38 NO STAGES shortcut removed by the parity pass", !html.includes("NO STAGES. IT IS ALREADY BEYOND THEM."));""")

print("patch-monsters-parity-v39: all anchors applied")
