import io
def rep(s, old, new, path, n=1):
    c = s.count(old); assert c == n, (path, old[:60], c)
    return s.replace(old, new)

s = io.open("index.html", encoding="utf-8").read()

# B1 — DST-proof dayIndex (UTC calendar dates)
s = rep(s,
 'function dayIndex(){ var now=new Date(); var launch=new Date(LAUNCH_DATE+"T00:00:00"); var a=new Date(now.getFullYear(),now.getMonth(),now.getDate()); return Math.max(0,Math.floor((a-launch)/DAY)); }',
 'function dayIndex(){ var now=new Date(); var lp=LAUNCH_DATE.split("-"); var a=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()); var l=Date.UTC(+lp[0],+lp[1]-1,+lp[2]); return Math.max(0,Math.round((a-l)/DAY)); }',
 "B1")

# B4 — streak warning via insertAdjacentHTML (keeps the freeze button + listener alive)
s = rep(s, "sb.innerHTML='<div style=\"text-align:center;color:var(--gold);font-weight:700;font-size:13.5px;margin-bottom:8px\">",
           "sb.insertAdjacentHTML(\"afterbegin\",'<div style=\"text-align:center;color:var(--gold);font-weight:700;font-size:13.5px;margin-bottom:8px\">", "B4a")
s = rep(s, "collect today\\u2019s car!</div>'+sb.innerHTML;", "collect today\\u2019s car!</div>');", "B4b")

# B3+S1 — auction: rotate options daily per car (kills the middle bias), honest stake label
a0 = s.index(" // game\n"); a1 = s.index(" // ===== Retention")
seg = s[a0:a1]
seg = rep(seg, "var played=game[tk];",
 'var played=game[tk];\n var arot=(di+CARS.indexOf(car))%3;\n var ao=car.auction.options.map(function(_,i){ return car.auction.options[(i+arot)%3]; });\n var acorr=(car.auction.correct-arot+3)%3;', "B3a")
seg = rep(seg, "car.auction.options.forEach", "ao.forEach", "B3b")
assert seg.count("car.auction.correct") == 10, seg.count("car.auction.correct")
seg = seg.replace("car.auction.correct", "acorr")
seg = rep(seg, "STAKE 10 COINS — a win pays +20", "STAKE — call it right: +20 · wrong: -10", "S1", n=2)
s = s[:a0] + seg + s[a1:]

# B6 — Vault never offers today's own drop
s = rep(s,
 "var missed=CARS.filter(function(c,idx){ return idx<di && !inGarage(c.id); });",
 "var missed=CARS.filter(function(c,idx){ return idx<di && idx!==di%CARS.length && !inGarage(c.id); });",
 "B6")

# B7 — trapEst fitted to the sim (ratio 1.073 across the roster)
s = rep(s, "function trapEst(z){ var et=etPerf(z); return Math.round(1580/(et+1.9)); }",
           "function trapEst(z){ var et=etPerf(z); return Math.round(1695/(et+1.9)); }", "B7")

# B5 — header balance refreshes at race end
s = rep(s, 'var b=el("drag-btn"); if(b) b.textContent="RACE AGAIN";',
           'var b=el("drag-btn"); if(b) b.textContent="RACE AGAIN";\n   var ce2=el("st-coins"); if(ce2) ce2.textContent=coins.bal;', "B5")

# B2+B3 — quiz: route pay through earn(), disable buttons on tap, rotate options daily
q0 = s.index(' var quiz=load("spoolclub_quiz",{});'); q1 = s.index(" // ===== Spec Showdown")
seg = s[q0:q1]
seg = rep(seg, "var qz=QUIZ[(di*5+2)%QUIZ.length], played=quiz[tk];",
 'var qz=QUIZ[(di*5+2)%QUIZ.length], played=quiz[tk];\n  var qrot=di%3, qo=qz.options.map(function(_,i){ return qz.options[(i+qrot)%qz.options.length]; }), qcorr=(qz.correct-qrot+qz.options.length)%qz.options.length;', "B3q-a")
seg = rep(seg, "qz.options.forEach", "qo.forEach", "B3q-b")
assert seg.count("qz.correct") == 4, seg.count("qz.correct")
seg = seg.replace("qz.correct", "qcorr")
seg = rep(seg, 'var pick=parseInt(b.getAttribute("data-qi"),10); quiz[tk]={pick:pick};',
 'var pick=parseInt(b.getAttribute("data-qi"),10); qb.querySelectorAll(".quiz-opt").forEach(function(x){ x.disabled=true; }); quiz[tk]={pick:pick};', "B2q-a")
seg = rep(seg, 'if(pick===qcorr){ coins.bal+=8; save("spoolclub_coins",coins); coinSound(); }',
 'if(pick===qcorr){ if(earn("quiz",8)) coinSound(); }', "B2q-b")
s = s[:q0] + seg + s[q1:]

# B2 — showdown: route pay through earn(), disable buttons on tap
s = rep(s, 'var pick=el.getAttribute("data-sd"); showdown[tk]={pick:pick};',
 'var pick=el.getAttribute("data-sd"); sb.querySelectorAll(".sd-opt").forEach(function(x){ x.disabled=true; }); showdown[tk]={pick:pick};', "B2s-a")
s = rep(s, 'if(pick===winner.id){ coins.bal+=4; save("spoolclub_coins",coins); coinSound(); }',
 'if(pick===winner.id){ if(earn("showdown",4)) coinSound(); }', "B2s-b")

io.open("index.html", "w", encoding="utf-8").write(s)
print("index.html audit fixes applied")

c = io.open("cars.js", encoding="utf-8").read()
c = rep(c, "ran 217 mph", "ran 212 mph", "D2")
io.open("cars.js", "w", encoding="utf-8").write(c)
print("cars.js D2 applied")

sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v27") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v27", "spoolclub-v28"))
print("sw v28")
