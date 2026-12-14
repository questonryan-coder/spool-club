import pathlib
p=pathlib.Path('index.html'); s=p.read_text()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=n, a[:120]
    s=s.replace(a,b,n)

# --- state vars ---
rep('var shiftGrades=[], launchSmokeAmt=0.5, prevBestET=null, cvBurnoutUntil=0;',
    'var shiftGrades=[], launchSmokeAmt=0.5, prevBestET=null, cvBurnoutUntil=0;\n  var burnHeat=45, burnGrade="", burnBonus=0, curPct=0, maxStreak=0, foulWarned=false;')

# --- helpers after launchZone ---
anchor='  function shiftPointOff(c)'
helpers='''  // ===== v123 control upgrade: burnout heat, per-class nitrous window, class meter =====
  function clsOf(c){ return c.cls||(c.bike?"bike":(c.kart?"kart":"car")); }
  function burnLabel(c){ var k=clsOf(c); return k==="hover"?"LIFT CHARGE":k==="boat"?"PROP SPOOL":k==="train"?"TRACTION CHARGE":k==="rocket"?"THRUST SPOOL":k==="chariot"?"ENGINE SYNC":"TIRE HEAT"; }
  function burnGradeOf(h){ if(h>95) return ["SMOKE-OUT",-0.06]; if(h>=65&&h<=88) return ["HOT & STICKY",0.04]; if(h>=50) return ["WARM",0.015]; return ["COLD",0]; }
  function nosWindow(c,g){ var k=clsOf(c); var off={car:0,bike:14,kart:-16,topfuel:-20,rocket:18,hover:4,chariot:10,rig:16,legend:-6,truck:-10,formula:-8,boat:12,train:20,absurd:-12}[k]||0;
   var w={car:16,bike:11,kart:18,topfuel:12,rocket:10,hover:20,chariot:11,rig:14,legend:15,truck:16,formula:13,boat:13,train:10,absurd:18}[k]||16;
   var z=shiftZone(c,g), ctr=Math.max(18,Math.min(92,(z[0]+z[1])/2+off)); return [Math.round(ctr-w/2),Math.round(ctr+w/2)]; }
  function isPractice(){ return distKey!=="4"||p2Mode==="ghost"||shareMode; }
  function meterSet(label,pct,zone,val,color){ var f=el("ctrl-fill"),z=el("ctrl-zone"),l=el("ctrl-label"),v=el("ctrl-val"); if(!f) return;
   f.style.width=Math.max(0,Math.min(100,pct))+"%"; if(color) f.style.background=color;
   if(z){ if(zone){ z.style.display="block"; z.style.left=zone[0]+"%"; z.style.width=Math.max(2,zone[1]-zone[0])+"%"; } else z.style.display="none"; }
   if(l&&l.textContent!==label) l.textContent=label; if(v&&v.textContent!==val) v.textContent=val; }
  function classMeter(){
   if(phase==="burnout"){ meterSet("🔥 "+burnLabel(pick)+" — TAP to heat, land in the green",burnHeat,[65,88],Math.round(burnHeat)+"%",burnHeat>95?"#e5484d":"linear-gradient(90deg,#f58a23,#f5c542)"); return; }
   if(phase==="tree1"||phase==="tree2"||phase==="tree3"||phase==="greenwait"){ var z=launchZone(pick); var k=clsOf(pick);
    var lab=k==="bike"?"🏍️ WHEELIE ANGLE":k==="chariot"?"🐎 CABLE SWAY":k==="hover"?"🛸 HOVER LIFT":k==="rig"?"🏜️ RIG MOMENTUM":k==="kart"?"🏎️ KART GRIP":k==="boat"?"🚤 PLANING TRIM":k==="train"?"🚄 TRACTION":"🎯 LAUNCH REVS";
    meterSet(lab+" — hold needle in green"+(burnGrade?" · burnout: "+burnGrade:""),needle,z,Math.round(needle)+"%","linear-gradient(90deg,#2e7cf6,#37d67a)"); return; }
   if(phase==="racing"&&P){ var nz=nosUsed?null:nosWindow(pick,gear);
    if(shiftStreak>=2){ meterSet("✨ PERFECT-SHIFT STREAK ×"+shiftStreak+" — chain bonus live, miss breaks it",Math.min(100,shiftStreak*20),null,"×"+shiftStreak,"linear-gradient(90deg,#37d67a,#f5c542)"); return; }
    if(nz){ var inW=curPct>=nz[0]&&curPct<=nz[1]; meterSet("🔥 NITROUS WINDOW ("+clsOf(pick)+") — fire in the orange"+(inW?" · NOW!":""),curPct,nz,inW?"FIRE!":Math.round(curPct)+"%","linear-gradient(90deg,#ff9d5c,#d63a3a)"); return; }
    meterSet("🏁 TOP END — ride it out",Math.min(100,P.v*2.23694/3),null,Math.round(P.v*2.23694)+" mph","#5db1ff"); return; }
   meterSet("🎛️ CONTROLS — burnout taps · launch needle · shift streaks · nitrous window",0,null,"","#2a3038");
  }
'''
rep(anchor, helpers+anchor)

# --- meter HTML after rpm label ---
rep("""   h+='<div id="drag-msg\"""",
    """   h+='<div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:var(--mut);margin-bottom:3px"><span id="ctrl-label">🎛️ CONTROLS</span><span id="ctrl-val"></span></div>';
   h+='<div style="position:relative;height:14px;background:#0d1015;border:1px solid #232833;border-radius:8px;overflow:hidden;margin-bottom:10px"><div id="ctrl-zone" style="position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,rgba(245,197,66,.65) 0 6px,rgba(245,197,66,.2) 6px 12px);display:none"></div><div id="ctrl-fill" style="height:100%;width:0%;background:#2a3038;transition:width .08s linear"></div></div>';
   h+='<div id="drag-msg\"""")

# nos zone marker on rpm bar: add element inside bar container
rep("""<div id="drag-rpm" style="height:100%;width:0%;background:linear-gradient(90deg,#2e7cf6,#37d67a,#f5c542,#e5484d)"></div></div>';""",
    """<div id="drag-rpm" style="height:100%;width:0%;background:linear-gradient(90deg,#2e7cf6,#37d67a,#f5c542,#e5484d)"></div><div id="nos-zone" style="position:absolute;top:0;bottom:0;border-left:2px solid #ff9d5c;border-right:2px solid #ff9d5c;background:rgba(255,157,92,.18);display:none"></div></div>';""")

# --- oscLoop: heat decay + meter ---
rep('''   setShiftFlash(phase!=="burnout"&&needle>=lz2[0]&&needle<=lz2[1]);
   raf=requestAnimationFrame(oscLoop);''',
    '''   setShiftFlash(phase!=="burnout"&&needle>=lz2[0]&&needle<=lz2[1]);
   if(phase==="burnout") burnHeat=Math.max(30,burnHeat-0.14);
   classMeter();
   raf=requestAnimationFrame(oscLoop);''')

# --- raceLoop pct + nos hot + meter ---
rep('''    var pct=Math.min(100,(t-sweepSim)/dur*100);
    setRpm(pct);''',
    '''    var pct=Math.min(100,(t-sweepSim)/dur*100); curPct=pct;
    setRpm(pct);''')
rep('''setShiftFlash(pct>=zNow[0]&&pct<=zNow[1]); var nb3=el("nos-btn"); if(nb3&&nb3.style.display!=="none") nb3.className="btn-collect"+((pct>=zNow[0]&&pct<=zNow[1])?" zonehot":"");''',
    '''setShiftFlash(pct>=zNow[0]&&pct<=zNow[1]); var nw=nosWindow(pick,gear); var nb3=el("nos-btn"); if(nb3&&nb3.style.display!=="none") nb3.className="btn-collect"+((pct>=nw[0]&&pct<=nw[1])?" zonehot":"");
    var nze=el("nos-zone"); if(nze){ if(nosUsed) nze.style.display="none"; else { nze.style.display="block"; nze.style.left=nw[0]+"%"; nze.style.width=(nw[1]-nw[0])+"%"; } }''')
rep('''   if(P&&P.launched&&gear>=shiftsFor(pick)){ engSet(Math.min(100,50+P.v*0.5)); setShiftFlash(false); }''',
    '''   if(P&&P.launched&&gear>=shiftsFor(pick)){ engSet(Math.min(100,50+P.v*0.5)); setShiftFlash(false); }
   classMeter();''')

# --- shift streak chain bonus stronger + maxStreak ---
rep('P.dragF=1.18+Math.min(0.08,(shiftStreak-1)*0.04); P.dragTill=simT+0.4;',
    'maxStreak=Math.max(maxStreak,shiftStreak); P.dragF=1.18+Math.min(0.12,(shiftStreak-1)*0.04); P.dragTill=simT+0.4+Math.min(0.25,(shiftStreak-1)*0.06);')

# --- nos handler uses nosWindow, perfect center ---
rep('''    var z=shiftZone(pick,gear); var m=el("drag-msg");''',
    '''    var z=nosWindow(pick,gear); var m=el("drag-msg"); var zc2=(z[0]+z[1])/2, nosPerfect=Math.abs(pct-zc2)<=3;''')
rep('P.boostF=(pick.hyper?1.55:(pick.jump?1.45:1.35))+nt*0.03;',
    'P.boostF=(pick.hyper?1.55:(pick.jump?1.45:1.35))+nt*0.03+(nosPerfect?0.03:0);')
rep('nosNote=pick.hyper?"HYPERTHRUST: full burn":(pick.jump?"TURBO BOOST JUMP!":"Nitrous: clean burn"); dragPop("\\u{1F525} CLEAN BURN!","#7cc4ff"); if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 clean burn! It surges.";',
    'nosNote=pick.hyper?"HYPERTHRUST: full burn":(pick.jump?"TURBO BOOST JUMP!":(nosPerfect?"Nitrous: PERFECT window":"Nitrous: clean burn")); dragPop(nosPerfect?"\\u{1F525} PERFECT WINDOW!":"\\u{1F525} CLEAN BURN!","#7cc4ff"); if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 "+(nosPerfect?"dead center of the window!":"clean burn!")+" It surges.";')
rep('Hit it inside the green shift zone for a clean burn.',
    'Hit it inside the orange nitrous window for a clean burn.')

# nos button label
rep('NITROUS \\u2014 one shot, hit it in the shift zone','NITROUS \\u2014 one shot, fire in the orange window')

# --- onTap staging reset + burnout tap + timers ---
rep('clr(); gear=0; shiftStreak=0; shiftGrades=[]; reactMs=-1; nosUsed=false; nosNote=""; needle=30;',
    'clr(); gear=0; shiftStreak=0; maxStreak=0; shiftGrades=[]; reactMs=-1; nosUsed=false; nosNote=""; burnHeat=45; burnGrade=""; burnBonus=0; foulWarned=false; curPct=0; needle=30;')
rep('render("\\u{1F525} BURNOUT \\u2014 heating the tires\\u2026 then pre-stage, stage, and launch on GREEN.");',
    'render("\\u{1F525} BURNOUT \\u2014 TAP the button to heat it into the green (65\\u201388%). Overcook past 95% and you smoke out. Then launch on GREEN.");')
rep('el("drag-btn").textContent="BURNOUT\\u2026";','el("drag-btn").textContent="\\u{1F525} TAP! HEAT IT";')
# burnout end grade + timer shifts
rep('''timers.push(setTimeout(function(){ if(phase!=="burnout") return; phase="tree1";''',
    '''timers.push(setTimeout(function(){ if(phase!=="burnout") return; phase="tree1"; var bg=burnGradeOf(burnHeat); burnGrade=bg[0]; burnBonus=bg[1]; dragPop("🔥 "+burnGrade+(burnBonus>0?" +GRIP":burnBonus<0?" −GRIP":""),burnBonus>0?"#37d67a":burnBonus<0?"#ff5d5d":"#f5c542");''')
for a,b in [('},1150));','},1900));'),('},1550));','},2300));'),('},2150));','},2850));'),('},2650));','},3350));'),('},3150));','},3850));'),('},3650+Math.random()*400));','},4350+Math.random()*400));')]:
    rep(a,b)
rep('''   if(phase==="burnout"){ return; } // ritual beat: no foul for tapping through the burnout''',
    '''   if(phase==="burnout"){ burnHeat=Math.min(110,burnHeat+9); buzz(12); addTrauma(0.06); classMeter(); return; }''')

# --- false start practice forgiving ---
rep('''   if(phase==="tree1"||phase==="tree2"||phase==="tree3"||phase==="greenwait"&&greenAt===0){
    clr(); engStop(); phase="foul";''',
    '''   if(phase==="tree1"||phase==="tree2"||phase==="tree3"||phase==="greenwait"&&greenAt===0){
    if(isPractice()){ if(!foulWarned){ foulWarned=true; dragPop("⚠️ PRACTICE — wait for green","#f5c542"); var fm=el("drag-msg"); if(fm) fm.innerHTML="⚠️ False start forgiven in practice — in ladder races that is a red-light foul. Wait for GREEN."; buzz([30,40,30]); } return; }
    clr(); engStop(); phase="foul";''')

# --- launch applies burnBonus ---
rep('P.dragF=launchF+(-myTune[1])*0.008;',
    'P.dragF=launchF+burnBonus+(-myTune[1])*0.008;')
rep('var m=el("drag-msg"); if(m) m.innerHTML=launchNote+" \\u2014 GO!";',
    'var m=el("drag-msg"); if(m) m.innerHTML=launchNote+(burnGrade?" · burnout "+burnGrade:"")+" \\u2014 GO!";')

# slip: streak + burnout in costs/clean line
rep("""if(nosNote.indexOf("rough")>=0) costs.push("the rough nitrous burn");""",
    """if(nosNote.indexOf("rough")>=0) costs.push("the rough nitrous burn");
   if(burnGrade==="SMOKE-OUT") costs.push("the smoked-out burnout");""")

p.write_text(s); print("patched ok")
