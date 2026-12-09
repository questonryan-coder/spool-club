import io, sys

PATH = "index.html"
s = io.open(PATH, encoding="utf-8").read()
orig_len = len(s)

def rep(old, new, required=True):
    global s
    n = s.count(old)
    if required:
        assert n == 1, ("anchor count %d for: %s" % (n, old[:70]))
    elif n == 0:
        return
    elif n > 1:
        raise AssertionError(("multi anchor: %s" % old[:70], n))
    s = s.replace(old, new)

assert "function esc(" in s, "esc() helper missing"
assert "const CARS" in io.open("cars.js", encoding="utf-8").read(), "cars.js CARS missing"

# ---------- 1. CSS: launch shake + tire smoke ----------
rep(r""" #drop-card,#bonus-slot,#battle,#drag-body,#garage,#pitcrew,#vault,#pricestreak-body{scroll-margin-top:56px}""",
    r""" #drop-card,#bonus-slot,#battle,#drag-body,#garage,#pitcrew,#vault,#pricestreak-body{scroll-margin-top:56px}
 @keyframes dragshake{0%{transform:translate(0,0)}25%{transform:translate(1.5px,-1px)}50%{transform:translate(-1.5px,1px)}75%{transform:translate(1px,1px)}100%{transform:translate(0,0)}}
 .dragshake{animation:dragshake .25s ease-in-out}
 .smoke{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(220,226,235,.55) 0%,rgba(220,226,235,0) 70%);pointer-events:none;z-index:3}""")

# ---------- 2. v6 state: best slips, engine sound, Drag King (outer scope, after ladder load) ----------
V6_BLOCK = r"""
 var bestSlip=load("spoolclub_bestslip",{});
 // ===== Drag Strip v6: synthesized engine, Drag King, best slips =====
 function dragMuted(){ try{ return !!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){ return false; } }
 var engOsc=null, engOsc2=null, engGain=null, engLast=-1;
 function engInit(){
  if(dragMuted()) return;
  var c=null; try{ c=actx(); }catch(e){}
  if(!c) return;
  if(engOsc){ try{ engGain.gain.setTargetAtTime(0.05,c.currentTime,0.05); }catch(e){} return; }
  try{
   engOsc=c.createOscillator(); engOsc.type="sawtooth"; engOsc.frequency.value=70;
   engOsc2=c.createOscillator(); engOsc2.type="square"; engOsc2.frequency.value=36;
   var flt=c.createBiquadFilter(); flt.type="lowpass"; flt.frequency.value=900; flt.Q.value=2;
   engGain=c.createGain(); engGain.gain.value=0.0;
   engOsc.connect(flt); engOsc2.connect(flt); flt.connect(engGain); engGain.connect(c.destination);
   engOsc.start(); engOsc2.start();
   engGain.gain.setTargetAtTime(0.05,c.currentTime,0.08);
  }catch(e){ engOsc=null; engOsc2=null; engGain=null; }
 }
 function engSet(pct){
  if(!engOsc||dragMuted()) return;
  var p=Math.round(Math.max(0,Math.min(100,pct)));
  if(Math.abs(p-engLast)<2) return; engLast=p;
  try{ var t=AC?AC.currentTime:0; engOsc.frequency.setTargetAtTime(60+p*2.6,t,0.03); engOsc2.frequency.setTargetAtTime(30+p*1.3,t,0.03); }catch(e){}
 }
 function engStop(){
  if(!engOsc) return;
  var o=engOsc, o2=engOsc2, g=engGain;
  try{ var t=AC?AC.currentTime:0; g.gain.setTargetAtTime(0.0001,t,0.06); setTimeout(function(){ try{o.stop();}catch(e){} try{o2.stop();}catch(e){} },350); }catch(e){}
  engOsc=null; engOsc2=null; engGain=null; engLast=-1;
 }
 function thump(){ try{ tone(130,38,0.28,"sine",0.28); tone(70,30,0.4,"sine",0.2,0.02); }catch(e){} }
 function winSting(){ try{ tone(523,523,0.12,"square",0.05); tone(659,659,0.12,"square",0.05,0.11); tone(784,1046,0.3,"square",0.055,0.22); }catch(e){} }
 function loseSting(){ try{ tone(330,262,0.2,"sine",0.06); tone(262,196,0.34,"sine",0.06,0.18); }catch(e){} }
 // --- Drag King pure logic (node-tested in diag/test-drag-v6.js) ---
 function kingCarOf(){ var k=null; for(var i=0;i<CARS.length;i++){ var c=CARS[i]; if(!k||c.zero<k.zero||(c.zero===k.zero&&c.top>k.top)) k=c; } return k; }
 function kingWeekOfStr(wk){ var lp=LAUNCH_DATE.split("-"); var d=new Date(Date.UTC(+lp[0],+lp[1]-1,+lp[2])+wk*7*86400000); return d.toISOString().slice(0,10); }
 function kingUnlocked(lad,wk){ return !!(lad&&lad.cleared&&lad.week===wk); }
 function kingApplyWin(st,wk,weekOfStr,todayStr){ if(st.week!==wk){ st.week=wk; st.beaten=false; st.paid=false; } var pay=0; if(!st.paid){ st.paid=true; pay=50; } if(!st.beaten){ st.beaten=true; st.weekOf=weekOfStr; st.date=todayStr; } return pay; }
 // --- end Drag King pure logic ---
 var kingState=load("spoolclub_king",{week:-1,beaten:false,paid:false,weekOf:"",date:""});
 var kingMode=false;
 (function(){ var wk=Math.floor(di/7); if(kingState.week!==wk){ kingState.week=wk; kingState.beaten=false; kingState.paid=false; save("spoolclub_king",kingState); } })();
 function renderGarageKing(){
  var g=document.getElementById("garage"); if(!g) return;
  var old=document.getElementById("king-card"); if(old) old.remove();
  if(!kingState.weekOf) return;
  var d=document.createElement("div");
  d.id="king-card";
  d.style.cssText="margin-top:12px;background:#0d1015;border:1px solid #f5c542;border-radius:12px;padding:12px;text-align:center";
  d.innerHTML='<div style="font-weight:800;font-size:16px">\u{1F451} DRAG KING SLAYER \u2014 week of '+kingState.weekOf+'</div><div style="font-size:12.5px;color:var(--mut)">You outran the '+esc(kingCarOf().name)+' \u2014 the quickest car in the book, driven perfectly: elite reaction, no stumbles, full song.'+(kingState.date?'<br>Crowned '+kingState.date:'')+'</div>';
  var anchor=document.getElementById("roadster-card")||document.getElementById("starman-card")||g;
  anchor.parentNode.insertBefore(d,anchor.nextSibling);
 }
 renderGarageKing();"""
rep(r""" var ladder=load("spoolclub_ladder",{rung:0,week:-1,cleared:false});""",
    r""" var ladder=load("spoolclub_ladder",{rung:0,week:-1,cleared:false});""" + V6_BLOCK)

# ---------- 3. pickRival: King branch ----------
rep(r"""  function pickRival(){
   var sorted=CARS.slice().sort(function(a,b){ return etPerf(a.zero)-etPerf(b.zero); });""",
    r"""  function pickRival(){
   if(kingMode){ rival=kingCarOf(); rivalTuned=1; return; }
   var sorted=CARS.slice().sort(function(a,b){ return etPerf(a.zero)-etPerf(b.zero); });""")

# ---------- 4. rival card: crown label in King mode ----------
rep(r"""font-size:14.5px">\u{1F7E5} '+esc(rival.name)""",
    r"""font-size:14.5px">'+(kingMode?"\u{1F451} THE KING \u00b7 ":"\u{1F7E5} ")+esc(rival.name)""")

# ---------- 5. render(): drag-sound toggle + King button/line after the NOS button ----------
rep(r"""   h+='<button id="nos-btn" class="btn-collect" style="width:100%;margin-top:8px;background:linear-gradient(180deg,#ff9d5c,#d63a3a);display:none">\u{1F525} NITROUS \u2014 one shot, hit it in the shift zone</button>';""",
    r"""   h+='<button id="nos-btn" class="btn-collect" style="width:100%;margin-top:8px;background:linear-gradient(180deg,#ff9d5c,#d63a3a);display:none">\u{1F525} NITROUS \u2014 one shot, hit it in the shift zone</button>';
   h+='<div style="text-align:right;margin-top:2px"><button id="drag-mute" style="background:none;border:none;color:var(--mut);font-size:12px;cursor:pointer;min-height:30px;padding:2px 6px">'+(dragMuted()?"\u{1F507} Drag sound: OFF":"\u{1F50A} Drag sound: ON")+'</button></div>';
   if(kingUnlocked(ladder,week)&&kingMode){ h+='<div style="text-align:center;font-size:13px;color:var(--gold);margin-top:4px">\u{1F451} KING RACE ARMED \u2014 the '+esc(kingCarOf().name)+' awaits. Stage it when ready. <button id="king-exit" style="background:none;border:1px solid #232833;border-radius:8px;color:var(--mut);font-size:12px;padding:4px 10px;cursor:pointer;min-height:30px">back to standard races</button></div>'; }
   else if(kingUnlocked(ladder,week)&&kingState.beaten){ h+='<div style="text-align:center;font-size:13px;color:var(--gold);margin-top:4px">\u{1F451} DRAG KING SLAIN this week \u2014 the crown is yours until the ladder resets.</div>'; }
   else if(kingUnlocked(ladder,week)){ h+='<button id="king-btn" class="btn-collect" style="width:100%;margin-top:6px;background:linear-gradient(180deg,#f5c542,#b8860b);color:#191919">\u{1F451} KING RACE \u2014 beat the '+esc(kingCarOf().name)+' \u00b7 +50 coins</button>'; }""")

# ---------- 6. render(): listeners for mute toggle + King buttons (inside render, after NOS listener) ----------
rep(r"""    try{ spoolSound(); }catch(e){}
   });
  }
  function setDot(id,color)""",
    r"""    try{ spoolSound(); }catch(e){}
   });
   var dm=el("drag-mute"); if(dm) dm.addEventListener("click",function(){ var m=!dragMuted(); try{ localStorage.setItem("spoolclub_muted",JSON.stringify(m)); }catch(e){} muted=m; if(typeof paintMute==="function") paintMute(); if(m) engStop(); dm.textContent=m?"\u{1F507} Drag sound: OFF":"\u{1F50A} Drag sound: ON"; });
   var kb=el("king-btn"); if(kb) kb.addEventListener("click",function(){ clr(); engStop(); kingMode=true; keepRival=false; phase="idle"; render("\u{1F451} The King rolls to the line: a "+esc(kingCarOf().name)+", driven perfectly \u2014 elite reaction, no stumbles, full song, on today's track. Beat him for +50 coins and the crown."); });
   var kx=el("king-exit"); if(kx) kx.addEventListener("click",function(){ clr(); engStop(); kingMode=false; keepRival=false; phase="idle"; render("Standard races. The King keeps his crown \u2014 for now."); });
  }
  function setDot(id,color)""")

# ---------- 7. car change also kills the engine drone ----------
rep(r"""el("drag-car").addEventListener("change",function(){ clr(); keepRival=false;""",
    r"""el("drag-car").addEventListener("change",function(){ clr(); engStop(); keepRival=false;""")

# ---------- 8. oscLoop: engine pitch follows the launch needle ----------
rep(r"""   var bar=el("drag-rpm"); if(bar) bar.style.width=needle+"%";
   raf=requestAnimationFrame(oscLoop);""",
    r"""   var bar=el("drag-rpm"); if(bar) bar.style.width=needle+"%";
   engSet(needle);
   raf=requestAnimationFrame(oscLoop);""")

# ---------- 9. raceLoop: engine pitch follows the gear sweep + top-end speed ----------
rep(r"""    bar.style.width=pct+"%";
    if(pct>=100){ doShift(true); }""",
    r"""    bar.style.width=pct+"%";
    engSet(pct);
    if(pct>=100){ doShift(true); }""")
rep(r"""   var firstDone = (P.doneAbs>=0&&R.doneAbs<0)?P : (R.doneAbs>=0&&P.doneAbs<0)?R : null;""",
    r"""   if(P&&P.launched) engSet(Math.min(100,50+P.v*0.5));
   var firstDone = (P.doneAbs>=0&&R.doneAbs<0)?P : (R.doneAbs>=0&&P.doneAbs<0)?R : null;""")

# ---------- 10. doShift: shift blip on every shift ----------
rep(r"""  function doShift(auto){
   var bar=el("drag-rpm"); var pct=bar?parseFloat(bar.style.width||"0"):100;""",
    r"""  function doShift(auto){
   try{ tone(1500,900,0.07,"square",0.03); }catch(e){}
   var bar=el("drag-rpm"); var pct=bar?parseFloat(bar.style.width||"0"):100;""")

# ---------- 11. gearRev block gains the shake + smoke helper ----------
rep(r"""  function gearRev(dur){
   try{
    tone(240+pick.hp*0.35, 720+pick.hp*0.85, Math.max(0.3,dur*0.96), "sawtooth", 0.026);
    tone(900+pick.hp*0.5, 2500, Math.max(0.3,dur*0.9), "sine", 0.015, 0.05);
   }catch(e){}
  }""",
    r"""  function gearRev(dur){
   try{
    tone(240+pick.hp*0.35, 720+pick.hp*0.85, Math.max(0.3,dur*0.96), "sawtooth", 0.026);
    tone(900+pick.hp*0.5, 2500, Math.max(0.3,dur*0.9), "sine", 0.015, 0.05);
   }catch(e){}
  }
  function dragShakeSmoke(){
   try{
    var body=el("drag-body"); if(body){ body.classList.remove("dragshake"); void body.offsetWidth; body.classList.add("dragshake"); setTimeout(function(){ body.classList.remove("dragshake"); },320); }
    var you=el("drag-you"); var lane=you?you.parentNode:null;
    if(lane){ for(var i=0;i<3;i++){ (function(i){ var sm=document.createElement("div"); sm.className="smoke"; var sz=16+i*10; sm.style.cssText="left:"+(2+i*3)+"%;top:"+(10+i*7)+"px;width:"+sz+"px;height:"+sz+"px;opacity:.85;transition:all .9s ease-out"; lane.appendChild(sm); setTimeout(function(){ sm.style.transform="translate(-26px,-8px) scale(2.6)"; sm.style.opacity="0"; },30+i*60); setTimeout(function(){ if(sm.parentNode) sm.parentNode.removeChild(sm); },1150); })(i); } }
   }catch(e){}
  }""")

# ---------- 12. slipHTML: margin + verdict + perforation edges + best-slip footer; new signature ----------
a = s.index("  function slipHTML(){")
b = s.index("\n  function finish(t){")
assert a > 0 and b > a, "slipHTML slice anchors"
NEW_SLIP = r"""  function slipHTML(win,mov,lengths){
   function f(v,d){ return v===undefined||v<0?"\u2014":v.toFixed(d); }
   var rows=[
    ["R/T",(reactMs/1000).toFixed(3)+"s",(R.react).toFixed(3)+"s"],
    ["60'",f(P.sp["60'"],2)+"s",f(R.sp["60'"],2)+"s"],
    ["330'",f(P.sp["330'"],2)+"s",f(R.sp["330'"],2)+"s"],
    ["1/8 ET",f(P.sp["1/8"],2)+"s",f(R.sp["1/8"],2)+"s"],
    ["1/8 MPH",f(P.spM["1/8"],0),f(R.spM["1/8"],0)],
    ["1000'",f(P.sp["1000'"],2)+"s",f(R.sp["1000'"],2)+"s"],
    ["1/4 ET","<b>"+f(P.doneET,2)+"s</b>","<b>"+f(R.doneET,2)+"s</b>"],
    ["1/4 MPH","<b>"+f(P.spM["1/4"],0)+"</b>","<b>"+f(R.spM["1/4"],0)+"</b>"],
    ["MARGIN",(win?"+":"\u2212")+mov.toFixed(3)+"s",(win?"\u2212":"+")+mov.toFixed(3)+"s"]
   ];
   var s='<div style="background:#f4f1e8;color:#191919;border-radius:8px;padding:13px 15px;margin:12px 0;font-family:ui-monospace,Menlo,Consolas,monospace;text-align:left;box-shadow:0 4px 18px rgba(0,0,0,.4);border-left:3px dashed #b9b2a0;border-right:3px dashed #b9b2a0">';
   s+='<div style="text-align:center;font-weight:800;letter-spacing:2px;font-size:13px;border-bottom:2px dashed #999;padding-bottom:6px;margin-bottom:8px">SPOOL CLUB \u00b7 TIMESLIP \u00b7 \u00bc MILE</div>';
   s+='<table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr><td></td><td style="font-weight:700">YOU<br><span style="font-weight:400;font-size:11.5px">'+esc(pick.name)+'</span></td><td style="font-weight:700;text-align:right">RIVAL<br><span style="font-weight:400;font-size:11.5px">'+esc(rival.name)+'</span></td></tr>';
   rows.forEach(function(r){ s+='<tr><td style="color:#555;padding:2.5px 0">'+r[0]+'</td><td style="padding:2.5px 0">'+r[1]+'</td><td style="text-align:right;padding:2.5px 0">'+r[2]+'</td></tr>'; });
   s+='</table>';
   s+='<div style="text-align:center;font-weight:800;font-size:14px;border-top:2px dashed #999;margin-top:8px;padding-top:7px">'+(win?"\u{1F3C6} WIN":"\u{1F614} LOSS")+' \u00b7 by '+mov.toFixed(2)+'s ('+lengths.toFixed(1)+' car lengths)</div>';
   var bs=bestSlip[pick.id];
   if(bs&&bs.et!==undefined){ s+='<div style="text-align:center;font-size:11px;color:#555;border-top:1px dashed #bbb;margin-top:6px;padding-top:5px">BEST SLIP IN THIS CAR \u00b7 60\' '+f(bs.sp?bs.sp["60'"]:undefined,2)+'s \u00b7 1/8 '+f(bs.sp?bs.sp["1/8"]:undefined,2)+'s \u00b7 ET '+bs.et.toFixed(2)+'s @ '+(bs.mph?bs.mph.toFixed(0):"\u2014")+' mph'+(bs.date?' \u00b7 '+bs.date:'')+'</div>'; }
   s+='</div>';
   return s;
  }"""
s = s[:a] + NEW_SLIP + s[b:]
rep(r"""msg+=slipHTML();""", r"""msg+=slipHTML(win,mov,lengths);""")

# ---------- 13. finish(): engine off, stings, best-slip save, King resolution ----------
rep(r"""  function finish(t){
   phase="done"; clr();""",
    r"""  function finish(t){
   phase="done"; clr(); engStop();""")
rep(r"""   if(!bestET[pick.id]||myET<bestET[pick.id]-0.005){ bestET[pick.id]=Math.round(myET*100)/100; save("spoolclub_bestet",bestET); newBest=true; }""",
    r"""   if(!bestET[pick.id]||myET<bestET[pick.id]-0.005){ bestET[pick.id]=Math.round(myET*100)/100; save("spoolclub_bestet",bestET); newBest=true; }
   if(newBest){ bestSlip[pick.id]={rt:Math.round(reactMs)/1000,sp:JSON.parse(JSON.stringify(P.sp)),spM:JSON.parse(JSON.stringify(P.spM)),et:Math.round(myET*100)/100,mph:P.spM["1/4"]?Math.round(P.spM["1/4"]*10)/10:0,date:new Date().toISOString().slice(0,10)}; save("spoolclub_bestslip",bestSlip); }""")
rep(r"""    try{ coinSound(); }catch(e){}
    wins[pick.id]=""",
    r"""    try{ coinSound(); }catch(e){} winSting();
    wins[pick.id]=""")
rep(r"""    try{ loseSound(); }catch(e){}
    msg="\u{1F614} <b>OUTRUN.</b>""",
    r"""    try{ loseSound(); }catch(e){} loseSting();
    msg="\u{1F614} <b>OUTRUN.</b>""")
rep(r"""   if(newMPH&&mph) msg+="<br>\u{1F4A8} <b>NEW BEST TRAP SPEED</b>: "+mph.toFixed(0)+" mph";""",
    r"""   if(newMPH&&mph) msg+="<br>\u{1F4A8} <b>NEW BEST TRAP SPEED</b>: "+mph.toFixed(0)+" mph";
   if(kingMode){
    if(win){
     var kpay=kingApplyWin(kingState,week,kingWeekOfStr(week),new Date().toISOString().slice(0,10));
     save("spoolclub_king",kingState);
     if(kpay>0){ var kgot=earn("king",kpay); msg+="<br>\u{1F451} <b>DRAG KING SLAIN!</b> The "+esc(kingCarOf().name)+" is beaten"+(kgot?" \u2014 +"+kgot+" coins":"")+" and the crown is yours. Week of "+kingState.weekOf+"."; }
     renderGarageKing();
     kingMode=false;
    } else {
     msg+="<br><span style='font-size:13px'>\u{1F451} The King keeps his crown. Nothing lost \u2014 run it back, he's here all week.</span>";
    }
   }""")

# ---------- 14. onTap: engine starts on the STAGE tap; foul kills it; launch thump + shake + smoke ----------
rep(r"""keepRival=false; phase="tree1";""",
    r"""keepRival=false; phase="tree1"; engInit();""")
rep(r"""clr(); phase="foul"; render("\u{1F534} RED LIGHT""",
    r"""clr(); engStop(); phase="foul"; render("\u{1F534} RED LIGHT""")
rep(r"""    phase="racing"; lastT=performance.now(); sweepStart=0; simT=0; sweepSim=-1;
    try{ spoolSound(); }catch(e){}""",
    r"""    phase="racing"; lastT=performance.now(); sweepStart=0; simT=0; sweepSim=-1;
    try{ spoolSound(); }catch(e){}
    thump(); dragShakeSmoke();""")

# ---------- 15. the King races at full song: no haircut, elite reaction, no stumbles ----------
rep(r"""    R.stumbles=[{at:1.5+Math.random()*3,done:false},{at:4.5+Math.random()*3,done:false}];""",
    r"""    R.stumbles=[{at:1.5+Math.random()*3,done:false},{at:4.5+Math.random()*3,done:false}];
    if(kingMode){ R.A0=solveA0(rival.zero,rival.top); R.react=0.10; R.stumbles=[]; } // the King: full song, elite 0.10s reaction, never stumbles""")

io.open(PATH, "w", encoding="utf-8").write(s)
print("patch-drag-v6 OK: %d -> %d bytes (+%d)" % (orig_len, len(s), len(s) - orig_len))
