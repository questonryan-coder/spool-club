#!/usr/bin/env python3
# Spool Club v36: Mystery Drop + Double-Drop Saturday + Price Streak.
# Every replacement asserts its anchor count against the file's actual bytes.
import sys

IDX = "/home/hatch/workspace/spool-club/index.html"
SW = "/home/hatch/workspace/spool-club/sw.js"

src = open(IDX, encoding="utf-8").read()
fails = []

def rep(old, new, count=1, label=""):
    global src
    n = src.count(old)
    if n != count:
        fails.append(f"{label}: anchor count {n} != {count} :: {old[:80]!r}")
        return
    src = src.replace(old, new)

# --- A. CSS scroll-margin for the two new anchors ---
rep(" #drop-card,#battle,#drag-body,#garage,#pitcrew,#vault{scroll-margin-top:56px}",
    " #drop-card,#bonus-slot,#battle,#drag-body,#garage,#pitcrew,#vault,#pricestreak-body{scroll-margin-top:56px}",
    1, "A css")

# --- B. jump bar: Price Streak link ---
rep('<a href="#drag-body">Drag Strip</a>',
    '<a href="#drag-body">Drag Strip</a><a href="#pricestreak-body">Price Streak</a>',
    1, "B jumpbar")

# --- C. bonus slot container under the drop card ---
rep('  <div class="card" id="drop-card"></div>',
    '  <div class="card" id="drop-card"></div>\n  <div id="bonus-slot"></div>',
    1, "C bonus slot")

# --- D. Price Streak section after Spec Showdown ---
rep('  <div class="card"><div style="padding:16px" id="showdown-body"></div></div>\n </div>',
    '  <div class="card"><div style="padding:16px" id="showdown-body"></div></div>\n </div>\n\n'
    ' <div class="sec">\n'
    '  <h2>\U0001F4B2 Price Streak</h2>\n'
    '  <div class="card"><div style="padding:16px" id="pricestreak-body"></div></div>\n'
    ' </div>',
    1, "D ps section")

# --- E. Saturday / bonus state, right after today's car is picked ---
rep(" var di=dayIndex();\n var car=CARS[di % CARS.length];",
    " var di=dayIndex();\n"
    " var car=CARS[di % CARS.length];\n"
    " var _nowD=new Date();\n"
    " var isSat=(new Date(Date.UTC(_nowD.getFullYear(),_nowD.getMonth(),_nowD.getDate())).getUTCDay()===6);\n"
    " var bonusIdx=(di+24)%CARS.length;\n"
    " var bonusCar=CARS[bonusIdx];",
    1, "E sat state")

# --- F. mystery flag on the drop card ---
rep(" var collected=inGarage(car.id), passedToday=passed[tk]===car.id;",
    " var collected=inGarage(car.id), passedToday=passed[tk]===car.id;\n"
    " var myst=isSat&&!collected;",
    1, "F myst flag")

# --- G. drop art: silhouette under mystery ---
rep(""" if(car.art) html+='<img class="cardart" src="'+car.art+'" alt="'+esc(car.name)+'">';""",
    """ if(car.art) html+='<img class="cardart" src="'+car.art+'" alt="'+(myst?"Mystery drop":esc(car.name))+'"'+(myst?' style="filter:brightness(0)"':'')+'>';""",
    1, "G art")

# --- H. name/years under mystery ---
rep(""" html+='<div class="cbody"><div class="cname">'+esc(car.name)+'</div><div class="cyears">'+esc(car.years)+'</div>';""",
    r""" html+='<div class="cbody"><div class="cname">'+(myst?"??? \u2014 MYSTERY DROP":esc(car.name))+'</div>'+(myst?"":'<div class="cyears">'+esc(car.years)+'</div>');""",
    1, "H name")

# --- I. set chip hidden under mystery ---
rep(""" html+='<span class="setname">'+esc(SETS[car.set].name)+'</span>';""",
    """ if(!myst) html+='<span class="setname">'+esc(SETS[car.set].name)+'</span>';""",
    1, "I setname")

# --- J. specs grid + story guarded by !myst (line-based, ASCII markers) ---
lines = src.split("\n")
spec_markers = ['<div class="specs">', "<span>Engine</span>", "<span>Power</span>",
                "<span>Torque</span>", "car.zero+' s</b>", "<span>Top speed</span>"]
guarded = 0
story_done = 0
for i, ln in enumerate(lines):
    if "html+=" in ln and "if(!myst)" not in ln and any(m in ln for m in spec_markers):
        lines[i] = " if(!myst)" + ln
        guarded += 1
    if "<p class=\"story\">" in ln and "esc(car.story)" in ln and "</div>" in ln:
        lines[i] = (r""" if(myst) html+='<p class="story">Saturday special \u2014 today\u2019s drop is under wraps. Collect it and the sting reveal pulls the cover off.</p>';"""
                    + "\n if(!myst)" + ln)
        story_done += 1
src = "\n".join(lines)
if guarded != 6:
    fails.append(f"J specs: guarded {guarded} lines != 6")
if story_done != 1:
    fails.append(f"J story: replaced {story_done} != 1")

# --- K. auction question masked under mystery ---
rep("esc(car.auction.q)",
    r"""(myst?"What is today\u2019s mystery car worth? The name stays under wraps \u2014 call the money.":esc(car.auction.q))""",
    1, "K auction q")

# --- L. auction note (rendered) masked under mystery ---
rep("esc(car.auction.note)",
    r"""(myst?"The answer stays under wraps until the cover comes off.":esc(car.auction.note))""",
    1, "L auction note")

# --- M. auction note (click handler) masked under mystery ---
rep(':"")+car.auction.note;',
    r''':"")+(myst?"The answer stays under wraps until the cover comes off.":car.auction.note);''',
    1, "M handler note")

# --- N. BUG FIX: acorr self-reference made the Auction Game unwinnable (NaN) ---
rep(" var acorr=(acorr-arot+3)%3;",
    " var acorr=(car.auction.correct-arot+3)%3;",
    1, "N acorr fix")

# --- O. Saturday Double Drop block, inserted before the giveaway door block ---
bonus_block = r""" // ===== Saturday Double Drop: a second, bonus collectible every Saturday =====
 (function(){
  var slot=document.getElementById("bonus-slot"); if(!slot) return;
  if(!isSat) return;
  var bDone=!!coins.earned[tk+":collect2"];
  var bOwned=inGarage(bonusCar.id);
  var bMyst=!bDone;
  var bh='<div class="card '+bonusCar.rarity.toLowerCase()+'" style="margin-top:14px">';
  if(bonusCar.art) bh+='<img class="cardart" src="'+bonusCar.art+'" alt="'+(bMyst?"Mystery bonus drop":esc(bonusCar.name))+'"'+(bMyst?' style="filter:brightness(0)"':'')+'>';
  bh+='<div class="band '+bonusCar.rarity.toLowerCase()+'"><span>\u{1F381} SATURDAY BONUS DROP</span><span>'+(bMyst?"UNDER WRAPS":bonusCar.rarity.toUpperCase())+'</span></div>';
  bh+='<div class="cbody"><div class="cname">'+(bMyst?"??? \u2014 MYSTERY BONUS":esc(bonusCar.name))+'</div>';
  if(!bMyst) bh+='<div class="cyears">'+esc(bonusCar.years)+'</div>';
  bh+='<p class="story">'+(bMyst?"A second car drops every Saturday \u2014 also under wraps until you collect it. It parks in your garage like any other drop, stamps and all.":(bOwned?"You already own this one \u2014 Saturday\u2019s bonus coins are yours anyway.":"Saturday only: a bonus legend on top of today\u2019s drop. It counts toward your sets, your garage value and your rank like any other car."))+'</p>';
  if(founding&&!bMyst) bh+='<span class="founding">\u2605 FOUNDING SEASON \u2014 BONUS DROP</span>';
  bh+='<div class="actions">';
  if(bDone) bh+='<div class="done-note">\u2713 Bonus collected \u2014 see you next Saturday</div>';
  else bh+='<button class="btn-collect" id="b-collect2">+ COLLECT THE BONUS \u00b7 +10 COINS</button>';
  bh+='</div></div></div>';
  slot.innerHTML=bh;
  var bb=document.getElementById("b-collect2");
  if(bb) bb.addEventListener("click",function(){
    var isNew=!inGarage(bonusCar.id);
    if(isNew){ garage.push({id:bonusCar.id,day:di,founding:founding,bonus:true}); save("spoolclub_garage",garage); }
    earn("collect2",10);
    if(isNew) playSting(bonusCar,false); else { try{ coinSound(); }catch(e){} location.reload(); }
  });
 })();

"""
rep(" // ===== Giveaway door", bonus_block + " // ===== Giveaway door", 1, "O bonus block")

# --- P. Vault: never stock today's Saturday bonus ---
rep(" var missed=CARS.filter(function(c,idx){ return idx<di && idx!==di%CARS.length && !inGarage(c.id); });",
    " var missed=CARS.filter(function(c,idx){ return idx<di && idx!==di%CARS.length && !(isSat&&idx===bonusIdx) && !inGarage(c.id); });",
    1, "P vault")

# --- Q. Recap: a bonus-only collect is not "Collected the <main car>" ---
rep("garage.some(function(g){ return g.day===ydi; })",
    "garage.some(function(g){ return g.day===ydi && !g.bonus; })",
    1, "Q recap")

# --- R. Price Streak block, inserted before the Yesterday recap ---
ps_block = r""" // ===== Price Streak: higher / lower on book value, one chain a day =====
 var psGame=load("spoolclub_pricestreak",null);
 (function(){
  var pb=document.getElementById("pricestreak-body"); if(!pb) return;
  function fig(c){ return c.val; }
  function fmtFig(v){ return v>=1000 ? ("$"+(Math.round(v/100)/10)+"M") : ("$"+v+"k"); }
  function nextChallenger(st){
   var idx=st.cursor, guard=0;
   while(guard<96){
    idx=(idx+11)%CARS.length; guard++;
    if(st.used.indexOf(idx)>=0) continue;
    if(fig(CARS[idx])===fig(CARS[st.ref])) continue;
    return idx;
   }
   return -1;
  }
  function freshState(){
   var start=(di*7+3)%CARS.length;
   var st={d:di,ref:start,cursor:start,used:[start],streak:0,over:false,banked:false,lastCh:-1,ch:-1};
   st.ch=nextChallenger(st);
   if(st.ch>=0) st.cursor=st.ch; else st.over=true;
   return st;
  }
  if(!psGame||psGame.d!==di||typeof psGame.ref!=="number"){ psGame=freshState(); save("spoolclub_pricestreak",psGame); }
  function endGame(banked){
   psGame.over=true; psGame.banked=!!banked;
   var pay=Math.min(2*psGame.streak,10);
   if(pay>0){ if(earn("pricestreak",pay)){ try{ coinSound(); }catch(e){} } }
   save("spoolclub_pricestreak",psGame);
   var ce=document.getElementById("st-coins"); if(ce) ce.textContent=coins.bal;
   renderPS();
  }
  function carBox(c,figTxt,gold){
   return '<div style="flex:1;background:#0d1015;border:1px solid '+(gold?"var(--gold)":"var(--line)")+';border-radius:10px;padding:9px;text-align:center">'+(c&&c.art?'<img src="'+c.art+'" style="width:100%;border-radius:7px;margin-bottom:6px">':'')+'<div style="font-weight:700;font-size:14.5px">'+(c?esc(c.name):"\u2014")+'</div><div style="font-size:12.5px;color:var(--mut)">'+(c?esc(c.years):"")+'<br>Book value <b style="color:var(--gold)">'+figTxt+'</b></div></div>';
  }
  function renderPS(){
   var st=psGame, ref=CARS[st.ref];
   var h='<p style="font-size:14px;color:#d7dde7">Call it: is the challenger\u2019s <b>book value</b> higher or lower than the car on the stand? Every right call grows your streak \u2014 2 coins per call, up to +10, paid when the run ends. One run a day.</p>';
   h+='<div style="display:flex;gap:10px;align-items:stretch;margin:12px 0">';
   h+=carBox(ref,fmtFig(fig(ref)),false);
   if(st.over){ var ch2=st.lastCh>=0?CARS[st.lastCh]:null; h+=carBox(ch2,ch2?fmtFig(fig(ch2)):"\u2014",false); }
   else { var ch=CARS[st.ch]; h+=carBox(ch,"???",true); }
   h+='</div>';
   h+='<div style="text-align:center;font-size:15px;margin-bottom:10px">\u{1F525} Streak: <b>'+st.streak+'</b>'+(st.streak>0?' \u00b7 worth '+Math.min(2*st.streak,10)+' coins if you bank now':'')+'</div>';
   if(st.over){
    h+='<div class="gnote" style="display:block;text-align:center">'+(st.banked?("\u{1F4B0} Banked it \u2014 streak of "+st.streak+", +"+Math.min(2*st.streak,10)+" coins."):("\u274C The market took this one \u2014 streak of "+st.streak+", +"+Math.min(2*st.streak,10)+" coins."))+' The market reopens tomorrow.</div>';
   } else {
    h+='<div style="display:flex;gap:10px"><button class="btn-collect ps-call" data-call="higher" style="flex:1">\u2B06\uFE0F HIGHER</button><button class="btn-collect ps-call" data-call="lower" style="flex:1;background:linear-gradient(180deg,#ff9d5c,#d63a3a)">\u2B07\uFE0F LOWER</button></div>';
    if(st.streak>0) h+='<button class="opt" id="ps-bank" style="width:100%;margin-top:10px;text-align:center;font-weight:800;border-color:var(--gold);color:var(--gold)">\u{1F4B0} BANK IT \u00b7 +'+Math.min(2*st.streak,10)+' COINS</button>';
   }
   pb.innerHTML=h;
   pb.querySelectorAll(".ps-call").forEach(function(b){ b.addEventListener("click",function(){
    var call=b.getAttribute("data-call"), chC=CARS[psGame.ch], refC=CARS[psGame.ref];
    var higher=fig(chC)>fig(refC);
    var right=(call==="higher")===higher;
    psGame.lastCh=psGame.ch;
    if(right){
     psGame.streak+=1; psGame.ref=psGame.ch; psGame.used.push(psGame.ch);
     var nx=nextChallenger(psGame);
     if(nx<0){ save("spoolclub_pricestreak",psGame); endGame(true); return; }
     psGame.ch=nx; psGame.cursor=nx; save("spoolclub_pricestreak",psGame);
     try{ blipSound(); }catch(e){}
     renderPS();
    } else {
     save("spoolclub_pricestreak",psGame);
     try{ loseSound(); }catch(e){}
     endGame(false);
    }
   });});
   var bk=document.getElementById("ps-bank"); if(bk) bk.addEventListener("click",function(){ endGame(true); });
  }
  renderPS();
 })();

"""
rep(" // ===== Yesterday recap =====", ps_block + " // ===== Yesterday recap =====", 1, "R ps block")

if fails:
    print("PATCH ABORTED — no files written:")
    for f in fails:
        print(" -", f)
    sys.exit(1)

open(IDX, "w", encoding="utf-8").write(src)

sw = open(SW, encoding="utf-8").read()
if sw.count("const CACHE = 'spoolclub-v35';") != 1:
    print("PATCH ABORTED — sw.js anchor missing (index.html already written!)")
    sys.exit(1)
open(SW, "w", encoding="utf-8").write(sw.replace("const CACHE = 'spoolclub-v35';", "const CACHE = 'spoolclub-v36';"))

print("PATCH OK: index.html + sw.js (v36) written")
