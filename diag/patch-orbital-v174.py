#!/usr/bin/env python3
"""v174 Orbital Catch: SHIFT+NITROUS chord quest, all devices."""
import re, sys
def patch(path, pairs):
    s=open(path).read()
    for old,new in pairs:
        if old not in s:
            print("MISS in",path,":",old[:120]); sys.exit(1)
        s=s.replace(old,new,1)
    open(path,"w").write(s)

# ---- cars.js: secret drivable Roadster 2.0 (excluded from sets/shop/drops) ----
patch("cars.js",[] if "roadster2" in open("cars.js").read() else [(
 'story:"Bar stool record homage: 53.557 mph USFRA class record on a real 31-inch stool. Twin-turbo Monster version — the slowest, bravest machine in the club. Homage entry; original art."}\n];',
 'story:"Bar stool record homage: 53.557 mph USFRA class record on a real 31-inch stool. Twin-turbo Monster version — the slowest, bravest machine in the club. Homage entry; original art."},\n'
 ' {id:"roadster2", sideArt:"art/side/roadster2.webp?v=174", monster:true, secret:true, cls:"hover", hover:true, thruster:true, rarity:"Secret", role:"secret", price:0, name:"Tesla Roadster 2.0 — Orbital Catch", art:"art/roadster2.jpg", years:"Secret · claimed since 2017", engine:"Electric + cold-gas thrusters (claimed)", hp:1020, tq:10000, wt:2900, zero:1.9, top:250, et:8.9, trap:165, val:0, story:"SECRET HOVER machine, earned only by the Orbital Catch: chord-catch both Teslas, then a perfect run with a chord catch mid-flyby. No turbos, no nitrous — the red button fires a thruster burst. Mistime it and the burst bites. Starman stays in orbit; this one came down."}\n];')])

s=open("index.html").read()
def rep(old,new,cnt=1):
    global s
    if old not in s:
        print("MISS:",old[:140]); sys.exit(1)
    s=s.replace(old,new,cnt)

# secret excluded from collection counts / sets / shop / rival pool
rep('MONSTERS.filter(function(m){return !m.bike&&!m.cls;})','MONSTERS.filter(function(m){return !m.bike&&!m.cls&&!m.secret;})')
rep('MONSTERS.filter(function(m){return m.bike;}).length, bGot','MONSTERS.filter(function(m){return m.bike&&!m.secret;}).length, bGot')
rep('var all=MONSTERS.filter(function(m){return m.cls===k;}); if(!all.length) return; var got=',
    'var all=MONSTERS.filter(function(m){return m.cls===k&&!m.secret;}); if(!all.length) return; var got=')
rep('var mv=MONSTERS.filter(function(m){ return m.role==="vault"; });',
    'var mv=MONSTERS.filter(function(m){ return m.role==="vault"&&!m.secret; });')
rep('var bk=MONSTERS.filter(function(m){ return m.bike; });',
    'var bk=MONSTERS.filter(function(m){ return m.bike&&!m.secret; });')
rep('var list=MONSTERS.filter(function(m){return m.cls===k;});',
    'var list=MONSTERS.filter(function(m){return m.cls===k&&!m.secret;});')
rep('var sorted=(mClass?MONSTERS:CARS).slice()',
    'var sorted=(mClass?MONSTERS.filter(function(m){return !m.secret;}):CARS).slice()')
rep('var allCars=CARS.length+MONSTERS.length;',
    'var allCars=CARS.length+MONSTERS.filter(function(m){return !m.secret;}).length; /* v174 secret not in collection count */')

# gears: thruster stages
rep('function gearsFor(c){ if(c&&c.id==="skyline2027") return 6;',
    'function gearsFor(c){ if(c&&c.id==="roadster2") return 4; /* v174 thruster stages */ if(c&&c.id==="skyline2027") return 6;')

# quest card after heritage card
rep("   // Daily loaner battle",
"""    // v174 Orbital Catch quest card
    var _os=orbitalStage(), _ost=["","Stage 1/3 — chord-catch the Starman flyby at burnout (every 3rd race). Trophy only: he stays in orbit.","Stage 2/3 — chord-catch Roadster 2.0 flying upside down mid-race (every 2nd run).","Stage 3/3 — THE PERFECT RUN: perfect launch + every shift PERFECT + perfect nitrous window + chord-catch the flyby (it comes every race now). Unlocks the drivable Roadster 2.0 HOVER secret machine.","COMPLETE — Roadster 2.0 is in your garage. Red button = thruster burst. Starman remains orbital."][_os];
    h+='<div style="background:linear-gradient(180deg,#1a1030,#0d1015);border:1px solid #f5c542;border-radius:10px;padding:10px 12px;margin-top:10px;text-align:center">';
    h+='<div style="font-size:11px;letter-spacing:2px;color:#f5c542;font-weight:800">🛸 ORBITAL CATCH · SECRET QUEST</div>';
    h+='<div style="font-size:13px;color:var(--mut);margin:5px 0 4px">'+_ost+'</div>';
    h+='<div style="font-size:12.5px;color:#e8ecf1">Catch = <b style="color:#f5c542">SHIFT + NITROUS together</b> — both panel buttons, both keys, both controller buttons, both cabinet buttons. Same chord on every device. Tapping the Tesla no longer works.</div></div>';
    // Daily loaner battle""")

# nos perfect + thruster burst
rep('var z=nosWindow(pick,gear); var m=el("drag-msg"); var zc2=(z[0]+z[1])/2, nosPerfect=Math.abs(pct-zc2)<=3;',
    'var z=nosWindow(pick,gear); var m=el("drag-msg"); var zc2=(z[0]+z[1])/2, nosPerfect=Math.abs(pct-zc2)<=3; orbitalRun.nosPerfect=!!(nosPerfect&&pct>=z[0]&&pct<=z[1]); /* v174 */')
rep('P.boostF=(pick.hyper?1.55:(pick.jump?1.45:1.35))+nt*0.03+(nosPerfect?0.03:0);',
    'P.boostF=(pick.thruster?1.58:(pick.hyper?1.55:(pick.jump?1.45:1.35)))+nt*0.03+(nosPerfect?0.03:0); /* v174 thruster burst */')
rep('nosNote=pick.hyper?"HYPERTHRUST: full burn":(pick.jump?"TURBO BOOST JUMP!":(nosPerfect?"Nitrous: PERFECT window":"Nitrous: clean burn"));',
    'nosNote=pick.thruster?(nosPerfect?"THRUSTER BURST: perfect vector":"THRUSTER BURST: clean burn"):(pick.hyper?"HYPERTHRUST: full burn":(pick.jump?"TURBO BOOST JUMP!":(nosPerfect?"Nitrous: PERFECT window":"Nitrous: clean burn")));')
rep('else { P.boostF=1.15+nt*0.02; P.boostStart=simT; P.boostTill=simT+(0.7-nt*0.06); P.dragF=0.85; P.dragTill=simT+1.1; nosNote="Nitrous: rough burn";',
    'else { P.boostF=pick.thruster?1.0:1.15+nt*0.02; P.boostStart=simT; P.boostTill=simT+(0.7-nt*0.06); P.dragF=pick.thruster?0.68:0.85; P.dragTill=simT+(pick.thruster?1.4:1.1); nosNote=pick.thruster?"THRUSTER MISFIRE — burst bites, red-light risk":"Nitrous: rough burn"; /* v174 mistimed thruster punishes */')

# orbital core before maybeStarman
rep('  function maybeStarman(){',
'''  // ===== v174 ORBITAL CATCH: SHIFT+NITROUS chord quest, every device =====
  // All inputs funnel into drag-btn (SHIFT) / nos-btn (NITROUS) taps:
  // touch panel, in-flow buttons, keyboard (device.js), controller
  // (racefs.js gamepad), Pi GPIO cabinet buttons (mapped to keys).
  // bindTap gates both during a flyby: first press held 220ms awaiting
  // its chord partner; partner cancels both (no shift/nitrous spent)
  // and catches. Lone press executes after the hold.
  var orbitalFly=null, chordHold=null;
  var orbitalRun={launchPerfect:false,nosPerfect:false,chord:false};
  function orbitalStage(){ if(roadster.orbital&&roadster.orbital.unlocked) return 4; if(starman.caught&&roadster.caught) return 3; if(starman.caught) return 2; return 1; }
  function orbitalPerfect(run,grades,need){ return !!(run&&run.chord&&run.launchPerfect&&run.nosPerfect&&need>0&&grades&&grades.length===need&&grades.every(function(g){return g==="PERFECT";})); }
  function orbitalFlyStart(kind,ms){
   orbitalFly={kind:kind,until:performance.now()+ms};
   document.body.classList.add("orbital-flyby");
   var nb=el("nos-btn"); if(nb){ nb.style.display="block"; nb.textContent="\\u{1F6F8} CATCH \\u2014 press WITH SHIFT, together!"; }
   dragPop("\\u{1F6F8} TESLA FLYBY \\u2014 SHIFT + NITROUS TOGETHER!","#f5c542");
   announcer("\\u{1F6F8} Tesla flyby! SHIFT plus NITROUS together to catch!");
   buzz([30,40,30]);
   setTimeout(function(){ if(orbitalFly&&orbitalFly.kind===kind&&performance.now()>=orbitalFly.until-50){ orbitalFly=null; document.body.classList.remove("orbital-flyby");
     var n2=el("nos-btn"); if(n2){ if(phase!=="racing"||nosUsed) n2.style.display="none"; else n2.textContent="\\u{1F525} NITROUS \\u2014 one shot, fire in the orange window"; } } },ms+60);
  }
  function orbitalChord(){
   if(!orbitalFly) return false;
   var kind=orbitalFly.kind; orbitalFly=null; document.body.classList.remove("orbital-flyby");
   var nb=el("nos-btn"); if(nb&&(phase!=="racing"||nosUsed)) nb.style.display="none";
   if(kind==="starman"){ catchStarman(); }
   else if(orbitalStage()===3){ orbitalRun.chord=true; var img=el("roadster2"); if(img) img.style.display="none";
     dragPop("\\u{1F6F8} CHORD CATCH!","#f5c542"); announcer("\\u{1F6F8} Chord catch! Now finish the perfect run.");
     var m=el("drag-msg"); if(m) m.innerHTML="\\u{1F6F8} <b>CHORD CATCH!</b> The Roadster is in your hands \\u2014 now earn it: perfect launch, every shift PERFECT, perfect nitrous. Finish perfect and it is yours to drive.";
   } else { catchRoadster(); }
   return true;
  }
  window.__spoolOrbital={stage:orbitalStage,chord:orbitalChord,perfect:orbitalPerfect,
   flyby:function(){return orbitalFly?orbitalFly.kind:null;},
   run:function(){return {launchPerfect:orbitalRun.launchPerfect,nosPerfect:orbitalRun.nosPerfect,chord:orbitalRun.chord};}};
  function maybeStarman(){''')

# maybeStarman: stage-gated, chord only
rep('''   var go=(!starman.caught&&starman.races===3)||(Math.random()<0.02);''',
    '''   var go=!starman.caught&&(starman.races%3===0); /* v174 stage 1: every 3rd race until chord-caught */''')
rep('''   img.style.transition="left 2.4s linear"; img.style.left="104%";
   img.onclick=function(){ catchStarman(); };''',
    '''   img.style.transition="left 2.4s linear"; img.style.left="104%";
   img.onclick=null; /* v174 tap no longer catches: SHIFT+NITROUS chord only */
   orbitalFlyStart("starman",2400);''')
rep('''   starman.caught=true; starman.caughtOn=new Date().toISOString().slice(0,10); save("spoolclub_starman",starman);''',
    '''   starman.caught=true; starman.caughtOn=new Date().toISOString().slice(0,10); save("spoolclub_starman",starman);
   var _si=el("starman"); if(_si) _si.style.display="none";''')
rep('Trophy card is under your garage.";',
    'Trophy card is under your garage. ORBITAL CATCH stage 1 done \\u2014 he stays in orbit, trophy only. Next: Roadster 2.0, upside down.";')

# maybeRoadster: stage2 every 2nd, stage3 every race
rep('''  function maybeRoadster(){
   if(roadster.caught) return;
   var go=(roadster.runs===2)||(Math.random()<0.02);''',
    '''  function maybeRoadster(){
   var _st=orbitalStage(); if(_st===4||_st===1) return;
   var go=(_st===3)||(roadster.runs%2===0); /* v174 stage2 every 2nd run; stage3 flyby every race, perfection is the gate */''')
rep('''    img.style.transition="left 2.2s linear"; img.style.left="104%";
    img.onclick=function(){ catchRoadster(); };''',
    '''    img.style.transition="left 2.2s linear"; img.style.left="104%";
    img.onclick=null; /* v174 chord only */
    orbitalFlyStart("roadster",2200);''')

# bindTap chord gate
rep('''  function bindTap(elm,fn){
   if(!elm) return;
   elm.addEventListener("pointerdown",function(ev){ elm.__tapAt=performance.now(); fn(ev); });
   elm.addEventListener("click",function(ev){
    if(ev.detail>0&&elm.__tapAt&&performance.now()-elm.__tapAt<700) return; // same tap, already handled
    fn(ev);
   });
  }''',
'''  function bindTap(elm,fn){
   if(!elm) return;
   var act=elm.id==="drag-btn"?"shift":(elm.id==="nos-btn"?"nos":null); /* v174 chord gate */
   function fire(ev){
    if(act&&orbitalFly){
     if(chordHold&&chordHold.act!==act){ clearTimeout(chordHold.timer); chordHold=null; orbitalChord(); return; }
     if(chordHold) return;
     chordHold={act:act,timer:setTimeout(function(){ chordHold=null; fn(ev); },220)};
     return;
    }
    fn(ev);
   }
   elm.addEventListener("pointerdown",function(ev){ elm.__tapAt=performance.now(); fire(ev); });
   elm.addEventListener("click",function(ev){
    if(ev.detail>0&&elm.__tapAt&&performance.now()-elm.__tapAt<700) return; // same tap, already handled
    fire(ev);
   });
  }''')

# reset run + launch perfect
rep('clr(); autoLaunched=false; gear=0; shiftStreak=0; maxStreak=0; shiftGrades=[]; reactMs=-1; nosUsed=false; nosNote="";',
    'clr(); autoLaunched=false; gear=0; shiftStreak=0; maxStreak=0; shiftGrades=[]; reactMs=-1; nosUsed=false; nosNote=""; orbitalRun={launchPerfect:false,nosPerfect:false,chord:false}; /* v174 */')
rep('''    var z=launchZone(pick);
    var launchF=1, launchDur=0;''',
    '''    var z=launchZone(pick);
    orbitalRun.launchPerfect=!autoLaunched&&needle>=z[0]&&needle<=z[1]; /* v174 perfect launch = needle in zone, own hand */
    var launchF=1, launchDur=0;''')

# finish: unlock / near-miss, beside r2Pending note
rep('''   if(r2Pending){ msg+="<br><span style='font-size:13px'>\\u{1F6F8} <b>YOU CAUGHT THE ROADSTER 2.0</b> \\u2014 mid-race, upside down, naturally. Trophy card is under your garage.</span>"; r2Pending=false; }''',
'''   if(r2Pending){ msg+="<br><span style='font-size:13px'>\\u{1F6F8} <b>YOU CAUGHT THE ROADSTER 2.0</b> \\u2014 mid-race, upside down, naturally. Trophy card is under your garage. ORBITAL CATCH stage 2 done \\u2014 stage 3 is the perfect run.</span>"; r2Pending=false; }
   if(orbitalStage()===3&&counts){ /* v174 perfect-run verdict */
    if(orbitalPerfect(orbitalRun,shiftGrades,shiftsFor(pick))){
     roadster.orbital={unlocked:true,on:new Date().toISOString().slice(0,10)}; save("spoolclub_roadster2",roadster);
     if(!garage.some(function(g){return g.id==="roadster2";})){ garage.push({id:"roadster2",on:roadster.orbital.on}); save("spoolclub_garage",garage); }
     var _rc=anyCar("roadster2"); if(_rc&&!mine.some(function(c){return c.id==="roadster2";})) mine.push(_rc);
     msg+="<br><span style='font-size:15px'>\\u{1F6F8} <b>ORBITAL CATCH COMPLETE!</b> Perfect launch, every shift PERFECT, perfect nitrous, chord catch mid-flyby \\u2014 the <b>Tesla Roadster 2.0 HOVER</b> is yours to DRIVE. It is in your car list now; red button fires the thruster burst. Starman stays in orbit.</span>";
     try{ coinSound(); }catch(e){} buzz([60,40,60,40,120]);
    } else if(orbitalRun.chord){
     var _miss=[]; if(!orbitalRun.launchPerfect)_miss.push("launch not perfect"); if(!orbitalRun.nosPerfect)_miss.push("nitrous not dead-center"); if(!(shiftGrades.length===shiftsFor(pick)&&shiftGrades.every(function(g){return g==="PERFECT";})))_miss.push("shifts not all PERFECT");
     msg+="<br><span style='font-size:13px'>\\u{1F6F8} <b>Orbital Catch:</b> chord caught, run not perfect \\u2014 "+_miss.join(" \\u00b7 ")+". The Roadster slips back to orbit. It flies every race now; perfection is the only gate.</span>";
    }
   }''')

# cache bust
s=s.replace("?v=173","?v=174")
open("index.html","w").write(s)
sw=open("sw.js").read().replace("v173","v174"); open("sw.js","w").write(sw)
print("patched v174")
