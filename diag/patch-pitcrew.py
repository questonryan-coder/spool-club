import io
def rep(s, old, new, path):
    n = s.count(old); assert n == 1, (path, old[:50], n)
    return s.replace(old, new)

s = io.open("index.html", encoding="utf-8").read()

# 1) HTML section before The Vault
s = rep(s,
""" <div class="sec">
  <h2>The Vault""",
""" <div class="sec">
  <h2>\U0001F9F0 Pit Crew Service Bay</h2>
  <div id="pitcrew"></div>
 </div>

 <div class="sec">
  <h2>The Vault""", "index.html")

# 2) state after mods
s = rep(s,
'var mods=load("spoolclub_mods",{});',
'var mods=load("spoolclub_mods",{});\n var service=load("spoolclub_service",{});',
"index.html")

# 3) garage badge for serviced car
s = rep(s,
"(isElite(c.id)?'<div class=\"f\" style=\"color:var(--gold)\">⭐ ELITE · DIALED IN · +5% VALUE</div>':'')+",
"(isElite(c.id)?'<div class=\"f\" style=\"color:var(--gold)\">⭐ ELITE · DIALED IN · +5% VALUE</div>':'')+(service.d===di&&service.car===c.id?'<div class=\"f\" style=\"color:#ffb35c\">\U0001F9F0 JUST SERVICED</div>':'')+",
"index.html")

# 4) renderPit + call before the drag block state
pit = r"""
 function renderPit(){
  var pc=document.getElementById("pitcrew"); if(!pc) return;
  var lines=["Fresh oil, new filters \u2014 she's purring.","Torqued everything twice. Old school.","Found a loose hose clamp. Fixed it. You\u2019re welcome.","Full jumpsuit treatment: oil, detail, tire shine.","Crew chief says this one\u2019s a keeper."];
  function carOf(id){ for(var i=0;i<CARS.length;i++) if(CARS[i].id===id) return CARS[i]; return null; }
  if(!garage.length){ pc.innerHTML='<div class="empty">The crew is suited up and waiting \u2014 collect a car and they\u2019ll keep it purring.</div>'; return; }
  if(service.d===di){ var sc=carOf(service.car);
   pc.innerHTML='<div style="text-align:center;font-size:15px">\u{1F9F0} <b>'+(sc?esc(sc.name):"Your car")+'</b> got the full service today.</div><div class="f" style="text-align:center;margin-top:4px">\u201C'+lines[di%lines.length]+'\u201D \u2014 the Pit Crew</div><div class="f" style="text-align:center;color:var(--mut)">Stamped in the garage \u00b7 +3 coins. The crew is back tomorrow.</div>'; return; }
  var opts=garage.slice().reverse().map(function(e){ var c=carOf(e.id); return c?'<option value="'+c.id+'">'+esc(c.name)+'</option>':''; }).join("");
  pc.innerHTML='<div class="f" style="text-align:center;margin-bottom:8px">Once a day, the jumpsuit crew services one of your cars \u2014 fresh oil, full detail, and a stamp in the garage. +3 coins for keeping her maintained.</div><select id="pit-car" style="width:100%;padding:10px;border-radius:10px;background:#0d1015;color:var(--ink);border:1px solid #232833;margin-bottom:8px">'+opts+'</select><button id="pit-btn" class="btn-collect" style="width:100%">\u{1F9F0} SEND TO THE PIT CREW</button>';
  var pb=document.getElementById("pit-btn"); if(pb) pb.addEventListener("click",function(){ var sel=document.getElementById("pit-car"); var cid=sel?sel.value:garage[garage.length-1].id; service={d:di,car:cid}; save("spoolclub_service",service); earn("service",3); try{ coinSound(); }catch(e){} location.reload(); });
 }
 renderPit();
"""
s = rep(s, 'var dragState=load("spoolclub_drag",{});', pit + ' var dragState=load("spoolclub_drag",{});', "index.html")
io.open("index.html", "w", encoding="utf-8").write(s)
print("pit crew applied")

sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v25") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v25", "spoolclub-v26"))
print("sw v26")
