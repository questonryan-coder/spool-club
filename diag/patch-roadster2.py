import io

P = "index.html"
src = io.open(P, encoding="utf-8").read()
assert "roadster2" not in src and "spoolclub_roadster2" not in src, "roadster2 already present"

def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, f"anchor count {n} != {count}: {old[:70]!r}"
    src = src.replace(old, new, count)

# 1) State, right after the starman state line
rep(r'''var starman=load("spoolclub_starman",{races:0,seen:0,caught:false,caughtOn:""});''',
    r'''var starman=load("spoolclub_starman",{races:0,seen:0,caught:false,caughtOn:""});
 var roadster=load("spoolclub_roadster2",{runs:0,seen:0,caught:false,caughtOn:""});
 var r2Timer=null, r2Pending=false;''')

# 2) Sky strip: roadster img (flipped) after the starman img + combined caught tag
rep(r'''box-shadow:0 0 18px rgba(46,124,246,.55)">''',
    r'''box-shadow:0 0 18px rgba(46,124,246,.55)"><img id="roadster2" src="art/roadster2.jpg" alt="Roadster 2.0" style="position:absolute;top:6px;left:-30%;height:66px;width:auto;border-radius:6px;display:none;cursor:pointer;transform:rotate(180deg);box-shadow:0 0 18px rgba(245,166,35,.5)">''')
rep(r'''(starman.caught?'<span style="position:absolute;right:8px;bottom:5px;font-size:10px;color:#f5c542">\u{1F680} STARMAN IN YOUR GARAGE</span>':'')''',
    r'''((starman.caught||roadster.caught)?'<span style="position:absolute;right:8px;bottom:5px;font-size:10px;color:#f5c542">'+(starman.caught?"\u{1F680} STARMAN ":"")+(roadster.caught?"\u{1F6F8} ROADSTER 2.0":"")+'IN YOUR GARAGE</span>':'')''')

# 3) Functions, inserted before onTap (after the standalone renderGarageStarman(); call)
funcs = r'''  function maybeRoadster(){
   if(roadster.caught) return;
   var go=(roadster.runs===2)||(Math.random()<0.02);
   if(!go) return;
   if(r2Timer) clearTimeout(r2Timer);
   r2Timer=setTimeout(function(){
    var img=el("roadster2"); if(!img) return;
    roadster.seen=(roadster.seen||0)+1; save("spoolclub_roadster2",roadster);
    img.style.display="block"; img.style.transition="none"; img.style.left="-30%";
    void img.offsetWidth;
    img.style.transition="left 2.2s linear"; img.style.left="104%";
    img.onclick=function(){ catchRoadster(); };
    setTimeout(function(){ var i2=el("roadster2"); if(i2) i2.style.display="none"; },2450);
   },900);
  }
  function catchRoadster(){
   if(roadster.caught) return;
   var img=el("roadster2"); if(!img||img.style.display==="none") return;
   roadster.caught=true; roadster.caughtOn=new Date().toISOString().slice(0,10); save("spoolclub_roadster2",roadster);
   img.style.display="none";
   r2Pending=true;
   try{ coinSound(); }catch(e){}
   renderGarageRoadster();
  }
  function renderGarageRoadster(){
   var g=el("garage"); if(!g) return;
   var old=el("roadster-card"); if(old) old.remove();
   if(!roadster.caught) return;
   var d=document.createElement("div");
   d.id="roadster-card";
   d.style.cssText="margin-top:12px;background:#0d1015;border:1px solid #f5c542;border-radius:12px;padding:12px;text-align:center";
   d.innerHTML='<img src="art/roadster2.jpg" style="width:100%;max-width:340px;border-radius:8px;margin-bottom:8px;transform:rotate(180deg)"><div style="font-weight:800;font-size:16px">\u{1F6F8} TESLA ROADSTER 2.0</div><div style="font-size:12.5px;color:var(--mut)">HOVER CLASS \u00b7 EASTER EGG TROPHY<br>Turbos: NONE \u00b7 0\u201360: 1.9s (claimed since 2017) \u00b7 Top speed: vaporware-class<br>Caught flying upside down \u00b7 caught '+(roadster.caughtOn||"")+'</div>';
   var anchor=el("starman-card")||g;
   anchor.parentNode.insertBefore(d,anchor.nextSibling);
  }
  renderGarageRoadster();
'''
rep("  renderGarageStarman();\n  function onTap(){",
    "  renderGarageStarman();\n" + funcs + "  function onTap(){")

# 4) Launch hook: count the run + maybe fly, right where the race loop starts
rep("    raf=requestAnimationFrame(raceLoop);\n    return;",
    "    roadster.runs=(roadster.runs||0)+1; save(\"spoolclub_roadster2\",roadster);\n    maybeRoadster();\n    raf=requestAnimationFrame(raceLoop);\n    return;")

# 5) Finish-line note when the catch lands mid-race
rep(r'''msg+="<br><span style='font-size:13px;color:var(--mut)'>"+launchNote+(nosNote?" \u00b7 \u{1F525} "+nosNote:"")+" \u00b7 Reaction "+(reactMs/1000).toFixed(2)+"s \u00b7 "+gearsFor(pick)+" gears</span>";''',
    r'''msg+="<br><span style='font-size:13px;color:var(--mut)'>"+launchNote+(nosNote?" \u00b7 \u{1F525} "+nosNote:"")+" \u00b7 Reaction "+(reactMs/1000).toFixed(2)+"s \u00b7 "+gearsFor(pick)+" gears</span>";
   if(r2Pending){ msg+="<br><span style='font-size:13px'>\u{1F6F8} <b>YOU CAUGHT THE ROADSTER 2.0</b> \u2014 mid-race, upside down, naturally. Trophy card is under your garage.</span>"; r2Pending=false; }''')

io.open(P, "w", encoding="utf-8").write(src)
print("roadster2 patch applied")

sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v32") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v32", "spoolclub-v33"))
print("sw.js bumped to v33")
