import io

def rep(s, old, new, path, required=True):
    n = s.count(old)
    if required:
        assert n == 1, (path, old[:60], n)
    elif n == 0:
        return s
    elif n > 1:
        raise AssertionError((path, old[:60], n))
    return s.replace(old, new)

# ---------- replacements that live in the drag block (apply to both files) ----------
DRAG_REPS = [
    # newRacer gains boost fields
    ("dragF:1,dragTill:0,doneAbs:-1",
     "dragF:1,dragTill:0,boostF:1,boostTill:0,doneAbs:-1"),
    # stepRacer applies boost
    ("   var f = tAbs<rc.dragTill ? rc.dragF : 1;",
     "   var f = tAbs<rc.dragTill ? rc.dragF : 1;\n   if(tAbs<rc.boostTill) f*=rc.boostF;"),
    # launchZone width follows the track card
    ('function launchZone(c){ var st=56+(c.hp%13); return [st, st+14]; }',
     'function launchZone(c){ var st=56+(c.hp%13); var w=(typeof trackToday!=="undefined"&&trackToday==="WET")?9:((typeof trackToday!=="undefined"&&trackToday==="PREPPED")?20:14); return [Math.round(st+7-w/2), Math.round(st+7+w/2)]; }'),
    # rival stumbles bite harder in the wet
    ("R.dragF=0.85; R.dragTill=t+0.45;",
     "R.dragF=(trackToday===\"WET\"?0.78:0.85); R.dragTill=t+0.45;"),
    # player penalties last longer in the wet (boosts untouched)
    ("P.dragTill=simT+0.7;", "P.dragTill=simT+0.7*penMul;"),
    ("P.dragTill=simT+0.5;", "P.dragTill=simT+0.5*penMul;"),
    ("P.dragTill=simT+0.6;", "P.dragTill=simT+0.6*penMul;"),
    ("P.dragF=launchF; P.dragTill=launchDur/1000;",
     "P.dragF=launchF; P.dragTill=launchDur/1000*(launchF<1?penMul:1);"),
    # track state after dragState load
    ('var dragState=load("spoolclub_drag",{});',
     'var dragState=load("spoolclub_drag",{});\n  var trackToday=["DRY","PREPPED","WET"][((di%3)+3)%3];\n  var penMul=(trackToday==="WET")?1.3:1;\n  var nosUsed=false;\n  var TRACK_TXT={DRY:"\\u2600\\uFE0F TRACK: DRY \\u2014 standard grip, standard zones",PREPPED:"\\u{1F3AF} TRACK: PREPPED \\u2014 sticky surface, wide launch zone: best-ET hunting",WET:"\\u{1F327}\\uFE0F TRACK: WET \\u2014 narrow launch zone, mistakes bite longer, rivals slip too"};'),
    # track banner above the car picker
    ("h+='<select id=\"drag-car\"",
     "h+='<div style=\"text-align:center;font-size:12.5px;color:var(--mut);margin:2px 0 8px\">'+TRACK_TXT[trackToday]+'</div>';\n   h+='<select id=\"drag-car\""),
    # NOS button under the main button
    (r"""h+='<button id="drag-btn" class="btn-collect" style="width:100%">\u{1F3C1} STAGE IT</button>';""",
     r"""h+='<button id="drag-btn" class="btn-collect" style="width:100%">\u{1F3C1} STAGE IT</button>';
   h+='<button id="nos-btn" class="btn-collect" style="width:100%;margin-top:8px;background:linear-gradient(180deg,#ff9d5c,#d63a3a);display:none">\u{1F525} NITROUS \u2014 one shot, hit it in the shift zone</button>';"""),
    # NOS listener next to the drag-btn listener
    ('el("drag-btn").addEventListener("click",onTap);',
     '''el("drag-btn").addEventListener("click",onTap);
   var nb0=el("nos-btn"); if(nb0) nb0.addEventListener("click",function(){
    if(phase!=="racing"||nosUsed||!P||!P.launched) return; nosUsed=true; nb0.style.display="none";
    var bar=el("drag-rpm"); var pct=bar?parseFloat(bar.style.width||"0"):0;
    var z=shiftZone(pick,gear); var m=el("drag-msg");
    if(pct>=z[0]&&pct<=z[1]){ P.boostF=1.35; P.boostTill=simT+0.9; if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 clean burn! It surges."; }
    else { P.boostF=1.15; P.boostTill=simT+0.7; P.dragF=0.85; P.dragTill=simT+1.1; if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 rough burn: it coughs after the hit."; }
    try{ spoolSound(); }catch(e){}
   });'''),
    # show the NOS button at launch
    (r'''el("drag-btn").textContent="\u2B06\uFE0F SHIFT!";''',
     r'''el("drag-btn").textContent="\u2B06\uFE0F SHIFT!";
    var nb2=el("nos-btn"); if(nb2) nb2.style.display="block";'''),
    # reset NOS on stage
    ("gear=0; reactMs=-1; needle=30;",
     "gear=0; reactMs=-1; nosUsed=false; needle=30;"),
    # picker label gains ELITE tag
    (r"""(modStage(c.id)?' \u00b7 STG '+modStage(c.id):''))+(be?""",
     r"""(modStage(c.id)?' \u00b7 STG '+modStage(c.id):''))+(isElite(c.id)?' \u00b7 \u2B50 ELITE':'')+(be?"""),
    # finish(): declare eliteNote
    ("   var msg;\n   if(win){",
     "   var msg; var eliteNote=\"\";\n   if(win){"),
    # finish(): count the win, mint ELITE at 3
    ("    try{ coinSound(); }catch(e){}",
     '''    try{ coinSound(); }catch(e){}
    wins[pick.id]=(wins[pick.id]||0)+1; save("spoolclub_wins",wins);
    eliteNote = wins[pick.id]===3 ? "<br>\\u2B50 <b>ELITE!</b> "+esc(pick.name)+" now has 3 drag wins \\u2014 dialed in for good: quicker 0\\u201360, +5% garage value." : (isElite(pick.id)?"<br>\\u2B50 Elite win \\u2014 "+wins[pick.id]+" career drag wins in this car.":"");'''),
    # finish(): show the elite note
    ('   if(newBest) msg+="<br>\\u2B50 <b>NEW BEST ET</b>',
     '   if(eliteNote) msg+=eliteNote;\n   if(newBest) msg+="<br>\\u2B50 <b>NEW BEST ET</b>'),
]

for path in ["index.html", "diag/drag-v4-block.txt"]:
    s = io.open(path, encoding="utf-8").read()
    for old, new in DRAG_REPS:
        s = rep(s, old, new, path, required=(path == "index.html"))
    io.open(path, "w", encoding="utf-8").write(s)
    print(path, "drag reps applied")

# ---------- index.html only: wins state, effZero edge, garage ----------
s = io.open("index.html", encoding="utf-8").read()
assert "spoolclub_wins" in s  # listener/finish refs landed above
s = rep(s,
    'function effZero(c){',
    'var wins=load("spoolclub_wins",{}); function isElite(id){ return (wins[id]||0)>=3; }\n function effZero(c){',
    "index.html")
s = rep(s,
    'function effZero(c){ if(c.id==="r35"&&modStage(c.id)>=3) return 2.3; return Math.max(2.6, Math.round((c.zero-STAGE_CUT[modStage(c.id)])*10)/10); }',
    'function effZero(c){ if(c.id==="r35"&&modStage(c.id)>=3) return 2.3; var z=Math.max(2.6, Math.round((c.zero-STAGE_CUT[modStage(c.id)])*10)/10); if(isElite(c.id)) z=Math.max(2.6, Math.round((z-0.05)*100)/100); return z; }',
    "index.html")
s = rep(s,
    "total+=c.val*(e.golden?2:1)*(1+0.15*modStage(c.id));",
    "total+=c.val*(e.golden?2:1)*(1+0.15*modStage(c.id))*(isElite(c.id)?1.05:1);",
    "index.html")
s = rep(s,
    "(modStage(c.id)?'<div class=\"f\" style=\"color:#5db1ff\">⚙ STAGE '",
    "(isElite(c.id)?'<div class=\"f\" style=\"color:var(--gold)\">⭐ ELITE · DIALED IN · +5% VALUE</div>':'')+(modStage(c.id)?'<div class=\"f\" style=\"color:#5db1ff\">⚙ STAGE '",
    "index.html")
io.open("index.html", "w", encoding="utf-8").write(s)
print("index.html elite/garage reps applied")

sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v23") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v23", "spoolclub-v24"))
print("sw v24")
