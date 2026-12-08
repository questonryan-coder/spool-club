import io, sys

P = "index.html"
src = io.open(P, encoding="utf-8").read()
lines = src.split("\n")

def find_line(substr, count=1):
    hits = [i for i, ln in enumerate(lines) if substr in ln]
    assert len(hits) == count, f"anchor {substr!r}: found {len(hits)}, expected {count}"
    return hits[0]

def insert_after(idx, new_lines):
    for j, nl in enumerate(new_lines):
        lines.insert(idx + 1 + j, nl)

def insert_before(idx, new_lines):
    for j, nl in enumerate(new_lines):
        lines.insert(idx + j, nl)

# 1) state var after bestET declaration
i = find_line('var bestET=load("spoolclub_bestet",{});')
insert_after(i, [' var starman=load("spoolclub_starman",{races:0,seen:0,caught:false,caughtOn:""});'])

# 2) sky strip in drag render(), before the YOUR CAR header line
i = find_line('>YOUR CAR ')
sky = """   h+='<div id="sky" style="position:relative;height:56px;border-radius:8px;margin-bottom:8px;overflow:hidden;background:radial-gradient(ellipse at 72% 18%,#16233f 0%,#05070d 62%);border:1px solid #232833"><span style="position:absolute;top:8px;left:12%;color:#9db8dd;font-size:10px">\\u2726</span><span style="position:absolute;top:26px;left:38%;color:#5f7899;font-size:8px">\\u2726</span><span style="position:absolute;top:6px;left:64%;color:#9db8dd;font-size:9px">\\u2726</span><span style="position:absolute;top:30px;left:86%;color:#5f7899;font-size:8px">\\u2726</span><img id="starman" src="art/starman.jpg" alt="Starman Roadster" style="position:absolute;top:5px;left:-46%;width:44%;max-width:210px;border-radius:6px;display:none;cursor:pointer;box-shadow:0 0 18px rgba(46,124,246,.55)">'+(starman.caught?'<span style="position:absolute;right:8px;bottom:5px;font-size:10px;color:#f5c542">\\u{1F680} STARMAN IN YOUR GARAGE</span>':'')+'</div>';"""
insert_before(i, [sky])

# 3) starman functions + boot call, before function onTap(){
i = find_line('function onTap(){')
funcs = [
 '  var smTimer=null;',
 '  function maybeStarman(){',
 '   starman.races=(starman.races||0)+1; save("spoolclub_starman",starman);',
 '   var go=(!starman.caught&&starman.races===3)||(Math.random()<0.02);',
 '   if(!go) return;',
 '   var img=el("starman"); if(!img) return;',
 '   starman.seen=(starman.seen||0)+1; save("spoolclub_starman",starman);',
 '   img.style.display="block"; img.style.transition="none"; img.style.left="-46%";',
 '   void img.offsetWidth;',
 '   img.style.transition="left 2.4s linear"; img.style.left="104%";',
 '   img.onclick=function(){ catchStarman(); };',
 '   if(smTimer) clearTimeout(smTimer);',
 '   smTimer=setTimeout(function(){ var i2=el("starman"); if(i2) i2.style.display="none"; },2650);',
 '  }',
 '  function catchStarman(){',
 '   if(starman.caught) return;',
 '   var img=el("starman"); if(!img||img.style.display==="none") return;',
 '   starman.caught=true; starman.caughtOn=new Date().toISOString().slice(0,10); save("spoolclub_starman",starman);',
 '   try{ coinSound(); }catch(e){}',
 '   var m=el("drag-msg"); if(m) m.innerHTML="\\u{1F680} <b>YOU CAUGHT THE STARMAN ROADSTER!</b> Zero turbos, no air, full orbit \\u2014 the club\\u2019s one electric intruder is yours. Trophy card is under your garage.";',
 '   renderGarageStarman();',
 '  }',
 '  function renderGarageStarman(){',
 '   var g=el("garage"); if(!g) return;',
 '   var old=el("starman-card"); if(old) old.remove();',
 '   if(!starman.caught) return;',
 '   var d=document.createElement("div");',
 '   d.id="starman-card";',
 '   d.style.cssText="margin-top:12px;background:#0d1015;border:1px solid #f5c542;border-radius:12px;padding:12px;text-align:center";',
 '   d.innerHTML=\'<img src="art/starman.jpg" style="width:100%;max-width:340px;border-radius:8px;margin-bottom:8px"><div style="font-weight:800;font-size:16px">\\u{1F680} TESLA ROADSTER \\u201CSTARMAN\\u201D</div><div style="font-size:12.5px;color:var(--mut)">ORBITAL CLASS \\u00b7 EASTER EGG TROPHY<br>Turbos: NONE \\u00b7 0\\u201360: no air up there \\u00b7 Top speed: orbiting the sun<br>Launched Feb 6, 2018 \\u00b7 still up there \\u00b7 caught \'+(starman.caughtOn||"")+\'</div>\';',
 '   g.parentNode.insertBefore(d,g.nextSibling);',
 '  }',
 '  renderGarageStarman();',
]
insert_before(i, funcs)

# 4) hook race start: after the render("Staged...") line inside onTap
i = find_line('hold the needle in the launch zone, launch on GREEN.')
insert_after(i, ['    maybeStarman();'])

out = "\n".join(lines)
assert out.count("spoolclub_starman") >= 4, out.count("spoolclub_starman")
assert out.count('id="starman"') == 1
assert out.count("maybeStarman();") == 1
io.open(P, "w", encoding="utf-8").write(out)
print("index.html patched OK")

# sw bump
sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v30") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v30", "spoolclub-v31"))
print("sw.js bumped to v31")
