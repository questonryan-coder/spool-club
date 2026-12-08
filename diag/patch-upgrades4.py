import io
def rep(s, old, new, path, n=1):
    c = s.count(old); assert c == n, (path, old[:60], c)
    return s.replace(old, new)

s = io.open("index.html", encoding="utf-8").read()

# --- CSS: jump bar + scroll margin ---
s = rep(s, ".stats{display:flex;gap:8px;justify-content:center;margin:16px 0 4px;flex-wrap:wrap}",
 ".stats{display:flex;gap:8px;justify-content:center;margin:16px 0 4px;flex-wrap:wrap}\n #jumpbar{position:sticky;top:0;z-index:40;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;background:rgba(10,12,16,.94);padding:8px 4px;border-bottom:1px solid #232833}\n #jumpbar a{color:var(--ink);text-decoration:none;font-size:13px;font-weight:700;padding:7px 11px;border:1px solid #232833;border-radius:999px;background:#12151c}\n #drop-card,#battle,#drag-body,#garage,#pitcrew,#vault{scroll-margin-top:56px}", "css")

# --- HTML: recap slot + jump bar ---
s = rep(s, '  <div id="streak-bar"></div>', '  <div id="streak-bar"></div>\n  <div id="recap"></div>', "recap-div")
s = rep(s, " </header>", ' </header>\n <nav id="jumpbar"><a href="#drop-card">Drop</a><a href="#battle">Battle</a><a href="#drag-body">Drag Strip</a><a href="#garage">Garage</a><a href="#pitcrew">Pit Crew</a><a href="#vault">Vault</a></nav>', "jumpbar")

# --- Record Book block before Collection Sets ---
s = rep(s, '  <h2>Collection Sets</h2>',
 '  <h2>\U0001F4D6 Club Record Book</h2>\n  <div id="recordbook"></div>\n\n  <h2>Collection Sets</h2>', "recordbook-html")

# --- Set-completion bonus ---
s = rep(s, " var setsDone=0;", ' var setsDone=0;\n var setBonus=load("spoolclub_setbonus",{});', "setbonus-state")
s = rep(s, "var doneSet = got===all.length; if(doneSet) setsDone++;",
 'var doneSet = got===all.length; if(doneSet){ setsDone++; if(!setBonus[k]){ setBonus[k]=true; save("spoolclub_setbonus",setBonus); coins.bal+=100; save("spoolclub_coins",coins); var scx=document.getElementById("st-coins"); if(scx) scx.textContent=coins.bal; } }', "setbonus-pay")
s = rep(s, "(doneSet?' <span style=\"color:var(--gold)\">★ COMPLETE</span>':'')",
 "(doneSet?' <span style=\"color:var(--gold)\">★ COMPLETE · +100 COINS</span>':'')", "setbonus-label")

# --- Recap + Record Book logic, before the garage-value IIFE ---
logic = r"""
 // ===== Yesterday recap =====
 (function(){
  var rb=document.getElementById("recap"); if(!rb||di<1) return;
  var ydi=di-1, yd=new Date(); yd.setDate(yd.getDate()-1);
  var yk=yd.getFullYear()+"-"+(yd.getMonth()+1)+"-"+yd.getDate();
  var ycar=CARS[ydi%CARS.length]; if(!ycar) return;
  var parts=[];
  if(garage.some(function(g){ return g.day===ydi; })) parts.push("Collected the "+esc(ycar.name));
  else if(typeof passed!=="undefined"&&passed[yk]===ycar.id) parts.push("Passed on the "+esc(ycar.name));
  var g=game[yk];
  if(g){ var arot=(ydi+(ydi%CARS.length))%3, acorr=(ycar.auction.correct-arot+3)%3, win=g.pick===acorr;
   parts.push("Auction "+(win?"\u2705":"\u274C")+(g.stake?(win?" \u00b7 stake won +20":" \u00b7 stake lost \u221210"):"")); }
  if(drives[yk]){ var dc=CARS.filter(function(x){ return x.id===drives[yk]; })[0]; if(dc) parts.push("Battle pick: "+esc(dc.name)); }
  var qz2=quiz[yk];
  if(qz2){ var qq=QUIZ[(ydi*5+2)%QUIZ.length], qrot=ydi%3, qcorr=(qq.correct-qrot+qq.options.length)%qq.options.length; parts.push("Quiz "+(qz2.pick===qcorr?"\u2705":"\u274C")); }
  var sd2=showdown[yk];
  if(sd2){ var MT=[{k:"hp",low:false},{k:"top",low:false},{k:"zero",low:true}][ydi%3];
   var sa=CARS[(ydi*11+3)%CARS.length], sb2=CARS[(ydi*17+9)%CARS.length], gd=0;
   while((sb2.id===sa.id||sb2[MT.k]===sa[MT.k])&&gd<60){ sb2=CARS[(CARS.indexOf(sb2)+1)%CARS.length]; gd++; }
   var sw2=MT.low?(sa[MT.k]<sb2[MT.k]?sa:sb2):(sa[MT.k]>sb2[MT.k]?sa:sb2);
   parts.push("Showdown "+(sd2.pick===sw2.id?"\u2705":"\u274C")); }
  if(!parts.length) return;
  rb.innerHTML='<div style="text-align:center;font-size:13.5px;color:var(--mut);margin-top:10px">\u{1F4C5} <b style="color:var(--ink)">Yesterday</b> \u00b7 '+parts.join(" \u00b7 ")+'</div>';
 })();

 // ===== Club Record Book =====
 (function(){
  var bk=document.getElementById("recordbook"); if(!bk) return;
  var rows=Object.keys(bestET).map(function(id){ var c=CARS.filter(function(x){ return x.id===id; })[0]; return c?{c:c,et:bestET[id],mph:bestMPH[id]}:null; }).filter(Boolean);
  rows.sort(function(a,b){ return a.et-b.et; });
  if(!rows.length){ bk.innerHTML='<div class="empty">No times on the board yet \u2014 set one on the Drag Strip.</div>'; return; }
  var h="";
  rows.forEach(function(r,i){ h+='<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #232833;border-radius:10px;margin-bottom:6px;background:#0d1015"><span>'+(i===0?"\u{1F451} ":"")+'<b>'+esc(r.c.name)+'</b>'+(isElite(r.c.id)?' \u2B50 ELITE':'')+'</span><span style="color:var(--gold);font-weight:800">'+r.et.toFixed(2)+'s'+(r.mph?' \u00b7 '+Math.round(r.mph)+' mph':'')+'</span></div>'; });
  bk.innerHTML=h;
 })();
"""
s = rep(s, " // ===== garage value + club rank =====", logic + "\n // ===== garage value + club rank =====", "logic")
io.open("index.html", "w", encoding="utf-8").write(s)
print("upgrades applied")

sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v28") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v28", "spoolclub-v29"))
print("sw v29")
