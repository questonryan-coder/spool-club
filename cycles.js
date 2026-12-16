// Spool Club CYCLES — analyze/improve/upgrade loop (owner 2026-12-16).
// Side-view arcade, pink-slip concept direction. Additive only.
(function(){
"use strict";
var KEY="spoolclub_cycles_v1";
function load(){ try{ var s=JSON.parse(localStorage.getItem(KEY)||"null"); if(s&&typeof s==="object") return s; }catch(e){}
 return {}; }
var S=load(); try{ if(!sessionStorage.getItem("cy_sess_start")) sessionStorage.setItem("cy_sess_start",Date.now()); }catch(e){}
/* v447 STATE SANITIZE — corrupt/legacy entries never poison stats with NaN */
(function(){ if(Array.isArray(S.passLog)) S.passLog=S.passLog.filter(function(r){return r&&isFinite(r.et)&&r.et>2&&r.et<60;}).map(function(r){r.et=+r.et;r.mph=isFinite(r.mph)?Math.max(0,Math.min(400,+r.mph)):0;r.win=!!r.win;return r;}).slice(0,120); else if(S.passLog) S.passLog=[];
 if(S.rivalry&&typeof S.rivalry==="object") Object.keys(S.rivalry).forEach(function(k){var r=S.rivalry[k]; if(!r||!isFinite(r.w)||!isFinite(r.l)) delete S.rivalry[k]; else {r.w=Math.max(0,r.w|0);r.l=Math.max(0,r.l|0);}});
 if(S.raceDays&&typeof S.raceDays==="object") Object.keys(S.raceDays).forEach(function(k){ if(!isFinite(S.raceDays[k])||S.raceDays[k]<0) delete S.raceDays[k]; });
 if(S.life&&(!isFinite(S.life.races)||S.life.races<0)) delete S.life; })();
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function dayKey(d){ d=d||new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
var css=[
"#cy-card{margin:0 0 12px;background:linear-gradient(180deg,#0a1626,#050a14);border:2px solid #37e6ff;border-radius:16px;padding:14px;box-shadow:0 0 22px rgba(55,230,255,.3);color:#e8ecf1;text-align:center}",
"#cy-card .cy-h{font-weight:900;font-style:italic;font-size:clamp(19px,5vw,26px);color:#37e6ff;text-shadow:0 0 14px rgba(55,230,255,.8),0 2px 0 #000}",
"#cy-card .cy-note{color:#9fb0c3;font-size:13px;margin:6px 0}",
"#cy-card button{min-height:48px;padding:0 18px;border-radius:999px;font-weight:900;font-size:15px;cursor:pointer;border:2px solid #37e6ff;background:#0a1622;color:#37e6ff;margin:4px}",
"#cy-card button.cy-go{border-color:#ff2ea6;background:linear-gradient(180deg,#ff2ea6,#b3006b);color:#fff}",
"#cy-card button:focus-visible{outline:3px solid #ffd23f;outline-offset:3px}",
".cy-tree{display:flex;gap:10px;justify-content:center;margin:10px 0}",
".cy-bulb{width:34px;height:34px;border-radius:50%;background:#1a2233;border:3px solid #2a3342}",
".cy-bulb.amber{background:#ffb300;box-shadow:0 0 22px #ffb300}",
".cy-bulb.green{background:#37d67a;box-shadow:0 0 26px #37d67a}",
".cy-bulb.red{background:#ff3b30;box-shadow:0 0 26px #ff3b30}",
"#cy-rt{font-size:clamp(22px,6vw,34px);font-weight:900;font-style:italic;color:#ffd23f;text-shadow:0 2px 0 #000;min-height:40px}",
"#cy-card details.cy-fold{margin:12px 0;border:2px solid #1c2a3d;border-radius:14px;padding:4px 10px;background:rgba(10,22,38,.55)}",
"#cy-card details.cy-fold>summary{min-height:48px;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:900;font-style:italic;color:#ffd23f;cursor:pointer;list-style:none}",
"#cy-card details.cy-fold>summary:focus-visible{outline:3px solid #ffd23f;outline-offset:3px;border-radius:10px}",
"#cy-card.cy-hc{background:#000;border-color:#fff;color:#fff;box-shadow:none}",
"#cy-card.cy-hc .cy-note{color:#fff}",
"#cy-card.cy-hc button{border-color:#fff;color:#fff;background:#000}",
"#cy-card.cy-rm *{animation:none!important;transition:none!important;scroll-behavior:auto!important}",
"@media(prefers-reduced-motion:reduce){#cy-card *{animation:none!important;transition:none!important}}"
].join("\n");
var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);

/* v235 TREE TRAINER — practice the holeshot between races.
   Amber-amber-amber-GREEN, tap as fast as you can. Best RT kept. */
var tt={phase:"idle",t0:0,timers:[]};
function ttHTML(){
 var best=S.bestRT?("Best reaction: <b style='color:#ffd23f'>"+S.bestRT.toFixed(3)+"s</b>"+(S.bestRT<0.15?" — PRO TREE MATERIAL! 🔥":S.bestRT<0.25?" — sharp!":"")):"No time yet — set one, champ.";
 return '<div class="cy-h">🚦 TREE TRAINER</div>'+
 '<div class="cy-note">Holeshots win pink slips. Watch the ambers, smash LAUNCH on GREEN. Jump early = red light.</div>'+
 '<div class="cy-tree"><span class="cy-bulb" id="cy-b0"></span><span class="cy-bulb" id="cy-b1"></span><span class="cy-bulb" id="cy-b2"></span><span class="cy-bulb" id="cy-bg"></span></div>'+
 '<div id="cy-rt" aria-live="polite">'+(tt.msg||"READY?")+'</div>'+
 '<div class="cy-note">'+best+(S.ttPlays?" · "+S.ttPlays+" tries":"")+'</div>'+
 '<button type="button" class="cy-go" id="cy-start">START THE TREE</button>'+
 '<button type="button" id="cy-launch">🚀 LAUNCH!</button>';
}
function bulbs(cls){ [0,1,2].forEach(function(i){ var b=document.getElementById("cy-b"+i); if(b) b.className="cy-bulb"+(cls[i]?" "+cls[i]:""); });
 var g=document.getElementById("cy-bg"); if(g) g.className="cy-bulb"+(cls[3]?" "+cls[3]:""); }
function ttClear(){ tt.timers.forEach(clearTimeout); tt.timers=[]; }
function ttStart(){
 ttClear(); tt.phase="staging"; tt.msg="STAGED… watch the ambers 👀"; paintCard(true);
 var gap=450+Math.random()*250;
 [0,1,2].forEach(function(i){ tt.timers.push(setTimeout(function(){
   var c=["","","",""]; for(var j=0;j<=i;j++) c[j]="amber"; bulbs(c);
   try{ if(window.__spoolSfx&&window.__spoolSfx.beep) window.__spoolSfx.beep(440); }catch(e){}
 },600+i*gap)); });
 tt.timers.push(setTimeout(function(){
   tt.phase="green"; tt.t0=performance.now(); bulbs(["amber","amber","amber","green"]);
   var rt=document.getElementById("cy-rt"); if(rt) rt.textContent="GREEN! GO GO GO!!!";
   try{ if(window.__spoolSfx&&window.__spoolSfx.beep) window.__spoolSfx.beep(880); }catch(e){}
 },600+3*gap));
}
function ttLaunch(){
 if(tt.phase==="staging"){ ttClear(); tt.phase="idle"; tt.msg="🔴 RED LIGHT! You jumped. Ricky is laughing.";
   bulbs(["red","red","red","red"]); S.ttPlays=(S.ttPlays||0)+1; S.redLights=(S.redLights||0)+1; save(); setTimeout(function(){paintCard(true);},900); return; }
 if(tt.phase!=="green") return;
 var rt=(performance.now()-tt.t0)/1000; tt.phase="idle"; S.ttPlays=(S.ttPlays||0)+1;
 S.rtLog=S.rtLog||[]; S.rtLog.unshift(Math.round(rt*1000)/1000); S.rtLog=S.rtLog.slice(0,10); var pb=!S.bestRT||rt<S.bestRT; if(pb) S.bestRT=Math.round(rt*1000)/1000; save();
 tt.msg="⚡ "+rt.toFixed(3)+"s"+(pb?" — NEW BEST! 🏆":rt<0.15?" — PRO! 🔥":rt<0.25?" — sharp!":" — again, faster!");
 paintCard(true);
 try{ if(pb&&window.__spoolArcade&&window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){}
}
/* v236 DIAL-IN — call your ET like Dex. Closest call pays. */
var STORE=/[?&](store|console|xbox)=1/.test(location.search||"")||/[?&]source=store/.test(location.search||"");
function dialHTML(){
 var d=S.dial||12.60;
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🎯 DIAL-IN CHALLENGE</div>'+
 '<div class="cy-note">Dex \u201cDial-In\u201d Park style: call your ET before the race. Within 0.05s = <b>DEAD ON</b>'+(STORE?'':' +25 coins')+'; within 0.15s = close'+(STORE?'':' +10 coins')+'.</div>'+
 '<div id="cy-dial-val" style="font-size:30px;font-weight:900;color:#ffd23f">'+Number(d).toFixed(2)+'s</div>'+
 '<input type="range" id="cy-dial" min="7" max="20" step="0.01" value="'+d+'" aria-label="Dial-in ET seconds" style="width:min(420px,90%);accent-color:#ff2ea6;min-height:44px">'+
 '<div class="cy-note">'+(S.dialArmed?'<b style="color:#37d67a">DIALED IN at '+Number(S.dialArmed).toFixed(2)+'s — go race!</b>':(S.dialLast||'Set it, arm it, race the Drag Strip.'))+'</div>'+
 '<button type="button" class="cy-go" id="cy-arm">'+(S.dialArmed?'RE-ARM DIAL':'ARM MY DIAL')+'</button>';
}
function hookDial(){
 if(!window.__spoolArcade||window.__spoolArcade.__cyHooked) return;
 var orig=window.__spoolArcade.finish;
 window.__spoolArcade.finish=function(run){
  var note=orig(run)||"";
  try{ if(run&&run.counts&&run.et>0&&S.dialArmed){
   var diff=Math.abs(run.et-S.dialArmed), dial=S.dialArmed; S.dialArmed=0;
   S.dialTries=(S.dialTries||0)+1; if(diff<=0.05){ S.dialDead=(S.dialDead||0)+1; if(!STORE&&window.__spoolCoins) window.__spoolCoins.add(25);
     S.dialLast="🎯 DEAD ON! Dialed "+dial.toFixed(2)+", ran "+run.et.toFixed(2)+".";
     note+="<br>🎯 <b>DIAL-IN DEAD ON!</b> Called "+dial.toFixed(2)+"s, ran "+run.et.toFixed(2)+"s"+(STORE?"":' — <b>+25 coins</b>')+". Dex is SWEATING.";
     try{ if(window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){}
   } else if(diff<=0.15){ S.dialClose=(S.dialClose||0)+1; if(!STORE&&window.__spoolCoins) window.__spoolCoins.add(10);
     S.dialLast="🎯 Close! Dialed "+dial.toFixed(2)+", ran "+run.et.toFixed(2)+" ("+diff.toFixed(2)+" off).";
     note+="<br>🎯 <b>DIAL-IN CLOSE</b> — "+diff.toFixed(2)+"s off your call"+(STORE?"":' — <b>+10 coins</b>')+".";
   } else { S.dialLast="🎯 Dialed "+dial.toFixed(2)+", ran "+run.et.toFixed(2)+" ("+diff.toFixed(2)+" off). Run it back.";
     note+="<br>🎯 Dial-in missed by "+diff.toFixed(2)+"s — call it tighter next pass."; }
   save(); setTimeout(function(){paintCard(true);},60);
  }}catch(e){}
  return note;
 };
 window.__spoolArcade.__cyHooked=true;
}
hookDial(); setTimeout(hookDial,900);
/* v237 CREW GARAGE — rival dossiers, know who you're racing */
var CREW=[
 {n:"MIA \u201cBOOST\u201d REYES",c:"NEON CREW",car:"Boosted street coupe",style:"Leaves HARD, shifts early, lives on the holeshot.",weak:"Beat her reaction and she chases — mistakes follow.",col:"#37e6ff"},
 {n:"DEX \u201cDIAL-IN\u201d PARK",c:"SLIP SYNDICATE",car:"Bracket-tuned sedan",style:"Runs his number every pass. Ice cold, metronome shifts.",weak:"Run YOUR number cleaner. Dial-In Challenge is his kryptonite.",col:"#ffd23f"},
 {n:"RICKY \u201cSLIP\u201d VALDEZ",c:"TURBO KING",car:"Pink-slip legend machine",style:"Full send, late shifts, nitrous like he stole it.",weak:"Perfect shifts + clean launch. He overcooks the top end.",col:"#ff2ea6"}];
function crewHTML(){
 var ps={}; try{ ps=window.__spoolPinkSlip?window.__spoolPinkSlip.state():{}; }catch(e){}
 var ix=S.crewIx||0, r=CREW[ix%3];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:'+r.col+'">👥 CREW GARAGE</div>'+
 '<div style="font-weight:900;font-size:19px;margin-top:6px">'+esc(r.n)+' <span style="color:'+r.col+'">· '+esc(r.c)+'</span></div>'+
 '<div class="cy-note">🏎️ '+esc(r.car)+'<br>Style: '+esc(r.style)+'<br><b style="color:#37d67a">How to beat them:</b> '+esc(r.weak)+'</div>'+
 '<div class="cy-note">Bracket night '+(ps.night||1)+' · Titles won: '+(ps.titles||0)+(ps.active?' · <b style="color:#ff2ea6">BRACKET LIVE — pot '+ps.pot+'</b>':'')+'</div>'+
 '<button type="button" id="cy-crew-next">NEXT RIVAL ▶</button>';
}
/* v238 SHIFT SCHOOL — nail the perfect-shift window */
var ss={run:false,pos:0,dir:1,raf:0,streak:0};
function shiftHTML(){
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">🎓 SHIFT SCHOOL</div>'+
 '<div class="cy-note">The needle sweeps — smash SHIFT inside the green. Perfect = streak. Three perfects = COMBO school champ.</div>'+
 '<div style="position:relative;height:30px;background:#1a0b0b;border:2px solid #2a3342;border-radius:999px;overflow:hidden;margin:10px auto;max-width:460px">'+
 '<div style="position:absolute;left:72%;width:14%;top:0;bottom:0;background:rgba(55,214,122,.75)"></div>'+
 '<div style="position:absolute;left:86%;width:14%;top:0;bottom:0;background:rgba(255,59,48,.65)"></div>'+
 '<div id="cy-needle" style="position:absolute;left:0;top:0;bottom:0;width:6px;background:#fff;box-shadow:0 0 12px #fff"></div></div>'+
 '<div id="cy-shift-msg" aria-live="polite" style="font-weight:900;font-size:18px;color:#ffd23f;min-height:26px">'+(ss.msg||'READY?')+'</div>'+
 '<div class="cy-note">Best streak: <b>'+(S.shiftBest||0)+'</b>'+(S.shiftPlays?' · '+S.shiftPlays+' shifts':'')+'</div>'+
 '<button type="button" class="cy-go" id="cy-shift-start">START SWEEP</button>'+
 '<button type="button" id="cy-shift-hit">⚙️ SHIFT!</button>';
}
function ssTick(){
 if(!ss.run) return;
 ss.pos+=ss.dir*1.9; if(ss.pos>=100){ss.pos=100;ss.dir=-1;} if(ss.pos<=0){ss.pos=0;ss.dir=1;}
 var n=document.getElementById("cy-needle"); if(n) n.style.left="calc("+ss.pos+"% - 3px)";
 ss.raf=requestAnimationFrame(ssTick);
}
function ssStart(){ ss.run=true; ss.pos=0; ss.dir=1; ss.msg="SWEEPING… hit the green!"; paintCard(true);
 cancelAnimationFrame(ss.raf); ss.raf=requestAnimationFrame(ssTick); }
function ssHit(){
 if(!ss.run) return; ss.run=false; cancelAnimationFrame(ss.raf);
 S.shiftPlays=(S.shiftPlays||0)+1;
 if(ss.pos>=72&&ss.pos<=86){ S.shiftHits=(S.shiftHits||0)+1; ss.streak++; ss.msg="✨ PERFECT SHIFT ×"+ss.streak+"!";
   if(ss.streak>(S.shiftBest||0)) S.shiftBest=ss.streak;
   if(ss.streak>=3){ try{ if(window.__spoolArcade&&window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){} ss.msg+=" COMBO CHAMP! 📣"; }
 } else if(ss.pos>86){ ss.streak=0; ss.msg="🔴 REDLINE! Too late — engine hates you."; }
 else { ss.streak=0; ss.msg="🐌 SHORT SHIFT at "+Math.round(ss.pos)+"%. Wait for the green."; }
 save(); paintCard(true);
 var n=document.getElementById("cy-needle"); if(n) n.style.left="calc("+ss.pos+"% - 3px)";
}

/* v239 THEME GARAGE — owner loves 4 concepts, trial/error best.
   Blend: pink-slip neon / desert sunset / 2030 future / retro chrome.
   One tap re-skins cards, banner, cabinet panel, race backdrop. */
var THEMES=[
 {id:"neon",n:"🏁 PINK-SLIP NEON",d:"Hot pink + cyan night bracket"},
 {id:"desert",n:"🌵 DESERT SUNSET",d:"Golden hour, saguaro silhouettes, dust"},
 {id:"future",n:"🛸 2030 FUTURE",d:"Clean glass, ice blue, holograms"},
 {id:"chrome",n:"🪩 RETRO CHROME",d:"Silver, orange, 80s arcade cabinet"},
 {id:"blend",n:"🌈 BLEND ALL FOUR",d:"Sunset sky, neon trim, chrome, future glass"}];
var themeCss=[
"body.cy-desert{background:linear-gradient(180deg,#2b1055 0%,#7597de 0,#ff7e47 34%,#ffb347 55%,#3a1c2e 100%) fixed}",
"body.cy-desert #cy-card{background:linear-gradient(180deg,rgba(58,28,46,.96),rgba(26,12,24,.97));border-color:#ffb347;box-shadow:0 0 26px rgba(255,140,60,.55)}",
"body.cy-desert #cy-card .cy-h{color:#ffb347;text-shadow:0 0 16px rgba(255,150,60,.9),0 2px 0 #000}",
"body.cy-desert #ps-card{border-color:#ff7e47;box-shadow:0 0 26px rgba(255,126,71,.5)}",
"body.cy-desert #cab-panel{border-top-color:#ffb347!important;box-shadow:0 -14px 34px rgba(0,0,0,.6),0 -2px 26px rgba(255,150,60,.55)!important}",
"body.cy-desert.race-live,body.cy-desert.race-result{background:linear-gradient(180deg,#40124d,#ff7e47 46%,#2a0f22 78%)}",
"body.cy-future{background:linear-gradient(180deg,#e8f4ff,#bfe0ff 40%,#eef7ff) fixed;color:#0a1c30}",
"body.cy-future #cy-card{background:rgba(255,255,255,.82);border-color:#37c8ff;color:#0a1c30;box-shadow:0 10px 34px rgba(55,160,255,.35);backdrop-filter:blur(8px)}",
"body.cy-future #cy-card .cy-h{color:#0077cc;text-shadow:none}",
"body.cy-future #cy-card .cy-note{color:#33506e}",
"body.cy-future #ps-card{background:rgba(255,255,255,.88);border-color:#37c8ff;color:#0a1c30}",
"body.cy-future #cab-panel{background:linear-gradient(180deg,#f4faff,#d6ecff)!important;border-top-color:#37c8ff!important}",
"body.cy-future.race-live,body.cy-future.race-result{background:linear-gradient(180deg,#dff2ff,#9fd4ff 55%,#eaf7ff)}",
"body.cy-chrome{background:repeating-linear-gradient(180deg,#111 0 3px,#181818 3px 6px) fixed}",
"body.cy-chrome #cy-card{background:linear-gradient(180deg,#2a2f38,#101318);border:3px solid #c9d4e2;box-shadow:0 0 0 3px #111,0 0 26px rgba(255,140,0,.45)}",
"body.cy-chrome #cy-card .cy-h{color:#e8ecf1;text-shadow:2px 2px 0 #ff7a1a,-1px -1px 0 #37c8ff}",
"body.cy-chrome #ps-card{border-color:#ff7a1a;box-shadow:0 0 26px rgba(255,122,26,.5)}",
"body.cy-chrome #cab-panel{border-top:4px solid #c9d4e2!important;box-shadow:0 -6px 0 #ff7a1a,0 -16px 34px rgba(0,0,0,.7)!important}",
"body.cy-chrome.race-live,body.cy-chrome.race-result{background:#0b0d12}",
"body.cy-blend{background:linear-gradient(180deg,#2b1055,#ff7e47 38%,#ffb347 52%,#0a1626 78%) fixed}",
"body.cy-blend #cy-card{background:linear-gradient(180deg,rgba(20,27,42,.94),rgba(10,14,22,.96));border:3px solid #c9d4e2;box-shadow:0 0 0 2px #ff2ea6,0 0 30px rgba(55,230,255,.5)}",
"body.cy-blend #cy-card .cy-h{color:#fff;text-shadow:2px 2px 0 #ff2ea6,-2px -1px 0 #37e6ff,0 0 18px rgba(255,179,71,.8)}",
"body.cy-blend #ps-card{border-color:#ff2ea6;box-shadow:0 0 0 2px #c9d4e2,0 0 28px rgba(255,126,71,.55)}",
"body.cy-blend #cab-panel{border-top:4px solid #ff2ea6!important;box-shadow:0 -6px 0 #37e6ff,0 -18px 36px rgba(255,140,60,.45)!important}",
"body.cy-blend.race-live,body.cy-blend.race-result{background:linear-gradient(180deg,#40124d,#ff7e47 44%,#0a1626 80%)}",
".cy-themes{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0}",
".cy-themes button{flex:1 1 42%;min-height:56px}",
".cy-themes button.on{outline:3px solid #ffd23f;outline-offset:2px}",
"@media(prefers-reduced-motion:reduce){body[class*=cy-]{background-attachment:scroll}}"
].join("\n");
var tst=document.createElement("style"); tst.textContent=themeCss; document.head.appendChild(tst);
function applyTheme(id){
 if(!THEMES.some(function(t){return t.id===id;})) id="neon";
 S.theme=id; save();
 THEMES.forEach(function(t){ document.body.classList.toggle("cy-"+t.id,t.id===id&&id!=="neon"); });
 return id;
}
function themeHTML(){
 var cur=S.theme||"neon";
 return '<div class="cy-h">🎨 THEME GARAGE</div>'+
 '<div class="cy-note">🌙 Theme of the Night: <b>'+THEMES[(new Date().getDate()+new Date().getMonth())%THEMES.length].n+'</b> <button type="button" id="cy-tonight" style="min-height:40px;padding:4px 14px">WEAR IT</button> <button type="button" id="cy-shuffle" style="min-height:40px;padding:4px 14px">🎲 SHUFFLE LOOK</button></div>'+
 '<div class="cy-note">Four looks, one club. Trial and error — tap one, race it, keep the winner. Applies to cards, banner, cabinet + race backdrop.</div>'+
 '<div class="cy-themes">'+THEMES.map(function(t){
   return '<button type="button" data-theme="'+t.id+'" class="'+(t.id===cur?'cy-go on':'')+'" aria-pressed="'+(t.id===cur)+'">'+t.n+'<br><span style="font-size:11px;font-weight:700;opacity:.85">'+t.d+'</span></button>';
 }).join("")+'</div>';
}
applyTheme(S.theme||"neon");
/* v240 TRIAL + ERROR — vote with races and taps, crown the winner */
function themeStats(){
 S.themeVotes=S.themeVotes||{}; S.themeRaces=S.themeRaces||{};
 var best=null,bestScore=-1;
 THEMES.forEach(function(t){ var sc=(S.themeVotes[t.id]||0)*2+(S.themeRaces[t.id]||0);
   if(sc>bestScore){bestScore=sc;best=t;} });
 return {best:best,bestScore:bestScore};
}
function voteHTML(){
 var st=themeStats(), cur=S.theme||"neon";
 var rows=THEMES.map(function(t){
   var v=(S.themeVotes||{})[t.id]||0, r=(S.themeRaces||{})[t.id]||0;
   return '<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 2px;border-top:1px solid rgba(127,150,180,.25)"><span>'+(st.best&&st.best.id===t.id&&st.bestScore>0?'👑 ':'')+t.n+'</span><b>'+v+' votes · '+r+' races</b></div>';
 }).join("");
 return '<div class="cy-note" style="text-align:left;max-width:460px;margin:8px auto">'+rows+'</div>'+
 '<div class="cy-note">'+(st.bestScore>0?'Leading look: <b>'+st.best.n+'</b> — keep racing it or dethrone it.':'Race a theme, vote a theme — trial and error picks the house look.')+'</div>'+
 '<button type="button" id="cy-vote">👍 VOTE FOR THIS LOOK</button>'+
 (st.bestScore>0&&st.best.id!==cur?'<button type="button" class="cy-go" id="cy-apply-best">WEAR THE 👑 '+st.best.n+'</button>':'');
}
function hookThemeRaces(){
 if(!window.__spoolArcade||window.__spoolArcade.__cyThemeHooked) return;
 var orig=window.__spoolArcade.finish;
 window.__spoolArcade.finish=function(run){
  var note=orig(run)||"";
  try{ if(run&&run.counts){ S.themeRaces=S.themeRaces||{};
    var cur=S.theme||"neon"; S.themeRaces[cur]=(S.themeRaces[cur]||0)+1; save();
    note+="<br>🎨 Raced in <b>"+esc((THEMES.filter(function(t){return t.id===cur;})[0]||{}).n||cur)+"</b> — vote in the Theme Garage if it felt right.";
  }}catch(e){}
  return note;
 };
 window.__spoolArcade.__cyThemeHooked=true;
}
hookThemeRaces(); setTimeout(hookThemeRaces,1000);
/* v243 TROPHY WALL — every best, one wall */
function trophyHTML(){
 var arc={}; try{ arc=window.__spoolArcade?window.__spoolArcade.state():{}; }catch(e){}
 var ps={}; try{ ps=window.__spoolPinkSlip?window.__spoolPinkSlip.state():{}; }catch(e){}
 var rows=[
  ["🏆 Bracket titles",ps.titles||0],["🔥 Best win streak","×"+(arc.bestWinStreak||0)],
  ["✨ Best perfect combo","×"+(arc.comboBest||0)],["🚦 Best reaction",S.bestRT?S.bestRT.toFixed(3)+"s":"—"],
  ["🎓 Best shift streak",S.shiftBest||0],["🎯 Dial-in",S.dialLast?esc(S.dialLast):"not called yet"],
  ["🎨 House look",esc((THEMES.filter(function(t){return t.id===(S.theme||"neon");})[0]||{}).n||"neon")]];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🏆 TROPHY WALL</div>'+
 '<div style="text-align:left;max-width:460px;margin:8px auto">'+rows.map(function(r){
   return '<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 2px;border-top:1px solid rgba(127,150,180,.25)"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>';
 }).join("")+'</div><div class="cy-note">Earned, never bought. Fill the wall, champ.</div>';
}
/* v244 CHALLENGE OF THE DAY — one mission, rotates daily */
var MISSIONS=[
 {t:"🚦 HOLESHOT DAY",d:"Beat a 0.200s reaction in the Tree Trainer, then launch like that in a real race."},
 {t:"🎓 PERFECT SHIFT DAY",d:"Hit a ×3 perfect streak in Shift School, then combo ×3 in a race."},
 {t:"🎯 DIAL-IN DAY",d:"Call your ET within 0.15s. Dex is watching."},
 {t:"🏁 BRACKET DAY",d:"Enter the Pink-Slip Bracket and take at least one slip."},
 {t:"🎨 NEW LOOK DAY",d:"Race in a theme you have never raced. Trial and error, champ."},
 {t:"🔥 STREAK DAY",d:"Win two straight. Fire pill or bust."},
 {t:"🌈 BLEND DAY",d:"Wear BLEND ALL FOUR for a full bracket night."}];
function missionHTML(){
 var m=MISSIONS[(new Date().getDate()+new Date().getMonth()*3)%MISSIONS.length];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">📅 CHALLENGE OF THE DAY</div>'+
 '<div style="font-weight:900;font-size:19px;margin-top:6px">'+m.t+'</div>'+
 '<div class="cy-note">'+m.d+'</div>';
}

/* v314-v325 LIFETIME TRUTH — bests survive the 6-pass log window; local dates */
function seedLifetime(){ if(S.__lifeSeeded) return; S.__lifeSeeded=true;
 S.life=S.life||{races:0,wins:0,bestET:0,bestTrap:0,byCar:{},etSum:0,etSq:0}; if(S.life.races){save();return;}
 (S.passLog||[]).forEach(function(r){ recordLife(r,true); }); save(); }
function recordLife(r,seed){ S.life=S.life||{races:0,wins:0,bestET:0,bestTrap:0,byCar:{},etSum:0,etSq:0}; if(r.et){S.life.etSum=(S.life.etSum||0)+r.et;S.life.etSq=(S.life.etSq||0)+r.et*r.et;}
 if(!seed||!S.life.races){} S.life.races++; if(r.win){S.life.wins++;S.life.curStreak=(S.life.curStreak||0)+1;if(S.life.curStreak>(S.life.bestStreak||0))S.life.bestStreak=S.life.curStreak;}else S.life.curStreak=0;
 if(r.et&&(!S.life.bestET||r.et<S.life.bestET))S.life.bestET=r.et;
 if(r.mph&&r.mph>S.life.bestTrap)S.life.bestTrap=r.mph;
 if(r.car&&r.et&&(!S.life.byCar[r.car]||r.et<S.life.byCar[r.car].et))S.life.byCar[r.car]={et:r.et,mph:r.mph||0,rival:r.rival||""}; }
function lifeBest(){ seedLifetime(); return S.life&&S.life.bestET?S.life.bestET:null; }
function lifeHTML(){ seedLifetime(); var L=S.life; if(!L.races) return "";
 return '<div class="cy-note">♾️ LIFETIME: <b>'+L.races+' races · '+L.wins+' wins ('+Math.round(L.wins/L.races*100)+'%)</b>'+(L.bestET?' · best <b>'+L.bestET.toFixed(2)+'s</b>':'')+(L.bestTrap?' · trap <b>'+Math.round(L.bestTrap)+' mph</b>':'')+' — kept forever, not just the recent log.</div>'; }
function lifeAvg(){ seedLifetime(); var L=S.life; return L&&L.races&&L.etSum?L.etSum/L.races:null; }
function lifeSd(){ seedLifetime(); var L=S.life,a=lifeAvg(); if(!a||L.races<2)return null;
 return Math.sqrt(Math.max(0,(L.etSq||0)/L.races-a*a)); }
function todayHTML(){ var n=(S.raceDays||{})[dayKey()]||0;
 return '<div class="cy-note">📆 TODAY: <b>'+n+' race'+(n===1?'':'s')+'</b>'+(n>=5?' — full session 🔥':n?' — keep rolling':' — first pass starts it')+'</div>'; }
function consistencyHTML(){ var a=lifeAvg(),sd=lifeSd(); if(!a) return "";
 return '<div class="cy-note">🎯 LIFETIME CONSISTENCY: avg <b>'+a.toFixed(2)+'s</b>'+(sd!=null?' ±'+sd.toFixed(3)+'s':'')+(sd!=null&&sd<0.15?' — BRACKET MACHINE 🎯':'')+'</div>'; }
function loop5HTML(){ return '<div class="cy-note" style="margin-top:10px">♾️ Analyze · Improve · Upgrade — loop v3085, still rolling.</div>'; }
/* v245 PASS LOG — last six slips + consistency, because brackets are won on repeatability */
function passLogHTML(){
 var log=S.passLog||[];
 if(!log.length) return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🧾 PASS LOG</div><div class="cy-note">Your last 120 passes land here (latest 10 shown). Consistency wins brackets.</div>';
 var ets=log.map(function(r){return r.et;}), avg=ets.reduce(function(a,b){return a+b;},0)/ets.length;
 var sd=Math.sqrt(ets.reduce(function(a,b){return a+(b-avg)*(b-avg);},0)/ets.length);
 var filt=S.logFilter||'all', q=String(S.logQuery||'').toLowerCase(), shown=log.filter(function(r){return (filt==='all'||(filt==='win'?r.win:!r.win))&&(!q||String(r.car||'').toLowerCase().indexOf(q)>=0||String(r.rival||'').toLowerCase().indexOf(q)>=0);}); if(S.logSort==='fast')shown=shown.slice().sort(function(a,b){return a.et-b.et;}); else if(S.logSort==='trap')shown=shown.slice().sort(function(a,b){return (b.mph||0)-(a.mph||0);}); var rows=shown.slice(0,10).map(function(r){return '<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 2px;border-top:1px solid rgba(127,150,180,.25)"><span>'+(r.win?'🏆 WIN':'💨 LOSS')+' · '+esc(r.car||'Your car')+'</span><b>'+Number(r.et).toFixed(2)+'s @ '+Math.round(r.mph||0)+' mph</b></div>';}).join("");
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🧾 PASS LOG</div>'+
 '<div>'+[['all','ALL'],['win','🏆 WINS'],['loss','💨 LOSSES']].map(function(f){return '<button type="button" data-logfilter="'+f[0]+'" aria-pressed="'+(filt===f[0])+'" style="min-height:44px;padding:6px 12px;font-size:13px">'+f[1]+(filt===f[0]?' ✓':'')+'</button>';}).join("")+'</div>'+
 '<div style="text-align:left;max-width:460px;margin:8px auto">'+(rows||'<div class="cy-note">No passes match this filter yet.</div>')+'</div>'+
 '<div class="cy-note">Average <b>'+avg.toFixed(2)+'s</b> · consistency ±'+sd.toFixed(3)+'s '+(sd<0.08?'— BRACKET MACHINE 🎯':sd<0.2?'— getting repeatable':'— wild swings, dial carefully')+'</div>';
}
/* v246 RIVALRY METER — head-to-head record against every rival name */
function rivalryHTML(){
 var rec=S.rivalry||{}, names=Object.keys(rec);
 if(!names.length) return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">⚔️ RIVALRY METER</div><div class="cy-note">Race somebody. Every grudge gets tracked.</div>';
 names.sort(function(a,b){return (rec[b].w+rec[b].l)-(rec[a].w+rec[a].l);});
 var rows=names.slice(0,5).map(function(n){var r=rec[n];return '<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 2px;border-top:1px solid rgba(127,150,180,.25)"><span>'+esc(n)+'</span><b>'+r.w+'W – '+r.l+'L '+(r.w>r.l?'👑':r.l>r.w?'😤':'🤝')+'</b></div>';}).join("");
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">⚔️ RIVALRY METER</div><div style="text-align:left;max-width:460px;margin:8px auto">'+rows+'</div><div class="cy-note">Losing a grudge? Run it back until the crown flips.</div>';
}
function hookPassLog(){
 if(!window.__spoolArcade||window.__spoolArcade.__cyLogHooked) return;
 var orig=window.__spoolArcade.finish;
 window.__spoolArcade.finish=function(run){
  var note=orig(run)||"";
  try{ if(run&&run.counts&&run.et>0){
   seedLifetime(); S.passLog=S.passLog||[]; S.passLog.unshift({ts:Date.now(),win:!!run.win,et:Math.round(run.et*100)/100,mph:run.mph||0,car:run.car||"",rival:run.rival||""}); S.passLog=S.passLog.slice(0,120); recordLife(S.passLog[0]);
   if(run.rival){ S.rivalry=S.rivalry||{}; var r=S.rivalry[run.rival]=S.rivalry[run.rival]||{w:0,l:0}; if(run.win)r.w++; else r.l++;
     note+="<br>⚔️ Rivalry vs <b>"+esc(run.rival)+"</b>: "+r.w+"W – "+r.l+"L"+(r.w===r.l?" — dead even. One more settles it.":""); }
   try{ var sn=(+sessionStorage.getItem("cy_sess_races")||0)+1; sessionStorage.setItem("cy_sess_races",sn); var swk=run.win?"cy_sess_wins":"cy_sess_losses"; sessionStorage.setItem(swk,(+sessionStorage.getItem(swk)||0)+1); var sb=+sessionStorage.getItem("cy_sess_best")||0; if(!sb||run.et<sb)sessionStorage.setItem("cy_sess_best",run.et); }catch(e){} S.raceDays=S.raceDays||{}; var dk=dayKey(); S.raceDays[dk]=(S.raceDays[dk]||0)+1; save(); setTimeout(function(){paintCard(true);},80);
  }}catch(e){}
  return note;
 };
 window.__spoolArcade.__cyLogHooked=true;
}
hookPassLog(); setTimeout(hookPassLog,1100);
/* v247 GARAGE GOALS — the road from street racer to Turbo King */
function goalsHTML(){
 var arc={}; try{arc=window.__spoolArcade?window.__spoolArcade.state():{};}catch(e){}
 var ps={}; try{ps=window.__spoolPinkSlip?window.__spoolPinkSlip.state():{};}catch(e){}
 var themeRaces=Object.keys(S.themeRaces||{}).reduce(function(a,k){return a+(S.themeRaces[k]||0);},0);
 var goals=[
  ["🚦 Sub-0.200 reaction",!!(S.bestRT&&S.bestRT<0.2)],
  ["🎓 Shift School ×3", (S.shiftBest||0)>=3],
  ["🎯 Dial-in called close", /DEAD ON|Close/.test(S.dialLast||"")],
  ["🔥 Win streak ×3", (arc.bestWinStreak||0)>=3],
  ["✨ Perfect combo ×3", (arc.comboBest||0)>=3],
  ["🏁 Pink-slip title", (ps.titles||0)>=1],
  ["🎨 Raced 3 looks", Object.keys(S.themeRaces||{}).length>=3],
  ["🧾 Six passes logged", (S.passLog||[]).length>=6]];
 var done=goals.filter(function(g){return g[1];}).length, pct=Math.round(done/goals.length*100);
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🛣️ GARAGE GOALS</div>'+
 '<div style="height:16px;background:#1a2233;border:2px solid #2a3342;border-radius:999px;overflow:hidden;max-width:460px;margin:8px auto"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#ff2ea6,#ffd23f,#37d67a)"></div></div>'+
 '<div class="cy-note"><b>'+done+'/'+goals.length+' complete · '+pct+'%</b> '+(pct===100?'— TURBO KING STATUS 👑':'— next goal is waiting, champ')+'</div>'+
 '<div style="text-align:left;max-width:460px;margin:8px auto">'+goals.map(function(g){return '<div style="padding:3px 2px;border-top:1px solid rgba(127,150,180,.25)">'+(g[1]?'✅':'⬜')+' '+g[0]+'</div>';}).join("")+'</div>';
}

/* v248 COACH'S CORNER — reads your log, names the next fix */
function coachHTML(){
 var log=S.passLog||[], tips=[];
 if(!S.bestRT||S.bestRT>=0.25) tips.push("🚦 Reaction is leaking wins — Tree Trainer until sub-0.250.");
 if((S.shiftBest||0)<3) tips.push("🎓 Shift School ×3 — perfect combos are free ET.");
 if(log.length>=3){ var ets=log.map(function(r){return r.et;}),avg=ets.reduce(function(a,b){return a+b;},0)/ets.length;
  var sd=Math.sqrt(ets.reduce(function(a,b){return a+(b-avg)*(b-avg);},0)/ets.length);
  if(sd>=0.2) tips.push("🎯 Consistency ±"+sd.toFixed(2)+"s is wild — same launch, same shifts, dial the average "+avg.toFixed(2)+"s.");
  else tips.push("🎯 Dial "+avg.toFixed(2)+"s — your average is repeatable enough to call it.");
  var wins=log.filter(function(r){return r.win;}).length;
  if(wins===0) tips.push("🏁 Zero wins in the log — drop a rung, bank a win, rebuild the fire.");
  else if(wins===log.length) tips.push("🔥 Perfect log — step up a rung or enter the bracket. You're hunting now."); }
 var rec=S.rivalry||{}, worst=null;
 Object.keys(rec).forEach(function(n){ if(rec[n].l>rec[n].w&&(!worst||rec[n].l-rec[n].w>rec[worst].l-rec[worst].w)) worst=n; });
 if(worst) tips.push("⚔️ "+esc(worst)+" owns the grudge "+rec[worst].w+"W–"+rec[worst].l+"L — call them out below.");
 if(!tips.length) tips.push("🏆 No leaks found, champ. Bracket night. Full send.");
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">🧠 COACH\'S CORNER</div>'+
 '<div style="text-align:left;max-width:460px;margin:8px auto">'+tips.slice(0,3).map(function(t){return '<div style="padding:4px 2px;border-top:1px solid rgba(127,150,180,.25)">'+t+'</div>';}).join("")+'</div>';
}
/* v249 CALLOUT BOARD — name your grudge, next win over them pays */
function calloutHTML(){
 var rec=S.rivalry||{}, names=Object.keys(rec);
 var body;
 if(S.callout) body='<div class="cy-note">📣 CALLED OUT: <b style="color:#ff2ea6">'+esc(S.callout)+'</b> — beat them next and collect'+(STORE?' the glory':' <b>+30 coins</b>')+'. Lose and the callout dies.</div><button type="button" id="cy-callout-clear">DROP CALLOUT</button>';
 else if(!names.length) body='<div class="cy-note">Race a rival first — then call them out by name.</div>';
 else { names.sort(function(a,b){return (rec[b].l-rec[b].w)-(rec[a].l-rec[a].w);});
  body='<div class="cy-note">Pick a grudge. Next win over them pays'+(STORE?' glory':' <b>+30 coins</b>')+'.</div>'+
  names.slice(0,4).map(function(n){return '<button type="button" data-callout="'+esc(n)+'">📣 CALL OUT '+esc(n)+' ('+rec[n].w+'W–'+rec[n].l+'L)</button>';}).join(""); }
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">📣 CALLOUT BOARD</div>'+body+
 (S.calloutLast?'<div class="cy-note">'+esc(S.calloutLast)+'</div>':'');
}
function hookCallout(){
 if(!window.__spoolArcade||window.__spoolArcade.__cyCallHooked) return;
 var orig=window.__spoolArcade.finish;
 window.__spoolArcade.finish=function(run){
  var note=orig(run)||"";
  try{ if(run&&run.counts&&S.callout&&run.rival===S.callout){
   if(run.win){ if(!STORE&&window.__spoolCoins) window.__spoolCoins.add(30);
    S.calloutLast="📣 Callout cashed vs "+S.callout+"!"; S.calloutsWon=(S.calloutsWon||0)+1;
    note+="<br>📣 <b>CALLOUT CASHED!</b> You called "+esc(S.callout)+" and delivered"+(STORE?"":" — <b>+30 coins</b>")+".";
    try{ if(window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){}
   } else { S.calloutLast="📣 "+S.callout+" answered the callout. Run it back.";
    note+="<br>📣 Callout lost — "+esc(S.callout)+" keeps the crown tonight."; }
   S.callout=""; save(); setTimeout(function(){paintCard(true);},90);
  }}catch(e){}
  return note;
 };
 window.__spoolArcade.__cyCallHooked=true;
}
hookCallout(); setTimeout(hookCallout,1200);
/* v250 SEASON LADDER — points, ranks, road to Turbo King */
function ladderHTML(){
 var arc={}; try{arc=window.__spoolArcade?window.__spoolArcade.state():{};}catch(e){}
 var ps={}; try{ps=window.__spoolPinkSlip?window.__spoolPinkSlip.state():{};}catch(e){}
 var log=S.passLog||[], wins=log.filter(function(r){return r.win;}).length;
 var pts=wins*10+(ps.titles||0)*100+(arc.bestWinStreak||0)*15+(arc.comboBest||0)*10+(S.shiftBest||0)*10+(S.calloutsWon||0)*30+(S.bestRT&&S.bestRT<0.2?25:0)+Object.keys(S.themeRaces||{}).length*5;
 var ranks=[[0,"🌱 STREET ROOKIE"],[50,"🏎️ STREET RACER"],[120,"🔥 BRACKET THREAT"],[220,"⚡ SLIP HUNTER"],[350,"👑 TURBO KING"]];
 var cur=ranks[0],next=null;
 ranks.forEach(function(r,i){ if(pts>=r[0]){cur=r;next=ranks[i+1]||null;} });
 var pct=next?Math.round((pts-cur[0])/(next[0]-cur[0])*100):100;
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🪜 SEASON LADDER</div>'+
 '<div style="font-weight:900;font-size:22px;margin-top:6px">'+cur[1]+' · '+pts+' pts</div>'+
 '<div style="height:16px;background:#1a2233;border:2px solid #2a3342;border-radius:999px;overflow:hidden;max-width:460px;margin:8px auto"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#37e6ff,#ff2ea6,#ffd23f)"></div></div>'+
 '<div class="cy-note">'+(next?pct+'% to <b>'+next[1]+'</b> ('+next[0]+' pts) — wins, titles, streaks, combos, callouts all pay.':'Top of the ladder. Defend the crown, champ 👑')+'</div>';
}

/* v251 PERSONAL BEST BOARD — fastest pass per car in your log */
function pbHTML(){
 seedLifetime(); var best=(S.life&&S.life.byCar)||{};
 var cars=Object.keys(best).sort(function(a,b){return best[a].et-best[b].et;});
 if(!cars.length) return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">⏱️ PERSONAL BESTS</div><div class="cy-note">Your fastest pass in every car lands here.</div>';
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">⏱️ PERSONAL BESTS</div>'+
 '<div style="text-align:left;max-width:460px;margin:8px auto">'+cars.slice(0,5).map(function(c,i){var r=best[c];
  return '<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 2px;border-top:1px solid rgba(127,150,180,.25)"><span>'+(i===0?'👑 ':'')+esc(c)+'</span><b>'+Number(r.et).toFixed(2)+'s @ '+Math.round(r.mph||0)+' mph</b></div>';}).join("")+'</div>';
}
/* v252 TONIGHT'S CARD — theme + mission + callout, one fight card */
function tonightHTML(){
 var th=THEMES[(new Date().getDate()+new Date().getMonth())%THEMES.length];
 var m=MISSIONS[(new Date().getDate()+new Date().getMonth()*3)%MISSIONS.length];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff7e47">🌙 TONIGHT\'S FIGHT CARD</div>'+
 '<div class="cy-note">Look: <b>'+th.n+'</b><br>Mission: <b>'+m.t+'</b> — '+m.d+'<br>'+
 (S.callout?'Main event: <b style="color:#ff2ea6">YOU vs '+esc(S.callout)+'</b> 📣':'Main event: open — call somebody out.')+'</div>'+
 '<button type="button" class="cy-go" id="cy-tonight-all">WEAR TONIGHT\'S LOOK</button>';
}
/* v253 BRAG SLIP — copy your card, paste it anywhere */
function bragHTML(){
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">📋 BRAG SLIP</div>'+
 '<div class="cy-note">Copy your fight card — ladder, bests, grudges — and paste it anywhere.</div>'+
 '<button type="button" id="cy-brag">COPY MY BRAG SLIP</button><button type="button" class="cy-go" id="cy-share">📤 SHARE IT</button><div class="cy-note" id="cy-brag-msg" aria-live="polite"></div>';
}
function bragText(){
 seedLifetime(); var best=lifeBest();
 var rec=S.rivalry||{}, w=0,l=0; Object.keys(rec).forEach(function(n){w+=rec[n].w;l+=rec[n].l;});
 return "🏁 SPOOL CLUB — my fight card\n"+
  (best?"⏱️ Best pass: "+best.toFixed(2)+"s\n":"")+
  (S.bestRT?"🚦 Best reaction: "+S.bestRT.toFixed(3)+"s\n":"")+
  "⚔️ Rivalries: "+w+"W–"+l+"L\n"+
  "🎨 Look: "+((THEMES.filter(function(t){return t.id===(S.theme||"neon");})[0]||{}).n||"neon")+"\n"+
  "Race me: spoolclubcars.com";
}

/* v254 COMPACT NAV — the card grew up; phone-first jump chips + compact mode */
function sec(id,html){ return '<div id="cy-sec-'+id+'">'+html+'</div>'; }
function navHTML(){
 var chips=[["look","🎨 LOOK"],["train","🚦 TRAIN"],["crew","👥 CREW"],["wall","🏆 WALL"],["log","🧾 LOG"],["coach","🧠 COACH"],["ladder","🪜 LADDER"]];
 return '<div class="cy-h">🏁 CLUBHOUSE</div><div class="cy-note">Everything you earned, one card. Jump or go compact.</div>'+
 '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">'+chips.map(function(c){
  return '<button type="button" data-jump="'+c[0]+'" style="min-height:44px;padding:6px 12px;font-size:13px">'+c[1]+'</button>';}).join("")+
 '<button type="button" aria-pressed="'+!!S.compact+'" id="cy-compact" style="min-height:44px;padding:6px 12px;font-size:13px">'+(S.compact?'📖 FULL CARD':'📱 COMPACT')+'</button></div>';
}
/* v255 NITROUS SCHOOL — spray timing, blue zone or waste */
var ns={run:false,pos:0,dir:1,raf:0,streak:0,msg:""};
function nitroHTML(){
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">💨 NITROUS SCHOOL</div>'+
 '<div class="cy-note">Spray too early = wheelspin. Too late = wasted bottle. Hit the blue.</div>'+
 '<div style="position:relative;height:30px;background:#141a26;border:2px solid #2a3342;border-radius:999px;overflow:hidden;margin:10px auto;max-width:460px">'+
 '<div style="position:absolute;left:55%;width:20%;top:0;bottom:0;background:rgba(55,230,255,.8)"></div>'+
 '<div id="cy-nneedle" style="position:absolute;left:0;top:0;bottom:0;width:6px;background:#fff;box-shadow:0 0 12px #fff"></div></div>'+
 '<div id="cy-nitro-msg" aria-live="polite" style="font-weight:900;font-size:18px;color:#ffd23f;min-height:26px">'+(ns.msg||'READY TO SPRAY?')+'</div>'+
 '<div class="cy-note">Best spray streak: <b>'+(S.nitroBest||0)+'</b>'+(S.nitroPlays?' · '+S.nitroPlays+' sprays':'')+'</div>'+
 '<button type="button" class="cy-go" id="cy-nitro-start">START SWEEP</button>'+
 '<button type="button" id="cy-nitro-hit">💨 SPRAY!</button>';
}
function nsTick(){ if(!ns.run) return; ns.pos+=ns.dir*2.3;
 if(ns.pos>=100){ns.pos=100;ns.dir=-1;} if(ns.pos<=0){ns.pos=0;ns.dir=1;}
 var n=document.getElementById("cy-nneedle"); if(n) n.style.left="calc("+ns.pos+"% - 3px)";
 ns.raf=requestAnimationFrame(nsTick); }
function nsStart(){ ns.run=true; ns.pos=0; ns.dir=1; ns.msg="SWEEPING… wait for blue!"; paintCard(true);
 cancelAnimationFrame(ns.raf); ns.raf=requestAnimationFrame(nsTick); }
function nsHit(){ if(!ns.run) return; ns.run=false; cancelAnimationFrame(ns.raf);
 S.nitroPlays=(S.nitroPlays||0)+1;
 if(ns.pos>=55&&ns.pos<=75){ S.nitroHits=(S.nitroHits||0)+1; ns.streak++; ns.msg="💨 PERFECT SPRAY ×"+ns.streak+"!";
  if(ns.streak>(S.nitroBest||0)) S.nitroBest=ns.streak;
  if(ns.streak>=3){ ns.msg+=" BOTTLE MASTER! 📣";
   try{ if(window.__spoolArcade&&window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){} }
 } else if(ns.pos<55){ ns.streak=0; ns.msg="🛞 TOO EARLY — wheelspin city."; }
 else { ns.streak=0; ns.msg="🐌 TOO LATE — bottle wasted."; }
 save(); paintCard(true);
 var n=document.getElementById("cy-nneedle"); if(n) n.style.left="calc("+ns.pos+"% - 3px)"; }
/* v256 RACE WEEK — last 7 days, show up and it shows */
function weekHTML(){
 var days=[],labels=["S","M","T","W","T","F","S"],max=1;
 for(var i=6;i>=0;i--){ var d=new Date(); d.setDate(d.getDate()-i);
  var k=dayKey(d),n=(S.raceDays||{})[k]||0;
  days.push({l:labels[d.getDay()],n:n,today:i===0}); if(n>max)max=n; }
 var total=days.reduce(function(a,d){return a+d.n;},0);
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">📆 RACE WEEK</div>'+
 '<div style="display:flex;gap:8px;justify-content:center;align-items:flex-end;height:74px;margin:8px auto;max-width:420px">'+
 days.map(function(d){ var h=d.n?Math.max(14,Math.round(d.n/max*56)):6;
  return '<div style="flex:1;text-align:center"><div style="font-weight:900;font-size:13px">'+(d.n||"")+'</div>'+
  '<div style="height:'+h+'px;border-radius:8px 8px 0 0;background:'+(d.today?'linear-gradient(180deg,#ff2ea6,#ffd23f)':d.n?'#37e6ff':'#1a2233')+'"></div>'+
  '<div class="cy-note" style="margin:2px 0">'+d.l+'</div></div>';}).join("")+'</div>'+
 '<div class="cy-note">'+total+' races this week'+(total>=7?' — CLUB REGULAR 🔥':total?' — keep showing up, champ':' — first pass starts the week')+'</div>';
}
/* v257 REMATCH RITUAL — last rival, one tap back to the strip */
function rematchHTML(){
 var log=S.passLog||[], last=log[0];
 if(!last||!last.rival) return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🔁 REMATCH</div><div class="cy-note">Finish a race — your rematch button lives here.</div>';
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🔁 REMATCH RITUAL</div>'+
 '<div class="cy-note">Last pass: '+(last.win?'🏆 beat':'💨 lost to')+' <b>'+esc(last.rival)+'</b> at '+Number(last.et).toFixed(2)+'s. '+(last.win?'Defend it.':'Run it back. Now.')+'</div>'+
 '<button type="button" class="cy-go" id="cy-rematch">🔁 BACK TO THE STRIP</button>';
}
/* v258 PREDICTOR — your form, called straight */
function predictHTML(){
 var log=S.passLog||[];
 if(log.length<2) return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🔮 PREDICTOR</div><div class="cy-note">Two logged passes and the Predictor calls your form.</div>';
 var ets=log.map(function(r){return r.et;}),avg=ets.reduce(function(a,b){return a+b;},0)/ets.length;
 var sd=Math.sqrt(ets.reduce(function(a,b){return a+(b-avg)*(b-avg);},0)/ets.length);
 var wins=log.filter(function(r){return r.win;}).length,form=Math.round(wins/log.length*100);
 var call=sd<0.08?"BRACKET MACHINE — dial "+avg.toFixed(2)+"s and collect.":sd<0.2?"Dial "+avg.toFixed(2)+"s, expect ±"+sd.toFixed(2)+"s of drama.":"Wild form — Predictor says fix consistency before bracket money.";
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🔮 PREDICTOR</div>'+
 '<div class="cy-note">Form: <b>'+form+'% wins</b> · average <b>'+avg.toFixed(2)+'s</b> · swing ±'+sd.toFixed(3)+'s<br><b style="color:#37d67a">'+call+'</b></div>';
}

/* v260 BURNOUT SCHOOL — heat the tires, green zone moves */
var bs={run:false,pos:0,dir:1,raf:0,msg:""};
function burnoutHTML(){
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff7e47">🔥 BURNOUT SCHOOL</div>'+
 '<div class="cy-note">Cold tires spin. Cooked tires hook. Stop the smoke in the orange.</div>'+
 '<div style="position:relative;height:30px;background:#1a120b;border:2px solid #2a3342;border-radius:999px;overflow:hidden;margin:10px auto;max-width:460px">'+
 '<div style="position:absolute;left:62%;width:18%;top:0;bottom:0;background:rgba(255,126,71,.85)"></div>'+
 '<div id="cy-bneedle" style="position:absolute;left:0;top:0;bottom:0;width:6px;background:#fff;box-shadow:0 0 12px #fff"></div></div>'+
 '<div aria-live="polite" style="font-weight:900;font-size:18px;color:#ffd23f;min-height:26px">'+(bs.msg||'READY TO COOK?')+'</div>'+
 '<div class="cy-note">Perfect burnouts: <b>'+(S.burnPerfect||0)+'</b>'+(S.burnPlays?' / '+S.burnPlays:'')+'</div>'+
 '<button type="button" class="cy-go" id="cy-burn-start">START BURNOUT</button>'+
 '<button type="button" id="cy-burn-hit">🛑 STOP — HOOKED!</button>';
}
function bsTick(){ if(!bs.run) return; bs.pos+=bs.dir*2.0;
 if(bs.pos>=100){bs.pos=100;bs.dir=-1;} if(bs.pos<=0){bs.pos=0;bs.dir=1;}
 var n=document.getElementById("cy-bneedle"); if(n) n.style.left="calc("+bs.pos+"% - 3px)";
 bs.raf=requestAnimationFrame(bsTick); }
function bsStart(){ bs.run=true; bs.pos=0; bs.dir=1; bs.msg="SMOKING… find the orange!"; paintCard(true);
 cancelAnimationFrame(bs.raf); bs.raf=requestAnimationFrame(bsTick); }
function bsHit(){ if(!bs.run) return; bs.run=false; cancelAnimationFrame(bs.raf);
 S.burnPlays=(S.burnPlays||0)+1;
 if(bs.pos>=62&&bs.pos<=80){ S.burnPerfect=(S.burnPerfect||0)+1; bs.msg="🔥 PERFECT HEAT — dead hook launch!"; }
 else if(bs.pos<62) bs.msg="🧊 TOO COLD — tires will spin.";
 else bs.msg="🌋 COOKED — greasy, no bite.";
 save(); paintCard(true);
 var n=document.getElementById("cy-bneedle"); if(n) n.style.left="calc("+bs.pos+"% - 3px)"; }
/* v261 MILESTONES — race-count landmarks, earned loud */
function milestoneHTML(){
 seedLifetime(); var total=Math.max((S.life&&S.life.races)||0,Object.keys(S.raceDays||{}).reduce(function(a,k){return a+(S.raceDays[k]||0);},0));
 var marks=[1,5,10,25,50,100,250],next=null;
 marks.forEach(function(m){ if(total<m&&next===null) next=m; });
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🏅 MILESTONES</div>'+
 '<div class="cy-note"><b>'+total+' logged races</b>'+(next?' · next landmark at '+next+' ('+(next-total)+' to go)':' · LEGEND STATUS 👑')+'</div>'+
 '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">'+marks.map(function(m){
  return '<span style="padding:6px 10px;border-radius:999px;border:2px solid '+(total>=m?'#ffd23f':'#2a3342')+';font-weight:900;opacity:'+(total>=m?1:.55)+'">'+(total>=m?'🏅':'⬜')+' '+m+'</span>';}).join("")+'</div>';
}
/* v262 DAILY CHECK-IN — show up, stamp the card */
function checkinHTML(){
 var today=dayKey(),done=S.checkinLast===today;
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">✅ CLUB CHECK-IN</div>'+
 '<div class="cy-note">Check-in streak: <b>'+(S.checkinStreak||0)+' days</b>'+(done?' — stamped today. Race well, champ.':' — stamp today before you race.')+'</div>'+
 (done?'':'<button type="button" class="cy-go" id="cy-checkin">STAMP MY CARD</button>');
}
/* v263 BIG TEXT — readable at arm's length, cabinet distance */
function bigTextHTML(){
 var lvl=S.textLvl||(S.bigText?1:0);
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🔠 TEXT SIZE</div>'+
 '<div class="cy-note">Clubhouse text <b>'+['NORMAL','BIG','HUGE — cabinet distance'][lvl]+'</b>.</div>'+
 '<button type="button" id="cy-bigtext">TEXT: '+['NORMAL ▶ BIG','BIG ▶ HUGE','HUGE ▶ NORMAL'][lvl]+'</button>'+
 '<button type="button" id="cy-contrast" aria-pressed="'+(!!S.hiContrast)+'">'+(S.hiContrast?'HIGH CONTRAST: ON':'HIGH CONTRAST: OFF')+'</button>'+
 '<button type="button" id="cy-motion" aria-pressed="'+(!!S.reduceMotion)+'">'+(S.reduceMotion?'REDUCE MOTION: ON':'REDUCE MOTION: OFF')+'</button>';
}
/* v264 WINNER'S CIRCLE — best pass spotlight */
function winnerHTML(){
 var log=S.passLog||[]; if(!log.length) return "";
 var best=log.slice().sort(function(a,b){return a.et-b.et;})[0];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">👑 WINNER\'S CIRCLE</div>'+
 '<div class="cy-note">Fastest logged pass: <b>'+esc(best.car||'Your car')+'</b> — <b>'+Number(best.et).toFixed(2)+'s @ '+Math.round(best.mph||0)+' mph</b>'+(best.rival?' vs '+esc(best.rival):'')+'. Beat it and the circle is yours again.</div>';
}
/* v265 CLUB OATH — the house rules, said loud */
function oathHTML(){
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">✋ CLUB OATH</div>'+
 '<div class="cy-note" style="font-size:15px;line-height:1.5">Full send. Clean shifts. Call your dial.<br>Respect the rival, take the slip, run it back.<br><b>SPOOL! SPOOL! SPOOL!</b> 📣</div>';
}

/* v266 NEXT BEST ACTION — one smart tap, no hunting */
function nextHTML(){ var log=S.passLog||[],msg,act;
 if(!log.length){msg="First pass sets your baseline, champ.";act="🏁 RACE NOW";}
 else if(S.callout){msg="Grudge open vs <b>"+esc(S.callout)+"</b> — settle it.";act="⚔️ SETTLE IT";}
 else if(!S.bestRT||S.bestRT>0.25){msg="Reaction is free ET. Train the tree.";act="🚦 TRAIN TREE";}
 else {msg="Form is sharp. Chase your record.";act="👑 CHASE RECORD";}
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🧭 NEXT BEST ACTION</div><div class="cy-note">'+msg+'</div><button type="button" class="cy-go" id="cy-next">'+act+'</button>'; }
/* v267 TRACK REPORT — daily conditions, called like a crew chief */
function trackHTML(){ var d=new Date(),seed=d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate();
 var temp=68+seed%51,wind=(seed*7)%17-8,grip=(0.985+(seed%31)/1000).toFixed(3);
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🌡️ TRACK REPORT</div><div class="cy-note">Track <b>'+temp+'°F</b> · wind <b>'+(wind>0?wind+' mph tail':wind<0?Math.abs(wind)+' mph head':'calm')+'</b> · grip <b>'+grip+'</b><br>'+(temp<85?'Cold track — longer burnout.':temp>105?'Hot track — short burnout, watch spin.':'Sweet spot — send it.')+'</div>'; }
/* v268 RECORD CHASE — target on the wall */
function chaseHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 var best=Math.min.apply(null,log.map(function(r){return r.et;}));
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🎯 RECORD CHASE</div><div class="cy-note">Beat <b>'+best.toFixed(2)+'s</b>. Stretch target: <b>'+(best-0.05).toFixed(2)+'s</b> — one clean shift away.</div>'; }
/* v269 FRIDAY BRACKET NIGHT — countdown */
function fridayHTML(){ var d=new Date(),add=(5-d.getDay()+7)%7;
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff7e47">🌙 BRACKET NIGHT</div><div class="cy-note">'+(add===0?'<b style="color:#37d67a">TONIGHT.</b> Pink slips under lights.':add+' day'+(add===1?'':'s')+' to Friday bracket night. Tune now, collect then.')+'</div>'; }
/* v270 CREW CHANT — loud on demand */
function chantHTML(){ return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">📣 CREW CHANT</div><div class="cy-note">Chants fired: <b>'+(S.chants||0)+'</b></div><button type="button" class="cy-go" id="cy-chant">📣 SPOOL! SPOOL! SPOOL!</button>'; }
/* v271 RESPECT METER — clean racing earns it */
function respectHTML(){ return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">🤝 RESPECT</div><div class="cy-note">Respect points: <b>'+(S.respect||0)+'</b> — win clean, shake hands, run it back.</div><button type="button" id="cy-respect">🤝 SHAKE HANDS</button>'; }
/* v272 COIN GOAL — stack toward the next unlock */
function coinHTML(){ if(STORE) return ""; var bal=0; try{ if(window.__spoolCoins&&window.__spoolCoins.bal) bal=window.__spoolCoins.bal(); }catch(e){}
 var goal=[100,250,500,1000,2500].filter(function(g){return bal<g;})[0]||2500;
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🪙 COIN GOAL</div><div class="cy-note"><b>'+bal+'</b> / '+goal+' coins — '+(goal-bal)+' to go.</div><div style="height:14px;background:#1a2233;border-radius:999px;overflow:hidden;max-width:420px;margin:8px auto"><div style="height:100%;width:'+Math.min(100,Math.round(bal/goal*100))+'%;background:linear-gradient(90deg,#ffd23f,#ff2ea6)"></div></div>'; }
/* v273 DISTANCE GUIDE — pick your fight */
function distHTML(){ return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">📏 PICK YOUR FIGHT</div><div class="cy-note">🚦 1/8 mile = launch war · 🏁 1/4 mile = full story · 🚀 Mile = top-end monsters only.</div>'; }
/* v274 REACTION GRADE — report card */
function gradeHTML(){ if(!S.bestRT) return ""; var g=S.bestRT<0.12?"S — PRO TREE":S.bestRT<0.18?"A — SHARP":S.bestRT<0.25?"B — SOLID":S.bestRT<0.35?"C — WAKE UP":"D — TRAIN MORE";
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">🎓 REACTION GRADE</div><div class="cy-note" style="font-size:20px"><b>'+g+'</b> · best '+S.bestRT.toFixed(3)+'s</div>'; }
/* v275 CALM FLASH — accessibility, less strobe */
function calmHTML(){ return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#9fb0c3">🕶️ CALM FLASH</div><div class="cy-note">Clubhouse glow '+(S.calm?'dimmed — easy on eyes.':'full neon.')+'</div><button type="button" id="cy-calm">'+(S.calm?'FULL NEON':'DIM THE GLOW')+'</button>'; }
/* v276 GARAGE SPOTLIGHT — your fastest car, front and center */
function spotHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 var best=log.slice().sort(function(a,b){return a.et-b.et;})[0];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff7e47">🔦 GARAGE SPOTLIGHT</div><div class="cy-note"><b>'+esc(best.car||'Your car')+'</b> holds your fastest slip: '+Number(best.et).toFixed(2)+'s @ '+Math.round(best.mph||0)+' mph.</div>'; }
/* v277 CLUBHOUSE v277 — loop keeps rolling */
function loopHTML(){ return '<div class="cy-note" style="margin-top:10px">♾️ Analyze · Improve · Upgrade — loop v3085, still rolling.</div>'; }

/* v278 QUALIFYING — best-three average seeds your bracket spot */
function qualHTML(){ var log=(S.passLog||[]).slice().sort(function(a,b){return a.et-b.et;});
 if(log.length<3) return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🏁 QUALIFYING</div><div class="cy-note">Three logged passes set your qualifying average. '+(3-log.length)+' to go.</div>';
 var avg=log.slice(0,3).reduce(function(a,r){return a+r.et;},0)/3;
 var seed=avg<9?"#1 SEED — TOP OF THE LADDER 👑":avg<11?"TOP-HALF SEED 🔥":avg<13?"MID-PACK SEED — dangerous":"UNDERDOG SEED — nobody sees you coming 😤";
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🏁 QUALIFYING</div><div class="cy-note">Best-three average <b>'+avg.toFixed(3)+'s</b><br><b style="color:#ffd23f">'+seed+'</b></div>'; }
/* v279 TRAP SPEED CLUB — mph tiers, top-end respect */
function trapHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 seedLifetime(); var best=Math.max((S.life&&S.life.bestTrap)||0,Math.max.apply(null,log.map(function(r){return r.mph||0;})));
 var tier=best>=180?"🚀 180 CLUB":best>=150?"⚡ 150 CLUB":best>=130?"🔥 130 CLUB":best>=115?"🏎️ 115 CLUB":"🌱 CHASING 115";
 var next=[115,130,150,180,200].filter(function(t){return best<t;})[0];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff7e47">💨 TRAP SPEED CLUB</div><div class="cy-note">Best trap <b>'+Math.round(best)+' mph</b> · <b>'+tier+'</b>'+(next?' · '+(next-Math.round(best))+' mph to the next club':' · LEGEND TERRITORY 👑')+'</div>'; }
/* v280 SESSION PLAN — tonight, in order, no wandering */
function planHTML(){ var today=dayKey();
 var steps=[["✅ Check in",S.checkinLast===today],["🚦 Tree Trainer",(S.ttPlays||0)>0],["🎓 Shift School",(S.shiftPlays||0)>0],["🧾 Log a pass",(S.passLog||[]).length>0],["🎨 Vote a look",Object.keys(S.themeVotes||{}).length>0]];
 var done=steps.filter(function(x){return x[1];}).length;
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">🗓️ SESSION PLAN</div><div class="cy-note"><b>'+done+'/'+steps.length+'</b> — '+(done===steps.length?'full session, champ. Bracket time 🏁':'work the list, top to bottom.')+'</div><div style="text-align:left;max-width:420px;margin:8px auto">'+steps.map(function(x){return '<div style="padding:3px 2px;border-top:1px solid rgba(127,150,180,.25)">'+(x[1]?'✅':'⬜')+' '+x[0].slice(2)+'</div>';}).join("")+'</div>'; }
/* v281 FORM GRAPH — last six ETs as bars, trend at a glance */
function formHTML(){ var log=(S.passLog||[]).slice().reverse(); if(log.length<2) return "";
 var ets=log.map(function(r){return r.et;}),lo=Math.min.apply(null,ets),hi=Math.max.apply(null,ets),span=Math.max(.01,hi-lo);
 var trend=log[log.length-1].et<log[0].et?"📈 TRENDING FASTER":log[log.length-1].et>log[0].et?"📉 TRENDING SLOWER — coach time":"➡️ FLAT FORM";
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">📊 FORM GRAPH</div><div style="display:flex;gap:8px;justify-content:center;align-items:flex-end;height:76px;max-width:420px;margin:8px auto">'+log.map(function(r){var h=18+Math.round((1-(r.et-lo)/span)*46);return '<div style="flex:1;text-align:center"><div style="font-size:11px;font-weight:900">'+Number(r.et).toFixed(2)+'</div><div style="height:'+h+'px;border-radius:8px 8px 0 0;background:'+(r.win?'linear-gradient(180deg,#37d67a,#ffd23f)':'#ff2ea6')+'"></div></div>';}).join("")+'</div><div class="cy-note"><b>'+trend+'</b> · green = win, pink = loss, newest right</div>'; }
/* v282 MOMENTUM — last-three verdict */
function momentumHTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var w=log.slice(0,3).filter(function(r){return r.win;}).length;
 var msg=w===3?"🔥🔥🔥 THREE STRAIGHT — UNTOUCHABLE":w===2?"🔥 2 of last 3 — heating up":w===1?"⚖️ 1 of last 3 — one clean pass flips it":"🧊 0 of last 3 — drop a rung, bank a win";
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🌊 MOMENTUM</div><div class="cy-note" style="font-size:17px"><b>'+msg+'</b></div>'; }
/* v283 CREW PICK — tonight's recommended grudge */
function pickHTML(){ var rec=S.rivalry||{},names=Object.keys(rec);
 if(!names.length) return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🎲 CREW PICK</div><div class="cy-note">Race a rival and the crew picks your next grudge.</div>';
 names.sort(function(a,b){return (rec[b].l-rec[b].w)-(rec[a].l-rec[a].w);});
 var n=names[0];
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🎲 CREW PICK</div><div class="cy-note">Crew says run <b>'+esc(n)+'</b> ('+rec[n].w+'W–'+rec[n].l+'L) — '+(rec[n].l>rec[n].w?'revenge is due 😤':'defend the crown 👑')+'.</div>'; }
/* v284 TUNE NOTE — your setup, in your words, kept */
function noteHTML(){ return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#9fb0c3">📝 TUNE NOTE</div><div class="cy-note">Boost, gearing, bottle — write what worked.</div><input id="cy-note" type="text" maxlength="90" value="'+esc(S.tuneNote||"")+'" placeholder="e.g. 28psi, short 3rd, spray late" aria-label="Tune note" style="width:min(440px,92%);min-height:48px;border-radius:12px;border:2px solid #2a3342;background:#0a1622;color:#e8ecf1;padding:0 14px;font-size:16px"><div class="cy-note" id="cy-note-msg" aria-live="polite">'+(S.tuneNote?'Saved: <b>'+esc(S.tuneNote)+'</b>':'')+'</div>'; }
/* v285 FOCUS MODE — race brain only, zero hunting */
function focusHTML(){ return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">🎯 FOCUS MODE</div><div class="cy-note">Next action + fight card + ladder. Nothing else.</div><button type="button" class="'+(S.focus?'cy-go':'')+'" id="cy-focus">'+(S.focus?'SHOW FULL CLUBHOUSE':'ENTER FOCUS MODE')+'</button>'; }
/* v286 KEYBOARD — cabinet keys for desktop racers */
function keysHTML(){ return '<div class="cy-note">⌨️ Keys: <b>C</b> compact · <b>F</b> focus · <b>D</b> deep stats · <b>T</b> tonight\'s look · <b>H</b> high contrast · <b>M</b> motion · <b>+</b> text size</div>'; }
/* v287 EXPORT LOG — your slips, copyable */
function exportHTML(){ if(!(S.passLog||[]).length) return "";
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37e6ff">💾 EXPORT LOG</div><div class="cy-note">Copy your last 120 slips as text.</div><button type="button" id="cy-export">COPY PASS LOG</button><button type="button" id="cy-csv">⬇️ DOWNLOAD CSV</button><div class="cy-note" id="cy-export-msg" aria-live="polite"></div>'; }
function exportText(){ seedLifetime(); return "SPOOL CLUB PASS LOG — lifetime "+((S.life&&S.life.races)||0)+" races, "+((S.life&&S.life.wins)||0)+" wins\n"+(S.passLog||[]).map(function(r){return (r.win?"WIN":"LOSS")+" "+Number(r.et).toFixed(2)+"s @ "+Math.round(r.mph||0)+" mph — "+(r.car||"car")+(r.rival?" vs "+r.rival:"");}).join("\n")+(S.dialTries?"\nDial: "+(S.dialDead||0)+" dead-on, "+(S.dialClose||0)+" close of "+S.dialTries:"")+(S.dailyGoal?"\nDaily goal: "+((S.raceDays||{})[dayKey()]||0)+"/"+S.dailyGoal:"")+(S.etTarget?"\nET target: "+Number(S.etTarget).toFixed(2)+"s":"")+"\nspoolclubcars.com"; }
/* v288 RESET CLUBHOUSE — two-tap, cycles state only, garage untouched */
function resetHTML(){ var has=false; try{has=!!localStorage.getItem(KEY+"_backup");}catch(e){}
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#9fb0c3">🧹 CLUBHOUSE RESET</div><div class="cy-note">Clears clubhouse stats only. Cars, coins, garage untouched. A backup is saved first — restore anytime.</div><button type="button" id="cy-reset">'+(S.__resetArm?'TAP AGAIN TO CONFIRM':'RESET CLUBHOUSE STATS')+'</button>'+(has?'<button type="button" id="cy-restore">↩️ RESTORE BACKUP</button>':''); }
/* v289 CLUBHOUSE v289 — loop keeps rolling */
function loop2HTML(){ return '<div class="cy-note" style="margin-top:10px">♾️ Analyze · Improve · Upgrade — loop v3085, still rolling.</div>'; }

/* v290 REACTION LAB — trainer grade */
function reactHTML(){ if(!S.bestRT) return ""; var g=S.bestRT<0.15?"S — PRO TREE":S.bestRT<0.22?"A — SHARP":S.bestRT<0.32?"B — CLUB": "C — KEEP SWINGING";
 return '<div class="cy-note">⚡ REACTION LAB: grade <b>'+g+'</b> · best '+S.bestRT.toFixed(3)+'s · '+(S.ttPlays||0)+' tries</div>'; }
/* v291 WIN RATE — last six truth */
function winRateHTML(){ var log=S.passLog||[]; if(!log.length) return ""; var w=log.filter(function(r){return r.win;}).length;
 return '<div class="cy-note">🏁 WIN RATE (last '+log.length+'): <b>'+Math.round(w/log.length*100)+'%</b> · '+w+'W-'+(log.length-w)+'L</div>'; }
/* v292 RIVAL SCOUT — most-seen rival */
function scoutHTML(){ var log=S.passLog||[],c={}; log.forEach(function(r){ if(r.rival)c[r.rival]=(c[r.rival]||0)+1; });
 var top=Object.keys(c).sort(function(a,b){return c[b]-c[a];})[0]; if(!top) return "";
 return '<div class="cy-note">🔭 RIVAL SCOUT: most-seen <b>'+esc(top)+'</b> ×'+c[top]+' — study the launch, steal the stripe.</div>'; }
/* v293 ET SPREAD — consistency */
function spreadHTML(){ var log=S.passLog||[]; if(log.length<3) return ""; var ets=log.map(function(r){return r.et;});
 var sp=Math.max.apply(null,ets)-Math.min.apply(null,ets);
 return '<div class="cy-note">🎯 ET SPREAD: '+sp.toFixed(2)+'s across '+log.length+' passes'+(sp<0.3?" — bracket-racer consistent! 🔥":sp<0.8?" — tightening up.":" — wild nights, champ.")+'</div>'; }
/* v294 TRAP TREND — mph direction */
function trapTrendHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(log.length<2) return "";
 var d=log[0].mph-log[log.length-1].mph;
 return '<div class="cy-note">💨 TRAP TREND: '+(d>0?"▲ +"+Math.round(d):d<0?"▼ "+Math.round(d):"— flat")+' mph vs oldest logged pass.</div>'; }
/* v295 GARAGE ROTATION — cars raced */
function rotationHTML(){ var log=S.passLog||[],c={}; log.forEach(function(r){ if(r.car)c[r.car]=1; }); var n=Object.keys(c).length; if(!n) return "";
 return '<div class="cy-note">🚗 GARAGE ROTATION: '+n+' car'+(n>1?"s":"")+' raced in your log'+(n>=3?" — true collector. 🏆":" — try a new ride tonight.")+'</div>'; }
/* v296 NIGHT OWL — local hour flavor, honest */
function owlHTML(){ var h=new Date().getHours(); var t=h>=22||h<4?"🌙 NIGHT OWL HOURS — the strip belongs to you.":h<11?"☀️ MORNING TEST SESSION — cool track, fast air.":h<17?"🌤️ AFTERNOON BRACKET — watch track temp.":"🌆 GOLDEN HOUR — prime time, champ.";
 return '<div class="cy-note">'+t+'</div>'; }
/* v297 COMEBACK METER — wins after losses in log */
function comebackHTML(){ var log=(S.passLog||[]).slice().reverse(),cb=0; for(var i=1;i<log.length;i++) if(!log[i-1].win&&log[i].win) cb++;
 if(!log.length) return ""; return '<div class="cy-note">🔥 COMEBACKS: '+cb+' win'+(cb===1?"":"s")+' right after a loss'+(cb?" — heart of a champion.":" — next loss, answer loud.")+'</div>'; }
/* v298 BEST PASS CARD — fastest logged */
function bestPassHTML(){ var log=S.passLog||[]; if(!log.length) return ""; var b=log.slice().sort(function(a,c){return a.et-c.et;})[0];
 return '<div class="cy-note">⭐ BEST LOGGED PASS: <b>'+Number(b.et).toFixed(2)+'s @ '+Math.round(b.mph||0)+' mph</b>'+(b.car?" — "+esc(b.car):"")+(b.rival?" vs "+esc(b.rival):"")+'</div>'; }
/* v299 CLUB PLEDGE — tap to pledge tonight */
function pledgeHTML(){ return '<div class="cy-note">✋ CLUB PLEDGE: '+(S.pledges||0)+' nights pledged.</div><button type="button" id="cy-pledge">I RACE TONIGHT</button>'; }
/* v300 THREE HUNDRED — milestone */
function threeHTML(){ return '<div class="cy-h" style="color:#ffd23f">🏆 v300 — THREE HUNDRED UPGRADES DEEP</div><div class="cy-note">Sideways, loud, pink-slip heart. Still analyzing, still improving.</div>'; }
/* v301 LOOP — keeps rolling */
function loop3HTML(){ return '<div class="cy-note" style="margin-top:10px">♾️ Analyze · Improve · Upgrade — loop v3085, still rolling.</div>'; }

/* v302 PHOTO FINISH — close wins in log (margin unknown, win+slow ET proxy honest) */
function photoHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 return '<div class="cy-note">📸 PHOTO-FINISH CLUB: every win counts, margin or mile. '+log.filter(function(r){return r.win;}).length+' stripes taken.</div>'; }
/* v303 SHIFT GRADE — school best */
function shiftGradeHTML(){ if(!(S.shiftPlays||0)) return ""; return '<div class="cy-note">🎓 SHIFT SCHOOL: '+(S.shiftPlays||0)+' sessions'+(S.shiftBest?" · best streak ×"+S.shiftBest:"")+'</div>'; }
/* v304 BURNOUT GRADE */
function burnGradeHTML(){ if(!(S.burnPlays||0)) return ""; return '<div class="cy-note">🔥 BURNOUT SCHOOL: '+(S.burnPlays||0)+' sessions — heat the tires, own the launch.</div>'; }
/* v305 NITRO GRADE */
function nitroGradeHTML(){ if(!(S.nitroPlays||0)) return ""; return '<div class="cy-note">🧪 NITROUS SCHOOL: '+(S.nitroPlays||0)+' sessions — spray late, spray brave.</div>'; }
/* v306 DIAL RECORD */
function dialRecHTML(){ if(!S.dialLast) return ""; return '<div class="cy-note">🎯 LAST DIAL: '+esc(S.dialLast)+'</div>'; }
/* v307 THEME LOYALTY */
function loyaltyHTML(){ var v=S.themeVotes||{},k=Object.keys(v); if(!k.length) return ""; var top=k.sort(function(a,b){return v[b]-v[a];})[0];
 return '<div class="cy-note">🎨 LOOK LOYALTY: your most-voted look is <b>'+esc(top)+'</b> ×'+v[top]+'.</div>'; }
/* v308 CHECK-IN STREAK */
function streakHTML(){ if(!S.checkinStreak) return ""; return '<div class="cy-note">📅 CHECK-IN STREAK: '+S.checkinStreak+' day'+(S.checkinStreak>1?"s":"")+' — club regular status.</div>'; }
/* v309 RESPECT BOARD */
function respect2HTML(){ return '<div class="cy-note">🤝 RESPECT GIVEN: '+(S.respect||0)+' · CHANTS: '+(S.chants||0)+'</div>'; }
/* v310 TEN-TEN — 310 deep */
function tenHTML(){ return '<div class="cy-note">🔟 v310 — ten past three hundred, zero quit.</div>'; }
/* v311 RIVAL REMATCH READY */
function rematch2HTML(){ var log=S.passLog||[]; if(!log.length||log[0].win) return ""; return '<div class="cy-note">⚔️ REMATCH READY: '+(log[0].rival?esc(log[0].rival):"your last rival")+' took the last one. Answer tonight.</div>'; }
/* v312 SESSION TARGET */
function targetHTML(){ var log=S.passLog||[]; if(!log.length) return ""; var best=Math.min.apply(null,log.map(function(r){return r.et;}));
 return '<div class="cy-note">🎯 SESSION TARGET: beat <b>'+best.toFixed(2)+'s</b> — your best logged ET.</div>'; }
/* v313 LOOP */
function loop4HTML(){ return '<div class="cy-note" style="margin-top:10px">♾️ Analyze · Improve · Upgrade — loop v3085, still rolling.</div>'; }

/* v338 LIFETIME STREAK — current + best win run, kept forever */
function lifeStreakHTML(){ seedLifetime(); var L=S.life; if(!L.races) return "";
 return '<div class="cy-note">🔥 LIFETIME STREAK: current <b>'+(L.curStreak||0)+'</b> · best <b>'+(L.bestStreak||0)+'</b>'+((L.curStreak||0)>=3?' — ON FIRE, do not lift!':'')+'</div>'; }
/* v339 PER-CAR PB BOARD — fastest slip per car, top three */
function carBoardHTML(){ seedLifetime(); var by=(S.life&&S.life.byCar)||{},names=Object.keys(by); if(!names.length) return "";
 names.sort(function(a,b){return by[a].et-by[b].et;});
 return '<div class="cy-note">🏎️ CAR PB BOARD: '+names.slice(0,3).map(function(n){return '<b>'+esc(n)+'</b> '+by[n].et.toFixed(2)+'s';}).join(' · ')+'</div>'; }
/* v340 NEMESIS — rival with most wins over you */
function nemesisHTML(){ var rec=S.rivalry||{},names=Object.keys(rec).filter(function(n){return rec[n].l>0;}); if(!names.length) return "";
 names.sort(function(a,b){return rec[b].l-rec[a].l;}); var n=names[0];
 return '<div class="cy-note">😤 NEMESIS: <b>'+esc(n)+'</b> has taken '+rec[n].l+' from you ('+rec[n].w+'W–'+rec[n].l+'L). Revenge list, top line.</div>'; }
/* v341 AVG TRAP — top-end average, last six */
function avgTrapHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(log.length<2) return "";
 var a=log.reduce(function(x,r){return x+r.mph;},0)/log.length;
 return '<div class="cy-note">💨 AVG TRAP (last '+log.length+'): <b>'+Math.round(a)+' mph</b> — power shows here.</div>'; }
/* v342 LAST VS LIFETIME — form check */
function formCheckHTML(){ var log=S.passLog||[],a=lifeAvg(); if(!log.length||!a) return "";
 var d=a-log[0].et;
 return '<div class="cy-note">📐 FORM CHECK: last pass '+(d>0?'<b>'+d.toFixed(2)+'s faster</b> than your lifetime average 🔥':d<0?'<b>'+Math.abs(d).toFixed(2)+'s slower</b> than average — clean shift fixes it':'dead on your lifetime average')+'.</div>'; }
/* v343 WEEK VOLUME — races last 7 local days */
function weekVolHTML(){ var days=S.raceDays||{},tot=0; for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()-i);tot+=days[dayKey(d)]||0;}
 if(!tot) return ""; return '<div class="cy-note">🗓️ THIS WEEK: <b>'+tot+' races</b> in 7 days'+(tot>=15?' — full-time racer 🔥':tot>=7?' — daily driver status':' — warm-up week')+'</div>'; }
/* v344 BUSIEST DAY — your biggest session */
function busyHTML(){ var days=S.raceDays||{},ks=Object.keys(days); if(!ks.length) return "";
 ks.sort(function(a,b){return days[b]-days[a];});
 return '<div class="cy-note">🏟️ BIGGEST DAY: <b>'+days[ks[0]]+' races</b> on '+esc(ks[0])+'.</div>'; }
/* v345 RACED LOOK — theme you actually race in */
function racedLookHTML(){ var tr=S.themeRaces||{},ks=Object.keys(tr); if(!ks.length) return "";
 ks.sort(function(a,b){return tr[b]-tr[a];});
 return '<div class="cy-note">🎨 RACED LOOK: <b>'+esc(ks[0])+'</b> ×'+tr[ks[0]]+' races — your home colors.</div>'; }
/* v346 SCHOOL TOTAL — all trainers combined */
function schoolHTML(){ var t=(S.ttPlays||0)+(S.shiftPlays||0)+(S.nitroPlays||0)+(S.burnPlays||0); if(!t) return "";
 return '<div class="cy-note">🎓 SCHOOL TOTAL: <b>'+t+' sessions</b> across tree, shift, nitrous, burnout.</div>'; }
/* v347 DIAL SUGGESTION — avg minus half a sigma, bracket-smart */
function dialSugHTML(){ var a=lifeAvg(),sd=lifeSd(); if(!a) return "";
 var d=a-(sd?sd/2:0.03);
 return '<div class="cy-note">🎯 DIAL SUGGESTION: <b>'+d.toFixed(2)+'s</b> — lifetime avg '+(sd?'minus half your spread':'minus a hair')+'. Adjust for track temp.</div>'; }
/* v348 NEXT WIN MILESTONE */
function winMileHTML(){ seedLifetime(); var w=(S.life&&S.life.wins)||0; if(!w) return "";
 var next=[5,10,25,50,100,250,500].filter(function(m){return w<m;})[0];
 return '<div class="cy-note">🏆 WIN MILESTONE: <b>'+w+' lifetime wins</b>'+(next?' · '+(next-w)+' to '+next:' · LEGEND 👑')+'</div>'; }
function batch349HTML(){ return lifeStreakHTML()+carBoardHTML()+nemesisHTML()+avgTrapHTML()+formCheckHTML()+weekVolHTML()+busyHTML()+racedLookHTML()+schoolHTML()+dialSugHTML()+winMileHTML(); }

/* v350 WIN% BY CAR — log-based, honest window */
function carWinHTML(){ var log=S.passLog||[],c={}; log.forEach(function(r){ if(r.car){c[r.car]=c[r.car]||{w:0,n:0};c[r.car].n++;if(r.win)c[r.car].w++;} });
 var ks=Object.keys(c); if(!ks.length) return ""; ks.sort(function(a,b){return c[b].w/c[b].n-c[a].w/c[a].n;});
 return '<div class="cy-note">🚗 WIN% BY CAR (log): '+ks.slice(0,3).map(function(n){return '<b>'+esc(n)+'</b> '+Math.round(c[n].w/c[n].n*100)+'%';}).join(' · ')+'</div>'; }
/* v351 CLOSEST RIVAL — dead-even grudges */
function evenHTML(){ var rec=S.rivalry||{},ks=Object.keys(rec).filter(function(n){return rec[n].w===rec[n].l&&rec[n].w>0;}); if(!ks.length) return "";
 return '<div class="cy-note">⚖️ DEAD EVEN: '+ks.map(function(n){return '<b>'+esc(n)+'</b> '+rec[n].w+'–'+rec[n].l;}).join(' · ')+' — next race takes the crown.</div>'; }
/* v352 ET BAND — where your passes live */
function bandHTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var b={}; log.forEach(function(r){var k=Math.floor(r.et);b[k]=(b[k]||0)+1;});
 var ks=Object.keys(b).sort(function(a,c){return b[c]-b[a];});
 return '<div class="cy-note">🎚️ ET BAND: most passes in the <b>'+ks[0]+'s</b> ('+b[ks[0]]+' of '+log.length+'). Break the band below.</div>'; }
/* v353 TRAP VS ET — power or launch? */
function powerHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(log.length<2) return "";
 var fast=log.slice().sort(function(a,b){return a.et-b.et;})[0],trap=log.slice().sort(function(a,b){return b.mph-a.mph;})[0];
 return '<div class="cy-note">🧠 POWER CHECK: '+(fast===trap?'your fastest ET also trapped highest — sorted combo 🔥':'best trap ('+Math.round(trap.mph)+' mph) was not your best ET — launch/shifts are leaving time')+'.</div>'; }
/* v354 RACE DAYS TOTAL */
function raceDaysHTML(){ var n=Object.keys(S.raceDays||{}).length; if(!n) return "";
 return '<div class="cy-note">📅 RACE DAYS: <b>'+n+' day'+(n>1?'s':'')+'</b> at the strip'+(n>=7?' — club regular 🏁':'')+'</div>'; }
/* v355 AVG RACES PER RACE DAY */
function avgDayHTML(){ var days=S.raceDays||{},ks=Object.keys(days); if(!ks.length) return "";
 var tot=ks.reduce(function(a,k){return a+days[k];},0);
 return '<div class="cy-note">🏟️ SESSION SIZE: avg <b>'+(tot/ks.length).toFixed(1)+' races</b> per race day.</div>'; }
/* v356 THEME TRIES — looks explored */
function themeTryHTML(){ var t=S.themeTries||{},ks=Object.keys(t); if(!ks.length) return "";
 return '<div class="cy-note">🎨 LOOKS TRIED: <b>'+ks.length+'</b> — '+(ks.length>=4?'full wardrobe, champ':'try desert + retro tonight')+'</div>'; }
/* v357 PLEDGE FOLLOW-THROUGH — pledges vs race days */
function pledge2HTML(){ if(!(S.pledges||0)) return "";
 return '<div class="cy-note">✋ PLEDGES: '+S.pledges+' made · '+Object.keys(S.raceDays||{}).length+' race days logged. Word is bond.</div>'; }
/* v358 RESPECT + CHANT COMBO */
function loudHTML(){ var t=(S.respect||0)+(S.chants||0); if(!t) return "";
 return '<div class="cy-note">📣 LOUDNESS: <b>'+t+'</b> respect+chants — '+(t>=20?'certified loud 🔊':t>=5?'warming up':'quiet clubhouse')+'</div>'; }
/* v359 NEXT ET CLUB — whole-second barrier */
function barrierHTML(){ var b=lifeBest(); if(!b) return ""; var target=Math.floor(b);
 if(b-target<0.02) target-=1;
 return '<div class="cy-note">🚧 NEXT BARRIER: break into the <b>'+target+'s</b> — '+(b-target).toFixed(2)+'s away from your best.</div>'; }
/* v360 THREE-SIXTY — full circle */
function circleHTML(){ return '<div class="cy-note">🔄 v360 — full circle, sideways loud, still climbing.</div>'; }
function batch361HTML(){ return carWinHTML()+evenHTML()+bandHTML()+powerHTML()+raceDaysHTML()+avgDayHTML()+themeTryHTML()+pledge2HTML()+loudHTML()+barrierHTML()+circleHTML(); }

/* v362 MEDIAN ET — log middle, outlier-proof */
function medianHTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var e=log.map(function(r){return r.et;}).sort(function(a,b){return a-b;}); var m=e.length%2?e[(e.length-1)/2]:(e[e.length/2-1]+e[e.length/2])/2;
 return '<div class="cy-note">📏 MEDIAN ET (log): <b>'+m.toFixed(2)+'s</b> — half your passes beat it.</div>'; }
/* v363 LIFETIME WIN RATE */
function lifeWinHTML(){ seedLifetime(); var L=S.life; if(!L.races) return "";
 return '<div class="cy-note">🏁 LIFETIME WIN RATE: <b>'+Math.round(L.wins/L.races*100)+'%</b> ('+L.wins+'W / '+(L.races-L.wins)+'L)</div>'; }
/* v364 TOP TRAP CAR — lifetime by-car board */
function trapCarHTML(){ seedLifetime(); var by=(S.life&&S.life.byCar)||{},ks=Object.keys(by).filter(function(k){return by[k].mph;}); if(!ks.length) return "";
 ks.sort(function(a,b){return by[b].mph-by[a].mph;});
 return '<div class="cy-note">🚀 TOP TRAP CAR: <b>'+esc(ks[0])+'</b> @ '+Math.round(by[ks[0]].mph)+' mph on its PB pass.</div>'; }
/* v365 RIVAL YOU OWN */
function ownHTML(){ var rec=S.rivalry||{},ks=Object.keys(rec).filter(function(n){return rec[n].w>rec[n].l;}); if(!ks.length) return "";
 ks.sort(function(a,b){return (rec[b].w-rec[b].l)-(rec[a].w-rec[a].l);});
 return '<div class="cy-note">👑 YOU OWN: <b>'+esc(ks[0])+'</b> '+rec[ks[0]].w+'–'+rec[ks[0]].l+'. Keep the crown polished.</div>'; }
/* v366 MOST RACED CAR — log */
function favCarHTML(){ var log=S.passLog||[],c={}; log.forEach(function(r){if(r.car)c[r.car]=(c[r.car]||0)+1;});
 var ks=Object.keys(c); if(!ks.length) return ""; ks.sort(function(a,b){return c[b]-c[a];});
 return '<div class="cy-note">❤️ MOST RACED (log): <b>'+esc(ks[0])+'</b> ×'+c[ks[0]]+'</div>'; }
/* v367 ET TREND — oldest to newest logged */
function trendHTML(){ var log=S.passLog||[]; if(log.length<3) return ""; var d=log[log.length-1].et-log[0].et;
 return '<div class="cy-note">📈 ET TREND: '+(d>0.02?'<b>'+d.toFixed(2)+'s quicker</b> than your oldest logged pass 🔥':d<-0.02?'<b>'+Math.abs(d).toFixed(2)+'s off</b> your oldest logged pace — clean shifts, champ':'dead level with your oldest logged pass')+'.</div>'; }
/* v368 TRAP SPREAD */
function trapSpreadHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(log.length<3) return "";
 var m=log.map(function(r){return r.mph;}); var sp=Math.max.apply(null,m)-Math.min.apply(null,m);
 return '<div class="cy-note">💨 TRAP SPREAD: '+Math.round(sp)+' mph across log'+(sp<=3?' — repeatable power 🎯':' — conditions/tune moving around')+'.</div>'; }
/* v369 WEAKEST SCHOOL — train the gap */
function weakSchoolHTML(){ var sc=[["🚦 Tree",S.ttPlays||0],["🎓 Shift",S.shiftPlays||0],["🧪 Nitrous",S.nitroPlays||0],["🔥 Burnout",S.burnPlays||0]];
 sc.sort(function(a,b){return a[1]-b[1];}); if(!sc[3][1]) return "";
 return '<div class="cy-note">🏋️ TRAIN THE GAP: '+sc[0][0]+' school is your least practiced ('+sc[0][1]+' sessions).</div>'; }
/* v370 REACTION GRADE */
function rtGradeHTML(){ if(!S.bestRT) return ""; var g=S.bestRT<0.12?"S — PRO TREE":S.bestRT<0.18?"A — SHARP":S.bestRT<0.25?"B — SOLID":S.bestRT<0.35?"C — WARMING UP":"D — TREE TRAINER TIME";
 return '<div class="cy-note">⚡ REACTION GRADE: <b>'+g+'</b> (best '+S.bestRT.toFixed(3)+'s)</div>'; }
/* v371 RACE-DAY STREAK — consecutive local days */
function dayStreakHTML(){ var days=S.raceDays||{}; if(!Object.keys(days).length) return ""; var n=0,d=new Date();
 if(!days[dayKey(d)]) d.setDate(d.getDate()-1);
 while(days[dayKey(d)]){ n++; d.setDate(d.getDate()-1); }
 return n?'<div class="cy-note">🔥 RACE-DAY STREAK: <b>'+n+' day'+(n>1?'s':'')+'</b> in a row at the strip.</div>':""; }
/* v372 NEXT RACE MILESTONE */
function raceMileHTML(){ seedLifetime(); var r=(S.life&&S.life.races)||0; if(!r) return "";
 var next=[10,25,50,100,250,500,1000].filter(function(m){return r<m;})[0];
 return '<div class="cy-note">🏟️ RACE MILESTONE: <b>'+r+' lifetime races</b>'+(next?' · '+(next-r)+' to '+next:' · FOUR FIGURES 👑')+'</div>'; }
function batch373HTML(){ return medianHTML()+lifeWinHTML()+trapCarHTML()+ownHTML()+favCarHTML()+trendHTML()+trapSpreadHTML()+weakSchoolHTML()+rtGradeHTML()+dayStreakHTML()+raceMileHTML(); }
/* v374 WIN VS LOSS ET — what winning pace looks like */
function winPaceHTML(){ var log=S.passLog||[],w=log.filter(function(r){return r.win;}),l=log.filter(function(r){return !r.win;});
 if(!w.length||!l.length) return ""; var avg=function(a){return a.reduce(function(x,r){return x+r.et;},0)/a.length;};
 return '<div class="cy-note">🏆 WINNING PACE: wins avg <b>'+avg(w).toFixed(2)+'s</b> · losses avg '+avg(l).toFixed(2)+'s (log).</div>'; }
/* v375 FASTEST LOSS — heartbreak file */
function fastLossHTML(){ var l=(S.passLog||[]).filter(function(r){return !r.win;}); if(!l.length) return "";
 var b=l.slice().sort(function(a,c){return a.et-c.et;})[0];
 return '<div class="cy-note">💔 FASTEST LOSS (log): '+Number(b.et).toFixed(2)+'s'+(b.rival?' vs <b>'+esc(b.rival)+'</b>':'')+' — that pass wins most nights.</div>'; }
/* v376 RIVAL VARIETY */
function rivalVarHTML(){ var n=Object.keys(S.rivalry||{}).length; if(!n) return "";
 return '<div class="cy-note">🥊 RIVALS FACED: <b>'+n+'</b>'+(n>=5?' — full dance card':' — new grudges await')+'</div>'; }
/* v377 LIFETIME GARAGE BREADTH */
function garageBreadthHTML(){ seedLifetime(); var n=Object.keys((S.life&&S.life.byCar)||{}).length; if(!n) return "";
 return '<div class="cy-note">🏎️ CARS WITH A PB: <b>'+n+'</b> lifetime'+(n>=5?' — collector-racer 🏆':'')+'</div>'; }
/* v378 CONSISTENCY GRADE */
function consGradeHTML(){ var sd=lifeSd(); if(sd==null) return ""; var g=sd<0.08?"S — BRACKET MACHINE":sd<0.15?"A — DEADLY":sd<0.30?"B — TIGHT":sd<0.60?"C — LOOSE":"D — WILD";
 return '<div class="cy-note">🎯 CONSISTENCY GRADE: <b>'+g+'</b> (±'+sd.toFixed(3)+'s lifetime)</div>'; }
/* v379 STREAK CHASE */
function streakChaseHTML(){ seedLifetime(); var L=S.life; if(!L.bestStreak) return "";
 return '<div class="cy-note">🔥 STREAK CHASE: current '+(L.curStreak||0)+' · best '+L.bestStreak+((L.curStreak||0)>=L.bestStreak&&L.bestStreak>1?' — you ARE the record, extend it!':' — '+((L.bestStreak-(L.curStreak||0))+1)+' straight wins to break it')+'</div>'; }
/* v380 THEME VOTES TOTAL */
function voteTotalHTML(){ var v=S.themeVotes||{},t=Object.keys(v).reduce(function(a,k){return a+v[k];},0); if(!t) return "";
 return '<div class="cy-note">🗳️ LOOK VOTES CAST: <b>'+t+'</b> — trial and error, owner style.</div>'; }
/* v381 CHECKED IN + RACED TODAY */
function doubleHTML(){ var t=dayKey(); if(S.checkinLast!==t||!(S.raceDays||{})[t]) return "";
 return '<div class="cy-note">✅ DOUBLE DUTY: checked in AND raced today. Club regular behavior.</div>'; }
/* v382 LOG WIN STREAK — newest first */
function logStreakHTML(){ var log=S.passLog||[],n=0; for(var i=0;i<log.length;i++){ if(log[i].win)n++; else break; }
 return n>=2?'<div class="cy-note">🔥 LOG STREAK: <b>'+n+' straight wins</b> to open your pass log.</div>':""; }
/* v383 SUB-AVERAGE PASSES */
function subAvgHTML(){ var log=S.passLog||[],a=lifeAvg(); if(!log.length||!a) return "";
 var n=log.filter(function(r){return r.et<a;}).length;
 return '<div class="cy-note">📐 UNDER AVERAGE (good): <b>'+n+' of '+log.length+'</b> logged passes beat your lifetime avg.</div>'; }
/* v384 120 CLUB */
function club120HTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph>=120;}); if(!log.length) return "";
 return '<div class="cy-note">💨 120 CLUB: <b>'+log.length+'</b> logged pass'+(log.length>1?'es':'')+' trapping 120+ mph.</div>'; }
function batch385HTML(){ return winPaceHTML()+fastLossHTML()+rivalVarHTML()+garageBreadthHTML()+consGradeHTML()+streakChaseHTML()+voteTotalHTML()+doubleHTML()+logStreakHTML()+subAvgHTML()+club120HTML(); }

/* v386-v409 LOOP BATCH — deeper truth from log/lifetime/schools */
function etRangeHTML(){ var log=S.passLog||[]; if(log.length<2) return "";
 var ets=log.map(function(r){return r.et;}); var lo=Math.min.apply(null,ets),hi=Math.max.apply(null,ets);
 return '<div class="cy-note">📏 ET RANGE: <b>'+lo.toFixed(2)+'–'+hi.toFixed(2)+'s</b> ('+(hi-lo).toFixed(2)+'s spread in log).</div>'; }
function trapAvgHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(!log.length) return "";
 var a=log.reduce(function(x,r){return x+r.mph;},0)/log.length;
 return '<div class="cy-note">💨 AVG TRAP: <b>'+a.toFixed(1)+' mph</b> across logged passes.</div>'; }
function winCarHTML(){ var m={}; (S.passLog||[]).forEach(function(r){ if(r.win&&r.car)m[r.car]=(m[r.car]||0)+1; });
 var k=Object.keys(m).sort(function(a,b){return m[b]-m[a];})[0]; if(!k) return "";
 return '<div class="cy-note">🏆 WINNINGEST CAR (log): <b>'+esc(k)+'</b> — '+m[k]+' win'+(m[k]>1?'s':'')+'.</div>'; }
function lossStreakHTML(){ var log=S.passLog||[],n=0; for(var i=0;i<log.length;i++){ if(!log[i].win)n++; else break; }
 return n>=2?'<div class="cy-note">🧊 COLD SNAP: <b>'+n+' straight losses</b> — drop a rung, bank one.</div>':""; }
function pbGapHTML(){ seedLifetime(); var cars=Object.keys((S.life&&S.life.byCar)||{}).map(function(c){return S.life.byCar[c].et;}).sort(function(a,b){return a-b;});
 if(cars.length<2) return ""; return '<div class="cy-note">🥈 PB GAP: your #2 car is <b>'+(cars[1]-cars[0]).toFixed(2)+'s</b> behind your fastest.</div>'; }
function rivalCountHTML(){ var n=Object.keys(S.rivalry||{}).length; if(!n) return "";
 return '<div class="cy-note">⚔️ GRUDGE BOOK: <b>'+n+' rival'+(n>1?'s':'')+'</b> tracked head-to-head.</div>'; }
function themeFavRaceHTML(){ var m=S.themeRaces||{},k=Object.keys(m).sort(function(a,b){return m[b]-m[a];})[0]; if(!k) return "";
 var t=THEMES.filter(function(x){return x.id===k;})[0];
 return '<div class="cy-note">🎨 MOST-RACED LOOK: <b>'+esc(t?t.n:k)+'</b> — '+m[k]+' races.</div>'; }
function schoolTotalHTML(){ var n=(S.ttPlays||0)+(S.shiftPlays||0)+(S.nitroPlays||0)+(S.burnPlays||0); if(!n) return "";
 return '<div class="cy-note">🎓 SCHOOL REPS: <b>'+n+'</b> trainer attempts banked.</div>'; }
function dialGapHTML(){ var a=lifeAvg(); if(!a||!S.dial) return "";
 var d=S.dial-a; return '<div class="cy-note">🎯 DIAL vs AVG: dial is <b>'+Math.abs(d).toFixed(2)+'s '+(d>=0?'safer':'braver')+'</b> than your lifetime average.</div>'; }
function bestDayHTML(){ var m=S.raceDays||{},k=Object.keys(m).sort(function(a,b){return m[b]-m[a];})[0]; if(!k) return "";
 return '<div class="cy-note">📆 BIGGEST DAY: <b>'+m[k]+' races</b> on '+esc(k)+'.</div>'; }
function weekendHTML(){ var m=S.raceDays||{},n=0; Object.keys(m).forEach(function(k){ var d=new Date(k+"T12:00:00"); if(d.getDay()===0||d.getDay()===6)n+=m[k]; });
 return n?'<div class="cy-note">🌙 WEEKEND WARRIOR: <b>'+n+' races</b> logged Sat/Sun.</div>':""; }
function subClubHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 var marks=[9,10,11,12,13],hit=marks.filter(function(m){return log.some(function(r){return r.et<m;});})[0];
 return hit?'<div class="cy-note">🚀 SUB-'+hit+' CLUB: logged pass under '+hit+'.00s. Respect.</div>':""; }
function trap150HTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph>=150;}); if(!log.length) return "";
 return '<div class="cy-note">🛸 150 CLUB: <b>'+log.length+'</b> logged pass'+(log.length>1?'es':'')+' at 150+ mph.</div>'; }
function winLossEtHTML(){ var log=S.passLog||[],w=log.filter(function(r){return r.win;}),l=log.filter(function(r){return !r.win;});
 if(!w.length||!l.length) return ""; function avg(a){return a.reduce(function(x,r){return x+r.et;},0)/a.length;}
 return '<div class="cy-note">⚖️ WIN ET avg <b>'+avg(w).toFixed(2)+'s</b> vs LOSS ET avg <b>'+avg(l).toFixed(2)+'s</b>.</div>'; }
function beatenBestHTML(){ var log=(S.passLog||[]).filter(function(r){return r.win&&r.rival;}); if(!log.length) return "";
 var b=log.slice().sort(function(a,b){return a.et-b.et;})[0];
 return '<div class="cy-note">👑 BEST SCALP: beat <b>'+esc(b.rival)+'</b> running '+Number(b.et).toFixed(2)+'s.</div>'; }
function slowestWinHTML(){ var log=(S.passLog||[]).filter(function(r){return r.win;}); if(log.length<2) return "";
 var b=log.slice().sort(function(a,b){return b.et-a.et;})[0];
 return '<div class="cy-note">🐢 SLOWEST WIN: <b>'+Number(b.et).toFixed(2)+'s</b> still paid. A win is a win.</div>'; }
function voteMarginHTML(){ var m=S.themeVotes||{},v=Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return b-a;});
 if(v.length<2) return ""; return '<div class="cy-note">🗳️ VOTE MARGIN: house look leads by <b>'+(v[0]-v[1])+'</b>.</div>'; }
function lifeStreakBestHTML(){ seedLifetime(); var n=S.life&&S.life.bestStreak; if(!n||n<2) return "";
 return '<div class="cy-note">🔥 LIFETIME BEST STREAK: <b>×'+n+'</b> straight wins.</div>'; }
function curStreakHTML(){ seedLifetime(); var n=S.life&&S.life.curStreak; if(!n) return "";
 return '<div class="cy-note">♨️ CURRENT STREAK: <b>×'+n+'</b> — protect the fire.</div>'; }
function trainerGradesHTML(){ var bits=[];
 if(S.bestRT)bits.push("tree "+S.bestRT.toFixed(3)+"s"); if(S.shiftBest)bits.push("shift ×"+S.shiftBest);
 if(S.nitroBest)bits.push("spray ×"+S.nitroBest); if(S.burnPerfect)bits.push("burnout ×"+S.burnPerfect);
 return bits.length?'<div class="cy-note">🎓 REPORT CARD: <b>'+bits.join(" · ")+'</b></div>':""; }
function racePaceWeekHTML(){ var n=0; for(var i=0;i<7;i++){ var d=new Date(); d.setDate(d.getDate()-i); n+=(S.raceDays||{})[dayKey(d)]||0; }
 return n?'<div class="cy-note">📈 7-DAY PACE: <b>'+(n/7).toFixed(1)+' races/day</b>.</div>':""; }
function pbTrapGapHTML(){ seedLifetime(); var L=S.life; if(!L||!L.bestTrap||!L.bestET) return "";
 return '<div class="cy-note">⏱️ LIFETIME PAIR: best ET <b>'+L.bestET.toFixed(2)+'s</b> · best trap <b>'+Math.round(L.bestTrap)+' mph</b> (may be different passes).</div>'; }
function calloutRecordHTML(){ if(!S.calloutsWon) return "";
 return '<div class="cy-note">📣 CALLOUTS CASHED: <b>'+S.calloutsWon+'</b> lifetime.</div>'; }
function batch409HTML(){ return etRangeHTML()+trapAvgHTML()+winCarHTML()+lossStreakHTML()+pbGapHTML()+rivalCountHTML()+themeFavRaceHTML()+schoolTotalHTML()+dialGapHTML()+bestDayHTML()+weekendHTML()+subClubHTML()+trap150HTML()+winLossEtHTML()+beatenBestHTML()+slowestWinHTML()+voteMarginHTML()+lifeStreakBestHTML()+curStreakHTML()+trainerGradesHTML()+racePaceWeekHTML()+pbTrapGapHTML()+calloutRecordHTML(); }

/* v410-v433 DECLUTTER + DEEP STATS — fold the stat wall, count only real recorded data */
function foldHTML(id,label,html){ if(!html) return "";
 return '<details class="cy-fold" data-fold="'+id+'"'+(S["fold_"+id]?' open':'')+'><summary>'+label+'</summary>'+html+'</details>'; }
function sortedNums(a){ return a.slice().sort(function(x,y){return x-y;}); }
function medianTrapHTML(){ var m=sortedNums((S.passLog||[]).filter(function(r){return r.mph;}).map(function(r){return r.mph;}));
 if(m.length<3) return ""; var mid=m[Math.floor(m.length/2)];
 return '<div class="cy-note">🎯 MEDIAN TRAP (last '+m.length+'): <b>'+Math.round(mid)+' mph</b> — your typical top end, outliers ignored.</div>'; }
function etIqrHTML(){ var e=sortedNums((S.passLog||[]).map(function(r){return r.et;})); if(e.length<4) return "";
 var q1=e[Math.floor(e.length/4)],q3=e[Math.floor(3*e.length/4)];
 return '<div class="cy-note">📐 ET MIDDLE BAND: <b>'+q1.toFixed(2)+'–'+q3.toFixed(2)+'s</b> — half your passes live in there. Dial the middle.</div>'; }
function trapEffHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph&&r.et;}); if(log.length<2) return "";
 var avg=log.reduce(function(a,r){return a+r.mph/r.et;},0)/log.length;
 return '<div class="cy-note">⚙️ TRAP EFFICIENCY: <b>'+avg.toFixed(1)+' mph per ET-second</b> — higher = car pulling harder up top.</div>'; }
function lastVsAvgHTML(){ var log=S.passLog||[],a=lifeAvg(); if(!log.length||!a) return "";
 var d=log[0].et-a; return '<div class="cy-note">🆚 LAST PASS vs LIFETIME AVG: <b>'+(d<=0?Math.abs(d).toFixed(2)+'s quicker':' +'+d.toFixed(2)+'s slower')+'</b> than your '+a.toFixed(2)+'s average.</div>'; }
function bestWinHTML(){ var w=(S.passLog||[]).filter(function(r){return r.win;}); if(!w.length) return "";
 var b=w.slice().sort(function(x,y){return x.et-y.et;})[0];
 return '<div class="cy-note">🏆 FASTEST WIN (recent): <b>'+b.et.toFixed(2)+'s</b>'+(b.rival?' vs '+esc(b.rival):'')+' — speed that also cashed.</div>'; }
function toughestHTML(){ var rec=S.rivalry||{},best=null;
 Object.keys(rec).forEach(function(n){ var r=rec[n],t=r.w+r.l; if(t>=2&&(!best||r.l/t>best.rate)) best={n:n,rate:r.l/t,w:r.w,l:r.l}; });
 if(!best||!best.l) return ""; return '<div class="cy-note">😤 TOUGHEST RIVAL: <b>'+esc(best.n)+'</b> ('+best.w+'W–'+best.l+'L) — the grudge to settle first.</div>'; }
function mostCarHTML(){ var c={}; (S.passLog||[]).forEach(function(r){ if(r.car)c[r.car]=(c[r.car]||0)+1; });
 var ks=Object.keys(c); if(!ks.length) return ""; ks.sort(function(a,b){return c[b]-c[a];});
 return '<div class="cy-note">🔑 MOST-RACED (recent): <b>'+esc(ks[0])+'</b> ×'+c[ks[0]]+' — your current weapon.</div>'; }
function clubAgeHTML(){ var ks=Object.keys(S.raceDays||{}).sort(); if(!ks.length) return "";
 var first=new Date(ks[0]+"T12:00:00"),days=Math.max(0,Math.round((Date.now()-first.getTime())/86400000));
 return '<div class="cy-note">📅 CLUB RECORD SPAN: first logged race <b>'+ks[0]+'</b> ('+days+' day'+(days===1?'':'s')+' ago, '+ks.length+' race days).</div>'; }
function monthHTML(){ var pre=dayKey().slice(0,7),n=0,days=S.raceDays||{};
 Object.keys(days).forEach(function(k){ if(k.slice(0,7)===pre)n+=days[k]||0; });
 return n?'<div class="cy-note">🗓️ THIS MONTH: <b>'+n+' races</b> logged.</div>':""; }
function toFiftyHTML(){ seedLifetime(); var L=S.life; if(!L||!L.races) return "";
 var need=Math.max(0,Math.ceil(L.races/2)-L.wins);
 return '<div class="cy-note">⚖️ TO 50% LIFETIME: '+(need?'<b>'+need+' more win'+(need===1?'':'s')+'</b> to break even (before new losses).':'<b>at or above water</b> — protect the record.')+'</div>'; }
function etTrend2HTML(){ var log=(S.passLog||[]).slice().reverse(); if(log.length<3) return "";
 var d=log[log.length-1].et-log[0].et;
 return '<div class="cy-note">📉 ET TREND (recent window): <b>'+(d<0?Math.abs(d).toFixed(2)+'s quicker':d>0?d.toFixed(2)+'s slower':'dead flat')+'</b> first→last pass.</div>'; }
function trapTrend2HTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}).slice().reverse(); if(log.length<3) return "";
 var d=Math.round(log[log.length-1].mph-log[0].mph);
 return '<div class="cy-note">🚀 TRAP TREND: <b>'+(d>0?'+'+d:d)+' mph</b> first→last recent pass.</div>'; }
function subClub2HTML(){ var log=S.passLog||[]; if(!log.length) return "";
 var c=function(t){return log.filter(function(r){return r.et<t;}).length;};
 return '<div class="cy-note">⏱️ SUB-CLUBS (recent): sub-12 ×'+c(12)+' · sub-11 ×'+c(11)+' · sub-10 ×'+c(10)+'.</div>'; }
function trapClubsHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 var c=function(t){return log.filter(function(r){return (r.mph||0)>=t;}).length;};
 return '<div class="cy-note">💨 TRAP CLUBS (recent): 120+ ×'+c(120)+' · 130+ ×'+c(130)+' · 140+ ×'+c(140)+' mph.</div>'; }
function themeShareHTML(){ var tr=S.themeRaces||{},ks=Object.keys(tr); if(!ks.length) return "";
 var tot=ks.reduce(function(a,k){return a+tr[k];},0); ks.sort(function(a,b){return tr[b]-tr[a];});
 return '<div class="cy-note">🎨 HOME LOOK: <b>'+esc(ks[0])+'</b> carries '+Math.round(tr[ks[0]]/tot*100)+'% of themed races.</div>'; }
function trainerRatioHTML(){ seedLifetime(); var races=(S.life&&S.life.races)||0;
 var t=(S.ttPlays||0)+(S.shiftPlays||0)+(S.nitroPlays||0)+(S.burnPlays||0); if(!t||!races) return "";
 return '<div class="cy-note">🎓 TRAINING RATIO: <b>'+(t/races).toFixed(1)+' drills per race</b> — practice showing up on the slip.</div>'; }
function clubPointsHTML(){ var pts=(S.chants||0)+(S.respect||0)+(S.pledges||0)+(S.checkinStreak||0); if(!pts) return "";
 return '<div class="cy-note">⭐ CLUB POINTS: <b>'+pts+'</b> (chants + respect + pledges + check-in streak).</div>'; }
function dialRecord2HTML(){ if(!(S.dialTries||0)) return "";
 return '<div class="cy-note">🎯 DIAL RECORD: <b>'+(S.dialDead||0)+' dead-on · '+(S.dialClose||0)+' close</b> of '+S.dialTries+' armed dials.</div>'; }
function sincePassHTML(){ var log=S.passLog||[]; if(!log.length||!log[0].ts) return "";
 var mins=Math.max(0,Math.round((Date.now()-log[0].ts)/60000));
 var txt=mins<60?mins+' min':mins<1440?(mins/60).toFixed(1)+' hrs':(mins/1440).toFixed(1)+' days';
 return '<div class="cy-note">🕐 LAST PASS: <b>'+txt+' ago</b>.</div>'; }
function varietyHTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var cars={},riv={}; log.forEach(function(r){ if(r.car)cars[r.car]=1; if(r.rival)riv[r.rival]=1; });
 return '<div class="cy-note">🌈 RECENT VARIETY: <b>'+Object.keys(cars).length+' cars · '+Object.keys(riv).length+' rivals</b> in last '+log.length+' passes.</div>'; }
function nextMileHTML(){ seedLifetime(); var n=(S.life&&S.life.races)||0; if(!n) return "";
 var marks=[10,25,50,100,250,500,1000],next=null;
 for(var i=0;i<marks.length;i++) if(n<marks[i]){next=marks[i];break;}
 return next?'<div class="cy-note">🏁 NEXT MILESTONE: <b>'+(next-n)+' races</b> to '+next+' lifetime.</div>':""; }
function batch433HTML(){ return medianTrapHTML()+etIqrHTML()+trapEffHTML()+lastVsAvgHTML()+bestWinHTML()+toughestHTML()+mostCarHTML()+clubAgeHTML()+monthHTML()+toFiftyHTML()+etTrend2HTML()+trapTrend2HTML()+subClub2HTML()+trapClubsHTML()+themeShareHTML()+trainerRatioHTML()+clubPointsHTML()+dialRecord2HTML()+sincePassHTML()+varietyHTML()+nextMileHTML(); }

/* v434-v445 SESSION + QUALITY — session slip, hidden-tab paint skip, export depth */
function sessionHTML(){ var n=0,best=0; try{ n=+sessionStorage.getItem("cy_sess_races")||0; best=+sessionStorage.getItem("cy_sess_best")||0; }catch(e){}
 if(!n) return '<div class="cy-note">🏁 THIS SESSION: no passes yet — first one starts the slip.</div>';
 return '<div class="cy-note">🏁 THIS SESSION: <b>'+n+' race'+(n===1?'':'s')+'</b>'+(best?' · session best <b>'+best.toFixed(2)+'s</b>':'')+'.</div>'; }
function winStreakLogHTML(){ var log=S.passLog||[],n=0; for(var i=0;i<log.length;i++){ if(log[i].win)n++; else break; }
 return n>=2?'<div class="cy-note">🔥 CURRENT FIRE: <b>'+n+' straight wins</b> in the log — do not cool off.</div>':""; }
function recoveryHTML(){ var log=(S.passLog||[]).slice().reverse(),rec=0,opp=0;
 for(var i=1;i<log.length;i++) if(!log[i-1].win){ opp++; if(log[i].win)rec++; }
 return opp?'<div class="cy-note">↩️ BOUNCE-BACK: answered <b>'+rec+' of '+opp+'</b> losses with a win next pass.</div>':""; }
function avgWinLoss2HTML(){ var log=S.passLog||[],w=log.filter(function(r){return r.win;}),l=log.filter(function(r){return !r.win;});
 if(!w.length||!l.length) return ""; var avg=function(a){return a.reduce(function(x,r){return x+r.et;},0)/a.length;};
 return '<div class="cy-note">⚖️ WIN ET avg <b>'+avg(w).toFixed(2)+'s</b> · LOSS ET avg <b>'+avg(l).toFixed(2)+'s</b> — the gap is your dial homework.</div>'; }
function fastestRivalHTML(){ var log=(S.passLog||[]).filter(function(r){return r.rival;}); if(log.length<2) return "";
 var b=log.slice().sort(function(a,c){return a.et-c.et;})[0];
 return '<div class="cy-note">👀 FASTEST PASS FACED (recent): your <b>'+b.et.toFixed(2)+'s</b> vs '+esc(b.rival)+'.</div>'; }
function dialRateHTML(){ if(!(S.dialTries||0)) return "";
 var hit=Math.round(((S.dialDead||0)+(S.dialClose||0))/S.dialTries*100);
 return '<div class="cy-note">🎯 DIAL HIT RATE: <b>'+hit+'%</b> dead-on or close.</div>'; }
function batch445HTML(){ return sessionHTML()+winStreakLogHTML()+recoveryHTML()+avgWinLoss2HTML()+fastestRivalHTML()+dialRateHTML(); }

/* v446-v457 GOALS, TARGET, ACCESS, SAFETY — daily goal, ET target, contrast, CSV, undo */
function dailyGoalHTML(){ var goal=S.dailyGoal||5, n=(S.raceDays||{})[dayKey()]||0, pct=Math.min(100,Math.round(n/goal*100));
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#37d67a">🎯 DAILY RACE GOAL</div>'+
 '<div style="height:16px;background:#1a2233;border:2px solid #2a3342;border-radius:999px;overflow:hidden;max-width:460px;margin:8px auto" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Daily race goal progress"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#37d67a,#ffd23f)"></div></div>'+
 '<div class="cy-note"><b>'+n+' / '+goal+' races today · '+pct+'%</b>'+(n>=goal?' — GOAL SMASHED 🏆':' — '+(goal-n)+' to go, champ')+'</div>'+
 [3,5,10].map(function(g){return '<button type="button" data-goal="'+g+'" aria-pressed="'+(goal===g)+'">'+g+' / DAY'+(goal===g?' ✓':'')+'</button>';}).join(""); }
function etTargetHTML(){ seedLifetime(); var best=lifeBest(), t=S.etTarget||0;
 var body=t?('<div class="cy-note">Target <b>'+t.toFixed(2)+'s</b>'+(best?(best<=t?' — <b style="color:#37d67a">SMASHED, best '+best.toFixed(2)+'s 🏆</b>':' · best '+best.toFixed(2)+'s · <b>'+(best-t).toFixed(2)+'s to find</b>'):' · no pass logged yet')+'</div>')
   :'<div class="cy-note">Set a number to chase. '+(best?'Your best is <b>'+best.toFixed(2)+'s</b> — target starts a tenth under it.':'Log a pass first, then set the chase.')+'</div>';
 return '<hr style="border-color:#1c2a3d;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🏁 ET TARGET</div>'+body+
 (best?'<button type="button" class="cy-go" id="cy-target-set">'+(t?'TIGHTEN −0.10s':'SET TARGET '+(best-0.10).toFixed(2)+'s')+'</button>':'')+
 (t?'<button type="button" id="cy-target-clear">CLEAR TARGET</button>':''); }
function sessionWLHTML(){ var w=0,l=0; try{w=+sessionStorage.getItem("cy_sess_wins")||0;l=+sessionStorage.getItem("cy_sess_losses")||0;}catch(e){}
 var mins=0; try{var st0=+sessionStorage.getItem("cy_sess_start")||0; if(st0)mins=Math.max(0,Math.round((Date.now()-st0)/60000));}catch(e){}
 return (w+l)?'<div class="cy-note">🏁 SESSION RECORD: <b>'+w+'W – '+l+'L</b>'+(mins?' · '+mins+' min in the clubhouse':'')+''+(w>l?' — winning session 🔥':w<l?' — flip it before you park':' — dead even')+'</div>':""; }
function batch457HTML(){ return dailyGoalHTML()+etTargetHTML()+sessionWLHTML(); }
function csvText(){ var q=function(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"';};
 return "date,win,et_s,trap_mph,car,rival\n"+(S.passLog||[]).map(function(r){return [r.ts?new Date(r.ts).toISOString():"",r.win?"WIN":"LOSS",Number(r.et).toFixed(2),Math.round(r.mph||0),q(r.car||""),q(r.rival||"")].join(",");}).join("\n")+"\n"; }

/* v458-v469 TRAINER TRUTH + ROTATION — RT history, weekly, least-raced picks, race plan */
function rtHistoryHTML(){ var a=S.rtLog||[]; if(a.length<2) return (S.redLights?'<div class="cy-note">🔴 RED LIGHTS (trainer): <b>'+S.redLights+'</b> — patience, champ.</div>':"");
 var avg=a.reduce(function(x,y){return x+y;},0)/a.length;
 var sd=Math.sqrt(a.reduce(function(x,y){return x+(y-avg)*(y-avg);},0)/a.length);
 var med=sortedNums(a)[Math.floor(a.length/2)];
 return '<div class="cy-note">🚦 REACTION HISTORY (last '+a.length+'): avg <b>'+avg.toFixed(3)+'s</b> · median <b>'+med.toFixed(3)+'s</b> · spread ±'+sd.toFixed(3)+'s'+(S.redLights?' · 🔴 ×'+S.redLights:'')+(sd<0.03?' — METRONOME 🎯':'')+'</div>'; }
function weeklyHTML(){ var days=S.raceDays||{},tot=0,bestD="",bestN=0;
 for(var i=0;i<7;i++){ var d=new Date(); d.setDate(d.getDate()-i); tot+=days[dayKey(d)]||0; }
 Object.keys(days).forEach(function(k){ if(days[k]>bestN){bestN=days[k];bestD=k;} });
 if(!tot&&!bestN) return "";
 return '<div class="cy-note">🗓️ LAST 7 DAYS: <b>'+tot+' races</b>'+(bestD?' · biggest day <b>'+bestD+' ('+bestN+')</b>':'')+'.</div>'; }
function rotationPickHTML(){ var log=S.passLog||[]; if(log.length<4) return "";
 var cars={},riv={}; log.forEach(function(r){ if(r.car)cars[r.car]=(cars[r.car]||0)+1; if(r.rival)riv[r.rival]=(riv[r.rival]||0)+1; });
 var least=function(o){ var ks=Object.keys(o); if(ks.length<2)return null; ks.sort(function(a,b){return o[a]-o[b];}); return ks[0]+' ×'+o[ks[0]]; };
 var c=least(cars),r=least(riv); if(!c&&!r) return "";
 return '<div class="cy-note">🔄 ROTATION PICK (recent log): '+(c?'least-raced <b>'+esc(c)+'</b>':'')+(c&&r?' · ':'')+(r?'least-faced <b>'+esc(r)+'</b>':'')+' — fresh matchup, fresh data.</div>'; }
function racePlanText(){ var goal=S.dailyGoal||5,n=(S.raceDays||{})[dayKey()]||0;
 return "SPOOL CLUB RACE PLAN — "+dayKey()+"\nGoal: "+n+"/"+goal+" races today"+
 (S.etTarget?"\nET target: "+Number(S.etTarget).toFixed(2)+"s":"")+
 (S.callout?"\nCallout: beat "+S.callout:"")+
 (S.bestRT?"\nBest reaction: "+Number(S.bestRT).toFixed(3)+"s":"")+
 "\nspoolclubcars.com"; }
function racePlanHTML(){ return '<div class="cy-note">📋 Tonight, in one copyable plan: goal, target, callout.</div><button type="button" id="cy-plan">COPY RACE PLAN</button><div class="cy-note" id="cy-plan-msg" aria-live="polite"></div>'; }
function batch469HTML(){ return rtHistoryHTML()+weeklyHTML()+rotationPickHTML()+racePlanHTML(); }

/* v470-v481 SEARCH, SORT, ACCURACY, PACE — find passes, grade schools, chase smart */
function consistencyScoreHTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var ets=log.map(function(r){return r.et;}),avg=ets.reduce(function(a,b){return a+b;},0)/ets.length;
 var sd=Math.sqrt(ets.reduce(function(a,b){return a+(b-avg)*(b-avg);},0)/ets.length);
 var score=Math.max(0,Math.min(100,Math.round(100-sd*220)));
 return '<div class="cy-note">🎯 CONSISTENCY SCORE: <b>'+score+'/100</b> '+(score>=85?'— BRACKET MACHINE':score>=65?'— repeatable, dial with confidence':'— tighten the swing, champ')+'.</div>'; }
function trapConsistencyHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(log.length<3) return "";
 var a=log.map(function(r){return r.mph;}),avg=a.reduce(function(x,y){return x+y;},0)/a.length;
 var sd=Math.sqrt(a.reduce(function(x,y){return x+(y-avg)*(y-avg);},0)/a.length);
 return '<div class="cy-note">💨 TRAP CONSISTENCY: avg <b>'+avg.toFixed(1)+' mph</b> ±'+sd.toFixed(1)+(sd<1.5?' — top end is locked':' — top end wanders')+'.</div>'; }
function formDeltaHTML(){ var log=S.passLog||[]; if(log.length<6) return "";
 var avg=function(a){return a.reduce(function(x,r){return x+r.et;},0)/a.length;};
 var recent=avg(log.slice(0,5)),prior=avg(log.slice(5,10)),d=prior-recent;
 return '<div class="cy-note">📈 FORM DELTA: last 5 avg <b>'+recent.toFixed(2)+'s</b> vs prior <b>'+prior.toFixed(2)+'s</b> — '+(d>0.02?'<b style="color:#37d67a">'+d.toFixed(2)+'s quicker 🔥</b>':d<-0.02?Math.abs(d).toFixed(2)+'s slower — check tune/launch':'dead even form')+'.</div>'; }
function goalPaceHTML(){ var goal=S.dailyGoal||5,n=(S.raceDays||{})[dayKey()]||0; if(n>=goal) return '<div class="cy-note">🎯 GOAL PACE: smashed — bonus passes are free glory.</div>';
 var h=new Date().getHours(),left=Math.max(1,24-h),need=goal-n;
 return '<div class="cy-note">🎯 GOAL PACE: <b>'+need+' to go</b> · about 1 race every '+Math.max(1,Math.round(left/need))+'h keeps today on track.</div>'; }
function targetBarHTML(){ if(!S.etTarget) return ""; var best=lifeBest(); if(!best) return "";
 var pct=best<=S.etTarget?100:Math.max(4,Math.min(96,Math.round(S.etTarget/best*100)));
 return '<div style="height:14px;background:#1a2233;border:2px solid #2a3342;border-radius:999px;overflow:hidden;max-width:460px;margin:8px auto" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="ET target progress"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#ff2ea6,#ffd23f)"></div></div><div class="cy-note">🏁 TARGET PROGRESS: <b>'+pct+'%</b> of the way to '+Number(S.etTarget).toFixed(2)+'s.</div>'; }
function schoolAccuracyHTML(){ var rows=[["🎓 Shift",S.shiftHits||0,S.shiftPlays||0],["💨 Nitrous",S.nitroHits||0,S.nitroPlays||0],["🔥 Burnout",S.burnPerfect||0,S.burnPlays||0]].filter(function(r){return r[2]>0;});
 if(!rows.length) return "";
 return '<div class="cy-note">🏫 SCHOOL ACCURACY: '+rows.map(function(r){return r[0]+' <b>'+Math.round(r[1]/r[2]*100)+'%</b> ('+r[1]+'/'+r[2]+')';}).join(' · ')+'.</div>'; }
function dayStreakHTML(){ var days=S.raceDays||{},n=0,d=new Date();
 if(!days[dayKey(d)]) d.setDate(d.getDate()-1);
 while(days[dayKey(d)]){ n++; d.setDate(d.getDate()-1); }
 return n>=2?'<div class="cy-note">📅 RACE-DAY STREAK: <b>'+n+' days</b> showing up — club regular energy 🔥</div>':""; }
function grudgePriorityHTML(){ var rec=S.rivalry||{},best=null;
 Object.keys(rec).forEach(function(k){ var r=rec[k],diff=r.l-r.w; if(diff>0&&(!best||diff>best.diff)) best={n:k,diff:diff,w:r.w,l:r.l}; });
 return best?'<div class="cy-note">😤 TOP GRUDGE: <b>'+esc(best.n)+'</b> leads you '+best.l+'–'+best.w+' — that is tonight\'s rematch.</div>':""; }
function comboBestHTML(){ var log=S.passLog||[],c={};
 log.forEach(function(r){ if(r.car&&r.rival){ var k=r.car+" vs "+r.rival; if(!c[k]||r.et<c[k])c[k]=r.et; } });
 var ks=Object.keys(c); if(ks.length<2) return "";
 ks.sort(function(a,b){return c[a]-c[b];});
 return '<div class="cy-note">🏆 BEST MATCHUP PASS: <b>'+esc(ks[0])+'</b> — '+c[ks[0]].toFixed(2)+'s.</div>'; }
function sessionSummaryText(){ var w=0,l=0,best=0; try{w=+sessionStorage.getItem("cy_sess_wins")||0;l=+sessionStorage.getItem("cy_sess_losses")||0;best=+sessionStorage.getItem("cy_sess_best")||0;}catch(e){}
 return "SPOOL CLUB SESSION — "+w+"W–"+l+"L"+(best?" · best "+best.toFixed(2)+"s":"")+"\nspoolclubcars.com"; }
function batch481HTML(){ return consistencyScoreHTML()+trapConsistencyHTML()+formDeltaHTML()+goalPaceHTML()+targetBarHTML()+schoolAccuracyHTML()+dayStreakHTML()+grudgePriorityHTML()+comboBestHTML()+'<button type="button" id="cy-sesscopy">COPY SESSION SUMMARY</button><div class="cy-note" id="cy-sess-msg" aria-live="polite"></div>'; }

/* v482-v493 PB CHASE, CLUBS, EXPORT — sharper goals, honest form, portable log */
function pbChaseHTML(){ var log=S.passLog||[],best=lifeBest(); if(!log.length||!best) return "";
 var gap=log[0].et-best; return '<div class="cy-note">🏁 PB CHASE: last pass <b>'+log[0].et.toFixed(2)+'s</b> · '+(gap<=0.001?'<b style="color:#37d67a">that IS your PB 🔥</b>':gap.toFixed(2)+'s off your '+best.toFixed(2)+'s PB')+'.</div>'; }
function trapClubNextHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(!log.length) return "";
 var best=Math.max.apply(null,log.map(function(r){return r.mph;})); var next=Math.floor(best/5)*5+5;
 return '<div class="cy-note">💨 TRAP CLUB: best <b>'+best.toFixed(1)+' mph</b> · next club <b>'+next+' mph</b> ('+(next-best).toFixed(1)+' to find).</div>'; }
function lastTenHTML(){ var log=(S.passLog||[]).slice(0,10); if(log.length<5) return "";
 var w=log.filter(function(r){return r.win;}).length;
 return '<div class="cy-note">🔟 LAST '+log.length+': <b>'+w+'W–'+(log.length-w)+'L</b> ('+Math.round(w/log.length*100)+'% wins) — recent form, no lifetime padding.</div>'; }
function revengeListHTML(){ var rec=S.rivalry||{},n=0,worst=null;
 Object.keys(rec).forEach(function(k){ var r=rec[k]; if(r.l>r.w){n++; if(!worst||r.l-r.w>worst.d)worst={n:k,d:r.l-r.w};} });
 return n?'<div class="cy-note">📜 REVENGE LIST: <b>'+n+' rival'+(n>1?'s':'')+'</b> ahead of you'+(worst?' · worst: <b>'+esc(worst.n)+'</b> by '+worst.d:'')+'.</div>':""; }
function variety2HTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var cars={},rivals={}; log.forEach(function(r){ if(r.car)cars[r.car]=1; if(r.rival)rivals[r.rival]=1; });
 return '<div class="cy-note">🌈 VARIETY: <b>'+Object.keys(cars).length+' cars</b> · <b>'+Object.keys(rivals).length+' rivals</b> in your last '+log.length+' passes.</div>'; }
function sessionPaceHTML(){ var n=0,start=0; try{n=+sessionStorage.getItem("cy_sess_races")||0;start=+sessionStorage.getItem("cy_sess_start")||0;}catch(e){}
 if(!n||!start) return ""; var mins=Math.max(1,(Date.now()-start)/60000);
 return '<div class="cy-note">⏱️ SESSION PACE: <b>'+n+' races</b> in '+Math.round(mins)+' min ('+(n/mins*60).toFixed(1)+'/hr) — arcade stamina.</div>'; }
function goalStreakHTML(){ var goal=S.dailyGoal||5,days=S.raceDays||{},n=0,d=new Date();
 if((days[dayKey(d)]||0)<goal) d.setDate(d.getDate()-1);
 while((days[dayKey(d)]||0)>=goal){ n++; d.setDate(d.getDate()-1); }
 return n>=2?'<div class="cy-note">🎯 GOAL STREAK: <b>'+n+' days</b> hitting '+goal+'+ races — disciplined champ.</div>':""; }
function etPercentileHTML(){ var log=S.passLog||[]; if(log.length<5) return "";
 var last=log[0].et,beat=log.filter(function(r){return r.et>last;}).length;
 return '<div class="cy-note">📊 LAST PASS RANK: quicker than <b>'+Math.round(beat/log.length*100)+'%</b> of your logged passes.</div>'; }
function rtTrendHTML(){ var a=S.rtLog||[]; if(a.length<4) return "";
 var recent=a.slice(0,3).reduce(function(x,y){return x+y;},0)/3,prior=a.slice(3,6).reduce(function(x,y){return x+y;},0)/Math.min(3,a.length-3),d=prior-recent;
 return '<div class="cy-note">🚦 RT TREND: recent avg <b>'+recent.toFixed(3)+'s</b> — '+(d>0.01?'<b style="color:#37d67a">'+d.toFixed(3)+'s sharper 🔥</b>':d<-0.01?Math.abs(d).toFixed(3)+'s duller — tree trainer time':'holding steady')+'.</div>'; }
function coachSummaryText(){ var log=S.passLog||[],best=lifeBest();
 return "SPOOL CLUB COACH — "+(log.length?log.length+" logged passes":"no passes yet")+(best?" · PB "+best.toFixed(2)+"s":"")+(S.etTarget?" · target "+Number(S.etTarget).toFixed(2)+"s":"")+(S.bestRT?" · best RT "+Number(S.bestRT).toFixed(3)+"s":"")+"\nspoolclubcars.com"; }
function batch493HTML(){ return pbChaseHTML()+trapClubNextHTML()+lastTenHTML()+revengeListHTML()+variety2HTML()+sessionPaceHTML()+goalStreakHTML()+etPercentileHTML()+rtTrendHTML()+'<button type="button" id="cy-json">COPY LOG JSON</button><button type="button" id="cy-coachcopy">COPY COACH SUMMARY</button>'+(S.logQuery||S.logFilter?'<button type="button" id="cy-logclear">SHOW ALL PASSES</button>':"")+'<div class="cy-note" id="cy-batch493-msg" aria-live="polite"></div>'; }

/* v494-v505 READINESS, WEEKLY, CAR PBs — pre-race truth, portable weekly */
function readinessHTML(){ var items=[["Reaction sub-0.250",!!(S.bestRT&&S.bestRT<0.25)],["Dial armed",!!S.dialArmed],["Daily goal set",!!S.dailyGoal],["Callout live",!!S.callout],["Pass logged today",(S.raceDays||{})[dayKey()]>0]];
 var done=items.filter(function(i){return i[1];}).length;
 return '<div class="cy-note">✅ RACE READINESS: <b>'+done+'/'+items.length+'</b> — '+items.map(function(i){return (i[1]?'✅':'⬜')+' '+i[0];}).join(' · ')+'</div>'; }
function weekRaces(){ var days=S.raceDays||{},n=0,d=new Date(); for(var i=0;i<7;i++){ n+=days[dayKey(d)]||0; d.setDate(d.getDate()-1);} return n; }
function weeklyHTML(){ var wk=Math.floor(Date.now()/604800000), goal=[15,20,25,30][wk%4], n=weekRaces();
 return '<div class="cy-note">🗓️ WEEKLY CHALLENGE: <b>'+n+'/'+goal+' races</b> last 7 days '+(n>=goal?'— DONE 👑':'— '+(goal-n)+' to go')+'.</div>'; }
function carPBsHTML(){ seedLifetime(); var by=(S.life&&S.life.byCar)||{}, ks=Object.keys(by).sort(function(a,b){return by[a].et-by[b].et;}).slice(0,3);
 if(!ks.length) return ""; return '<div class="cy-note">🏎️ CAR PBs: '+ks.map(function(k){return '<b>'+esc(k)+'</b> '+by[k].et.toFixed(2)+'s';}).join(' · ')+'</div>'; }
function carTrapHTML(){ seedLifetime(); var by=(S.life&&S.life.byCar)||{}, ks=Object.keys(by).filter(function(k){return by[k].mph;}).sort(function(a,b){return by[b].mph-by[a].mph;}).slice(0,3);
 if(!ks.length) return ""; return '<div class="cy-note">💨 CAR TRAPS: '+ks.map(function(k){return '<b>'+esc(k)+'</b> '+Math.round(by[k].mph)+' mph';}).join(' · ')+'</div>'; }
function nextRivalHTML(){ var rec=S.rivalry||{},ks=Object.keys(rec); if(!ks.length) return "";
 ks.sort(function(a,b){return (rec[b].l-rec[b].w)-(rec[a].l-rec[a].w);}); var k=ks[0];
 return '<div class="cy-note">⚔️ NEXT RIVAL: <b>'+esc(k)+'</b> ('+rec[k].w+'W–'+rec[k].l+'L) — '+(rec[k].l>rec[k].w?'revenge first':'defend the crown')+'.</div>'; }
function sessionBestHTML(){ var b=0; try{b=+sessionStorage.getItem("cy_sess_best")||0;}catch(e){} var pb=lifeBest(); if(!b) return "";
 return '<div class="cy-note">🏁 SESSION BEST: <b>'+b.toFixed(2)+'s</b>'+(pb?' · '+(b<=pb+0.001?'matches/beats PB 🔥':(b-pb).toFixed(2)+'s off PB'):'')+'.</div>'; }
function formSplitHTML(){ var log=S.passLog||[]; if(log.length<10) return "";
 var a=log.slice(0,5),b=log.slice(5,10),wa=a.filter(function(r){return r.win;}).length,wb=b.filter(function(r){return r.win;}).length;
 return '<div class="cy-note">📈 FORM SPLIT: last 5 <b>'+wa+'W</b> vs prior 5 <b>'+wb+'W</b> — '+(wa>wb?'heating up 🔥':wa<wb?'cooling — reset, champ':'dead level')+'.</div>'; }
function etTrendHTML(){ var log=S.passLog||[]; if(log.length<6) return "";
 var a=log.slice(0,3).reduce(function(x,r){return x+r.et;},0)/3,b=log.slice(3,6).reduce(function(x,r){return x+r.et;},0)/3,d=b-a;
 return '<div class="cy-note">⏱️ ET TREND: recent avg <b>'+a.toFixed(2)+'s</b> — '+(d>0.03?d.toFixed(2)+'s quicker 🔥':d<-0.03?Math.abs(d).toFixed(2)+'s slower':'holding')+'.</div>'; }
function mphTrendHTML(){ var log=(S.passLog||[]).filter(function(r){return r.mph;}); if(log.length<6) return "";
 var a=log.slice(0,3).reduce(function(x,r){return x+r.mph;},0)/3,b=log.slice(3,6).reduce(function(x,r){return x+r.mph;},0)/3,d=a-b;
 return '<div class="cy-note">💨 TRAP TREND: recent avg <b>'+a.toFixed(1)+' mph</b> — '+(d>0.5?'+'+d.toFixed(1)+' mph 🔥':d<-0.5?d.toFixed(1)+' mph':'holding')+'.</div>'; }
function consistencyGradeHTML(){ var sd=lifeSd(); if(sd==null) return "";
 var g=sd<0.08?"S — BRACKET MACHINE":sd<0.15?"A — repeatable":sd<0.25?"B — dialable":sd<0.4?"C — wild":"D — chaos, fun though";
 return '<div class="cy-note">🎓 CONSISTENCY GRADE: <b>'+g+'</b> (±'+sd.toFixed(3)+'s lifetime).</div>'; }
function weeklyText(){ return "SPOOL CLUB WEEK — "+weekRaces()+" races last 7 days"+(lifeBest()?" · PB "+lifeBest().toFixed(2)+"s":"")+"\nspoolclubcars.com"; }
function batch505HTML(){ return readinessHTML()+weeklyHTML()+carPBsHTML()+carTrapHTML()+nextRivalHTML()+sessionBestHTML()+formSplitHTML()+etTrendHTML()+mphTrendHTML()+consistencyGradeHTML()+'<button type="button" id="cy-weekcopy">COPY WEEKLY SUMMARY</button><button type="button" id="cy-sessclear">CLEAR SESSION STATS</button><div class="cy-note" id="cy-batch505-msg" aria-live="polite"></div>'; }


/* v506-v517 BACKUP, IMPORT, HELP — your log survives, keys explained */
function storageHTML(){ var bytes=0; try{bytes=(localStorage.getItem(KEY)||"").length;}catch(e){}
 return '<div class="cy-note">💾 CLUBHOUSE SAVE: <b>'+(bytes/1024).toFixed(1)+' KB</b> on this device — download a backup below, restore it anywhere.</div>'; }
function keysHelpHTML(){ if(!S.keysHelp) return "";
 return '<div class="cy-note">⌨️ KEYS: <b>C</b> compact · <b>F</b> focus · <b>D</b> deep stats · <b>M</b> motion · <b>H</b> contrast · <b>+</b> text size · <b>T</b> theme · <b>?</b> this help.</div>'; }
function goalEtaHTML(){ var goal=S.dailyGoal||5,n=(S.raceDays||{})[dayKey()]||0;
 return '<div class="cy-note">🎯 GOAL ETA: '+(n>=goal?'<b>daily goal DONE 👑</b>':'<b>'+(goal-n)+' races</b> left today ('+n+'/'+goal+')')+'.</div>'; }
function pbAgeHTML(){ var log=S.passLog||[],best=lifeBest(); if(!log.length||!best) return "";
 var hit=log.filter(function(r){return Math.abs(r.et-best)<0.005&&r.ts;})[0]; if(!hit) return '<div class="cy-note">🏆 PB '+best.toFixed(2)+'s stands from before this log window.</div>';
 var days=Math.floor((Date.now()-hit.ts)/86400000);
 return '<div class="cy-note">🏆 PB AGE: set <b>'+(days===0?'today 🔥':days+' day'+(days>1?'s':'')+' ago')+'</b> — '+(days>=7?'time to hunt it':'fresh, defend it')+'.</div>'; }
function closestRivalHTML(){ var rec=S.rivalry||{},ks=Object.keys(rec); if(ks.length<2) return "";
 ks.sort(function(a,b){return Math.abs(rec[a].w-rec[a].l)-Math.abs(rec[b].w-rec[b].l);}); var k=ks[0];
 return '<div class="cy-note">🤝 CLOSEST GRUDGE: <b>'+esc(k)+'</b> '+rec[k].w+'W–'+rec[k].l+'L — one pass flips it.</div>'; }
function winningCarHTML(){ var log=S.passLog||[],c={}; log.forEach(function(r){ if(r.win&&r.car)c[r.car]=(c[r.car]||0)+1; });
 var ks=Object.keys(c).sort(function(a,b){return c[b]-c[a];}); if(!ks.length) return "";
 return '<div class="cy-note">👑 WINNINGEST CAR (log): <b>'+esc(ks[0])+'</b> · '+c[ks[0]]+' win'+(c[ks[0]]>1?'s':'')+'.</div>'; }
function themeWeekHTML(){ var wk=Math.floor(Date.now()/604800000),t=THEMES[wk%THEMES.length];
 return '<div class="cy-note">🎨 LOOK OF THE WEEK: <b>'+esc(t.n||t.id)+'</b>'+((S.theme||"neon")===t.id?' — you are wearing it 🔥':' — tap it in LOOK above')+'.</div>'; }
function readinessText(){ return "SPOOL CLUB READY — "+(S.bestRT?"RT "+Number(S.bestRT).toFixed(3)+"s":"no RT yet")+(S.dialArmed?" · dial "+Number(S.dialArmed).toFixed(2)+"s":"")+(S.callout?" · callout "+S.callout:"")+"\nspoolclubcars.com"; }
function importLogData(data){ var rows=Array.isArray(data)?data:(data&&Array.isArray(data.passLog)?data.passLog:null); if(!rows) return -1;
 var clean=rows.filter(function(r){return r&&isFinite(r.et)&&r.et>2&&r.et<60;}).map(function(r){return {ts:+r.ts||Date.now(),win:!!r.win,et:Math.round(+r.et*100)/100,mph:Math.max(0,Math.min(400,+r.mph||0)),car:String(r.car||"").slice(0,60),rival:String(r.rival||"").slice(0,60)};});
 S.passLog=clean.concat(S.passLog||[]).sort(function(a,b){return (b.ts||0)-(a.ts||0);}).slice(0,120); save(); return clean.length; }
function batch517HTML(){ return storageHTML()+keysHelpHTML()+goalEtaHTML()+pbAgeHTML()+closestRivalHTML()+winningCarHTML()+themeWeekHTML()+
 '<button type="button" id="cy-backup">⬇️ DOWNLOAD BACKUP</button><button type="button" id="cy-import-btn">⬆️ IMPORT LOG JSON</button><input type="file" id="cy-import" accept="application/json,.json" aria-label="Import pass log JSON" style="display:none">'+
 '<button type="button" id="cy-readycopy">COPY READINESS</button><button type="button" id="cy-keyshelp">⌨️ KEYS HELP</button><button type="button" id="cy-print">🖨️ PRINT CLUBHOUSE</button>'+
 '<div class="cy-note" id="cy-batch517-msg" aria-live="polite"></div>'; }


/* v518-v529 CALENDAR, CLUBS, ACCURACY — the week at a glance */
function calendarHTML(){ var days=S.raceDays||{},out=[],d=new Date(); d.setDate(d.getDate()-6);
 for(var i=0;i<7;i++){ var n=days[dayKey(d)]||0; out.push('<span title="'+dayKey(d)+': '+n+' races" aria-label="'+dayKey(d)+' '+n+' races">'+(n>=5?'🔥':n?'🏁':'⬜')+'</span>'); d.setDate(d.getDate()+1); }
 return '<div class="cy-note">📅 LAST 7 DAYS: '+out.join(' ')+' <span style="color:#9fb0c3">(⬜ none · 🏁 raced · 🔥 5+)</span></div>'; }
function bestDayHTML(){ var days=S.raceDays||{},ks=Object.keys(days); if(!ks.length) return "";
 ks.sort(function(a,b){return days[b]-days[a];}); return '<div class="cy-note">🏆 BEST DAY: <b>'+esc(ks[0])+'</b> · '+days[ks[0]]+' races.</div>'; }
function activeAvgHTML(){ var days=S.raceDays||{},ks=Object.keys(days).filter(function(k){return days[k]>0;}); if(!ks.length) return "";
 var total=ks.reduce(function(a,k){return a+days[k];},0);
 return '<div class="cy-note">📊 ACTIVE-DAY AVG: <b>'+(total/ks.length).toFixed(1)+' races</b> across '+ks.length+' race day'+(ks.length>1?'s':'')+'.</div>'; }
function logStreakHTML(){ var log=S.passLog||[]; if(!log.length) return ""; var w=log[0].win,n=0;
 for(var i=0;i<log.length&&log[i].win===w;i++) n++;
 return '<div class="cy-note">'+(w?'🔥 WIN STREAK (log): <b>'+n+'</b> — keep feeding it.':'🧊 LOSING SKID (log): <b>'+n+'</b> — drop a rung, bank one, rebuild.')+'</div>'; }
function etClubsHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 var clubs=[13,12,11,10,9,8].map(function(x){return [x,log.filter(function(r){return r.et<x;}).length];}).filter(function(c){return c[1];});
 if(!clubs.length) return ""; return '<div class="cy-note">⏱️ ET CLUBS (log): '+clubs.map(function(c){return '<b>sub-'+c[0]+'</b> ×'+c[1];}).join(' · ')+'</div>'; }
function mphClubsHTML(){ var log=S.passLog||[]; if(!log.length) return "";
 var clubs=[100,110,120,130,150,180,200].map(function(x){return [x,log.filter(function(r){return r.mph>=x;}).length];}).filter(function(c){return c[1];});
 if(!clubs.length) return ""; return '<div class="cy-note">💨 TRAP CLUBS (log): '+clubs.map(function(c){return '<b>'+c[0]+'+</b> ×'+c[1];}).join(' · ')+'</div>'; }
function dialAccuracyHTML(){ var t=S.dialTries||0; if(!t) return "";
 var hit=(S.dialDead||0)+(S.dialClose||0);
 return '<div class="cy-note">🎯 DIAL ACCURACY: <b>'+hit+'/'+t+' called close</b> ('+Math.round(hit/t*100)+'%) · '+(S.dialDead||0)+' dead-on.</div>'; }
function calloutRecordHTML(){ if(!S.calloutsWon) return "";
 return '<div class="cy-note">📣 CALLOUTS CASHED: <b>'+S.calloutsWon+'</b> — talk, then deliver.</div>'; }
function redLightHTML(){ var p=S.ttPlays||0; if(p<5) return "";
 return '<div class="cy-note">🔴 TREE DISCIPLINE: '+(S.redLights||0)+' red lights in '+p+' trainer tries ('+Math.round((S.redLights||0)/p*100)+'%).</div>'; }
function allStatsText(){ return "SPOOL CLUB STATS — "+weekRaces()+" races/7d"+(lifeBest()?" · PB "+lifeBest().toFixed(2)+"s":"")+(S.bestRT?" · RT "+Number(S.bestRT).toFixed(3)+"s":"")+"\n"+coachSummaryText(); }
function batch529HTML(){ return calendarHTML()+bestDayHTML()+activeAvgHTML()+logStreakHTML()+etClubsHTML()+mphClubsHTML()+dialAccuracyHTML()+calloutRecordHTML()+redLightHTML()+
 '<button type="button" id="cy-allcopy">COPY ALL STATS</button><button type="button" id="cy-top">⬆️ BACK TO TOP</button><div class="cy-note" id="cy-batch529-msg" aria-live="polite"></div>'; }

/* v530-v541 MEDIANS, SCHOOLS, SEASON — deeper honest reads */
function medianETHTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var a=log.map(function(r){return r.et;}).sort(function(x,y){return x-y;}),m=a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2;
 return '<div class="cy-note">📐 MEDIAN ET: <b>'+m.toFixed(2)+'s</b> — half your passes beat it, half chase it.</div>'; }
function bestWinHTML(){ var w=(S.passLog||[]).filter(function(r){return r.win;}).sort(function(a,b){return a.et-b.et;})[0]; if(!w) return "";
 return '<div class="cy-note">🏆 FASTEST WIN: <b>'+w.et.toFixed(2)+'s</b>'+(w.car?' in <b>'+esc(w.car)+'</b>':'')+(w.rival?' vs '+esc(w.rival):'')+'.</div>'; }
function fastestLossHTML(){ var w=(S.passLog||[]).filter(function(r){return !r.win;}).sort(function(a,b){return a.et-b.et;})[0]; if(!w) return "";
 return '<div class="cy-note">💨 FASTEST LOSS: <b>'+w.et.toFixed(2)+'s</b> — quick enough to win most nights'+(w.rival?', '+esc(w.rival)+' was just quicker':'')+'.</div>'; }
function monthHTML(){ var pre=dayKey().slice(0,7),days=S.raceDays||{},n=Object.keys(days).filter(function(k){return k.slice(0,7)===pre;}).reduce(function(a,k){return a+days[k];},0);
 return '<div class="cy-note">🗓️ THIS MONTH: <b>'+n+' races</b> logged.</div>'; }
function schoolTotalsHTML(){ var p=(S.ttPlays||0)+(S.shiftPlays||0)+(S.nitroPlays||0)+(S.burnPlays||0); if(!p) return "";
 return '<div class="cy-note">🎓 SCHOOL REPS: <b>'+p+'</b> total (tree '+(S.ttPlays||0)+' · shift '+(S.shiftPlays||0)+' · nitro '+(S.nitroPlays||0)+' · burnout '+(S.burnPlays||0)+').</div>'; }
function schoolAccuracyHTML2(){ var rows=[["shift",S.shiftHits,S.shiftPlays],["nitro",S.nitroHits,S.nitroPlays],["burnout",S.burnPerfect,S.burnPlays]].filter(function(r){return r[2];});
 if(!rows.length) return ""; return '<div class="cy-note">🎯 SCHOOL ACCURACY: '+rows.map(function(r){return r[0]+' <b>'+Math.round((r[1]||0)/r[2]*100)+'%</b>';}).join(' · ')+'</div>'; }
function themeVotesHTML(){ var v=S.themeVotes||{},n=Object.keys(v).reduce(function(a,k){return a+v[k];},0); if(!n) return "";
 return '<div class="cy-note">🗳️ THEME VOTES CAST: <b>'+n+'</b> — trial and error, counted.</div>'; }
function pbCarHTML(){ seedLifetime(); var by=(S.life&&S.life.byCar)||{},ks=Object.keys(by).sort(function(a,b){return by[a].et-by[b].et;}); if(!ks.length) return "";
 return '<div class="cy-note">👑 PB CAR: <b>'+esc(ks[0])+'</b> at '+by[ks[0]].et.toFixed(2)+'s — your fastest weapon.</div>'; }
function bestLogStreakHTML(){ var log=S.passLog||[],best=0,cur=0; log.forEach(function(r){ cur=r.win?cur+1:0; if(cur>best)best=cur; });
 return best>=2?'<div class="cy-note">🔥 BEST LOG STREAK: <b>'+best+' wins</b> in your last '+log.length+' passes.</div>':""; }
function seasonText(){ return "SPOOL CLUB SEASON — "+weekRaces()+" races/7d"+(lifeBest()?" · PB "+lifeBest().toFixed(2)+"s":"")+"\n"+allStatsText(); }
function batch541HTML(){ return medianETHTML()+bestWinHTML()+fastestLossHTML()+monthHTML()+schoolTotalsHTML()+schoolAccuracyHTML2()+themeVotesHTML()+pbCarHTML()+bestLogStreakHTML()+
 '<button type="button" id="cy-seasoncopy">COPY SEASON SUMMARY</button><button type="button" id="cy-jumplog">🧾 JUMP TO LOG</button><div class="cy-note" id="cy-batch541-msg" aria-live="polite"></div>'; }

/* v542-v553 DISTRIBUTIONS, DIVERSITY, TROPHY — the long view */
function etBucketsHTML(){ var log=S.passLog||[]; if(log.length<5) return "";
 var b=[["sub-11",0],["11s",0],["12s",0],["13s",0],["14+",0]];
 log.forEach(function(r){ b[r.et<11?0:r.et<12?1:r.et<13?2:r.et<14?3:4][1]++; });
 return '<div class="cy-note">📊 ET SPREAD (log): '+b.filter(function(x){return x[1];}).map(function(x){return '<b>'+x[0]+'</b> ×'+x[1];}).join(' · ')+'</div>'; }
function medianTrapHTML(){ var a=(S.passLog||[]).filter(function(r){return r.mph;}).map(function(r){return r.mph;}).sort(function(x,y){return x-y;});
 if(a.length<3) return ""; var m=a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2;
 return '<div class="cy-note">💨 MEDIAN TRAP: <b>'+m.toFixed(1)+' mph</b> — your typical top end.</div>'; }
function topRivalWinHTML(){ var rec=S.rivalry||{},ks=Object.keys(rec).filter(function(k){return rec[k].w+rec[k].l>=3;});
 if(!ks.length) return ""; ks.sort(function(a,b){return rec[b].w/(rec[b].w+rec[b].l)-rec[a].w/(rec[a].w+rec[a].l);}); var k=ks[0];
 return '<div class="cy-note">👑 BEST MATCHUP: <b>'+esc(k)+'</b> — you win '+Math.round(rec[k].w/(rec[k].w+rec[k].l)*100)+'% ('+rec[k].w+'W–'+rec[k].l+'L).</div>'; }
function carDiversityHTML(){ seedLifetime(); var n=Object.keys((S.life&&S.life.byCar)||{}).length; if(!n) return "";
 return '<div class="cy-note">🏎️ LIFETIME GARAGE: PBs in <b>'+n+' car'+(n>1?'s':'')+'</b> — variety is a weapon.</div>'; }
function firstDayHTML(){ var ks=Object.keys(S.raceDays||{}).sort(); if(!ks.length) return "";
 return '<div class="cy-note">🌱 CLUB SINCE (log): <b>'+esc(ks[0])+'</b> · '+ks.length+' race days recorded.</div>'; }
function trainerAccuracyHTML(){ var p=S.ttPlays||0; if(p<3) return "";
 return '<div class="cy-note">🚦 TREE ACCURACY: <b>'+Math.round((p-(S.redLights||0))/p*100)+'% clean launches</b> in '+p+' trainer tries.</div>'; }
function dialNextHTML(){ var log=S.passLog||[]; if(log.length<3) return "";
 var avg=log.reduce(function(a,r){return a+r.et;},0)/log.length;
 return '<div class="cy-note">🎯 SUGGESTED NEXT DIAL: <b>'+avg.toFixed(2)+'s</b> (your log average) — arm it above.</div>'; }
function themeLeaderHTML(){ var st=themeStats(); if(!st.best||st.bestScore<=0) return "";
 return '<div class="cy-note">👑 LOOK LEADER: <b>'+esc(st.best.n)+'</b> at '+st.bestScore+' pts (votes×2 + races).</div>'; }
function trophyText(){ return "SPOOL CLUB TROPHY — "+(lifeBest()?"PB "+lifeBest().toFixed(2)+"s":"no PB yet")+(S.bestRT?" · RT "+Number(S.bestRT).toFixed(3)+"s":"")+"\n"+seasonText(); }
function batch553HTML(){ return etBucketsHTML()+medianTrapHTML()+topRivalWinHTML()+carDiversityHTML()+firstDayHTML()+trainerAccuracyHTML()+dialNextHTML()+themeLeaderHTML()+
 '<button type="button" id="cy-trophycopy">COPY TROPHY SUMMARY</button><button type="button" id="cy-jumpcoach">🧠 JUMP TO COACH</button><div class="cy-note" id="cy-batch553-msg" aria-live="polite"></div>'; }

/* v554-v565 RACE NIGHT PLANNER + DECLUTTER — one actionable plan, stat wall folded */
function planDial(){ var log=S.passLog||[]; if(log.length<3) return null;
 var e=log.map(function(r){return r.et;}).sort(function(a,b){return a-b;});
 return Math.round(e[Math.floor(e.length/2)]*100)/100; }
function planWeakSchool(){ var rows=[["Tree trainer",S.ttPlays?(S.ttPlays-(S.redLights||0))/S.ttPlays:null,S.ttPlays||0],
 ["Shift school",S.shiftPlays?(S.shiftHits||0)/S.shiftPlays:null,S.shiftPlays||0],
 ["Nitrous school",S.nitroPlays?(S.nitroHits||0)/S.nitroPlays:null,S.nitroPlays||0],
 ["Burnout school",S.burnPlays?(S.burnPerfect||0)/S.burnPlays:null,S.burnPlays||0]].filter(function(r){return r[2]>=3;});
 if(!rows.length) return null; rows.sort(function(a,b){return a[1]-b[1];}); return rows[0]; }
function planRevenge(){ var rec=S.rivalry||{},ks=Object.keys(rec).filter(function(k){return rec[k].w+rec[k].l>=2&&rec[k].l>rec[k].w;});
 if(!ks.length) return null; ks.sort(function(a,b){return (rec[b].l-rec[b].w)-(rec[a].l-rec[a].w);});
 return {name:ks[0],w:rec[ks[0]].w,l:rec[ks[0]].l}; }
function planCar(){ seedLifetime(); var by=(S.life&&S.life.byCar)||{},ks=Object.keys(by).sort(function(a,b){return by[a].et-by[b].et;});
 return ks.length?{name:ks[0],et:by[ks[0]].et}:null; }
function raceNightText(){ var goal=S.dailyGoal||5,n=(S.raceDays||{})[dayKey()]||0,d=planDial(),w=planWeakSchool(),r=planRevenge(),c=planCar();
 return "SPOOL CLUB RACE NIGHT — "+n+"/"+goal+" races today"+(d?" · dial "+d.toFixed(2)+"s":"")+(w?" · drill "+w[0]:"")+(r?" · revenge vs "+r.name+" ("+r.w+"W-"+r.l+"L)":"")+(c?" · weapon "+c.name+" PB "+c.et.toFixed(2)+"s":"")+"\nRace me: spoolclubcars.com"; }
function raceNightHTML(){ var goal=S.dailyGoal||5,n=(S.raceDays||{})[dayKey()]||0,d=planDial(),w=planWeakSchool(),r=planRevenge(),c=planCar(),best=lifeBest();
 var sess=""; try{ var sr=+sessionStorage.getItem("cy_sess_races")||0,sw=+sessionStorage.getItem("cy_sess_wins")||0;
   if(sr) sess='<div class="cy-note">🔥 SESSION MOMENTUM: <b>'+sw+'W–'+(sr-sw)+'L</b> this sitting.</div>'; }catch(e){}
 return '<hr style="border-color:#ff2ea6;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🌙 RACE NIGHT PLANNER</div>'+
 '<div class="cy-note">One plan, no homework: <b>'+n+'/'+goal+' races today</b>'+(n>=goal?' — goal smashed, victory laps only 🏆':' — '+(goal-n)+' to goal')+'.</div>'+
 (d?'<div class="cy-note">🎯 Dial the median: <b>'+d.toFixed(2)+'s</b> — one tap arms it.</div>':'<div class="cy-note">🎯 Log 3 passes and the planner calls your dial.</div>')+
 (w?'<div class="cy-note">🎓 Weakest school: <b>'+esc(w[0])+' '+Math.round(w[1]*100)+'%</b> — drill that first.</div>':'')+
 (r?'<div class="cy-note">😤 Revenge target: <b>'+esc(r.name)+'</b> leads you '+r.l+'–'+r.w+'. Run it back.</div>':'')+
 (c?'<div class="cy-note">🏎️ Weapon of choice: <b>'+esc(c.name)+'</b> (PB '+c.et.toFixed(2)+'s).</div>':'')+
 (best&&S.etTarget?'<div class="cy-note">👑 PB chase: target <b>'+Number(S.etTarget).toFixed(2)+'s</b> vs best '+best.toFixed(2)+'s.</div>':'')+sess+
 (d?'<button type="button" class="cy-go" id="cy-plan-arm">🎯 ARM '+d.toFixed(2)+'s DIAL</button>':'')+
 '<button type="button" id="cy-plan-train">🎓 DRILL FIRST</button>'+
 '<button type="button" id="cy-plan-copy">COPY RACE-NIGHT PLAN</button>'+
 '<button type="button" class="cy-go" id="cy-plan-race">🏁 START RACE NIGHT</button>'+
 '<div class="cy-note" id="cy-racenight-msg" aria-live="polite"></div>'; }
function batch565HTML(){ return raceNightHTML(); }

/* v566-v577 GARAGE READINESS — save health, backup, comfort toggles in one place */
function backupAgeHTML(){ if(!S.lastBackup) return '<div class="cy-note">💾 BACKUP: <b>never downloaded</b> — one tap protects your log.</div>';
 var d=Math.floor((Date.now()-S.lastBackup)/86400000);
 return '<div class="cy-note">💾 BACKUP: <b>'+(d<=0?'today':d+' day'+(d>1?'s':'')+' ago')+'</b>'+(d>=7?' — refresh it, champ.':' — safe.')+'</div>'; }
function saveHealthText(){ return "SPOOL CLUB GARAGE — "+(S.passLog||[]).length+" logged passes · "+Object.keys(S.rivalry||{}).length+" rivalries · check-in streak "+(S.checkinStreak||0)+" · backup "+(S.lastBackup?new Date(S.lastBackup).toISOString().slice(0,10):"never")+"\nRace me: spoolclubcars.com"; }
function readiness2HTML(){ var tonight=THEMES[(new Date().getDate()+new Date().getMonth())%THEMES.length];
 return '<hr style="border-color:#37e6ff;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🧰 GARAGE READINESS</div>'+
 '<div class="cy-note">Save health: <b>'+(S.passLog||[]).length+' passes · '+Object.keys(S.rivalry||{}).length+' rivalries · 🔥 check-in '+(S.checkinStreak||0)+'</b></div>'+
 backupAgeHTML()+
 '<div class="cy-note">Comfort: '+(S.compact?'📱 compact':'📖 full card')+' · '+(S.focus?'🎯 focus':'clubhouse')+' · '+(S.reduceMotion?'motion reduced':'motion on')+' · '+(S.hiContrast?'high contrast':'standard contrast')+' · text '+((S.textLvl||0)+1)+'/3</div>'+
 '<div class="cy-note">🎨 Tonight look: <b>'+esc(tonight.n)+'</b>'+((S.theme||"neon")===tonight.id?' — already wearing it.':' — one tap applies it.')+'</div>'+
 '<button type="button" class="cy-go" id="cy-ready-backup">💾 BACKUP NOW</button>'+
 '<button type="button" id="cy-ready-copy">COPY GARAGE SUMMARY</button>'+
 '<button type="button" id="cy-ready-theme">🎨 WEAR TONIGHT LOOK</button>'+
 '<button type="button" id="cy-ready-compact">'+(S.compact?'📖 FULL CARD':'📱 COMPACT')+'</button>'+
 '<div class="cy-note" id="cy-ready-msg" aria-live="polite"></div>'; }
function batch577HTML(){ return readiness2HTML(); }

/* v578-v589 CONSISTENCY COACH + RIVAL SCOUT — honest reads from your own log */
function logStats(){ var log=(S.passLog||[]).slice(0,10); if(log.length<3) return null;
 var ets=log.map(function(r){return r.et;}),mean=ets.reduce(function(a,b){return a+b;},0)/ets.length;
 var sd=Math.sqrt(ets.reduce(function(a,b){return a+(b-mean)*(b-mean);},0)/ets.length);
 var wins=log.filter(function(r){return r.win;}).length;
 var mph=log.filter(function(r){return r.mph>0;});
 return {n:log.length,mean:mean,sd:sd,range:Math.max.apply(null,ets)-Math.min.apply(null,ets),
  winPct:Math.round(wins/log.length*100),avgMph:mph.length?mph.reduce(function(a,r){return a+r.mph;},0)/mph.length:0,
  cars:Object.keys(log.reduce(function(m,r){if(r.car)m[r.car]=1;return m;},{})).length}; }
function consistencyGrade(sd){ return sd<=0.08?"A — BRACKET KILLER":sd<=0.15?"B — STEADY":sd<=0.25?"C — STREAKY":"D — WILD CARD"; }
function scoutRivals(){ var rec=S.rivalry||{},ks=Object.keys(rec).filter(function(k){return rec[k].w+rec[k].l>=2;});
 if(!ks.length) return null;
 var best=ks.slice().sort(function(a,b){return rec[b].w-rec[a].w;})[0];
 var tough=ks.slice().sort(function(a,b){return rec[b].l-rec[a].l;})[0];
 return {best:best,bw:rec[best].w,bl:rec[best].l,tough:tough,tw:rec[tough].w,tl:rec[tough].l}; }
function scoutText(){ var st=logStats(),sc=scoutRivals();
 return "SPOOL CLUB SCOUT — "+(st?("last "+st.n+": avg "+st.mean.toFixed(2)+"s ±"+st.sd.toFixed(2)+" · "+st.winPct+"% wins · grade "+consistencyGrade(st.sd)):"log 3 passes for a scout read")+(sc?(" · owns "+sc.best+" ("+sc.bw+"W-"+sc.bl+"L) · nemesis "+sc.tough+" ("+sc.tw+"W-"+sc.tl+"L)"):"")+"\nRace me: spoolclubcars.com"; }
function coachHTML(){ var st=logStats(),sc=scoutRivals(),best=lifeBest();
 var nextTenth=best?Math.floor(best*10)/10:null;
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🧭 CONSISTENCY COACH</div>'+
 (st?'<div class="cy-note">Last '+st.n+' passes: avg <b>'+st.mean.toFixed(2)+'s</b> · spread ±'+st.sd.toFixed(2)+'s (range '+st.range.toFixed(2)+'s) · <b>'+st.winPct+'% wins</b>'+(st.avgMph?' · avg trap '+st.avgMph.toFixed(0)+' mph':'')+' · '+st.cars+' car'+(st.cars>1?'s':'')+' used.</div>'+
 '<div class="cy-note">Consistency grade: <b>'+consistencyGrade(st.sd)+'</b>'+(st.sd>0.15?' — dial the median, drill the tree, bracket money loves repeatable.':' — that repeatability wins dial-in nights.')+'</div>'
 :'<div class="cy-note">Log 3 passes and the coach grades your consistency, champ.</div>')+
 (best&&nextTenth!==null&&best-nextTenth>0.005?'<div class="cy-note">👑 Next tenth: break <b>'+nextTenth.toFixed(1)+'s</b> — you are '+(best-nextTenth).toFixed(2)+'s away.</div>':'')+
 (sc?'<div class="cy-note">😤 Rival scout: you own <b>'+esc(sc.best)+'</b> ('+sc.bw+'W–'+sc.bl+'L) · nemesis <b>'+esc(sc.tough)+'</b> ('+sc.tw+'W–'+sc.tl+'L).</div>':'<div class="cy-note">😤 Rival scout unlocks after 2 races vs the same rival.</div>')+
 '<button type="button" id="cy-scout-copy">COPY SCOUT REPORT</button>'+
 '<button type="button" class="cy-go" id="cy-scout-race">🏁 RUN IT BACK</button>'+
 '<div class="cy-note" id="cy-scout-msg" aria-live="polite"></div>'; }
function batch589HTML(){ return coachHTML(); }


/* v590-v601 FORM + WEEK — streak, seven-day truth, next milestone */
function currentStreak(){ var log=S.passLog||[]; if(!log.length) return null;
 var win=!!log[0].win,n=0; for(var i=0;i<log.length;i++){ if(!!log[i].win===win) n++; else break; }
 return {win:win,n:n}; }
function weekStats(){ var days=S.raceDays||{},races=0,active=0;
 for(var i=0;i<7;i++){ var d=new Date(); d.setDate(d.getDate()-i); var c=days[dayKey(d)]||0; races+=c; if(c>0)active++; }
 var cutoff=Date.now()-7*86400000,log=(S.passLog||[]).filter(function(r){return r.ts&&r.ts>=cutoff;});
 return {races:races,active:active,logged:log.length,
  wins:log.filter(function(r){return r.win;}).length,
  best:log.length?Math.min.apply(null,log.map(function(r){return r.et;})):null,
  trap:log.length?Math.max.apply(null,log.map(function(r){return r.mph||0;})):0}; }
function schoolAccuracy(){ var rows=[[S.ttPlays,(S.ttPlays||0)-(S.redLights||0)],[S.shiftPlays,S.shiftHits],[S.nitroPlays,S.nitroHits],[S.burnPlays,S.burnPerfect]];
 var plays=0,hits=0; rows.forEach(function(r){ plays+=r[0]||0; hits+=Math.max(0,r[1]||0); });
 return plays>=5?{plays:plays,pct:Math.round(hits/plays*100)}:null; }
function nextMilestone(){ seedLifetime(); var n=(S.life&&S.life.races)||0;
 var marks=[10,25,50,100,250,500,1000]; for(var i=0;i<marks.length;i++) if(n<marks[i]) return {at:marks[i],left:marks[i]-n,n:n};
 return null; }
function formText(){ var st=currentStreak(),w=weekStats(),sc=schoolAccuracy(),m=nextMilestone();
 return "SPOOL CLUB FORM — "+(st?(st.n+(st.win?"W":"L")+" streak"):"no passes yet")+" · 7 days: "+w.races+" races, "+w.active+" active days"+(w.best?" · best "+w.best.toFixed(2)+"s":"")+(sc?" · schools "+sc.pct+"%":"")+(m?" · "+m.left+" races to "+m.at:"")+"\nRace me: spoolclubcars.com"; }
function formHTML(){ var st=currentStreak(),w=weekStats(),sc=schoolAccuracy(),m=nextMilestone();
 return '<hr style="border-color:#37d67a;margin:14px 0"><div class="cy-h" style="color:#37d67a">📈 FORM + WEEK</div>'+
 (st?'<div class="cy-note">'+(st.win?'🔥':'🧊')+' Current streak: <b>'+st.n+(st.win?' wins':' losses')+'</b>'+(st.win&&st.n>=3?' — ON FIRE, keep feeding it.':!st.win&&st.n>=3?' — one clean pass turns it. Drill, then run it back.':'')+'</div>':'<div class="cy-note">Log a pass and your form line starts here.</div>')+
 '<div class="cy-note">🗓️ Last 7 days: <b>'+w.races+' races · '+w.active+' active day'+(w.active===1?'':'s')+'</b>'+(w.logged?' · '+w.wins+'W in '+w.logged+' logged':'')+(w.best?' · best <b>'+w.best.toFixed(2)+'s</b>':'')+(w.trap?' · top trap '+w.trap.toFixed(0)+' mph':'')+'.</div>'+
 (sc?'<div class="cy-note">🎓 Schools overall: <b>'+sc.pct+'%</b> across '+sc.plays+' drills.</div>':'')+
 ((S.dialTries||0)?'<div class="cy-note">🎯 Dial-in: <b>'+(S.dialDead||0)+' dead-on</b> in '+S.dialTries+' tries.</div>':'')+
 (m?'<div class="cy-note">🏁 Milestone: <b>'+m.left+' race'+(m.left===1?'':'s')+' to '+m.at+' lifetime</b> ('+m.n+' so far).</div>':'<div class="cy-note">🏁 1,000+ lifetime races — club legend territory.</div>')+
 '<button type="button" id="cy-form-copy">COPY FORM REPORT</button>'+
 '<button type="button" class="cy-go" id="cy-form-race">🏁 KEEP THE FORM</button>'+
 '<div class="cy-note" id="cy-form-msg" aria-live="polite"></div>'; }
function batch601HTML(){ return formHTML(); }

/* v602-v613 RECORD BOARD — every personal best on one board, honest empty slots */
function recordRows(){ seedLifetime(); var L=S.life||{},log=S.passLog||[];
 var bestPass=log.length?log.slice().sort(function(a,b){return a.et-b.et;})[0]:null;
 var trapPass=log.filter(function(r){return r.mph>0;}).sort(function(a,b){return b.mph-a.mph;})[0]||null;
 var fastWin=log.filter(function(r){return r.win;}).sort(function(a,b){return a.et-b.et;})[0]||null;
 var rec=S.rivalry||{},rks=Object.keys(rec);
 var topRival=rks.length?rks.slice().sort(function(a,b){return rec[b].w-rec[a].w;})[0]:null;
 function when(r){ return r&&r.ts?" · "+new Date(r.ts).toLocaleDateString():""; }
 return [
  ["⏱️ Best ET",L.bestET?L.bestET.toFixed(2)+"s"+(bestPass&&Math.abs(bestPass.et-L.bestET)<0.005&&bestPass.car?" in "+bestPass.car+when(bestPass):""):"— not set"],
  ["🚀 Best trap",L.bestTrap?Math.round(L.bestTrap)+" mph"+(trapPass&&Math.abs(trapPass.mph-L.bestTrap)<0.5&&trapPass.car?" in "+trapPass.car+when(trapPass):""):"— not set"],
  ["⚡ Best reaction",S.bestRT?Number(S.bestRT).toFixed(3)+"s":"— train the tree"],
  ["🔥 Best win streak",L.bestStreak?L.bestStreak+" wins":"— win one, start one"],
  ["🏆 Fastest win",fastWin?fastWin.et.toFixed(2)+"s"+(fastWin.car?" in "+fastWin.car:"")+(fastWin.rival?" vs "+fastWin.rival:""):"— no win logged yet"],
  ["⚔️ Most wins vs one rival",topRival&&rec[topRival].w?rec[topRival].w+" vs "+topRival+" ("+rec[topRival].w+"W–"+rec[topRival].l+"L)":"— no scalp yet"],
  ["🎯 Dial dead-ons",(S.dialTries||0)?(S.dialDead||0)+" of "+S.dialTries+" tries":"— arm a dial"],
  ["🎓 Best shift combo",S.shiftBest?"×"+S.shiftBest:"— shift school awaits"],
  ["📅 Check-in streak",S.checkinStreak?S.checkinStreak+" day"+(S.checkinStreak===1?"":"s"):"— check in today"]
 ]; }
function recordText(){ return "SPOOL CLUB RECORD BOARD\n"+recordRows().map(function(r){return r[0]+": "+r[1];}).join("\n")+"\nBeat me: spoolclubcars.com"; }
function recordHTML(){ var rows=recordRows(),set=rows.filter(function(r){return r[1].indexOf("—")!==0;}).length;
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🏅 RECORD BOARD</div>'+
 '<div class="cy-note"><b>'+set+' of '+rows.length+' records set.</b> Every empty slot is a target with your name on it.</div>'+
 rows.map(function(r){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span>'+r[0]+'</span><b style="text-align:right">'+esc(r[1])+'</b></div>'; }).join("")+
 '<button type="button" id="cy-record-copy">COPY RECORD BOARD</button>'+
 '<button type="button" class="cy-go" id="cy-record-race">🏁 BREAK A RECORD</button>'+
 '<div class="cy-note" id="cy-record-msg" aria-live="polite"></div>'; }
function batch613HTML(){ return recordHTML(); }

/* v614-v625 TONIGHT TARGETS — a short hit-list for this session, ticks only when earned */
function tonightTargets(){ seedLifetime(); var L=S.life||{},log=S.passLog||[],out=[];
 var goal=S.dailyGoal||5,today=(S.raceDays||{})[dayKey()]||0;
 out.push({done:today>=goal,label:"🏁 Daily goal: "+today+"/"+goal+" races"+(today>=goal?" — DONE, champ.":" — "+(goal-today)+" to go.")});
 var best=lifeBest();
 if(S.etTarget&&best) out.push({done:best<=S.etTarget,label:"⏱️ ET target "+Number(S.etTarget).toFixed(2)+"s"+(best<=S.etTarget?" — beaten by your "+best.toFixed(2)+"s PB.":" — PB "+best.toFixed(2)+"s, gap "+(best-S.etTarget).toFixed(2)+"s.")});
 else if(best) out.push({done:false,label:"⏱️ Next tenth: break "+(Math.floor(best*10)/10).toFixed(1)+"s (PB "+best.toFixed(2)+"s)."});
 if(L.bestTrap){ var club=Math.ceil((L.bestTrap+1)/10)*10;
  out.push({done:false,label:"🚀 Trap club: join the "+club+" mph club (best "+Math.round(L.bestTrap)+" mph, "+Math.max(1,club-Math.round(L.bestTrap))+" mph away)."}); }
 if(S.bestRT){ var band=S.bestRT<0.15?0.12:S.bestRT<0.25?0.15:S.bestRT<0.35?0.25:0.35;
  out.push({done:false,label:"⚡ Reaction: beat "+band.toFixed(3)+"s on the tree (best "+Number(S.bestRT).toFixed(3)+"s)."}); }
 var weak=planWeakSchool();
 if(weak) out.push({done:false,label:"🎓 Drill "+weak[0]+" — weakest school at "+Math.round(weak[1]*100)+"%."});
 var rev=planRevenge();
 if(rev) out.push({done:false,label:"😤 Revenge: take one back from "+rev.name+" ("+rev.w+"W–"+rev.l+"L)."});
 var st=logStats();
 if(st) out.push({done:st.sd<=0.15,label:"🧭 Consistency: spread ±"+st.sd.toFixed(2)+"s"+(st.sd<=0.15?" — bracket-ready.":" — tighten under ±0.15s.")});
 if(!S.checkinLast||S.checkinLast!==dayKey()) out.push({done:false,label:"📅 Check in today to keep the streak alive."});
 else out.push({done:true,label:"📅 Checked in today — streak "+(S.checkinStreak||1)+"."});
 return out; }
function targetsText(){ return "SPOOL CLUB TONIGHT TARGETS\n"+tonightTargets().map(function(t){return (t.done?"✅ ":"○ ")+t.label;}).join("\n")+"\nRace me: spoolclubcars.com"; }
function targetsHTML(){ var ts=tonightTargets(),done=ts.filter(function(t){return t.done;}).length;
 return '<hr style="border-color:#ff2ea6;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🎯 TONIGHT TARGETS</div>'+
 '<div class="cy-note"><b>'+done+' of '+ts.length+' ticked.</b> Short list, real numbers, no fluff — clear it tonight.</div>'+
 ts.map(function(t){ return '<div class="cy-note" style="text-align:left">'+(t.done?'✅':'○')+' '+esc(t.label)+'</div>'; }).join("")+
 '<button type="button" id="cy-targets-copy">COPY TARGETS</button>'+
 '<button type="button" id="cy-targets-drill">🎓 DRILL FIRST</button>'+
 '<button type="button" class="cy-go" id="cy-targets-race">🏁 CHASE THEM</button>'+
 '<div class="cy-note" id="cy-targets-msg" aria-live="polite"></div>'; }
function batch625HTML(){ return targetsHTML(); }


/* v626-v637 RIVAL LADDER — every grudge ranked, closest flip called out */
function rivalRows(){ var r=S.rivalry||{};
 return Object.keys(r).map(function(n){ var w=r[n].w||0,l=r[n].l||0,t=w+l;
  return {name:n,w:w,l:l,t:t,pct:t?Math.round(w/t*100):0}; })
  .filter(function(x){return x.t>0;})
  .sort(function(a,b){ return (b.w-b.l)-(a.w-a.l)||b.t-a.t; }); }
function rivalFlip(){ var rows=rivalRows().filter(function(x){return x.l>x.w;});
 if(!rows.length) return null;
 rows.sort(function(a,b){ return (a.l-a.w)-(b.l-b.w)||b.t-a.t; });
 return rows[0]; }
function rivalText(){ var rows=rivalRows();
 if(!rows.length) return "SPOOL CLUB RIVAL LADDER\nNo grudges yet — go make one.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RIVAL LADDER\n"+rows.map(function(x){return x.name+": "+x.w+"W-"+x.l+"L ("+x.pct+"%)";}).join("\n")+"\nRace me: spoolclubcars.com"; }
function rivalHTML(){ var rows=rivalRows(),flip=rivalFlip();
 var body=rows.length?rows.slice(0,8).map(function(x){
   var bar='<span style="display:inline-block;width:90px;height:8px;background:#3a1020;border-radius:4px;vertical-align:middle"><span style="display:block;height:8px;border-radius:4px;background:'+(x.pct>=50?"#37d67a":"#ff2ea6")+';width:'+x.pct+'%"></span></span>';
   return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span>'+esc(x.name)+'</span><span>'+bar+' <b>'+x.w+'W–'+x.l+'L · '+x.pct+'%</b></span></div>'; }).join("")
  :'<div class="cy-note">No grudges on the books yet. One race starts a rivalry, champ.</div>';
 return '<hr style="border-color:#37d67a;margin:14px 0"><div class="cy-h" style="color:#37d67a">🥊 RIVAL LADDER</div>'+
 '<div class="cy-note"><b>'+rows.length+' rival'+(rows.length===1?"":"s")+' faced.</b> '+(flip?"Closest flip: <b>"+esc(flip.name)+"</b> — "+(flip.l-flip.w)+" win"+(flip.l-flip.w===1?"":"s")+" from even.":rows.length?"You own every ladder spot. Defend it.":"")+'</div>'+body+
 '<button type="button" id="cy-rival-copy">COPY RIVAL LADDER</button>'+
 '<button type="button" class="cy-go" id="cy-rival-race">🏁 SETTLE A GRUDGE</button>'+
 '<div class="cy-note" id="cy-rival-msg" aria-live="polite"></div>'; }
function batch637HTML(){ return rivalHTML(); }


/* v638-v649 GARAGE REPORT CARD — honest grades from your own numbers */
function gradeOf(pct){ return pct>=90?"A":pct>=75?"B":pct>=55?"C":pct>=35?"D":"F"; }
function reportRows(){ seedLifetime(); var L=S.life||{},log=S.passLog||[],out=[];
 if(S.bestRT){ var rp=Math.max(0,Math.min(100,Math.round((0.50-S.bestRT)/0.38*100)));
  out.push({label:"🚦 Reaction",grade:gradeOf(rp),note:"best "+Number(S.bestRT).toFixed(3)+"s"}); }
 var st=logStats();
 if(st){ var cp=Math.max(0,Math.min(100,Math.round((0.40-st.sd)/0.32*100)));
  out.push({label:"🧭 Consistency",grade:gradeOf(cp),note:"spread ±"+st.sd.toFixed(2)+"s over "+st.n+" passes"}); }
 var sc=schoolAccuracy();
 if(sc) out.push({label:"🎓 Schools",grade:gradeOf(sc.pct),note:sc.pct+"% across "+sc.plays+" drills"});
 var races=L.races||log.length;
 if(races){ var vp=Math.min(100,Math.round(races/50*100));
  out.push({label:"🏁 Volume",grade:gradeOf(vp),note:races+" lifetime races"}); }
 var cars=Object.keys(log.reduce(function(m,r){if(r.car)m[r.car]=1;return m;},{})).length;
 if(log.length>=3){ var dp=Math.min(100,cars*20);
  out.push({label:"🚗 Variety",grade:gradeOf(dp),note:cars+" car"+(cars===1?"":"s")+" in recent log"}); }
 var wr=(L.races&&L.wins!=null)?Math.round(L.wins/L.races*100):null;
 if(wr!=null) out.push({label:"🏆 Win rate",grade:gradeOf(wr),note:wr+"% lifetime"});
 return out; }
function reportText(){ var rows=reportRows();
 if(!rows.length) return "SPOOL CLUB REPORT CARD\nNo grades yet — race and drill to earn them.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB REPORT CARD\n"+rows.map(function(r){return r.label+": "+r.grade+" ("+r.note+")";}).join("\n")+"\nRace me: spoolclubcars.com"; }
function reportHTML(){ var rows=reportRows();
 var body=rows.length?rows.map(function(r){
   return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span>'+r.label+'</span><span>'+esc(r.note)+' <b style="font-size:20px;color:'+("AB".indexOf(r.grade)>=0?"#37d67a":r.grade==="C"?"#ffd23f":"#ff2ea6")+'">'+r.grade+'</b></span></div>'; }).join("")
  :'<div class="cy-note">No grades yet — race, drill, and check in to earn your card.</div>';
 var weak=rows.length?rows.slice().sort(function(a,b){return "FDCBA".indexOf(a.grade)-"FDCBA".indexOf(b.grade);})[0]:null;
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">📋 GARAGE REPORT CARD</div>'+
 '<div class="cy-note"><b>'+rows.length+' subject'+(rows.length===1?"":"s")+' graded</b> from your own numbers — no curve, no mercy.'+(weak&&"FDC".indexOf(weak.grade)>=0?" Weakest: <b>"+weak.label+"</b>.":"")+'</div>'+body+
 '<button type="button" id="cy-report-copy">COPY REPORT CARD</button>'+
 '<button type="button" id="cy-report-drill">🎓 FIX THE WEAKEST</button>'+
 '<button type="button" class="cy-go" id="cy-report-race">🏁 EARN BETTER GRADES</button>'+
 '<div class="cy-note" id="cy-report-msg" aria-live="polite"></div>'; }
function batch649HTML(){ return reportHTML(); }


/* v650-v661 HEAT SHEET — three heats, in order, no wandering */
function heatRows(){ seedLifetime(); var L=S.life||{},goal=S.dailyGoal||5,today=(S.raceDays||{})[dayKey()]||0,out=[];
 out.push({done:today>=goal,label:"HEAT 1 · Volume: "+today+"/"+goal+" races today"+(today>=goal?" — cleared.":" — "+(goal-today)+" pass"+(goal-today===1?"":"es")+" to clear it.")});
 var weak=planWeakSchool(),rev=planRevenge();
 if(weak&&weak[1]<0.75) out.push({done:false,label:"HEAT 2 · Drill: "+weak[0]+" at "+Math.round(weak[1]*100)+"% — weakest school, fix it before money rounds."});
 else if(rev) out.push({done:false,label:"HEAT 2 · Revenge: "+rev.name+" leads you "+rev.l+"-"+rev.w+" — take one back."});
 else out.push({done:(S.ttPlays||0)>0,label:"HEAT 2 · Tree: "+((S.ttPlays||0)?"best "+(S.bestRT?Number(S.bestRT).toFixed(3)+"s":"set")+" — sharpen the holeshot.":"run Tree Trainer once and set a reaction.")});
 var best=lifeBest();
 if(S.etTarget&&best) out.push({done:best<=S.etTarget,label:"HEAT 3 · ET target "+Number(S.etTarget).toFixed(2)+"s"+(best<=S.etTarget?" — beaten. Tighten it.":" — PB "+best.toFixed(2)+"s, gap "+(best-S.etTarget).toFixed(2)+"s.")});
 else if(best) out.push({done:false,label:"HEAT 3 · PB chase: break "+(Math.floor(best*10)/10).toFixed(1)+"s (PB "+best.toFixed(2)+"s)."});
 else out.push({done:false,label:"HEAT 3 · First slip: log a pass and set your PB."});
 return out; }
function heatText(){ return "SPOOL CLUB HEAT SHEET\n"+heatRows().map(function(h){return (h.done?"✅ ":"○ ")+h.label;}).join("\n")+"\nRace me: spoolclubcars.com"; }
function heatHTML(){ var rows=heatRows(),done=rows.filter(function(h){return h.done;}).length;
 return '<hr style="border-color:#37e6ff;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🔥 HEAT SHEET</div>'+
 '<div class="cy-note"><b>'+done+' of 3 heats cleared.</b> Run them in order — volume, weakness, PB. That is a race night.</div>'+
 rows.map(function(h){ return '<div class="cy-note" style="text-align:left">'+(h.done?'✅':'○')+' '+esc(h.label)+'</div>'; }).join("")+
 '<button type="button" id="cy-heat-copy">COPY HEAT SHEET</button>'+
 '<button type="button" id="cy-heat-drill">🎓 HEAT 2 DRILL</button>'+
 '<button type="button" class="cy-go" id="cy-heat-race">🏁 RUN THE HEATS</button>'+
 '<div class="cy-note" id="cy-heat-msg" aria-live="polite"></div>'; }
function batch661HTML(){ return heatHTML(); }

/* v662-v673 CLUB PASSPORT — stamps earned, never given */
function passportRows(){ seedLifetime(); var L=S.life||{},log=S.passLog||[];
 var drills=(S.ttPlays||0)+(S.shiftPlays||0)+(S.nitroPlays||0)+(S.burnPlays||0);
 return [
  {done:S.checkinLast===dayKey(),label:"📅 Checked in today",hint:"stamp the day"},
  {done:log.length>0,label:"🧾 First slip logged",hint:"log one pass"},
  {done:(L.wins||0)>0,label:"🏆 First win",hint:"win one race"},
  {done:drills>=5,label:"🎓 School regular ("+drills+" drills)",hint:"5 drills total"},
  {done:(S.dialTries||0)>0,label:"🎯 Dial called",hint:"arm a dial and race it"},
  {done:Object.keys(S.rivalry||{}).length>0,label:"🥊 Rivalry started",hint:"face a rival"},
  {done:Object.keys(S.themeVotes||{}).length>0,label:"🎨 Look voted",hint:"vote a theme look"},
  {done:!!S.lastBackup,label:"💾 Garage backed up",hint:"tap BACKUP NOW"},
  {done:(L.races||0)>=10,label:"🏁 10 lifetime races ("+(L.races||0)+")",hint:"reach 10 races"},
  {done:(L.wins||0)>=5,label:"👑 5 lifetime wins ("+(L.wins||0)+")",hint:"reach 5 wins"}
 ]; }
function passportText(){ var rows=passportRows(),got=rows.filter(function(r){return r.done;}).length;
 return "SPOOL CLUB PASSPORT — "+got+"/"+rows.length+" stamps\n"+rows.map(function(r){return (r.done?"✅ ":"○ ")+r.label+(r.done?"":" ("+r.hint+")");}).join("\n")+"\nRace me: spoolclubcars.com"; }
function passportHTML(){ var rows=passportRows(),got=rows.filter(function(r){return r.done;}).length;
 var next=rows.filter(function(r){return !r.done;})[0];
 return '<hr style="border-color:#ff2ea6;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🛂 CLUB PASSPORT</div>'+
 '<div class="cy-note"><b>'+got+' of '+rows.length+' stamps earned.</b> '+(next?"Next stamp: <b>"+esc(next.label)+"</b> — "+esc(next.hint)+".":"Passport full. Club royalty. 👑")+'</div>'+
 rows.map(function(r){ return '<div class="cy-note" style="text-align:left">'+(r.done?'✅':'○')+' '+esc(r.label)+(r.done?'':' <span style="opacity:.75">— '+esc(r.hint)+'</span>')+'</div>'; }).join("")+
 '<button type="button" id="cy-pass-copy">COPY PASSPORT</button>'+
 '<button type="button" class="cy-go" id="cy-pass-race">🏁 EARN A STAMP</button>'+
 '<div class="cy-note" id="cy-pass-msg" aria-live="polite"></div>'; }
function batch673HTML(){ return passportHTML(); }


/* v674-v685 SLIP AUDIT — your last pass, graded against your own book */
function slipAudit(){ seedLifetime(); var log=S.passLog||[],last=log[0]; if(!last) return null;
 var best=lifeBest(),L=S.life||{},avg=lifeAvg();
 var faster=log.filter(function(r){return r.et<last.et;}).length;
 var rank=faster+1, of=log.length;
 var verdict,fix;
 if(best&&last.et<=best+0.005){ verdict="👑 PB territory — that pass IS the book."; fix="Tighten the ET target a tenth and defend it."; }
 else if(last.win&&avg&&last.et<avg){ verdict="🏆 Win under your average — clean, repeatable money pass."; fix="Run the same car back and stack a streak."; }
 else if(last.win){ verdict="🏆 Win, but off your pace — the rival gave it away."; fix="Drill the weakest school before the next money round."; }
 else if(avg&&last.et<avg){ verdict="💨 Loss under your average — you ran well, they ran better."; fix="Revenge target locked: same rival, one more shot."; }
 else { verdict="💨 Loss off pace — holeshot or shifts leaked time."; fix="Tree + shift drills first, then run it back."; }
 return {last:last,best:best,avg:avg,rank:rank,of:of,verdict:verdict,fix:fix,
  etGap:best?last.et-best:null,trapGap:(L.bestTrap&&last.mph)?L.bestTrap-last.mph:null}; }
function slipText(){ var a=slipAudit();
 if(!a) return "SPOOL CLUB SLIP AUDIT\nNo passes yet — log one and the audit starts.\nRace me: spoolclubcars.com";
 var l=a.last;
 return "SPOOL CLUB SLIP AUDIT\nLast: "+(l.win?"WIN":"LOSS")+" "+Number(l.et).toFixed(2)+"s @ "+Math.round(l.mph||0)+" mph"+(l.car?" in "+l.car:"")+(l.rival?" vs "+l.rival:"")+
  "\nRank #"+a.rank+" of "+a.of+" recent"+(a.etGap!=null?" · "+(a.etGap<=0.005?"at PB":a.etGap.toFixed(2)+"s off PB"):"")+
  "\n"+a.verdict+"\nFix: "+a.fix+"\nRace me: spoolclubcars.com"; }
function slipHTML(){ var a=slipAudit();
 var body;
 if(!a) body='<div class="cy-note">No slip to audit yet. Log one pass and every number gets graded here.</div>';
 else { var l=a.last;
  body='<div class="cy-note">Last pass: <b>'+(l.win?'🏆 WIN':'💨 LOSS')+' '+Number(l.et).toFixed(2)+'s @ '+Math.round(l.mph||0)+' mph</b>'+(l.car?' in <b>'+esc(l.car)+'</b>':'')+(l.rival?' vs <b>'+esc(l.rival)+'</b>':'')+'.</div>'+
  '<div class="cy-note">📊 Rank <b>#'+a.rank+' of '+a.of+'</b> recent passes'+(a.etGap!=null?' · '+(a.etGap<=0.005?'<b>at your PB</b>':'<b>'+a.etGap.toFixed(2)+'s</b> off PB'):'')+(a.avg?' · '+(l.et<a.avg?'<b>'+(a.avg-l.et).toFixed(2)+'s under</b>':'<b>'+(l.et-a.avg).toFixed(2)+'s over</b>')+' your lifetime avg':'')+(a.trapGap!=null&&a.trapGap>0?' · '+Math.round(a.trapGap)+' mph under best trap':'')+'.</div>'+
  '<div class="cy-note"><b>'+a.verdict+'</b></div>'+
  '<div class="cy-note">🔧 One fix: '+esc(a.fix)+'</div>'; }
 return '<hr style="border-color:#37e6ff;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🧾 SLIP AUDIT</div>'+body+
 '<button type="button" id="cy-slip-copy">COPY SLIP AUDIT</button>'+
 '<button type="button" id="cy-slip-drill">🎓 DRILL THE FIX</button>'+
 '<button type="button" class="cy-go" id="cy-slip-race">🏁 NEXT PASS</button>'+
 '<div class="cy-note" id="cy-slip-msg" aria-live="polite"></div>'; }
function batch685HTML(){ return slipHTML(); }


/* v686-v697 SEASON POINTS — every real action pays, ranks earned */
function seasonRows(){ seedLifetime(); var L=S.life||{};
 var drills=(S.ttPlays||0)+(S.shiftPlays||0)+(S.nitroPlays||0)+(S.burnPlays||0);
 var stamps=passportRows().filter(function(r){return r.done;}).length;
 return [
  {label:"🏆 Wins ×10",n:L.wins||0,pts:(L.wins||0)*10},
  {label:"🏁 Races ×2",n:L.races||0,pts:(L.races||0)*2},
  {label:"🎓 Drills ×1",n:drills,pts:drills},
  {label:"🎯 Dial dead-on ×15",n:S.dialDead||0,pts:(S.dialDead||0)*15},
  {label:"🎯 Dial close ×5",n:S.dialClose||0,pts:(S.dialClose||0)*5},
  {label:"📅 Check-in streak ×3",n:S.checkinStreak||0,pts:(S.checkinStreak||0)*3},
  {label:"🛂 Passport stamps ×5",n:stamps,pts:stamps*5}
 ]; }
function seasonRank(pts){ var ranks=[[0,"Street Rookie"],[50,"Bracket Regular"],[150,"Money Rounds"],[350,"Pro Tree"],[700,"Turbo King"]];
 var cur=ranks[0],next=null;
 for(var i=0;i<ranks.length;i++){ if(pts>=ranks[i][0]) cur=ranks[i]; else { next=ranks[i]; break; } }
 return {name:cur[1],floor:cur[0],next:next?next[1]:null,nextAt:next?next[0]:null,
  pct:next?Math.min(100,Math.round((pts-cur[0])/(next[0]-cur[0])*100)):100}; }
function seasonPoints(){ return seasonRows().reduce(function(a,r){return a+r.pts;},0); }
function seasonPtsText(){ var pts=seasonPoints(),rk=seasonRank(pts);
 return "SPOOL CLUB SEASON POINTS — "+pts+" pts · "+rk.name+(rk.next?" ("+(rk.nextAt-pts)+" to "+rk.next+")":" — top rank")+"\n"+
  seasonRows().map(function(r){return r.label+": "+r.n+" = "+r.pts+" pts";}).join("\n")+"\nRace me: spoolclubcars.com"; }
function seasonPtsHTML(){ var rows=seasonRows(),pts=seasonPoints(),rk=seasonRank(pts);
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">⭐ SEASON POINTS</div>'+
 '<div class="cy-note"><b>'+pts+' points · '+esc(rk.name)+'</b>'+(rk.next?' — <b>'+(rk.nextAt-pts)+' pts</b> to '+esc(rk.next)+'.':' — top rank. Defend the crown. 👑')+'</div>'+
 '<div style="height:10px;background:#1c2a3d;border-radius:5px;overflow:hidden;margin:6px 0"><div style="height:10px;width:'+rk.pct+'%;background:linear-gradient(90deg,#ff2ea6,#ffd23f)"></div></div>'+
 rows.map(function(r){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span>'+r.label+'</span><b>'+r.n+' = '+r.pts+' pts</b></div>'; }).join("")+
 '<div class="cy-note">Wins pay most. One win = 10 points — go collect.</div>'+
 '<button type="button" id="cy-season-copy">COPY SEASON POINTS</button>'+
 '<button type="button" class="cy-go" id="cy-season-race">🏁 EARN POINTS</button>'+
 '<div class="cy-note" id="cy-season-msg" aria-live="polite"></div>'; }
function batch697HTML(){ return seasonPtsHTML(); }

/* v698-v709 GARAGE LEADERBOARD — which of YOUR cars actually earns */
function garageRows(){ var log=S.passLog||[],by={};
 log.forEach(function(r){ var car=r.car||"Unknown car"; if(!by[car]) by[car]={car:car,n:0,w:0,best:null,trap:0,etSum:0};
  var g=by[car]; g.n++; if(r.win)g.w++; g.etSum+=r.et; if(g.best==null||r.et<g.best)g.best=r.et; if((r.mph||0)>g.trap)g.trap=r.mph||0; });
 return Object.keys(by).map(function(k){ var g=by[k]; g.winPct=Math.round(g.w/g.n*100); g.avg=g.etSum/g.n; return g; })
  .sort(function(a,b){ return b.w-a.w||b.winPct-a.winPct||a.best-b.best; }); }
function garageText(){ var rows=garageRows();
 if(!rows.length) return "SPOOL CLUB GARAGE LEADERBOARD\nNo passes yet — log one and your cars get ranked.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB GARAGE LEADERBOARD\n"+rows.slice(0,8).map(function(g,i){ return (i+1)+". "+g.car+" — "+g.w+"W/"+(g.n-g.w)+"L ("+g.winPct+"%) · best "+g.best.toFixed(2)+"s · avg "+g.avg.toFixed(2)+"s"+(g.trap?" · top "+Math.round(g.trap)+" mph":""); }).join("\n")+"\nRace me: spoolclubcars.com"; }
function garageHTML(){ var rows=garageRows(); var body;
 if(!rows.length) body='<div class="cy-note">No passes logged yet. Race a car, log the slip, and your garage gets a real leaderboard — wins first, excuses never.</div>';
 else { var top=rows[0];
  body='<div class="cy-note">👑 Money car: <b>'+esc(top.car)+'</b> — '+top.w+' wins in '+top.n+' logged passes ('+top.winPct+'%).</div>'+
  rows.slice(0,8).map(function(g,i){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span>'+(i+1)+'. <b>'+esc(g.car)+'</b></span><span>'+g.w+'W/'+(g.n-g.w)+'L · '+g.winPct+'% · best '+g.best.toFixed(2)+'s'+(g.trap?' · '+Math.round(g.trap)+' mph':'')+'</span></div>'; }).join("")+
  '<div class="cy-note">Ranked by wins, then win rate, then best ET — from your last '+(S.passLog||[]).length+' logged passes only.</div>'; }
 return '<hr style="border-color:#37d67a;margin:14px 0"><div class="cy-h" style="color:#37d67a">🏎️ GARAGE LEADERBOARD</div>'+body+
 '<button type="button" id="cy-garage-copy">COPY GARAGE LEADERBOARD</button>'+
 '<button type="button" class="cy-go" id="cy-garage-race">🏁 RUN THE MONEY CAR</button>'+
 '<div class="cy-note" id="cy-garage-msg" aria-live="polite"></div>'; }
function batch709HTML(){ return garageHTML(); }

/* v710-v721 DIAL LAB — call the number your own slips defend */
function dialLab(){ var log=(S.passLog||[]).slice(); if(log.length<3) return null;
 var ets=log.map(function(r){return r.et;}).sort(function(a,b){return a-b;});
 function pct(p){ var i=Math.min(ets.length-1,Math.max(0,Math.round(p*(ets.length-1)))); return ets[i]; }
 var safe=pct(0.75),median=pct(0.5),hero=pct(0.25);
 function risk(d){ var under=ets.filter(function(e){return e<d-0.005;}).length; return Math.round(under/ets.length*100); }
 return {n:ets.length,best:ets[0],worst:ets[ets.length-1],hero:hero,median:median,safe:safe,
  heroRisk:risk(hero),medianRisk:risk(median),safeRisk:risk(safe),
  armed:S.dialArmed||0,armedRisk:S.dialArmed?risk(S.dialArmed):null}; }
function dialLabText(){ var d=dialLab();
 if(!d) return "SPOOL CLUB DIAL LAB\nLog 3 passes and the lab calls your dial from real slips.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DIAL LAB — from "+d.n+" slips\nSafe dial "+d.safe.toFixed(2)+"s ("+d.safeRisk+"% breakout risk)\nMedian dial "+d.median.toFixed(2)+"s ("+d.medianRisk+"% risk)\nHero dial "+d.hero.toFixed(2)+"s ("+d.heroRisk+"% risk)"+
  (d.armed?"\nArmed now: "+Number(d.armed).toFixed(2)+"s ("+d.armedRisk+"% risk)":"")+"\nRace me: spoolclubcars.com"; }
function dialLabHTML(){ var d=dialLab(); var body;
 if(!d) body='<div class="cy-note">Log 3 passes and the lab reads your own slips: safe, median, and hero dials with honest breakout risk. No guessing.</div>';
 else body='<div class="cy-note">From your last <b>'+d.n+' slips</b> ('+d.best.toFixed(2)+'–'+d.worst.toFixed(2)+'s). Breakout risk = share of those slips that would have run under the dial.</div>'+
  '<div class="cy-note" style="text-align:left">🛡️ Safe dial <b>'+d.safe.toFixed(2)+'s</b> · '+d.safeRisk+'% breakout risk</div>'+
  '<div class="cy-note" style="text-align:left">🎯 Median dial <b>'+d.median.toFixed(2)+'s</b> · '+d.medianRisk+'% breakout risk</div>'+
  '<div class="cy-note" style="text-align:left">🔥 Hero dial <b>'+d.hero.toFixed(2)+'s</b> · '+d.heroRisk+'% breakout risk</div>'+
  (d.armed?'<div class="cy-note">Armed now: <b>'+Number(d.armed).toFixed(2)+'s</b> · '+d.armedRisk+'% risk on your book.</div>':'<div class="cy-note">Nothing armed. One tap arms the median — the dial your slips defend half the time.</div>');
 return '<hr style="border-color:#ffb300;margin:14px 0"><div class="cy-h" style="color:#ffb300">🧪 DIAL LAB</div>'+body+
 '<button type="button" id="cy-diallab-copy">COPY DIAL LAB</button>'+
 (d?'<button type="button" id="cy-diallab-arm">🎯 ARM MEDIAN '+d.median.toFixed(2)+'s</button>':'')+
 '<button type="button" class="cy-go" id="cy-diallab-race">🏁 RACE THE DIAL</button>'+
 '<div class="cy-note" id="cy-diallab-msg" aria-live="polite"></div>'; }
function batch721HTML(){ return dialLabHTML(); }

/* v722-v733 CLOCK SPLITS — when do YOU actually win? */
function clockRows(){ var log=(S.passLog||[]).filter(function(r){return r.ts&&isFinite(r.ts);});
 var defs=[["🌅 MORNING",5,11],["☀️ AFTERNOON",11,17],["🌆 EVENING",17,22],["🌙 LATE NIGHT",22,29]];
 return defs.map(function(d){ var rows=log.filter(function(r){ var h=new Date(r.ts).getHours(); if(h<5)h+=24; return h>=d[1]&&h<d[2]; });
  var w=rows.filter(function(r){return r.win;}).length;
  var best=rows.length?Math.min.apply(null,rows.map(function(r){return r.et;})):null;
  return {label:d[0],n:rows.length,w:w,winPct:rows.length?Math.round(w/rows.length*100):null,best:best}; }); }
function clockText(){ var rows=clockRows(),tot=rows.reduce(function(a,r){return a+r.n;},0);
 if(!tot) return "SPOOL CLUB CLOCK SPLITS\nNo timed passes yet — race and the clock starts talking.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CLOCK SPLITS — "+tot+" timed passes\n"+rows.map(function(r){ return r.label+": "+(r.n?r.w+"W/"+(r.n-r.w)+"L ("+r.winPct+"%) · best "+r.best.toFixed(2)+"s":"no passes yet"); }).join("\n")+"\nRace me: spoolclubcars.com"; }
function clockHTML(){ var rows=clockRows(),tot=rows.reduce(function(a,r){return a+r.n;},0),body;
 if(!tot) body='<div class="cy-note">No timed passes in the log yet. Race at different hours and this card finds your prime time — from your slips, not superstition.</div>';
 else { var live=rows.filter(function(r){return r.n>=2;}); var prime=live.slice().sort(function(a,b){return b.winPct-a.winPct||b.n-a.n;})[0];
  body=(prime?'<div class="cy-note">👑 Prime time: <b>'+prime.label+'</b> — '+prime.winPct+'% wins across '+prime.n+' passes.</div>':'<div class="cy-note">Log 2+ passes in one time block and prime time gets crowned.</div>')+
  rows.map(function(r){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span><b>'+r.label+'</b></span><span>'+(r.n?r.w+'W/'+(r.n-r.w)+'L · '+r.winPct+'% · best '+r.best.toFixed(2)+'s':'—')+'</span></div>'; }).join("")+
  '<div class="cy-note">From the timestamps on your last '+(S.passLog||[]).length+' logged passes. Small samples lie — race more, know more.</div>'; }
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🕐 CLOCK SPLITS</div>'+body+
 '<button type="button" id="cy-clock-copy">COPY CLOCK SPLITS</button>'+
 '<button type="button" class="cy-go" id="cy-clock-race">🏁 RACE THE CLOCK</button>'+
 '<div class="cy-note" id="cy-clock-msg" aria-live="polite"></div>'; }
function batch733HTML(){ return clockHTML(); }

/* v734-v745 STALE GRUDGES — rivals collecting dust, oldest first */
function staleRows(){ var log=S.passLog||[],by={};
 log.forEach(function(r){ if(!r.rival) return; var g=by[r.rival]=by[r.rival]||{rival:r.rival,n:0,w:0,last:0,best:null};
  g.n++; if(r.win)g.w++; if(r.ts&&r.ts>g.last)g.last=r.ts; if(g.best==null||r.et<g.best)g.best=r.et; });
 var now=Date.now();
 return Object.keys(by).map(function(k){ var g=by[k]; g.days=g.last?Math.floor((now-g.last)/86400000):null; return g; })
  .sort(function(a,b){ return (a.last||0)-(b.last||0); }); }
function staleText(){ var rows=staleRows();
 if(!rows.length) return "SPOOL CLUB STALE GRUDGES\nNo rivals logged yet — make an enemy, champ.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB STALE GRUDGES — oldest first\n"+rows.slice(0,6).map(function(g){ return g.rival+": "+g.w+"W/"+(g.n-g.w)+"L · best "+g.best.toFixed(2)+"s · "+(g.days==null?"last raced unknown":g.days===0?"raced today":g.days+"d since last pass"); }).join("\n")+"\nRace me: spoolclubcars.com"; }
function staleHTML(){ var rows=staleRows(),body;
 if(!rows.length) body='<div class="cy-note">No rivals in the log yet. Race somebody, log the slip, and grudges start aging here — oldest debt on top.</div>';
 else { var top=rows[0];
  body='<div class="cy-note">🧊 Coldest grudge: <b>'+esc(top.rival)+'</b> — '+(top.days==null?'no timestamp on the last pass':top.days===0?'raced today, still warm':top.days+' day'+(top.days===1?'':'s')+' since you last lined up')+'.</div>'+
  rows.slice(0,6).map(function(g){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span><b>'+esc(g.rival)+'</b></span><span>'+g.w+'W/'+(g.n-g.w)+'L · best '+g.best.toFixed(2)+'s · '+(g.days==null?'—':g.days===0?'today':g.days+'d ago')+'</span></div>'; }).join("")+
  '<div class="cy-note">From your last '+(S.passLog||[]).length+' logged passes. A grudge left cold is a win left on the table.</div>'; }
 return '<hr style="border-color:#37e6ff;margin:14px 0"><div class="cy-h" style="color:#37e6ff">🧊 STALE GRUDGES</div>'+body+
 '<button type="button" id="cy-stale-copy">COPY STALE GRUDGES</button>'+
 '<button type="button" class="cy-go" id="cy-stale-race">🏁 SETTLE THE OLDEST</button>'+
 '<div class="cy-note" id="cy-stale-msg" aria-live="polite"></div>'; }
function batch745HTML(){ return staleHTML(); }

/* v746-v757 TRAP TRUTH — big mph, honest ET: is the top end paying? */
function trapTruth(){ var log=(S.passLog||[]).filter(function(r){return r.mph>0;});
 if(log.length<3) return null;
 var byTrap=log.slice().sort(function(a,b){return b.mph-a.mph;});
 var byEt=log.slice().sort(function(a,b){return a.et-b.et;});
 var top=byTrap[0],quick=byEt[0];
 var avgMph=log.reduce(function(a,r){return a+r.mph;},0)/log.length;
 var avgEt=log.reduce(function(a,r){return a+r.et;},0)/log.length;
 var fastLosses=log.filter(function(r){return !r.win&&r.mph>=avgMph;}).length;
 var slowWins=log.filter(function(r){return r.win&&r.mph<avgMph;}).length;
 var verdict;
 if(top===quick) verdict="👑 Your fastest trap IS your quickest pass — top end and ET agree. That car is dialed.";
 else if(top.et>avgEt) verdict="💨 Biggest mph came on a slower-than-average pass — power up top, time leaking early. Holeshot + first shifts are the leak.";
 else verdict="⚖️ Trap and ET are close but not married — the quickest pass still has mph left in it.";
 return {n:log.length,top:top,quick:quick,avgMph:avgMph,avgEt:avgEt,fastLosses:fastLosses,slowWins:slowWins,verdict:verdict}; }
function trapTruthText(){ var t=trapTruth();
 if(!t) return "SPOOL CLUB TRAP TRUTH\nLog 3 passes with trap speeds and the top end starts talking.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP TRUTH — "+t.n+" slips\nTop trap "+Math.round(t.top.mph)+" mph on a "+t.top.et.toFixed(2)+"s pass"+(t.top.car?" in "+t.top.car:"")+
  "\nQuickest "+t.quick.et.toFixed(2)+"s @ "+Math.round(t.quick.mph)+" mph"+(t.quick.car?" in "+t.quick.car:"")+
  "\nAverages: "+t.avgEt.toFixed(2)+"s @ "+Math.round(t.avgMph)+" mph\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapTruthHTML(){ var t=trapTruth(),body;
 if(!t) body='<div class="cy-note">Log 3 passes and this card checks whether your big trap speeds actually turn into quick ETs — or just look good losing.</div>';
 else body='<div class="cy-note">🚀 Top trap: <b>'+Math.round(t.top.mph)+' mph</b> on a <b>'+t.top.et.toFixed(2)+'s</b> '+(t.top.win?'win':'loss')+(t.top.car?' in <b>'+esc(t.top.car)+'</b>':'')+'.</div>'+
  '<div class="cy-note">⏱️ Quickest pass: <b>'+t.quick.et.toFixed(2)+'s @ '+Math.round(t.quick.mph)+' mph</b>'+(t.quick.car?' in <b>'+esc(t.quick.car)+'</b>':'')+' · averages <b>'+t.avgEt.toFixed(2)+'s @ '+Math.round(t.avgMph)+' mph</b>.</div>'+
  '<div class="cy-note">Fast-but-lost (mph at/above average, still an L): <b>'+t.fastLosses+'</b> · slow-but-won: <b>'+t.slowWins+'</b>. Holeshots cash checks mph can\'t.</div>'+
  '<div class="cy-note"><b>'+t.verdict+'</b></div>';
 return '<hr style="border-color:#ff2ea6;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🚀 TRAP TRUTH</div>'+body+
 '<button type="button" id="cy-traptruth-copy">COPY TRAP TRUTH</button>'+
 '<button type="button" class="cy-go" id="cy-traptruth-race">🏁 MAKE MPH PAY</button>'+
 '<div class="cy-note" id="cy-traptruth-msg" aria-live="polite"></div>'; }
function batch757HTML(){ return trapTruthHTML(); }

/* v758-v769 WEEKDAY WARRIOR — which day of the week do YOU win? */
function weekdayRows(){ var log=(S.passLog||[]).filter(function(r){return r.ts&&isFinite(r.ts);});
 var names=["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"];
 return names.map(function(name,d){ var rows=log.filter(function(r){return new Date(r.ts).getDay()===d;});
  var w=rows.filter(function(r){return r.win;}).length;
  var best=rows.length?Math.min.apply(null,rows.map(function(r){return r.et;})):null;
  return {label:name,n:rows.length,w:w,winPct:rows.length?Math.round(w/rows.length*100):null,best:best,today:d===new Date().getDay()}; }); }
function weekdayText(){ var rows=weekdayRows(),tot=rows.reduce(function(a,r){return a+r.n;},0);
 if(!tot) return "SPOOL CLUB WEEKDAY WARRIOR\nNo timed passes yet — race through the week and find your day.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WEEKDAY WARRIOR — "+tot+" timed passes\n"+rows.filter(function(r){return r.n;}).map(function(r){
  return r.label+(r.today?" (today)":"")+": "+r.w+"W/"+(r.n-r.w)+"L ("+r.winPct+"%) · best "+r.best.toFixed(2)+"s"; }).join("\n")+"\nRace me: spoolclubcars.com"; }
function weekdayHTML(){ var rows=weekdayRows(),tot=rows.reduce(function(a,r){return a+r.n;},0),body;
 if(!tot) body='<div class="cy-note">No timed passes in the log yet. Race on different days and this card crowns your winning weekday — from your slips, not vibes.</div>';
 else { var live=rows.filter(function(r){return r.n>=2;});
  var king=live.slice().sort(function(a,b){return b.winPct-a.winPct||b.n-a.n;})[0];
  var today=rows.filter(function(r){return r.today;})[0];
  body=(king?'<div class="cy-note">👑 Your day: <b>'+king.label+'</b> — '+king.winPct+'% wins across '+king.n+' passes.</div>':'<div class="cy-note">Log 2+ passes on one weekday and your day gets crowned.</div>')+
  (today&&today.n?'<div class="cy-note">Today is <b>'+today.label+'</b>: '+today.w+'W/'+(today.n-today.w)+'L on the book'+(king&&today.label===king.label?' — your crown day. Defend it. 🔥':'.')+'</div>':'<div class="cy-note">No passes logged on a <b>'+(today?today.label:'today')+'</b> yet — virgin territory, champ.</div>')+
  rows.filter(function(r){return r.n;}).map(function(r){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span><b>'+r.label+'</b>'+(r.today?' 📍':'')+'</span><span>'+r.w+'W/'+(r.n-r.w)+'L · '+r.winPct+'% · best '+r.best.toFixed(2)+'s</span></div>'; }).join("")+
  '<div class="cy-note">From the timestamps on your last '+(S.passLog||[]).length+' logged passes. Small samples lie — race more, know more.</div>'; }
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">📅 WEEKDAY WARRIOR</div>'+body+
 '<button type="button" id="cy-weekday-copy">COPY WEEKDAY WARRIOR</button>'+
 '<button type="button" class="cy-go" id="cy-weekday-race">🏁 OWN TODAY</button>'+
 '<div class="cy-note" id="cy-weekday-msg" aria-live="polite"></div>'; }
function batch769HTML(){ return weekdayHTML(); }

/* v770-v781 OPENER VS CLOSER — first pass of the day vs last pass: how do you start, how do you finish? */
function openerCloser(){ var log=(S.passLog||[]).filter(function(r){return r.ts&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 if(log.length<4) return null;
 var days={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(r); });
 var keys=Object.keys(days).filter(function(k){return days[k].length>=2;});
 if(!keys.length) return null;
 function agg(rows){ var w=rows.filter(function(r){return r.win;}).length;
  return {n:rows.length,w:w,winPct:Math.round(w/rows.length*100),avgEt:rows.reduce(function(a,r){return a+r.et;},0)/rows.length,
   best:Math.min.apply(null,rows.map(function(r){return r.et;}))}; }
 var open=agg(keys.map(function(k){return days[k][0];})),close=agg(keys.map(function(k){return days[k][days[k].length-1];}));
 var verdict;
 if(close.winPct>open.winPct) verdict="🌙 You finish stronger than you start — the closer in you is real. Protect the last pass.";
 else if(open.winPct>close.winPct) verdict="🌅 Hot opener, cooler closer — front-load the big races while the tree loves you.";
 else verdict="⚖️ Same racer morning to night — opener and closer win at the same clip. Steady is a weapon.";
 return {days:keys.length,open:open,close:close,verdict:verdict}; }
function openerText(){ var t=openerCloser();
 if(!t) return "SPOOL CLUB OPENER VS CLOSER\nLog 2+ passes on one day and this card splits your first pass from your last.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB OPENER VS CLOSER — "+t.days+" race days\nOpeners: "+t.open.w+"W/"+(t.open.n-t.open.w)+"L ("+t.open.winPct+"%) avg "+t.open.avgEt.toFixed(2)+"s"+
  "\nClosers: "+t.close.w+"W/"+(t.close.n-t.close.w)+"L ("+t.close.winPct+"%) avg "+t.close.avgEt.toFixed(2)+"s\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function openerHTML(){ var t=openerCloser(),body;
 if(!t) body='<div class="cy-note">Log at least two passes in one day and this card compares your opener to your closer — do you start hot or finish loud?</div>';
 else body='<div class="cy-note">🌅 <b>Openers</b> (first pass of the day): '+t.open.w+'W/'+(t.open.n-t.open.w)+'L · '+t.open.winPct+'% · avg '+t.open.avgEt.toFixed(2)+'s · best '+t.open.best.toFixed(2)+'s</div>'+
  '<div class="cy-note">🌙 <b>Closers</b> (last pass of the day): '+t.close.w+'W/'+(t.close.n-t.close.w)+'L · '+t.close.winPct+'% · avg '+t.close.avgEt.toFixed(2)+'s · best '+t.close.best.toFixed(2)+'s</div>'+
  '<div class="cy-note"><b>'+t.verdict+'</b></div>'+
  '<div class="cy-note">Across '+t.days+' multi-pass day'+(t.days===1?'':'s')+' in your last '+(S.passLog||[]).length+' logged passes.</div>';
 return '<hr style="border-color:#00e5ff;margin:14px 0"><div class="cy-h" style="color:#00e5ff">🌅 OPENER VS CLOSER</div>'+body+
 '<button type="button" id="cy-opener-copy">COPY OPENER VS CLOSER</button>'+
 '<button type="button" class="cy-go" id="cy-opener-race">🏁 SET THE TONE</button>'+
 '<div class="cy-note" id="cy-opener-msg" aria-live="polite"></div>'; }
function batch781HTML(){ return openerHTML(); }

/* v782-v793 CAR CHEMISTRY — which car-vs-rival pairing actually clicks? */
function chemistryRows(){ var log=(S.passLog||[]).filter(function(r){return r.car&&r.rival;});
 var map={}; log.forEach(function(r){ var k=r.car+"|vs|"+r.rival;
  var m=map[k]=map[k]||{car:r.car,rival:r.rival,n:0,w:0,best:r.et};
  m.n++; if(r.win)m.w++; if(r.et<m.best)m.best=r.et; });
 return Object.keys(map).map(function(k){ var m=map[k]; m.winPct=Math.round(m.w/m.n*100); return m; })
  .sort(function(a,b){return b.winPct-a.winPct||b.n-a.n||a.best-b.best;}); }
function chemistryText(){ var rows=chemistryRows();
 if(!rows.length) return "SPOOL CLUB CAR CHEMISTRY\nLog passes with cars and rivals and your best pairing surfaces.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CAR CHEMISTRY\n"+rows.slice(0,5).map(function(r){
  return r.car+" vs "+r.rival+": "+r.w+"W/"+(r.n-r.w)+"L ("+r.winPct+"%) best "+r.best.toFixed(2)+"s"; }).join("\n")+"\nRace me: spoolclubcars.com"; }
function chemistryHTML(){ var rows=chemistryRows(),body;
 if(!rows.length) body='<div class="cy-note">No car-vs-rival pairings logged yet. Race, and this card finds the matchup where your car just clicks.</div>';
 else { var live=rows.filter(function(r){return r.n>=2;});
  var top=live[0],worst=live.slice().sort(function(a,b){return a.winPct-b.winPct||b.n-a.n;})[0];
  body=(top?'<div class="cy-note">💘 Best chemistry: <b>'+esc(top.car)+'</b> vs <b>'+esc(top.rival)+'</b> — '+top.w+'W/'+(top.n-top.w)+'L ('+top.winPct+'%), best '+top.best.toFixed(2)+'s. Run that pairing back.</div>'
   :'<div class="cy-note">Face one rival twice in the same car and your best chemistry gets crowned.</div>')+
  (worst&&top&&worst!==top?'<div class="cy-note">🧊 Coldest pairing: <b>'+esc(worst.car)+'</b> vs <b>'+esc(worst.rival)+'</b> — '+worst.winPct+'% across '+worst.n+'. Change the car or change the plan.</div>':'')+
  rows.slice(0,5).map(function(r){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span><b>'+esc(r.car)+'</b> vs '+esc(r.rival)+'</span><span>'+r.w+'W/'+(r.n-r.w)+'L · '+r.winPct+'% · '+r.best.toFixed(2)+'s</span></div>'; }).join("")+
  '<div class="cy-note">Pairings from your last '+(S.passLog||[]).length+' logged passes — chemistry needs reps to prove itself.</div>'; }
 return '<hr style="border-color:#ff5c8a;margin:14px 0"><div class="cy-h" style="color:#ff5c8a">💘 CAR CHEMISTRY</div>'+body+
 '<button type="button" id="cy-chemistry-copy">COPY CAR CHEMISTRY</button>'+
 '<button type="button" class="cy-go" id="cy-chemistry-race">🏁 RUN THE PAIRING</button>'+
 '<div class="cy-note" id="cy-chemistry-msg" aria-live="polite"></div>'; }
function batch793HTML(){ return chemistryHTML(); }

/* v794-v805 HOT LAP WINDOW — your best rolling 3-pass stretch: when were you untouchable? */
function hotLap(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);}).slice().reverse();
 if(log.length<3) return null;
 var best=null;
 for(var i=0;i+2<log.length;i++){ var w=log.slice(i,i+3),avg=(w[0].et+w[1].et+w[2].et)/3;
  if(!best||avg<best.avg) best={avg:avg,rows:w,start:i}; }
 var all=log.reduce(function(a,r){return a+r.et;},0)/log.length;
 var wins=best.rows.filter(function(r){return r.win;}).length;
 var when=best.rows[0].ts?new Date(best.rows[0].ts).toLocaleDateString():"";
 return {avg:best.avg,all:all,wins:wins,rows:best.rows,when:when,gap:all-best.avg}; }
function hotLapText(){ var t=hotLap();
 if(!t) return "SPOOL CLUB HOT LAP WINDOW\nLog 3 passes and your hottest stretch surfaces.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HOT LAP WINDOW\nBest 3 in a row: avg "+t.avg.toFixed(2)+"s ("+t.wins+"W/"+(3-t.wins)+"L)"+(t.when?" — "+t.when:"")+
  "\nThat is "+t.gap.toFixed(2)+"s under your logged average of "+t.all.toFixed(2)+"s.\nRace me: spoolclubcars.com"; }
function hotLapHTML(){ var t=hotLap(),body;
 if(!t) body='<div class="cy-note">Log three passes and this card finds your hottest rolling stretch — the window where you were untouchable.</div>';
 else body='<div class="cy-note">🔥 Best 3-pass window: avg <b>'+t.avg.toFixed(2)+'s</b> · '+t.wins+'W/'+(3-t.wins)+'L'+(t.when?' · started '+esc(t.when):'')+'</div>'+
  t.rows.map(function(r){ return '<div class="cy-note" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span>'+(r.win?'✅':'❌')+' <b>'+esc(r.car||"—")+'</b>'+(r.rival?' vs '+esc(r.rival):'')+'</span><span>'+r.et.toFixed(2)+'s @ '+Math.round(r.mph||0)+' mph</span></div>'; }).join("")+
  '<div class="cy-note">That window ran <b>'+t.gap.toFixed(2)+'s</b> under your logged average ('+t.all.toFixed(2)+'s). String three like that again.</div>';
 return '<hr style="border-color:#ff7847;margin:14px 0"><div class="cy-h" style="color:#ff7847">🔥 HOT LAP WINDOW</div>'+body+
 '<button type="button" id="cy-hotlap-copy">COPY HOT LAP WINDOW</button>'+
 '<button type="button" class="cy-go" id="cy-hotlap-race">🏁 STRING THREE</button>'+
 '<div class="cy-note" id="cy-hotlap-msg" aria-live="polite"></div>'; }
function batch805HTML(){ return hotLapHTML(); }

/* v806-v817 STREAK ANATOMY — longest runs, current run, and the ET inside your win streaks */
function streakAnatomy(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);}).slice().reverse();
 if(log.length<3) return null;
 var runs=[],cur={win:log[0].win,n:1,ets:[log[0].et]};
 for(var i=1;i<log.length;i++){ if(log[i].win===cur.win){ cur.n++; cur.ets.push(log[i].et); }
  else { runs.push(cur); cur={win:log[i].win,n:1,ets:[log[i].et]}; } }
 runs.push(cur);
 function longest(w){ var best=0; runs.forEach(function(r){ if(r.win===w&&r.n>best)best=r.n; }); return best; }
 var curRun=runs[runs.length-1];
 var streakEts=[],soloEts=[];
 runs.forEach(function(r){ if(r.win&&r.n>=2) streakEts=streakEts.concat(r.ets); else if(r.win) soloEts=soloEts.concat(r.ets); });
 function avg(a){ return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:null; }
 var verdict;
 if(curRun.win&&curRun.n>=3) verdict="🔥 You are ON a "+curRun.n+"-win heater right now — do not cool off, champ.";
 else if(!curRun.win&&curRun.n>=3) verdict="🧊 "+curRun.n+" straight losses — drop a rung, bank one win, rebuild the fire.";
 else if(longest(true)>=3) verdict="🏆 Your best heater ran "+longest(true)+" straight — proof the streak lives in you.";
 else verdict="⚖️ No long heaters yet — stack two wins and the streak starts talking.";
 return {longW:longest(true),longL:longest(false),cur:curRun,streakAvg:avg(streakEts),soloAvg:avg(soloEts),verdict:verdict}; }
function streakText(){ var t=streakAnatomy();
 if(!t) return "SPOOL CLUB STREAK ANATOMY\nLog 3 passes and your heaters surface.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB STREAK ANATOMY\nLongest win streak: "+t.longW+" · longest skid: "+t.longL+
  "\nRight now: "+t.cur.n+" straight "+(t.cur.win?"wins":"losses")+"\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function streakHTML(){ var t=streakAnatomy(),body;
 if(!t) body='<div class="cy-note">Log three passes and this card dissects your streaks — heaters, skids, and the ET hiding inside them.</div>';
 else body='<div class="cy-note">🔥 Longest heater: <b>'+t.longW+' straight wins</b> · 🧊 longest skid: <b>'+t.longL+' straight losses</b></div>'+
  '<div class="cy-note">Right now: <b>'+t.cur.n+' straight '+(t.cur.win?'wins':'losses')+'</b> in your last '+(S.passLog||[]).length+' logged passes.</div>'+
  (t.streakAvg!==null?'<div class="cy-note">Inside win streaks you average <b>'+t.streakAvg.toFixed(2)+'s</b>'+(t.soloAvg!==null?' vs '+t.soloAvg.toFixed(2)+'s on solo wins':'')+' — '+(t.soloAvg!==null&&t.streakAvg<t.soloAvg?'momentum makes you faster.':'the heater is heart, not just speed.')+'</div>':'')+
  '<div class="cy-note"><b>'+t.verdict+'</b></div>';
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🧬 STREAK ANATOMY</div>'+body+
 '<button type="button" id="cy-streak-copy">COPY STREAK ANATOMY</button>'+
 '<button type="button" class="cy-go" id="cy-streak-race">🏁 FEED THE STREAK</button>'+
 '<div class="cy-note" id="cy-streak-msg" aria-live="polite"></div>'; }
function batch817HTML(){ return streakHTML(); }

/* v818-v829 PB PROGRESSION — every time you lowered your own logged best, in order */
function pbProgression(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);}).slice().reverse();
 if(log.length<2) return null;
 var best=Infinity,steps=[];
 log.forEach(function(r){ if(r.et<best){ steps.push({et:r.et,car:r.car||"your car",ts:r.ts||0,gain:best===Infinity?0:best-r.et}); best=r.et; } });
 var first=log[0].et,last=steps[steps.length-1];
 var days=last.ts?Math.floor((Date.now()-last.ts)/86400000):null;
 var verdict;
 if(steps.length>=4) verdict="📉 You have lowered your logged best "+(steps.length-1)+" times — the graph only points one way, champ.";
 else if(days!==null&&days>=7) verdict="⏳ Last logged PB was "+days+" days ago — it is ripe for another bite.";
 else if(steps.length>=2) verdict="🔥 Fresh PB energy — the next tenth is closer than it looks.";
 else verdict="🌱 One mark on the board — every legend starts with a first slip to beat.";
 return {steps:steps,best:best,first:first,gain:first-best,days:days,verdict:verdict,n:log.length}; }
function pbProgText(){ var t=pbProgression();
 if(!t) return "SPOOL CLUB PB PROGRESSION\nLog 2 passes and your PB trail appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PB PROGRESSION\nFirst logged: "+t.first.toFixed(2)+"s · best logged: "+t.best.toFixed(2)+"s"+
  "\nTotal gain: "+t.gain.toFixed(2)+"s across "+t.n+" logged passes\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function pbProgHTML(){ var t=pbProgression(),body;
 if(!t) body='<div class="cy-note">Log two passes and this card charts every time you lowered your own best — car, date, and the size of each bite.</div>';
 else { var rows=t.steps.slice(-4).map(function(s){ return '<div class="cy-note">'+(s.gain?'⬇️ <b>'+s.et.toFixed(2)+'s</b> (−'+s.gain.toFixed(2)+'s)':'🏁 <b>'+s.et.toFixed(2)+'s</b> first mark')+' · '+esc(s.car)+(s.ts?' · '+new Date(s.ts).toLocaleDateString():'')+'</div>'; }).join("");
  body='<div class="cy-note">From <b>'+t.first.toFixed(2)+'s</b> to <b>'+t.best.toFixed(2)+'s</b> — <b>'+t.gain.toFixed(2)+'s</b> found across '+t.n+' logged passes.</div>'+rows+
  '<div class="cy-note"><b>'+t.verdict+'</b></div><div class="cy-note">Scope: last 120 logged passes only — older PBs live in your lifetime best.</div>'; }
 return '<hr style="border-color:#37d67a;margin:14px 0"><div class="cy-h" style="color:#37d67a">📉 PB PROGRESSION</div>'+body+
 '<button type="button" id="cy-pbprog-copy">COPY PB PROGRESSION</button>'+
 '<button type="button" class="cy-go" id="cy-pbprog-race">🏁 LOWER THE MARK</button>'+
 '<div class="cy-note" id="cy-pbprog-msg" aria-live="polite"></div>'; }
function batch829HTML(){ return pbProgHTML(); }

/* v830-v841 REMATCH EDGE — first meetings vs rematches against the same rival */
function rematchEdge(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.rival;}).slice().reverse();
 if(log.length<3) return null;
 var seen={},first={n:0,w:0,ets:[]},again={n:0,w:0,ets:[]},rivals={};
 log.forEach(function(r){ var g=seen[r.rival]?again:first; seen[r.rival]=true;
  g.n++; if(r.win)g.w++; g.ets.push(r.et);
  rivals[r.rival]=rivals[r.rival]||{n:0,w:0}; rivals[r.rival].n++; if(r.win)rivals[r.rival].w++; });
 function avg(a){ return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:null; }
 function pct(g){ return g.n?Math.round(100*g.w/g.n):null; }
 var fp=pct(first),ap=pct(again),verdict;
 if(again.n<2) verdict="👀 Barely any rematches logged yet — run somebody back and this card learns your edge.";
 else if(ap>fp) verdict="🧠 You get better the second time — scouting pays, champ. Hunt rematches.";
 else if(ap<fp) verdict="⚠️ Rivals adjust to you — first meetings are your ambush. Change the car, change the story.";
 else verdict="⚖️ Dead even either way — no ambush, no adjustment. Pure speed decides.";
 var most=null; Object.keys(rivals).forEach(function(k){ if(!most||rivals[k].n>rivals[most].n)most=k; });
 return {first:first,again:again,fp:fp,ap:ap,firstAvg:avg(first.ets),againAvg:avg(again.ets),most:most,mostRec:most?rivals[most]:null,verdict:verdict}; }
function rematchText(){ var t=rematchEdge();
 if(!t) return "SPOOL CLUB REMATCH EDGE\nLog 3 passes vs named rivals and your rematch edge appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB REMATCH EDGE\nFirst meetings: "+t.first.w+"-"+(t.first.n-t.first.w)+(t.fp!==null?" ("+t.fp+"%)":"")+
  "\nRematches: "+t.again.w+"-"+(t.again.n-t.again.w)+(t.ap!==null?" ("+t.ap+"%)":"")+
  "\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rematchHTML(){ var t=rematchEdge(),body;
 if(!t) body='<div class="cy-note">Log three passes against named rivals and this card splits your first meetings from your rematches — ambush artist or adjustment king?</div>';
 else body='<div class="cy-note">👀 First meetings: <b>'+t.first.w+'-'+(t.first.n-t.first.w)+'</b>'+(t.fp!==null?' ('+t.fp+'% wins)':'')+(t.firstAvg!==null?' · avg '+t.firstAvg.toFixed(2)+'s':'')+'</div>'+
  '<div class="cy-note">🔁 Rematches: <b>'+t.again.w+'-'+(t.again.n-t.again.w)+'</b>'+(t.ap!==null?' ('+t.ap+'% wins)':'')+(t.againAvg!==null?' · avg '+t.againAvg.toFixed(2)+'s':'')+'</div>'+
  (t.most?'<div class="cy-note">Most-run rival: <b>'+esc(t.most)+'</b> — '+t.mostRec.w+'-'+(t.mostRec.n-t.mostRec.w)+' across '+t.mostRec.n+' logged passes.</div>':'')+
  '<div class="cy-note"><b>'+t.verdict+'</b></div>';
 return '<hr style="border-color:#ff2ea6;margin:14px 0"><div class="cy-h" style="color:#ff2ea6">🔁 REMATCH EDGE</div>'+body+
 '<button type="button" id="cy-rematch2-copy">COPY REMATCH EDGE</button>'+
 '<button type="button" class="cy-go" id="cy-rematch2-race">🏁 RUN IT BACK</button>'+
 '<div class="cy-note" id="cy-rematch2-msg" aria-live="polite"></div>'; }
function batch841HTML(){ return rematchHTML(); }

/* v842-v853 BOUNCE-BACK BOARD — what your next pass looks like after a loss vs after a win */
function bounceBack(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);}).slice().reverse();
 if(log.length<4) return null;
 function grp(){ return {n:0,w:0,ets:[],best:null}; }
 var afterL=grp(),afterW=grp(),fastBounce=null;
 for(var i=1;i<log.length;i++){ var g=log[i-1].win?afterW:afterL; g.n++; if(log[i].win)g.w++; g.ets.push(log[i].et);
  if(g.best===null||log[i].et<g.best)g.best=log[i].et;
  if(!log[i-1].win&&log[i].win&&(!fastBounce||log[i].et<fastBounce.et)) fastBounce=log[i]; }
 function avg(a){ return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:null; }
 function pct(g){ return g.n?Math.round(100*g.w/g.n):null; }
 var lp=pct(afterL),wp=pct(afterW),verdict;
 if(afterL.n<2) verdict="👀 Barely any losses logged to bounce from — keep stacking passes, champ.";
 else if(lp>=60) verdict="🧱 Losses make you dangerous — you answer more often than not. That is bracket gold.";
 else if(wp!==null&&lp<wp-20) verdict="🎢 You ride wins better than you answer losses — after a loss, slow the staging, trust the tree.";
 else verdict="⚖️ Win or lose, your next pass looks the same. Steady heart, steady car.";
 return {afterL:afterL,afterW:afterW,lp:lp,wp:wp,lAvg:avg(afterL.ets),wAvg:avg(afterW.ets),fastBounce:fastBounce,verdict:verdict}; }
function bounceText(){ var t=bounceBack();
 if(!t) return "SPOOL CLUB BOUNCE-BACK BOARD\nLog 4 passes and your bounce-back record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB BOUNCE-BACK BOARD\nAfter a loss: "+t.afterL.w+"-"+(t.afterL.n-t.afterL.w)+(t.lp!==null?" ("+t.lp+"%)":"")+
  "\nAfter a win: "+t.afterW.w+"-"+(t.afterW.n-t.afterW.w)+(t.wp!==null?" ("+t.wp+"%)":"")+
  "\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function bounceHTML(){ var t=bounceBack(),body;
 if(!t) body='<div class="cy-note">Log four passes and this card grades your answer pass — do losses light the fuse, or do wins carry you?</div>';
 else body='<div class="cy-note">🧱 After a loss: <b>'+t.afterL.w+'-'+(t.afterL.n-t.afterL.w)+'</b>'+(t.lp!==null?' ('+t.lp+'% bounce back)':'')+(t.lAvg!==null?' · avg '+t.lAvg.toFixed(2)+'s':'')+'</div>'+
  '<div class="cy-note">🔥 After a win: <b>'+t.afterW.w+'-'+(t.afterW.n-t.afterW.w)+'</b>'+(t.wp!==null?' ('+t.wp+'% stay hot)':'')+(t.wAvg!==null?' · avg '+t.wAvg.toFixed(2)+'s':'')+'</div>'+
  (t.fastBounce?'<div class="cy-note">Fastest answer pass: <b>'+t.fastBounce.et.toFixed(2)+'s</b>'+(t.fastBounce.car?' in '+esc(t.fastBounce.car):'')+(t.fastBounce.rival?' vs '+esc(t.fastBounce.rival):'')+'.</div>':'')+
  '<div class="cy-note"><b>'+t.verdict+'</b></div>';
 return '<hr style="border-color:#37d67a;margin:14px 0"><div class="cy-h" style="color:#37d67a">🧱 BOUNCE-BACK BOARD</div>'+body+
 '<button type="button" id="cy-bounce-copy">COPY BOUNCE-BACK BOARD</button>'+
 '<button type="button" class="cy-go" id="cy-bounce-race">🏁 ANSWER THE LOSS</button>'+
 '<div class="cy-note" id="cy-bounce-msg" aria-live="polite"></div>'; }
function batch853HTML(){ return bounceHTML(); }

/* v854-v865 CAR CONSISTENCY — which of your cars repeats its ET like a bracket weapon */
function carConsistency(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.car;});
 if(log.length<4) return null;
 var by={}; log.forEach(function(r){ (by[r.car]=by[r.car]||[]).push(r); });
 var rows=Object.keys(by).filter(function(k){return by[k].length>=2;}).map(function(k){
  var ets=by[k].map(function(r){return r.et;}),avg=ets.reduce(function(x,y){return x+y;},0)/ets.length;
  var sd=Math.sqrt(ets.reduce(function(x,y){return x+(y-avg)*(y-avg);},0)/ets.length);
  var wins=by[k].filter(function(r){return r.win;}).length;
  return {car:k,n:ets.length,avg:avg,sd:sd,spread:Math.max.apply(null,ets)-Math.min.apply(null,ets),best:Math.min.apply(null,ets),wins:wins}; })
  .sort(function(a,b){return a.sd-b.sd||b.n-a.n;});
 if(!rows.length) return null;
 var top=rows[0],verdict;
 if(top.sd<=0.15) verdict="🎯 "+top.car+" repeats within ±"+top.sd.toFixed(2)+"s — that is a dial-in weapon. Bracket with it.";
 else if(top.sd<=0.35) verdict="🧭 "+top.car+" is your steadiest ride — tighten the launch and it gets scary consistent.";
 else verdict="🎢 Every logged car swings wide — pick one, run it back-to-back, and let repetition calm it down.";
 return {rows:rows.slice(0,5),top:top,verdict:verdict}; }
function carConsText(){ var t=carConsistency();
 if(!t) return "SPOOL CLUB CAR CONSISTENCY\nLog 2+ passes in the same car and your bracket weapon appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CAR CONSISTENCY\n"+t.rows.map(function(r){return r.car+": ±"+r.sd.toFixed(2)+"s over "+r.n+" passes, best "+r.best.toFixed(2)+"s";}).join("\n")+
  "\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function carConsHTML(){ var t=carConsistency(),body;
 if(!t) body='<div class="cy-note">Log two or more passes in the same car and this card finds your bracket weapon — the ride that repeats its ET.</div>';
 else body=t.rows.map(function(r){ return '<div class="cy-note">🏎️ <b>'+esc(r.car)+'</b> — ±'+r.sd.toFixed(2)+'s over '+r.n+' passes · avg '+r.avg.toFixed(2)+'s · best '+r.best.toFixed(2)+'s · '+r.wins+'-'+(r.n-r.wins)+'</div>'; }).join("")+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: last 120 logged passes, cars with 2+ passes only.</div>';
 return '<hr style="border-color:#4da3ff;margin:14px 0"><div class="cy-h" style="color:#4da3ff">🎯 CAR CONSISTENCY</div>'+body+
 '<button type="button" id="cy-carcons-copy">COPY CAR CONSISTENCY</button>'+
 '<button type="button" class="cy-go" id="cy-carcons-race">🏁 RUN THE WEAPON</button>'+
 '<div class="cy-note" id="cy-carcons-msg" aria-live="polite"></div>'; }
function batch865HTML(){ return carConsHTML(); }

/* v866-v877 SWEET SPOT — the ET band where your wins actually live */
function sweetSpot(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);});
 if(log.length<6) return null;
 var ets=log.map(function(r){return r.et;}).sort(function(a,b){return a-b;});
 var q1=ets[Math.floor(ets.length/3)],q2=ets[Math.floor(2*ets.length/3)];
 var bands=[{name:"Quick third (≤"+q1.toFixed(2)+"s)",rows:log.filter(function(r){return r.et<=q1;})},
  {name:"Middle ("+q1.toFixed(2)+"–"+q2.toFixed(2)+"s)",rows:log.filter(function(r){return r.et>q1&&r.et<=q2;})},
  {name:"Slow third (>"+q2.toFixed(2)+"s)",rows:log.filter(function(r){return r.et>q2;})}].map(function(b){
   var w=b.rows.filter(function(r){return r.win;}).length;
   return {name:b.name,n:b.rows.length,w:w,pct:b.rows.length?Math.round(100*w/b.rows.length):0}; });
 var best=bands.slice().sort(function(a,b){return b.pct-a.pct||b.n-a.n;})[0];
 var verdict=best.pct>=60?"🍯 Your wins live in the "+best.name.toLowerCase()+" — dial for that window and defend it.":
  best.pct>=40?"🧭 No band owns you yet — the "+best.name.toLowerCase()+" leads at "+best.pct+"%. More passes sharpen the map.":
  "🎢 Wins are scattered thin — consistency first, then the sweet spot shows itself.";
 return {bands:bands,best:best,verdict:verdict}; }
function sweetText(){ var t=sweetSpot();
 if(!t) return "SPOOL CLUB SWEET SPOT\nLog 6+ passes and your winning ET band appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SWEET SPOT\n"+t.bands.map(function(b){return b.name+": "+b.w+"-"+(b.n-b.w)+" ("+b.pct+"%)";}).join("\n")+
  "\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sweetHTML(){ var t=sweetSpot(),body;
 if(!t) body='<div class="cy-note">Log six or more passes and this card maps which ET band your wins actually live in.</div>';
 else body=t.bands.map(function(b){ return '<div class="cy-note">🎯 <b>'+esc(b.name)+'</b> — '+b.w+'-'+(b.n-b.w)+' · '+b.pct+'% wins</div>'; }).join("")+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: last 120 logged passes, split into ET thirds.</div>';
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🍯 SWEET SPOT</div>'+body+
 '<button type="button" id="cy-sweet-copy">COPY SWEET SPOT</button>'+
 '<button type="button" class="cy-go" id="cy-sweet-race">🏁 HIT THE WINDOW</button>'+
 '<div class="cy-note" id="cy-sweet-msg" aria-live="polite"></div>'; }
function batch877HTML(){ return sweetHTML(); }

/* v878-v889 PACE TREND — is your ET actually trending down, pass over pass */
function paceTrend(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);}).slice().reverse();
 if(log.length<6) return null;
 var n=log.length,sx=0,sy=0,sxy=0,sxx=0;
 log.forEach(function(r,i){ sx+=i; sy+=r.et; sxy+=i*r.et; sxx+=i*i; });
 var slope=(n*sxy-sx*sy)/(n*sxx-sx*sx);
 var half=Math.floor(n/2),old=log.slice(0,half),recent=log.slice(n-half);
 function avg(a){return a.reduce(function(x,r){return x+r.et;},0)/a.length;}
 function wpct(a){return Math.round(100*a.filter(function(r){return r.win;}).length/a.length);}
 var d=avg(recent)-avg(old),verdict;
 if(slope<=-0.02) verdict="📉 Trending quicker by "+Math.abs(slope).toFixed(3)+"s a pass — whatever you changed, keep doing exactly that.";
 else if(slope>=0.02) verdict="📈 ET is drifting up "+slope.toFixed(3)+"s a pass — reset with a drill, then chase your old pace.";
 else verdict="➖ Pace is flat ("+(slope>=0?"+":"")+slope.toFixed(3)+"s a pass) — one clean change beats ten random ones.";
 return {n:n,slope:slope,oldAvg:avg(old),newAvg:avg(recent),delta:d,oldWin:wpct(old),newWin:wpct(recent),verdict:verdict}; }
function paceText(){ var t=paceTrend();
 if(!t) return "SPOOL CLUB PACE TREND\nLog 6+ passes and your ET trend line appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PACE TREND\nOlder half avg "+t.oldAvg.toFixed(2)+"s ("+t.oldWin+"% wins) -> recent half "+t.newAvg.toFixed(2)+"s ("+t.newWin+"% wins)\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function paceHTML(){ var t=paceTrend(),body;
 if(!t) body='<div class="cy-note">Log six or more passes and this card draws your ET trend line — quicker, flat, or drifting.</div>';
 else body='<div class="cy-note">🕰️ Older half: avg <b>'+t.oldAvg.toFixed(2)+'s</b> · '+t.oldWin+'% wins</div>'+
  '<div class="cy-note">🔥 Recent half: avg <b>'+t.newAvg.toFixed(2)+'s</b> · '+t.newWin+'% wins · '+(t.delta<=0?'▼ '+Math.abs(t.delta).toFixed(2)+'s quicker':'▲ '+t.delta.toFixed(2)+'s slower')+'</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: last 120 logged passes, oldest to newest.</div>';
 return '<hr style="border-color:#37d67a;margin:14px 0"><div class="cy-h" style="color:#37d67a">📉 PACE TREND</div>'+body+
 '<button type="button" id="cy-pace-copy">COPY PACE TREND</button>'+
 '<button type="button" class="cy-go" id="cy-pace-race">🏁 BEND THE LINE</button>'+
 '<div class="cy-note" id="cy-pace-msg" aria-live="polite"></div>'; }
function batch889HTML(){ return paceHTML(); }

/* v890-v901 VOLATILITY INDEX — how wild your ET swings pass to pass */
function volatility(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);}).slice().reverse();
 if(log.length<5) return null;
 var avg=log.reduce(function(x,r){return x+r.et;},0)/log.length;
 var sd=Math.sqrt(log.reduce(function(x,r){return x+(r.et-avg)*(r.et-avg);},0)/log.length);
 var swings=[]; for(var i=1;i<log.length;i++) swings.push(Math.abs(log[i].et-log[i-1].et));
 var meanSwing=swings.reduce(function(x,v){return x+v;},0)/swings.length;
 var big=Math.max.apply(null,swings),bigIx=swings.indexOf(big);
 var calm=null; for(var j=0;j+2<log.length;j++){ var w=log.slice(j,j+3),sp=Math.max(w[0].et,w[1].et,w[2].et)-Math.min(w[0].et,w[1].et,w[2].et);
  if(!calm||sp<calm.spread) calm={spread:sp,car:w[2].car||"your car",avg:(w[0].et+w[1].et+w[2].et)/3}; }
 var verdict=sd<=0.15?"🧊 Ice-cold repeatable — ±"+sd.toFixed(2)+"s is bracket-weapon territory. Dial it and collect.":
  sd<=0.35?"🌡️ Controlled chaos — ±"+sd.toFixed(2)+"s swings, but a median dial still cashes. Tighten the launch.":
  "🎢 Full rollercoaster — ±"+sd.toFixed(2)+"s means the car (or the right foot) changes every pass. One setup, five passes, no tweaks.";
 return {n:log.length,avg:avg,sd:sd,meanSwing:meanSwing,big:big,from:log[bigIx],to:log[bigIx+1],calm:calm,verdict:verdict}; }
function volText(){ var t=volatility();
 if(!t) return "SPOOL CLUB VOLATILITY INDEX\nLog 5+ passes and your ET swing index appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB VOLATILITY INDEX\n±"+t.sd.toFixed(2)+"s around "+t.avg.toFixed(2)+"s avg · mean swing "+t.meanSwing.toFixed(2)+"s · biggest jump "+t.big.toFixed(2)+"s\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function volHTML(){ var t=volatility(),body;
 if(!t) body='<div class="cy-note">Log five or more passes and this card measures how wild your ET swings from pass to pass.</div>';
 else body='<div class="cy-note">📊 Swing index: <b>±'+t.sd.toFixed(2)+'s</b> around '+t.avg.toFixed(2)+'s avg · mean pass-to-pass swing '+t.meanSwing.toFixed(2)+'s</div>'+
  '<div class="cy-note">💥 Biggest jump: '+t.big.toFixed(2)+'s ('+t.from.et.toFixed(2)+'s → '+t.to.et.toFixed(2)+'s in <b>'+esc(t.to.car||"your car")+'</b>)</div>'+
  '<div class="cy-note">🧊 Calmest 3-pass window: '+t.calm.spread.toFixed(2)+'s spread, avg '+t.calm.avg.toFixed(2)+'s in <b>'+esc(t.calm.car)+'</b></div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: last 120 logged passes, oldest to newest.</div>';
 return '<hr style="border-color:#ff8a3d;margin:14px 0"><div class="cy-h" style="color:#ff8a3d">🎢 VOLATILITY INDEX</div>'+body+
 '<button type="button" id="cy-vol-copy">COPY VOLATILITY INDEX</button>'+
 '<button type="button" class="cy-go" id="cy-vol-race">🏁 TAME THE SWING</button>'+
 '<div class="cy-note" id="cy-vol-msg" aria-live="polite"></div>'; }
function batch901HTML(){ return volHTML(); }

/* v902-v913 COMEBACK CLOCK — how long a loss stays on you before the answer win */
function comebackClock(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&isFinite(r.ts);}).slice().reverse();
 if(log.length<4) return null;
 var answers=[],pending=null;
 log.forEach(function(r){ if(!r.win){ if(pending===null) pending=r; }
  else if(pending){ answers.push({hrs:(r.ts-pending.ts)/3600000,loss:pending,win:r}); pending=null; } });
 if(!answers.length&&!pending) return null;
 answers.sort(function(a,b){return a.hrs-b.hrs;});
 var avg=answers.length?answers.reduce(function(x,a){return x+a.hrs;},0)/answers.length:0;
 function fmt(h){ return h<1?Math.max(1,Math.round(h*60))+" min":h<48?h.toFixed(1)+" hrs":(h/24).toFixed(1)+" days"; }
 var verdict=pending?"⏳ A loss to "+(pending.rival||"your last rival")+" is still on the clock — "+fmt((Date.now()-pending.ts)/3600000)+" and counting. Answer it tonight.":
  avg<=1?"⚡ Losses barely touch you — answered in "+fmt(avg)+" on average. That is a racer's memory: short.":
  avg<=24?"🔁 Same-day answers ("+fmt(avg)+" avg) — you stew, then you settle. Keep the loop tight.":
  "🐢 Losses linger "+fmt(avg)+" on average — shrink the gap: rematch the same night, same car.";
 return {answers:answers,pending:pending,avg:avg,fmt:fmt,verdict:verdict}; }
function comebackText(){ var t=comebackClock();
 if(!t) return "SPOOL CLUB COMEBACK CLOCK\nLose one, answer it, and your comeback time appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB COMEBACK CLOCK\n"+(t.answers.length?"Fastest answer "+t.fmt(t.answers[0].hrs)+" · avg "+t.fmt(t.avg)+" over "+t.answers.length+" comeback(s)":"No answered loss yet")+"\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function comebackClockHTML(){ var t=comebackClock(),body;
 if(!t) body='<div class="cy-note">Log a loss and the win that answers it — this card clocks how long a defeat stays on you.</div>';
 else { body=t.answers.length?'<div class="cy-note">⚡ Fastest answer: <b>'+t.fmt(t.answers[0].hrs)+'</b> — lost to <b>'+esc(t.answers[0].loss.rival||"a rival")+'</b>, answered in <b>'+esc(t.answers[0].win.car||"your car")+'</b></div>'+
   '<div class="cy-note">🕰️ Average comeback: '+t.fmt(t.avg)+' over '+t.answers.length+' answered loss(es)'+(t.answers.length>1?' · slowest '+t.fmt(t.answers[t.answers.length-1].hrs):'')+'</div>':
   '<div class="cy-note">No answered loss in the log yet.</div>';
  body+='<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: last 120 logged passes with timestamps.</div>'; }
 return '<hr style="border-color:#ff4da6;margin:14px 0"><div class="cy-h" style="color:#ff4da6">⏱️ COMEBACK CLOCK</div>'+body+
 '<button type="button" id="cy-come-copy">COPY COMEBACK CLOCK</button>'+
 '<button type="button" class="cy-go" id="cy-come-race">🏁 ANSWER IT NOW</button>'+
 '<div class="cy-note" id="cy-come-msg" aria-live="polite"></div>'; }
function batch913HTML(){ return comebackClockHTML(); }

/* v914-v925 TRAP LADDER — every time you raised your own top trap speed */
function trapLadder(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.mph)&&r.mph>0;}).slice().reverse();
 if(log.length<4) return null;
 var steps=[],best=-1;
 log.forEach(function(r){ if(r.mph>best){ steps.push({mph:r.mph,gain:best<0?0:r.mph-best,car:r.car||"your car",ts:r.ts||0,win:!!r.win}); best=r.mph; } });
 var top=steps[steps.length-1],first=steps[0];
 var ageDays=top.ts?Math.floor((Date.now()-top.ts)/86400000):null;
 var verdict=steps.length>=4?"🚀 "+steps.length+" times you found more top end — the ladder only goes one way. Next rung: "+(top.mph+1)+" mph.":
  ageDays!==null&&ageDays>=7?"🧊 Top trap "+top.mph+" mph has stood "+ageDays+" days — stale. A longer gear, a later shift, one hero pass.":
  ageDays===0?"🔥 Fresh top trap today ("+top.mph+" mph) — the car is still teaching you speed. Run it again while it's hot.":
  "🪜 "+steps.length+" rung(s) climbed, "+first.mph+" → "+top.mph+" mph. Every mph is a tenth waiting to happen.";
 return {steps:steps,top:top,first:first,ageDays:ageDays,verdict:verdict,n:log.length}; }
function trapLadderText(){ var t=trapLadder();
 if(!t) return "SPOOL CLUB TRAP LADDER\nLog 4+ passes and your top-speed ladder appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP LADDER\n"+t.first.mph+" -> "+t.top.mph+" mph over "+t.steps.length+" rung(s), best in "+t.top.car+"\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function trapLadderHTML(){ var t=trapLadder(),body;
 if(!t) body='<div class="cy-note">Log four or more passes and this card charts every time you raised your own top trap speed.</div>';
 else { var rows=t.steps.slice(-5).map(function(s,i,a){ return '<div class="cy-note">'+(i===a.length-1?'👑':'🪜')+' <b>'+s.mph+' mph</b>'+(s.gain?' (+'+s.gain+')':' (first mark)')+' in <b>'+esc(s.car)+'</b>'+(s.win?' · won that pass':'')+'</div>'; }).join("");
  body=rows+'<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: last 120 logged passes, oldest to newest.</div>'; }
 return '<hr style="border-color:#37c8ff;margin:14px 0"><div class="cy-h" style="color:#37c8ff">🚀 TRAP LADDER</div>'+body+
 '<button type="button" id="cy-traplad-copy">COPY TRAP LADDER</button>'+
 '<button type="button" class="cy-go" id="cy-traplad-race">🏁 NEXT RUNG</button>'+
 '<div class="cy-note" id="cy-traplad-msg" aria-live="polite"></div>'; }
function batch925HTML(){ return trapLadderHTML(); }

/* v926-v937 REST & RUST — do days off sharpen you or rust you */
function restRust(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&isFinite(r.ts);}).slice().reverse();
 if(log.length<6) return null;
 function dayKey(ts){ var d=new Date(ts); return d.getFullYear()*372+d.getMonth()*31+d.getDate(); }
 var days={},order=[];
 log.forEach(function(r){ var k=dayKey(r.ts); if(!days[k]){days[k]=[];order.push(k);} days[k].push(r); });
 if(order.length<3) return null;
 var rested=[],b2b=[];
 for(var i=1;i<order.length;i++){ var gap=order[i]-order[i-1],first=days[order[i]][0];
  if(gap>=2) rested.push(first); else if(gap===1) b2b.push(first); }
 if(!rested.length||!b2b.length) return null;
 function stats(a){ return {n:a.length,wins:a.filter(function(r){return r.win;}).length,
  winPct:Math.round(100*a.filter(function(r){return r.win;}).length/a.length),
  avg:a.reduce(function(x,r){return x+r.et;},0)/a.length}; }
 var R=stats(rested),B=stats(b2b),d=R.avg-B.avg;
 var verdict=d<=-0.1?"🌴 Rest sharpens you — first pass back runs "+Math.abs(d).toFixed(2)+"s quicker on average. Days off are a tune-up, not rust.":
  d>=0.1?"🦀 Rust is real — first pass back is "+d.toFixed(2)+"s slower. Warm up with a tree drill before the money pass.":
  "⚖️ Rest changes nothing ("+(d>=0?"+":"")+d.toFixed(2)+"s) — you show up the same racer either way. Rare and valuable.";
 return {rested:R,b2b:B,delta:d,verdict:verdict,days:order.length}; }
function restText(){ var t=restRust();
 if(!t) return "SPOOL CLUB REST & RUST\nRace on 3+ different days and your rest-vs-rust split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB REST & RUST\nAfter 2+ days off: "+t.rested.avg.toFixed(2)+"s avg, "+t.rested.winPct+"% wins ("+t.rested.n+") · back-to-back days: "+t.b2b.avg.toFixed(2)+"s, "+t.b2b.winPct+"% ("+t.b2b.n+")\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function restHTML(){ var t=restRust(),body;
 if(!t) body='<div class="cy-note">Race on three or more different days — with at least one real break — and this card tells you if rest sharpens you or rusts you.</div>';
 else body='<div class="cy-note">🌴 First pass after 2+ days off: avg <b>'+t.rested.avg.toFixed(2)+'s</b> · '+t.rested.winPct+'% wins ('+t.rested.n+' return(s))</div>'+
  '<div class="cy-note">🔁 First pass on back-to-back days: avg <b>'+t.b2b.avg.toFixed(2)+'s</b> · '+t.b2b.winPct+'% wins ('+t.b2b.n+')</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: first logged pass of each race day, last 120 passes.</div>';
 return '<hr style="border-color:#9be15d;margin:14px 0"><div class="cy-h" style="color:#9be15d">🌴 REST &amp; RUST</div>'+body+
 '<button type="button" id="cy-rest-copy">COPY REST &amp; RUST</button>'+
 '<button type="button" class="cy-go" id="cy-rest-race">🏁 SHAKE THE RUST</button>'+
 '<div class="cy-note" id="cy-rest-msg" aria-live="polite"></div>'; }
function batch937HTML(){ return restHTML(); }

/* v938-v949 SESSION SHAPE — how deep into a race day do you get quick */
function sessionShape(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&isFinite(r.ts);}).slice().reverse();
 if(log.length<6) return null;
 function dayKey(ts){ var d=new Date(ts); return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate(); }
 var counts={},buckets=[[],[],[]];
 log.forEach(function(r){ var k=dayKey(r.ts); counts[k]=(counts[k]||0)+1; var i=Math.min(counts[k],3)-1; buckets[i].push(r); });
 if(buckets[0].length<2||buckets[2].length<2) return null;
 function stats(a){ return {n:a.length,winPct:Math.round(100*a.filter(function(r){return r.win;}).length/a.length),
  avg:a.reduce(function(x,r){return x+r.et;},0)/a.length,
  best:Math.min.apply(null,a.map(function(r){return r.et;}))}; }
 var B=buckets.map(stats),d=B[2].avg-B[0].avg;
 var verdict=d<=-0.1?"🔥 Slow burner — pass three-plus runs "+Math.abs(d).toFixed(2)+"s quicker than your opener. Never judge the day on pass one.":
  d>=0.1?"⚡ Front-loaded — your opener is "+d.toFixed(2)+"s quicker than deep-session passes. Strike early, then protect the tune.":
  "🧱 Same racer all session ("+(d>=0?"+":"")+d.toFixed(2)+"s opener to deep) — no warm-up tax, no fade. Bracket gold.";
 return {buckets:B,delta:d,verdict:verdict,days:Object.keys(counts).length}; }
function shapeText(){ var t=sessionShape();
 if(!t) return "SPOOL CLUB SESSION SHAPE\nLog 6+ passes across sessions with 3+ in a day and your warm-up curve appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SESSION SHAPE\nPass 1: "+t.buckets[0].avg.toFixed(2)+"s avg · pass 2: "+(t.buckets[1].n?t.buckets[1].avg.toFixed(2)+"s":"—")+" · pass 3+: "+t.buckets[2].avg.toFixed(2)+"s\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function shapeHTML(){ var t=sessionShape(),body;
 if(!t) body='<div class="cy-note">Log six or more passes with at least a couple of three-pass days, and this card charts whether you warm up, fade, or run the same all session.</div>';
 else { var labels=["1️⃣ Pass 1 (opener)","2️⃣ Pass 2","3️⃣ Pass 3+ (deep session)"];
  body=t.buckets.map(function(b,i){ return b.n?'<div class="cy-note">'+labels[i]+': avg <b>'+b.avg.toFixed(2)+'s</b> · best '+b.best.toFixed(2)+'s · '+b.winPct+'% wins ('+b.n+')</div>':''; }).join("")+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: pass order within each race day, last 120 logged passes.</div>'; }
 return '<hr style="border-color:#ff8a5c;margin:14px 0"><div class="cy-h" style="color:#ff8a5c">📈 SESSION SHAPE</div>'+body+
 '<button type="button" id="cy-shape-copy">COPY SESSION SHAPE</button>'+
 '<button type="button" class="cy-go" id="cy-shape-race">🏁 FIND YOUR WINDOW</button>'+
 '<div class="cy-note" id="cy-shape-msg" aria-live="polite"></div>'; }
function batch949HTML(){ return shapeHTML(); }

/* v950-v961 FIRST-WIN CLOCK — how many passes until the day's first win */
function firstWinClock(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&isFinite(r.ts);}).slice().reverse();
 if(log.length<6) return null;
 function dayKey(ts){ var d=new Date(ts); return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate(); }
 var days={},order=[];
 log.forEach(function(r){ var k=dayKey(r.ts); if(!days[k]){days[k]=[];order.push(k);} days[k].push(r); });
 if(order.length<3) return null;
 var waits=[],instant=0,winless=0,pending=null;
 order.forEach(function(k,idx){ var day=days[k],wi=-1;
  for(var i=0;i<day.length;i++) if(day[i].win){ wi=i; break; }
  if(wi<0){ winless++; if(idx===order.length-1) pending=day.length; }
  else { waits.push(wi+1); if(wi===0) instant++; } });
 if(!waits.length) return null;
 var avg=waits.reduce(function(x,y){return x+y;},0)/waits.length;
 var fastest=Math.min.apply(null,waits),slowest=Math.max.apply(null,waits);
 var verdict=instant>=Math.ceil(waits.length/2)?"🚦 Holeshot days — you win pass one more often than not ("+instant+" of "+waits.length+" winning days). The tree fears you.":
  avg>=3?"🐌 Slow ignition — first win takes "+avg.toFixed(1)+" passes on average. Bank a drill before pass one and shorten the clock.":
  "⏱️ Steady clock — first win lands around pass "+avg.toFixed(1)+". No drama, just a racer who finds it.";
 return {avg:avg,fastest:fastest,slowest:slowest,instant:instant,days:order.length,winDays:waits.length,winless:winless,pending:pending,verdict:verdict}; }
function firstWinText(){ var t=firstWinClock();
 if(!t) return "SPOOL CLUB FIRST-WIN CLOCK\nRace on 3+ days and your first-win clock appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FIRST-WIN CLOCK\nFirst win after "+t.avg.toFixed(1)+" passes on average · instant-win days "+t.instant+"/"+t.winDays+" · slowest start "+t.slowest+" passes\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function firstWinHTML(){ var t=firstWinClock(),body;
 if(!t) body='<div class="cy-note">Race on three or more different days and this card clocks how many passes your first win of the day takes.</div>';
 else body='<div class="cy-note">⏱️ First win after <b>'+t.avg.toFixed(1)+' passes</b> on average ('+t.winDays+' winning day(s) of '+t.days+')</div>'+
  '<div class="cy-note">🚦 Instant-win openers: <b>'+t.instant+'</b> · slowest first win: pass '+t.slowest+(t.winless?' · winless days: '+t.winless:'')+'</div>'+
  (t.pending?'<div class="cy-note">🔔 Today is still winless after '+t.pending+' pass(es) — the clock is ticking.</div>':'')+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: race days in your last 120 logged passes.</div>';
 return '<hr style="border-color:#ffd166;margin:14px 0"><div class="cy-h" style="color:#ffd166">⏱️ FIRST-WIN CLOCK</div>'+body+
 '<button type="button" id="cy-firstwin-copy">COPY FIRST-WIN CLOCK</button>'+
 '<button type="button" class="cy-go" id="cy-firstwin-race">🏁 BEAT THE CLOCK</button>'+
 '<div class="cy-note" id="cy-firstwin-msg" aria-live="polite"></div>'; }
function batch961HTML(){ return firstWinHTML(); }

/* v962-v973 SWITCH COST — does changing cars help or hurt the next pass */
function switchCost(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.car;}).slice().reverse();
 if(log.length<8) return null;
 var stay=[],swap=[];
 for(var i=1;i<log.length;i++) (log[i].car===log[i-1].car?stay:swap).push(log[i]);
 if(stay.length<3||swap.length<3) return null;
 function stats(a){ return {n:a.length,winPct:Math.round(100*a.filter(function(r){return r.win;}).length/a.length),
  avg:a.reduce(function(x,r){return x+r.et;},0)/a.length,
  best:Math.min.apply(null,a.map(function(r){return r.et;}))}; }
 var A=stats(stay),B=stats(swap),d=B.avg-A.avg;
 var verdict=d<=-0.1?"🔀 Fresh keys, fresh speed — the pass after a car switch runs "+Math.abs(d).toFixed(2)+"s quicker than staying put. Rotate with confidence.":
  d>=0.1?"🔑 Seat time pays — staying in the same car runs "+d.toFixed(2)+"s quicker than the pass after a switch. Give a car three passes before you judge it.":
  "⚖️ No switch tax ("+(d>=0?"+":"")+d.toFixed(2)+"s after a swap) — your right foot travels. Pick by matchup, not superstition.";
 return {stay:A,swap:B,delta:d,verdict:verdict,switches:swap.length}; }
function switchText(){ var t=switchCost();
 if(!t) return "SPOOL CLUB SWITCH COST\nLog 8+ passes with a few car switches and your switch tax appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SWITCH COST\nSame car again: "+t.stay.avg.toFixed(2)+"s avg · after a switch: "+t.swap.avg.toFixed(2)+"s avg ("+t.switches+" switches)\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function switchHTML(){ var t=switchCost(),body;
 if(!t) body='<div class="cy-note">Log eight or more passes and switch cars a few times — this card prices the pass right after a switch against staying in the same seat.</div>';
 else body='<div class="cy-note">🔑 Same car again: avg <b>'+t.stay.avg.toFixed(2)+'s</b> · best '+t.stay.best.toFixed(2)+'s · '+t.stay.winPct+'% wins ('+t.stay.n+')</div>'+
  '<div class="cy-note">🔀 First pass after a switch: avg <b>'+t.swap.avg.toFixed(2)+'s</b> · best '+t.swap.best.toFixed(2)+'s · '+t.swap.winPct+'% wins ('+t.swap.n+')</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: consecutive passes in your last 120 logged slips.</div>';
 return '<hr style="border-color:#7ee0ff;margin:14px 0"><div class="cy-h" style="color:#7ee0ff">🔀 SWITCH COST</div>'+body+
 '<button type="button" id="cy-switch-copy">COPY SWITCH COST</button>'+
 '<button type="button" class="cy-go" id="cy-switch-race">🏁 PICK YOUR SEAT</button>'+
 '<div class="cy-note" id="cy-switch-msg" aria-live="polite"></div>'; }
function batch973HTML(){ return switchHTML(); }

/* v974-v985 SESSION LENGTH — short strike days vs long grind days */
function sessionLength(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&isFinite(r.ts);}).slice().reverse();
 if(log.length<10) return null;
 function dayKey(ts){ var d=new Date(ts); return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate(); }
 var days={},order=[];
 log.forEach(function(r){ var k=dayKey(r.ts); if(!days[k]){days[k]=[];order.push(k);} days[k].push(r); });
 var shortDays=order.filter(function(k){return days[k].length<=2;});
 var longDays=order.filter(function(k){return days[k].length>=4;});
 if(shortDays.length<2||longDays.length<2) return null;
 function stats(keys){ var a=[]; keys.forEach(function(k){a=a.concat(days[k]);});
  return {days:keys.length,n:a.length,winPct:Math.round(100*a.filter(function(r){return r.win;}).length/a.length),
   avg:a.reduce(function(x,r){return x+r.et;},0)/a.length,
   best:Math.min.apply(null,a.map(function(r){return r.et;}))}; }
 var A=stats(shortDays),B=stats(longDays),d=B.avg-A.avg;
 var verdict=d<=-0.1?"🏁 Grind pays — your long days run "+Math.abs(d).toFixed(2)+"s quicker on average than short strike days. Settle in and stack passes.":
  d>=0.1?"⚡ Hit and run — short days run "+d.toFixed(2)+"s quicker than long grinds. Fresh focus is your weapon; know when to park it.":
  "🧱 Same racer, any session length ("+(d>=0?"+":"")+d.toFixed(2)+"s long vs short) — the clock does not care how long you stay.";
 return {short:A,long:B,delta:d,verdict:verdict}; }
function lengthText(){ var t=sessionLength();
 if(!t) return "SPOOL CLUB SESSION LENGTH\nMix short days and 4+ pass days and your session-length split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SESSION LENGTH\nShort days: "+t.short.avg.toFixed(2)+"s avg ("+t.short.days+" days) · long days: "+t.long.avg.toFixed(2)+"s avg ("+t.long.days+" days)\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function lengthHTML(){ var t=sessionLength(),body;
 if(!t) body='<div class="cy-note">Race a couple of short strike days and a couple of four-plus-pass grind days — this card tells you which session length makes you quicker.</div>';
 else body='<div class="cy-note">⚡ Short days (1–2 passes): avg <b>'+t.short.avg.toFixed(2)+'s</b> · best '+t.short.best.toFixed(2)+'s · '+t.short.winPct+'% wins ('+t.short.days+' days, '+t.short.n+' passes)</div>'+
  '<div class="cy-note">🏁 Long days (4+ passes): avg <b>'+t.long.avg.toFixed(2)+'s</b> · best '+t.long.best.toFixed(2)+'s · '+t.long.winPct+'% wins ('+t.long.days+' days, '+t.long.n+' passes)</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: race days in your last 120 logged passes; 3-pass days sit this one out.</div>';
 return '<hr style="border-color:#c792ff;margin:14px 0"><div class="cy-h" style="color:#c792ff">📏 SESSION LENGTH</div>'+body+
 '<button type="button" id="cy-length-copy">COPY SESSION LENGTH</button>'+
 '<button type="button" class="cy-go" id="cy-length-race">🏁 SET THE SESSION</button>'+
 '<div class="cy-note" id="cy-length-msg" aria-live="polite"></div>'; }
function batch985HTML(){ return lengthHTML(); }

/* v986-v997 MAIN WEAPON — your most-raced car vs everything else you drive */
function mainWeapon(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.car;});
 if(log.length<10) return null;
 var counts={}; log.forEach(function(r){counts[r.car]=(counts[r.car]||0)+1;});
 var main=null; Object.keys(counts).forEach(function(c){ if(!main||counts[c]>counts[main]) main=c; });
 var a=log.filter(function(r){return r.car===main;}), b=log.filter(function(r){return r.car!==main;});
 if(a.length<4||b.length<3) return null;
 function stats(x){ return {n:x.length,winPct:Math.round(100*x.filter(function(r){return r.win;}).length/x.length),
  avg:x.reduce(function(y,r){return y+r.et;},0)/x.length,
  best:Math.min.apply(null,x.map(function(r){return r.et;}))}; }
 var A=stats(a),B=stats(b),d=B.avg-A.avg,share=Math.round(100*a.length/log.length);
 var verdict=d>=0.1?"🗡️ Your main weapon earns it — "+main+" runs "+d.toFixed(2)+"s quicker on average than the rest of your garage. Seat time is paying.":
  d<=-0.1?"🧪 The field is quicker — your other cars average "+Math.abs(d).toFixed(2)+"s faster than "+main+". Loyalty is costing you; rotate the weapon.":
  "⚖️ Dead even — "+main+" and the rest of the garage run the same pace ("+(d>=0?"+":"")+d.toFixed(2)+"s). Pick by matchup, not habit.";
 return {main:main,share:share,a:A,b:B,delta:d,verdict:verdict}; }
function weaponText(){ var t=mainWeapon();
 if(!t) return "SPOOL CLUB MAIN WEAPON\nLog 10+ passes across a few cars and your main-weapon split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MAIN WEAPON\n"+t.main+" ("+t.share+"% of passes): "+t.a.avg.toFixed(2)+"s avg · rest of garage: "+t.b.avg.toFixed(2)+"s avg\n"+
  t.verdict+"\nRace me: spoolclubcars.com"; }
function weaponHTML(){ var t=mainWeapon(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes across a few cars — this card tells you if your most-raced car is really your fastest weapon.</div>';
 else body='<div class="cy-note">🗡️ Main weapon <b>'+esc(t.main)+'</b>: '+t.share+'% of your logged passes · avg <b>'+t.a.avg.toFixed(2)+'s</b> · best '+t.a.best.toFixed(2)+'s · '+t.a.winPct+'% wins ('+t.a.n+' passes)</div>'+
  '<div class="cy-note">🧰 Rest of garage: avg <b>'+t.b.avg.toFixed(2)+'s</b> · best '+t.b.best.toFixed(2)+'s · '+t.b.winPct+'% wins ('+t.b.n+' passes)</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#ff8fa3;margin:14px 0"><div class="cy-h" style="color:#ff8fa3">🗡️ MAIN WEAPON</div>'+body+
 '<button type="button" id="cy-weapon-copy">COPY MAIN WEAPON</button>'+
 '<button type="button" class="cy-go" id="cy-weapon-race">🏁 RUN THE WEAPON</button>'+
 '<div class="cy-note" id="cy-weapon-msg" aria-live="polite"></div>'; }
function batch997HTML(){ return weaponHTML(); }

/* v998-v1009 v1000 MILESTONE — one thousand upgrades deep, your numbers on the board */
function thousandClub(){ seedLifetime(); var L=S.life||{races:0,wins:0};
 var log=(S.passLog||[]).filter(function(r){return isFinite(r.et);});
 var cars={}; log.forEach(function(r){ if(r.car) cars[r.car]=1; });
 var toNext100=L.races?100-(L.races%100||100)+100-100:100; if(L.races&&L.races%100===0) toNext100=100;
 return {races:L.races||0,wins:L.wins||0,bestET:L.bestET||0,bestTrap:L.bestTrap||0,
  winPct:L.races?Math.round(100*L.wins/L.races):0,carsLogged:Object.keys(cars).length,toNext100:toNext100}; }
function thousandText(){ var t=thousandClub();
 return "SPOOL CLUB v1000 — ONE THOUSAND UPGRADES DEEP\nMy board: "+t.races+" lifetime races · "+t.wins+" wins ("+t.winPct+"%)"+
  (t.bestET?" · best "+t.bestET.toFixed(2)+"s":"")+(t.bestTrap?" · top trap "+Math.round(t.bestTrap)+" mph":"")+
  "\nSideways, loud, pink-slip heart. Race me: spoolclubcars.com"; }
function thousandHTML(){ var t=thousandClub();
 var body='<div class="cy-note">🏆 <b>ONE THOUSAND UPGRADES DEEP.</b> Sideways, loud, pink-slip heart — analyzed, improved, upgraded, a thousand times over. Still rolling.</div>'+
  (t.races?'<div class="cy-note">📋 Your board: <b>'+t.races+' lifetime races · '+t.wins+' wins ('+t.winPct+'%)</b>'+(t.bestET?' · best <b>'+t.bestET.toFixed(2)+'s</b>':'')+(t.bestTrap?' · top trap <b>'+Math.round(t.bestTrap)+' mph</b>':'')+' · '+t.carsLogged+' car'+(t.carsLogged===1?'':'s')+' in the recent log</div>'+
  '<div class="cy-note">🎯 Next hundred: <b>'+t.toNext100+' race'+(t.toNext100===1?'':'s')+'</b> to your next century mark. The loop does not stop at a thousand — neither do you.</div>'
  :'<div class="cy-note">📋 Your board is blank — first pass starts your thousand. Every legend here began with one slip.</div>');
 return '<hr style="border-color:#ffd23f;margin:14px 0"><div class="cy-h" style="color:#ffd23f">🏆 v1000 — ONE THOUSAND UPGRADES DEEP</div>'+body+
 '<button type="button" id="cy-thousand-copy">COPY THE MILESTONE</button>'+
 '<button type="button" class="cy-go" id="cy-thousand-race">🏁 RACE THE NEXT THOUSAND</button>'+
 '<div class="cy-note" id="cy-thousand-msg" aria-live="polite"></div>'; }
function batch1009HTML(){ return thousandHTML(); }

/* v1010-v1021 FRONTIER PASSES — slips no other slip beats on both ET and trap */
function frontierPasses(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&isFinite(r.mph)&&r.mph>0;});
 if(log.length<6) return null;
 var front=log.filter(function(r,i){ return !log.some(function(o,j){ return j!==i&&o.et<=r.et&&o.mph>=r.mph&&(o.et<r.et||o.mph>r.mph); }); });
 front.sort(function(a,b){return a.et-b.et;});
 var quick=front[0], trap=front.slice().sort(function(a,b){return b.mph-a.mph;})[0];
 var wins=front.filter(function(r){return r.win;}).length;
 var verdict=front.length===1?"👑 One slip rules them all — "+(quick.car||"your car")+" owns both your quickest ET and top trap territory. Beat that slip and the whole board moves.":
  front.length<=3?"🎯 Tight frontier — only "+front.length+" slips can't be beaten on both clocks. Your best work is concentrated; chase those exact setups.":
  "🌐 Wide frontier — "+front.length+" different slips each own a corner of ET-vs-trap. Lots of ways you're fast; pick one and sharpen it.";
 return {n:log.length,front:front,quick:quick,trap:trap,wins:wins,verdict:verdict}; }
function frontierText(){ var t=frontierPasses();
 if(!t) return "SPOOL CLUB FRONTIER PASSES\nLog 6+ passes with trap speeds and your unbeatable slips appear.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FRONTIER PASSES\n"+t.front.length+" of "+t.n+" slips can't be beaten on both ET and trap. Quickest: "+t.quick.et.toFixed(2)+"s · top trap "+Math.round(t.trap.mph)+" mph\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function frontierHTML(){ var t=frontierPasses(),body;
 if(!t) body='<div class="cy-note">Log six-plus passes with trap speeds — this card finds the slips no other slip beats on both ET and mph at once.</div>';
 else body='<div class="cy-note">🌐 <b>'+t.front.length+' frontier slip'+(t.front.length===1?'':'s')+'</b> of '+t.n+' logged ('+t.wins+' won) — nothing you have run beats them on both clocks.</div>'+
  '<div class="cy-note">⚡ Quickest corner: <b>'+t.quick.et.toFixed(2)+'s @ '+Math.round(t.quick.mph)+' mph</b>'+(t.quick.car?' — '+esc(t.quick.car):'')+'</div>'+
  '<div class="cy-note">🚀 Trap corner: <b>'+t.trap.et.toFixed(2)+'s @ '+Math.round(t.trap.mph)+' mph</b>'+(t.trap.car?' — '+esc(t.trap.car):'')+'</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">🌐 FRONTIER PASSES</div>'+body+
 '<button type="button" id="cy-frontier-copy">COPY FRONTIER PASSES</button>'+
 '<button type="button" class="cy-go" id="cy-frontier-race">🏁 PUSH THE FRONTIER</button>'+
 '<div class="cy-note" id="cy-frontier-msg" aria-live="polite"></div>'; }
function batch1021HTML(){ return frontierHTML(); }

/* v1022-v1033 MPH PER SECOND — trap speed earned per second of ET */
function mphPerSecond(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0;});
 if(log.length<6) return null;
 log=log.map(function(r){ return {et:r.et,mph:r.mph,win:r.win,car:r.car,_mps:r.mph/r.et}; });
 var best=log.slice().sort(function(a,b){return b._mps-a._mps;})[0];
 function avg(a){ return a.length?a.reduce(function(x,r){return x+r._mps;},0)/a.length:0; }
 var wins=log.filter(function(r){return r.win;}),losses=log.filter(function(r){return !r.win;});
 var wa=avg(wins),la=avg(losses),d=wa-la,all=avg(log);
 var verdict=!wins.length||!losses.length?"🧪 All one result so far — log wins and losses and this card prices how much speed-per-second your wins actually need.":
  d>=0.15?"🚀 Speed pays — your wins earn "+d.toFixed(2)+" more mph per second than your losses. When the trap climbs, the slip follows.":
  d<=-0.15?"🧱 Wins without the mph — your losses actually earn "+Math.abs(d).toFixed(2)+" more mph per second. You win on the front half; protect the launch.":
  "⚖️ Same speed either way ("+(d>=0?"+":"")+d.toFixed(2)+" mph/s wins vs losses) — the tree and the shifts are deciding your races, not top-end.";
 return {n:log.length,best:best,all:all,wa:wa,la:la,wins:wins.length,losses:losses.length,delta:d,verdict:verdict}; }
function mpsText(){ var t=mphPerSecond();
 if(!t) return "SPOOL CLUB MPH PER SECOND\nLog 6+ passes with trap speeds and your speed-per-second index appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MPH PER SECOND\nBest: "+t.best._mps.toFixed(2)+" mph/s ("+t.best.et.toFixed(2)+"s @ "+Math.round(t.best.mph)+" mph) · average "+t.all.toFixed(2)+"\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function mpsHTML(){ var t=mphPerSecond(),body;
 if(!t) body='<div class="cy-note">Log six-plus passes with trap speeds — this card measures how much mph you earn for every second on the clock.</div>';
 else body='<div class="cy-note">🚀 Best index: <b>'+t.best._mps.toFixed(2)+' mph per second</b> — '+t.best.et.toFixed(2)+'s @ '+Math.round(t.best.mph)+' mph'+(t.best.car?' in '+esc(t.best.car):'')+'</div>'+
  '<div class="cy-note">📊 Average '+t.all.toFixed(2)+' mph/s across '+t.n+' slips'+(t.wins&&t.losses?' · wins '+t.wa.toFixed(2)+' vs losses '+t.la.toFixed(2):'')+'</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#82b1ff;margin:14px 0"><div class="cy-h" style="color:#82b1ff">🚀 MPH PER SECOND</div>'+body+
 '<button type="button" id="cy-mps-copy">COPY MPH PER SECOND</button>'+
 '<button type="button" class="cy-go" id="cy-mps-race">🏁 EARN THE MPH</button>'+
 '<div class="cy-note" id="cy-mps-msg" aria-live="polite"></div>'; }
function batch1033HTML(){ return mpsHTML(); }

/* v1034-v1045 SPEED TELLS — does trap speed actually predict your ET? */
function speedTells(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0;});
 if(log.length<6) return null;
 var n=log.length,me=log.reduce(function(a,r){return a+r.et;},0)/n,mm=log.reduce(function(a,r){return a+r.mph;},0)/n;
 var cov=0,ve=0,vm=0; log.forEach(function(r){ cov+=(r.et-me)*(r.mph-mm); ve+=(r.et-me)*(r.et-me); vm+=(r.mph-mm)*(r.mph-mm); });
 if(ve<=0||vm<=0) return null;
 var corr=cov/Math.sqrt(ve*vm), slope=cov/vm; /* seconds per mph */
 var fast=log.slice().sort(function(a,b){return b.mph-a.mph;})[0];
 var verdict=corr<=-0.7?"🔮 Speed tells the truth — correlation "+corr.toFixed(2)+". When your trap climbs, your ET drops with it. Chase mph and the slip obeys.":
  corr<=-0.35?"📈 Speed mostly tells — correlation "+corr.toFixed(2)+". Trap speed explains a real share of your ET, but launch and shifts still move the rest.":
  corr<0.35?"🎲 Speed is not telling — correlation "+corr.toFixed(2)+". Your ET is being decided somewhere else: tree, launch, shifts. Fix the front half first.":
  "⚠️ Backwards book — correlation +"+corr.toFixed(2)+". Your fastest traps are landing on slower slips; big mph is arriving too late to pay.";
 return {n:n,corr:corr,slope:slope,fast:fast,verdict:verdict}; }
function speedTellsText(){ var t=speedTells();
 if(!t) return "SPOOL CLUB SPEED TELLS\nLog 6+ passes with trap speeds and the correlation appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SPEED TELLS\nTrap-vs-ET correlation "+t.corr.toFixed(2)+" across "+t.n+" slips · "+Math.abs(t.slope).toFixed(3)+"s per mph\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function speedTellsHTML(){ var t=speedTells(),body;
 if(!t) body='<div class="cy-note">Log six-plus passes with trap speeds — this card checks whether your mph actually predicts your ET, or whether the race is decided elsewhere.</div>';
 else body='<div class="cy-note">🔮 Trap-vs-ET correlation: <b>'+t.corr.toFixed(2)+'</b> across '+t.n+' slips — each extra mph is worth about <b>'+Math.abs(t.slope).toFixed(3)+'s</b> on your book.</div>'+
  '<div class="cy-note">🚀 Fastest trap on file: <b>'+Math.round(t.fast.mph)+' mph</b> on a '+t.fast.et.toFixed(2)+'s slip'+(t.fast.car?' in '+esc(t.fast.car):'')+'.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#b388ff;margin:14px 0"><div class="cy-h" style="color:#b388ff">🔮 SPEED TELLS</div>'+body+
 '<button type="button" id="cy-speedtells-copy">COPY SPEED TELLS</button>'+
 '<button type="button" class="cy-go" id="cy-speedtells-race">🏁 MAKE SPEED TELL</button>'+
 '<div class="cy-note" id="cy-speedtells-msg" aria-live="polite"></div>'; }
function batch1045HTML(){ return speedTellsHTML(); }

/* v1046-v1057 GARAGE MIX — effective cars and rivals by entropy, not raw counts */
function garageMix(){ var log=S.passLog||[];
 if(log.length<6) return null;
 function mix(key){ var c={},n=0; log.forEach(function(r){ if(r[key]){ c[r[key]]=(c[r[key]]||0)+1; n++; } });
  var names=Object.keys(c); if(!n||!names.length) return null;
  var h=0; names.forEach(function(k){ var q=c[k]/n; h-=q*Math.log(q); });
  var top=names.slice().sort(function(a,b){return c[b]-c[a];})[0];
  return {n:n,raw:names.length,eff:Math.exp(h),top:top,topShare:c[top]/n,topN:c[top]}; }
 var cars=mix("car"),rivals=mix("rival");
 if(!cars&&!rivals) return null;
 var verdict=cars&&cars.eff>=4?"🌈 Real rotation — your log behaves like "+cars.eff.toFixed(1)+" equally-used cars. Variety is keeping every matchup fresh.":
  cars&&cars.topShare>=0.6?"🎯 One-car book — "+cars.top+" owns "+Math.round(cars.topShare*100)+"% of your slips. Deep seat time, but rivals only have to solve one car.":
  "⚖️ Balanced book — no single car owns your log, and the rotation is wide enough to stay unpredictable.";
 return {n:log.length,cars:cars,rivals:rivals,verdict:verdict}; }
function garageMixText(){ var t=garageMix();
 if(!t) return "SPOOL CLUB GARAGE MIX\nLog 6+ passes and your effective garage appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB GARAGE MIX\n"+(t.cars?"Effective cars "+t.cars.eff.toFixed(1)+" of "+t.cars.raw+" logged · top "+t.cars.top+" "+Math.round(t.cars.topShare*100)+"%\n":"")+(t.rivals?"Effective rivals "+t.rivals.eff.toFixed(1)+" of "+t.rivals.raw+"\n":"")+t.verdict+"\nRace me: spoolclubcars.com"; }
function garageMixHTML(){ var t=garageMix(),body;
 if(!t) body='<div class="cy-note">Log six-plus passes — this card measures your real rotation: how many cars your log effectively uses, not just how many names appear.</div>';
 else body=(t.cars?'<div class="cy-note">🏎️ Effective garage: <b>'+t.cars.eff.toFixed(1)+' cars</b> out of '+t.cars.raw+' logged — top seat <b>'+esc(t.cars.top)+'</b> at '+Math.round(t.cars.topShare*100)+'% ('+t.cars.topN+' of '+t.cars.n+' slips).</div>':'')+
  (t.rivals?'<div class="cy-note">⚔️ Effective rivals: <b>'+t.rivals.eff.toFixed(1)+'</b> out of '+t.rivals.raw+' faced — most-run <b>'+esc(t.rivals.top)+'</b> at '+Math.round(t.rivals.topShare*100)+'%.</div>':'')+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#ff8a65;margin:14px 0"><div class="cy-h" style="color:#ff8a65">🌈 GARAGE MIX</div>'+body+
 '<button type="button" id="cy-gmix-copy">COPY GARAGE MIX</button>'+
 '<button type="button" class="cy-go" id="cy-gmix-race">🏁 MIX THE GARAGE</button>'+
 '<div class="cy-note" id="cy-gmix-msg" aria-live="polite"></div>'; }
function batch1057HTML(){ return garageMixHTML(); }

/* v1058-v1069 OUTLIER AUDIT — the freak slips: how much of your book is real, how much is lightning */
function outlierAudit(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;});
 if(log.length<8) return null;
 var n=log.length,mean=log.reduce(function(a,r){return a+r.et;},0)/n;
 var sd=Math.sqrt(log.reduce(function(a,r){return a+(r.et-mean)*(r.et-mean);},0)/n);
 if(sd<=0) return null;
 var freaks=log.filter(function(r){return Math.abs(r.et-mean)>=1.5*sd;});
 var fast=log.slice().sort(function(a,b){return a.et-b.et;})[0];
 var slow=log.slice().sort(function(a,b){return b.et-a.et;})[0];
 var fastZ=(mean-fast.et)/sd, share=freaks.length/n;
 var verdict=!freaks.length?"\u{1F9F1} Clean book — not one slip sits 1.5\u03C3 from your average. What you run is what you are; bracket racers dream of this.":
  share>=0.25?"\u{1F32A}\uFE0F Wild book — "+Math.round(share*100)+"% of your slips are freaks. The speed is in there, but so is the chaos; tighten the routine before chasing PBs.":
  fastZ>=1.5?"\u26A1 Freak PB — your best slip sits "+fastZ.toFixed(1)+"\u03C3 under your average. Lightning struck once; now back it up so it counts as pace, not weather.":
  "\u{1F39B}\uFE0F Controlled chaos — "+freaks.length+" freak slip"+(freaks.length===1?"":"s")+" in "+n+", but your best is honest pace. Keep the routine, trim the tails.";
 return {n:n,mean:mean,sd:sd,freaks:freaks.length,share:share,fast:fast,slow:slow,fastZ:fastZ,verdict:verdict}; }
function outlierText(){ var t=outlierAudit();
 if(!t) return "SPOOL CLUB OUTLIER AUDIT\nLog 8+ passes and your freak slips get audited.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB OUTLIER AUDIT\n"+t.freaks+" freak slips of "+t.n+" ("+Math.round(t.share*100)+"%) \u00B7 avg "+t.mean.toFixed(2)+"s \u00B1"+t.sd.toFixed(2)+"\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function outlierHTML(){ var t=outlierAudit(),body;
 if(!t) body='<div class="cy-note">Log eight-plus passes — this card audits the freak slips: how much of your book is repeatable pace and how much is lightning.</div>';
 else body='<div class="cy-note">\u{1F50D} <b>'+t.freaks+' freak slip'+(t.freaks===1?'':'s')+'</b> of '+t.n+' logged ('+Math.round(t.share*100)+'%) — average '+t.mean.toFixed(2)+'s \u00B1'+t.sd.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u26A1 Fastest: <b>'+t.fast.et.toFixed(2)+'s</b> ('+t.fastZ.toFixed(1)+'\u03C3 under average)'+(t.fast.car?' in '+esc(t.fast.car):'')+' \u00B7 slowest '+t.slow.et.toFixed(2)+'s'+(t.slow.car?' in '+esc(t.slow.car):'')+'.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{1F50D} OUTLIER AUDIT</div>'+body+
 '<button type="button" id="cy-outlier-copy">COPY OUTLIER AUDIT</button>'+
 '<button type="button" class="cy-go" id="cy-outlier-race">\u{1F3C1} BACK UP THE FREAK</button>'+
 '<div class="cy-note" id="cy-outlier-msg" aria-live="polite"></div>'; }
function batch1069HTML(){ return outlierHTML(); }

/* v1070-v1081 TRAP CONVERSION — when the mph shows up, do the wins follow */
function trapConversion(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.mph)&&r.mph>0;});
 if(log.length<9) return null;
 var sorted=log.slice().sort(function(a,b){return b.mph-a.mph;});
 var k=Math.floor(sorted.length/3), top=sorted.slice(0,k), bot=sorted.slice(sorted.length-k);
 function side(a){ var w=a.filter(function(r){return r.win;}).length;
  return {n:a.length,wins:w,winPct:a.length?w/a.length*100:0,avgMph:a.reduce(function(x,r){return x+r.mph;},0)/a.length}; }
 var t=side(top),b=side(bot),d=t.winPct-b.winPct;
 var verdict=d>=25?"\u{1F680} Mph converts — your fastest-third traps win "+Math.round(d)+" points more often than your slowest third. Feed the top end and the wins follow.":
  d<=-25?"\u{1F9F1} Backwards conversion — your slowest-third traps win "+Math.round(-d)+" points MORE than your fastest. Big mph is arriving on losing slips; win the front half first.":
  "\u2696\uFE0F Mph is not deciding — fastest third "+Math.round(t.winPct)+"% wins vs slowest third "+Math.round(b.winPct)+"%. The tree and the launch are your conversion rate, not the trap.";
 return {n:log.length,k:k,top:t,bot:b,delta:d,verdict:verdict}; }
function trapConvText(){ var t=trapConversion();
 if(!t) return "SPOOL CLUB TRAP CONVERSION\nLog 9+ passes with trap speeds and your conversion rate appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP CONVERSION\nFastest-third traps "+Math.round(t.top.winPct)+"% wins (avg "+Math.round(t.top.avgMph)+" mph) vs slowest-third "+Math.round(t.bot.winPct)+"% (avg "+Math.round(t.bot.avgMph)+" mph)\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapConvHTML(){ var t=trapConversion(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with trap speeds — this card checks whether your fastest traps actually convert into wins.</div>';
 else body='<div class="cy-note">\u{1F680} Fastest-third traps (avg '+Math.round(t.top.avgMph)+' mph): <b>'+Math.round(t.top.winPct)+'% wins</b> ('+t.top.wins+' of '+t.top.n+').</div>'+
  '<div class="cy-note">\u{1F422} Slowest-third traps (avg '+Math.round(t.bot.avgMph)+' mph): <b>'+Math.round(t.bot.winPct)+'% wins</b> ('+t.bot.wins+' of '+t.bot.n+') \u00B7 conversion gap '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F3AF} TRAP CONVERSION</div>'+body+
 '<button type="button" id="cy-trapconv-copy">COPY TRAP CONVERSION</button>'+
 '<button type="button" class="cy-go" id="cy-trapconv-race">\u{1F3C1} CONVERT THE MPH</button>'+
 '<div class="cy-note" id="cy-trapconv-msg" aria-live="polite"></div>'; }
function batch1081HTML(){ return trapConvHTML(); }

/* v1082-v1093 RHYTHM CHECK — does a quick pass predict the next one, or is every slip a coin flip */
function rhythmCheck(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 if(log.length<10) return null;
 var n=log.length,mean=log.reduce(function(a,r){return a+r.et;},0)/n;
 var num=0,den=0; for(var i=0;i<n;i++){ var d=log[i].et-mean; den+=d*d; if(i>0) num+=d*(log[i-1].et-mean); }
 if(den<=0) return null;
 var lag1=num/den;
 var afterQuick=[],afterSlow=[];
 for(var j=1;j<n;j++){ (log[j-1].et<mean?afterQuick:afterSlow).push(log[j]); }
 function side(a){ return {n:a.length,avgEt:a.length?a.reduce(function(x,r){return x+r.et;},0)/a.length:0,winPct:a.length?a.filter(function(r){return r.win;}).length/a.length*100:0}; }
 var q=side(afterQuick),s=side(afterSlow);
 var verdict=lag1>=0.35?"\u{1F3B5} Real rhythm — a quick slip predicts the next one (lag-1 r="+lag1.toFixed(2)+"). When you find the groove, stay in the seat and milk it.":
  lag1<=-0.35?"\u{1F500} Alternating book — quick slips tend to be followed by slow ones (r="+lag1.toFixed(2)+"). Guard the pass after a hero run; that is where you give it back.":
  "\u{1FA99} Coin-flip book — last slip tells you almost nothing about the next (r="+lag1.toFixed(2)+"). Every pass stands alone; win the routine, not the streak.";
 return {n:n,mean:mean,lag1:lag1,q:q,s:s,verdict:verdict}; }
function rhythmText(){ var t=rhythmCheck();
 if(!t) return "SPOOL CLUB RHYTHM CHECK\nLog 10+ passes and your rhythm gets measured.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RHYTHM CHECK\nLag-1 ET correlation r="+t.lag1.toFixed(2)+" over "+t.n+" slips \u00B7 after a quicker-than-average pass: "+t.q.avgEt.toFixed(2)+"s avg, "+Math.round(t.q.winPct)+"% wins\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rhythmHTML(){ var t=rhythmCheck(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes — this card measures whether a quick slip predicts the next one, or every pass is a coin flip.</div>';
 else body='<div class="cy-note">\u{1F3B5} Lag-1 ET correlation: <b>r='+t.lag1.toFixed(2)+'</b> across '+t.n+' slips (average '+t.mean.toFixed(2)+'s).</div>'+
  '<div class="cy-note">After a quicker-than-average pass: next slip averages <b>'+t.q.avgEt.toFixed(2)+'s</b>, '+Math.round(t.q.winPct)+'% wins ('+t.q.n+'). After a slower one: <b>'+t.s.avgEt.toFixed(2)+'s</b>, '+Math.round(t.s.winPct)+'% wins ('+t.s.n+').</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in run order.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F3B5} RHYTHM CHECK</div>'+body+
 '<button type="button" id="cy-rhythm-copy">COPY RHYTHM CHECK</button>'+
 '<button type="button" class="cy-go" id="cy-rhythm-race">\u{1F3C1} FIND THE GROOVE</button>'+
 '<div class="cy-note" id="cy-rhythm-msg" aria-live="polite"></div>'; }
function batch1093HTML(){ return rhythmHTML(); }

/* v1094-v1105 HEADROOM BOARD — which of your cars has the most untapped pace hiding in its own slips */
function headroomBoard(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car;});
 var by={}; log.forEach(function(r){ (by[r.car]=by[r.car]||[]).push(r); });
 var cars=Object.keys(by).filter(function(c){return by[c].length>=2;}).map(function(c){
  var a=by[c],avg=a.reduce(function(x,r){return x+r.et;},0)/a.length;
  var best=Math.min.apply(null,a.map(function(r){return r.et;}));
  var wins=a.filter(function(r){return r.win;}).length;
  return {car:c,n:a.length,avg:avg,best:best,head:avg-best,winPct:wins/a.length*100}; })
  .sort(function(a,b){return b.head-a.head;});
 if(!cars.length) return null;
 var top=cars[0];
 var verdict=top.head>=0.4?"\u{1F680} Untapped pace — "+top.car+" has shown "+top.best.toFixed(2)+"s but averages "+top.avg.toFixed(2)+"s. That "+top.head.toFixed(2)+"s of headroom is already in the car; go collect it.":
  top.head<=0.1?"\u{1F9F1} No headroom anywhere — every logged car runs within a tenth of its best on average. You are extracting what the garage has; new pace means new machinery or new rivals.":
  "\u2696\uFE0F Modest headroom — "+top.car+" leads with "+top.head.toFixed(2)+"s between its average and its best. Small bites, taken consistently, are the whole game here.";
 return {cars:cars.slice(0,5),top:top,verdict:verdict}; }
function headroomText(){ var t=headroomBoard();
 if(!t) return "SPOOL CLUB HEADROOM BOARD\nLog 2+ passes in a car and its untapped pace appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HEADROOM BOARD\nMost headroom: "+t.top.car+" \u00B7 best "+t.top.best.toFixed(2)+"s vs avg "+t.top.avg.toFixed(2)+"s ("+t.top.head.toFixed(2)+"s untapped, "+t.top.n+" slips)\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function headroomHTML(){ var t=headroomBoard(),body;
 if(!t) body='<div class="cy-note">Log two-plus passes in any car — this board ranks your garage by untapped pace: the gap between each car\u2019s average slip and its best.</div>';
 else body=t.cars.map(function(c){ return '<div class="cy-note">\u{1F3CE}\uFE0F <b>'+esc(c.car)+'</b> — best '+c.best.toFixed(2)+'s, avg '+c.avg.toFixed(2)+'s, <b>'+c.head.toFixed(2)+'s headroom</b> ('+c.n+' slips, '+Math.round(c.winPct)+'% wins).</div>'; }).join('')+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, cars with 2+ slips.</div>';
 return '<hr style="border-color:#ff4081;margin:14px 0"><div class="cy-h" style="color:#ff4081">\u{1F4C8} HEADROOM BOARD</div>'+body+
 '<button type="button" id="cy-headroom-copy">COPY HEADROOM BOARD</button>'+
 '<button type="button" class="cy-go" id="cy-headroom-race">\u{1F3C1} COLLECT THE HEADROOM</button>'+
 '<div class="cy-note" id="cy-headroom-msg" aria-live="polite"></div>'; }
function batch1105HTML(){ return headroomHTML(); }

/* v1106-v1117 WIN TAX — what does a win actually cost you in ET: are your wins your quick slips, or gifted slow ones */
function winTax(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;});
 var w=log.filter(function(r){return r.win;}),l=log.filter(function(r){return !r.win;});
 if(w.length<3||l.length<3) return null;
 function side(a){ return {n:a.length,avg:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;})),
  avgMph:a.filter(function(r){return r.mph>0;}).length?a.reduce(function(x,r){return x+(r.mph||0);},0)/a.filter(function(r){return r.mph>0;}).length:0}; }
 var W=side(w),L=side(l),tax=L.avg-W.avg;
 var verdict=tax>=0.3?"\u{1F3C6} Wins are earned quick — your winning slips average "+tax.toFixed(2)+"s quicker than your losses. Pace is your win condition; protect the routine that makes it.":
  tax<=-0.15?"\u{1F381} Gifted wins — your wins average "+(-tax).toFixed(2)+"s SLOWER than your losses. You are losing your quick slips and winning slow ones; the tree and the matchup are taxing your best pace.":
  "\u2696\uFE0F No win tax — wins and losses average within "+Math.abs(tax).toFixed(2)+"s of each other. Your ET is not deciding these; reaction and rival are.";
 return {W:W,L:L,tax:tax,verdict:verdict}; }
function winTaxText(){ var t=winTax();
 if(!t) return "SPOOL CLUB WIN TAX\nLog 3+ wins and 3+ losses and your win tax appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WIN TAX\nWins avg "+t.W.avg.toFixed(2)+"s ("+t.W.n+") vs losses avg "+t.L.avg.toFixed(2)+"s ("+t.L.n+") \u00B7 tax "+t.tax.toFixed(2)+"s\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function winTaxHTML(){ var t=winTax(),body;
 if(!t) body='<div class="cy-note">Log three-plus wins and three-plus losses — this card measures what a win costs you: are your wins your quick slips, or slow ones the rival handed you?</div>';
 else body='<div class="cy-note">\u{1F3C6} Winning slips: avg <b>'+t.W.avg.toFixed(2)+'s</b>, best '+t.W.best.toFixed(2)+'s ('+t.W.n+' wins'+(t.W.avgMph?', avg '+Math.round(t.W.avgMph)+' mph':'')+').</div>'+
  '<div class="cy-note">\u{1F4C9} Losing slips: avg <b>'+t.L.avg.toFixed(2)+'s</b>, best '+t.L.best.toFixed(2)+'s ('+t.L.n+' losses'+(t.L.avgMph?', avg '+Math.round(t.L.avgMph)+' mph':'')+') \u00B7 win tax <b>'+t.tax.toFixed(2)+'s</b>.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#ffd740;margin:14px 0"><div class="cy-h" style="color:#ffd740">\u{1F9FE} WIN TAX</div>'+body+
 '<button type="button" id="cy-wintax-copy">COPY WIN TAX</button>'+
 '<button type="button" class="cy-go" id="cy-wintax-race">\u{1F3C1} EARN THE WIN</button>'+
 '<div class="cy-note" id="cy-wintax-msg" aria-live="polite"></div>'; }
function batch1117HTML(){ return winTaxHTML(); }

/* v1118-v1129 FIELD SPLIT — your most-faced rival vs the rest of the field: is one name taxing your whole book */
function fieldSplit(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival;});
 var by={}; log.forEach(function(r){ (by[r.rival]=by[r.rival]||[]).push(r); });
 var names=Object.keys(by).sort(function(a,b){return by[b].length-by[a].length;});
 if(!names.length||by[names[0]].length<3) return null;
 var top=names[0],vs=by[top],field=log.filter(function(r){return r.rival!==top;});
 if(field.length<3) return null;
 function side(a){ var w=a.filter(function(r){return r.win;}).length;
  return {n:a.length,wins:w,winPct:w/a.length*100,avg:a.reduce(function(x,r){return x+r.et;},0)/a.length}; }
 var V=side(vs),F=side(field),d=F.winPct-V.winPct;
 var verdict=d>=25?"\u{1F9F1} One name taxes you — "+Math.round(V.winPct)+"% wins vs "+top+" but "+Math.round(F.winPct)+"% against the field. That matchup is the leak; change the car or the dial for that one rival.":
  d<=-25?"\u{1F451} You own your regular — "+Math.round(V.winPct)+"% wins vs "+top+", better than your "+Math.round(F.winPct)+"% against the field. Familiarity is your weapon; keep running it back.":
  "\u2696\uFE0F No single tax — "+Math.round(V.winPct)+"% vs "+top+" and "+Math.round(F.winPct)+"% vs the field. Your book is decided by pace, not by one name.";
 return {top:top,V:V,F:F,delta:d,verdict:verdict}; }
function fieldText(){ var t=fieldSplit();
 if(!t) return "SPOOL CLUB FIELD SPLIT\nFace one rival 3+ times (and the field 3+) and your split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FIELD SPLIT\nVs "+t.top+": "+Math.round(t.V.winPct)+"% wins ("+t.V.wins+" of "+t.V.n+", avg "+t.V.avg.toFixed(2)+"s) \u00B7 vs field: "+Math.round(t.F.winPct)+"% ("+t.F.wins+" of "+t.F.n+", avg "+t.F.avg.toFixed(2)+"s)\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fieldHTML(){ var t=fieldSplit(),body;
 if(!t) body='<div class="cy-note">Face one rival three-plus times, with three-plus passes against everyone else — this card checks whether one name is taxing your whole book.</div>';
 else body='<div class="cy-note">\u{1F3AF} Vs <b>'+esc(t.top)+'</b> (your most-faced rival): <b>'+Math.round(t.V.winPct)+'% wins</b> ('+t.V.wins+' of '+t.V.n+'), avg '+t.V.avg.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F465} Vs the field: <b>'+Math.round(t.F.winPct)+'% wins</b> ('+t.F.wins+' of '+t.F.n+'), avg '+t.F.avg.toFixed(2)+'s \u00B7 split '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#b388ff;margin:14px 0"><div class="cy-h" style="color:#b388ff">\u{1F465} FIELD SPLIT</div>'+body+
 '<button type="button" id="cy-field-copy">COPY FIELD SPLIT</button>'+
 '<button type="button" class="cy-go" id="cy-field-race">\u{1F3C1} RUN THE FIELD</button>'+
 '<div class="cy-note" id="cy-field-msg" aria-live="polite"></div>'; }
function batch1129HTML(){ return fieldHTML(); }

/* v1130-v1141 SECOND-CAR EDGE — is your backup car secretly sharper than your main weapon */
function secondCarEdge(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car;});
 var by={}; log.forEach(function(r){(by[r.car]=by[r.car]||[]).push(r);});
 var cars=Object.keys(by).filter(function(c){return by[c].length>=2;}).map(function(c){var a=by[c],w=a.filter(function(r){return r.win;}).length;
  return {car:c,n:a.length,avg:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;})),winPct:w/a.length*100};})
  .sort(function(a,b){return b.n-a.n||a.avg-b.avg;});
 if(cars.length<2) return null;
 var main=cars[0],second=cars[1],d=second.winPct-main.winPct,et=main.avg-second.avg;
 var verdict=d>=20&&et>0?"\u{1F525} Your second car is the sharper weapon — it wins "+Math.round(d)+" points more often and averages "+et.toFixed(2)+"s quicker than your main. Promote it for a night and see if the book follows.":
  d<=-20?"\u{1F451} Main weapon earns the seat — it wins "+Math.round(-d)+" points more often than your second car. Keep the backup for variety, not for the money races.":
  "\u2696\uFE0F Dead-even garage — your top two cars win within "+Math.abs(Math.round(d))+" points of each other. Pick by matchup, not habit.";
 return {main:main,second:second,delta:d,etDelta:et,verdict:verdict}; }
function secondCarText(){ var t=secondCarEdge();
 if(!t) return "SPOOL CLUB SECOND-CAR EDGE\nLog 2+ passes in two cars and the edge appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SECOND-CAR EDGE\nMain: "+t.main.car+" "+Math.round(t.main.winPct)+"% wins, avg "+t.main.avg.toFixed(2)+"s ("+t.main.n+") \u00B7 Second: "+t.second.car+" "+Math.round(t.second.winPct)+"% wins, avg "+t.second.avg.toFixed(2)+"s ("+t.second.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function secondCarHTML(){ var t=secondCarEdge(),body;
 if(!t) body='<div class="cy-note">Log two-plus passes in two different cars — this card checks whether your backup is secretly sharper than your main weapon.</div>';
 else body='<div class="cy-note">\u{1F451} Main: <b>'+esc(t.main.car)+'</b> — '+Math.round(t.main.winPct)+'% wins, avg '+t.main.avg.toFixed(2)+'s, best '+t.main.best.toFixed(2)+'s ('+t.main.n+' slips).</div>'+
  '<div class="cy-note">\u{1F525} Second: <b>'+esc(t.second.car)+'</b> — '+Math.round(t.second.winPct)+'% wins, avg '+t.second.avg.toFixed(2)+'s, best '+t.second.best.toFixed(2)+'s ('+t.second.n+' slips) \u00B7 edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, cars with 2+ slips, ranked by passes.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F525} SECOND-CAR EDGE</div>'+body+
 '<button type="button" id="cy-secondcar-copy">COPY SECOND-CAR EDGE</button>'+
 '<button type="button" class="cy-go" id="cy-secondcar-race">\u{1F3C1} RUN THE BACKUP</button>'+
 '<div class="cy-note" id="cy-secondcar-msg" aria-live="polite"></div>'; }
function batch1141HTML(){ return secondCarHTML(); }

/* v1142-v1153 CLOSING KICK — when your trap speed beats your own median, do the wins follow */
function closingKick(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.mph>0;});
 if(log.length<8) return null;
 var mphs=log.map(function(r){return r.mph;}).sort(function(a,b){return a-b;});
 var med=mphs.length%2?mphs[(mphs.length-1)/2]:(mphs[mphs.length/2-1]+mphs[mphs.length/2])/2;
 var hi=log.filter(function(r){return r.mph>med;}),lo=log.filter(function(r){return r.mph<=med;});
 if(hi.length<3||lo.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgMph:a.reduce(function(x,r){return x+r.mph;},0)/a.length,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length};}
 var H=side(hi),L=side(lo),d=H.winPct-L.winPct;
 var verdict=d>=20?"\u{1F680} Closing kick is real — above your median trap ("+Math.round(med)+" mph) you win "+Math.round(H.winPct)+"%, vs "+Math.round(L.winPct)+"% below it. Feed the top end: clean shifts late, nitrous timed for the stripe.":
  d<=-20?"\u{1F9F1} Big mph, empty hands — your above-median traps win LESS ("+Math.round(H.winPct)+"% vs "+Math.round(L.winPct)+"%). The top end is showing up on losing slips; the launch and tree are where your races die.":
  "\u2696\uFE0F No closing kick either way — "+Math.round(H.winPct)+"% wins above your median trap, "+Math.round(L.winPct)+"% below. Your stripe speed is not deciding races; reaction and matchup are.";
 return {med:med,H:H,L:L,delta:d,verdict:verdict}; }
function closingText(){ var t=closingKick();
 if(!t) return "SPOOL CLUB CLOSING KICK\nLog 8+ passes with trap speeds and your kick appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CLOSING KICK\nAbove median trap "+Math.round(t.med)+" mph: "+Math.round(t.H.winPct)+"% wins ("+t.H.wins+" of "+t.H.n+") \u00B7 at/below: "+Math.round(t.L.winPct)+"% wins ("+t.L.wins+" of "+t.L.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function closingHTML(){ var t=closingKick(),body;
 if(!t) body='<div class="cy-note">Log eight-plus passes with trap speeds — this card measures your closing kick: when your mph beats your own median, do the wins follow?</div>';
 else body='<div class="cy-note">\u{1F680} Above your median trap (<b>'+Math.round(t.med)+' mph</b>): <b>'+Math.round(t.H.winPct)+'% wins</b> ('+t.H.wins+' of '+t.H.n+'), avg '+Math.round(t.H.avgMph)+' mph, avg '+t.H.avgEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F422} At/below median: <b>'+Math.round(t.L.winPct)+'% wins</b> ('+t.L.wins+' of '+t.L.n+'), avg '+Math.round(t.L.avgMph)+' mph, avg '+t.L.avgEt.toFixed(2)+'s \u00B7 kick '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes with trap speeds.</div>';
 return '<hr style="border-color:#ff9100;margin:14px 0"><div class="cy-h" style="color:#ff9100">\u{1F680} CLOSING KICK</div>'+body+
 '<button type="button" id="cy-closing-copy">COPY CLOSING KICK</button>'+
 '<button type="button" class="cy-go" id="cy-closing-race">\u{1F3C1} FEED THE TOP END</button>'+
 '<div class="cy-note" id="cy-closing-msg" aria-live="polite"></div>'; }
function batch1153HTML(){ return closingHTML(); }

/* v1154-v1165 BEST-OF-THREE — bracket nights are sets, not singles: do you win the set */
function bestOfThree(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 if(log.length<9) return null;
 var sets=[]; for(var i=0;i+2<log.length;i+=3){ var g=log.slice(i,i+3),w=g.filter(function(r){return r.win;}).length;
  sets.push({wins:w,won:w>=2,avgEt:g.reduce(function(x,r){return x+r.et;},0)/3}); }
 if(sets.length<3) return null;
 var won=sets.filter(function(s){return s.won;}),lost=sets.filter(function(s){return !s.won;});
 var passWin=log.filter(function(r){return r.win;}).length/log.length*100;
 var setWin=won.length/sets.length*100,d=setWin-passWin;
 function avg(a){return a.length?a.reduce(function(x,s){return x+s.avgEt;},0)/a.length:null;}
 var verdict=d>=15?"\u{1F3C6} Set player — you win "+Math.round(setWin)+"% of best-of-three sets vs "+Math.round(passWin)+"% of single passes. Your wins cluster when it counts; bracket nights are your format.":
  d<=-15?"\u{1F9CA} Singles star, sets leak — "+Math.round(passWin)+"% of passes but only "+Math.round(setWin)+"% of sets. Your wins scatter; one hero pass per set is not a bracket run.":
  "\u2696\uFE0F Sets match singles — "+Math.round(setWin)+"% of sets, "+Math.round(passWin)+"% of passes. No set magic either way; win more passes and the sets follow.";
 return {sets:sets.length,won:won.length,setWin:setWin,passWin:passWin,delta:d,wonEt:avg(won),lostEt:avg(lost),verdict:verdict}; }
function bestThreeText(){ var t=bestOfThree();
 if(!t) return "SPOOL CLUB BEST-OF-THREE\nLog 9+ passes and your set record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB BEST-OF-THREE\nSets won "+t.won+" of "+t.sets+" ("+Math.round(t.setWin)+"%) \u00B7 single passes "+Math.round(t.passWin)+"%\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function bestThreeHTML(){ var t=bestOfThree(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes — this card groups your slips into best-of-three sets, the way bracket nights actually run, and checks whether you win sets or just singles.</div>';
 else body='<div class="cy-note">\u{1F3C6} Sets: <b>'+t.won+' won of '+t.sets+'</b> ('+Math.round(t.setWin)+'%) \u00B7 single passes '+Math.round(t.passWin)+'% \u00B7 set edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  (t.wonEt!=null&&t.lostEt!=null?'<div class="cy-note">Avg ET in sets you won: '+t.wonEt.toFixed(2)+'s \u00B7 sets you lost: '+t.lostEt.toFixed(2)+'s.</div>':'')+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped in run order.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F3C6} BEST-OF-THREE</div>'+body+
 '<button type="button" id="cy-bestthree-copy">COPY BEST-OF-THREE</button>'+
 '<button type="button" class="cy-go" id="cy-bestthree-race">\u{1F3C1} WIN THE SET</button>'+
 '<div class="cy-note" id="cy-bestthree-msg" aria-live="polite"></div>'; }
function batch1165HTML(){ return bestThreeHTML(); }

/* v1166-v1177 SAME-CAR STREAK — third pass in a row in one car: settled in, or stale */
function sameCarStreak(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 if(log.length<10) return null;
 var deep=[],fresh=[],run=0,prev=null,longest={car:"",n:0},cur={car:"",n:0};
 log.forEach(function(r){ if(r.car===prev){run++;cur.n++;} else {run=1;prev=r.car;cur={car:r.car,n:1};}
  if(cur.n>longest.n) longest={car:cur.car,n:cur.n};
  (run>=3?deep:fresh).push(r); });
 if(deep.length<3||fresh.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length};}
 var D=side(deep),F=side(fresh),d=D.winPct-F.winPct;
 var verdict=d>=20?"\u{1F525} Settled-in racer — from the third straight pass in one car you win "+Math.round(D.winPct)+"%, vs "+Math.round(F.winPct)+"% early in a run. Stop swapping; let the car come to you.":
  d<=-20?"\u{1F9CA} Goes stale — third-plus straight pass in one car wins only "+Math.round(D.winPct)+"% vs "+Math.round(F.winPct)+"% fresh. Rotate before the groove turns into a rut.":
  "\u2696\uFE0F No streak effect — "+Math.round(D.winPct)+"% deep in a same-car run, "+Math.round(F.winPct)+"% fresh. The car is not the variable; you are.";
 return {deep:D,fresh:F,delta:d,longest:longest,verdict:verdict}; }
function sameCarText(){ var t=sameCarStreak();
 if(!t) return "SPOOL CLUB SAME-CAR STREAK\nLog 10+ passes with a 3+ run in one car and your streak record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SAME-CAR STREAK\nThird-plus straight in one car: "+Math.round(t.deep.winPct)+"% wins ("+t.deep.wins+" of "+t.deep.n+") \u00B7 fresh: "+Math.round(t.fresh.winPct)+"% ("+t.fresh.wins+" of "+t.fresh.n+") \u00B7 longest run "+t.longest.n+" in "+t.longest.car+"\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sameCarHTML(){ var t=sameCarStreak(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes including a run of three-plus in one car — this card checks whether settling into a car sharpens you or makes you stale.</div>';
 else body='<div class="cy-note">\u{1F525} Third-plus straight pass in one car: <b>'+Math.round(t.deep.winPct)+'% wins</b> ('+t.deep.wins+' of '+t.deep.n+'), avg '+t.deep.avgEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F331} First two in a run: <b>'+Math.round(t.fresh.winPct)+'% wins</b> ('+t.fresh.wins+' of '+t.fresh.n+'), avg '+t.fresh.avgEt.toFixed(2)+'s \u00B7 streak edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts \u00B7 longest run '+t.longest.n+' in <b>'+esc(t.longest.car)+'</b>.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in run order.</div>';
 return '<hr style="border-color:#b388ff;margin:14px 0"><div class="cy-h" style="color:#b388ff">\u{1F525} SAME-CAR STREAK</div>'+body+
 '<button type="button" id="cy-samecar-copy">COPY SAME-CAR STREAK</button>'+
 '<button type="button" class="cy-go" id="cy-samecar-race">\u{1F3C1} STAY IN THE CAR</button>'+
 '<div class="cy-note" id="cy-samecar-msg" aria-live="polite"></div>'; }
function batch1177HTML(){ return sameCarHTML(); }

/* v1178-v1189 RIVAL HOP — first pass against a new rival vs staying on the same rival */
function rivalHop(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 if(log.length<10) return null;
 var hop=[],stay=[],counts={};
 log.forEach(function(r,i){ counts[r.rival]=(counts[r.rival]||0)+1; if(i===0) return; (r.rival!==log[i-1].rival?hop:stay).push(r); });
 if(hop.length<3||stay.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length};}
 var H=side(hop),T=side(stay),d=H.winPct-T.winPct;
 var top=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a];})[0];
 var verdict=d>=20?"\u{1F407} Fresh-meat hunter — first pass on a new rival wins "+Math.round(H.winPct)+"% vs "+Math.round(T.winPct)+"% staying on the same rival. New names do not rattle you; rotate the field.":
  d<=-20?"\u{1F9F2} Rematch racer — staying on the same rival wins "+Math.round(T.winPct)+"% vs "+Math.round(H.winPct)+"% on a fresh name. You read a rival fast; run it back.":
  "\u2696\uFE0F No hop effect — "+Math.round(H.winPct)+"% on a fresh rival, "+Math.round(T.winPct)+"% on a rematch. The name in the other lane is not the variable.";
 return {hop:H,stay:T,delta:d,top:top,topN:counts[top],verdict:verdict}; }
function rivalHopText(){ var t=rivalHop();
 if(!t) return "SPOOL CLUB RIVAL HOP\nLog 10+ passes mixing rematches and fresh rivals and your hop record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RIVAL HOP\nFresh rival: "+Math.round(t.hop.winPct)+"% wins ("+t.hop.wins+" of "+t.hop.n+") \u00B7 rematch: "+Math.round(t.stay.winPct)+"% ("+t.stay.wins+" of "+t.stay.n+") \u00B7 most faced "+t.top+" x"+t.topN+"\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rivalHopHTML(){ var t=rivalHop(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes mixing rematches and fresh rivals — this card checks whether a new name in the other lane sharpens you or a rematch does.</div>';
 else body='<div class="cy-note">\u{1F407} Fresh rival: <b>'+Math.round(t.hop.winPct)+'% wins</b> ('+t.hop.wins+' of '+t.hop.n+'), avg '+t.hop.avgEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F501} Rematch, same rival: <b>'+Math.round(t.stay.winPct)+'% wins</b> ('+t.stay.wins+' of '+t.stay.n+'), avg '+t.stay.avgEt.toFixed(2)+'s \u00B7 hop edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts \u00B7 most faced <b>'+esc(t.top)+'</b> x'+t.topN+'.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in run order.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F407} RIVAL HOP</div>'+body+
 '<button type="button" id="cy-rivalhop-copy">COPY RIVAL HOP</button>'+
 '<button type="button" class="cy-go" id="cy-rivalhop-race">\u{1F3C1} HOP THE FIELD</button>'+
 '<div class="cy-note" id="cy-rivalhop-msg" aria-live="polite"></div>'; }
function batch1189HTML(){ return rivalHopHTML(); }

/* v1190-v1201 WEEKEND FORM — Saturday/Sunday passes vs weekday passes, from your own slips */
function weekendForm(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);});
 if(log.length<10) return null;
 var we=[],wd=[];
 log.forEach(function(r){ var d=new Date(r.ts).getDay(); (d===0||d===6?we:wd).push(r); });
 if(we.length<3||wd.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,bestEt:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var W=side(we),D=side(wd),d=W.winPct-D.winPct;
 var verdict=d>=20?"\u{1F389} Weekend weapon — Saturday/Sunday passes win "+Math.round(W.winPct)+"% vs "+Math.round(D.winPct)+"% on weekdays. Save the big grudge races for the weekend.":
  d<=-20?"\u{1F4BC} Weekday grinder — weekday passes win "+Math.round(D.winPct)+"% vs "+Math.round(W.winPct)+"% on weekends. Your routine beats your weekend; bring the weekday focus to Saturday.":
  "\u2696\uFE0F Same racer all week — "+Math.round(W.winPct)+"% weekends, "+Math.round(D.winPct)+"% weekdays. The calendar is not deciding your passes.";
 return {weekend:W,weekday:D,delta:d,verdict:verdict}; }
function weekendText(){ var t=weekendForm();
 if(!t) return "SPOOL CLUB WEEKEND FORM\nLog 10+ passes across weekends and weekdays and your split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WEEKEND FORM\nWeekend: "+Math.round(t.weekend.winPct)+"% wins ("+t.weekend.wins+" of "+t.weekend.n+"), best "+t.weekend.bestEt.toFixed(2)+"s \u00B7 weekday: "+Math.round(t.weekday.winPct)+"% ("+t.weekday.wins+" of "+t.weekday.n+"), best "+t.weekday.bestEt.toFixed(2)+"s\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function weekendHTML(){ var t=weekendForm(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes across weekends and weekdays — this card splits your slips by the calendar to find when you really race best.</div>';
 else body='<div class="cy-note">\u{1F389} Weekend passes: <b>'+Math.round(t.weekend.winPct)+'% wins</b> ('+t.weekend.wins+' of '+t.weekend.n+'), avg '+t.weekend.avgEt.toFixed(2)+'s, best '+t.weekend.bestEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F4BC} Weekday passes: <b>'+Math.round(t.weekday.winPct)+'% wins</b> ('+t.weekday.wins+' of '+t.weekday.n+'), avg '+t.weekday.avgEt.toFixed(2)+'s, best '+t.weekday.bestEt.toFixed(2)+'s \u00B7 weekend edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, by local calendar day.</div>';
 return '<hr style="border-color:#ffd54f;margin:14px 0"><div class="cy-h" style="color:#ffd54f">\u{1F389} WEEKEND FORM</div>'+body+
 '<button type="button" id="cy-weekend-copy">COPY WEEKEND FORM</button>'+
 '<button type="button" class="cy-go" id="cy-weekend-race">\u{1F3C1} RACE THE WEEKEND</button>'+
 '<div class="cy-note" id="cy-weekend-msg" aria-live="polite"></div>'; }
function batch1201HTML(){ return weekendHTML(); }

/* v1202-v1213 FRESH LEGS — newest five slips vs the five before them, from your own log */
function freshLegs(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;});
 if(log.length<10) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,bestEt:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var N=side(log.slice(0,5)),P=side(log.slice(5,10)),d=N.winPct-P.winPct,et=P.avgEt-N.avgEt;
 var verdict=(d>=20||et>=0.15)?"\u{1F525} Fresh legs — your newest five win "+Math.round(N.winPct)+"% at "+N.avgEt.toFixed(2)+"s avg vs "+Math.round(P.winPct)+"% at "+P.avgEt.toFixed(2)+"s before. Whatever you changed, keep it.":
  (d<=-20||et<=-0.15)?"\u{1F9CA} Cooling off — newest five win "+Math.round(N.winPct)+"% at "+N.avgEt.toFixed(2)+"s avg vs "+Math.round(P.winPct)+"% at "+P.avgEt.toFixed(2)+"s before. One clean pass resets the book.":
  "\u2696\uFE0F Same legs — newest five "+Math.round(N.winPct)+"% / "+N.avgEt.toFixed(2)+"s avg, prior five "+Math.round(P.winPct)+"% / "+P.avgEt.toFixed(2)+"s. Steady, not streaky.";
 return {fresh:N,prior:P,delta:d,etGain:et,verdict:verdict}; }
function freshLegsText(){ var t=freshLegs();
 if(!t) return "SPOOL CLUB FRESH LEGS\nLog 10+ passes and your newest five get graded against the five before.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FRESH LEGS\nNewest 5: "+Math.round(t.fresh.winPct)+"% wins, "+t.fresh.avgEt.toFixed(2)+"s avg, best "+t.fresh.bestEt.toFixed(2)+"s \u00B7 prior 5: "+Math.round(t.prior.winPct)+"%, "+t.prior.avgEt.toFixed(2)+"s avg\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function freshLegsHTML(){ var t=freshLegs(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes — this card grades your newest five slips against the five before them, so form is a number, not a feeling.</div>';
 else body='<div class="cy-note">\u{1F525} Newest five: <b>'+Math.round(t.fresh.winPct)+'% wins</b> ('+t.fresh.wins+' of '+t.fresh.n+'), avg '+t.fresh.avgEt.toFixed(2)+'s, best '+t.fresh.bestEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F4DC} Prior five: <b>'+Math.round(t.prior.winPct)+'% wins</b> ('+t.prior.wins+' of '+t.prior.n+'), avg '+t.prior.avgEt.toFixed(2)+'s, best '+t.prior.bestEt.toFixed(2)+'s \u00B7 form edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts, '+(t.etGain>=0?'\u2212':'+')+Math.abs(t.etGain).toFixed(2)+'s avg ET.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 10 logged passes, newest first.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} FRESH LEGS</div>'+body+
 '<button type="button" id="cy-freshlegs-copy">COPY FRESH LEGS</button>'+
 '<button type="button" class="cy-go" id="cy-freshlegs-race">\u{1F3C1} KEEP THE LEGS FRESH</button>'+
 '<div class="cy-note" id="cy-freshlegs-msg" aria-live="polite"></div>'; }
function batch1213HTML(){ return freshLegsHTML(); }

/* v1214-v1225 TRAP FLOOR — slowest trap that still won vs fastest trap that still lost, from your own slips */
function trapFloor(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.mph)&&r.mph>0&&isFinite(r.et)&&r.et>0;});
 var wins=log.filter(function(r){return r.win;}),losses=log.filter(function(r){return !r.win;});
 if(wins.length<3||losses.length<3) return null;
 var floor=Math.min.apply(null,wins.map(function(r){return r.mph;}));
 var ceiling=Math.max.apply(null,losses.map(function(r){return r.mph;}));
 var avgW=wins.reduce(function(x,r){return x+r.mph;},0)/wins.length;
 var avgL=losses.reduce(function(x,r){return x+r.mph;},0)/losses.length;
 var gap=floor-ceiling;
 var verdict=gap>0?"\u{1F6AA} Clean floor — every win trapped "+floor.toFixed(1)+" mph or better and no loss beat "+ceiling.toFixed(1)+". Trap "+floor.toFixed(0)+" and the slip takes care of itself.":
  avgW-avgL>=3?"\u{1F4A8} Speed pays, messy floor — wins average "+avgW.toFixed(1)+" mph vs "+avgL.toFixed(1)+" in losses, but you have won as slow as "+floor.toFixed(1)+" and lost as fast as "+ceiling.toFixed(1)+". Reaction and matchup blur the line.":
  "\u2696\uFE0F No floor — wins average "+avgW.toFixed(1)+" mph, losses "+avgL.toFixed(1)+", and the ranges overlap hard (won at "+floor.toFixed(1)+", lost at "+ceiling.toFixed(1)+"). Trap speed is not deciding your passes; the front half is.";
 return {floor:floor,ceiling:ceiling,avgW:avgW,avgL:avgL,gap:gap,wins:wins.length,losses:losses.length,verdict:verdict}; }
function trapFloorText(){ var t=trapFloor();
 if(!t) return "SPOOL CLUB TRAP FLOOR\nLog 3+ wins and 3+ losses with trap speeds and your winning floor appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP FLOOR\nSlowest winning trap: "+t.floor.toFixed(1)+" mph \u00B7 fastest losing trap: "+t.ceiling.toFixed(1)+" mph \u00B7 wins avg "+t.avgW.toFixed(1)+", losses avg "+t.avgL.toFixed(1)+"\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapFloorHTML(){ var t=trapFloor(),body;
 if(!t) body='<div class="cy-note">Log three-plus wins and three-plus losses — this card finds the slowest trap speed that still won and the fastest that still lost.</div>';
 else body='<div class="cy-note">\u{1F3C6} Slowest winning trap: <b>'+t.floor.toFixed(1)+' mph</b> \u00B7 wins average '+t.avgW.toFixed(1)+' mph ('+t.wins+' wins).</div>'+
  '<div class="cy-note">\u{1F494} Fastest losing trap: <b>'+t.ceiling.toFixed(1)+' mph</b> \u00B7 losses average '+t.avgL.toFixed(1)+' mph ('+t.losses+' losses) \u00B7 floor gap '+(t.gap>=0?'+':'')+t.gap.toFixed(1)+' mph.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes with trap speeds.</div>';
 return '<hr style="border-color:#4fc3f7;margin:14px 0"><div class="cy-h" style="color:#4fc3f7">\u{1F6AA} TRAP FLOOR</div>'+body+
 '<button type="button" id="cy-trapfloor-copy">COPY TRAP FLOOR</button>'+
 '<button type="button" class="cy-go" id="cy-trapfloor-race">\u{1F3C1} RAISE THE FLOOR</button>'+
 '<div class="cy-note" id="cy-trapfloor-msg" aria-live="polite"></div>'; }
function batch1225HTML(){ return trapFloorHTML(); }

/* v1226-v1237 ET CEILING — slowest ET that still won vs quickest ET that still lost, from your own slips */
function etCeiling(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;});
 var wins=log.filter(function(r){return r.win;}),losses=log.filter(function(r){return !r.win;});
 if(wins.length<3||losses.length<3) return null;
 var ceil=Math.max.apply(null,wins.map(function(r){return r.et;}));
 var floor=Math.min.apply(null,losses.map(function(r){return r.et;}));
 var avgW=wins.reduce(function(x,r){return x+r.et;},0)/wins.length;
 var avgL=losses.reduce(function(x,r){return x+r.et;},0)/losses.length;
 var gap=floor-ceil;
 var verdict=gap>0?"\u{1F9F1} Clean ceiling — every win ran "+ceil.toFixed(2)+"s or quicker and no loss beat "+floor.toFixed(2)+"s. Run under "+ceil.toFixed(2)+" and the win light follows.":
  avgL-avgW>=0.25?"\u{23F1}\uFE0F ET pays, messy ceiling — wins average "+avgW.toFixed(2)+"s vs "+avgL.toFixed(2)+"s in losses, but you have won as slow as "+ceil.toFixed(2)+"s and lost as quick as "+floor.toFixed(2)+"s. Matchup blurs the line.":
  "\u2696\uFE0F No ceiling — wins average "+avgW.toFixed(2)+"s, losses "+avgL.toFixed(2)+"s, ranges overlap hard (won at "+ceil.toFixed(2)+"s, lost at "+floor.toFixed(2)+"s). ET alone is not deciding your passes; reaction and rival are.";
 return {ceil:ceil,floor:floor,avgW:avgW,avgL:avgL,gap:gap,wins:wins.length,losses:losses.length,verdict:verdict}; }
function etCeilingText(){ var t=etCeiling();
 if(!t) return "SPOOL CLUB ET CEILING\nLog 3+ wins and 3+ losses and your winning ceiling appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB ET CEILING\nSlowest winning ET: "+t.ceil.toFixed(2)+"s \u00B7 quickest losing ET: "+t.floor.toFixed(2)+"s \u00B7 wins avg "+t.avgW.toFixed(2)+"s, losses avg "+t.avgL.toFixed(2)+"s\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function etCeilingHTML(){ var t=etCeiling(),body;
 if(!t) body='<div class="cy-note">Log three-plus wins and three-plus losses — this card finds the slowest ET that still won and the quickest that still lost.</div>';
 else body='<div class="cy-note">\u{1F3C6} Slowest winning ET: <b>'+t.ceil.toFixed(2)+'s</b> \u00B7 wins average '+t.avgW.toFixed(2)+'s ('+t.wins+' wins).</div>'+
  '<div class="cy-note">\u{1F494} Quickest losing ET: <b>'+t.floor.toFixed(2)+'s</b> \u00B7 losses average '+t.avgL.toFixed(2)+'s ('+t.losses+' losses) \u00B7 ceiling gap '+(t.gap>=0?'+':'')+t.gap.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">\u{1F9F1} ET CEILING</div>'+body+
 '<button type="button" id="cy-etceiling-copy">COPY ET CEILING</button>'+
 '<button type="button" class="cy-go" id="cy-etceiling-race">\u{1F3C1} BREAK THE CEILING</button>'+
 '<div class="cy-note" id="cy-etceiling-msg" aria-live="polite"></div>'; }
function batch1237HTML(){ return etCeilingHTML(); }

/* v1238-v1249 PAYBACK LEDGER — facing a rival who beat you last meeting vs one you beat */
function paybackLedger(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 if(log.length<10) return null;
 var revenge=[],defend=[],last={};
 log.forEach(function(r){ if(r.rival in last) (last[r.rival]?defend:revenge).push(r); last[r.rival]=!!r.win; });
 if(revenge.length<3||defend.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length};}
 var R=side(revenge),D=side(defend),d=R.winPct-D.winPct;
 var verdict=d>=20?"\u{1F525} Payback racer — after a rival beats you, the rematch wins "+Math.round(R.winPct)+"% vs "+Math.round(D.winPct)+"% defending a win. A loss sharpens you; hunt the name that took one.":
  d<=-20?"\u{1F6E1}\uFE0F Front-runner — defending a win holds "+Math.round(D.winPct)+"% but payback chances only convert "+Math.round(R.winPct)+"%. The rival who beat you has your number; change car or dial before the rematch.":
  "\u2696\uFE0F Even ledger — payback "+Math.round(R.winPct)+"%, defending "+Math.round(D.winPct)+"%. Last meeting does not decide the next one.";
 return {revenge:R,defend:D,delta:d,verdict:verdict}; }
function paybackText(){ var t=paybackLedger();
 if(!t) return "SPOOL CLUB PAYBACK LEDGER\nLog 10+ passes with repeat rivals and your payback record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PAYBACK LEDGER\nPayback chance: "+Math.round(t.revenge.winPct)+"% wins ("+t.revenge.wins+" of "+t.revenge.n+") \u00B7 defending: "+Math.round(t.defend.winPct)+"% ("+t.defend.wins+" of "+t.defend.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function paybackHTML(){ var t=paybackLedger(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes with repeat rivals — this card checks whether you collect payback after a rival beats you, or only defend wins.</div>';
 else body='<div class="cy-note">\u{1F525} Payback chance (rival won last meeting): <b>'+Math.round(t.revenge.winPct)+'% wins</b> ('+t.revenge.wins+' of '+t.revenge.n+'), avg '+t.revenge.avgEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F6E1}\uFE0F Defending (you won last meeting): <b>'+Math.round(t.defend.winPct)+'% wins</b> ('+t.defend.wins+' of '+t.defend.n+'), avg '+t.defend.avgEt.toFixed(2)+'s \u00B7 payback edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, repeat rivals only.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{1F4D2} PAYBACK LEDGER</div>'+body+
 '<button type="button" id="cy-payback-copy">COPY PAYBACK LEDGER</button>'+
 '<button type="button" class="cy-go" id="cy-payback-race">\u{1F3C1} COLLECT THE PAYBACK</button>'+
 '<div class="cy-note" id="cy-payback-msg" aria-live="polite"></div>'; }
function batch1249HTML(){ return paybackHTML(); }

/* v1250-v1261 LOSS SWITCH — after a loss, does changing cars fix it or does staying put? */
function lossSwitch(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var sw=[],stay=[];
 for(var i=1;i<log.length;i++){ if(log[i-1].win) continue; (log[i].car!==log[i-1].car?sw:stay).push(log[i]); }
 if(sw.length<3||stay.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length};}
 var A=side(sw),B=side(stay),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F500} Switch fixes it — after a loss, changing cars wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% staying put. Fresh seat, fresh head. Keep the backup warm.":
  d<=-20?"\u{1FA91} Stay in the seat — after a loss, same car wins "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% switching. The car was not the problem; run it back.":
  "\u2696\uFE0F Even either way — switching "+Math.round(A.winPct)+"%, staying "+Math.round(B.winPct)+"%. After a loss the driver decides, not the garage door.";
 return {sw:A,stay:B,delta:d,verdict:verdict}; }
function lossSwitchText(){ var t=lossSwitch();
 if(!t) return "SPOOL CLUB LOSS SWITCH\nLog losses followed by both switch and stay passes and your answer appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB LOSS SWITCH\nAfter a loss, switch cars: "+Math.round(t.sw.winPct)+"% wins ("+t.sw.wins+" of "+t.sw.n+") \u00B7 stay put: "+Math.round(t.stay.winPct)+"% ("+t.stay.wins+" of "+t.stay.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function lossSwitchHTML(){ var t=lossSwitch(),body;
 if(!t) body='<div class="cy-note">Log losses followed by three switch-car passes and three stay-put passes — this card checks which answer actually works for you.</div>';
 else body='<div class="cy-note">\u{1F500} Switch cars after a loss: <b>'+Math.round(t.sw.winPct)+'% wins</b> ('+t.sw.wins+' of '+t.sw.n+'), avg '+t.sw.avgEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1FA91} Stay in the same car: <b>'+Math.round(t.stay.winPct)+'% wins</b> ('+t.stay.wins+' of '+t.stay.n+'), avg '+t.stay.avgEt.toFixed(2)+'s \u00B7 switch edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, pass right after a loss only.</div>';
 return '<hr style="border-color:#ff9800;margin:14px 0"><div class="cy-h" style="color:#ff9800">\u{1F500} LOSS SWITCH</div>'+body+
 '<button type="button" id="cy-lossswitch-copy">COPY LOSS SWITCH</button>'+
 '<button type="button" class="cy-go" id="cy-lossswitch-race">\u{1F3C1} ANSWER THE LOSS</button>'+
 '<div class="cy-note" id="cy-lossswitch-msg" aria-live="polite"></div>'; }
function batch1261HTML(){ return lossSwitchHTML(); }

/* v1262-v1273 ONE-AND-DONE — single-pass days vs multi-pass days, from your own slips */
function oneAndDone(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var single=[],multi=[],sDays=0,mDays=0;
 Object.keys(by).forEach(function(k){ if(by[k].length===1){single.push(by[k][0]);sDays++;} else {multi=multi.concat(by[k]);mDays++;} });
 if(single.length<3||multi.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(single),B=side(multi),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F3AF} One-and-done sniper — lone passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on multi-pass days. Your first shot is your best shot; make it count and walk.":
  d<=-20?"\u{1F525} Session racer — multi-pass days win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% on one-and-done days. You need reps to find the groove; never stop at one.":
  "\u2696\uFE0F Same racer either way — one-and-done "+Math.round(A.winPct)+"%, multi-pass days "+Math.round(B.winPct)+"%. Day shape does not move your win light.";
 return {single:A,multi:B,sDays:sDays,mDays:mDays,delta:d,verdict:verdict}; }
function oneAndDoneText(){ var t=oneAndDone();
 if(!t) return "SPOOL CLUB ONE-AND-DONE\nLog single-pass days and multi-pass days and your day-shape record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB ONE-AND-DONE\nOne-and-done days: "+Math.round(t.single.winPct)+"% wins ("+t.single.wins+" of "+t.single.n+") \u00B7 multi-pass days: "+Math.round(t.multi.winPct)+"% ("+t.multi.wins+" of "+t.multi.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function oneAndDoneHTML(){ var t=oneAndDone(),body;
 if(!t) body='<div class="cy-note">Log three-plus one-and-done days and three-plus passes on multi-pass days — this card checks whether your lone shot or your session groove wins more.</div>';
 else body='<div class="cy-note">\u{1F3AF} One-and-done days: <b>'+Math.round(t.single.winPct)+'% wins</b> ('+t.single.wins+' of '+t.single.n+' lone passes, '+t.sDays+' days), avg '+t.single.avgEt.toFixed(2)+'s, best '+t.single.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F525} Multi-pass days: <b>'+Math.round(t.multi.winPct)+'% wins</b> ('+t.multi.wins+' of '+t.multi.n+' passes, '+t.mDays+' days), avg '+t.multi.avgEt.toFixed(2)+'s, best '+t.multi.best.toFixed(2)+'s \u00B7 lone-shot edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by calendar day.</div>';
 return '<hr style="border-color:#26c6da;margin:14px 0"><div class="cy-h" style="color:#26c6da">\u{1F3AF} ONE-AND-DONE</div>'+body+
 '<button type="button" id="cy-oneanddone-copy">COPY ONE-AND-DONE</button>'+
 '<button type="button" class="cy-go" id="cy-oneanddone-race">\u{1F3C1} MAKE IT COUNT</button>'+
 '<div class="cy-note" id="cy-oneanddone-msg" aria-live="polite"></div>'; }
function batch1273HTML(){ return oneAndDoneHTML(); }

/* v1274-v1285 WIN SWITCH — after a win, does changing cars keep the light or kill it? */
function winSwitch(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var sw=[],stay=[];
 for(var i=1;i<log.length;i++){ if(!log[i-1].win) continue; (log[i].car!==log[i-1].car?sw:stay).push(log[i]); }
 if(sw.length<3||stay.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length};}
 var A=side(sw),B=side(stay),d=B.winPct-A.winPct;
 var verdict=d>=20?"\u{1F525} Ride the hot seat — after a win, staying put wins "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% switching. Do not touch a winning combo.":
  d<=-20?"\u{1F500} Fresh car, fresh light — after a win, switching wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% staying. Your groove travels; rotate and collect.":
  "\u2696\uFE0F Even either way — staying "+Math.round(B.winPct)+"%, switching "+Math.round(A.winPct)+"%. A win light does not care which seat you are in.";
 return {sw:A,stay:B,delta:d,verdict:verdict}; }
function winSwitchText(){ var t=winSwitch();
 if(!t) return "SPOOL CLUB WIN SWITCH\nLog wins followed by both switch and stay passes and your answer appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WIN SWITCH\nAfter a win, stay put: "+Math.round(t.stay.winPct)+"% wins ("+t.stay.wins+" of "+t.stay.n+") \u00B7 switch cars: "+Math.round(t.sw.winPct)+"% ("+t.sw.wins+" of "+t.sw.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function winSwitchHTML(){ var t=winSwitch(),body;
 if(!t) body='<div class="cy-note">Log wins followed by three stay-put passes and three switch-car passes — this card checks whether riding the hot seat or rotating keeps your win light.</div>';
 else body='<div class="cy-note">\u{1F525} Stay in the same car after a win: <b>'+Math.round(t.stay.winPct)+'% wins</b> ('+t.stay.wins+' of '+t.stay.n+'), avg '+t.stay.avgEt.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F500} Switch cars after a win: <b>'+Math.round(t.sw.winPct)+'% wins</b> ('+t.sw.wins+' of '+t.sw.n+'), avg '+t.sw.avgEt.toFixed(2)+'s \u00B7 hot-seat edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, pass right after a win only.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} WIN SWITCH</div>'+body+
 '<button type="button" id="cy-winswitch-copy">COPY WIN SWITCH</button>'+
 '<button type="button" class="cy-go" id="cy-winswitch-race">\u{1F3C1} RIDE THE LIGHT</button>'+
 '<div class="cy-note" id="cy-winswitch-msg" aria-live="polite"></div>'; }
function batch1285HTML(){ return winSwitchHTML(); }

/* v1286-v1297 CLOSER'S CUT — your last pass of the day vs the rest of the day, from your own slips */
function closersCut(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var last=[],rest=[],days=0;
 Object.keys(by).forEach(function(k){ if(by[k].length<2) return; days++; last.push(by[k][by[k].length-1]); rest=rest.concat(by[k].slice(0,-1)); });
 if(last.length<3||rest.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(last),B=side(rest),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F319} Closer — your last pass of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. You finish days like a bracket final; always take the last shot.":
  d<=-20?"\u{1F62E}\u200D\u{1F4A8} Fading finish — last passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% earlier. Quit while you are hot; the extra pass is costing you.":
  "\u2696\uFE0F Same racer at close — last pass "+Math.round(A.winPct)+"%, rest of day "+Math.round(B.winPct)+"%. The clock does not move your win light.";
 return {last:A,rest:B,days:days,delta:d,verdict:verdict}; }
function closersCutText(){ var t=closersCut();
 if(!t) return "SPOOL CLUB CLOSER'S CUT\nLog multi-pass days and your last-pass record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CLOSER'S CUT\nLast pass of the day: "+Math.round(t.last.winPct)+"% wins ("+t.last.wins+" of "+t.last.n+") \u00B7 rest of day: "+Math.round(t.rest.winPct)+"% ("+t.rest.wins+" of "+t.rest.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function closersCutHTML(){ var t=closersCut(),body;
 if(!t) body='<div class="cy-note">Log three-plus multi-pass days — this card checks whether your last pass of the day is a closer or a fade.</div>';
 else body='<div class="cy-note">\u{1F319} Last pass of the day: <b>'+Math.round(t.last.winPct)+'% wins</b> ('+t.last.wins+' of '+t.last.n+' closers over '+t.days+' days), avg '+t.last.avgEt.toFixed(2)+'s, best '+t.last.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u2600\uFE0F Rest of the day: <b>'+Math.round(t.rest.winPct)+'% wins</b> ('+t.rest.wins+' of '+t.rest.n+'), avg '+t.rest.avgEt.toFixed(2)+'s, best '+t.rest.best.toFixed(2)+'s \u00B7 closer edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, multi-pass days only.</div>';
 return '<hr style="border-color:#7e57c2;margin:14px 0"><div class="cy-h" style="color:#7e57c2">\u{1F319} CLOSER\'S CUT</div>'+body+
 '<button type="button" id="cy-closerscut-copy">COPY CLOSER\'S CUT</button>'+
 '<button type="button" class="cy-go" id="cy-closerscut-race">\u{1F3C1} CLOSE THE DAY</button>'+
 '<div class="cy-note" id="cy-closerscut-msg" aria-live="polite"></div>'; }
function batch1297HTML(){ return closersCutHTML(); }

/* v1298-v1309 SECOND PASS — pass two of the day vs the rest of your multi-pass days, from your own slips */
function secondPass(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var second=[],rest=[],days=0;
 Object.keys(by).forEach(function(k){ if(by[k].length<2) return; days++; second.push(by[k][1]); rest=rest.concat(by[k].filter(function(r,i){return i!==1;})); });
 if(second.length<3||rest.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(second),B=side(rest),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F501} Second-pass weapon — pass two wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. One look at the tree and you are dialed; make pass two count.":
  d<=-20?"\u{1F9CA} Slow to settle — pass two wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Treat pass two as a tune-up, not the money pass.":
  "\u2696\uFE0F No second-pass effect — pass two "+Math.round(A.winPct)+"%, rest of day "+Math.round(B.winPct)+"%. You settle at the same speed all day.";
 return {second:A,rest:B,days:days,delta:d,verdict:verdict}; }
function secondPassText(){ var t=secondPass();
 if(!t) return "SPOOL CLUB SECOND PASS\nLog multi-pass days and your pass-two record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SECOND PASS\nPass two of the day: "+Math.round(t.second.winPct)+"% wins ("+t.second.wins+" of "+t.second.n+") \u00B7 rest of day: "+Math.round(t.rest.winPct)+"% ("+t.rest.wins+" of "+t.rest.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function secondPassHTML(){ var t=secondPass(),body;
 if(!t) body='<div class="cy-note">Log three-plus multi-pass days — this card checks whether pass two is where you settle in or where you cool off.</div>';
 else body='<div class="cy-note">\u{1F501} Pass two of the day: <b>'+Math.round(t.second.winPct)+'% wins</b> ('+t.second.wins+' of '+t.second.n+' over '+t.days+' days), avg '+t.second.avgEt.toFixed(2)+'s, best '+t.second.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3C1} Rest of the day: <b>'+Math.round(t.rest.winPct)+'% wins</b> ('+t.rest.wins+' of '+t.rest.n+'), avg '+t.rest.avgEt.toFixed(2)+'s, best '+t.rest.best.toFixed(2)+'s \u00B7 second-pass edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, multi-pass days only.</div>';
 return '<hr style="border-color:#26a69a;margin:14px 0"><div class="cy-h" style="color:#26a69a">\u{1F501} SECOND PASS</div>'+body+
 '<button type="button" id="cy-secondpass-copy">COPY SECOND PASS</button>'+
 '<button type="button" class="cy-go" id="cy-secondpass-race">\u{1F3C1} MAKE PASS TWO COUNT</button>'+
 '<div class="cy-note" id="cy-secondpass-msg" aria-live="polite"></div>'; }
function batch1309HTML(){ return secondPassHTML(); }

/* v1310-v1321 PB PRESSURE — the pass right after a new logged personal best vs every other pass, from your own slips */
function pbPressure(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var after=[],other=[],best=Infinity,pbs=0;
 log.forEach(function(r,i){ var isPB=r.et<best; if(isPB){best=r.et;pbs++;}
  if(i===0) return;
  var prevWasPB=log[i-1].et<Math.min.apply(null,log.slice(0,i-1).concat([{et:Infinity}]).map(function(x){return x.et;}));
  (prevWasPB?after:other).push(r); });
 if(after.length<3||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(after),B=side(other),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F525} PB fuel — the pass after a personal best wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% otherwise. Lightning makes you dangerous; stay in the seat and swing again.":
  d<=-20?"\u{1F9CA} PB hangover — after a personal best you win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% otherwise. Bank the hero slip, breathe, then race the next one clean.":
  "\u2696\uFE0F No PB pressure — after a best "+Math.round(A.winPct)+"%, otherwise "+Math.round(B.winPct)+"%. The hero slip does not move the next light.";
 return {after:A,other:B,pbs:pbs,delta:d,verdict:verdict}; }
function pbPressureText(){ var t=pbPressure();
 if(!t) return "SPOOL CLUB PB PRESSURE\nSet personal bests in your log and the next-pass record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PB PRESSURE\nPass after a PB: "+Math.round(t.after.winPct)+"% wins ("+t.after.wins+" of "+t.after.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function pbPressureHTML(){ var t=pbPressure(),body;
 if(!t) body='<div class="cy-note">Log three passes that follow a new personal best — this card checks whether lightning fuels the next pass or hangs over it.</div>';
 else body='<div class="cy-note">\u{1F525} Pass after a PB: <b>'+Math.round(t.after.winPct)+'% wins</b> ('+t.after.wins+' of '+t.after.n+', '+t.pbs+' PBs in book), avg '+t.after.avgEt.toFixed(2)+'s, best '+t.after.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s, best '+t.other.best.toFixed(2)+'s \u00B7 PB edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, PB judged inside that book.</div>';
 return '<hr style="border-color:#e91e63;margin:14px 0"><div class="cy-h" style="color:#e91e63">\u{1F525} PB PRESSURE</div>'+body+
 '<button type="button" id="cy-pbpressure-copy">COPY PB PRESSURE</button>'+
 '<button type="button" class="cy-go" id="cy-pbpressure-race">\u{1F3C1} CHASE THE NEXT PB</button>'+
 '<div class="cy-note" id="cy-pbpressure-msg" aria-live="polite"></div>'; }
function batch1321HTML(){ return pbPressureHTML(); }

/* v1322-v1333 CAR DEBUT — your first logged pass in each car vs repeat passes in a car you already know, from your own slips */
function carDebut(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.car;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var seen={},debut=[],repeat=[],bestDebut=null;
 log.forEach(function(r){ if(!seen[r.car]){seen[r.car]=1;debut.push(r); if(!bestDebut||r.et<bestDebut.et)bestDebut=r;} else repeat.push(r); });
 if(debut.length<3||repeat.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(debut),B=side(repeat),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F195} Debut danger — first passes in a car win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on repeats. Fresh machinery wakes you up; rotate something new in.":
  d<=-20?"\u{1F527} Needs seat time — debuts win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% once you know the car. Give a new ride three passes before you judge it.":
  "\u2696\uFE0F No debut effect — first passes "+Math.round(A.winPct)+"%, repeats "+Math.round(B.winPct)+"%. You drive the light, not the badge.";
 return {debut:A,repeat:B,cars:Object.keys(seen).length,bestDebut:bestDebut,delta:d,verdict:verdict}; }
function carDebutText(){ var t=carDebut();
 if(!t) return "SPOOL CLUB CAR DEBUT\nLog first passes in three cars and your debut record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CAR DEBUT\nCar debuts: "+Math.round(t.debut.winPct)+"% wins ("+t.debut.wins+" of "+t.debut.n+") \u00B7 repeat passes: "+Math.round(t.repeat.winPct)+"% ("+t.repeat.wins+" of "+t.repeat.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function carDebutHTML(){ var t=carDebut(),body;
 if(!t) body='<div class="cy-note">Log first passes in three different cars — this card checks whether a fresh ride wakes you up or needs seat time.</div>';
 else body='<div class="cy-note">\u{1F195} Car debuts: <b>'+Math.round(t.debut.winPct)+'% wins</b> ('+t.debut.wins+' of '+t.debut.n+' first passes across '+t.cars+' cars), avg '+t.debut.avgEt.toFixed(2)+'s, best debut '+t.debut.best.toFixed(2)+'s in '+esc(t.bestDebut.car)+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Repeat passes: <b>'+Math.round(t.repeat.winPct)+'% wins</b> ('+t.repeat.wins+' of '+t.repeat.n+'), avg '+t.repeat.avgEt.toFixed(2)+'s, best '+t.repeat.best.toFixed(2)+'s \u00B7 debut edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, debut judged inside that book.</div>';
 return '<hr style="border-color:#00acc1;margin:14px 0"><div class="cy-h" style="color:#00acc1">\u{1F195} CAR DEBUT</div>'+body+
 '<button type="button" id="cy-cardebut-copy">COPY CAR DEBUT</button>'+
 '<button type="button" class="cy-go" id="cy-cardebut-race">\u{1F3C1} DEBUT SOMETHING NEW</button>'+
 '<div class="cy-note" id="cy-cardebut-msg" aria-live="polite"></div>'; }
function batch1333HTML(){ return carDebutHTML(); }

/* v1334-v1345 SINGLE-CAR DAY — days you ran one car all day vs days you swapped around the garage, from your own slips */
function singleCarDay(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.car;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var single=[],mixed=[],sd=0,md=0,loyal=null;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length<2) return;
  var cars={}; day.forEach(function(r){cars[r.car]=1;});
  if(Object.keys(cars).length===1){ sd++; single=single.concat(day); if(!loyal||day.length>loyal.n) loyal={car:day[0].car,n:day.length}; }
  else { md++; mixed=mixed.concat(day); } });
 if(single.length<3||mixed.length<3||!sd||!md) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(single),B=side(mixed),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F3AF} One car, one mission — single-car days win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on swap days. Pick the weapon at breakfast and stay in it.":
  d<=-20?"\u{1F500} Swap artist — mixed-garage days win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% locked into one car. Matchup hunting pays; keep rotating.":
  "\u2696\uFE0F No loyalty effect — single-car days "+Math.round(A.winPct)+"%, swap days "+Math.round(B.winPct)+"%. The garage plan is not the variable.";
 return {single:A,mixed:B,singleDays:sd,mixedDays:md,loyal:loyal,delta:d,verdict:verdict}; }
function singleCarDayText(){ var t=singleCarDay();
 if(!t) return "SPOOL CLUB SINGLE-CAR DAY\nLog multi-pass days both ways and your loyalty record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SINGLE-CAR DAY\nSingle-car days: "+Math.round(t.single.winPct)+"% wins ("+t.single.wins+" of "+t.single.n+") \u00B7 swap days: "+Math.round(t.mixed.winPct)+"% ("+t.mixed.wins+" of "+t.mixed.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function singleCarDayHTML(){ var t=singleCarDay(),body;
 if(!t) body='<div class="cy-note">Log multi-pass days both locked into one car and swapping around — this card checks whether loyalty or rotation wins your days.</div>';
 else body='<div class="cy-note">\u{1F3AF} Single-car days: <b>'+Math.round(t.single.winPct)+'% wins</b> ('+t.single.wins+' of '+t.single.n+' passes over '+t.singleDays+' days), avg '+t.single.avgEt.toFixed(2)+'s, best '+t.single.best.toFixed(2)+'s \u00B7 longest lock-in '+esc(t.loyal.car)+' ('+t.loyal.n+' passes).</div>'+
  '<div class="cy-note">\u{1F500} Swap days: <b>'+Math.round(t.mixed.winPct)+'% wins</b> ('+t.mixed.wins+' of '+t.mixed.n+' over '+t.mixedDays+' days), avg '+t.mixed.avgEt.toFixed(2)+'s, best '+t.mixed.best.toFixed(2)+'s \u00B7 loyalty edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, multi-pass days only.</div>';
 return '<hr style="border-color:#fb8c00;margin:14px 0"><div class="cy-h" style="color:#fb8c00">\u{1F3AF} SINGLE-CAR DAY</div>'+body+
 '<button type="button" id="cy-singlecarday-copy">COPY SINGLE-CAR DAY</button>'+
 '<button type="button" class="cy-go" id="cy-singlecarday-race">\u{1F3C1} PICK ONE AND RUN IT</button>'+
 '<div class="cy-note" id="cy-singlecarday-msg" aria-live="polite"></div>'; }
function batch1345HTML(){ return singleCarDayHTML(); }

/* v1346-v1357 RIVAL DEBUT — first logged pass against each rival vs rematches, from your own slips */
function rivalDebut(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.rival;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var seen={},debut=[],rematch=[],bestDebut=null;
 log.forEach(function(r){ if(!seen[r.rival]){seen[r.rival]=1;debut.push(r); if(!bestDebut||r.et<bestDebut.et)bestDebut=r;} else rematch.push(r); });
 if(debut.length<3||rematch.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(debut),B=side(rematch),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F440} Stranger danger — first meetings win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% in rematches. New faces cannot read you yet; hunt fresh rivals.":
  d<=-20?"\u{1F4D6} Book reader — rematches win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% first time out. You learn a rival fast; take the second shot.":
  "\u2696\uFE0F No debut effect — first meetings "+Math.round(A.winPct)+"%, rematches "+Math.round(B.winPct)+"%. Familiarity is not the variable.";
 return {debut:A,rematch:B,rivals:Object.keys(seen).length,bestDebut:bestDebut,delta:d,verdict:verdict}; }
function rivalDebutText(){ var t=rivalDebut();
 if(!t) return "SPOOL CLUB RIVAL DEBUT\nLog first passes against three rivals and your debut record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RIVAL DEBUT\nFirst meetings: "+Math.round(t.debut.winPct)+"% wins ("+t.debut.wins+" of "+t.debut.n+") \u00B7 rematches: "+Math.round(t.rematch.winPct)+"% ("+t.rematch.wins+" of "+t.rematch.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rivalDebutHTML(){ var t=rivalDebut(),body;
 if(!t) body='<div class="cy-note">Log first passes against three different rivals — this card checks whether strangers or familiar faces suit you.</div>';
 else body='<div class="cy-note">\u{1F440} First meetings: <b>'+Math.round(t.debut.winPct)+'% wins</b> ('+t.debut.wins+' of '+t.debut.n+' across '+t.rivals+' rivals), avg '+t.debut.avgEt.toFixed(2)+'s, best debut '+t.debut.best.toFixed(2)+'s vs '+esc(t.bestDebut.rival)+'.</div>'+
  '<div class="cy-note">\u{1F501} Rematches: <b>'+Math.round(t.rematch.winPct)+'% wins</b> ('+t.rematch.wins+' of '+t.rematch.n+'), avg '+t.rematch.avgEt.toFixed(2)+'s, best '+t.rematch.best.toFixed(2)+'s \u00B7 debut edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, debut judged inside that book.</div>';
 return '<hr style="border-color:#5e35b1;margin:14px 0"><div class="cy-h" style="color:#5e35b1">\u{1F440} RIVAL DEBUT</div>'+body+
 '<button type="button" id="cy-rivaldebut-copy">COPY RIVAL DEBUT</button>'+
 '<button type="button" class="cy-go" id="cy-rivaldebut-race">\u{1F3C1} MEET SOMEONE NEW</button>'+
 '<div class="cy-note" id="cy-rivaldebut-msg" aria-live="polite"></div>'; }
function batch1357HTML(){ return rivalDebutHTML(); }

/* v1358-v1369 MARATHON DAY — big five-plus-pass days vs short sessions, from your own slips */
function marathonDay(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var big=[],small=[],bd=0,sd=0,biggest=0;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length>biggest)biggest=day.length;
  if(day.length>=5){ bd++; big=big.concat(day); } else { sd++; small=small.concat(day); } });
 if(big.length<5||small.length<3||!bd||!sd) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(big),B=side(small),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F525} Marathon racer — five-plus-pass days win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% in short sessions. Volume sharpens you; stay at the strip.":
  d<=-20?"\u{1F3AF} Sniper sessions — short days win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% on marathon days. Fresh beats familiar; quit while the light is yours.":
  "\u2696\uFE0F No marathon effect — big days "+Math.round(A.winPct)+"%, short sessions "+Math.round(B.winPct)+"%. Session length is not the variable.";
 return {big:A,small:B,bigDays:bd,smallDays:sd,biggest:biggest,delta:d,verdict:verdict}; }
function marathonDayText(){ var t=marathonDay();
 if(!t) return "SPOOL CLUB MARATHON DAY\nLog a five-plus-pass day and short sessions and your marathon record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MARATHON DAY\nMarathon days: "+Math.round(t.big.winPct)+"% wins ("+t.big.wins+" of "+t.big.n+") \u00B7 short sessions: "+Math.round(t.small.winPct)+"% ("+t.small.wins+" of "+t.small.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function marathonDayHTML(){ var t=marathonDay(),body;
 if(!t) body='<div class="cy-note">Log a five-plus-pass day plus short sessions — this card checks whether volume sharpens you or freshness wins.</div>';
 else body='<div class="cy-note">\u{1F525} Marathon days: <b>'+Math.round(t.big.winPct)+'% wins</b> ('+t.big.wins+' of '+t.big.n+' passes over '+t.bigDays+' days, biggest '+t.biggest+' passes), avg '+t.big.avgEt.toFixed(2)+'s, best '+t.big.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3AF} Short sessions: <b>'+Math.round(t.small.winPct)+'% wins</b> ('+t.small.wins+' of '+t.small.n+' over '+t.smallDays+' days), avg '+t.small.avgEt.toFixed(2)+'s, best '+t.small.best.toFixed(2)+'s \u00B7 marathon edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, marathon = five or more passes in a day.</div>';
 return '<hr style="border-color:#c62828;margin:14px 0"><div class="cy-h" style="color:#c62828">\u{1F525} MARATHON DAY</div>'+body+
 '<button type="button" id="cy-marathonday-copy">COPY MARATHON DAY</button>'+
 '<button type="button" class="cy-go" id="cy-marathonday-race">\u{1F3C1} RUN THE MARATHON</button>'+
 '<div class="cy-note" id="cy-marathonday-msg" aria-live="polite"></div>'; }
function batch1369HTML(){ return marathonDayHTML(); }

/* v1370-v1381 LAYOFF RETURN — first pass after a two-plus-day break vs first pass on back-to-back days, from your own slips */
function layoffReturn(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={},order=[]; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate();
  if(!by[k]){by[k]={day:new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),rows:[]};order.push(k);} by[k].rows.push(r); });
 var lay=[],reg=[],longest=0;
 for(var i=1;i<order.length;i++){ var gap=Math.round((by[order[i]].day-by[order[i-1]].day)/86400000);
  if(gap>longest)longest=gap; if(gap>=2)lay.push(by[order[i]].rows[0]); else if(gap===1)reg.push(by[order[i]].rows[0]); }
 if(lay.length<3||reg.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(lay),B=side(reg),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F31E} Fresh off the break — return passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% back-to-back. Rest is a tune-up; protect the layoff.":
  d<=-20?"\u{1F9CA} Rusty return — first passes after a break win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% back-to-back. Take a shakedown pass before the money run.":
  "\u2696\uFE0F No layoff effect — return passes "+Math.round(A.winPct)+"%, back-to-back openers "+Math.round(B.winPct)+"%. The calendar is not the variable.";
 return {lay:A,reg:B,longest:longest,delta:d,verdict:verdict}; }
function layoffReturnText(){ var t=layoffReturn();
 if(!t) return "SPOOL CLUB LAYOFF RETURN\nLog returns after two-plus-day breaks and your layoff record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB LAYOFF RETURN\nAfter a break: "+Math.round(t.lay.winPct)+"% wins ("+t.lay.wins+" of "+t.lay.n+") \u00B7 back-to-back: "+Math.round(t.reg.winPct)+"% ("+t.reg.wins+" of "+t.reg.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function layoffReturnHTML(){ var t=layoffReturn(),body;
 if(!t) body='<div class="cy-note">Log first passes after two-plus-day breaks plus back-to-back days — this card checks whether rest sharpens you or rust sets in.</div>';
 else body='<div class="cy-note">\u{1F31E} After a break: <b>'+Math.round(t.lay.winPct)+'% wins</b> ('+t.lay.wins+' of '+t.lay.n+' return passes, longest break '+t.longest+' days), avg '+t.lay.avgEt.toFixed(2)+'s, best '+t.lay.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F501} Back-to-back openers: <b>'+Math.round(t.reg.winPct)+'% wins</b> ('+t.reg.wins+' of '+t.reg.n+'), avg '+t.reg.avgEt.toFixed(2)+'s, best '+t.reg.best.toFixed(2)+'s \u00B7 return edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, first pass of each day only.</div>';
 return '<hr style="border-color:#00838f;margin:14px 0"><div class="cy-h" style="color:#00838f">\u{1F31E} LAYOFF RETURN</div>'+body+
 '<button type="button" id="cy-layoffreturn-copy">COPY LAYOFF RETURN</button>'+
 '<button type="button" class="cy-go" id="cy-layoffreturn-race">\u{1F3C1} SHAKE OFF THE RUST</button>'+
 '<div class="cy-note" id="cy-layoffreturn-msg" aria-live="polite"></div>'; }
function batch1381HTML(){ return layoffReturnHTML(); }

/* v1382-v1393 RIVAL VARIETY — days facing three-plus different rivals vs days locked on one or two, from your own slips */
function rivalVariety(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.rival;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var wide=[],narrow=[],wd=0,nd=0,widest=null;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length<3)return;
  var names={}; day.forEach(function(r){names[r.rival]=1;}); var c=Object.keys(names).length;
  if(!widest||c>widest.c)widest={c:c,rival:day[0].rival};
  if(c>=3){wd++;wide=wide.concat(day);}else{nd++;narrow=narrow.concat(day);} });
 if(wide.length<3||narrow.length<3||!wd||!nd) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(wide),B=side(narrow),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F310} Field hunter — wide-open days win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% locked on familiar faces. Variety keeps you sharp; work the whole field.":
  d<=-20?"\u{1F3AF} Grudge specialist — narrow days win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% spread across the field. Pick your names and drain them.":
  "\u2696\uFE0F No variety effect — wide days "+Math.round(A.winPct)+"%, narrow days "+Math.round(B.winPct)+"%. The field size is not the variable.";
 return {wide:A,narrow:B,wideDays:wd,narrowDays:nd,widest:widest,delta:d,verdict:verdict}; }
function rivalVarietyText(){ var t=rivalVariety();
 if(!t) return "SPOOL CLUB RIVAL VARIETY\nLog multi-pass days against varied fields and your variety record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RIVAL VARIETY\nWide-field days: "+Math.round(t.wide.winPct)+"% wins ("+t.wide.wins+" of "+t.wide.n+") \u00B7 narrow days: "+Math.round(t.narrow.winPct)+"% ("+t.narrow.wins+" of "+t.narrow.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rivalVarietyHTML(){ var t=rivalVariety(),body;
 if(!t) body='<div class="cy-note">Log three-plus-pass days both spread across rivals and locked on one or two — this card checks whether the wide field or the grudge suits you.</div>';
 else body='<div class="cy-note">\u{1F310} Wide-field days: <b>'+Math.round(t.wide.winPct)+'% wins</b> ('+t.wide.wins+' of '+t.wide.n+' passes over '+t.wideDays+' days, widest field '+t.widest.c+' rivals), avg '+t.wide.avgEt.toFixed(2)+'s, best '+t.wide.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3AF} Narrow days: <b>'+Math.round(t.narrow.winPct)+'% wins</b> ('+t.narrow.wins+' of '+t.narrow.n+' over '+t.narrowDays+' days), avg '+t.narrow.avgEt.toFixed(2)+'s, best '+t.narrow.best.toFixed(2)+'s \u00B7 variety edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, three-plus-pass days only.</div>';
 return '<hr style="border-color:#6a1b9a;margin:14px 0"><div class="cy-h" style="color:#6a1b9a">\u{1F310} RIVAL VARIETY</div>'+body+
 '<button type="button" id="cy-rivalvariety-copy">COPY RIVAL VARIETY</button>'+
 '<button type="button" class="cy-go" id="cy-rivalvariety-race">\u{1F3C1} WORK THE FIELD</button>'+
 '<div class="cy-note" id="cy-rivalvariety-msg" aria-live="polite"></div>'; }
function batch1393HTML(){ return rivalVarietyHTML(); }

/* v1394-v1405 SAME-RIVAL STREAK — third-plus straight pass against one rival vs the first two of the run */
function sameRivalStreak(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.rival;}).slice().sort(function(a,b){return a.ts-b.ts;});
 if(log.length<10) return null;
 var deep=[],early=[],run=0,prev=null,longest=null;
 log.forEach(function(r){ run=(r.rival===prev)?run+1:1; prev=r.rival;
  if(!longest||run>longest.n)longest={n:run,rival:r.rival};
  if(run>=3)deep.push(r); else early.push(r); });
 if(deep.length<3||early.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(deep),B=side(early),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F525} Grudge settler — deep into a run against one rival you win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on the first two looks. Stay on them; you solve people."
  :d<=-20?"\u{1F9E0} They read you — deep-run passes win only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% early. By pass three they have your number; hop the field."
  :"\u2696\uFE0F No streak effect — deep runs "+Math.round(A.winPct)+"%, first looks "+Math.round(B.winPct)+"%. Familiarity is not the variable.";
 return {deep:A,early:B,longest:longest,delta:d,verdict:verdict}; }
function sameRivalText(){ var t=sameRivalStreak();
 if(!t) return "SPOOL CLUB SAME-RIVAL STREAK\nLog runs of three-plus against one rival and your streak record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SAME-RIVAL STREAK\nDeep in the run: "+Math.round(t.deep.winPct)+"% wins ("+t.deep.wins+" of "+t.deep.n+") \u00B7 first two looks: "+Math.round(t.early.winPct)+"% ("+t.early.wins+" of "+t.early.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sameRivalHTML(){ var t=sameRivalStreak(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes with a few three-in-a-row runs against one rival — this card checks whether you solve a rival or they solve you.</div>';
 else body='<div class="cy-note">\u{1F525} Deep in the run: <b>'+Math.round(t.deep.winPct)+'% wins</b> ('+t.deep.wins+' of '+t.deep.n+' passes), avg '+t.deep.avgEt.toFixed(2)+'s, best '+t.deep.best.toFixed(2)+'s. Longest run: '+t.longest.n+' straight vs '+esc(t.longest.rival)+'.</div>'+
  '<div class="cy-note">\u{1F440} First two looks: <b>'+Math.round(t.early.winPct)+'% wins</b> ('+t.early.wins+' of '+t.early.n+'), avg '+t.early.avgEt.toFixed(2)+'s, best '+t.early.best.toFixed(2)+'s \u00B7 streak edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in run order.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} SAME-RIVAL STREAK</div>'+body+
 '<button type="button" id="cy-samerival-copy">COPY SAME-RIVAL STREAK</button>'+
 '<button type="button" class="cy-go" id="cy-samerival-race">\u{1F3C1} STAY ON THEM</button>'+
 '<div class="cy-note" id="cy-samerival-msg" aria-live="polite"></div>'; }
function batch1405HTML(){ return sameRivalHTML(); }

/* v1406-v1417 CAR VARIETY — days driving three-plus different cars vs days locked into one or two */
function carVariety(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.car;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var wide=[],narrow=[],wd=0,nd=0,widest=null;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length<3)return;
  var counts={},top=null; day.forEach(function(r){counts[r.car]=(counts[r.car]||0)+1; if(!top||counts[r.car]>counts[top])top=r.car;});
  var c=Object.keys(counts).length;
  if(!widest||c>widest.c)widest={c:c,car:top};
  if(c>=3){wd++;wide=wide.concat(day);}else{nd++;narrow=narrow.concat(day);} });
 if(wide.length<3||narrow.length<3||!wd||!nd) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(wide),B=side(narrow),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F3CE}\uFE0F Rotation racer — wide-garage days win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% locked into one or two cars. Fresh seats keep your hands honest."
  :d<=-20?"\u{1F511} One-key racer — narrow days win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% spread across the garage. Pick your weapon and live in it."
  :"\u2696\uFE0F No variety effect — wide days "+Math.round(A.winPct)+"%, narrow days "+Math.round(B.winPct)+"%. The seat count is not the variable.";
 return {wide:A,narrow:B,wideDays:wd,narrowDays:nd,widest:widest,delta:d,verdict:verdict}; }
function carVarietyText(){ var t=carVariety();
 if(!t) return "SPOOL CLUB CAR VARIETY\nLog multi-pass days both rotating cars and locked in, and your variety record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CAR VARIETY\nWide-garage days: "+Math.round(t.wide.winPct)+"% wins ("+t.wide.wins+" of "+t.wide.n+") \u00B7 narrow days: "+Math.round(t.narrow.winPct)+"% ("+t.narrow.wins+" of "+t.narrow.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function carVarietyHTML(){ var t=carVariety(),body;
 if(!t) body='<div class="cy-note">Log three-plus-pass days both rotating through three-plus cars and locked into one or two — this card checks whether the wide garage or the one key suits you.</div>';
 else body='<div class="cy-note">\u{1F3CE}\uFE0F Wide-garage days: <b>'+Math.round(t.wide.winPct)+'% wins</b> ('+t.wide.wins+' of '+t.wide.n+' passes over '+t.wideDays+' days, widest garage '+t.widest.c+' cars, led by '+esc(t.widest.car)+'), avg '+t.wide.avgEt.toFixed(2)+'s, best '+t.wide.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F511} Narrow days: <b>'+Math.round(t.narrow.winPct)+'% wins</b> ('+t.narrow.wins+' of '+t.narrow.n+' over '+t.narrowDays+' days), avg '+t.narrow.avgEt.toFixed(2)+'s, best '+t.narrow.best.toFixed(2)+'s \u00B7 variety edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, three-plus-pass days only.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F3CE}\uFE0F CAR VARIETY</div>'+body+
 '<button type="button" id="cy-carvariety-copy">COPY CAR VARIETY</button>'+
 '<button type="button" class="cy-go" id="cy-carvariety-race">\u{1F3C1} ROTATE THE GARAGE</button>'+
 '<div class="cy-note" id="cy-carvariety-msg" aria-live="polite"></div>'; }
function batch1417HTML(){ return carVarietyHTML(); }

/* v1418-v1429 MATCHUP LOCK — your most repeated car-vs-rival pairing vs every other pairing */
function matchupLock(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car&&r.rival;});
 var counts={},top=null; log.forEach(function(r){ var k=r.car+"\u0001"+r.rival; counts[k]=(counts[k]||0)+1; if(!top||counts[k]>counts[top])top=k; });
 if(!top||counts[top]<3) return null;
 var lock=log.filter(function(r){return r.car+"\u0001"+r.rival===top;}),other=log.filter(function(r){return r.car+"\u0001"+r.rival!==top;});
 if(other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(lock),B=side(other),d=A.winPct-B.winPct,parts=top.split("\u0001");
 var verdict=d>=20?"\u{1F512} Locked in — your repeat pairing wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% everywhere else. You have that matchup solved, keep booking it."
  :d<=-20?"\u{1F513} Bad lock — your repeat pairing wins only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% elsewhere. Change the car or change the rival."
  :"\u2696\uFE0F No lock effect — repeat pairing "+Math.round(A.winPct)+"%, everything else "+Math.round(B.winPct)+"%. Familiarity is not deciding it.";
 return {lock:A,other:B,car:parts[0],rival:parts[1],delta:d,verdict:verdict}; }
function matchupLockText(){ var t=matchupLock();
 if(!t) return "SPOOL CLUB MATCHUP LOCK\nRepeat one car-vs-rival pairing three-plus times and your lock record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MATCHUP LOCK\n"+t.car+" vs "+t.rival+": "+Math.round(t.lock.winPct)+"% wins ("+t.lock.wins+" of "+t.lock.n+") \u00B7 other pairings: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function matchupLockHTML(){ var t=matchupLock(),body;
 if(!t) body='<div class="cy-note">Repeat the same car against the same rival three-plus times, with three-plus passes in other pairings — this card checks whether your favorite matchup is a lock or a trap.</div>';
 else body='<div class="cy-note">\u{1F512} Repeat pairing: <b>'+esc(t.car)+' vs '+esc(t.rival)+'</b> — <b>'+Math.round(t.lock.winPct)+'% wins</b> ('+t.lock.wins+' of '+t.lock.n+'), avg '+t.lock.avgEt.toFixed(2)+'s, best '+t.lock.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F500} Other pairings: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s, best '+t.other.best.toFixed(2)+'s \u00B7 lock edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#ffd54f;margin:14px 0"><div class="cy-h" style="color:#ffd54f">\u{1F512} MATCHUP LOCK</div>'+body+
 '<button type="button" id="cy-matchuplock-copy">COPY MATCHUP LOCK</button>'+
 '<button type="button" class="cy-go" id="cy-matchuplock-race">\u{1F3C1} RUN THE LOCK</button>'+
 '<div class="cy-note" id="cy-matchuplock-msg" aria-live="polite"></div>'; }
function batch1429HTML(){ return matchupLockHTML(); }

/* v1430-v1441 MPH PB CHASE — the pass right after a new trap-speed personal best vs every other pass */
function mphPbChase(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var chase=[],other=[],best=-1,top=null,pbs=0,prevPb=false;
 log.forEach(function(r,i){ if(i>0){ if(prevPb)chase.push(r); else other.push(r); }
  var isPb=r.mph>best; if(isPb){best=r.mph;top=r;if(i>0)pbs++;} prevPb=isPb&&i>0; });
 if(chase.length<2||other.length<3||!top) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(chase),B=side(other),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F680} Top-end fuel \u2014 after a trap PB you win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on ordinary passes. Big mph lights the next one too."
  :d<=-20?"\u{1F4C9} MPH hangover \u2014 after a trap PB you win only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% otherwise. Chasing the number costs the light."
  :"\u2696\uFE0F No mph pressure \u2014 post-PB passes "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. The trap board is not in your head.";
 return {chase:A,other:B,pbs:pbs,topMph:best,topCar:top.car||"",delta:d,verdict:verdict}; }
function mphPbText(){ var t=mphPbChase();
 if(!t) return "SPOOL CLUB MPH PB CHASE\nSet a new trap-speed best, then race again — your post-PB record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MPH PB CHASE\nAfter a trap PB: "+Math.round(t.chase.winPct)+"% wins ("+t.chase.wins+" of "+t.chase.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function mphPbHTML(){ var t=mphPbChase(),body;
 if(!t) body='<div class="cy-note">Set a new trap-speed personal best, then make the next pass — twice over, with three-plus ordinary passes logged — and this card checks whether big mph fuels you or haunts you.</div>';
 else body='<div class="cy-note">\u{1F680} After a trap PB ('+t.pbs+' new bests, top '+t.topMph.toFixed(1)+' mph'+(t.topCar?' in '+esc(t.topCar):'')+'): <b>'+Math.round(t.chase.winPct)+'% wins</b> ('+t.chase.wins+' of '+t.chase.n+'), avg '+t.chase.avgEt.toFixed(2)+'s, best '+t.chase.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s, best '+t.other.best.toFixed(2)+'s \u00B7 chase edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in run order.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F680} MPH PB CHASE</div>'+body+
 '<button type="button" id="cy-mphpb-copy">COPY MPH PB CHASE</button>'+
 '<button type="button" class="cy-go" id="cy-mphpb-race">\u{1F3C1} CHASE THE MPH</button>'+
 '<div class="cy-note" id="cy-mphpb-msg" aria-live="polite"></div>'; }
function batch1441HTML(){ return mphPbHTML(); }

/* v1442-v1453 GAP TEMPO — quick-turnaround passes vs long-gap passes, same day */
function gapTempo(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var quick=[],long=[],fastest=null;
 for(var i=1;i<log.length;i++){ var gap=(log[i].ts-log[i-1].ts)/60000;
  var d1=new Date(log[i].ts),d0=new Date(log[i-1].ts);
  if(d1.getFullYear()!==d0.getFullYear()||d1.getMonth()!==d0.getMonth()||d1.getDate()!==d0.getDate()) continue;
  if(gap<=15){quick.push(log[i]); if(!fastest||gap<fastest.gap)fastest={gap:gap,car:log[i].car||""};}
  else if(gap>=120) long.push(log[i]); }
 if(quick.length<3||long.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(quick),B=side(long),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F525} Hot-lap racer \u2014 quick turnarounds win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% after long gaps. Keep the tires warm and roll straight back in."
  :d<=-20?"\u{1F9CA} Cool-down racer \u2014 long gaps win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% on quick turnarounds. Breathe between passes; rushing costs you."
  :"\u2696\uFE0F No tempo effect \u2014 quick turnarounds "+Math.round(A.winPct)+"%, long gaps "+Math.round(B.winPct)+"%. The clock between passes is not deciding it.";
 return {quick:A,long:B,fastest:fastest,delta:d,verdict:verdict}; }
function gapTempoText(){ var t=gapTempo();
 if(!t) return "SPOOL CLUB GAP TEMPO\nLog same-day passes both back-to-back and hours apart, and your tempo record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB GAP TEMPO\nQuick turnaround: "+Math.round(t.quick.winPct)+"% wins ("+t.quick.wins+" of "+t.quick.n+") \u00B7 long gap: "+Math.round(t.long.winPct)+"% ("+t.long.wins+" of "+t.long.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function gapTempoHTML(){ var t=gapTempo(),body;
 if(!t) body='<div class="cy-note">Log same-day passes both within fifteen minutes of the last one and two-plus hours apart, three-plus each — this card checks whether hot laps or cool-downs suit you.</div>';
 else body='<div class="cy-note">\u{1F525} Quick turnaround (15 min or less'+(t.fastest?', fastest '+Math.max(1,Math.round(t.fastest.gap))+' min'+(t.fastest.car?' in '+esc(t.fastest.car):''):'')+'): <b>'+Math.round(t.quick.winPct)+'% wins</b> ('+t.quick.wins+' of '+t.quick.n+'), avg '+t.quick.avgEt.toFixed(2)+'s, best '+t.quick.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F9CA} Long gap (2+ hours): <b>'+Math.round(t.long.winPct)+'% wins</b> ('+t.long.wins+' of '+t.long.n+'), avg '+t.long.avgEt.toFixed(2)+'s, best '+t.long.best.toFixed(2)+'s \u00B7 tempo edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, same-day gaps only.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{23F1}\uFE0F GAP TEMPO</div>'+body+
 '<button type="button" id="cy-gaptempo-copy">COPY GAP TEMPO</button>'+
 '<button type="button" class="cy-go" id="cy-gaptempo-race">\u{1F3C1} ROLL BACK IN</button>'+
 '<div class="cy-note" id="cy-gaptempo-msg" aria-live="polite"></div>'; }
function batch1453HTML(){ return gapTempoHTML(); }

/* v1454-v1465 DOUBLEHEADER — exactly-two-pass days vs every other multi-pass day */
function doubleheader(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var dbl=[],other=[],dd=0,od=0,bestDbl=null;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length<2)return;
  if(day.length===2){dd++;dbl=dbl.concat(day); day.forEach(function(r){if(!bestDbl||r.et<bestDbl.et)bestDbl=r;});}
  else{od++;other=other.concat(day);} });
 if(dbl.length<4||other.length<3||!dd||!od) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(dbl),B=side(other),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{270C}\uFE0F Doubleheader specialist \u2014 two-and-done days win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on longer days. Two clean shots is your format."
  :d<=-20?"\u{1F3C1} Long-day racer \u2014 bigger days win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% on doubleheaders. You need reps to find it; stay out longer."
  :"\u2696\uFE0F No doubleheader effect \u2014 two-pass days "+Math.round(A.winPct)+"%, longer days "+Math.round(B.winPct)+"%. Day length is not deciding it.";
 return {dbl:A,other:B,dblDays:dd,otherDays:od,bestCar:bestDbl?(bestDbl.car||""):"",delta:d,verdict:verdict}; }
function doubleheaderText(){ var t=doubleheader();
 if(!t) return "SPOOL CLUB DOUBLEHEADER\nLog two-pass days and longer days, and your doubleheader record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DOUBLEHEADER\nTwo-pass days: "+Math.round(t.dbl.winPct)+"% wins ("+t.dbl.wins+" of "+t.dbl.n+") \u00B7 longer days: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function doubleheaderHTML(){ var t=doubleheader(),body;
 if(!t) body='<div class="cy-note">Log two-plus exactly-two-pass days and a longer multi-pass day — this card checks whether two clean shots or a long session suits you.</div>';
 else body='<div class="cy-note">\u{270C}\uFE0F Two-pass days: <b>'+Math.round(t.dbl.winPct)+'% wins</b> ('+t.dbl.wins+' of '+t.dbl.n+' passes over '+t.dblDays+' days'+(t.bestCar?', best in '+esc(t.bestCar):'')+'), avg '+t.dbl.avgEt.toFixed(2)+'s, best '+t.dbl.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3C1} Longer days: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+' over '+t.otherDays+' days), avg '+t.other.avgEt.toFixed(2)+'s, best '+t.other.best.toFixed(2)+'s \u00B7 doubleheader edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, multi-pass days only.</div>';
 return '<hr style="border-color:#b388ff;margin:14px 0"><div class="cy-h" style="color:#b388ff">\u{270C}\uFE0F DOUBLEHEADER</div>'+body+
 '<button type="button" id="cy-doubleheader-copy">COPY DOUBLEHEADER</button>'+
 '<button type="button" class="cy-go" id="cy-doubleheader-race">\u{1F3C1} RUN THE DOUBLE</button>'+
 '<div class="cy-note" id="cy-doubleheader-msg" aria-live="polite"></div>'; }
function batch1465HTML(){ return doubleheaderHTML(); }

/* v1466-v1477 BOOKENDS — first and last pass of each multi-pass day vs the middle passes */
function bookends(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var ends=[],mid=[],days=0,bestEnd=null;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length<3)return; days++;
  [day[0],day[day.length-1]].forEach(function(r){ends.push(r); if(!bestEnd||r.et<bestEnd.et)bestEnd=r;});
  for(var i=1;i<day.length-1;i++) mid.push(day[i]); });
 if(ends.length<4||mid.length<3||days<2) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(ends),B=side(mid),d=A.winPct-B.winPct;
 var verdict=d>=20?"\u{1F4DA} Bookend racer \u2014 first and last passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% in the middle. You open and close; the middle is where you leak."
  :d<=-20?"\u{1F525} Middle burner \u2014 middle passes win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% on the bookends. Once settled you fly; guard the opener and the closer."
  :"\u2696\uFE0F No bookend effect \u2014 bookends "+Math.round(A.winPct)+"%, middle "+Math.round(B.winPct)+"%. Where a pass sits in the day is not deciding it.";
 return {ends:A,mid:B,days:days,bestCar:bestEnd?(bestEnd.car||""):"",delta:d,verdict:verdict}; }
function bookendsText(){ var t=bookends();
 if(!t) return "SPOOL CLUB BOOKENDS\nLog multi-pass days, and your bookend record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB BOOKENDS\nBookends: "+Math.round(t.ends.winPct)+"% wins ("+t.ends.wins+" of "+t.ends.n+") \u00B7 middle: "+Math.round(t.mid.winPct)+"% ("+t.mid.wins+" of "+t.mid.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function bookendsHTML(){ var t=bookends(),body;
 if(!t) body='<div class="cy-note">Log two-plus days of three or more passes — this card checks whether you win on the bookends or burn in the middle.</div>';
 else body='<div class="cy-note">\u{1F4DA} Bookends (first + last): <b>'+Math.round(t.ends.winPct)+'% wins</b> ('+t.ends.wins+' of '+t.ends.n+' over '+t.days+' days'+(t.bestCar?', best in '+esc(t.bestCar):'')+'), avg '+t.ends.avgEt.toFixed(2)+'s, best '+t.ends.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F525} Middle passes: <b>'+Math.round(t.mid.winPct)+'% wins</b> ('+t.mid.wins+' of '+t.mid.n+'), avg '+t.mid.avgEt.toFixed(2)+'s, best '+t.mid.best.toFixed(2)+'s \u00B7 bookend edge '+(t.delta>=0?'+':'')+Math.round(t.delta)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, days of three-plus only.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F4DA} BOOKENDS</div>'+body+
 '<button type="button" id="cy-bookends-copy">COPY BOOKENDS</button>'+
 '<button type="button" class="cy-go" id="cy-bookends-race">\u{1F3C1} CLOSE THE BOOK</button>'+
 '<div class="cy-note" id="cy-bookends-msg" aria-live="polite"></div>'; }
function batch1477HTML(){ return bookendsHTML(); }

/* v1478-v1489 CLEAN SWEEP — all-win days vs mixed multi-pass days */
function cleanSweep(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var sweep=[],mixed=[],sd=0,md=0,bestSweep=null;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length<2)return;
  if(day.every(function(r){return r.win;})){sd++;sweep=sweep.concat(day); day.forEach(function(r){if(!bestSweep||r.et<bestSweep.et)bestSweep=r;});}
  else{md++;mixed=mixed.concat(day);} });
 if(sd<1||md<1||sweep.length<2||mixed.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(sweep),B=side(mixed),rate=sd/(sd+md)*100;
 var verdict=rate>=40?"\u{1F9F9} Sweep artist \u2014 "+sd+" of "+(sd+md)+" multi-pass days were clean sweeps. When you show up locked, nobody takes a round off you."
  :rate<=15?"\u{1F3C1} Mixed-day grinder \u2014 only "+sd+" clean sweep"+(sd===1?"":"s")+" in "+(sd+md)+" multi-pass days. You trade rounds; stringing a whole day together is the next level."
  :"\u2696\uFE0F Sweeps come and go \u2014 "+sd+" of "+(sd+md)+" multi-pass days swept clean. The broom is real, just not every day.";
 return {sweep:A,mixed:B,sweepDays:sd,mixedDays:md,rate:rate,bestCar:bestSweep?(bestSweep.car||""):"",verdict:verdict}; }
function cleanSweepText(){ var t=cleanSweep();
 if(!t) return "SPOOL CLUB CLEAN SWEEP\nLog multi-pass days, and your sweep record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CLEAN SWEEP\nClean sweeps: "+t.sweepDays+" of "+(t.sweepDays+t.mixedDays)+" multi-pass days \u00B7 mixed days: "+Math.round(t.mixed.winPct)+"% wins ("+t.mixed.wins+" of "+t.mixed.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function cleanSweepHTML(){ var t=cleanSweep(),body;
 if(!t) body='<div class="cy-note">Log multi-pass days with at least one all-win day and one mixed day — this card counts your clean sweeps.</div>';
 else body='<div class="cy-note">\u{1F9F9} Clean-sweep days: <b>'+t.sweepDays+' of '+(t.sweepDays+t.mixedDays)+'</b> multi-pass days ('+Math.round(t.rate)+'%)'+(t.bestCar?', best sweep pass in '+esc(t.bestCar):'')+', avg '+t.sweep.avgEt.toFixed(2)+'s, best '+t.sweep.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3C1} Mixed days: <b>'+Math.round(t.mixed.winPct)+'% wins</b> ('+t.mixed.wins+' of '+t.mixed.n+' over '+t.mixedDays+' days), avg '+t.mixed.avgEt.toFixed(2)+'s, best '+t.mixed.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, multi-pass days only.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F9F9} CLEAN SWEEP</div>'+body+
 '<button type="button" id="cy-cleansweep-copy">COPY CLEAN SWEEP</button>'+
 '<button type="button" class="cy-go" id="cy-cleansweep-race">\u{1F3C1} BRING THE BROOM</button>'+
 '<div class="cy-note" id="cy-cleansweep-msg" aria-live="polite"></div>'; }
function batch1489HTML(){ return cleanSweepHTML(); }

/* v1490-v1501 TWO-DAY FORM — passes in back-to-back day runs vs isolated days */
function twoDayForm(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5); (by[k]=by[k]||[]).push(r); });
 var days=Object.keys(by).map(Number).sort(function(a,b){return a-b;}),run=[],iso=[],longest=0,cur=1;
 days.forEach(function(k,i){ var inRun=(days[i-1]===k-1||days[i+1]===k+1); if(inRun)run=run.concat(by[k]); else iso=iso.concat(by[k]);
  if(i&&days[i-1]===k-1){cur++;}else cur=1; if(cur>longest)longest=cur; });
 if(run.length<3||iso.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(run),B=side(iso),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Momentum racer \u2014 back-to-back days lift you "+Math.round(edge)+" points. Keep the streak alive, champ."
  :edge<=-15?"\u{1F9CA} Fresh-start racer \u2014 isolated days beat your streak days by "+Math.round(-edge)+" points. Rest is your tune-up."
  :"\u2696\uFE0F Same racer either way \u2014 streak days and isolated days land within "+Math.abs(Math.round(edge))+" points. The calendar does not move you.";
 return {run:A,iso:B,edge:edge,longest:longest,verdict:verdict}; }
function twoDayFormText(){ var t=twoDayForm();
 if(!t) return "SPOOL CLUB TWO-DAY FORM\nLog passes on back-to-back days and isolated days, and your form appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWO-DAY FORM\nBack-to-back days: "+Math.round(t.run.winPct)+"% wins ("+t.run.wins+" of "+t.run.n+") \u00B7 isolated days: "+Math.round(t.iso.winPct)+"% ("+t.iso.wins+" of "+t.iso.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twoDayFormHTML(){ var t=twoDayForm(),body;
 if(!t) body='<div class="cy-note">Log passes on back-to-back days and on isolated days — this card checks whether momentum helps you.</div>';
 else body='<div class="cy-note">\u{1F525} Back-to-back days: <b>'+Math.round(t.run.winPct)+'% wins</b> ('+t.run.wins+' of '+t.run.n+', longest run '+t.longest+' days), avg '+t.run.avgEt.toFixed(2)+'s, best '+t.run.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F9CA} Isolated days: <b>'+Math.round(t.iso.winPct)+'% wins</b> ('+t.iso.wins+' of '+t.iso.n+'), avg '+t.iso.avgEt.toFixed(2)+'s, best '+t.iso.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F525} TWO-DAY FORM</div>'+body+
 '<button type="button" id="cy-twodayform-copy">COPY TWO-DAY FORM</button>'+
 '<button type="button" class="cy-go" id="cy-twodayform-race">\u{1F525} KEEP THE STREAK</button>'+
 '<div class="cy-note" id="cy-twodayform-msg" aria-live="polite"></div>'; }

function batch1501HTML(){ return twoDayFormHTML(); }

/* v1502-v1513 ODD/EVEN PASS — odd-numbered passes of the day vs even-numbered */
function oddEven(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var odd=[],even=[],bestOdd=null;
 Object.keys(by).forEach(function(k){ by[k].forEach(function(r,i){ if(i%2===0){odd.push(r); if(!bestOdd||r.et<bestOdd.et)bestOdd=r;} else even.push(r); }); });
 if(odd.length<3||even.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(odd),B=side(even),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F3B2} Odd-pass weapon \u2014 your 1st, 3rd, 5th passes run "+Math.round(edge)+" points hotter. Open strong, champ."
  :edge<=-15?"\u{1F3B2} Even-pass weapon \u2014 your 2nd, 4th, 6th passes run "+Math.round(-edge)+" points hotter. You need one to settle, then you strike."
  :"\u2696\uFE0F No odd/even curse \u2014 both sides land within "+Math.abs(Math.round(edge))+" points. Every pass is live.";
 return {odd:A,even:B,edge:edge,bestCar:bestOdd?(bestOdd.car||""):"",verdict:verdict}; }
function oddEvenText(){ var t=oddEven();
 if(!t) return "SPOOL CLUB ODD/EVEN PASS\nLog multi-pass days, and your odd/even split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB ODD/EVEN PASS\nOdd passes: "+Math.round(t.odd.winPct)+"% wins ("+t.odd.wins+" of "+t.odd.n+") \u00B7 even passes: "+Math.round(t.even.winPct)+"% ("+t.even.wins+" of "+t.even.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function oddEvenHTML(){ var t=oddEven(),body;
 if(!t) body='<div class="cy-note">Log multi-pass days — this card splits your odd-numbered passes from your even ones.</div>';
 else body='<div class="cy-note">\u{1F3B2} Odd passes (1st, 3rd, 5th\u2026): <b>'+Math.round(t.odd.winPct)+'% wins</b> ('+t.odd.wins+' of '+t.odd.n+')'+(t.bestCar?', best odd pass in '+esc(t.bestCar):'')+', avg '+t.odd.avgEt.toFixed(2)+'s, best '+t.odd.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3B2} Even passes (2nd, 4th, 6th\u2026): <b>'+Math.round(t.even.winPct)+'% wins</b> ('+t.even.wins+' of '+t.even.n+'), avg '+t.even.avgEt.toFixed(2)+'s, best '+t.even.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, counted within each day.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F3B2} ODD/EVEN PASS</div>'+body+
 '<button type="button" id="cy-oddeven-copy">COPY ODD/EVEN PASS</button>'+
 '<button type="button" class="cy-go" id="cy-oddeven-race">\u{1F3B2} ROLL THE NEXT ONE</button>'+
 '<div class="cy-note" id="cy-oddeven-msg" aria-live="polite"></div>'; }

function batch1513HTML(){ return oddEvenHTML(); }

/* v1514-v1525 HOUR HAND — passes in the first 30 minutes of a race day vs later passes */
function hourHand(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var early=[],late=[],bestEarly=null;
 Object.keys(by).forEach(function(k){ var day=by[k],t0=day[0].ts; day.forEach(function(r){ if(r.ts-t0<=30*60*1000){early.push(r); if(!bestEarly||r.et<bestEarly.et)bestEarly=r;} else late.push(r); }); });
 if(early.length<3||late.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(early),B=side(late),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F550} Fast starter \u2014 your first half hour runs "+Math.round(edge)+" points hotter. Strike while the track is fresh."
  :edge<=-15?"\u{1F550} Slow burn \u2014 passes after the first half hour run "+Math.round(-edge)+" points hotter. Give yourself time to dial in."
  :"\u2696\uFE0F No hour-hand effect \u2014 early and late passes land within "+Math.abs(Math.round(edge))+" points. The clock does not own you.";
 return {early:A,late:B,edge:edge,bestCar:bestEarly?(bestEarly.car||""):"",verdict:verdict}; }
function hourHandText(){ var t=hourHand();
 if(!t) return "SPOOL CLUB HOUR HAND\nLog longer race days, and your early-vs-late split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HOUR HAND\nFirst 30 min: "+Math.round(t.early.winPct)+"% wins ("+t.early.wins+" of "+t.early.n+") \u00B7 later: "+Math.round(t.late.winPct)+"% ("+t.late.wins+" of "+t.late.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function hourHandHTML(){ var t=hourHand(),body;
 if(!t) body='<div class="cy-note">Log race days that run past half an hour \u2014 this card splits your opening passes from your later ones.</div>';
 else body='<div class="cy-note">\u{1F550} First 30 minutes: <b>'+Math.round(t.early.winPct)+'% wins</b> ('+t.early.wins+' of '+t.early.n+')'+(t.bestCar?', best opener in '+esc(t.bestCar):'')+', avg '+t.early.avgEt.toFixed(2)+'s, best '+t.early.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F550} After 30 minutes: <b>'+Math.round(t.late.winPct)+'% wins</b> ('+t.late.wins+' of '+t.late.n+'), avg '+t.late.avgEt.toFixed(2)+'s, best '+t.late.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, timed from each day\u2019s first pass.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">\u{1F550} HOUR HAND</div>'+body+
 '<button type="button" id="cy-hourhand-copy">COPY HOUR HAND</button>'+
 '<button type="button" class="cy-go" id="cy-hourhand-race">\u{1F550} BEAT THE CLOCK</button>'+
 '<div class="cy-note" id="cy-hourhand-msg" aria-live="polite"></div>'; }

function batch1525HTML(){ return hourHandHTML(); }

/* v1526-v1537 STAIRCASE DAY — multi-pass days where every pass got quicker vs days that did not */
function staircaseDay(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var by={}; log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (by[k]=by[k]||[]).push(r); });
 var stair=[],other=[],stairDays=0,otherDays=0,bestStair=null,biggestDrop=0;
 Object.keys(by).forEach(function(k){ var day=by[k]; if(day.length<3) return;
  var down=true; for(var i=1;i<day.length;i++) if(!(day[i].et<day[i-1].et)) down=false;
  if(down){ stairDays++; stair=stair.concat(day); var drop=day[0].et-day[day.length-1].et; if(drop>biggestDrop){biggestDrop=drop;bestStair=day[day.length-1];} }
  else { otherDays++; other=other.concat(day); } });
 if(stair.length<3||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(stair),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1FA9C} Staircase racer \u2014 days you keep getting quicker run "+Math.round(edge)+" points hotter. Chase the next step down."
  :edge<=-15?"\u{1FA9C} Flat-floor racer \u2014 your non-staircase days run "+Math.round(-edge)+" points hotter. A messy day is not a lost day."
  :"\u2696\uFE0F No staircase effect \u2014 both kinds of days land within "+Math.abs(Math.round(edge))+" points. Every pass stands alone.";
 return {stair:A,other:B,edge:edge,stairDays:stairDays,otherDays:otherDays,biggestDrop:biggestDrop,bestCar:bestStair?(bestStair.car||""):"",verdict:verdict}; }
function staircaseDayText(){ var t=staircaseDay();
 if(!t) return "SPOOL CLUB STAIRCASE DAY\nLog multi-pass days, and your staircase split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB STAIRCASE DAY\nStaircase days: "+Math.round(t.stair.winPct)+"% wins ("+t.stair.wins+" of "+t.stair.n+") \u00B7 other days: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function staircaseDayHTML(){ var t=staircaseDay(),body;
 if(!t) body='<div class="cy-note">Log 3+-pass days \u2014 this card finds the days every single pass got quicker than the one before.</div>';
 else body='<div class="cy-note">\u{1FA9C} Staircase days ('+t.stairDays+'): <b>'+Math.round(t.stair.winPct)+'% wins</b> ('+t.stair.wins+' of '+t.stair.n+'), avg '+t.stair.avgEt.toFixed(2)+'s, best '+t.stair.best.toFixed(2)+'s'+(t.biggestDrop?', biggest drop '+t.biggestDrop.toFixed(2)+'s'+(t.bestCar?' finishing in '+esc(t.bestCar):''):'')+'.</div>'+
  '<div class="cy-note">\u{1FA9C} Other multi-pass days ('+t.otherDays+'): <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s, best '+t.other.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes; a staircase needs 3+ passes, each quicker than the last.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1FA9C} STAIRCASE DAY</div>'+body+
 '<button type="button" id="cy-staircase-copy">COPY STAIRCASE DAY</button>'+
 '<button type="button" class="cy-go" id="cy-staircase-race">\u{1FA9C} STEP IT DOWN</button>'+
 '<div class="cy-note" id="cy-staircase-msg" aria-live="polite"></div>'; }

function batch1537HTML(){ return staircaseDayHTML(); }

/* v1538-v1549 TIGHT BAND — slips within a tenth of your median ET vs slips outside that band */
function photoFinish(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;});
 if(log.length<6) return null;
 var ets=log.map(function(r){return r.et;}).slice().sort(function(a,b){return a-b;});
 var med=ets.length%2?ets[(ets.length-1)/2]:(ets[ets.length/2-1]+ets[ets.length/2])/2;
 var tight=[],wide=[],bestTight=null;
 log.forEach(function(r){ if(Math.abs(r.et-med)<=0.05){tight.push(r); if(!bestTight||r.et<bestTight.et)bestTight=r;} else wide.push(r); });
 if(tight.length<3||wide.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(tight),B=side(wide),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F4F8} Tight-band racer \u2014 tight-band slips win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% wide. Repeatability is your weapon."
  :edge<=-15?"\u{1F4F8} Swing racer \u2014 wide slips win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% tight. Your wins live on the swings, not the metronome."
  :"\u2696\uFE0F No tight-band effect \u2014 tight "+Math.round(A.winPct)+"%, wide "+Math.round(B.winPct)+"%. The band is not deciding it.";
 return {tight:A,wide:B,edge:edge,med:med,bestCar:bestTight?(bestTight.car||""):"",verdict:verdict}; }
function photoFinishText(){ var t=photoFinish();
 if(!t) return "SPOOL CLUB TIGHT BAND\nLog more passes, and your tight-band record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TIGHT BAND\nTight band: "+Math.round(t.tight.winPct)+"% wins ("+t.tight.wins+" of "+t.tight.n+") \u00B7 wide: "+Math.round(t.wide.winPct)+"% ("+t.wide.wins+" of "+t.wide.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function photoFinishHTML(){ var t=photoFinish(),body;
 if(!t) body='<div class="cy-note">Log more passes — this card splits slips landing within a tenth of your median ET from the rest.</div>';
 else body='<div class="cy-note">\u{1F4F8} Tight band (\u00B10.05s of '+t.med.toFixed(2)+'s median): <b>'+Math.round(t.tight.winPct)+'% wins</b> ('+t.tight.wins+' of '+t.tight.n+(t.bestCar?', best in '+esc(t.bestCar):'')+'), avg '+t.tight.avgEt.toFixed(2)+'s, best '+t.tight.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F4F8} Outside the band: <b>'+Math.round(t.wide.winPct)+'% wins</b> ('+t.wide.wins+' of '+t.wide.n+'), avg '+t.wide.avgEt.toFixed(2)+'s, best '+t.wide.best.toFixed(2)+'s \u00B7 tight edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, banded around your own median ET.</div>';
 return '<hr style="border-color:#ff8a80;margin:14px 0"><div class="cy-h" style="color:#ff8a80">\u{1F4F8} TIGHT BAND</div>'+body+
 '<button type="button" id="cy-photofinish-copy">COPY TIGHT BAND</button>'+
 '<button type="button" class="cy-go" id="cy-photofinish-race">\u{1F3C1} WIN THE FRAME</button>'+
 '<div class="cy-note" id="cy-photofinish-msg" aria-live="polite"></div>'; }
function batch1549HTML(){ return photoFinishHTML(); }

/* v1550-v1561 PEAK HOUR — your busiest clock hour vs every other hour you race */
function peakHour(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);});
 var by={}; log.forEach(function(r){ var h=new Date(r.ts).getHours(); (by[h]=by[h]||[]).push(r); });
 var peakH=null; Object.keys(by).forEach(function(h){ if(peakH===null||by[h].length>by[peakH].length) peakH=h; });
 if(peakH===null) return null;
 var peak=by[peakH],rest=[],bestPeak=null;
 peak.forEach(function(r){ if(!bestPeak||r.et<bestPeak.et)bestPeak=r; });
 log.forEach(function(r){ if(String(new Date(r.ts).getHours())!==String(peakH)) rest.push(r); });
 if(peak.length<3||rest.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(peak),B=side(rest),edge=A.winPct-B.winPct,h12=((+peakH+11)%12)+1,ampm=(+peakH)<12?"AM":"PM";
 var verdict=edge>=15?"\u{1F525} Peak-hour racer \u2014 your busiest hour wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% elsewhere. Book your races there."
  :edge<=-15?"\u{1F525} Off-peak racer \u2014 other hours win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% at peak. Spread the sessions out."
  :"\u2696\uFE0F No peak-hour effect \u2014 peak "+Math.round(A.winPct)+"%, other hours "+Math.round(B.winPct)+"%. The clock is not deciding it.";
 return {peak:A,rest:B,edge:edge,hour:h12+" "+ampm,bestCar:bestPeak?(bestPeak.car||""):"",verdict:verdict}; }
function peakHourText(){ var t=peakHour();
 if(!t) return "SPOOL CLUB PEAK HOUR\nLog passes across more hours, and your peak-hour record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PEAK HOUR\nPeak hour ("+t.hour+"): "+Math.round(t.peak.winPct)+"% wins ("+t.peak.wins+" of "+t.peak.n+") \u00B7 other hours: "+Math.round(t.rest.winPct)+"% ("+t.rest.wins+" of "+t.rest.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function peakHourHTML(){ var t=peakHour(),body;
 if(!t) body='<div class="cy-note">Log passes across more hours — this card finds your busiest clock hour and grades it.</div>';
 else body='<div class="cy-note">\u{1F525} Peak hour ('+esc(t.hour)+'): <b>'+Math.round(t.peak.winPct)+'% wins</b> ('+t.peak.wins+' of '+t.peak.n+(t.bestCar?', best in '+esc(t.bestCar):'')+'), avg '+t.peak.avgEt.toFixed(2)+'s, best '+t.peak.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F525} Other hours: <b>'+Math.round(t.rest.winPct)+'% wins</b> ('+t.rest.wins+' of '+t.rest.n+'), avg '+t.rest.avgEt.toFixed(2)+'s, best '+t.rest.best.toFixed(2)+'s \u00B7 peak edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by your local clock hour.</div>';
 return '<hr style="border-color:#ffd54f;margin:14px 0"><div class="cy-h" style="color:#ffd54f">\u{1F525} PEAK HOUR</div>'+body+
 '<button type="button" id="cy-peakhour-copy">COPY PEAK HOUR</button>'+
 '<button type="button" class="cy-go" id="cy-peakhour-race">\u{1F3C1} RACE THE PEAK</button>'+
 '<div class="cy-note" id="cy-peakhour-msg" aria-live="polite"></div>'; }
function batch1561HTML(){ return peakHourHTML(); }

/* v1562-v1573 REPEAT SLIP — passes that nearly repeat the previous ET vs passes that jump around */
function repeatSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var repeat=[],jump=[],bestRepeat=null,closest=null;
 for(var i=1;i<log.length;i++){ var d=Math.abs(log[i].et-log[i-1].et);
  if(d<=0.03){ repeat.push(log[i]); if(!bestRepeat||log[i].et<bestRepeat.et)bestRepeat=log[i]; if(closest===null||d<closest)closest=d; }
  else jump.push(log[i]); }
 if(repeat.length<3||jump.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(repeat),B=side(jump),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F501} Repeat-slip racer \u2014 near-repeat passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% when the ET jumps. Bracket brain engaged."
  :edge<=-15?"\u{1F501} Jump racer \u2014 jumping ETs win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% on repeats. Chaos is paying you."
  :"\u2696\uFE0F No repeat effect \u2014 repeats "+Math.round(A.winPct)+"%, jumps "+Math.round(B.winPct)+"%. The last slip is not steering this one.";
 return {repeat:A,jump:B,edge:edge,closest:closest,bestCar:bestRepeat?(bestRepeat.car||""):"",verdict:verdict}; }
function repeatSlipText(){ var t=repeatSlip();
 if(!t) return "SPOOL CLUB REPEAT SLIP\nLog more back-to-back passes, and your repeat-slip record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB REPEAT SLIP\nRepeat slips: "+Math.round(t.repeat.winPct)+"% wins ("+t.repeat.wins+" of "+t.repeat.n+") \u00B7 jumps: "+Math.round(t.jump.winPct)+"% ("+t.jump.wins+" of "+t.jump.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function repeatSlipHTML(){ var t=repeatSlip(),body;
 if(!t) body='<div class="cy-note">Log more back-to-back passes — this card grades passes landing within 0.03s of the pass before.</div>';
 else body='<div class="cy-note">\u{1F501} Repeat slips (\u00B10.03s of previous): <b>'+Math.round(t.repeat.winPct)+'% wins</b> ('+t.repeat.wins+' of '+t.repeat.n+(t.bestCar?', best in '+esc(t.bestCar):'')+'), avg '+t.repeat.avgEt.toFixed(2)+'s, best '+t.repeat.best.toFixed(2)+'s, closest repeat '+t.closest.toFixed(2)+'s apart.</div>'+
  '<div class="cy-note">\u{1F501} Jumping slips: <b>'+Math.round(t.jump.winPct)+'% wins</b> ('+t.jump.wins+' of '+t.jump.n+'), avg '+t.jump.avgEt.toFixed(2)+'s, best '+t.jump.best.toFixed(2)+'s \u00B7 repeat edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each compared with the pass right before it.</div>';
 return '<hr style="border-color:#82b1ff;margin:14px 0"><div class="cy-h" style="color:#82b1ff">\u{1F501} REPEAT SLIP</div>'+body+
 '<button type="button" id="cy-repeatslip-copy">COPY REPEAT SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-repeatslip-race">\u{1F3C1} RUN IT BACK</button>'+
 '<div class="cy-note" id="cy-repeatslip-msg" aria-live="polite"></div>'; }
function batch1573HTML(){ return repeatSlipHTML(); }

/* v1574-v1585 SAME-DAY REMATCH — second meetings with a rival on the same day vs first meetings that day */
function sameDayRematch(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.rival;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var seen={},first=[],rematch=[],bestRematch=null,meetings=0;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()+"|"+r.rival;
  if(seen[k]){ rematch.push(r); meetings++; if(!bestRematch||r.et<bestRematch.et)bestRematch=r; }
  else { seen[k]=1; first.push(r); } });
 if(rematch.length<3||first.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(rematch),B=side(first),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F94A} Same-day solver \u2014 rematches win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on first meetings. You read them and adjust."
  :edge<=-15?"\u{1F94A} They adjust faster \u2014 first meetings win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% in rematches. Change the look before round two."
  :"\u2696\uFE0F No rematch effect \u2014 rematches "+Math.round(A.winPct)+"%, first meetings "+Math.round(B.winPct)+"%. Round two is a fresh coin.";
 return {rematch:A,first:B,edge:edge,meetings:meetings,bestRival:bestRematch?(bestRematch.rival||""):"",bestCar:bestRematch?(bestRematch.car||""):"",verdict:verdict}; }
function sameDayRematchText(){ var t=sameDayRematch();
 if(!t) return "SPOOL CLUB SAME-DAY REMATCH\nFace the same rival twice in a day, and your rematch record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SAME-DAY REMATCH\nSame-day rematches: "+Math.round(t.rematch.winPct)+"% wins ("+t.rematch.wins+" of "+t.rematch.n+") \u00B7 first meetings: "+Math.round(t.first.winPct)+"% ("+t.first.wins+" of "+t.first.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sameDayRematchHTML(){ var t=sameDayRematch(),body;
 if(!t) body='<div class="cy-note">Face the same rival twice in one day — this card grades whether round two goes better than round one.</div>';
 else body='<div class="cy-note">\u{1F94A} Same-day rematches: <b>'+Math.round(t.rematch.winPct)+'% wins</b> ('+t.rematch.wins+' of '+t.rematch.n+(t.bestRival?', best vs '+esc(t.bestRival):'')+(t.bestCar?' in '+esc(t.bestCar):'')+'), avg '+t.rematch.avgEt.toFixed(2)+'s, best '+t.rematch.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F94A} First meetings that day: <b>'+Math.round(t.first.winPct)+'% wins</b> ('+t.first.wins+' of '+t.first.n+'), avg '+t.first.avgEt.toFixed(2)+'s, best '+t.first.best.toFixed(2)+'s \u00B7 rematch edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by rival within each local day.</div>';
 return '<hr style="border-color:#ff80ab;margin:14px 0"><div class="cy-h" style="color:#ff80ab">\u{1F94A} SAME-DAY REMATCH</div>'+body+
 '<button type="button" id="cy-samedayrematch-copy">COPY SAME-DAY REMATCH</button>'+
 '<button type="button" class="cy-go" id="cy-samedayrematch-race">\u{1F3C1} RUN ROUND TWO</button>'+
 '<div class="cy-note" id="cy-samedayrematch-msg" aria-live="polite"></div>'; }
function batch1585HTML(){ return sameDayRematchHTML(); }

/* v1586-v1597 AFTER THE PB — the pass right after a new personal best vs every other pass */
function afterPB(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var best=Infinity,after=[],other=[],pbs=0,bestAfter=null;
 for(var i=0;i<log.length;i++){ var r=log[i];
  if(i>1&&log[i-1].et<bestBefore(log,i)) { after.push(r); if(!bestAfter||r.et<bestAfter.et)bestAfter=r; }
  else if(i>0) other.push(r);
  if(r.et<best){best=r.et;pbs++;} }
 function bestBefore(l,ix){ var b=Infinity; for(var j=0;j<ix-1;j++) if(l[j].et<b)b=l[j].et; return b; }
 if(after.length<3||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(after),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F30A} Wave rider \u2014 passes after a PB win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% otherwise. A best slip lights the next one; stay in the lane."
  :edge<=-15?"\u{1F4C9} PB letdown \u2014 passes after a PB win only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% otherwise. The hero slip spends you; reset before the next launch."
  :"\u2696\uFE0F No PB hangover \u2014 after-PB "+Math.round(A.winPct)+"%, other passes "+Math.round(B.winPct)+"%. A best slip neither carries nor costs you.";
 return {after:A,other:B,edge:edge,pbs:pbs,bestCar:bestAfter?(bestAfter.car||""):"",verdict:verdict}; }
function afterPBText(){ var t=afterPB();
 if(!t) return "SPOOL CLUB AFTER THE PB\nSet a personal best, then log the next pass \u2014 your after-PB record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB AFTER THE PB\nAfter a PB: "+Math.round(t.after.winPct)+"% wins ("+t.after.wins+" of "+t.after.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function afterPBHTML(){ var t=afterPB(),body;
 if(!t) body='<div class="cy-note">Set a personal best, then log the pass after it — this card checks whether a hero slip carries you or spends you.</div>';
 else body='<div class="cy-note">\u{1F30A} Right after a PB: <b>'+Math.round(t.after.winPct)+'% wins</b> ('+t.after.wins+' of '+t.after.n+(t.bestCar?', best follow-up in '+esc(t.bestCar):'')+'), avg '+t.after.avgEt.toFixed(2)+'s, best '+t.after.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s, best '+t.other.best.toFixed(2)+'s \u00B7 after-PB edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes; a PB is the quickest ET so far in that window.</div>';
 return '<hr style="border-color:#64ffda;margin:14px 0"><div class="cy-h" style="color:#64ffda">\u{1F30A} AFTER THE PB</div>'+body+
 '<button type="button" id="cy-afterpb-copy">COPY AFTER THE PB</button>'+
 '<button type="button" class="cy-go" id="cy-afterpb-race">\u{1F3C1} RIDE THE WAVE</button>'+
 '<div class="cy-note" id="cy-afterpb-msg" aria-live="polite"></div>'; }
function batch1597HTML(){ return afterPBHTML(); }

/* v1598-v1609 CONSECUTIVE RIVAL — back-to-back passes against the same rival vs switching rivals */
function consecutiveRival(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.rival;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var repeat=[],fresh=[],bestRepeat=null,longest=1,run=1;
 for(var i=1;i<log.length;i++){ if(log[i].rival===log[i-1].rival){ repeat.push(log[i]); run++; if(run>longest)longest=run; if(!bestRepeat||log[i].et<bestRepeat.et)bestRepeat=log[i]; }
  else { fresh.push(log[i]); run=1; } }
 if(repeat.length<3||fresh.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(repeat),B=side(fresh),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F501} Run-it-back racer \u2014 immediate rematches win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% when you switch rivals. Keep the same car in the other lane."
  :edge<=-15?"\u{1F500} Fresh-face racer \u2014 switching rivals wins "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% back-to-back. They solve you on the repeat; move on."
  :"\u2696\uFE0F No repeat-rival effect \u2014 back-to-back "+Math.round(A.winPct)+"%, fresh rival "+Math.round(B.winPct)+"%. Who is in the other lane is not deciding it.";
 return {repeat:A,fresh:B,edge:edge,longest:longest,bestRival:bestRepeat?(bestRepeat.rival||""):"",bestCar:bestRepeat?(bestRepeat.car||""):"",verdict:verdict}; }
function consecutiveRivalText(){ var t=consecutiveRival();
 if(!t) return "SPOOL CLUB CONSECUTIVE RIVAL\nRace the same rival back-to-back, and your consecutive-rival record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CONSECUTIVE RIVAL\nBack-to-back same rival: "+Math.round(t.repeat.winPct)+"% wins ("+t.repeat.wins+" of "+t.repeat.n+") \u00B7 fresh rival: "+Math.round(t.fresh.winPct)+"% ("+t.fresh.wins+" of "+t.fresh.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function consecutiveRivalHTML(){ var t=consecutiveRival(),body;
 if(!t) body='<div class="cy-note">Race the same rival twice in a row, three-plus times — this card checks whether the immediate rematch helps or hurts.</div>';
 else body='<div class="cy-note">\u{1F501} Back-to-back same rival: <b>'+Math.round(t.repeat.winPct)+'% wins</b> ('+t.repeat.wins+' of '+t.repeat.n+(t.bestRival?', best vs '+esc(t.bestRival):'')+(t.bestCar?' in '+esc(t.bestCar):'')+'), avg '+t.repeat.avgEt.toFixed(2)+'s, best '+t.repeat.best.toFixed(2)+'s, longest run '+t.longest+' straight.</div>'+
  '<div class="cy-note">\u{1F500} Fresh rival: <b>'+Math.round(t.fresh.winPct)+'% wins</b> ('+t.fresh.wins+' of '+t.fresh.n+'), avg '+t.fresh.avgEt.toFixed(2)+'s, best '+t.fresh.best.toFixed(2)+'s \u00B7 repeat edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each compared with the rival right before it.</div>';
 return '<hr style="border-color:#ffab91;margin:14px 0"><div class="cy-h" style="color:#ffab91">\u{1F501} CONSECUTIVE RIVAL</div>'+body+
 '<button type="button" id="cy-consecutiverival-copy">COPY CONSECUTIVE RIVAL</button>'+
 '<button type="button" class="cy-go" id="cy-consecutiverival-race">\u{1F3C1} SAME LANE AGAIN</button>'+
 '<div class="cy-note" id="cy-consecutiverival-msg" aria-live="polite"></div>'; }
function batch1609HTML(){ return consecutiveRivalHTML(); }

/* v1610-v1621 TRAP JUMP — passes where trap speed jumped vs passes where it fell */
function trapJump(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var up=[],down=[],bestUp=null,biggest=0;
 for(var i=1;i<log.length;i++){ var d=log[i].mph-log[i-1].mph;
  if(d>=2){ up.push(log[i]); if(d>biggest){biggest=d;bestUp=log[i];} }
  else if(d<=-2) down.push(log[i]); }
 if(up.length<3||down.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(up),B=side(down),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F4A8} Top-end racer \u2014 when trap speed jumps 2+ mph you win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% when it falls. Feed the top end; mph is paying."
  :edge<=-15?"\u{1F9F2} Launch racer \u2014 trap jumps win only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% when mph falls. Big speed is spinning, not winning; fix the leave."
  :"\u2696\uFE0F No trap-jump effect \u2014 mph up "+Math.round(A.winPct)+"%, mph down "+Math.round(B.winPct)+"%. The speedometer is not deciding it.";
 return {up:A,down:B,edge:edge,biggest:biggest,bestCar:bestUp?(bestUp.car||""):"",verdict:verdict}; }
function trapJumpText(){ var t=trapJump();
 if(!t) return "SPOOL CLUB TRAP JUMP\nLog passes where trap speed swings 2+ mph and your trap-jump record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP JUMP\nTrap up 2+ mph: "+Math.round(t.up.winPct)+"% wins ("+t.up.wins+" of "+t.up.n+") \u00B7 trap down 2+ mph: "+Math.round(t.down.winPct)+"% ("+t.down.wins+" of "+t.down.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapJumpHTML(){ var t=trapJump(),body;
 if(!t) body='<div class="cy-note">Log three-plus passes where trap speed jumps 2+ mph over the pass before, and three where it falls 2+ — this card checks whether top-end speed pays.</div>';
 else body='<div class="cy-note">\u{1F4A8} Trap up 2+ mph: <b>'+Math.round(t.up.winPct)+'% wins</b> ('+t.up.wins+' of '+t.up.n+'), avg '+t.up.avgEt.toFixed(2)+'s, best '+t.up.best.toFixed(2)+'s, biggest jump +'+Math.round(t.biggest)+' mph'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F9F2} Trap down 2+ mph: <b>'+Math.round(t.down.winPct)+'% wins</b> ('+t.down.wins+' of '+t.down.n+'), avg '+t.down.avgEt.toFixed(2)+'s, best '+t.down.best.toFixed(2)+'s \u00B7 jump edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each trap compared with the pass right before it.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F4A8} TRAP JUMP</div>'+body+
 '<button type="button" id="cy-trapjump-copy">COPY TRAP JUMP</button>'+
 '<button type="button" class="cy-go" id="cy-trapjump-race">\u{1F3C1} FEED THE TOP END</button>'+
 '<div class="cy-note" id="cy-trapjump-msg" aria-live="polite"></div>'; }
function batch1621HTML(){ return trapJumpHTML(); }

/* v1622-v1633 DUSTY KEYS — bringing back a car parked 3+ days vs a car driven recently */
function dustyKeys(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.car;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var last={},dusty=[],fresh=[],bestDusty=null,longest=0;
 for(var i=0;i<log.length;i++){ var r=log[i];
  if(last[r.car]!=null){ var gap=(r.ts-last[r.car])/86400000;
   if(gap>=3){ dusty.push(r); if(gap>longest)longest=gap; if(!bestDusty||r.et<bestDusty.et)bestDusty=r; }
   else fresh.push(r); }
  last[r.car]=r.ts; }
 if(dusty.length<3||fresh.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(dusty),B=side(fresh),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F511} Dusty-keys racer \u2014 cars parked 3+ days win "+Math.round(A.winPct)+"% on return vs "+Math.round(B.winPct)+"% for cars in regular rotation. Rotate the garage; fresh keys pay."
  :edge<=-15?"\u{1F3CE}\uFE0F Seat-time racer \u2014 parked cars win only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for recently driven cars. Rust is real; keep your weapon warm."
  :"\u2696\uFE0F No dusty-keys effect \u2014 parked-car returns "+Math.round(A.winPct)+"%, regular rotation "+Math.round(B.winPct)+"%. How long a car sat is not deciding it.";
 return {dusty:A,fresh:B,edge:edge,longest:longest,bestCar:bestDusty?(bestDusty.car||""):"",verdict:verdict}; }
function dustyKeysText(){ var t=dustyKeys();
 if(!t) return "SPOOL CLUB DUSTY KEYS\nBring back cars parked 3+ days and your dusty-keys record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DUSTY KEYS\nParked 3+ days: "+Math.round(t.dusty.winPct)+"% wins ("+t.dusty.wins+" of "+t.dusty.n+") \u00B7 driven recently: "+Math.round(t.fresh.winPct)+"% ("+t.fresh.wins+" of "+t.fresh.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function dustyKeysHTML(){ var t=dustyKeys(),body;
 if(!t) body='<div class="cy-note">Bring back a car you have not driven in 3+ days, three-plus times — this card checks whether parked cars return sharp or rusty. First-ever passes in a car do not count.</div>';
 else body='<div class="cy-note">\u{1F511} Parked 3+ days: <b>'+Math.round(t.dusty.winPct)+'% wins</b> ('+t.dusty.wins+' of '+t.dusty.n+'), avg '+t.dusty.avgEt.toFixed(2)+'s, best '+t.dusty.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+', longest park '+Math.round(t.longest)+' days.</div>'+
  '<div class="cy-note">\u{1F3CE}\uFE0F Driven recently: <b>'+Math.round(t.fresh.winPct)+'% wins</b> ('+t.fresh.wins+' of '+t.fresh.n+'), avg '+t.fresh.avgEt.toFixed(2)+'s, best '+t.fresh.best.toFixed(2)+'s \u00B7 dusty edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each car compared with the last time you drove it.</div>';
 return '<hr style="border-color:#ffd54f;margin:14px 0"><div class="cy-h" style="color:#ffd54f">\u{1F511} DUSTY KEYS</div>'+body+
 '<button type="button" id="cy-dustykeys-copy">COPY DUSTY KEYS</button>'+
 '<button type="button" class="cy-go" id="cy-dustykeys-race">\u{1F3C1} TURN THE KEY</button>'+
 '<div class="cy-note" id="cy-dustykeys-msg" aria-live="polite"></div>'; }
function batch1633HTML(){ return dustyKeysHTML(); }

/* v1634-v1645 RIVAL RETURN — facing a rival not seen in 3+ days vs a rival faced recently */
function rivalReturn(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts)&&r.rival;}).slice().sort(function(a,b){return a.ts-b.ts;});
 var last={},back=[],recent=[],bestBack=null,longest=0;
 for(var i=0;i<log.length;i++){ var r=log[i];
  if(last[r.rival]!=null){ var gap=(r.ts-last[r.rival])/86400000;
   if(gap>=3){ back.push(r); if(gap>longest)longest=gap; if(!bestBack||r.et<bestBack.et)bestBack=r; }
   else recent.push(r); }
  last[r.rival]=r.ts; }
 if(back.length<3||recent.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(back),B=side(recent),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F91D} Rival-return racer \u2014 rivals you have not seen in 3+ days fall "+Math.round(A.winPct)+"% of the time vs "+Math.round(B.winPct)+"% for familiar faces. Absence makes you sharper."
  :edge<=-15?"\u{1F9E0} Familiar-face racer \u2014 returning rivals beat you down to "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% against rivals you see often. They studied you; study back."
  :"\u2696\uFE0F No rival-return effect \u2014 returning rivals "+Math.round(A.winPct)+"%, familiar faces "+Math.round(B.winPct)+"%. How long since you met is not deciding it.";
 return {back:A,recent:B,edge:edge,longest:longest,bestRival:bestBack?(bestBack.rival||""):"",bestCar:bestBack?(bestBack.car||""):"",verdict:verdict}; }
function rivalReturnText(){ var t=rivalReturn();
 if(!t) return "SPOOL CLUB RIVAL RETURN\nFace rivals you have not seen in 3+ days and your rival-return record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RIVAL RETURN\nNot seen 3+ days: "+Math.round(t.back.winPct)+"% wins ("+t.back.wins+" of "+t.back.n+") \u00B7 faced recently: "+Math.round(t.recent.winPct)+"% ("+t.recent.wins+" of "+t.recent.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rivalReturnHTML(){ var t=rivalReturn(),body;
 if(!t) body='<div class="cy-note">Face a rival you have not seen in 3+ days, three-plus times \u2014 this card checks whether returning rivals catch you cold or you catch them. First-ever meetings do not count.</div>';
 else body='<div class="cy-note">\u{1F91D} Not seen 3+ days: <b>'+Math.round(t.back.winPct)+'% wins</b> ('+t.back.wins+' of '+t.back.n+'), avg '+t.back.avgEt.toFixed(2)+'s, best '+t.back.best.toFixed(2)+'s'+(t.bestRival?' vs '+esc(t.bestRival):'')+(t.bestCar?' in '+esc(t.bestCar):'')+', longest absence '+Math.round(t.longest)+' days.</div>'+
  '<div class="cy-note">\u{1F9E0} Faced recently: <b>'+Math.round(t.recent.winPct)+'% wins</b> ('+t.recent.wins+' of '+t.recent.n+'), avg '+t.recent.avgEt.toFixed(2)+'s, best '+t.recent.best.toFixed(2)+'s \u00B7 return edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each rival compared with the last time you faced them.</div>';
 return '<hr style="border-color:#ff8a65;margin:14px 0"><div class="cy-h" style="color:#ff8a65">\u{1F91D} RIVAL RETURN</div>'+body+
 '<button type="button" id="cy-rivalreturn-copy">COPY RIVAL RETURN</button>'+
 '<button type="button" class="cy-go" id="cy-rivalreturn-race">\u{1F3C1} FACE THEM AGAIN</button>'+
 '<div class="cy-note" id="cy-rivalreturn-msg" aria-live="polite"></div>'; }
function batch1645HTML(){ return rivalReturnHTML(); }

/* v1646-v1657 TRAP BAND — trap speed within 1 mph of your median trap vs outside that band */
function trapBand(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0;});
 if(log.length<6) return null;
 var mphs=log.map(function(r){return r.mph;}).slice().sort(function(a,b){return a-b;});
 var mid=mphs.length%2?mphs[(mphs.length-1)/2]:(mphs[mphs.length/2-1]+mphs[mphs.length/2])/2;
 var inside=[],outside=[],bestIn=null;
 log.forEach(function(r){ if(Math.abs(r.mph-mid)<=1){ inside.push(r); if(!bestIn||r.et<bestIn.et)bestIn=r; } else outside.push(r); });
 if(inside.length<3||outside.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(inside),B=side(outside),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F3AF} Trap-band racer \u2014 slips trapping within 1 mph of your "+mid.toFixed(1)+" median win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% outside the band. Repeatable speed is the weapon."
  :edge<=-15?"\u{1F525} Swing-speed racer \u2014 your wins live outside the trap band ("+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% inside). The big trap numbers carry you."
  :"\u2696\uFE0F No trap-band effect \u2014 inside the band "+Math.round(A.winPct)+"%, outside "+Math.round(B.winPct)+"%. Where the trap lands near your median is not deciding it.";
 return {inside:A,outside:B,edge:edge,median:mid,bestCar:bestIn?(bestIn.car||""):"",verdict:verdict}; }
function trapBandText(){ var t=trapBand();
 if(!t) return "SPOOL CLUB TRAP BAND\nLog six-plus passes with trap speeds and your trap-band record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP BAND\nWithin 1 mph of median trap: "+Math.round(t.inside.winPct)+"% wins ("+t.inside.wins+" of "+t.inside.n+") \u00B7 outside: "+Math.round(t.outside.winPct)+"% ("+t.outside.wins+" of "+t.outside.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapBandHTML(){ var t=trapBand(),body;
 if(!t) body='<div class="cy-note">Log six-plus passes with trap speeds \u2014 this card checks whether trapping near your own median speed wins more than trapping far from it.</div>';
 else body='<div class="cy-note">\u{1F3AF} Within 1 mph of median ('+t.median.toFixed(1)+' mph): <b>'+Math.round(t.inside.winPct)+'% wins</b> ('+t.inside.wins+' of '+t.inside.n+'), avg '+t.inside.avgEt.toFixed(2)+'s, best '+t.inside.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F525} Outside the band: <b>'+Math.round(t.outside.winPct)+'% wins</b> ('+t.outside.wins+' of '+t.outside.n+'), avg '+t.outside.avgEt.toFixed(2)+'s, best '+t.outside.best.toFixed(2)+'s \u00B7 band edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, median trap from those same slips.</div>';
 return '<hr style="border-color:#4fc3f7;margin:14px 0"><div class="cy-h" style="color:#4fc3f7">\u{1F3AF} TRAP BAND</div>'+body+
 '<button type="button" id="cy-trapband-copy">COPY TRAP BAND</button>'+
 '<button type="button" class="cy-go" id="cy-trapband-race">\u{1F3C1} HOLD THE BAND</button>'+
 '<div class="cy-note" id="cy-trapband-msg" aria-live="polite"></div>'; }
function batch1657HTML(){ return trapBandHTML(); }

/* v1658-v1669 QUICK TURN — passes within 10 minutes of the previous pass vs longer breaks */
function quickTurn(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);}).slice().sort(function(a,b){return a.ts-b.ts;});
 var quick=[],rested=[],bestQuick=null,fastest=null;
 for(var i=1;i<log.length;i++){ var r=log[i],gap=(r.ts-log[i-1].ts)/60000;
  if(gap<=10){ quick.push(r); if(fastest==null||gap<fastest)fastest=gap; if(!bestQuick||r.et<bestQuick.et)bestQuick=r; }
  else rested.push(r); }
 if(quick.length<3||rested.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(quick),B=side(rested),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Quick-turn racer \u2014 passes within 10 minutes of the last one win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% after a longer break. Heat is your friend."
  :edge<=-15?"\u{1F9CA} Cool-down racer \u2014 quick turns drop you to "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% after a break. Let the car and the head cool."
  :"\u2696\uFE0F No quick-turn effect \u2014 quick turns "+Math.round(A.winPct)+"%, rested passes "+Math.round(B.winPct)+"%. The clock between passes is not deciding it.";
 return {quick:A,rested:B,edge:edge,fastest:fastest,bestCar:bestQuick?(bestQuick.car||""):"",verdict:verdict}; }
function quickTurnText(){ var t=quickTurn();
 if(!t) return "SPOOL CLUB QUICK TURN\nLog quick-turn passes and your quick-turn record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB QUICK TURN\nWithin 10 min: "+Math.round(t.quick.winPct)+"% wins ("+t.quick.wins+" of "+t.quick.n+") \u00B7 longer break: "+Math.round(t.rested.winPct)+"% ("+t.rested.wins+" of "+t.rested.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function quickTurnHTML(){ var t=quickTurn(),body;
 if(!t) body='<div class="cy-note">Run passes within 10 minutes of each other, three-plus times \u2014 this card checks whether staying hot helps or a cool-down does.</div>';
 else body='<div class="cy-note">\u{1F525} Within 10 min: <b>'+Math.round(t.quick.winPct)+'% wins</b> ('+t.quick.wins+' of '+t.quick.n+'), avg '+t.quick.avgEt.toFixed(2)+'s, best '+t.quick.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+', fastest turn '+Math.max(1,Math.round(t.fastest))+' min.</div>'+
  '<div class="cy-note">\u{1F9CA} Longer break: <b>'+Math.round(t.rested.winPct)+'% wins</b> ('+t.rested.wins+' of '+t.rested.n+'), avg '+t.rested.avgEt.toFixed(2)+'s, best '+t.rested.best.toFixed(2)+'s \u00B7 quick edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each compared with the pass before it.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} QUICK TURN</div>'+body+
 '<button type="button" id="cy-quickturn-copy">COPY QUICK TURN</button>'+
 '<button type="button" class="cy-go" id="cy-quickturn-race">\u{1F3C1} RUN IT HOT</button>'+
 '<div class="cy-note" id="cy-quickturn-msg" aria-live="polite"></div>'; }
function batch1669HTML(){ return quickTurnHTML(); }

/* v1670-v1681 WEEKEND SPLIT — Saturday/Sunday passes vs weekday passes */
function weekendSplit(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);});
 var wknd=[],wkday=[],bestWknd=null;
 log.forEach(function(r){ var d=new Date(r.ts).getDay();
  if(d===0||d===6){ wknd.push(r); if(!bestWknd||r.et<bestWknd.et)bestWknd=r; }
  else wkday.push(r); });
 if(wknd.length<3||wkday.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(wknd),B=side(wkday),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F334} Weekend racer \u2014 Saturday and Sunday slips win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on weekdays. The weekend brings your best."
  :edge<=-15?"\u{1F4BC} Weekday weapon \u2014 weekends drop you to "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on weekdays. Your sharpest work is midweek."
  :"\u2696\uFE0F No weekend effect \u2014 weekends "+Math.round(A.winPct)+"%, weekdays "+Math.round(B.winPct)+"%. The calendar is not deciding it.";
 return {wknd:A,wkday:B,edge:edge,bestCar:bestWknd?(bestWknd.car||""):"",verdict:verdict}; }
function weekendSplitText(){ var t=weekendSplit();
 if(!t) return "SPOOL CLUB WEEKEND SPLIT\nLog weekend and weekday passes and your weekend record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WEEKEND SPLIT\nWeekend: "+Math.round(t.wknd.winPct)+"% wins ("+t.wknd.wins+" of "+t.wknd.n+") \u00B7 weekday: "+Math.round(t.wkday.winPct)+"% ("+t.wkday.wins+" of "+t.wkday.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function weekendSplitHTML(){ var t=weekendSplit(),body;
 if(!t) body='<div class="cy-note">Log three-plus weekend passes and three-plus weekday passes \u2014 this card checks whether Saturday and Sunday bring your best racing.</div>';
 else body='<div class="cy-note">\u{1F334} Weekend: <b>'+Math.round(t.wknd.winPct)+'% wins</b> ('+t.wknd.wins+' of '+t.wknd.n+'), avg '+t.wknd.avgEt.toFixed(2)+'s, best '+t.wknd.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4BC} Weekday: <b>'+Math.round(t.wkday.winPct)+'% wins</b> ('+t.wkday.wins+' of '+t.wkday.n+'), avg '+t.wkday.avgEt.toFixed(2)+'s, best '+t.wkday.best.toFixed(2)+'s \u00B7 weekend edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, split by your local calendar day.</div>';
 return '<hr style="border-color:#81c784;margin:14px 0"><div class="cy-h" style="color:#81c784">\u{1F334} WEEKEND SPLIT</div>'+body+
 '<button type="button" id="cy-weekendsplit-copy">COPY WEEKEND SPLIT</button>'+
 '<button type="button" class="cy-go" id="cy-weekendsplit-race">\u{1F3C1} RACE THE WEEKEND</button>'+
 '<div class="cy-note" id="cy-weekendsplit-msg" aria-live="polite"></div>'; }
function batch1681HTML(){ return weekendSplitHTML(); }

/* v1682-v1693 MONTH HALF — first-half-of-month passes (1st-15th) vs second-half passes */
function monthHalf(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.ts);});
 var first=[],second=[],bestFirst=null;
 log.forEach(function(r){ var d=new Date(r.ts).getDate();
  if(d<=15){ first.push(r); if(!bestFirst||r.et<bestFirst.et)bestFirst=r; }
  else second.push(r); });
 if(first.length<3||second.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(first),B=side(second),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F4C5} Front-loaded racer \u2014 the 1st through 15th wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% late in the month. Fresh month, fresh speed."
  :edge<=-15?"\u{1F319} Late-month weapon \u2014 the second half wins "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% early. You close months strong."
  :"\u2696\uFE0F No month-half effect \u2014 early "+Math.round(A.winPct)+"%, late "+Math.round(B.winPct)+"%. The calendar page is not deciding it.";
 return {first:A,second:B,edge:edge,bestCar:bestFirst?(bestFirst.car||""):"",verdict:verdict}; }
function monthHalfText(){ var t=monthHalf();
 if(!t) return "SPOOL CLUB MONTH HALF\nLog early-month and late-month passes and your month-half record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MONTH HALF\n1st-15th: "+Math.round(t.first.winPct)+"% wins ("+t.first.wins+" of "+t.first.n+") \u00B7 16th+: "+Math.round(t.second.winPct)+"% ("+t.second.wins+" of "+t.second.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function monthHalfHTML(){ var t=monthHalf(),body;
 if(!t) body='<div class="cy-note">Log three-plus passes in the first half of a month and three-plus in the second half \u2014 this card checks which half of the calendar brings your best racing.</div>';
 else body='<div class="cy-note">\u{1F4C5} 1st\u201315th: <b>'+Math.round(t.first.winPct)+'% wins</b> ('+t.first.wins+' of '+t.first.n+'), avg '+t.first.avgEt.toFixed(2)+'s, best '+t.first.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F319} 16th+: <b>'+Math.round(t.second.winPct)+'% wins</b> ('+t.second.wins+' of '+t.second.n+'), avg '+t.second.avgEt.toFixed(2)+'s, best '+t.second.best.toFixed(2)+'s \u00B7 early edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, split by local day of month.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">\u{1F4C5} MONTH HALF</div>'+body+
 '<button type="button" id="cy-monthhalf-copy">COPY MONTH HALF</button>'+
 '<button type="button" class="cy-go" id="cy-monthhalf-race">\u{1F3C1} RACE THE MONTH</button>'+
 '<div class="cy-note" id="cy-monthhalf-msg" aria-live="polite"></div>'; }
function batch1693HTML(){ return monthHalfHTML(); }

/* v1694-v1705 TRAP SPREAD — passes within 3 mph of your best trap vs passes 6+ mph below it */
function trapSpread(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0;});
 if(log.length<6) return null;
 var bestTrap=Math.max.apply(null,log.map(function(r){return r.mph;}));
 var near=[],far=[],bestNear=null;
 log.forEach(function(r){ if(bestTrap-r.mph<=3){ near.push(r); if(!bestNear||r.et<bestNear.et)bestNear=r; }
  else if(bestTrap-r.mph>=6) far.push(r); });
 if(near.length<3||far.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(near),B=side(far),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F680} Top-speed racer \u2014 near your best trap you win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% well below it. Feed the top end."
  :edge<=-15?"\u{1F3AF} ET racer \u2014 your wins come "+Math.round(B.winPct)+"% away from top speed vs "+Math.round(A.winPct)+"% near it. The slip, not the mph, is your weapon."
  :"\u2696\uFE0F No trap-spread effect \u2014 near best "+Math.round(A.winPct)+"%, well below "+Math.round(B.winPct)+"%. Speed alone is not deciding it.";
 return {near:A,far:B,edge:edge,bestTrap:bestTrap,bestCar:bestNear?(bestNear.car||""):"",verdict:verdict}; }
function trapSpreadText(){ var t=trapSpread();
 if(!t) return "SPOOL CLUB TRAP SPREAD\nLog passes near and well below your best trap speed and your spread record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP SPREAD\nNear best trap ("+Math.round(t.bestTrap)+" mph): "+Math.round(t.near.winPct)+"% wins ("+t.near.wins+" of "+t.near.n+") \u00B7 6+ below: "+Math.round(t.far.winPct)+"% ("+t.far.wins+" of "+t.far.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapSpreadHTML(){ var t=trapSpread(),body;
 if(!t) body='<div class="cy-note">Log three-plus passes within 3 mph of your best trap speed and three-plus at least 6 mph below it \u2014 this card checks whether top speed is where your wins live.</div>';
 else body='<div class="cy-note">\u{1F680} Near best trap ('+Math.round(t.bestTrap)+' mph): <b>'+Math.round(t.near.winPct)+'% wins</b> ('+t.near.wins+' of '+t.near.n+'), avg '+t.near.avgEt.toFixed(2)+'s, best '+t.near.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} 6+ mph below: <b>'+Math.round(t.far.winPct)+'% wins</b> ('+t.far.wins+' of '+t.far.n+'), avg '+t.far.avgEt.toFixed(2)+'s, best '+t.far.best.toFixed(2)+'s \u00B7 top-speed edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, split against your best trap speed in that log.</div>';
 return '<hr style="border-color:#ff8a65;margin:14px 0"><div class="cy-h" style="color:#ff8a65">\u{1F680} TRAP SPREAD</div>'+body+
 '<button type="button" id="cy-trapspread-copy">COPY TRAP SPREAD</button>'+
 '<button type="button" class="cy-go" id="cy-trapspread-race">\u{1F3C1} CHASE THE TRAP</button>'+
 '<div class="cy-note" id="cy-trapspread-msg" aria-live="polite"></div>'; }
function batch1705HTML(){ return trapSpreadHTML(); }

/* v1706-v1717 STEP CHECK — passes quicker than the previous pass vs passes slower than it */
function stepCheck(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;}).slice().reverse();
 var down=[],up=[],bestDown=null,biggest=0;
 for(var i=1;i<log.length;i++){ var d=log[i-1].et-log[i].et;
  if(d>=0.05){ down.push(log[i]); if(d>biggest)biggest=d; if(!bestDown||log[i].et<bestDown.et)bestDown=log[i]; }
  else if(d<=-0.05) up.push(log[i]); }
 if(down.length<3||up.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(down),B=side(up),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F4C9} Step-down racer \u2014 passes quicker than the one before win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% when you give time back. Momentum is real for you."
  :edge<=-15?"\u{1F9D7} Climber \u2014 even your slower-than-last passes win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% on the quick steps. You win ugly and often."
  :"\u2696\uFE0F No step effect \u2014 quicker-than-last "+Math.round(A.winPct)+"%, slower-than-last "+Math.round(B.winPct)+"%. Direction is not deciding it.";
 return {down:A,up:B,edge:edge,biggest:biggest,bestCar:bestDown?(bestDown.car||""):"",verdict:verdict}; }
function stepCheckText(){ var t=stepCheck();
 if(!t) return "SPOOL CLUB STEP CHECK\nLog passes that step quicker and slower than the pass before and your step record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB STEP CHECK\nQuicker than last: "+Math.round(t.down.winPct)+"% wins ("+t.down.wins+" of "+t.down.n+") \u00B7 slower than last: "+Math.round(t.up.winPct)+"% ("+t.up.wins+" of "+t.up.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function stepCheckHTML(){ var t=stepCheck(),body;
 if(!t) body='<div class="cy-note">Log three-plus passes at least 0.05s quicker than the pass before them and three-plus at least 0.05s slower \u2014 this card checks whether stepping down is where your wins live.</div>';
 else body='<div class="cy-note">\u{1F4C9} Quicker than last: <b>'+Math.round(t.down.winPct)+'% wins</b> ('+t.down.wins+' of '+t.down.n+'), avg '+t.down.avgEt.toFixed(2)+'s, best '+t.down.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+', biggest step '+t.biggest.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F4C8} Slower than last: <b>'+Math.round(t.up.winPct)+'% wins</b> ('+t.up.wins+' of '+t.up.n+'), avg '+t.up.avgEt.toFixed(2)+'s, best '+t.up.best.toFixed(2)+'s \u00B7 step edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each compared with the pass right before it.</div>';
 return '<hr style="border-color:#4fc3f7;margin:14px 0"><div class="cy-h" style="color:#4fc3f7">\u{1F4C9} STEP CHECK</div>'+body+
 '<button type="button" id="cy-stepcheck-copy">COPY STEP CHECK</button>'+
 '<button type="button" class="cy-go" id="cy-stepcheck-race">\u{1F3C1} STEP IT DOWN</button>'+
 '<div class="cy-note" id="cy-stepcheck-msg" aria-live="polite"></div>'; }
function batch1717HTML(){ return stepCheckHTML(); }

/* v1718-v1729 DECIMAL LUCK — ETs landing in the low half of the second vs the high half */
function decimalLuck(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;});
 var low=[],high=[],bestLow=null,closest=null;
 log.forEach(function(r){ var f=r.et-Math.floor(r.et);
  if(f<0.5){ low.push(r); if(!bestLow||r.et<bestLow.et)bestLow=r; }
  else high.push(r);
  if(!closest||Math.min(f,1-f)<closest.gap) closest={et:r.et,gap:Math.min(f,1-f)}; });
 if(low.length<3||high.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(low),B=side(high),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F340} Low-decimal luck \u2014 slips landing under the half-second win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% over it. Superstition, but the slips back it."
  :edge<=-15?"\u{1F3B2} High-decimal racer \u2014 your wins live over the half-second, "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% under it. The clock face favors you late."
  :"\u2696\uFE0F No decimal luck \u2014 low half "+Math.round(A.winPct)+"%, high half "+Math.round(B.winPct)+"%. The fraction is not deciding it, champ.";
 return {low:A,high:B,edge:edge,closest:closest,bestCar:bestLow?(bestLow.car||""):"",verdict:verdict}; }
function decimalLuckText(){ var t=decimalLuck();
 if(!t) return "SPOOL CLUB DECIMAL LUCK\nLog passes landing in both halves of the second and your decimal record appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DECIMAL LUCK\nLow half of the second: "+Math.round(t.low.winPct)+"% wins ("+t.low.wins+" of "+t.low.n+") \u00B7 high half: "+Math.round(t.high.winPct)+"% ("+t.high.wins+" of "+t.high.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function decimalLuckHTML(){ var t=decimalLuck(),body;
 if(!t) body='<div class="cy-note">Log three-plus passes whose ET lands in the low half of its second (like 12.20s) and three-plus in the high half (like 12.80s) \u2014 this card checks your decimal luck, honestly.</div>';
 else body='<div class="cy-note">\u{1F340} Low half: <b>'+Math.round(t.low.winPct)+'% wins</b> ('+t.low.wins+' of '+t.low.n+'), avg '+t.low.avgEt.toFixed(2)+'s, best '+t.low.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3B2} High half: <b>'+Math.round(t.high.winPct)+'% wins</b> ('+t.high.wins+' of '+t.high.n+'), avg '+t.high.avgEt.toFixed(2)+'s, best '+t.high.best.toFixed(2)+'s \u00B7 low-half edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts, closest to a whole second '+t.closest.et.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, split by where the ET lands inside its second.</div>';
 return '<hr style="border-color:#aed581;margin:14px 0"><div class="cy-h" style="color:#aed581">\u{1F340} DECIMAL LUCK</div>'+body+
 '<button type="button" id="cy-decimalluck-copy">COPY DECIMAL LUCK</button>'+
 '<button type="button" class="cy-go" id="cy-decimalluck-race">\u{1F3C1} ROLL THE DECIMAL</button>'+
 '<div class="cy-note" id="cy-decimalluck-msg" aria-live="polite"></div>'; }
function batch1729HTML(){ return decimalLuckHTML(); }

/* v1730-v1741 NEMESIS TAX — your worst-record rival vs the rest of the field */
function nemesisTax(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival;});
 var by={}; log.forEach(function(r){ (by[r.rival]=by[r.rival]||[]).push(r); });
 var names=Object.keys(by).filter(function(n){return by[n].length>=3;});
 if(!names.length) return null;
 function pct(a){return a.filter(function(r){return r.win;}).length/a.length*100;}
 names.sort(function(a,b){return pct(by[a])-pct(by[b])||by[b].length-by[a].length;});
 var nem=names[0],vs=by[nem],field=log.filter(function(r){return r.rival!==nem;});
 if(field.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(vs),B=side(field),tax=B.winPct-A.winPct;
 var verdict=tax>=20?"\u{1F608} Nemesis tax is real \u2014 "+nem+" holds you to "+Math.round(A.winPct)+"% while the field lets you win "+Math.round(B.winPct)+"%. One name is costing you the book."
  :tax<=-10?"\u{1F525} No nemesis here \u2014 even your worst matchup ("+nem+") gives you "+Math.round(A.winPct)+"%, better than the field's "+Math.round(B.winPct)+"%. Nobody owns you."
  :"\u2696\uFE0F Small nemesis tax \u2014 "+Math.round(A.winPct)+"% vs "+nem+", "+Math.round(B.winPct)+"% vs the field. Annoying, not fatal.";
 return {nem:nem,vs:A,field:B,tax:tax,verdict:verdict}; }
function nemesisTaxText(){ var t=nemesisTax();
 if(!t) return "SPOOL CLUB NEMESIS TAX\nFace one rival three-plus times (and the field three-plus) and your nemesis tax appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB NEMESIS TAX\nVs "+t.nem+": "+Math.round(t.vs.winPct)+"% wins ("+t.vs.wins+" of "+t.vs.n+") \u00B7 vs field: "+Math.round(t.field.winPct)+"% ("+t.field.wins+" of "+t.field.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function nemesisTaxHTML(){ var t=nemesisTax(),body;
 if(!t) body='<div class="cy-note">Face one rival three-plus times, with three-plus passes against everyone else \u2014 this card names your nemesis and prices the tax, honestly.</div>';
 else body='<div class="cy-note">\u{1F608} Vs <b>'+esc(t.nem)+'</b>: <b>'+Math.round(t.vs.winPct)+'% wins</b> ('+t.vs.wins+' of '+t.vs.n+'), avg '+t.vs.avgEt.toFixed(2)+'s, best '+t.vs.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note">\u{1F465} Vs the field: <b>'+Math.round(t.field.winPct)+'% wins</b> ('+t.field.wins+' of '+t.field.n+'), avg '+t.field.avgEt.toFixed(2)+'s, best '+t.field.best.toFixed(2)+'s \u00B7 nemesis tax '+(t.tax>=0?'+':'')+Math.round(t.tax)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes; nemesis = lowest win rate among rivals faced 3+ times.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{1F608} NEMESIS TAX</div>'+body+
 '<button type="button" id="cy-nemesistax-copy">COPY NEMESIS TAX</button>'+
 '<button type="button" class="cy-go" id="cy-nemesistax-race">\u{1F3C1} FACE THE NEMESIS</button>'+
 '<div class="cy-note" id="cy-nemesistax-msg" aria-live="polite"></div>'; }
function batch1741HTML(){ return nemesisTaxHTML(); }

/* v1742-v1753 CHARGE VS LAUNCH — big trap with a slow ET (top-end charge) vs modest trap with a quick ET (launch) */
function chargeLaunch(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0;});
 if(log.length<8) return null;
 function med(a){var s=a.slice().sort(function(x,y){return x-y;}),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;}
 var medEt=med(log.map(function(r){return r.et;})),medMph=med(log.map(function(r){return r.mph;}));
 var charge=[],launch=[],bestCharge=null;
 log.forEach(function(r){
  if(r.mph>=medMph&&r.et>medEt){ charge.push(r); if(!bestCharge||r.mph>bestCharge.mph)bestCharge=r; }
  else if(r.mph<medMph&&r.et<=medEt) launch.push(r); });
 if(charge.length<3||launch.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,avgMph:a.reduce(function(x,r){return x+r.mph;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(charge),B=side(launch),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F4A8} Top-end charge racer \u2014 your big-mph, slow-ET slips still win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for launch slips. You run them down late."
  :edge<=-15?"\u{1F680} Launch racer \u2014 quick ETs on modest trap win "+Math.round(B.winPct)+"% vs "+Math.round(A.winPct)+"% when you charge late. The race is won early."
  :"\u2696\uFE0F No charge/launch split \u2014 charge slips "+Math.round(A.winPct)+"%, launch slips "+Math.round(B.winPct)+"%. Both ends of the track pay you the same.";
 return {charge:A,launch:B,edge:edge,medEt:medEt,medMph:medMph,bestCar:bestCharge?(bestCharge.car||""):"",verdict:verdict}; }
function chargeLaunchText(){ var t=chargeLaunch();
 if(!t) return "SPOOL CLUB CHARGE VS LAUNCH\nLog 8+ passes with trap speeds and your charge-vs-launch split appears.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CHARGE VS LAUNCH\nCharge slips (big mph, slow ET): "+Math.round(t.charge.winPct)+"% wins ("+t.charge.wins+" of "+t.charge.n+") \u00B7 launch slips (modest mph, quick ET): "+Math.round(t.launch.winPct)+"% ("+t.launch.wins+" of "+t.launch.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function chargeLaunchHTML(){ var t=chargeLaunch(),body;
 if(!t) body='<div class="cy-note">Log eight-plus passes with trap speeds, with three-plus charge slips (above-median mph, below-median pace) and three-plus launch slips \u2014 this card checks which end of the track wins your races.</div>';
 else body='<div class="cy-note">\u{1F4A8} Charge slips: <b>'+Math.round(t.charge.winPct)+'% wins</b> ('+t.charge.wins+' of '+t.charge.n+'), avg '+t.charge.avgEt.toFixed(2)+'s at '+Math.round(t.charge.avgMph)+' mph'+(t.bestCar?', biggest charge in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F680} Launch slips: <b>'+Math.round(t.launch.winPct)+'% wins</b> ('+t.launch.wins+' of '+t.launch.n+'), avg '+t.launch.avgEt.toFixed(2)+'s at '+Math.round(t.launch.avgMph)+' mph \u00B7 charge edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts (medians '+t.medEt.toFixed(2)+'s / '+Math.round(t.medMph)+' mph).</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, split at your own median ET and trap speed.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F4A8} CHARGE VS LAUNCH</div>'+body+
 '<button type="button" id="cy-chargelaunch-copy">COPY CHARGE VS LAUNCH</button>'+
 '<button type="button" class="cy-go" id="cy-chargelaunch-race">\u{1F3C1} RUN IT DOWN</button>'+
 '<div class="cy-note" id="cy-chargelaunch-msg" aria-live="polite"></div>'; }
function batch1753HTML(){ return chargeLaunchHTML(); }

/* v1754-v1765 RUBBER MATCH — third meetings after splitting the first two vs a rival, vs deciders after a 2-0 or 0-2 start */
function rubberMatch(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var seen={},rubber=[],settled=[],bestRubber=null;
 log.forEach(function(r){ var prior=seen[r.rival]||[];
  if(prior.length>=2){ var a=prior[prior.length-2],b=prior[prior.length-1];
   if(!!a.win!==!!b.win){ rubber.push(r); if(!bestRubber||r.et<bestRubber.et)bestRubber=r; }
   else settled.push(r); }
  prior.push(r); seen[r.rival]=prior; });
 if(rubber.length<2||settled.length<2) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(rubber),B=side(settled),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F3C6} Decider closer \u2014 when a rivalry sits 1-1, you take the rubber match "+Math.round(A.winPct)+"% of the time vs "+Math.round(B.winPct)+"% in settled deciders. Pressure is your lane."
  :edge<=-15?"\u{1F9CA} Rubber-match leak \u2014 split rivalries slip away: "+Math.round(A.winPct)+"% in rubber matches vs "+Math.round(B.winPct)+"% when the first two went the same way. The decider needs a plan."
  :"\u2696\uFE0F No rubber-match effect \u2014 "+Math.round(A.winPct)+"% in 1-1 deciders, "+Math.round(B.winPct)+"% in settled ones. A split start does not move you.";
 return {rubber:A,settled:B,edge:edge,bestCar:bestRubber?(bestRubber.car||""):"",bestRival:bestRubber?(bestRubber.rival||""):"",verdict:verdict}; }
function rubberMatchText(){ var t=rubberMatch();
 if(!t) return "SPOOL CLUB RUBBER MATCH\nSplit two meetings with a rival, then take the decider \u2014 your rubber-match record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RUBBER MATCH\nRubber matches (1-1 deciders): "+Math.round(t.rubber.winPct)+"% wins ("+t.rubber.wins+" of "+t.rubber.n+") \u00B7 settled deciders: "+Math.round(t.settled.winPct)+"% ("+t.settled.wins+" of "+t.settled.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rubberMatchHTML(){ var t=rubberMatch(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with rivals named, including two-plus rubber matches (third meetings after a 1-1 split) and two-plus settled deciders \u2014 this card checks who you are when a rivalry is on the line.</div>';
 else body='<div class="cy-note">\u{1F3C6} Rubber matches: <b>'+Math.round(t.rubber.winPct)+'% wins</b> ('+t.rubber.wins+' of '+t.rubber.n+'), avg '+t.rubber.avgEt.toFixed(2)+'s, best '+t.rubber.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.bestRival?' vs '+esc(t.bestRival):'')+'.</div>'+
  '<div class="cy-note">\u{1F4DC} Settled deciders: <b>'+Math.round(t.settled.winPct)+'% wins</b> ('+t.settled.wins+' of '+t.settled.n+'), avg '+t.settled.avgEt.toFixed(2)+'s \u00B7 rubber edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them, rival by rival.</div>';
 return '<hr style="border-color:#ff8a65;margin:14px 0"><div class="cy-h" style="color:#ff8a65">\u{1F3C6} RUBBER MATCH</div>'+body+
 '<button type="button" id="cy-rubbermatch-copy">COPY RUBBER MATCH</button>'+
 '<button type="button" class="cy-go" id="cy-rubbermatch-race">\u{1F3C1} TAKE THE DECIDER</button>'+
 '<div class="cy-note" id="cy-rubbermatch-msg" aria-live="polite"></div>'; }
function batch1765HTML(){ return rubberMatchHTML(); }

/* v1766-v1777 BRACKET BREAKER — passes that first break into a new whole-second ET bracket vs ordinary passes */
function bracketBreaker(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<8) return null;
 var bestBefore=null,breakers=[],regular=[],bestBreak=null;
 log.forEach(function(r){
  if(bestBefore!=null&&Math.floor(r.et)<Math.floor(bestBefore)){ breakers.push(r); if(!bestBreak||r.et<bestBreak.et)bestBreak=r; }
  else if(bestBefore!=null) regular.push(r);
  if(bestBefore==null||r.et<bestBefore)bestBefore=r.et; });
 if(breakers.length<2||regular.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(breakers),B=side(regular),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F9F1} Bracket breaker \u2014 the passes that crack a new whole second also win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on ordinary slips. Your breakthroughs come with a trophy."
  :edge<=-15?"\u{1F3C1} Fast but lonely \u2014 bracket-breaking passes win only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% ordinarily. The clock bows; the rival does not. Yet."
  :"\u2696\uFE0F No bracket effect \u2014 breakthrough passes win "+Math.round(A.winPct)+"%, ordinary ones "+Math.round(B.winPct)+"%. A new second on the slip changes nothing across the lane.";
 return {breakers:A,regular:B,edge:edge,bestCar:bestBreak?(bestBreak.car||""):"",bracket:bestBreak?Math.floor(bestBreak.et):null,verdict:verdict}; }
function bracketBreakerText(){ var t=bracketBreaker();
 if(!t) return "SPOOL CLUB BRACKET BREAKER\nBreak into a new whole-second ET bracket and your breakthrough record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB BRACKET BREAKER\nBracket-breaking passes: "+Math.round(t.breakers.winPct)+"% wins ("+t.breakers.wins+" of "+t.breakers.n+") \u00B7 ordinary passes: "+Math.round(t.regular.winPct)+"% ("+t.regular.wins+" of "+t.regular.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function bracketBreakerHTML(){ var t=bracketBreaker(),body;
 if(!t) body='<div class="cy-note">Log eight-plus passes with two-plus bracket breakers \u2014 slips that first dip into a new whole second (13s into 12s, 12s into 11s) \u2014 and this card checks whether your breakthroughs win races too.</div>';
 else body='<div class="cy-note">\u{1F9F1} Bracket breakers: <b>'+Math.round(t.breakers.winPct)+'% wins</b> ('+t.breakers.wins+' of '+t.breakers.n+'), avg '+t.breakers.avgEt.toFixed(2)+'s'+(t.bracket!=null?', deepest into the <b>'+t.bracket+'s</b>':'')+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Ordinary passes: <b>'+Math.round(t.regular.winPct)+'% wins</b> ('+t.regular.wins+' of '+t.regular.n+'), avg '+t.regular.avgEt.toFixed(2)+'s \u00B7 breaker edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them; the first logged pass sets the starting bracket.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F9F1} BRACKET BREAKER</div>'+body+
 '<button type="button" id="cy-bracketbreaker-copy">COPY BRACKET BREAKER</button>'+
 '<button type="button" class="cy-go" id="cy-bracketbreaker-race">\u{1F3C1} CRACK THE NEXT SECOND</button>'+
 '<div class="cy-note" id="cy-bracketbreaker-msg" aria-live="polite"></div>'; }
function batch1777HTML(){ return bracketBreakerHTML(); }

/* v1778-v1789 MIRROR PASS — ETs echoed within 0.03s by a different car vs unmatched slips */
function mirrorPass(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<8) return null;
 var mirror=[],plain=[],bestMirror=null,closest=null;
 log.forEach(function(r,i){ if(!i) return;
  var match=null,gap=null;
  for(var j=0;j<i;j++){ if(log[j].car!==r.car){ var d=Math.abs(log[j].et-r.et); if(gap==null||d<gap){gap=d;match=log[j];} } }
  if(match&&gap<=0.03){ mirror.push(r); if(!bestMirror||r.et<bestMirror.r.et)bestMirror={r:r,match:match,gap:gap}; if(closest==null||gap<closest)closest=gap; }
  else plain.push(r); });
 if(mirror.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(mirror),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1FA9E} Mirror racer \u2014 when a different car echoes an old ET, you win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% on unmatched slips. The garage agrees with itself, and so does the win light."
  :edge<=-15?"\u{1F300} Echo trap \u2014 mirrored ETs win only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% otherwise. Same number, different car, worse ending. Chase a new number, not an old echo."
  :"\u2696\uFE0F No mirror effect \u2014 echoed slips win "+Math.round(A.winPct)+"%, unmatched ones "+Math.round(B.winPct)+"%. Two cars landing on one ET is a neat trick, not a weapon.";
 return {mirror:A,plain:B,edge:edge,closest:closest,bestCar:bestMirror?bestMirror.r.car:"",matchCar:bestMirror?bestMirror.match.car:"",verdict:verdict}; }
function mirrorPassText(){ var t=mirrorPass();
 if(!t) return "SPOOL CLUB MIRROR PASS\nRun two cars to nearly the same ET and your mirror record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MIRROR PASS\nMirror passes: "+Math.round(t.mirror.winPct)+"% wins ("+t.mirror.wins+" of "+t.mirror.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function mirrorPassHTML(){ var t=mirrorPass(),body;
 if(!t) body='<div class="cy-note">Log eight-plus passes across two-plus cars, with two-plus mirror passes \u2014 slips landing within 0.03s of an earlier ET set in a different car \u2014 and this card checks whether your garage echoes win.</div>';
 else body='<div class="cy-note">\u{1FA9E} Mirror passes: <b>'+Math.round(t.mirror.winPct)+'% wins</b> ('+t.mirror.wins+' of '+t.mirror.n+'), avg '+t.mirror.avgEt.toFixed(2)+'s, best '+t.mirror.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.matchCar?' echoing '+esc(t.matchCar):'')+(t.closest!=null?', closest echo '+t.closest.toFixed(2)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Unmatched passes: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 mirror edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, each slip checked against every earlier slip from a different car.</div>';
 return '<hr style="border-color:#b388ff;margin:14px 0"><div class="cy-h" style="color:#b388ff">\u{1FA9E} MIRROR PASS</div>'+body+
 '<button type="button" id="cy-mirrorpass-copy">COPY MIRROR PASS</button>'+
 '<button type="button" class="cy-go" id="cy-mirrorpass-race">\u{1F3C1} ECHO THE SLIP</button>'+
 '<div class="cy-note" id="cy-mirrorpass-msg" aria-live="polite"></div>'; }
function batch1789HTML(){ return mirrorPassHTML(); }

/* v1790-v1801 BOOMERANG CAR — returning to the car from two passes ago (A-B-A) vs switching to a third car */
function boomerangCar(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var boom=[],other=[],bestBoom=null;
 for(var i=2;i<log.length;i++){ var r=log[i];
  if(r.car===log[i-2].car&&r.car!==log[i-1].car){ boom.push(r); if(!bestBoom||r.et<bestBoom.et)bestBoom=r; }
  else if(r.car!==log[i-1].car) other.push(r); }
 if(boom.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(boom),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1FA83} Boomerang racer \u2014 one pass away and straight back wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% switching to a third car. The quick return keeps the seat warm and the rival guessing."
  :edge<=-15?"\u{1F9ED} Wanderer wins \u2014 boomerang returns take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for a fresh third car. Commit to the rotation or stay put; the half-return is the worst seat."
  :"\u2696\uFE0F No boomerang effect \u2014 A-B-A returns win "+Math.round(A.winPct)+"%, third-car switches "+Math.round(B.winPct)+"%. The pattern of your garage door does not move the win light.";
 return {boom:A,other:B,edge:edge,bestCar:bestBoom?bestBoom.car:"",verdict:verdict}; }
function boomerangCarText(){ var t=boomerangCar();
 if(!t) return "SPOOL CLUB BOOMERANG CAR\nGo A-B-A in the garage and your boomerang record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB BOOMERANG CAR\nBoomerang returns: "+Math.round(t.boom.winPct)+"% wins ("+t.boom.wins+" of "+t.boom.n+") \u00B7 third-car switches: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function boomerangCarHTML(){ var t=boomerangCar(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with cars named, including two-plus boomerang returns (A-B-A: back to the car from two passes ago) and three-plus switches to a third car \u2014 this card checks whether the quick return wins.</div>';
 else body='<div class="cy-note">\u{1FA83} Boomerang returns: <b>'+Math.round(t.boom.winPct)+'% wins</b> ('+t.boom.wins+' of '+t.boom.n+'), avg '+t.boom.avgEt.toFixed(2)+'s, best '+t.boom.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F500} Third-car switches: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 boomerang edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them; staying in the same car counts for neither side.</div>';
 return '<hr style="border-color:#ffd54f;margin:14px 0"><div class="cy-h" style="color:#ffd54f">\u{1FA83} BOOMERANG CAR</div>'+body+
 '<button type="button" id="cy-boomerangcar-copy">COPY BOOMERANG CAR</button>'+
 '<button type="button" class="cy-go" id="cy-boomerangcar-race">\u{1F3C1} THROW IT BACK</button>'+
 '<div class="cy-note" id="cy-boomerangcar-msg" aria-live="polite"></div>'; }
function batch1801HTML(){ return boomerangCarHTML(); }

/* v1802-v1813 FIRST BLOOD — first win over a rival who had beaten you before vs repeat wins over already-beaten rivals */
function firstBlood(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var seen={},first=[],repeat=[],bestFirst=null;
 log.forEach(function(r){ var s=seen[r.rival]||(seen[r.rival]={w:0,l:0});
  if(r.win&&s.w===0&&s.l>0){ first.push(r); if(!bestFirst||r.et<bestFirst.et)bestFirst=r; }
  else if(r.win&&s.w>0) repeat.push(r);
  if(r.win)s.w++; else s.l++; });
 if(first.length<2||repeat.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(first),B=side(repeat);
 var verdict=A.avgEt<=B.avgEt-0.15?"\u{1FA78} First blood runs hot \u2014 your breakthrough wins average "+A.avgEt.toFixed(2)+"s vs "+B.avgEt.toFixed(2)+"s for repeat wins. Beating a rival who owned you brings out your best slip."
  :A.avgEt>=B.avgEt+0.15?"\u{1F9CA} Breakthroughs come ugly \u2014 first wins over old tormentors average "+A.avgEt.toFixed(2)+"s vs "+B.avgEt.toFixed(2)+"s once they are beaten. The win light matters, the slip does not."
  :"\u2696\uFE0F No first-blood effect \u2014 breakthrough wins average "+A.avgEt.toFixed(2)+"s, repeat wins "+B.avgEt.toFixed(2)+"s. A rival's history with you does not change your pace.";
 return {first:A,repeat:B,bestRival:bestFirst?bestFirst.rival:"",bestCar:bestFirst?bestFirst.car:"",verdict:verdict}; }
function firstBloodText(){ var t=firstBlood();
 if(!t) return "SPOOL CLUB FIRST BLOOD\nBeat a rival who has beaten you before and your first-blood record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FIRST BLOOD\nFirst-blood wins: "+t.first.n+" (avg "+t.first.avgEt.toFixed(2)+"s, best "+t.first.best.toFixed(2)+"s) \u00B7 repeat wins: "+t.repeat.n+" (avg "+t.repeat.avgEt.toFixed(2)+"s)\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function firstBloodHTML(){ var t=firstBlood(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with rivals named, including two-plus first wins over rivals who had beaten you before and three-plus repeat wins \u2014 this card checks whether breakthroughs run hot.</div>';
 else body='<div class="cy-note">\u{1FA78} First-blood wins: <b>'+t.first.n+'</b>, avg '+t.first.avgEt.toFixed(2)+'s, best '+t.first.best.toFixed(2)+'s'+(t.bestRival?' vs '+esc(t.bestRival):'')+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F501} Repeat wins: <b>'+t.repeat.n+'</b>, avg '+t.repeat.avgEt.toFixed(2)+'s, best '+t.repeat.best.toFixed(2)+'s.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them; a first win with no prior loss to that rival counts for neither side.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{1FA78} FIRST BLOOD</div>'+body+
 '<button type="button" id="cy-firstblood-copy">COPY FIRST BLOOD</button>'+
 '<button type="button" class="cy-go" id="cy-firstblood-race">\u{1F3C1} TAKE ONE BACK</button>'+
 '<div class="cy-note" id="cy-firstblood-msg" aria-live="polite"></div>'; }
function batch1813HTML(){ return firstBloodHTML(); }

/* v1814-v1825 TRAP ECHO — trap speeds echoed within 0.5 mph by a different car vs unmatched top-end slips */
function trapEcho(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.car;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var echo=[],plain=[],bestEcho=null,closest=null;
 for(var i=1;i<log.length;i++){ var r=log[i],hit=null;
  for(var j=0;j<i;j++){ if(log[j].car!==r.car&&Math.abs(log[j].mph-r.mph)<=0.5){ hit=log[j]; break; } }
  if(hit){ echo.push(r); if(!bestEcho||r.et<bestEcho.et)bestEcho=r; var d=Math.abs(hit.mph-r.mph); if(closest==null||d<closest)closest=d; }
  else plain.push(r); }
 if(echo.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(echo),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F4E1} Trap echo racer \u2014 echoed top-end slips win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. When two cars trap the same, the number is real and so are you."
  :edge<=-15?"\u{1F507} Echo trap \u2014 echoed trap slips take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Matching another car's top end means you found its ceiling, not yours."
  :"\u2696\uFE0F No trap-echo effect \u2014 echoed slips win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. The top-end echo is trivia, not a weapon.";
 return {echo:A,plain:B,edge:edge,closest:closest,bestCar:bestEcho?bestEcho.car:"",verdict:verdict}; }
function trapEchoText(){ var t=trapEcho();
 if(!t) return "SPOOL CLUB TRAP ECHO\nTrap two cars within half a mph and your trap-echo record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP ECHO\nEcho passes: "+Math.round(t.echo.winPct)+"% wins ("+t.echo.wins+" of "+t.echo.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapEchoHTML(){ var t=trapEcho(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with cars and trap speeds named, including two-plus trap echoes (within 0.5 mph of an earlier pass in a different car) \u2014 this card checks whether the echo wins.</div>';
 else body='<div class="cy-note">\u{1F4E1} Echo passes: <b>'+Math.round(t.echo.winPct)+'% wins</b> ('+t.echo.wins+' of '+t.echo.n+'), avg '+t.echo.avgEt.toFixed(2)+'s, best '+t.echo.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest echo '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 echo edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them.</div>';
 return '<hr style="border-color:#4dd0e1;margin:14px 0"><div class="cy-h" style="color:#4dd0e1">\u{1F4E1} TRAP ECHO</div>'+body+
 '<button type="button" id="cy-trapecho-copy">COPY TRAP ECHO</button>'+
 '<button type="button" class="cy-go" id="cy-trapecho-race">\u{1F3C1} ECHO THE TRAP</button>'+
 '<div class="cy-note" id="cy-trapecho-msg" aria-live="polite"></div>'; }
function batch1825HTML(){ return trapEchoHTML(); }

/* v1826-v1837 SANDWICH RIVAL — returning to the rival from two passes ago (A-B-A) vs switching to a third rival */
function sandwichRival(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var sand=[],other=[],bestSand=null;
 for(var i=2;i<log.length;i++){ var r=log[i];
  if(r.rival===log[i-2].rival&&r.rival!==log[i-1].rival){ sand.push(r); if(!bestSand||r.et<bestSand.et)bestSand=r; }
  else if(r.rival!==log[i-1].rival) other.push(r); }
 if(sand.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(sand),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F96A} Sandwich racer \u2014 one pass away and straight back at them wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% switching to a third rival. The read is still fresh, use it."
  :edge<=-15?"\u{1F9ED} Fresh face wins \u2014 sandwich returns take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for a third rival. They adjusted while you were gone; move on."
  :"\u2696\uFE0F No sandwich effect \u2014 A-B-A rival returns win "+Math.round(A.winPct)+"%, third-rival switches "+Math.round(B.winPct)+"%. Who sits in the other lane two passes later does not move the light.";
 return {sand:A,other:B,edge:edge,bestRival:bestSand?bestSand.rival:"",bestCar:bestSand?bestSand.car:"",verdict:verdict}; }
function sandwichRivalText(){ var t=sandwichRival();
 if(!t) return "SPOOL CLUB SANDWICH RIVAL\nGo A-B-A on rivals and your sandwich record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SANDWICH RIVAL\nSandwich returns: "+Math.round(t.sand.winPct)+"% wins ("+t.sand.wins+" of "+t.sand.n+") \u00B7 third-rival switches: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sandwichRivalHTML(){ var t=sandwichRival(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with rivals named, including two-plus sandwich returns (A-B-A: back to the rival from two passes ago) and three-plus switches to a third rival \u2014 this card checks whether the quick return wins.</div>';
 else body='<div class="cy-note">\u{1F96A} Sandwich returns: <b>'+Math.round(t.sand.winPct)+'% wins</b> ('+t.sand.wins+' of '+t.sand.n+'), avg '+t.sand.avgEt.toFixed(2)+'s, best '+t.sand.best.toFixed(2)+'s'+(t.bestRival?' vs '+esc(t.bestRival):'')+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F500} Third-rival switches: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 sandwich edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them; facing the same rival again straight away counts for neither side.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">\u{1F96A} SANDWICH RIVAL</div>'+body+
 '<button type="button" id="cy-sandwichrival-copy">COPY SANDWICH RIVAL</button>'+
 '<button type="button" class="cy-go" id="cy-sandwichrival-race">\u{1F3C1} BACK FOR SECONDS</button>'+
 '<div class="cy-note" id="cy-sandwichrival-msg" aria-live="polite"></div>'; }
function batch1837HTML(){ return sandwichRivalHTML(); }

/* v1838-v1849 SLIP EFFICIENCY — trap mph earned per second of ET, top-half slips vs bottom-half slips */
function slipEfficiency(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var effs=log.map(function(r){return r.mph/r.et;}).slice().sort(function(a,b){return a-b;});
 var med=effs[Math.floor(effs.length/2)];
 var hi=[],lo=[],bestHi=null;
 log.forEach(function(r){ if(r.mph/r.et>=med){ hi.push(r); if(!bestHi||r.mph/r.et>bestHi.mph/bestHi.et)bestHi=r; } else lo.push(r); });
 if(hi.length<3||lo.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hi),B=side(lo),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{26A1} Efficiency wins \u2014 your most efficient slips (mph per second) win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. When the car converts, the light follows."
  :edge<=-15?"\u{1F40C} Ugly wins \u2014 efficient slips take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the scruffy ones. Your wins are launch-and-hang-on, not top-end conversion."
  :"\u2696\uFE0F No efficiency effect \u2014 top-half slips win "+Math.round(A.winPct)+"%, bottom-half "+Math.round(B.winPct)+"%. Mph per second is a neat ratio, not a weapon.";
 return {hi:A,lo:B,edge:edge,med:med,bestCar:bestHi?bestHi.car:"",bestEff:bestHi?bestHi.mph/bestHi.et:0,verdict:verdict}; }
function slipEfficiencyText(){ var t=slipEfficiency();
 if(!t) return "SPOOL CLUB SLIP EFFICIENCY\nLog passes with trap speeds and your efficiency record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SLIP EFFICIENCY\nEfficient slips: "+Math.round(t.hi.winPct)+"% wins ("+t.hi.wins+" of "+t.hi.n+") \u00B7 scruffy slips: "+Math.round(t.lo.winPct)+"% ("+t.lo.wins+" of "+t.lo.n+") \u00B7 median "+t.med.toFixed(2)+" mph/s\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function slipEfficiencyHTML(){ var t=slipEfficiency(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with trap speeds \u2014 this card splits your slips by efficiency (trap mph per second of ET) and checks whether the efficient half wins.</div>';
 else body='<div class="cy-note">\u{26A1} Efficient slips: <b>'+Math.round(t.hi.winPct)+'% wins</b> ('+t.hi.wins+' of '+t.hi.n+'), avg '+t.hi.avgEt.toFixed(2)+'s, best '+t.hi.best.toFixed(2)+'s'+(t.bestCar?' \u00B7 peak '+t.bestEff.toFixed(2)+' mph/s in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F40C} Scruffy slips: <b>'+Math.round(t.lo.winPct)+'% wins</b> ('+t.lo.wins+' of '+t.lo.n+'), avg '+t.lo.avgEt.toFixed(2)+'s \u00B7 median '+t.med.toFixed(2)+' mph/s \u00B7 efficiency edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes; efficiency is trap mph divided by ET.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{26A1} SLIP EFFICIENCY</div>'+body+
 '<button type="button" id="cy-slipefficiency-copy">COPY SLIP EFFICIENCY</button>'+
 '<button type="button" class="cy-go" id="cy-slipefficiency-race">\u{1F3C1} CONVERT IT</button>'+
 '<div class="cy-note" id="cy-slipefficiency-msg" aria-live="polite"></div>'; }
function batch1849HTML(){ return slipEfficiencyHTML(); }

/* v1850-v1861 SECOND SLIP — your second pass of each race day vs every other pass that day */
function secondSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var counts={},second=[],other=[],bestSecond=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===2){ second.push(r); if(!bestSecond||r.et<bestSecond.et)bestSecond=r; } else other.push(r); });
 if(second.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(second),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F501} Second-slip weapon \u2014 pass two of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. One look at the track and you are dialed."
  :edge<=-15?"\u{1F634} Second-slip slump \u2014 pass two takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The opener reads better than the encore; trust the first read."
  :"\u2696\uFE0F No second-slip effect \u2014 second passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number two is just another slip.";
 return {second:A,other:B,edge:edge,bestCar:bestSecond?bestSecond.car:"",verdict:verdict}; }
function secondSlipText(){ var t=secondSlip();
 if(!t) return "SPOOL CLUB SECOND SLIP\nRace two-plus passes a day and your second-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SECOND SLIP\nSecond passes: "+Math.round(t.second.winPct)+"% wins ("+t.second.wins+" of "+t.second.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function secondSlipHTML(){ var t=secondSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across days with two-plus passes each \u2014 this card checks whether your second slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F501} Second passes: <b>'+Math.round(t.second.winPct)+'% wins</b> ('+t.second.wins+' of '+t.second.n+'), avg '+t.second.avgEt.toFixed(2)+'s, best '+t.second.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 second-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#82b1ff;margin:14px 0"><div class="cy-h" style="color:#82b1ff">\u{1F501} SECOND SLIP</div>'+body+
 '<button type="button" id="cy-secondslip-copy">COPY SECOND SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-secondslip-race">\u{1F3C1} RUN PASS TWO</button>'+
 '<div class="cy-note" id="cy-secondslip-msg" aria-live="polite"></div>'; }
function batch1861HTML(){ return secondSlipHTML(); }

/* v1862-v1873 TRAP TWIN — trap speed within 0.5 mph of an earlier pass in the SAME car vs unmatched slips */
function trapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.car;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(log[j].car===r.car&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46F} Trap twin racer \u2014 repeating a trap speed in the same car wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same car, same speed, same result: that is a tune you can trust."
  :edge<=-15?"\u{1F9E9} Twin trap \u2014 repeated trap speeds take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Matching your own speed is matching your own ceiling; change something."
  :"\u2696\uFE0F No trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Repeating a number is not repeating a win.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function trapTwinText(){ var t=trapTwin();
 if(!t) return "SPOOL CLUB TRAP TWIN\nRepeat a trap speed in the same car and your twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function trapTwinHTML(){ var t=trapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with cars and trap speeds named, including two-plus trap twins (within 0.5 mph of an earlier pass in the same car) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46F} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them.</div>';
 return '<hr style="border-color:#ea80fc;margin:14px 0"><div class="cy-h" style="color:#ea80fc">\u{1F46F} TRAP TWIN</div>'+body+
 '<button type="button" id="cy-traptwin-copy">COPY TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-traptwin-race">\u{1F3C1} MATCH THE SPEED</button>'+
 '<div class="cy-note" id="cy-traptwin-msg" aria-live="polite"></div>'; }
function batch1873HTML(){ return trapTwinHTML(); }

/* v1874-v1885 THIRD SLIP — your third pass of each race day vs every other pass that day */
function thirdSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<10) return null;
 var counts={},third=[],other=[],bestThird=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===3){ third.push(r); if(!bestThird||r.et<bestThird.et)bestThird=r; } else other.push(r); });
 if(third.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(third),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F502} Third-slip weapon \u2014 pass three of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Two reads in, the third slip is the sniper shot."
  :edge<=-15?"\u{1F634} Third-slip fade \u2014 pass three takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By the third look you are chasing ghosts; bank the early read."
  :"\u2696\uFE0F No third-slip effect \u2014 third passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number three is just another slip.";
 return {third:A,other:B,edge:edge,bestCar:bestThird?bestThird.car:"",verdict:verdict}; }
function thirdSlipText(){ var t=thirdSlip();
 if(!t) return "SPOOL CLUB THIRD SLIP\nRace three-plus passes a day and your third-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRD SLIP\nThird passes: "+Math.round(t.third.winPct)+"% wins ("+t.third.wins+" of "+t.third.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirdSlipHTML(){ var t=thirdSlip(),body;
 if(!t) body='<div class="cy-note">Log ten-plus passes across days with three-plus passes each \u2014 this card checks whether your third slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F502} Third passes: <b>'+Math.round(t.third.winPct)+'% wins</b> ('+t.third.wins+' of '+t.third.n+'), avg '+t.third.avgEt.toFixed(2)+'s, best '+t.third.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 third-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F502} THIRD SLIP</div>'+body+
 '<button type="button" id="cy-thirdslip-copy">COPY THIRD SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirdslip-race">\u{1F3C1} RUN PASS THREE</button>'+
 '<div class="cy-note" id="cy-thirdslip-msg" aria-live="polite"></div>'; }
function batch1885HTML(){ return thirdSlipHTML(); }

/* v1886-v1897 ET TWIN — ET within 0.03s of an earlier pass in the SAME car vs unmatched slips */
function etTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(log[j].car===r.car&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} ET twin racer \u2014 repeating an ET in the same car wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same car, same number: bracket gold."
  :edge<=-15?"\u{1F9E9} Twin trap \u2014 repeated ETs take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. You have found this car's ceiling and keep polishing it; move the number."
  :"\u2696\uFE0F No ET-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Repeating a number is not repeating a win.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function etTwinText(){ var t=etTwin();
 if(!t) return "SPOOL CLUB ET TWIN\nRepeat an ET in the same car and your twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB ET TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function etTwinHTML(){ var t=etTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with cars named, including two-plus ET twins (within 0.03s of an earlier pass in the same car) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them.</div>';
 return '<hr style="border-color:#ffd740;margin:14px 0"><div class="cy-h" style="color:#ffd740">\u{1F46C} ET TWIN</div>'+body+
 '<button type="button" id="cy-ettwin-copy">COPY ET TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-ettwin-race">\u{1F3C1} MATCH THE NUMBER</button>'+
 '<div class="cy-note" id="cy-ettwin-msg" aria-live="polite"></div>'; }
function batch1897HTML(){ return etTwinHTML(); }

/* v1898-v1909 FOURTH SLIP — your fourth pass of each race day vs every other pass that day */
function fourthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var counts={},fourth=[],other=[],bestFourth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===4){ fourth.push(r); if(!bestFourth||r.et<bestFourth.et)bestFourth=r; } else other.push(r); });
 if(fourth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(fourth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Fourth-slip weapon \u2014 pass four of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Deep in the session, you are fully dialed."
  :edge<=-15?"\u{1F634} Fourth-slip fade \u2014 pass four takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session runs long and the edge dulls; quit while the slips are hot."
  :"\u2696\uFE0F No fourth-slip effect \u2014 fourth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number four is just another slip.";
 return {fourth:A,other:B,edge:edge,bestCar:bestFourth?bestFourth.car:"",verdict:verdict}; }
function fourthSlipText(){ var t=fourthSlip();
 if(!t) return "SPOOL CLUB FOURTH SLIP\nRace four-plus passes a day and your fourth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FOURTH SLIP\nFourth passes: "+Math.round(t.fourth.winPct)+"% wins ("+t.fourth.wins+" of "+t.fourth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fourthSlipHTML(){ var t=fourthSlip(),body;
 if(!t) body='<div class="cy-note">Log twelve-plus passes across days with four-plus passes each \u2014 this card checks whether your fourth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Fourth passes: <b>'+Math.round(t.fourth.winPct)+'% wins</b> ('+t.fourth.wins+' of '+t.fourth.n+'), avg '+t.fourth.avgEt.toFixed(2)+'s, best '+t.fourth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 fourth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffab40;margin:14px 0"><div class="cy-h" style="color:#ffab40">\u{1F525} FOURTH SLIP</div>'+body+
 '<button type="button" id="cy-fourthslip-copy">COPY FOURTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-fourthslip-race">\u{1F3C1} RUN PASS FOUR</button>'+
 '<div class="cy-note" id="cy-fourthslip-msg" aria-live="polite"></div>'; }
function batch1909HTML(){ return fourthSlipHTML(); }

/* v1910-v1921 RIVAL TWIN — ET within 0.03s of an earlier pass against the SAME rival vs unmatched slips */
function rivalTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.rival;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(log[j].rival===r.rival&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Rival twin racer \u2014 repeating an ET against the same rival wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. You have their number, literally."
  :edge<=-15?"\u{1F9E9} Rival twin trap \u2014 repeated ETs against the same rival take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. They have read that slip before; show them a new one."
  :"\u2696\uFE0F No rival-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same rival, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",bestRival:bestTwin?bestTwin.rival:"",verdict:verdict}; }
function rivalTwinText(){ var t=rivalTwin();
 if(!t) return "SPOOL CLUB RIVAL TWIN\nRepeat an ET against the same rival and your twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RIVAL TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rivalTwinHTML(){ var t=rivalTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with rivals named, including two-plus rival twins (within 0.03s of an earlier pass against the same rival) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.bestRival?' vs '+esc(t.bestRival):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them.</div>';
 return '<hr style="border-color:#ea80fc;margin:14px 0"><div class="cy-h" style="color:#ea80fc">\u{1F46C} RIVAL TWIN</div>'+body+
 '<button type="button" id="cy-rivaltwin-copy">COPY RIVAL TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-rivaltwin-race">\u{1F3C1} SAME RIVAL, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-rivaltwin-msg" aria-live="polite"></div>'; }
function batch1921HTML(){ return rivalTwinHTML(); }

/* v1922-v1933 FIFTH SLIP — your fifth pass of each race day vs every other pass that day */
function fifthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<15) return null;
 var counts={},fifth=[],other=[],bestFifth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===5){ fifth.push(r); if(!bestFifth||r.et<bestFifth.et)bestFifth=r; } else other.push(r); });
 if(fifth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(fifth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Fifth-slip weapon \u2014 pass five of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Five deep, you are fully in the groove."
  :edge<=-15?"\u{1F634} Fifth-slip fade \u2014 pass five takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By five the edge dulls; bank the session earlier."
  :"\u2696\uFE0F No fifth-slip effect \u2014 fifth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number five is just another slip.";
 return {fifth:A,other:B,edge:edge,bestCar:bestFifth?bestFifth.car:"",verdict:verdict}; }
function fifthSlipText(){ var t=fifthSlip();
 if(!t) return "SPOOL CLUB FIFTH SLIP\nRace five-plus passes a day and your fifth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FIFTH SLIP\nFifth passes: "+Math.round(t.fifth.winPct)+"% wins ("+t.fifth.wins+" of "+t.fifth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fifthSlipHTML(){ var t=fifthSlip(),body;
 if(!t) body='<div class="cy-note">Log fifteen-plus passes across days with five-plus passes each \u2014 this card checks whether your fifth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Fifth passes: <b>'+Math.round(t.fifth.winPct)+'% wins</b> ('+t.fifth.wins+' of '+t.fifth.n+'), avg '+t.fifth.avgEt.toFixed(2)+'s, best '+t.fifth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 fifth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} FIFTH SLIP</div>'+body+
 '<button type="button" id="cy-fifthslip-copy">COPY FIFTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-fifthslip-race">\u{1F3C1} RUN PASS FIVE</button>'+
 '<div class="cy-note" id="cy-fifthslip-msg" aria-live="polite"></div>'; }
function batch1933HTML(){ return fifthSlipHTML(); }

/* v1934-v1945 RIVAL TRAP TWIN — trap speed within 0.5 mph of an earlier pass against the SAME rival vs unmatched slips */
function rivalTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.rival;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(log[j].rival===r.rival&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Rival trap twin racer \u2014 repeating a trap speed against the same rival wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same rival, same top end, same result."
  :edge<=-15?"\u{1F9E9} Rival trap twin trap \u2014 repeated trap speeds against the same rival take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. They have seen that top end before; bring a new number."
  :"\u2696\uFE0F No rival-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same rival, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",bestRival:bestTwin?bestTwin.rival:"",verdict:verdict}; }
function rivalTrapTwinText(){ var t=rivalTrapTwin();
 if(!t) return "SPOOL CLUB RIVAL TRAP TWIN\nRepeat a trap speed against the same rival and your twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB RIVAL TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function rivalTrapTwinHTML(){ var t=rivalTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with rivals and trap speeds named, including two-plus rival trap twins (within 0.5 mph of an earlier pass against the same rival) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.bestRival?' vs '+esc(t.bestRival):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} RIVAL TRAP TWIN</div>'+body+
 '<button type="button" id="cy-rivaltraptwin-copy">COPY RIVAL TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-rivaltraptwin-race">\u{1F3C1} SAME RIVAL, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-rivaltraptwin-msg" aria-live="polite"></div>'; }
function batch1945HTML(){ return rivalTrapTwinHTML(); }

/* v1946-v1957 SIXTH SLIP — your sixth pass of each race day vs every other pass that day */
function sixthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<15) return null;
 var counts={},sixth=[],other=[],bestSixth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===6){ sixth.push(r); if(!bestSixth||r.et<bestSixth.et)bestSixth=r; } else other.push(r); });
 if(sixth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(sixth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Sixth-slip weapon \u2014 pass six of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Six deep, you are fully in the groove."
  :edge<=-15?"\u{1F634} Sixth-slip fade \u2014 pass six takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By six the edge dulls; bank the session earlier."
  :"\u2696\uFE0F No sixth-slip effect \u2014 sixth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number six is just another slip.";
 return {sixth:A,other:B,edge:edge,bestCar:bestSixth?bestSixth.car:"",verdict:verdict}; }
function sixthSlipText(){ var t=sixthSlip();
 if(!t) return "SPOOL CLUB SIXTH SLIP\nRace six-plus passes a day and your sixth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SIXTH SLIP\nSixth passes: "+Math.round(t.sixth.winPct)+"% wins ("+t.sixth.wins+" of "+t.sixth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sixthSlipHTML(){ var t=sixthSlip(),body;
 if(!t) body='<div class="cy-note">Log fifteen-plus passes across days with six-plus passes each \u2014 this card checks whether your sixth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Sixth passes: <b>'+Math.round(t.sixth.winPct)+'% wins</b> ('+t.sixth.wins+' of '+t.sixth.n+'), avg '+t.sixth.avgEt.toFixed(2)+'s, best '+t.sixth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 sixth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} SIXTH SLIP</div>'+body+
 '<button type="button" id="cy-sixthslip-copy">COPY SIXTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-sixthslip-race">\u{1F3C1} RUN PASS SIX</button>'+
 '<div class="cy-note" id="cy-sixthslip-msg" aria-live="polite"></div>'; }
function batch1957HTML(){ return sixthSlipHTML(); }

/* v1958-v1969 MATCHUP TWIN — ET within 0.03s of an earlier pass in the SAME car against the SAME rival vs unmatched slips */
function matchupTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.car&&r.rival;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(log[j].car===r.car&&log[j].rival===r.rival&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Matchup twin racer \u2014 repeating an ET in the same car against the same rival wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same matchup, same number, same result."
  :edge<=-15?"\u{1F9E9} Matchup twin trap \u2014 repeated ETs in the same matchup take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. They have seen that exact slip before; bring a new number."
  :"\u2696\uFE0F No matchup-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same matchup, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",bestRival:bestTwin?bestTwin.rival:"",verdict:verdict}; }
function matchupTwinText(){ var t=matchupTwin();
 if(!t) return "SPOOL CLUB MATCHUP TWIN\nRepeat an ET in the same car against the same rival and your twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MATCHUP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function matchupTwinHTML(){ var t=matchupTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with cars and rivals named, including two-plus matchup twins (within 0.03s of an earlier pass in the same car against the same rival) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.bestRival?' vs '+esc(t.bestRival):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} MATCHUP TWIN</div>'+body+
 '<button type="button" id="cy-matchuptwin-copy">COPY MATCHUP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-matchuptwin-race">\u{1F3C1} SAME MATCHUP, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-matchuptwin-msg" aria-live="polite"></div>'; }
function batch1969HTML(){ return matchupTwinHTML(); }

/* v1970-v1981 SEVENTH SLIP — your seventh pass of each race day vs every other pass that day */
function seventhSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<15) return null;
 var counts={},seventh=[],other=[],bestSeventh=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===7){ seventh.push(r); if(!bestSeventh||r.et<bestSeventh.et)bestSeventh=r; } else other.push(r); });
 if(seventh.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(seventh),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Seventh-slip weapon \u2014 pass seven of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Seven deep, still hunting."
  :edge<=-15?"\u{1F634} Seventh-slip fade \u2014 pass seven takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By seven the tank runs low; bank the session earlier."
  :"\u2696\uFE0F No seventh-slip effect \u2014 seventh passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number seven is just another slip.";
 return {seventh:A,other:B,edge:edge,bestCar:bestSeventh?bestSeventh.car:"",verdict:verdict}; }
function seventhSlipText(){ var t=seventhSlip();
 if(!t) return "SPOOL CLUB SEVENTH SLIP\nRace seven-plus passes a day and your seventh-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SEVENTH SLIP\nSeventh passes: "+Math.round(t.seventh.winPct)+"% wins ("+t.seventh.wins+" of "+t.seventh.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function seventhSlipHTML(){ var t=seventhSlip(),body;
 if(!t) body='<div class="cy-note">Log fifteen-plus passes across days with seven-plus passes each \u2014 this card checks whether your seventh slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Seventh passes: <b>'+Math.round(t.seventh.winPct)+'% wins</b> ('+t.seventh.wins+' of '+t.seventh.n+'), avg '+t.seventh.avgEt.toFixed(2)+'s, best '+t.seventh.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 seventh-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} SEVENTH SLIP</div>'+body+
 '<button type="button" id="cy-seventhslip-copy">COPY SEVENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-seventhslip-race">\u{1F3C1} RUN PASS SEVEN</button>'+
 '<div class="cy-note" id="cy-seventhslip-msg" aria-live="polite"></div>'; }
function batch1981HTML(){ return seventhSlipHTML(); }

/* v1982-v1993 MATCHUP TRAP TWIN — trap speed within 0.5 mph of an earlier pass in the SAME car against the SAME rival vs unmatched slips */
function matchupTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.car&&r.rival;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(log[j].car===r.car&&log[j].rival===r.rival&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Matchup trap twin racer \u2014 repeating a trap speed in the same car against the same rival wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same matchup, same top end, same result."
  :edge<=-15?"\u{1F9E9} Matchup trap twin trap \u2014 repeated trap speeds in the same matchup take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. They have seen that exact top end before; bring a new number."
  :"\u2696\uFE0F No matchup-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same matchup, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",bestRival:bestTwin?bestTwin.rival:"",verdict:verdict}; }
function matchupTrapTwinText(){ var t=matchupTrapTwin();
 if(!t) return "SPOOL CLUB MATCHUP TRAP TWIN\nRepeat a trap speed in the same car against the same rival and your twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MATCHUP TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function matchupTrapTwinHTML(){ var t=matchupTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes with cars, rivals and trap speeds named, including two-plus matchup trap twins (within 0.5 mph of an earlier pass in the same car against the same rival) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.bestRival?' vs '+esc(t.bestRival):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, in the order you ran them.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} MATCHUP TRAP TWIN</div>'+body+
 '<button type="button" id="cy-matchuptraptwin-copy">COPY MATCHUP TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-matchuptraptwin-race">\u{1F3C1} SAME MATCHUP, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-matchuptraptwin-msg" aria-live="polite"></div>'; }
function batch1993HTML(){ return matchupTrapTwinHTML(); }

/* v1994-v2005 EIGHTH SLIP — your eighth pass of each race day vs every other pass */
function eighthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<16) return null;
 var counts={},eighth=[],other=[],bestEighth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===8){ eighth.push(r); if(!bestEighth||r.et<bestEighth.et)bestEighth=r; } else other.push(r); });
 if(eighth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(eighth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Eighth-slip weapon \u2014 pass eight of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Eight deep and still dangerous."
  :edge<=-15?"\u{1F634} Eighth-slip fade \u2014 pass eight takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By eight the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No eighth-slip effect \u2014 eighth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number eight is just another slip.";
 return {eighth:A,other:B,edge:edge,bestCar:bestEighth?bestEighth.car:"",verdict:verdict}; }
function eighthSlipText(){ var t=eighthSlip();
 if(!t) return "SPOOL CLUB EIGHTH SLIP\nRace eight-plus passes a day and your eighth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB EIGHTH SLIP\nEighth passes: "+Math.round(t.eighth.winPct)+"% wins ("+t.eighth.wins+" of "+t.eighth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function eighthSlipHTML(){ var t=eighthSlip(),body;
 if(!t) body='<div class="cy-note">Log sixteen-plus passes across days with eight-plus passes each \u2014 this card checks whether your eighth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Eighth passes: <b>'+Math.round(t.eighth.winPct)+'% wins</b> ('+t.eighth.wins+' of '+t.eighth.n+'), avg '+t.eighth.avgEt.toFixed(2)+'s, best '+t.eighth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 eighth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} EIGHTH SLIP</div>'+body+
 '<button type="button" id="cy-eighthslip-copy">COPY EIGHTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-eighthslip-race">\u{1F3C1} RUN PASS EIGHT</button>'+
 '<div class="cy-note" id="cy-eighthslip-msg" aria-live="polite"></div>'; }
function batch2005HTML(){ return eighthSlipHTML(); }

/* v2006-v2017 DAY TWIN — ET within 0.03s of an earlier pass the SAME day vs unmatched slips */
function dayTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function dayKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(dayKeyOf(log[j])===dayKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Week twin racer \u2014 repeating an ET the same day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Dialed in today, staying dialed."
  :edge<=-15?"\u{1F9E9} Week twin trap \u2014 same-day ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable today; change the number."
  :"\u2696\uFE0F No day-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same day, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function dayTwinText(){ var t=dayTwin();
 if(!t) return "SPOOL CLUB DAY TWIN\nRepeat an ET the same day and your day-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DAY TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function dayTwinHTML(){ var t=dayTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus day twins (ET within 0.03s of an earlier pass the same day) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} DAY TWIN</div>'+body+
 '<button type="button" id="cy-daytwin-copy">COPY DAY TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-daytwin-race">\u{1F3C1} SAME DAY, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-daytwin-msg" aria-live="polite"></div>'; }
function batch2017HTML(){ return dayTwinHTML(); }

/* v2018-v2029 NINTH SLIP — ninth pass of each race day vs every other pass */
function ninthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<18) return null;
 var counts={},ninth=[],other=[],bestNinth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===9){ ninth.push(r); if(!bestNinth||r.et<bestNinth.et)bestNinth=r; } else other.push(r); });
 if(ninth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(ninth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Ninth-slip weapon \u2014 pass nine of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Nine deep and still dangerous."
  :edge<=-15?"\u{1F634} Ninth-slip fade \u2014 pass nine takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By nine the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No ninth-slip effect \u2014 ninth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number nine is just another slip.";
 return {ninth:A,other:B,edge:edge,bestCar:bestNinth?bestNinth.car:"",verdict:verdict}; }
function ninthSlipText(){ var t=ninthSlip();
 if(!t) return "SPOOL CLUB NINTH SLIP\nRace nine-plus passes a day and your ninth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB NINTH SLIP\nNinth passes: "+Math.round(t.ninth.winPct)+"% wins ("+t.ninth.wins+" of "+t.ninth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function ninthSlipHTML(){ var t=ninthSlip(),body;
 if(!t) body='<div class="cy-note">Log eighteen-plus passes across days with nine-plus passes each \u2014 this card checks whether your ninth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Ninth passes: <b>'+Math.round(t.ninth.winPct)+'% wins</b> ('+t.ninth.wins+' of '+t.ninth.n+'), avg '+t.ninth.avgEt.toFixed(2)+'s, best '+t.ninth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 ninth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} NINTH SLIP</div>'+body+
 '<button type="button" id="cy-ninthslip-copy">COPY NINTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-ninthslip-race">\u{1F3C1} RUN PASS NINE</button>'+
 '<div class="cy-note" id="cy-ninthslip-msg" aria-live="polite"></div>'; }
function batch2029HTML(){ return ninthSlipHTML(); }

/* v2030-v2041 DAY TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME day vs unmatched slips */
function dayTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function dayKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(dayKeyOf(log[j])===dayKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Day trap twin racer \u2014 repeating trap speed the same day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same speed, same day, still sending."
  :edge<=-15?"\u{1F9E9} Day trap twin trap \u2014 same-day trap-speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable speed today; find more top end."
  :"\u2696\uFE0F No day-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same day, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function dayTrapTwinText(){ var t=dayTrapTwin();
 if(!t) return "SPOOL CLUB DAY TRAP TWIN\nRepeat a trap speed the same day and your day-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DAY TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function dayTrapTwinHTML(){ var t=dayTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus day trap twins (trap speed within 0.5 mph of an earlier pass the same day) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} DAY TRAP TWIN</div>'+body+
 '<button type="button" id="cy-daytraptwin-copy">COPY DAY TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-daytraptwin-race">\u{1F3C1} SAME DAY, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-daytraptwin-msg" aria-live="polite"></div>'; }
function batch2041HTML(){ return dayTrapTwinHTML(); }

/* v2042-v2053 TENTH SLIP — tenth pass of each race day vs every other pass */
function tenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<20) return null;
 var counts={},tenth=[],other=[],bestTenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===10){ tenth.push(r); if(!bestTenth||r.et<bestTenth.et)bestTenth=r; } else other.push(r); });
 if(tenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(tenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Tenth-slip weapon \u2014 pass ten of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Ten deep and still dangerous."
  :edge<=-15?"\u{1F634} Tenth-slip fade \u2014 pass ten takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By ten the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No tenth-slip effect \u2014 tenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number ten is just another slip.";
 return {tenth:A,other:B,edge:edge,bestCar:bestTenth?bestTenth.car:"",verdict:verdict}; }
function tenthSlipText(){ var t=tenthSlip();
 if(!t) return "SPOOL CLUB TENTH SLIP\nRace ten-plus passes a day and your tenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TENTH SLIP\nTenth passes: "+Math.round(t.tenth.winPct)+"% wins ("+t.tenth.wins+" of "+t.tenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function tenthSlipHTML(){ var t=tenthSlip(),body;
 if(!t) body='<div class="cy-note">Log twenty-plus passes across days with ten-plus passes each \u2014 this card checks whether your tenth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Tenth passes: <b>'+Math.round(t.tenth.winPct)+'% wins</b> ('+t.tenth.wins+' of '+t.tenth.n+'), avg '+t.tenth.avgEt.toFixed(2)+'s, best '+t.tenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 tenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TENTH SLIP</div>'+body+
 '<button type="button" id="cy-tenthslip-copy">COPY TENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-tenthslip-race">\u{1F3C1} RUN PASS TEN</button>'+
 '<div class="cy-note" id="cy-tenthslip-msg" aria-live="polite"></div>'; }
function batch2053HTML(){ return tenthSlipHTML(); }

/* v2054-v2065 WEEK TWIN — ET within 0.03s of an earlier pass the SAME week vs unmatched slips */
function weekTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function weekKeyOf(r){ var d=new Date(r.ts); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(weekKeyOf(log[j])===weekKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Week twin racer \u2014 repeating an ET the same week wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Dialed in this week, staying dialed."
  :edge<=-15?"\u{1F9E9} Week twin trap \u2014 same-week ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable this week; change the number."
  :"\u2696\uFE0F No week-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same day, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function weekTwinText(){ var t=weekTwin();
 if(!t) return "SPOOL CLUB WEEK TWIN\nRepeat an ET the same week and your week-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WEEK TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function weekTwinHTML(){ var t=weekTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus week twins (ET within 0.03s of an earlier pass the same week) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race week (Mon-Sun).</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} WEEK TWIN</div>'+body+
 '<button type="button" id="cy-weektwin-copy">COPY WEEK TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-weektwin-race">\u{1F3C1} SAME WEEK, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-weektwin-msg" aria-live="polite"></div>'; }
function batch2065HTML(){ return weekTwinHTML(); }

/* v2066-v2077 ELEVENTH SLIP — eleventh pass of each race day vs every other pass */
function eleventhSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<22) return null;
 var counts={},eleventh=[],other=[],bestEleventh=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===11){ eleventh.push(r); if(!bestEleventh||r.et<bestEleventh.et)bestEleventh=r; } else other.push(r); });
 if(eleventh.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(eleventh),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Eleventh-slip weapon \u2014 pass eleven of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Eleven deep and still dangerous."
  :edge<=-15?"\u{1F634} Eleventh-slip fade \u2014 pass eleven takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By eleven the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No eleventh-slip effect \u2014 eleventh passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number eleven is just another slip.";
 return {eleventh:A,other:B,edge:edge,bestCar:bestEleventh?bestEleventh.car:"",verdict:verdict}; }
function eleventhSlipText(){ var t=eleventhSlip();
 if(!t) return "SPOOL CLUB ELEVENTH SLIP\nRace eleven-plus passes a day and your eleventh-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB ELEVENTH SLIP\nEleventh passes: "+Math.round(t.eleventh.winPct)+"% wins ("+t.eleventh.wins+" of "+t.eleventh.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function eleventhSlipHTML(){ var t=eleventhSlip(),body;
 if(!t) body='<div class="cy-note">Log twenty-two-plus passes across days with eleven-plus passes each \u2014 this card checks whether your eleventh slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Eleventh passes: <b>'+Math.round(t.eleventh.winPct)+'% wins</b> ('+t.eleventh.wins+' of '+t.eleventh.n+'), avg '+t.eleventh.avgEt.toFixed(2)+'s, best '+t.eleventh.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 eleventh-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} ELEVENTH SLIP</div>'+body+
 '<button type="button" id="cy-eleventhslip-copy">COPY ELEVENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-eleventhslip-race">\u{1F3C1} RUN PASS ELEVEN</button>'+
 '<div class="cy-note" id="cy-eleventhslip-msg" aria-live="polite"></div>'; }
function batch2077HTML(){ return eleventhSlipHTML(); }

/* v2078-v2089 WEEK TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME week vs unmatched slips */
function weekTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function weekKeyOf(r){ var d=new Date(r.ts); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(weekKeyOf(log[j])===weekKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Week trap twin racer \u2014 repeating trap speed the same week wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same speed, same week, still sending."
  :edge<=-15?"\u{1F9E9} Week trap twin trap \u2014 same-week trap-speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable speed this week; find more top end."
  :"\u2696\uFE0F No week-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same week, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function weekTrapTwinText(){ var t=weekTrapTwin();
 if(!t) return "SPOOL CLUB WEEK TRAP TWIN\nRepeat a trap speed the same week and your week-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WEEK TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function weekTrapTwinHTML(){ var t=weekTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus week trap twins (trap speed within 0.5 mph of an earlier pass the same week) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race week (Mon-Sun).</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} WEEK TRAP TWIN</div>'+body+
 '<button type="button" id="cy-weektraptwin-copy">COPY WEEK TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-weektraptwin-race">\u{1F3C1} SAME WEEK, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-weektraptwin-msg" aria-live="polite"></div>'; }
function batch2089HTML(){ return weekTrapTwinHTML(); }

/* v2090-v2101 TWELFTH SLIP — twelfth pass of each race day vs every other pass */
function twelfthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<24) return null;
 var counts={},twelfth=[],other=[],bestTwelfth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===12){ twelfth.push(r); if(!bestTwelfth||r.et<bestTwelfth.et)bestTwelfth=r; } else other.push(r); });
 if(twelfth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twelfth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twelfth-slip weapon \u2014 pass twelve of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. A dozen deep and still dangerous."
  :edge<=-15?"\u{1F634} Twelfth-slip fade \u2014 pass twelve takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By twelve the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No twelfth-slip effect \u2014 twelfth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twelve is just another slip.";
 return {twelfth:A,other:B,edge:edge,bestCar:bestTwelfth?bestTwelfth.car:"",verdict:verdict}; }
function twelfthSlipText(){ var t=twelfthSlip();
 if(!t) return "SPOOL CLUB TWELFTH SLIP\nRace twelve-plus passes a day and your twelfth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWELFTH SLIP\nTwelfth passes: "+Math.round(t.twelfth.winPct)+"% wins ("+t.twelfth.wins+" of "+t.twelfth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twelfthSlipHTML(){ var t=twelfthSlip(),body;
 if(!t) body='<div class="cy-note">Log twenty-four-plus passes across days with twelve-plus passes each \u2014 this card checks whether your twelfth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Twelfth passes: <b>'+Math.round(t.twelfth.winPct)+'% wins</b> ('+t.twelfth.wins+' of '+t.twelfth.n+'), avg '+t.twelfth.avgEt.toFixed(2)+'s, best '+t.twelfth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twelfth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWELFTH SLIP</div>'+body+
 '<button type="button" id="cy-twelfthslip-copy">COPY TWELFTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twelfthslip-race">\u{1F3C1} RUN PASS TWELVE</button>'+
 '<div class="cy-note" id="cy-twelfthslip-msg" aria-live="polite"></div>'; }
function batch2101HTML(){ return twelfthSlipHTML(); }

/* v2102-v2113 MONTH TWIN — ET within 0.03s of an earlier pass the SAME month vs unmatched slips */
function monthTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function monthKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-"+d.getMonth(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(monthKeyOf(log[j])===monthKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Month twin racer \u2014 repeating an ET the same month wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Dialed in this month, staying dialed."
  :edge<=-15?"\u{1F9E9} Month twin trap \u2014 same-month ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable this month; change the number."
  :"\u2696\uFE0F No month-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same month, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function monthTwinText(){ var t=monthTwin();
 if(!t) return "SPOOL CLUB MONTH TWIN\nRepeat an ET the same month and your month-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MONTH TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function monthTwinHTML(){ var t=monthTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus month twins (ET within 0.03s of an earlier pass the same month) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race month.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} MONTH TWIN</div>'+body+
 '<button type="button" id="cy-monthtwin-copy">COPY MONTH TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-monthtwin-race">\u{1F3C1} SAME MONTH, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-monthtwin-msg" aria-live="polite"></div>'; }
function batch2113HTML(){ return monthTwinHTML(); }

/* v2114-v2125 THIRTEENTH SLIP — thirteenth pass of each race day vs every other pass */
function thirteenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<26) return null;
 var counts={},thirteenth=[],other=[],bestThirteenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===13){ thirteenth.push(r); if(!bestThirteenth||r.et<bestThirteenth.et)bestThirteenth=r; } else other.push(r); });
 if(thirteenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(thirteenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Thirteenth-slip weapon \u2014 pass thirteen of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Unlucky thirteen, not for you."
  :edge<=-15?"\u{1F634} Thirteenth-slip fade \u2014 pass thirteen takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By thirteen the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No thirteenth-slip effect \u2014 thirteenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number thirteen is just another slip.";
 return {thirteenth:A,other:B,edge:edge,bestCar:bestThirteenth?bestThirteenth.car:"",verdict:verdict}; }
function thirteenthSlipText(){ var t=thirteenthSlip();
 if(!t) return "SPOOL CLUB THIRTEENTH SLIP\nRace thirteen-plus passes a day and your thirteenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRTEENTH SLIP\nThirteenth passes: "+Math.round(t.thirteenth.winPct)+"% wins ("+t.thirteenth.wins+" of "+t.thirteenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirteenthSlipHTML(){ var t=thirteenthSlip(),body;
 if(!t) body='<div class="cy-note">Log twenty-six-plus passes across days with thirteen-plus passes each \u2014 this card checks whether your thirteenth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Thirteenth passes: <b>'+Math.round(t.thirteenth.winPct)+'% wins</b> ('+t.thirteenth.wins+' of '+t.thirteenth.n+'), avg '+t.thirteenth.avgEt.toFixed(2)+'s, best '+t.thirteenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 thirteenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} THIRTEENTH SLIP</div>'+body+
 '<button type="button" id="cy-thirteenthslip-copy">COPY THIRTEENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirteenthslip-race">\u{1F3C1} RUN PASS THIRTEEN</button>'+
 '<div class="cy-note" id="cy-thirteenthslip-msg" aria-live="polite"></div>'; }
function batch2125HTML(){ return thirteenthSlipHTML(); }

/* v2126-v2137 MONTH TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME month vs unmatched slips */
function monthTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function monthKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-"+d.getMonth(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(monthKeyOf(log[j])===monthKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Month trap twin racer \u2014 repeating a trap speed the same month wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same speed, same month, same result: wins."
  :edge<=-15?"\u{1F9E9} Month trap twin trap \u2014 same-month trap-speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable speed this month; change the tune."
  :"\u2696\uFE0F No month-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same month, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function monthTrapTwinText(){ var t=monthTrapTwin();
 if(!t) return "SPOOL CLUB MONTH TRAP TWIN\nRepeat a trap speed the same month and your month-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MONTH TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function monthTrapTwinHTML(){ var t=monthTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus month trap twins (trap speed within 0.5 mph of an earlier pass the same month) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(1)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race month.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} MONTH TRAP TWIN</div>'+body+
 '<button type="button" id="cy-monthtraptwin-copy">COPY MONTH TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-monthtraptwin-race">\u{1F3C1} SAME MONTH, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-monthtraptwin-msg" aria-live="polite"></div>'; }
function batch2137HTML(){ return monthTrapTwinHTML(); }


/* v2138-v2149 FOURTEENTH SLIP — fourteenth pass of each race day vs every other pass */
function fourteenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<28) return null;
 var counts={},fourteenth=[],other=[],bestFourteenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===14){ fourteenth.push(r); if(!bestFourteenth||r.et<bestFourteenth.et)bestFourteenth=r; } else other.push(r); });
 if(fourteenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(fourteenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Fourteenth-slip weapon \u2014 pass fourteen of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Deep into the session, still dangerous."
  :edge<=-15?"\u{1F634} Fourteenth-slip fade \u2014 pass fourteen takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By fourteen the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No fourteenth-slip effect \u2014 fourteenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number fourteen is just another slip.";
 return {fourteenth:A,other:B,edge:edge,bestCar:bestFourteenth?bestFourteenth.car:"",verdict:verdict}; }
function fourteenthSlipText(){ var t=fourteenthSlip();
 if(!t) return "SPOOL CLUB FOURTEENTH SLIP\nRace fourteen-plus passes a day and your fourteenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FOURTEENTH SLIP\nFourteenth passes: "+Math.round(t.fourteenth.winPct)+"% wins ("+t.fourteenth.wins+" of "+t.fourteenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fourteenthSlipHTML(){ var t=fourteenthSlip(),body;
 if(!t) body='<div class="cy-note">Log twenty-eight-plus passes across days with fourteen-plus passes each \u2014 this card checks whether your fourteenth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Fourteenth passes: <b>'+Math.round(t.fourteenth.winPct)+'% wins</b> ('+t.fourteenth.wins+' of '+t.fourteenth.n+'), avg '+t.fourteenth.avgEt.toFixed(2)+'s, best '+t.fourteenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 fourteenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{1F525} FOURTEENTH SLIP</div>'+body+
 '<button type="button" id="cy-fourteenthslip-copy">COPY FOURTEENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-fourteenthslip-race">\u{1F3C1} RUN PASS FIFTEEN</button>'+
 '<div class="cy-note" id="cy-fourteenthslip-msg" aria-live="polite"></div>'; }
function batch2149HTML(){ return fourteenthSlipHTML(); }


/* v2150-v2161 YEAR TWIN — ET within 0.03s of an earlier pass the SAME year vs unmatched slips */
function yearTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function yearKeyOf(r){ return new Date(r.ts).getFullYear(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(yearKeyOf(log[j])===yearKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Year twin racer \u2014 repeating an ET the same year wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same number, same year, same result: wins."
  :edge<=-15?"\u{1F9E9} Year twin trap \u2014 same-year ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable number this year; change the tune."
  :"\u2696\uFE0F No year-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same year, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function yearTwinText(){ var t=yearTwin();
 if(!t) return "SPOOL CLUB YEAR TWIN\nRepeat an ET the same year and your year-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB YEAR TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function yearTwinHTML(){ var t=yearTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus year twins (ET within 0.03s of an earlier pass the same year) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race year.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} YEAR TWIN</div>'+body+
 '<button type="button" id="cy-yeartwin-copy">COPY YEAR TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-yeartwin-race">\u{1F3C1} SAME YEAR, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-yeartwin-msg" aria-live="polite"></div>'; }
function batch2161HTML(){ return yearTwinHTML(); }

/* v2162-v2173 FIFTEENTH SLIP — fifteenth pass of each race day vs every other pass */
function fifteenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<30) return null;
 var counts={},fifteenth=[],other=[],bestFifteenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===15){ fifteenth.push(r); if(!bestFifteenth||r.et<bestFifteenth.et)bestFifteenth=r; } else other.push(r); });
 if(fifteenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(fifteenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Fifteenth-slip weapon \u2014 pass fifteen of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Deep into the session, still dangerous."
  :edge<=-15?"\u{1F634} Fifteenth-slip fade \u2014 pass fifteen takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. By fifteen the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No fifteenth-slip effect \u2014 fifteenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number fifteen is just another slip.";
 return {fifteenth:A,other:B,edge:edge,bestCar:bestFifteenth?bestFifteenth.car:"",verdict:verdict}; }
function fifteenthSlipText(){ var t=fifteenthSlip();
 if(!t) return "SPOOL CLUB FIFTEENTH SLIP\nRace fifteen-plus passes a day and your fifteenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FIFTEENTH SLIP\nFifteenth passes: "+Math.round(t.fifteenth.winPct)+"% wins ("+t.fifteenth.wins+" of "+t.fifteenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fifteenthSlipHTML(){ var t=fifteenthSlip(),body;
 if(!t) body='<div class="cy-note">Log thirty-plus passes across days with fifteen-plus passes each \u2014 this card checks whether your fifteenth slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Fifteenth passes: <b>'+Math.round(t.fifteenth.winPct)+'% wins</b> ('+t.fifteenth.wins+' of '+t.fifteenth.n+'), avg '+t.fifteenth.avgEt.toFixed(2)+'s, best '+t.fifteenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 fifteenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{1F525} FIFTEENTH SLIP</div>'+body+
 '<button type="button" id="cy-fifteenthslip-copy">COPY FIFTEENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-fifteenthslip-race">\u{1F3C1} RUN PASS FIFTEEN</button>'+
 '<div class="cy-note" id="cy-fifteenthslip-msg" aria-live="polite"></div>'; }
function batch2173HTML(){ return fifteenthSlipHTML(); }

/* v2174-v2185 YEAR TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME year vs unmatched slips */
function yearTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function yearKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-"+d.getYear(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(yearKeyOf(log[j])===yearKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Year trap twin racer \u2014 repeating a trap speed the same year wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same speed, same year, same result: wins."
  :edge<=-15?"\u{1F9E9} Year trap twin trap \u2014 same-year trap-speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable speed this year; change the tune."
  :"\u2696\uFE0F No year-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same year, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function yearTrapTwinText(){ var t=yearTrapTwin();
 if(!t) return "SPOOL CLUB YEAR TRAP TWIN\nRepeat a trap speed the same year and your year-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB YEAR TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function yearTrapTwinHTML(){ var t=yearTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus year trap twins (trap speed within 0.5 mph of an earlier pass the same year) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(1)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race year.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} YEAR TRAP TWIN</div>'+body+
 '<button type="button" id="cy-yeartraptwin-copy">COPY YEAR TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-yeartraptwin-race">\u{1F3C1} SAME YEAR, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-yeartraptwin-msg" aria-live="polite"></div>'; }
function batch2185HTML(){ return yearTrapTwinHTML(); }

/* v2186-v2197 SIXTEENTH SLIP — sixteenth pass of each race day vs every other pass (pass log deepened 30 to 60 so this card can trigger) */
function sixteenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<32) return null;
 var counts={},sixteenth=[],other=[],bestSixteenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===16){ sixteenth.push(r); if(!bestSixteenth||r.et<bestSixteenth.et)bestSixteenth=r; } else other.push(r); });
 if(sixteenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(sixteenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Sixteenth-slip weapon \u2014 pass sixteen of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Marathon session, still sharp."
  :edge<=-15?"\u{1F634} Sixteenth-slip fade \u2014 pass sixteen takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Sixteen deep the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No sixteenth-slip effect \u2014 sixteenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number sixteen is just another slip.";
 return {sixteenth:A,other:B,edge:edge,bestCar:bestSixteenth?bestSixteenth.car:"",verdict:verdict}; }
function sixteenthSlipText(){ var t=sixteenthSlip();
 if(!t) return "SPOOL CLUB SIXTEENTH SLIP\nRace sixteen-plus passes a day and your sixteenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SIXTEENTH SLIP\nSixteenth passes: "+Math.round(t.sixteenth.winPct)+"% wins ("+t.sixteenth.wins+" of "+t.sixteenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sixteenthSlipHTML(){ var t=sixteenthSlip(),body;
 if(!t) body='<div class="cy-note">Log thirty-two-plus passes across days with sixteen-plus passes each \u2014 this card checks whether your sixteenth slip of the day is the weapon. Your pass log now keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Sixteenth passes: <b>'+Math.round(t.sixteenth.winPct)+'% wins</b> ('+t.sixteenth.wins+' of '+t.sixteenth.n+'), avg '+t.sixteenth.avgEt.toFixed(2)+'s, best '+t.sixteenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 sixteenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff5252;margin:14px 0"><div class="cy-h" style="color:#ff5252">\u{1F525} SIXTEENTH SLIP</div>'+body+
 '<button type="button" id="cy-sixteenthslip-copy">COPY SIXTEENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-sixteenthslip-race">\u{1F3C1} RUN PASS SIXTEEN</button>'+
 '<div class="cy-note" id="cy-sixteenthslip-msg" aria-live="polite"></div>'; }
function batch2197HTML(){ return sixteenthSlipHTML(); }

/* v2198-v2209 QUARTER TWIN — ET within 0.03s of an earlier pass the SAME calendar quarter vs unmatched slips */
function quarterTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function quarterKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-Q"+Math.floor(d.getMonth()/3); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(quarterKeyOf(log[j])===quarterKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Quarter twin racer \u2014 repeating an ET the same quarter wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same number, same quarter, same result: wins."
  :edge<=-15?"\u{1F9E9} Quarter twin trap \u2014 same-quarter ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable this quarter; change the tune."
  :"\u2696\uFE0F No quarter-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same quarter, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function quarterTwinText(){ var t=quarterTwin();
 if(!t) return "SPOOL CLUB QUARTER TWIN\nRepeat an ET the same quarter and your quarter-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB QUARTER TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function quarterTwinHTML(){ var t=quarterTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus quarter twins (ET within 0.03s of an earlier pass the same calendar quarter) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local calendar quarter.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} QUARTER TWIN</div>'+body+
 '<button type="button" id="cy-quartertwin-copy">COPY QUARTER TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-quartertwin-race">\u{1F3C1} SAME QUARTER, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-quartertwin-msg" aria-live="polite"></div>'; }
function batch2209HTML(){ return quarterTwinHTML(); }

/* v2210-v2221 SEVENTEENTH SLIP — seventeenth pass of each race day vs every other pass */
function seventeenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<34) return null;
 var counts={},seventeenth=[],other=[],bestSeventeenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===17){ seventeenth.push(r); if(!bestSeventeenth||r.et<bestSeventeenth.et)bestSeventeenth=r; } else other.push(r); });
 if(seventeenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(seventeenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Seventeenth-slip weapon \u2014 pass seventeen of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Deep session, still dangerous."
  :edge<=-15?"\u{1F634} Seventeenth-slip fade \u2014 pass seventeen takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Seventeen deep the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No seventeenth-slip effect \u2014 seventeenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number seventeen is just another slip.";
 return {seventeenth:A,other:B,edge:edge,bestCar:bestSeventeenth?bestSeventeenth.car:"",verdict:verdict}; }
function seventeenthSlipText(){ var t=seventeenthSlip();
 if(!t) return "SPOOL CLUB SEVENTEENTH SLIP\nRace seventeen-plus passes a day and your seventeenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SEVENTEENTH SLIP\nSeventeenth passes: "+Math.round(t.seventeenth.winPct)+"% wins ("+t.seventeenth.wins+" of "+t.seventeenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function seventeenthSlipHTML(){ var t=seventeenthSlip(),body;
 if(!t) body='<div class="cy-note">Log thirty-four-plus passes across days with seventeen-plus passes each \u2014 this card checks whether your seventeenth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Seventeenth passes: <b>'+Math.round(t.seventeenth.winPct)+'% wins</b> ('+t.seventeenth.wins+' of '+t.seventeenth.n+'), avg '+t.seventeenth.avgEt.toFixed(2)+'s, best '+t.seventeenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 seventeenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} SEVENTEENTH SLIP</div>'+body+
 '<button type="button" id="cy-seventeenthslip-copy">COPY SEVENTEENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-seventeenthslip-race">\u{1F3C1} RUN PASS SEVENTEEN</button>'+
 '<div class="cy-note" id="cy-seventeenthslip-msg" aria-live="polite"></div>'; }
function batch2221HTML(){ return seventeenthSlipHTML(); }

/* v2222-v2233 QUARTER TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME calendar quarter vs unmatched slips */
function quarterTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function quarterKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-Q"+Math.floor(d.getMonth()/3); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(quarterKeyOf(log[j])===quarterKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Quarter trap twin racer \u2014 repeating a trap speed the same quarter wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same speed, same quarter, same result: wins."
  :edge<=-15?"\u{1F9E9} Quarter trap twin trap \u2014 same-quarter trap-speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable this quarter; change the tune."
  :"\u2696\uFE0F No quarter-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same quarter, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function quarterTrapTwinText(){ var t=quarterTrapTwin();
 if(!t) return "SPOOL CLUB QUARTER TRAP TWIN\nRepeat a trap speed the same quarter and your quarter-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB QUARTER TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function quarterTrapTwinHTML(){ var t=quarterTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus quarter trap twins (trap speed within 0.5 mph of an earlier pass the same calendar quarter) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local calendar quarter.</div>';
 return '<hr style="border-color:#40c4ff;margin:14px 0"><div class="cy-h" style="color:#40c4ff">\u{1F46C} QUARTER TRAP TWIN</div>'+body+
 '<button type="button" id="cy-quartertraptwin-copy">COPY QUARTER TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-quartertraptwin-race">\u{1F3C1} SAME QUARTER, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-quartertraptwin-msg" aria-live="polite"></div>'; }
function batch2233HTML(){ return quarterTrapTwinHTML(); }

/* v2234-v2245 EIGHTEENTH SLIP — eighteenth pass of each race day vs every other pass */
function eighteenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<36) return null;
 var counts={},eighteenth=[],other=[],bestEighteenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===18){ eighteenth.push(r); if(!bestEighteenth||r.et<bestEighteenth.et)bestEighteenth=r; } else other.push(r); });
 if(eighteenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(eighteenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Eighteenth-slip weapon \u2014 pass eighteen of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Deep session, still dangerous."
  :edge<=-15?"\u{1F634} Eighteenth-slip fade \u2014 pass eighteen takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Eighteen deep the edge is gone; bank the session earlier."
  :"\u2696\uFE0F No eighteenth-slip effect \u2014 eighteenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number eighteen is just another slip.";
 return {eighteenth:A,other:B,edge:edge,bestCar:bestEighteenth?bestEighteenth.car:"",verdict:verdict}; }
function eighteenthSlipText(){ var t=eighteenthSlip();
 if(!t) return "SPOOL CLUB EIGHTEENTH SLIP\nRace eighteen-plus passes a day and your eighteenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB EIGHTEENTH SLIP\nEighteenth passes: "+Math.round(t.eighteenth.winPct)+"% wins ("+t.eighteenth.wins+" of "+t.eighteenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function eighteenthSlipHTML(){ var t=eighteenthSlip(),body;
 if(!t) body='<div class="cy-note">Log thirty-six-plus passes across days with eighteen-plus passes each \u2014 this card checks whether your eighteenth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Eighteenth passes: <b>'+Math.round(t.eighteenth.winPct)+'% wins</b> ('+t.eighteenth.wins+' of '+t.eighteenth.n+'), avg '+t.eighteenth.avgEt.toFixed(2)+'s, best '+t.eighteenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 eighteenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} EIGHTEENTH SLIP</div>'+body+
 '<button type="button" id="cy-eighteenthslip-copy">COPY EIGHTEENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-eighteenthslip-race">\u{1F3C1} RUN PASS EIGHTEEN</button>'+
 '<div class="cy-note" id="cy-eighteenthslip-msg" aria-live="polite"></div>'; }
function batch2245HTML(){ return eighteenthSlipHTML(); }

/* v2246-v2257 HALF TWIN — ET within 0.03s of an earlier pass the SAME calendar half-year vs unmatched slips */
function halfTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function halfKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-H"+Math.floor(d.getMonth()/6); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(halfKeyOf(log[j])===halfKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Half twin racer \u2014 repeating an ET the same half-year wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same number, same half-year, same result: wins."
  :edge<=-15?"\u{1F9E9} Half twin trap \u2014 same-half ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable this half-year; change the tune."
  :"\u2696\uFE0F No half-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same half, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function halfTwinText(){ var t=halfTwin();
 if(!t) return "SPOOL CLUB HALF TWIN\nRepeat an ET the same half-year and your half-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HALF TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function halfTwinHTML(){ var t=halfTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus half twins (ET within 0.03s of an earlier pass the same calendar half-year) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local calendar half-year.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} HALF TWIN</div>'+body+
 '<button type="button" id="cy-halftwin-copy">COPY HALF TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-halftwin-race">\u{1F3C1} SAME HALF-YEAR, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-halftwin-msg" aria-live="polite"></div>'; }
function batch2257HTML(){ return halfTwinHTML(); }

/* v2258-v2269 NINETEENTH SLIP — nineteenth pass of each race day vs every other pass */
function nineteenthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<38) return null;
 var counts={},nineteenth=[],other=[],bestNineteenth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===19){ nineteenth.push(r); if(!bestNineteenth||r.et<bestNineteenth.et)bestNineteenth=r; } else other.push(r); });
 if(nineteenth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(nineteenth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Nineteenth-slip weapon \u2014 pass nineteen of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Nineteen deep and still hunting."
  :edge<=-15?"\u{1F634} Nineteenth-slip fade \u2014 pass nineteen takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by nineteen; bank it earlier."
  :"\u2696\uFE0F No nineteenth-slip effect \u2014 nineteenth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number nineteen is just another slip.";
 return {nineteenth:A,other:B,edge:edge,bestCar:bestNineteenth?bestNineteenth.car:"",verdict:verdict}; }
function nineteenthSlipText(){ var t=nineteenthSlip();
 if(!t) return "SPOOL CLUB NINETEENTH SLIP\nRace nineteen-plus passes a day and your nineteenth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB NINETEENTH SLIP\nNineteenth passes: "+Math.round(t.nineteenth.winPct)+"% wins ("+t.nineteenth.wins+" of "+t.nineteenth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function nineteenthSlipHTML(){ var t=nineteenthSlip(),body;
 if(!t) body='<div class="cy-note">Log thirty-eight-plus passes across days with nineteen-plus passes each \u2014 this card checks whether your nineteenth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Nineteenth passes: <b>'+Math.round(t.nineteenth.winPct)+'% wins</b> ('+t.nineteenth.wins+' of '+t.nineteenth.n+'), avg '+t.nineteenth.avgEt.toFixed(2)+'s, best '+t.nineteenth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 nineteenth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} NINETEENTH SLIP</div>'+body+
 '<button type="button" id="cy-nineteenthslip-copy">COPY NINETEENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-nineteenthslip-race">\u{1F3C1} RUN PASS NINETEEN</button>'+
 '<div class="cy-note" id="cy-nineteenthslip-msg" aria-live="polite"></div>'; }
function batch2269HTML(){ return nineteenthSlipHTML(); }

/* v2270-v2281 HALF TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME calendar half-year vs unmatched slips */
function halfTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function halfKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-H"+Math.floor(d.getMonth()/6); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(halfKeyOf(log[j])===halfKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Half trap twin racer \u2014 repeating a trap speed the same half-year wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same speed, same half-year, same result: wins."
  :edge<=-15?"\u{1F9E9} Half trap twin trap \u2014 same-half trap repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable top end this half-year; change the tune."
  :"\u2696\uFE0F No half-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same half, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function halfTrapTwinText(){ var t=halfTrapTwin();
 if(!t) return "SPOOL CLUB HALF TRAP TWIN\nRepeat a trap speed the same half-year and your half-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HALF TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function halfTrapTwinHTML(){ var t=halfTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus half trap twins (trap speed within 0.5 mph of an earlier pass the same calendar half-year) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local calendar half-year.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} HALF TRAP TWIN</div>'+body+
 '<button type="button" id="cy-halftraptwin-copy">COPY HALF TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-halftraptwin-race">\u{1F3C1} SAME HALF-YEAR, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-halftraptwin-msg" aria-live="polite"></div>'; }
function batch2281HTML(){ return halfTrapTwinHTML(); }







/* v2282-v2293 TWENTIETH SLIP — twentieth pass of each race day vs every other pass */
function twentiethSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<40) return null;
 var counts={},twentieth=[],other=[],bestTwentieth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===20){ twentieth.push(r); if(!bestTwentieth||r.et<bestTwentieth.et)bestTwentieth=r; } else other.push(r); });
 if(twentieth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentieth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twentieth-slip weapon \u2014 pass twenty of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty deep and still hunting."
  :edge<=-15?"\u{1F634} Twentieth-slip fade \u2014 pass twenty takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty; bank it earlier."
  :"\u2696\uFE0F No twentieth-slip effect \u2014 twentieth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty is just another slip.";
 return {twentieth:A,other:B,edge:edge,bestCar:bestTwentieth?bestTwentieth.car:"",verdict:verdict}; }
function twentiethSlipText(){ var t=twentiethSlip();
 if(!t) return "SPOOL CLUB TWENTIETH SLIP\nRace twenty-plus passes a day and your twentieth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTIETH SLIP\nTwentieth passes: "+Math.round(t.twentieth.winPct)+"% wins ("+t.twentieth.wins+" of "+t.twentieth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentiethSlipHTML(){ var t=twentiethSlip(),body;
 if(!t) body='<div class="cy-note">Log forty-plus passes across days with twenty-plus passes each \u2014 this card checks whether your twentieth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twentieth passes: <b>'+Math.round(t.twentieth.winPct)+'% wins</b> ('+t.twentieth.wins+' of '+t.twentieth.n+'), avg '+t.twentieth.avgEt.toFixed(2)+'s, best '+t.twentieth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twentieth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTIETH SLIP</div>'+body+
 '<button type="button" id="cy-twentiethslip-copy">COPY TWENTIETH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentiethslip-race">\u{1F3C1} RUN PASS TWENTY</button>'+
 '<div class="cy-note" id="cy-twentiethslip-msg" aria-live="polite"></div>'; }
function batch2293HTML(){ return twentiethSlipHTML(); }

/* v2294-v2305 SEASON TWIN — ET within 0.03s of an earlier pass the SAME meteorological season vs unmatched slips */
function seasonTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function seasonKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-S"+(Math.floor(((d.getMonth()+1)%12)/3)); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(seasonKeyOf(log[j])===seasonKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Season twin racer \u2014 repeating an ET the same season wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same season, same number, same result: wins."
  :edge<=-15?"\u{1F9E9} Season twin trap \u2014 same-season repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable this season; change the tune."
  :"\u2696\uFE0F No season-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same season, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function seasonTwinText(){ var t=seasonTwin();
 if(!t) return "SPOOL CLUB SEASON TWIN\nRepeat an ET the same season and your season-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SEASON TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function seasonTwinHTML(){ var t=seasonTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus season twins (ET within 0.03s of an earlier pass the same meteorological season) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local meteorological season.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} SEASON TWIN</div>'+body+
 '<button type="button" id="cy-seasontwin-copy">COPY SEASON TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-seasontwin-race">\u{1F3C1} SAME SEASON, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-seasontwin-msg" aria-live="polite"></div>'; }
function batch2305HTML(){ return seasonTwinHTML(); }

/* v2306-v2317 TWENTY-FIRST SLIP — twenty-first pass of each race day vs every other pass */
function twentyFirstSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<42) return null;
 var counts={},twentyFirst=[],other=[],bestTwentyFirst=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===21){ twentyFirst.push(r); if(!bestTwentyFirst||r.et<bestTwentyFirst.et)bestTwentyFirst=r; } else other.push(r); });
 if(twentyFirst.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentyFirst),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-first-slip weapon \u2014 pass twenty-one of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty-one deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-first-slip fade \u2014 pass twenty-one takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-one; bank it earlier."
  :"\u2696\uFE0F No twenty-first-slip effect \u2014 twenty-first passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-one is just another slip.";
 return {twentyFirst:A,other:B,edge:edge,bestCar:bestTwentyFirst?bestTwentyFirst.car:"",verdict:verdict}; }
function twentyFirstSlipText(){ var t=twentyFirstSlip();
 if(!t) return "SPOOL CLUB TWENTY-FIRST SLIP\nRace twenty-one-plus passes a day and your twenty-first-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-FIRST SLIP\nTwenty-first passes: "+Math.round(t.twentyFirst.winPct)+"% wins ("+t.twentyFirst.wins+" of "+t.twentyFirst.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyFirstSlipHTML(){ var t=twentyFirstSlip(),body;
 if(!t) body='<div class="cy-note">Log forty-two-plus passes across days with twenty-one-plus passes each \u2014 this card checks whether your twenty-first slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-first passes: <b>'+Math.round(t.twentyFirst.winPct)+'% wins</b> ('+t.twentyFirst.wins+' of '+t.twentyFirst.n+'), avg '+t.twentyFirst.avgEt.toFixed(2)+'s, best '+t.twentyFirst.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-first-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-FIRST SLIP</div>'+body+
 '<button type="button" id="cy-twentyfirstslip-copy">COPY TWENTY-FIRST SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyfirstslip-race">\u{1F3C1} RUN PASS TWENTY-ONE</button>'+
 '<div class="cy-note" id="cy-twentyfirstslip-msg" aria-live="polite"></div>'; }
function batch2317HTML(){ return twentyFirstSlipHTML(); }

/* v2318-v2329 SEASON TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME meteorological season vs unmatched slips */
function seasonTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function seasonKeyOf(r){ var d=new Date(r.ts); return d.getFullYear()+"-S"+(Math.floor(((d.getMonth()+1)%12)/3)); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(seasonKeyOf(log[j])===seasonKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Season trap twin racer \u2014 repeating a trap speed the same season wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same season, same speed, same result: wins."
  :edge<=-15?"\u{1F9E9} Season trap twin trap \u2014 same-season speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable this season; change the tune."
  :"\u2696\uFE0F No season-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same season, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function seasonTrapTwinText(){ var t=seasonTrapTwin();
 if(!t) return "SPOOL CLUB SEASON TRAP TWIN\nRepeat a trap speed the same season and your season-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SEASON TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function seasonTrapTwinHTML(){ var t=seasonTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus season trap twins (trap speed within 0.5 mph of an earlier pass the same meteorological season) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local meteorological season.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} SEASON TRAP TWIN</div>'+body+
 '<button type="button" id="cy-seasontraptwin-copy">COPY SEASON TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-seasontraptwin-race">\u{1F3C1} SAME SEASON, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-seasontraptwin-msg" aria-live="polite"></div>'; }
function batch2329HTML(){ return seasonTrapTwinHTML(); }

/* v2330-v2341 TWENTY-SECOND SLIP — twenty-second pass of each race day vs every other pass */
function twentySecondSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<44) return null;
 var counts={},twentySecond=[],other=[],bestTwentySecond=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===22){ twentySecond.push(r); if(!bestTwentySecond||r.et<bestTwentySecond.et)bestTwentySecond=r; } else other.push(r); });
 if(twentySecond.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentySecond),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-second-slip weapon \u2014 pass twenty-two of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty-two deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-second-slip fade \u2014 pass twenty-two takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-two; bank it earlier."
  :"\u2696\uFE0F No twenty-second-slip effect \u2014 twenty-second passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-two is just another slip.";
 return {twentySecond:A,other:B,edge:edge,bestCar:bestTwentySecond?bestTwentySecond.car:"",verdict:verdict}; }
function twentySecondSlipText(){ var t=twentySecondSlip();
 if(!t) return "SPOOL CLUB TWENTY-SECOND SLIP\nRace twenty-two-plus passes a day and your twenty-second-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-SECOND SLIP\nTwenty-second passes: "+Math.round(t.twentySecond.winPct)+"% wins ("+t.twentySecond.wins+" of "+t.twentySecond.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentySecondSlipHTML(){ var t=twentySecondSlip(),body;
 if(!t) body='<div class="cy-note">Log forty-four-plus passes across days with twenty-two-plus passes each \u2014 this card checks whether your twenty-second slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-second passes: <b>'+Math.round(t.twentySecond.winPct)+'% wins</b> ('+t.twentySecond.wins+' of '+t.twentySecond.n+'), avg '+t.twentySecond.avgEt.toFixed(2)+'s, best '+t.twentySecond.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-second-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-SECOND SLIP</div>'+body+
 '<button type="button" id="cy-twentysecondslip-copy">COPY TWENTY-SECOND SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentysecondslip-race">\u{1F3C1} RUN PASS TWENTY-TWO</button>'+
 '<div class="cy-note" id="cy-twentysecondslip-msg" aria-live="polite"></div>'; }
function batch2341HTML(){ return twentySecondSlipHTML(); }

/* v2342-v2353 WEEKDAY TWIN — ET within 0.03s of an earlier pass the SAME day of week vs unmatched slips */
function weekdayTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function weekdayKeyOf(r){ return new Date(r.ts).getDay(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(weekdayKeyOf(log[j])===weekdayKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Weekday twin racer \u2014 repeating an ET the same day of week wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same weekday, same number, same result: wins."
  :edge<=-15?"\u{1F9E9} Weekday twin trap \u2014 same-weekday ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this weekday; change the tune."
  :"\u2696\uFE0F No weekday-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same weekday, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function weekdayTwinText(){ var t=weekdayTwin();
 if(!t) return "SPOOL CLUB WEEKDAY TWIN\nRepeat an ET the same day of week and your weekday-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WEEKDAY TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function weekdayTwinHTML(){ var t=weekdayTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus weekday twins (ET within 0.03s of an earlier pass the same day of week) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local day of week.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} WEEKDAY TWIN</div>'+body+
 '<button type="button" id="cy-weekdaytwin-copy">COPY WEEKDAY TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-weekdaytwin-race">\u{1F3C1} SAME WEEKDAY, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-weekdaytwin-msg" aria-live="polite"></div>'; }
function batch2353HTML(){ return weekdayTwinHTML(); }

/* v2354-v2365 TWENTY-THIRD SLIP — twenty-third pass of each race day vs every other pass */
function twentyThirdSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<46) return null;
 var counts={},twentyThird=[],other=[],bestTwentyThird=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===23){ twentyThird.push(r); if(!bestTwentyThird||r.et<bestTwentyThird.et)bestTwentyThird=r; } else other.push(r); });
 if(twentyThird.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentyThird),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-third-slip weapon \u2014 pass twenty-three of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty-three deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-third-slip fade \u2014 pass twenty-three takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-three; bank it earlier."
  :"\u2696\uFE0F No twenty-third-slip effect \u2014 twenty-third passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-three is just another slip.";
 return {twentyThird:A,other:B,edge:edge,bestCar:bestTwentyThird?bestTwentyThird.car:"",verdict:verdict}; }
function twentyThirdSlipText(){ var t=twentyThirdSlip();
 if(!t) return "SPOOL CLUB TWENTY-THIRD SLIP\nRace twenty-three-plus passes a day and your twenty-third-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-THIRD SLIP\nTwenty-third passes: "+Math.round(t.twentyThird.winPct)+"% wins ("+t.twentyThird.wins+" of "+t.twentyThird.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyThirdSlipHTML(){ var t=twentyThirdSlip(),body;
 if(!t) body='<div class="cy-note">Log forty-six-plus passes across days with twenty-three-plus passes each \u2014 this card checks whether your twenty-third slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-third passes: <b>'+Math.round(t.twentyThird.winPct)+'% wins</b> ('+t.twentyThird.wins+' of '+t.twentyThird.n+'), avg '+t.twentyThird.avgEt.toFixed(2)+'s, best '+t.twentyThird.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-third-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-THIRD SLIP</div>'+body+
 '<button type="button" id="cy-twentythirdslip-copy">COPY TWENTY-THIRD SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentythirdslip-race">\u{1F3C1} RUN PASS TWENTY-THREE</button>'+
 '<div class="cy-note" id="cy-twentythirdslip-msg" aria-live="polite"></div>'; }
function batch2365HTML(){ return twentyThirdSlipHTML(); }

/* v2366-v2377 WEEKDAY TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME day of week vs unmatched slips */
function weekdayTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function weekdayKeyOf(r){ return new Date(r.ts).getDay(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(weekdayKeyOf(log[j])===weekdayKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Weekday trap twin racer \u2014 repeating a trap speed the same day of week wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same weekday, same speed, same result: wins."
  :edge<=-15?"\u{1F9E9} Weekday trap twin trap \u2014 same-weekday speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this weekday; change the tune."
  :"\u2696\uFE0F No weekday-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same weekday, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function weekdayTrapTwinText(){ var t=weekdayTrapTwin();
 if(!t) return "SPOOL CLUB WEEKDAY TRAP TWIN\nRepeat a trap speed the same day of week and your weekday-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB WEEKDAY TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function weekdayTrapTwinHTML(){ var t=weekdayTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus weekday trap twins (trap speed within 0.5 mph of an earlier pass the same day of week) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local day of week.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} WEEKDAY TRAP TWIN</div>'+body+
 '<button type="button" id="cy-weekdaytraptwin-copy">COPY WEEKDAY TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-weekdaytraptwin-race">\u{1F3C1} SAME WEEKDAY, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-weekdaytraptwin-msg" aria-live="polite"></div>'; }
function batch2377HTML(){ return weekdayTrapTwinHTML(); }

/* v2378-v2389 TWENTY-FOURTH SLIP — twenty-fourth pass of each race day vs every other pass */
function twentyFourthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<48) return null;
 var counts={},twentyFourth=[],other=[],bestTwentyFourth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===24){ twentyFourth.push(r); if(!bestTwentyFourth||r.et<bestTwentyFourth.et)bestTwentyFourth=r; } else other.push(r); });
 if(twentyFourth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentyFourth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-fourth-slip weapon \u2014 pass twenty-four of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Two dozen deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-fourth-slip fade \u2014 pass twenty-four takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-four; bank it earlier."
  :"\u2696\uFE0F No twenty-fourth-slip effect \u2014 twenty-fourth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-four is just another slip.";
 return {twentyFourth:A,other:B,edge:edge,bestCar:bestTwentyFourth?bestTwentyFourth.car:"",verdict:verdict}; }
function twentyFourthSlipText(){ var t=twentyFourthSlip();
 if(!t) return "SPOOL CLUB TWENTY-FOURTH SLIP\nRace twenty-four-plus passes a day and your twenty-fourth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-FOURTH SLIP\nTwenty-fourth passes: "+Math.round(t.twentyFourth.winPct)+"% wins ("+t.twentyFourth.wins+" of "+t.twentyFourth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyFourthSlipHTML(){ var t=twentyFourthSlip(),body;
 if(!t) body='<div class="cy-note">Log forty-eight-plus passes across days with twenty-four-plus passes each \u2014 this card checks whether your twenty-fourth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-fourth passes: <b>'+Math.round(t.twentyFourth.winPct)+'% wins</b> ('+t.twentyFourth.wins+' of '+t.twentyFourth.n+'), avg '+t.twentyFourth.avgEt.toFixed(2)+'s, best '+t.twentyFourth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-fourth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-FOURTH SLIP</div>'+body+
 '<button type="button" id="cy-twentyfourthslip-copy">COPY TWENTY-FOURTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyfourthslip-race">\u{1F3C1} RUN PASS TWENTY-FOUR</button>'+
 '<div class="cy-note" id="cy-twentyfourthslip-msg" aria-live="polite"></div>'; }
function batch2389HTML(){ return twentyFourthSlipHTML(); }

/* v2390-v2401 HOUR TWIN — ET within 0.03s of an earlier pass the SAME hour of day vs unmatched slips */
function hourTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function hourKeyOf(r){ return new Date(r.ts).getHours(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(hourKeyOf(log[j])===hourKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Hour twin racer \u2014 repeating an ET the same hour of day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same hour, same number, same result: wins."
  :edge<=-15?"\u{1F9E9} Hour twin trap \u2014 same-hour ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable at this hour; change the tune."
  :"\u2696\uFE0F No hour-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same hour, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function hourTwinText(){ var t=hourTwin();
 if(!t) return "SPOOL CLUB HOUR TWIN\nRepeat an ET the same hour of day and your hour-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HOUR TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function hourTwinHTML(){ var t=hourTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus hour twins (ET within 0.03s of an earlier pass the same hour of day) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local hour of day.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} HOUR TWIN</div>'+body+
 '<button type="button" id="cy-hourtwin-copy">COPY HOUR TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-hourtwin-race">\u{1F3C1} SAME HOUR, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-hourtwin-msg" aria-live="polite"></div>'; }
function batch2401HTML(){ return hourTwinHTML(); }

/* v2402-v2413 TWENTY-FIFTH SLIP — twenty-fifth pass of each race day vs every other pass */
function twentyFifthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<50) return null;
 var counts={},twentyFifth=[],other=[],bestTwentyFifth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===25){ twentyFifth.push(r); if(!bestTwentyFifth||r.et<bestTwentyFifth.et)bestTwentyFifth=r; } else other.push(r); });
 if(twentyFifth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentyFifth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-fifth-slip weapon \u2014 pass twenty-five of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. A quarter-century of passes and still hunting."
  :edge<=-15?"\u{1F634} Twenty-fifth-slip fade \u2014 pass twenty-five takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-five; bank it earlier."
  :"\u2696\uFE0F No twenty-fifth-slip effect \u2014 twenty-fifth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-five is just another slip.";
 return {twentyFifth:A,other:B,edge:edge,bestCar:bestTwentyFifth?bestTwentyFifth.car:"",verdict:verdict}; }
function twentyFifthSlipText(){ var t=twentyFifthSlip();
 if(!t) return "SPOOL CLUB TWENTY-FIFTH SLIP\nRace twenty-five-plus passes a day and your twenty-fifth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-FIFTH SLIP\nTwenty-fifth passes: "+Math.round(t.twentyFifth.winPct)+"% wins ("+t.twentyFifth.wins+" of "+t.twentyFifth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyFifthSlipHTML(){ var t=twentyFifthSlip(),body;
 if(!t) body='<div class="cy-note">Log fifty-plus passes across days with twenty-five-plus passes each \u2014 this card checks whether your twenty-fifth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-fifth passes: <b>'+Math.round(t.twentyFifth.winPct)+'% wins</b> ('+t.twentyFifth.wins+' of '+t.twentyFifth.n+'), avg '+t.twentyFifth.avgEt.toFixed(2)+'s, best '+t.twentyFifth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-fifth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-FIFTH SLIP</div>'+body+
 '<button type="button" id="cy-twentyfifthslip-copy">COPY TWENTY-FIFTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyfifthslip-race">\u{1F3C1} RUN PASS TWENTY-FIVE</button>'+
 '<div class="cy-note" id="cy-twentyfifthslip-msg" aria-live="polite"></div>'; }
function batch2413HTML(){ return twentyFifthSlipHTML(); }

/* v2414-v2425 HOUR TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME hour of day vs unmatched slips */
function hourTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function hourKeyOf(r){ return new Date(r.ts).getHours(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(hourKeyOf(log[j])===hourKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Hour trap twin racer \u2014 repeating a trap speed the same hour of day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same hour, same speed, same result: wins."
  :edge<=-15?"\u{1F9E9} Hour trap twin trap \u2014 same-hour speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable at this hour; change the tune."
  :"\u2696\uFE0F No hour-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same hour, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function hourTrapTwinText(){ var t=hourTrapTwin();
 if(!t) return "SPOOL CLUB HOUR TRAP TWIN\nRepeat a trap speed the same hour of day and your hour-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HOUR TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function hourTrapTwinHTML(){ var t=hourTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus hour trap twins (trap speed within 0.5 mph of an earlier pass the same hour of day) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local hour of day.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} HOUR TRAP TWIN</div>'+body+
 '<button type="button" id="cy-hourtraptwin-copy">COPY HOUR TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-hourtraptwin-race">\u{1F3C1} SAME HOUR, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-hourtraptwin-msg" aria-live="polite"></div>'; }
function batch2425HTML(){ return hourTrapTwinHTML(); }

/* v2426-v2437 TWENTY-SIXTH SLIP — twenty-sixth pass of each race day vs every other pass */
function twentySixthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<52) return null;
 var counts={},twentySixth=[],other=[],bestTwentySixth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===26){ twentySixth.push(r); if(!bestTwentySixth||r.et<bestTwentySixth.et)bestTwentySixth=r; } else other.push(r); });
 if(twentySixth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentySixth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-sixth-slip weapon \u2014 pass twenty-six of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty-six deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-sixth-slip fade \u2014 pass twenty-six takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-six; bank it earlier."
  :"\u2696\uFE0F No twenty-sixth-slip effect \u2014 twenty-sixth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-six is just another slip.";
 return {twentySixth:A,other:B,edge:edge,bestCar:bestTwentySixth?bestTwentySixth.car:"",verdict:verdict}; }
function twentySixthSlipText(){ var t=twentySixthSlip();
 if(!t) return "SPOOL CLUB TWENTY-SIXTH SLIP\nRace twenty-six-plus passes a day and your twenty-sixth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-SIXTH SLIP\nTwenty-sixth passes: "+Math.round(t.twentySixth.winPct)+"% wins ("+t.twentySixth.wins+" of "+t.twentySixth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentySixthSlipHTML(){ var t=twentySixthSlip(),body;
 if(!t) body='<div class="cy-note">Log fifty-two-plus passes across days with twenty-six-plus passes each \u2014 this card checks whether your twenty-sixth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-sixth passes: <b>'+Math.round(t.twentySixth.winPct)+'% wins</b> ('+t.twentySixth.wins+' of '+t.twentySixth.n+'), avg '+t.twentySixth.avgEt.toFixed(2)+'s, best '+t.twentySixth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-sixth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-SIXTH SLIP</div>'+body+
 '<button type="button" id="cy-twentysixthslip-copy">COPY TWENTY-SIXTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentysixthslip-race">\u{1F3C1} RUN PASS TWENTY-SIX</button>'+
 '<div class="cy-note" id="cy-twentysixthslip-msg" aria-live="polite"></div>'; }
function batch2437HTML(){ return twentySixthSlipHTML(); }

/* v2438-v2449 MINUTE TWIN — ET within 0.03s of an earlier pass the SAME minute of the hour vs unmatched slips */
function minuteTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function minuteKeyOf(r){ return new Date(r.ts).getMinutes(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(minuteKeyOf(log[j])===minuteKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Minute twin racer \u2014 repeating an ET the same minute of the hour wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same minute, same number, same result: wins."
  :edge<=-15?"\u{1F9E9} Minute twin trap \u2014 same-minute ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this minute; change the tune."
  :"\u2696\uFE0F No minute-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same minute, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function minuteTwinText(){ var t=minuteTwin();
 if(!t) return "SPOOL CLUB MINUTE TWIN\nRepeat an ET the same minute of the hour and your minute-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MINUTE TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function minuteTwinHTML(){ var t=minuteTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus minute twins (ET within 0.03s of an earlier pass the same minute of the hour) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local minute of the hour.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} MINUTE TWIN</div>'+body+
 '<button type="button" id="cy-minutetwin-copy">COPY MINUTE TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-minutetwin-race">\u{1F3C1} SAME MINUTE, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-minutetwin-msg" aria-live="polite"></div>'; }
function batch2449HTML(){ return minuteTwinHTML(); }

/* v2450-v2461 TWENTY-SEVENTH SLIP — twenty-seventh pass of each race day vs every other pass */
function twentySeventhSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<54) return null;
 var counts={},twentySeventh=[],other=[],bestTwentySeventh=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===27){ twentySeventh.push(r); if(!bestTwentySeventh||r.et<bestTwentySeventh.et)bestTwentySeventh=r; } else other.push(r); });
 if(twentySeventh.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentySeventh),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-seventh-slip weapon \u2014 pass twenty-seven of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty-seven deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-seventh-slip fade \u2014 pass twenty-seven takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-seven; bank it earlier."
  :"\u2696\uFE0F No twenty-seventh-slip effect \u2014 twenty-seventh passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-seven is just another slip.";
 return {twentySeventh:A,other:B,edge:edge,bestCar:bestTwentySeventh?bestTwentySeventh.car:"",verdict:verdict}; }
function twentySeventhSlipText(){ var t=twentySeventhSlip();
 if(!t) return "SPOOL CLUB TWENTY-SEVENTH SLIP\nRace twenty-seven-plus passes a day and your twenty-seventh-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-SEVENTH SLIP\nTwenty-seventh passes: "+Math.round(t.twentySeventh.winPct)+"% wins ("+t.twentySeventh.wins+" of "+t.twentySeventh.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentySeventhSlipHTML(){ var t=twentySeventhSlip(),body;
 if(!t) body='<div class="cy-note">Log fifty-four-plus passes across days with twenty-seven-plus passes each \u2014 this card checks whether your twenty-seventh slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-seventh passes: <b>'+Math.round(t.twentySeventh.winPct)+'% wins</b> ('+t.twentySeventh.wins+' of '+t.twentySeventh.n+'), avg '+t.twentySeventh.avgEt.toFixed(2)+'s, best '+t.twentySeventh.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-seventh-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-SEVENTH SLIP</div>'+body+
 '<button type="button" id="cy-twentyseventhslip-copy">COPY TWENTY-SEVENTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyseventhslip-race">\u{1F3C1} RUN PASS TWENTY-SEVEN</button>'+
 '<div class="cy-note" id="cy-twentyseventhslip-msg" aria-live="polite"></div>'; }
function batch2461HTML(){ return twentySeventhSlipHTML(); }

/* v2462-v2473 MINUTE TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME minute of the hour vs unmatched slips */
function minuteTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function minuteKeyOf(r){ return new Date(r.ts).getMinutes(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(minuteKeyOf(log[j])===minuteKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Minute trap twin racer \u2014 repeating a trap speed the same minute of the hour wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same minute, same speed, same result: wins."
  :edge<=-15?"\u{1F9E9} Minute trap twin trap \u2014 same-minute trap-speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this minute; change the tune."
  :"\u2696\uFE0F No minute-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same minute, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function minuteTrapTwinText(){ var t=minuteTrapTwin();
 if(!t) return "SPOOL CLUB MINUTE TRAP TWIN\nRepeat a trap speed the same minute of the hour and your minute-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB MINUTE TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function minuteTrapTwinHTML(){ var t=minuteTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus minute trap twins (trap speed within 0.5 mph of an earlier pass the same minute of the hour) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(1)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local minute of the hour.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} MINUTE TRAP TWIN</div>'+body+
 '<button type="button" id="cy-minutetraptwin-copy">COPY MINUTE TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-minutetraptwin-race">\u{1F3C1} SAME MINUTE, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-minutetraptwin-msg" aria-live="polite"></div>'; }
function batch2473HTML(){ return minuteTrapTwinHTML(); }

/* v2474-v2485 TWENTY-EIGHTH SLIP — twenty-eight pass of each race day vs every other pass */
function twentyEighthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<56) return null;
 var counts={},twentyEighth=[],other=[],bestTwentyEighth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===28){ twentyEighth.push(r); if(!bestTwentyEighth||r.et<bestTwentyEighth.et)bestTwentyEighth=r; } else other.push(r); });
 if(twentyEighth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentyEighth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-eighth-slip weapon \u2014 pass twenty-eight of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty-seven deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-eighth-slip fade \u2014 pass twenty-eight takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-eight; bank it earlier."
  :"\u2696\uFE0F No twenty-eight-slip effect \u2014 twenty-eight passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-eight is just another slip.";
 return {twentyEighth:A,other:B,edge:edge,bestCar:bestTwentyEighth?bestTwentyEighth.car:"",verdict:verdict}; }
function twentyEighthSlipText(){ var t=twentyEighthSlip();
 if(!t) return "SPOOL CLUB TWENTY-EIGHTH SLIP\nRace twenty-eight-plus passes a day and your twenty-eight-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-EIGHTH SLIP\nTwenty-eighth passes: "+Math.round(t.twentyEighth.winPct)+"% wins ("+t.twentyEighth.wins+" of "+t.twentyEighth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyEighthSlipHTML(){ var t=twentyEighthSlip(),body;
 if(!t) body='<div class="cy-note">Log fifty-six-plus passes across days with twenty-eight-plus passes each \u2014 this card checks whether your twenty-eight slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-eighth passes: <b>'+Math.round(t.twentyEighth.winPct)+'% wins</b> ('+t.twentyEighth.wins+' of '+t.twentyEighth.n+'), avg '+t.twentyEighth.avgEt.toFixed(2)+'s, best '+t.twentyEighth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-eight-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-EIGHTH SLIP</div>'+body+
 '<button type="button" id="cy-twentyeighthslip-copy">COPY TWENTY-EIGHTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyeighthslip-race">\u{1F3C1} RUN PASS TWENTY-EIGHT</button>'+
 '<div class="cy-note" id="cy-twentyeighthslip-msg" aria-live="polite"></div>'; }
function batch2485HTML(){ return twentyEighthSlipHTML(); }

/* v2486-v2497 SECOND TWIN — ET within 0.03s of an earlier pass the SAME minute of the hour vs unmatched slips */
function secondTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function secondKeyOf(r){ return new Date(r.ts).getSeconds(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(secondKeyOf(log[j])===secondKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Second twin racer \u2014 repeating an ET the same second of the minute wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same second, same number, same result: wins."
  :edge<=-15?"\u{1F9E9} Second twin trap \u2014 same-second ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this second; change the tune."
  :"\u2696\uFE0F No second-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same second, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function secondTwinText(){ var t=secondTwin();
 if(!t) return "SPOOL CLUB SECOND TWIN\nRepeat an ET the same second of the minute and your second-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SECOND TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function secondTwinHTML(){ var t=secondTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus second twins (ET within 0.03s of an earlier pass the same second of the minute) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local second of the minute.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} SECOND TWIN</div>'+body+
 '<button type="button" id="cy-secondtwin-copy">COPY SECOND TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-secondtwin-race">\u{1F3C1} SAME SECOND, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-secondtwin-msg" aria-live="polite"></div>'; }
function batch2497HTML(){ return secondTwinHTML(); }

/* v2498-v2509 TWENTY-NINTH SLIP — twenty-nine pass of each race day vs every other pass */
function twentyNinthSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<58) return null;
 var counts={},twentyNinth=[],other=[],bestTwentyEighth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===29){ twentyNinth.push(r); if(!bestTwentyEighth||r.et<bestTwentyEighth.et)bestTwentyEighth=r; } else other.push(r); });
 if(twentyNinth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twentyNinth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-ninth-slip weapon \u2014 pass twenty-nine of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Twenty-eight deep and still hunting."
  :edge<=-15?"\u{1F634} Twenty-ninth-slip fade \u2014 pass twenty-nine takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by twenty-nine; bank it earlier."
  :"\u2696\uFE0F No twenty-nine-slip effect \u2014 twenty-nine passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number twenty-nine is just another slip.";
 return {twentyNinth:A,other:B,edge:edge,bestCar:bestTwentyEighth?bestTwentyEighth.car:"",verdict:verdict}; }
function twentyNinthSlipText(){ var t=twentyNinthSlip();
 if(!t) return "SPOOL CLUB TWENTY-NINTH SLIP\nRace twenty-nine-plus passes a day and your twenty-nine-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-NINTH SLIP\nTwenty-ninth passes: "+Math.round(t.twentyNinth.winPct)+"% wins ("+t.twentyNinth.wins+" of "+t.twentyNinth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyNinthSlipHTML(){ var t=twentyNinthSlip(),body;
 if(!t) body='<div class="cy-note">Log fifty-eight-plus passes across days with twenty-nine-plus passes each \u2014 this card checks whether your twenty-nine slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Twenty-ninth passes: <b>'+Math.round(t.twentyNinth.winPct)+'% wins</b> ('+t.twentyNinth.wins+' of '+t.twentyNinth.n+'), avg '+t.twentyNinth.avgEt.toFixed(2)+'s, best '+t.twentyNinth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-nine-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} TWENTY-NINTH SLIP</div>'+body+
 '<button type="button" id="cy-twentyninthslip-copy">COPY TWENTY-NINTH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyninthslip-race">\u{1F3C1} RUN PASS TWENTY-NINE</button>'+
 '<div class="cy-note" id="cy-twentyninthslip-msg" aria-live="polite"></div>'; }
function batch2509HTML(){ return twentyNinthSlipHTML(); }

/* v2510-v2521 SECOND TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME second of the minute vs unmatched slips */
function secondTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function secondKeyOf(r){ return new Date(r.ts).getSeconds(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(secondKeyOf(log[j])===secondKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Second trap twin racer \u2014 repeating a trap speed the same second of the minute wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same second, same speed, same result: wins."
  :edge<=-15?"\u{1F9E9} Second trap twin trap \u2014 same-second trap-speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this second; change the tune."
  :"\u2696\uFE0F No second-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same second, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function secondTrapTwinText(){ var t=secondTrapTwin();
 if(!t) return "SPOOL CLUB SECOND TRAP TWIN\nRepeat a trap speed the same second of the minute and your second-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SECOND TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function secondTrapTwinHTML(){ var t=secondTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus second trap twins (trap speed within 0.5 mph of an earlier pass the same second of the minute) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(1)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local second of the minute.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} SECOND TRAP TWIN</div>'+body+
 '<button type="button" id="cy-secondtraptwin-copy">COPY SECOND TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-secondtraptwin-race">\u{1F3C1} SAME SECOND, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-secondtraptwin-msg" aria-live="polite"></div>'; }
function batch2521HTML(){ return secondTrapTwinHTML(); }

/* v2522-v2533 THIRTIETH SLIP — thirtieth pass of each race day vs every other pass */
function thirtiethSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<60) return null;
 var counts={},thirtieth=[],other=[],bestThirtieth=null;
 log.forEach(function(r){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1;
  if(counts[k]===30){ thirtieth.push(r); if(!bestThirtieth||r.et<bestThirtieth.et)bestThirtieth=r; } else other.push(r); });
 if(thirtieth.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(thirtieth),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Thirtieth-slip weapon \u2014 pass thirty of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Thirty deep and still hunting."
  :edge<=-15?"\u{1F634} Thirtieth-slip fade \u2014 pass thirty takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The session is spent by thirty; bank it earlier."
  :"\u2696\uFE0F No thirtieth-slip effect \u2014 thirtieth passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. Pass number thirty is just another slip.";
 return {thirtieth:A,other:B,edge:edge,bestCar:bestThirtieth?bestThirtieth.car:"",verdict:verdict}; }
function thirtiethSlipText(){ var t=thirtiethSlip();
 if(!t) return "SPOOL CLUB THIRTIETH SLIP\nRace thirty-plus passes a day and your thirtieth-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRTIETH SLIP\nThirtieth passes: "+Math.round(t.thirtieth.winPct)+"% wins ("+t.thirtieth.wins+" of "+t.thirtieth.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirtiethSlipHTML(){ var t=thirtiethSlip(),body;
 if(!t) body='<div class="cy-note">Log sixty passes across days with thirty-plus passes each \u2014 this card checks whether your thirtieth slip of the day is the weapon. Your pass log keeps the last 120 passes.</div>';
 else body='<div class="cy-note">\u{1F525} Thirtieth passes: <b>'+Math.round(t.thirtieth.winPct)+'% wins</b> ('+t.thirtieth.wins+' of '+t.thirtieth.n+'), avg '+t.thirtieth.avgEt.toFixed(2)+'s, best '+t.thirtieth.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 thirtieth-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff7043;margin:14px 0"><div class="cy-h" style="color:#ff7043">\u{1F525} THIRTIETH SLIP</div>'+body+
 '<button type="button" id="cy-thirtiethslip-copy">COPY THIRTIETH SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirtiethslip-race">\u{1F3C1} RUN PASS THIRTY</button>'+
 '<div class="cy-note" id="cy-thirtiethslip-msg" aria-live="polite"></div>'; }
function batch2533HTML(){ return thirtiethSlipHTML(); }

/* v2534-v2545 DATE TWIN — ET within 0.03s of an earlier pass the SAME day of the month vs unmatched slips */
function dateTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function dateKeyOf(r){ return new Date(r.ts).getDate(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(dateKeyOf(log[j])===dateKeyOf(r)&&Math.abs(log[j].et-r.et)<=0.03){ var d=Math.abs(log[j].et-r.et); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Date twin racer \u2014 repeating an ET the same day of the month wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same date, same number, same result: wins."
  :edge<=-15?"\u{1F9E9} Date twin trap \u2014 same-date ET repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this date; change the tune."
  :"\u2696\uFE0F No date-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same date, same number, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function dateTwinText(){ var t=dateTwin();
 if(!t) return "SPOOL CLUB DATE TWIN\nRepeat an ET the same day of the month and your date-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DATE TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function dateTwinHTML(){ var t=dateTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus date twins (ET within 0.03s of an earlier pass the same day of the month) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(3)+'s':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local day of the month.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} DATE TWIN</div>'+body+
 '<button type="button" id="cy-datetwin-copy">COPY DATE TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-datetwin-race">\u{1F3C1} SAME DATE, SAME NUMBER</button>'+
 '<div class="cy-note" id="cy-datetwin-msg" aria-live="polite"></div>'; }
function batch2545HTML(){ return dateTwinHTML(); }

/* v2546-v2557 FINAL SLIP — last pass of each race day vs every other pass */
function finalSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var counts={},lastIdx={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1; lastIdx[k]=i; });
 var fin=[],other=[],bestFinal=null;
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate();
  if(counts[k]>=2&&lastIdx[k]===i){ fin.push(r); if(!bestFinal||r.et<bestFinal.et)bestFinal=r; } else other.push(r); });
 if(fin.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(fin),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F3C1} Final-slip closer \u2014 the last pass of your day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. You finish days like a bracket final."
  :edge<=-15?"\u{1F634} Final-slip fade \u2014 the last pass of the day takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The day ends tired; bank the win earlier."
  :"\u2696\uFE0F No final-slip effect \u2014 closing passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. The last slip is just another slip.";
 return {fin:A,other:B,edge:edge,bestCar:bestFinal?bestFinal.car:"",verdict:verdict}; }
function finalSlipText(){ var t=finalSlip();
 if(!t) return "SPOOL CLUB FINAL SLIP\nRace a few full days and your final-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FINAL SLIP\nFinal passes: "+Math.round(t.fin.winPct)+"% wins ("+t.fin.wins+" of "+t.fin.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function finalSlipHTML(){ var t=finalSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across days with two-plus passes each \u2014 this card checks whether your final slip of the day is the closer.</div>';
 else body='<div class="cy-note">\u{1F3C1} Final passes: <b>'+Math.round(t.fin.winPct)+'% wins</b> ('+t.fin.wins+' of '+t.fin.n+'), avg '+t.fin.avgEt.toFixed(2)+'s, best '+t.fin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F4C4} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 final-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffd54f;margin:14px 0"><div class="cy-h" style="color:#ffd54f">\u{1F3C1} FINAL SLIP</div>'+body+
 '<button type="button" id="cy-finalslip-copy">COPY FINAL SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-finalslip-race">\u{1F3C1} CLOSE THE DAY STRONG</button>'+
 '<div class="cy-note" id="cy-finalslip-msg" aria-live="polite"></div>'; }
function batch2557HTML(){ return finalSlipHTML(); }

/* v2558-v2569 DATE TRAP TWIN — trap speed within 0.5 mph of an earlier pass the SAME day of the month vs unmatched slips */
function dateTrapTwin(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&isFinite(r.mph)&&r.mph>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 function dateKeyOf(r){ return new Date(r.ts).getDate(); }
 var twin=[],plain=[],bestTwin=null,closest=null;
 log.forEach(function(r,i){ var hit=null;
  for(var j=0;j<i;j++){ if(dateKeyOf(log[j])===dateKeyOf(r)&&Math.abs(log[j].mph-r.mph)<=0.5){ var d=Math.abs(log[j].mph-r.mph); if(hit==null||d<hit)hit=d; } }
  if(hit!=null){ twin.push(r); if(closest==null||hit<closest)closest=hit; if(!bestTwin||r.et<bestTwin.et)bestTwin=r; } else plain.push(r); });
 if(twin.length<2||plain.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(twin),B=side(plain),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F46C} Date trap twin racer \u2014 repeating a trap speed the same day of the month wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Same date, same speed, same result: wins."
  :edge<=-15?"\u{1F9E9} Date trap twin trap \u2014 same-date speed repeats take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% unmatched. Predictable on this date; change the tune."
  :"\u2696\uFE0F No date-trap-twin effect \u2014 twin passes win "+Math.round(A.winPct)+"%, unmatched "+Math.round(B.winPct)+"%. Same date, same speed, no curse either way.";
 return {twin:A,plain:B,edge:edge,closest:closest,bestCar:bestTwin?bestTwin.car:"",verdict:verdict}; }
function dateTrapTwinText(){ var t=dateTrapTwin();
 if(!t) return "SPOOL CLUB DATE TRAP TWIN\nRepeat a trap speed the same day of the month and your date-trap-twin record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DATE TRAP TWIN\nTwin passes: "+Math.round(t.twin.winPct)+"% wins ("+t.twin.wins+" of "+t.twin.n+") \u00B7 unmatched: "+Math.round(t.plain.winPct)+"% ("+t.plain.wins+" of "+t.plain.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function dateTrapTwinHTML(){ var t=dateTrapTwin(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes including two-plus date trap twins (trap speed within 0.5 mph of an earlier pass the same day of the month) \u2014 this card checks whether the twin wins.</div>';
 else body='<div class="cy-note">\u{1F46C} Twin passes: <b>'+Math.round(t.twin.winPct)+'% wins</b> ('+t.twin.wins+' of '+t.twin.n+'), avg '+t.twin.avgEt.toFixed(2)+'s, best '+t.twin.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+(t.closest!=null?', closest twin '+t.closest.toFixed(2)+' mph':'')+'.</div>'+
  '<div class="cy-note">\u{1F3AF} Unmatched: <b>'+Math.round(t.plain.winPct)+'% wins</b> ('+t.plain.wins+' of '+t.plain.n+'), avg '+t.plain.avgEt.toFixed(2)+'s \u00B7 twin edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local day of the month.</div>';
 return '<hr style="border-color:#69f0ae;margin:14px 0"><div class="cy-h" style="color:#69f0ae">\u{1F46C} DATE TRAP TWIN</div>'+body+
 '<button type="button" id="cy-datetraptwin-copy">COPY DATE TRAP TWIN</button>'+
 '<button type="button" class="cy-go" id="cy-datetraptwin-race">\u{1F3C1} SAME DATE, SAME SPEED</button>'+
 '<div class="cy-note" id="cy-datetraptwin-msg" aria-live="polite"></div>'; }
function batch2569HTML(){ return dateTrapTwinHTML(); }

/* v2570-v2581 PENULTIMATE SLIP — second-to-last pass of each race day vs every other pass */
function penultimateSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var counts={},lastIdx={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); counts[k]=(counts[k]||0)+1; lastIdx[k]=i; });
 var pen=[],other=[],bestPen=null;
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate();
  if(counts[k]>=3&&lastIdx[k]-1===i){ pen.push(r); if(!bestPen||r.et<bestPen.et)bestPen=r; } else other.push(r); });
 if(pen.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(pen),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Penultimate-slip weapon \u2014 your second-to-last pass of the day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The setup pass is the money pass."
  :edge<=-15?"\u{1F634} Penultimate-slip fade \u2014 the second-to-last pass takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. You check out one pass early."
  :"\u2696\uFE0F No penultimate-slip effect \u2014 second-to-last passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No warm-down curse either way.";
 return {pen:A,other:B,edge:edge,bestCar:bestPen?bestPen.car:"",verdict:verdict}; }
function penultimateSlipText(){ var t=penultimateSlip();
 if(!t) return "SPOOL CLUB PENULTIMATE SLIP\nRace a few full days and your penultimate-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PENULTIMATE SLIP\nPenultimate passes: "+Math.round(t.pen.winPct)+"% wins ("+t.pen.wins+" of "+t.pen.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function penultimateSlipHTML(){ var t=penultimateSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across days with three-plus passes each \u2014 this card checks whether your second-to-last slip of the day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F525} Penultimate passes: <b>'+Math.round(t.pen.winPct)+'% wins</b> ('+t.pen.wins+' of '+t.pen.n+'), avg '+t.pen.avgEt.toFixed(2)+'s, best '+t.pen.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 penultimate-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ff8a65;margin:14px 0"><div class="cy-h" style="color:#ff8a65">\u{1F525} PENULTIMATE SLIP</div>'+body+
 '<button type="button" id="cy-penultimateslip-copy">COPY PENULTIMATE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-penultimateslip-race">\u{1F3C1} ONE MORE AFTER THIS</button>'+
 '<div class="cy-note" id="cy-penultimateslip-msg" aria-live="polite"></div>'; }
function batch2581HTML(){ return penultimateSlipHTML(); }

/* v2582-v2593 ANCHOR SLIP — middle pass of each race day vs every other pass */
function anchorSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mid={}; Object.keys(days).forEach(function(k){ var a=days[k]; if(a.length>=3) mid[a[Math.floor((a.length-1)/2)]]=1; });
 var anc=[],other=[],bestAnc=null;
 log.forEach(function(r,i){ if(mid[i]){ anc.push(r); if(!bestAnc||r.et<bestAnc.et)bestAnc=r; } else other.push(r); });
 if(anc.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(anc),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u2693 Anchor-slip racer \u2014 the middle pass of your day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. Mid-session is your sweet spot."
  :edge<=-15?"\u{1F634} Anchor-slip slump \u2014 the middle pass takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"% for the rest. The day sags in the middle; reset the tune."
  :"\u2696\uFE0F No anchor-slip effect \u2014 middle passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. The anchor holds steady either way.";
 return {anc:A,other:B,edge:edge,bestCar:bestAnc?bestAnc.car:"",verdict:verdict}; }
function anchorSlipText(){ var t=anchorSlip();
 if(!t) return "SPOOL CLUB ANCHOR SLIP\nRace a few full days and your anchor-slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB ANCHOR SLIP\nAnchor passes: "+Math.round(t.anc.winPct)+"% wins ("+t.anc.wins+" of "+t.anc.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function anchorSlipHTML(){ var t=anchorSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across days with three-plus passes each \u2014 this card checks whether the middle slip of your day is the anchor.</div>';
 else body='<div class="cy-note">\u2693 Anchor passes: <b>'+Math.round(t.anc.winPct)+'% wins</b> ('+t.anc.wins+' of '+t.anc.n+'), avg '+t.anc.avgEt.toFixed(2)+'s, best '+t.anc.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 anchor-slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#80cbc4;margin:14px 0"><div class="cy-h" style="color:#80cbc4">\u2693 ANCHOR SLIP</div>'+body+
 '<button type="button" id="cy-anchorslip-copy">COPY ANCHOR SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-anchorslip-race">\u{1F3C1} HOLD THE MIDDLE</button>'+
 '<div class="cy-note" id="cy-anchorslip-msg" aria-live="polite"></div>'; }
function batch2593HTML(){ return anchorSlipHTML(); }


/* v2594-v2605 QUARTER SLIP — quarter-mark pass of each race day vs every other pass */
function quarterSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; if(a.length>=4) mark[a[Math.round((a.length-1)*0.25)]]=1; });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F4CD} Quarter-slip weapon \u2014 the quarter-mark pass of your day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. You find the groove early and cash it."
  :edge<=-15?"\u{1F634} Quarter-slip fade \u2014 the quarter-mark pass takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. The day starts slow; warm the tires before it counts."
  :"\u2696\uFE0F No quarter-slip effect \u2014 quarter-mark passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No early-groove edge either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function quarterSlipText(){ var t=quarterSlip();
 if(!t) return "SPOOL CLUB QUARTER SLIP\nRace a few full days and your quarter slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB QUARTER SLIP\nQuarter-mark passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function quarterSlipHTML(){ var t=quarterSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across days with four-plus passes each \u2014 this card checks whether the quarter-mark slip of your day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F4CD} Quarter-mark passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 quarter slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#4fc3f7;margin:14px 0"><div class="cy-h" style="color:#4fc3f7">\u{1F4CD} QUARTER SLIP</div>'+body+
 '<button type="button" id="cy-quarterslip-copy">COPY QUARTER SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-quarterslip-race">\u{1F3C1} HIT THE QUARTER MARK</button>'+
 '<div class="cy-note" id="cy-quarterslip-msg" aria-live="polite"></div>'; }
function batch2605HTML(){ return quarterSlipHTML(); }


/* v2606-v2617 THREE-QUARTER SLIP — three-quarter-mark pass of each race day vs every other pass */
function threeQuarterSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; if(a.length>=4) mark[a[Math.round((a.length-1)*0.75)]]=1; });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F3AF} Three-quarter-slip weapon \u2014 the three-quarter-mark pass of your day wins "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Deep in the day, you are just getting started."
  :edge<=-15?"\u{1F634} Three-quarter-slip fade \u2014 the three-quarter-mark pass takes only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. The tank empties before the finale; pace the session."
  :"\u2696\uFE0F No three-quarter-slip effect \u2014 three-quarter-mark passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No late-day surge or sag either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function threeQuarterSlipText(){ var t=threeQuarterSlip();
 if(!t) return "SPOOL CLUB THREE-QUARTER SLIP\nRace a few full days and your three-quarter slip record appears here.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THREE-QUARTER SLIP\nThree-quarter-mark passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function threeQuarterSlipHTML(){ var t=threeQuarterSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across days with four-plus passes each \u2014 this card checks whether the three-quarter-mark slip of your day is the weapon.</div>';
 else body='<div class="cy-note">\u{1F3AF} Three-quarter-mark passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 three-quarter slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">\u{1F3AF} THREE-QUARTER SLIP</div>'+body+
 '<button type="button" id="cy-threequarterslip-copy">COPY THREE-QUARTER SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-threequarterslip-race">\u{1F3C1} CLOSE THE LAST QUARTER</button>'+
 '<div class="cy-note" id="cy-threequarterslip-msg" aria-live="polite"></div>'; }
function batch2617HTML(){ return threeQuarterSlipHTML(); }


/* v2618-v2629 PRIME SLIP — prime-numbered passes of each race day (2nd, 3rd, 5th, 7th...) vs every other pass */
function primeSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,prime=p>1; for(var d=2;d*d<=p;d++){ if(p%d===0){prime=false;break;} } if(prime) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"🔢 Prime-slip weapon \u2014 prime slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%."
  :edge<=-15?"\u{1F634} Prime-slip fade \u2014 prime slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session."
  :"\u2696\uFE0F No prime-slip effect \u2014 prime slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function primeSlipText(){ var t=primeSlip();
 if(!t) return "SPOOL CLUB PRIME SLIP\nLog nine-plus passes across full race days — this card checks whether your prime-numbered slips (2nd, 3rd, 5th, 7th) are the weapon.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PRIME SLIP\nPrime Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function primeSlipHTML(){ var t=primeSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your prime-numbered slips (2nd, 3rd, 5th, 7th) are the weapon.</div>';
 else body='<div class="cy-note">🔢 Prime Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 prime slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">🔢 PRIME SLIP</div>'+body+
 '<button type="button" id="cy-primeslip-copy">COPY PRIME SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-primeslip-race">\u{1F3C1} RUN THE PRIMES</button>'+
 '<div class="cy-note" id="cy-primeslip-msg" aria-live="polite"></div>'; }
function batch2629HTML(){ return primeSlipHTML(); }


/* v2630-v2641 FIBONACCI SLIP — Fibonacci-numbered passes of each race day (1st, 2nd, 3rd, 5th, 8th...) vs every other pass */
function fibSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[1,2,3,5,8,13,21,34]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"🌀 Fibonacci-slip weapon \u2014 fibonacci slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%."
  :edge<=-15?"\u{1F634} Fibonacci-slip fade \u2014 fibonacci slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session."
  :"\u2696\uFE0F No Fibonacci-slip effect \u2014 fibonacci slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function fibSlipText(){ var t=fibSlip();
 if(!t) return "SPOOL CLUB FIBONACCI SLIP\nLog nine-plus passes across full race days — this card checks whether your Fibonacci-numbered slips (1st, 2nd, 3rd, 5th, 8th) ride the spiral.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FIBONACCI SLIP\nFibonacci Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fibSlipHTML(){ var t=fibSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your Fibonacci-numbered slips (1st, 2nd, 3rd, 5th, 8th) ride the spiral.</div>';
 else body='<div class="cy-note">🌀 Fibonacci Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 fibonacci slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">🌀 FIBONACCI SLIP</div>'+body+
 '<button type="button" id="cy-fibslip-copy">COPY FIBONACCI SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-fibslip-race">\u{1F3C1} RIDE THE SPIRAL</button>'+
 '<div class="cy-note" id="cy-fibslip-msg" aria-live="polite"></div>'; }
function batch2641HTML(){ return fibSlipHTML(); }

/* v2642-v2653 SQUARE SLIP — whether your square-numbered slips (1st, 4th, 9th, 16th) square up vs every other pass */
function squareSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[1,4,9,16,25,36]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"🟦 Square Slip weapon \u2014 square slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Square Slip fade \u2014 square slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Square Slip effect \u2014 square slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function squareSlipText(){ var t=squareSlip();
 if(!t) return "SPOOL CLUB SQUARE SLIP\nLog nine-plus passes across full race days — this card checks whether your square-numbered slips (1st, 4th, 9th, 16th) square up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SQUARE SLIP\nSquare Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function squareSlipHTML(){ var t=squareSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your square-numbered slips (1st, 4th, 9th, 16th) square up.</div>';
 else body='<div class="cy-note">🟦 Square Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 square slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#4fc3f7;margin:14px 0"><div class="cy-h" style="color:#4fc3f7">🟦 SQUARE SLIP</div>'+body+
 '<button type="button" id="cy-squareslip-copy">COPY SQUARE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-squareslip-race">\u{1F3C1} SQUARE IT UP</button>'+
 '<div class="cy-note" id="cy-squareslip-msg" aria-live="polite"></div>'; }
function batch2653HTML(){ return squareSlipHTML(); }

/* v2654-v2665 TRIANGULAR SLIP — whether your triangular-numbered slips (1st, 3rd, 6th, 10th) stack up vs every other pass */
function triSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[1,3,6,10,15,21,28]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"🔺 Triangular Slip weapon \u2014 triangular slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Triangular Slip fade \u2014 triangular slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Triangular Slip effect \u2014 triangular slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function triSlipText(){ var t=triSlip();
 if(!t) return "SPOOL CLUB TRIANGULAR SLIP\nLog nine-plus passes across full race days — this card checks whether your triangular-numbered slips (1st, 3rd, 6th, 10th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRIANGULAR SLIP\nTriangular Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function triSlipHTML(){ var t=triSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your triangular-numbered slips (1st, 3rd, 6th, 10th) stack up.</div>';
 else body='<div class="cy-note">🔺 Triangular Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 triangular slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🔺 TRIANGULAR SLIP</div>'+body+
 '<button type="button" id="cy-trislip-copy">COPY TRIANGULAR SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-trislip-race">\u{1F3C1} STACK THE TRIANGLE</button>'+
 '<div class="cy-note" id="cy-trislip-msg" aria-live="polite"></div>'; }
function batch2665HTML(){ return triSlipHTML(); }

/* v2666-v2677 CUBIC SLIP — whether your cube-numbered slips (1st, 8th, 27th) stack up vs every other pass */
function cubicSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[1,8,27]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"🧊 Cubic Slip weapon \u2014 cubic slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Cubic Slip fade \u2014 cubic slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Cubic Slip effect \u2014 cubic slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function cubicSlipText(){ var t=cubicSlip();
 if(!t) return "SPOOL CLUB CUBIC SLIP\nLog nine-plus passes across full race days — this card checks whether your cube-numbered slips (1st, 8th, 27th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB CUBIC SLIP\nCubic Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function cubicSlipHTML(){ var t=cubicSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your cube-numbered slips (1st, 8th, 27th) stack up.</div>';
 else body='<div class="cy-note">🧊 Cubic Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 cubic slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🧊 CUBIC SLIP</div>'+body+
 '<button type="button" id="cy-cubicslip-copy">COPY CUBIC SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-cubicslip-race">\u{1F3C1} CUBE IT UP</button>'+
 '<div class="cy-note" id="cy-cubicslip-msg" aria-live="polite"></div>'; }
function batch2677HTML(){ return cubicSlipHTML(); }

/* v2678-v2689 COMPOSITE SLIP — whether your composite-numbered slips (4th, 6th, 8th, 9th) stack up vs every other pass */
function compositeSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[4,6,8,9,10,12,14,15,16,18,20,21,22,24,25,26,27,28,30]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"🧩 Composite Slip weapon \u2014 composite slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Composite Slip fade \u2014 composite slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Composite Slip effect \u2014 composite slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function compositeSlipText(){ var t=compositeSlip();
 if(!t) return "SPOOL CLUB COMPOSITE SLIP\nLog nine-plus passes across full race days — this card checks whether your composite-numbered slips (4th, 6th, 8th, 9th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB COMPOSITE SLIP\nComposite Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function compositeSlipHTML(){ var t=compositeSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your composite-numbered slips (4th, 6th, 8th, 9th) stack up.</div>';
 else body='<div class="cy-note">🧩 Composite Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 composite slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🧩 COMPOSITE SLIP</div>'+body+
 '<button type="button" id="cy-compositeslip-copy">COPY COMPOSITE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-compositeslip-race">\u{1F3C1} STACK THE COMPOSITES</button>'+
 '<div class="cy-note" id="cy-compositeslip-msg" aria-live="polite"></div>'; }
function batch2689HTML(){ return compositeSlipHTML(); }

/* v2690-v2701 POWER SLIP — whether your power-of-two slips (1st, 2nd, 4th, 8th, 16th) stack up vs every other pass */
function powerSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[1,2,4,8,16]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"⚡ Power Slip weapon \u2014 power slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Power Slip fade \u2014 power slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Power Slip effect \u2014 power slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function powerSlipText(){ var t=powerSlip();
 if(!t) return "SPOOL CLUB POWER SLIP\nLog nine-plus passes across full race days — this card checks whether your power-of-two slips (1st, 2nd, 4th, 8th, 16th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB POWER SLIP\nPower Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function powerSlipHTML(){ var t=powerSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your power-of-two slips (1st, 2nd, 4th, 8th, 16th) stack up.</div>';
 else body='<div class="cy-note">⚡ Power Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 power slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">⚡ POWER SLIP</div>'+body+
 '<button type="button" id="cy-powerslip-copy">COPY POWER SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-powerslip-race">\u{1F3C1} DOUBLE DOWN</button>'+
 '<div class="cy-note" id="cy-powerslip-msg" aria-live="polite"></div>'; }
function batch2701HTML(){ return powerSlipHTML(); }

/* v2702-v2713 LUCKY SEVEN SLIP — whether your lucky-seven slips (7th, 14th, 21st, 28th) stack up vs every other pass */
function luckysevenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<9) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[7,14,21,28]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"🍀 Lucky Seven Slip weapon \u2014 lucky seven slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Lucky Seven Slip fade \u2014 lucky seven slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Lucky Seven Slip effect \u2014 lucky seven slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function luckysevenSlipText(){ var t=luckysevenSlip();
 if(!t) return "SPOOL CLUB LUCKY SEVEN SLIP\nLog nine-plus passes across full race days — this card checks whether your lucky-seven slips (7th, 14th, 21st, 28th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB LUCKY SEVEN SLIP\nLucky Seven Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function luckysevenSlipHTML(){ var t=luckysevenSlip(),body;
 if(!t) body='<div class="cy-note">Log nine-plus passes across full race days — this card checks whether your lucky-seven slips (7th, 14th, 21st, 28th) stack up.</div>';
 else body='<div class="cy-note">🍀 Lucky Seven Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 lucky seven slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🍀 LUCKY SEVEN SLIP</div>'+body+
 '<button type="button" id="cy-luckysevenslip-copy">COPY LUCKY SEVEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-luckysevenslip-race">\u{1F3C1} ROLL THE SEVENS</button>'+
 '<div class="cy-note" id="cy-luckysevenslip-msg" aria-live="polite"></div>'; }
function batch2713HTML(){ return luckysevenSlipHTML(); }

/* v2714-v2725 DOZEN SLIP — whether your dozen slips (12th, 24th) stack up vs every other pass */
function dozenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<14) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[12,24]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Dozen Slip weapon \u2014 dozen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Dozen Slip fade \u2014 dozen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Dozen Slip effect \u2014 dozen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function dozenSlipText(){ var t=dozenSlip();
 if(!t) return "SPOOL CLUB DOZEN SLIP\nLog fourteen-plus passes across full race days — this card checks whether your dozen slips (12th, 24th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB DOZEN SLIP\nDozen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function dozenSlipHTML(){ var t=dozenSlip(),body;
 if(!t) body='<div class="cy-note">Log fourteen-plus passes across full race days — this card checks whether your dozen slips (12th, 24th) stack up.</div>';
 else body='<div class="cy-note">🥚 Dozen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 dozen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🥚 DOZEN SLIP</div>'+body+
 '<button type="button" id="cy-dozenslip-copy">COPY DOZEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-dozenslip-race">\u{1F3C1} RUN THE DOZEN</button>'+
 '<div class="cy-note" id="cy-dozenslip-msg" aria-live="polite"></div>'; }
function batch2725HTML(){ return dozenSlipHTML(); }

/* v2726-v2737 PERFECT TEN SLIP — whether your perfect-ten slips (10th, 20th, 30th) stack up vs every other pass */
function perfecttenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[10,20,30]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Perfect Ten Slip weapon \u2014 perfect ten slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Perfect Ten Slip fade \u2014 perfect ten slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Perfect Ten Slip effect \u2014 perfect ten slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function perfecttenSlipText(){ var t=perfecttenSlip();
 if(!t) return "SPOOL CLUB PERFECT TEN SLIP\nLog twelve-plus passes across full race days — this card checks whether your perfect-ten slips (10th, 20th, 30th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB PERFECT TEN SLIP\nPerfect Ten Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function perfecttenSlipHTML(){ var t=perfecttenSlip(),body;
 if(!t) body='<div class="cy-note">Log twelve-plus passes across full race days — this card checks whether your perfect-ten slips (10th, 20th, 30th) stack up.</div>';
 else body='<div class="cy-note">🔟 Perfect Ten Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 perfect ten slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🔟 PERFECT TEN SLIP</div>'+body+
 '<button type="button" id="cy-perfecttenslip-copy">COPY PERFECT TEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-perfecttenslip-race">\u{1F3C1} CHASE THE TEN</button>'+
 '<div class="cy-note" id="cy-perfecttenslip-msg" aria-live="polite"></div>'; }
function batch2737HTML(){ return perfecttenSlipHTML(); }

/* v2738-v2749 BAKER’S DOZEN SLIP — whether your baker’s dozen slips (13th, 26th) stack up vs every other pass */
function bakersdozenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<15) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[13,26]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Baker’s Dozen Slip weapon \u2014 baker’s dozen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Baker’s Dozen Slip fade \u2014 baker’s dozen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Baker’s Dozen Slip effect \u2014 baker’s dozen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function bakersdozenSlipText(){ var t=bakersdozenSlip();
 if(!t) return "SPOOL CLUB BAKER’S DOZEN SLIP\nLog full race days — this card checks whether your baker’s dozen slips (13th, 26th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB BAKER’S DOZEN SLIP\nBaker’s Dozen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function bakersdozenSlipHTML(){ var t=bakersdozenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your baker’s dozen slips (13th, 26th) stack up.</div>';
 else body='<div class="cy-note">🍩 Baker’s Dozen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 baker’s dozen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🍩 BAKER’S DOZEN SLIP</div>'+body+
 '<button type="button" id="cy-bakersdozenslip-copy">COPY BAKER’S DOZEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-bakersdozenslip-race">\u{1F3C1} RUN THE THIRTEEN</button>'+
 '<div class="cy-note" id="cy-bakersdozenslip-msg" aria-live="polite"></div>'; }
function batch2749HTML(){ return bakersdozenSlipHTML(); }

/* v2750-v2761 HIGH FIVE SLIP — whether your high five slips (5th, 10th, 15th, 20th, 25th, 30th) stack up vs every other pass */
function highfiveSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[5,10,15,20,25,30]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} High Five Slip weapon \u2014 high five slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} High Five Slip fade \u2014 high five slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No High Five Slip effect \u2014 high five slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function highfiveSlipText(){ var t=highfiveSlip();
 if(!t) return "SPOOL CLUB HIGH FIVE SLIP\nLog full race days — this card checks whether your high five slips (5th, 10th, 15th, 20th, 25th, 30th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB HIGH FIVE SLIP\nHigh Five Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function highfiveSlipHTML(){ var t=highfiveSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your high five slips (5th, 10th, 15th, 20th, 25th, 30th) stack up.</div>';
 else body='<div class="cy-note">✋ High Five Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 high five slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">✋ HIGH FIVE SLIP</div>'+body+
 '<button type="button" id="cy-highfiveslip-copy">COPY HIGH FIVE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-highfiveslip-race">\u{1F3C1} SLAP THE FIVE</button>'+
 '<div class="cy-note" id="cy-highfiveslip-msg" aria-live="polite"></div>'; }
function batch2761HTML(){ return highfiveSlipHTML(); }

/* v2762-v2773 SWEET SIXTEEN SLIP — whether your sweet sixteen slips (16th) stack up vs every other pass */
function sweetsixteenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<34) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[16]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Sweet Sixteen Slip weapon \u2014 sweet sixteen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%." :edge<=-15?"\u{1F634} Sweet Sixteen Slip fade \u2014 sweet sixteen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Sweet Sixteen Slip effect \u2014 sweet sixteen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function sweetsixteenSlipText(){ var t=sweetsixteenSlip();
 if(!t) return "SPOOL CLUB SWEET SIXTEEN SLIP\nLog full race days — this card checks whether your sweet sixteen slips (16th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SWEET SIXTEEN SLIP\nSweet Sixteen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sweetsixteenSlipHTML(){ var t=sweetsixteenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your sweet sixteen slips (16th) stack up.</div>';
 else body='<div class="cy-note">🎉 Sweet Sixteen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 sweet sixteen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🎉 SWEET SIXTEEN SLIP</div>'+body+
 '<button type="button" id="cy-sweetsixteenslip-copy">COPY SWEET SIXTEEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-sweetsixteenslip-race">\u{1F3C1} RUN THE SIXTEEN</button>'+
 '<div class="cy-note" id="cy-sweetsixteenslip-msg" aria-live="polite"></div>'; }
function batch2773HTML(){ return sweetsixteenSlipHTML(); }

/* v2774-v2785 TRIPLE SLIP — whether your triple slips (3rd, 6th, 9th, 12th, 15th, 18th, 21st, 24th, 27th, 30th) stack up vs every other pass */
function tripleSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[3,6,9,12,15,18,21,24,27,30]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Triple Slip weapon \u2014 triple slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%." :edge<=-15?"\u{1F634} Triple Slip fade \u2014 triple slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Triple Slip effect \u2014 triple slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function tripleSlipText(){ var t=tripleSlip();
 if(!t) return "SPOOL CLUB TRIPLE SLIP\nLog full race days — this card checks whether your triple slips (3rd, 6th, 9th, 12th, 15th, 18th, 21st, 24th, 27th, 30th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TRIPLE SLIP\nTriple Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function tripleSlipHTML(){ var t=tripleSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your triple slips (3rd, 6th, 9th, 12th, 15th, 18th, 21st, 24th, 27th, 30th) stack up.</div>';
 else body='<div class="cy-note">🔱 Triple Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 triple slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🔱 TRIPLE SLIP</div>'+body+
 '<button type="button" id="cy-tripleslip-copy">COPY TRIPLE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-tripleslip-race">\u{1F3C1} STACK THE TRIPLES</button>'+
 '<div class="cy-note" id="cy-tripleslip-msg" aria-live="polite"></div>'; }
function batch2785HTML(){ return tripleSlipHTML(); }

/* v2786-v2797 QUAD SLIP — whether your quad slips (4th, 8th, 12th, 16th, 20th, 24th, 28th) stack up vs every other pass */
function quadSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[4,8,12,16,20,24,28]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Quad Slip weapon \u2014 quad slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Quad Slip fade \u2014 quad slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Quad Slip effect \u2014 quad slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function quadSlipText(){ var t=quadSlip();
 if(!t) return "SPOOL CLUB QUAD SLIP\nLog full race days — this card checks whether your quad slips (4th, 8th, 12th, 16th, 20th, 24th, 28th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB QUAD SLIP\nQuad Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function quadSlipHTML(){ var t=quadSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your quad slips (4th, 8th, 12th, 16th, 20th, 24th, 28th) stack up.</div>';
 else body='<div class="cy-note">🛞 Quad Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 quad slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🛞 QUAD SLIP</div>'+body+
 '<button type="button" id="cy-quadslip-copy">COPY QUAD SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-quadslip-race">\u{1F3C1} RUN THE QUADS</button>'+
 '<div class="cy-note" id="cy-quadslip-msg" aria-live="polite"></div>'; }
function batch2797HTML(){ return quadSlipHTML(); }

/* v2798-v2809 SIX-PACK SLIP — whether your six-pack slips (6th, 12th, 18th, 24th, 30th) stack up vs every other pass */
function sixpackSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[6,12,18,24,30]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Six-Pack Slip weapon \u2014 six-pack slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Six-Pack Slip fade \u2014 six-pack slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Six-Pack Slip effect \u2014 six-pack slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function sixpackSlipText(){ var t=sixpackSlip();
 if(!t) return "SPOOL CLUB SIX-PACK SLIP\nLog full race days — this card checks whether your six-pack slips (6th, 12th, 18th, 24th, 30th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SIX-PACK SLIP\nSix-Pack Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function sixpackSlipHTML(){ var t=sixpackSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your six-pack slips (6th, 12th, 18th, 24th, 30th) stack up.</div>';
 else body='<div class="cy-note">🧃 Six-Pack Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 six-pack slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🧃 SIX-PACK SLIP</div>'+body+
 '<button type="button" id="cy-sixpackslip-copy">COPY SIX-PACK SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-sixpackslip-race">\u{1F3C1} STACK THE SIX-PACK</button>'+
 '<div class="cy-note" id="cy-sixpackslip-msg" aria-live="polite"></div>'; }
function batch2809HTML(){ return sixpackSlipHTML(); }

/* v2810-v2821 OCTANE SLIP — whether your octane slips (8th, 16th, 24th) stack up vs every other pass */
function octaneSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[8,16,24]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Octane Slip weapon \u2014 octane slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Octane Slip fade \u2014 octane slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Octane Slip effect \u2014 octane slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function octaneSlipText(){ var t=octaneSlip();
 if(!t) return "SPOOL CLUB OCTANE SLIP\nLog full race days — this card checks whether your octane slips (8th, 16th, 24th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB OCTANE SLIP\nOctane Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function octaneSlipHTML(){ var t=octaneSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your octane slips (8th, 16th, 24th) stack up.</div>';
 else body='<div class="cy-note">⛽ Octane Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 octane slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">⛽ OCTANE SLIP</div>'+body+
 '<button type="button" id="cy-octaneslip-copy">COPY OCTANE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-octaneslip-race">\u{1F3C1} PUMP THE OCTANE</button>'+
 '<div class="cy-note" id="cy-octaneslip-msg" aria-live="polite"></div>'; }
function batch2821HTML(){ return octaneSlipHTML(); }

/* v2822-v2833 NINE LIVES SLIP — whether your nine lives slips (9th, 18th, 27th) stack up vs every other pass */
function ninelivesSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[9,18,27]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Nine Lives Slip weapon \u2014 nine lives slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Nine Lives Slip fade \u2014 nine lives slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Nine Lives Slip effect \u2014 nine lives slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function ninelivesSlipText(){ var t=ninelivesSlip();
 if(!t) return "SPOOL CLUB NINE LIVES SLIP\nLog full race days — this card checks whether your nine lives slips (9th, 18th, 27th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB NINE LIVES SLIP\nNine Lives Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function ninelivesSlipHTML(){ var t=ninelivesSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your nine lives slips (9th, 18th, 27th) stack up.</div>';
 else body='<div class="cy-note">🐱 Nine Lives Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 nine lives slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🐱 NINE LIVES SLIP</div>'+body+
 '<button type="button" id="cy-ninelivesslip-copy">COPY NINE LIVES SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-ninelivesslip-race">\u{1F3C1} SPEND A LIFE</button>'+
 '<div class="cy-note" id="cy-ninelivesslip-msg" aria-live="polite"></div>'; }
function batch2833HTML(){ return ninelivesSlipHTML(); }

/* v2834-v2845 ELEVEN SLIP — whether your eleven slips (11th, 22nd) stack up vs every other pass */
function elevenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[11, 22]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Eleven Slip weapon \u2014 eleven slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%." :edge<=-15?"\u{1F634} Eleven Slip fade \u2014 eleven slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Eleven Slip effect \u2014 eleven slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function elevenSlipText(){ var t=elevenSlip();
 if(!t) return "SPOOL CLUB ELEVEN SLIP\nLog full race days — this card checks whether your eleven slips (11th, 22nd) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB ELEVEN SLIP\nEleven Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function elevenSlipHTML(){ var t=elevenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your eleven slips (11th, 22nd) stack up.</div>';
 else body='<div class="cy-note">🎲 Eleven Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 eleven slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🎲 ELEVEN SLIP</div>'+body+
 '<button type="button" id="cy-elevenslip-copy">COPY ELEVEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-elevenslip-race">\u{1F3C1} ROLL THE ELEVEN</button>'+
 '<div class="cy-note" id="cy-elevenslip-msg" aria-live="polite"></div>'; }
function batch2845HTML(){ return elevenSlipHTML(); }

/* v2846-v2857 FOURTEEN SLIP — whether your fourteen slips (14th, 28th) stack up vs every other pass */
function fourteenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[14, 28]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Fourteen Slip weapon \u2014 fourteen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%." :edge<=-15?"\u{1F634} Fourteen Slip fade \u2014 fourteen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Fourteen Slip effect \u2014 fourteen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function fourteenSlipText(){ var t=fourteenSlip();
 if(!t) return "SPOOL CLUB FOURTEEN SLIP\nLog full race days — this card checks whether your fourteen slips (14th, 28th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FOURTEEN SLIP\nFourteen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fourteenSlipHTML(){ var t=fourteenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your fourteen slips (14th, 28th) stack up.</div>';
 else body='<div class="cy-note">🧲 Fourteen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 fourteen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🧲 FOURTEEN SLIP</div>'+body+
 '<button type="button" id="cy-fourteenslip-copy">COPY FOURTEEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-fourteenslip-race">\u{1F3C1} RUN THE FOURTEEN</button>'+
 '<div class="cy-note" id="cy-fourteenslip-msg" aria-live="polite"></div>'; }
function batch2857HTML(){ return fourteenSlipHTML(); }

/* v2858-v2869 FIFTEEN SLIP — whether your fifteen slips (15th, 30th) stack up vs every other pass */
function fifteenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[15, 30]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Fifteen Slip weapon \u2014 fifteen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%." :edge<=-15?"\u{1F634} Fifteen Slip fade \u2014 fifteen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Fifteen Slip effect \u2014 fifteen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function fifteenSlipText(){ var t=fifteenSlip();
 if(!t) return "SPOOL CLUB FIFTEEN SLIP\nLog full race days — this card checks whether your fifteen slips (15th, 30th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB FIFTEEN SLIP\nFifteen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function fifteenSlipHTML(){ var t=fifteenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your fifteen slips (15th, 30th) stack up.</div>';
 else body='<div class="cy-note">🧲 Fifteen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 fifteen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🧲 FIFTEEN SLIP</div>'+body+
 '<button type="button" id="cy-fifteenslip-copy">COPY FIFTEEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-fifteenslip-race">\u{1F3C1} RUN THE FIFTEEN</button>'+
 '<div class="cy-note" id="cy-fifteenslip-msg" aria-live="polite"></div>'; }
function batch2869HTML(){ return fifteenSlipHTML(); }

/* v2870-v2881 SEVENTEEN SLIP — whether your seventeen slips (17th) stack up vs every other pass */
function seventeenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[17]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Seventeen Slip weapon \u2014 seventeen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%." :edge<=-15?"\u{1F634} Seventeen Slip fade \u2014 seventeen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Seventeen Slip effect \u2014 seventeen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function seventeenSlipText(){ var t=seventeenSlip();
 if(!t) return "SPOOL CLUB SEVENTEEN SLIP\nLog full race days — this card checks whether your seventeen slips (17th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SEVENTEEN SLIP\nSeventeen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function seventeenSlipHTML(){ var t=seventeenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your seventeen slips (17th) stack up.</div>';
 else body='<div class="cy-note">🧲 Seventeen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 seventeen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffb74d;margin:14px 0"><div class="cy-h" style="color:#ffb74d">🧲 SEVENTEEN SLIP</div>'+body+
 '<button type="button" id="cy-seventeenslip-copy">COPY SEVENTEEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-seventeenslip-race">\u{1F3C1} RUN THE SEVENTEEN</button>'+
 '<div class="cy-note" id="cy-seventeenslip-msg" aria-live="polite"></div>'; }
function batch2881HTML(){ return seventeenSlipHTML(); }

/* v2882-v2893 EIGHTEEN SLIP — whether your eighteen slips (18th) stack up vs every other pass */
function eighteenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[18]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Eighteen Slip weapon \u2014 eighteen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Eighteen Slip fade \u2014 eighteen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Eighteen Slip effect \u2014 eighteen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function eighteenSlipText(){ var t=eighteenSlip();
 if(!t) return "SPOOL CLUB EIGHTEEN SLIP\nLog full race days — this card checks whether your eighteen slips (18th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB EIGHTEEN SLIP\nEighteen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function eighteenSlipHTML(){ var t=eighteenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your eighteen slips (18th) stack up.</div>';
 else body='<div class="cy-note">🎱 Eighteen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 eighteen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#4dd0e1;margin:14px 0"><div class="cy-h" style="color:#4dd0e1">🎱 EIGHTEEN SLIP</div>'+body+
 '<button type="button" id="cy-eighteenslip-copy">COPY EIGHTEEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-eighteenslip-race">\u{1F3C1} RUN THE EIGHTEEN</button>'+
 '<div class="cy-note" id="cy-eighteenslip-msg" aria-live="polite"></div>'; }
function batch2893HTML(){ return eighteenSlipHTML(); }

/* v2894-v2905 NINETEEN SLIP — whether your nineteen slips (19th) stack up vs every other pass */
function nineteenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[19]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Nineteen Slip weapon \u2014 nineteen slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Nineteen Slip fade \u2014 nineteen slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Nineteen Slip effect \u2014 nineteen slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function nineteenSlipText(){ var t=nineteenSlip();
 if(!t) return "SPOOL CLUB NINETEEN SLIP\nLog full race days — this card checks whether your nineteen slips (19th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB NINETEEN SLIP\nNineteen Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function nineteenSlipHTML(){ var t=nineteenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your nineteen slips (19th) stack up.</div>';
 else body='<div class="cy-note">🃏 Nineteen Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 nineteen slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">🃏 NINETEEN SLIP</div>'+body+
 '<button type="button" id="cy-nineteenslip-copy">COPY NINETEEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-nineteenslip-race">\u{1F3C1} RUN THE NINETEEN</button>'+
 '<div class="cy-note" id="cy-nineteenslip-msg" aria-live="polite"></div>'; }
function batch2905HTML(){ return nineteenSlipHTML(); }

/* v2906-v2917 SCORE — whether your score slips (20th) stack up vs every other pass */
function scoreSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[20]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Score Slip weapon \u2014 score slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Score Slip fade \u2014 score slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Score Slip effect \u2014 score slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function scoreSlipText(){ var t=scoreSlip();
 if(!t) return "SPOOL CLUB SCORE SLIP\nLog full race days — this card checks whether your score slips (20th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB SCORE SLIP\nScore Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function scoreSlipHTML(){ var t=scoreSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your score slips (20th) stack up.</div>';
 else body='<div class="cy-note">🃏 Score Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 score slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">🃏 SCORE SLIP</div>'+body+
 '<button type="button" id="cy-scoreslip-copy">COPY SCORE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-scoreslip-race">\u{1F3C1} RUN THE SCORE</button>'+
 '<div class="cy-note" id="cy-scoreslip-msg" aria-live="polite"></div>'; }
function batch2917HTML(){ return scoreSlipHTML(); }

/* v2918-v2929 BLACKJACK — whether your blackjack slips (21st) stack up vs every other pass */
function blackjackSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[21]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Blackjack Slip weapon \u2014 blackjack slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Blackjack Slip fade \u2014 blackjack slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Blackjack Slip effect \u2014 blackjack slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function blackjackSlipText(){ var t=blackjackSlip();
 if(!t) return "SPOOL CLUB BLACKJACK SLIP\nLog full race days — this card checks whether your blackjack slips (21st) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB BLACKJACK SLIP\nBlackjack Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function blackjackSlipHTML(){ var t=blackjackSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your blackjack slips (21st) stack up.</div>';
 else body='<div class="cy-note">🃏 Blackjack Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 blackjack slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">🃏 BLACKJACK SLIP</div>'+body+
 '<button type="button" id="cy-blackjackslip-copy">COPY BLACKJACK SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-blackjackslip-race">\u{1F3C1} HIT THE BLACKJACK</button>'+
 '<div class="cy-note" id="cy-blackjackslip-msg" aria-live="polite"></div>'; }
function batch2929HTML(){ return blackjackSlipHTML(); }

/* v2930-v2941 TWENTY-TWO — whether your twenty-two slips (22nd) stack up vs every other pass */
function twentyTwoSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[22]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Two Slip weapon \u2014 twenty-two slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Two Slip fade \u2014 twenty-two slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Two Slip effect \u2014 twenty-two slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentyTwoSlipText(){ var t=twentyTwoSlip();
 if(!t) return "SPOOL CLUB TWENTY-TWO SLIP\nLog full race days — this card checks whether your twenty-two slips (22nd) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-TWO SLIP\nTwenty-Two Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyTwoSlipHTML(){ var t=twentyTwoSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-two slips (22nd) stack up.</div>';
 else body='<div class="cy-note">2️⃣2️⃣ Twenty-Two Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-two slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">2️⃣2️⃣ TWENTY-TWO SLIP</div>'+body+
 '<button type="button" id="cy-twentytwoslip-copy">COPY TWENTY-TWO SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentytwoslip-race">\u{1F3C1} RUN THE TWENTY-TWO</button>'+
 '<div class="cy-note" id="cy-twentytwoslip-msg" aria-live="polite"></div>'; }
function batch2941HTML(){ return twentyTwoSlipHTML(); }

/* v2942-v2953 TWENTY-THREE — whether your twenty-three slips (23rd) stack up vs every other pass */
function twentyThreeSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[23]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Three Slip weapon \u2014 twenty-three slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Three Slip fade \u2014 twenty-three slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Three Slip effect \u2014 twenty-three slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentyThreeSlipText(){ var t=twentyThreeSlip();
 if(!t) return "SPOOL CLUB TWENTY-THREE SLIP\nLog full race days — this card checks whether your twenty-three slips (23rd) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-THREE SLIP\nTwenty-Three Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyThreeSlipHTML(){ var t=twentyThreeSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-three slips (23rd) stack up.</div>';
 else body='<div class="cy-note">2️⃣3️⃣ Twenty-Three Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-three slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">2️⃣3️⃣ TWENTY-THREE SLIP</div>'+body+
 '<button type="button" id="cy-twentythreeslip-copy">COPY TWENTY-THREE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentythreeslip-race">\u{1F3C1} RUN THE TWENTY-THREE</button>'+
 '<div class="cy-note" id="cy-twentythreeslip-msg" aria-live="polite"></div>'; }
function batch2953HTML(){ return twentyThreeSlipHTML(); }

/* v2954-v2965 TWENTY-FOUR — whether your twenty-four slips (24th) stack up vs every other pass */
function twentyFourSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[24]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Four Slip weapon \u2014 twenty-four slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Four Slip fade \u2014 twenty-four slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Four Slip effect \u2014 twenty-four slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentyFourSlipText(){ var t=twentyFourSlip();
 if(!t) return "SPOOL CLUB TWENTY-FOUR SLIP\nLog full race days — this card checks whether your twenty-four slips (24th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-FOUR SLIP\nTwenty-Four Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyFourSlipHTML(){ var t=twentyFourSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-four slips (24th) stack up.</div>';
 else body='<div class="cy-note">2️⃣4️⃣ Twenty-Four Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-four slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#26a69a;margin:14px 0"><div class="cy-h" style="color:#26a69a">2️⃣4️⃣ TWENTY-FOUR SLIP</div>'+body+
 '<button type="button" id="cy-twentyfourslip-copy">COPY TWENTY-FOUR SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyfourslip-race">\u{1F3C1} RUN THE TWENTY-FOUR</button>'+
 '<div class="cy-note" id="cy-twentyfourslip-msg" aria-live="polite"></div>'; }
function batch2965HTML(){ return twentyFourSlipHTML(); }

/* v2966-v2977 TWENTY-FIVE — whether your twenty-five slips (25th) stack up vs every other pass */
function twentyFiveSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[25]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Five Slip weapon \u2014 twenty-five slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Five Slip fade \u2014 twenty-five slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Five Slip effect \u2014 twenty-five slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentyFiveSlipText(){ var t=twentyFiveSlip();
 if(!t) return "SPOOL CLUB TWENTY-FIVE SLIP\nLog full race days — this card checks whether your twenty-five slips (25th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-FIVE SLIP\nTwenty-Five Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyFiveSlipHTML(){ var t=twentyFiveSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-five slips (25th) stack up.</div>';
 else body='<div class="cy-note">2️⃣5️⃣ Twenty-Five Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-five slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ef5350;margin:14px 0"><div class="cy-h" style="color:#ef5350">2️⃣5️⃣ TWENTY-FIVE SLIP</div>'+body+
 '<button type="button" id="cy-twentyfiveslip-copy">COPY TWENTY-FIVE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyfiveslip-race">\u{1F3C1} RUN THE TWENTY-FIVE</button>'+
 '<div class="cy-note" id="cy-twentyfiveslip-msg" aria-live="polite"></div>'; }
function batch2977HTML(){ return twentyFiveSlipHTML(); }

/* v2978-v2989 TWENTY-SIX — whether your twenty-six slips (26th) stack up vs every other pass */
function twentySixSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[26]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Six Slip weapon \u2014 twenty-six slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Six Slip fade \u2014 twenty-six slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Six Slip effect \u2014 twenty-six slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentySixSlipText(){ var t=twentySixSlip();
 if(!t) return "SPOOL CLUB TWENTY-SIX SLIP\nLog full race days — this card checks whether your twenty-six slips (26th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-SIX SLIP\nTwenty-Six Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentySixSlipHTML(){ var t=twentySixSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-six slips (26th) stack up.</div>';
 else body='<div class="cy-note">2️⃣6️⃣ Twenty-Six Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-six slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#42a5f5;margin:14px 0"><div class="cy-h" style="color:#42a5f5">2️⃣6️⃣ TWENTY-SIX SLIP</div>'+body+
 '<button type="button" id="cy-twentysixslip-copy">COPY TWENTY-SIX SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentysixslip-race">\u{1F3C1} RUN THE TWENTY-SIX</button>'+
 '<div class="cy-note" id="cy-twentysixslip-msg" aria-live="polite"></div>'; }
function batch2989HTML(){ return twentySixSlipHTML(); }

/* v2990-v3001 TWENTY-SEVEN — whether your twenty-seven slips (27th) stack up vs every other pass */
function twentySevenSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[27]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Seven Slip weapon \u2014 twenty-seven slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Seven Slip fade \u2014 twenty-seven slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Seven Slip effect \u2014 twenty-seven slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentySevenSlipText(){ var t=twentySevenSlip();
 if(!t) return "SPOOL CLUB TWENTY-SEVEN SLIP\nLog full race days — this card checks whether your twenty-seven slips (27th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-SEVEN SLIP\nTwenty-Seven Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentySevenSlipHTML(){ var t=twentySevenSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-seven slips (27th) stack up.</div>';
 else body='<div class="cy-note">2️⃣7️⃣ Twenty-Seven Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-seven slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffa726;margin:14px 0"><div class="cy-h" style="color:#ffa726">2️⃣7️⃣ TWENTY-SEVEN SLIP</div>'+body+
 '<button type="button" id="cy-twentysevenslip-copy">COPY TWENTY-SEVEN SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentysevenslip-race">\u{1F3C1} RUN THE TWENTY-SEVEN</button>'+
 '<div class="cy-note" id="cy-twentysevenslip-msg" aria-live="polite"></div>'; }
function batch3001HTML(){ return twentySevenSlipHTML(); }

/* v3002-v3013 TWENTY-EIGHT — whether your twenty-eight slips (28th) stack up vs every other pass */
function twentyEightSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[28]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Eight Slip weapon \u2014 twenty-eight slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Eight Slip fade \u2014 twenty-eight slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Eight Slip effect \u2014 twenty-eight slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentyEightSlipText(){ var t=twentyEightSlip();
 if(!t) return "SPOOL CLUB TWENTY-EIGHT SLIP\nLog full race days — this card checks whether your twenty-eight slips (28th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-EIGHT SLIP\nTwenty-Eight Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyEightSlipHTML(){ var t=twentyEightSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-eight slips (28th) stack up.</div>';
 else body='<div class="cy-note">2️⃣8️⃣ Twenty-Eight Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-eight slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffa726;margin:14px 0"><div class="cy-h" style="color:#ffa726">2️⃣8️⃣ TWENTY-EIGHT SLIP</div>'+body+
 '<button type="button" id="cy-twentyeightslip-copy">COPY TWENTY-EIGHT SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentyeightslip-race">\u{1F3C1} RUN THE TWENTY-EIGHT</button>'+
 '<div class="cy-note" id="cy-twentyeightslip-msg" aria-live="polite"></div>'; }
function batch3013HTML(){ return twentyEightSlipHTML(); }

/* v3014-v3025 TWENTY-NINE — whether your twenty-nine slips (29th) stack up vs every other pass */
function twentyNineSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[29]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Twenty-Nine Slip weapon \u2014 twenty-nine slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Twenty-Nine Slip fade \u2014 twenty-nine slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Twenty-Nine Slip effect \u2014 twenty-nine slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function twentyNineSlipText(){ var t=twentyNineSlip();
 if(!t) return "SPOOL CLUB TWENTY-NINE SLIP\nLog full race days — this card checks whether your twenty-nine slips (29th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB TWENTY-NINE SLIP\nTwenty-Nine Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function twentyNineSlipHTML(){ var t=twentyNineSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your twenty-nine slips (29th) stack up.</div>';
 else body='<div class="cy-note">2️⃣9️⃣ Twenty-Nine Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 twenty-nine slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffa726;margin:14px 0"><div class="cy-h" style="color:#ffa726">2️⃣9️⃣ TWENTY-NINE SLIP</div>'+body+
 '<button type="button" id="cy-twentynineslip-copy">COPY TWENTY-NINE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-twentynineslip-race">\u{1F3C1} RUN THE TWENTY-NINE</button>'+
 '<div class="cy-note" id="cy-twentynineslip-msg" aria-live="polite"></div>'; }
function batch3025HTML(){ return twentyNineSlipHTML(); }

/* v3026-v3037 THIRTY — whether your thirty slips (30th) stack up vs every other pass */
function thirtySlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[30]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Thirty Slip weapon \u2014 thirty slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Thirty Slip fade \u2014 thirty slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Thirty Slip effect \u2014 thirty slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function thirtySlipText(){ var t=thirtySlip();
 if(!t) return "SPOOL CLUB THIRTY SLIP\nLog full race days — this card checks whether your thirty slips (30th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRTY SLIP\nThirty Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirtySlipHTML(){ var t=thirtySlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your thirty slips (30th) stack up.</div>';
 else body='<div class="cy-note">3️⃣0️⃣ Thirty Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 thirty slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffa726;margin:14px 0"><div class="cy-h" style="color:#ffa726">3️⃣0️⃣ THIRTY SLIP</div>'+body+
 '<button type="button" id="cy-thirtyslip-copy">COPY THIRTY SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirtyslip-race">\u{1F3C1} RUN THE THIRTY</button>'+
 '<div class="cy-note" id="cy-thirtyslip-msg" aria-live="polite"></div>'; }
function batch3037HTML(){ return thirtySlipHTML(); }

/* v3038-v3049 THIRTY-ONE — whether your thirty-one slips (31st) stack up vs every other pass */
function thirtyOneSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[31]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Thirty-One Slip weapon \u2014 thirty-one slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Thirty-One Slip fade \u2014 thirty-one slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Thirty-One Slip effect \u2014 thirty-one slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function thirtyOneSlipText(){ var t=thirtyOneSlip();
 if(!t) return "SPOOL CLUB THIRTY-ONE SLIP\nLog full race days — this card checks whether your thirty-one slips (31st) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRTY-ONE SLIP\nThirty-One Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirtyOneSlipHTML(){ var t=thirtyOneSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your thirty-one slips (31st) stack up.</div>';
 else body='<div class="cy-note">3️⃣1️⃣ Thirty-One Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 thirty-one slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ffa726;margin:14px 0"><div class="cy-h" style="color:#ffa726">3️⃣1️⃣ THIRTY-ONE SLIP</div>'+body+
 '<button type="button" id="cy-thirtyoneslip-copy">COPY THIRTY-ONE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirtyoneslip-race">\u{1F3C1} RUN THE THIRTY-ONE</button>'+
 '<div class="cy-note" id="cy-thirtyoneslip-msg" aria-live="polite"></div>'; }
function batch3049HTML(){ return thirtyOneSlipHTML(); }

/* v3050-v3061 THIRTY-TWO — whether your thirty-two slips (32nd) stack up vs every other pass */
function thirtyTwoSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[32]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Thirty-Two Slip weapon \u2014 thirty-two slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Thirty-Two Slip fade \u2014 thirty-two slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Thirty-Two Slip effect \u2014 thirty-two slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function thirtyTwoSlipText(){ var t=thirtyTwoSlip();
 if(!t) return "SPOOL CLUB THIRTY-TWO SLIP\nLog full race days — this card checks whether your thirty-two slips (32nd) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRTY-TWO SLIP\nThirty-Two Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirtyTwoSlipHTML(){ var t=thirtyTwoSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your thirty-two slips (32nd) stack up.</div>';
 else body='<div class="cy-note">3️⃣2️⃣ Thirty-Two Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 thirty-two slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">3️⃣2️⃣ THIRTY-TWO SLIP</div>'+body+
 '<button type="button" id="cy-thirtytwoslip-copy">COPY THIRTY-TWO SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirtytwoslip-race">\u{1F3C1} RUN THE THIRTY-TWO</button>'+
 '<div class="cy-note" id="cy-thirtytwoslip-msg" aria-live="polite"></div>'; }
function batch3061HTML(){ return thirtyTwoSlipHTML(); }

/* v3062-v3073 THIRTY-THREE — whether your thirty-three slips (33rd) stack up vs every other pass */
function thirtyThreeSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[33]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Thirty-Three Slip weapon \u2014 thirty-three slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Thirty-Three Slip fade \u2014 thirty-three slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Thirty-Three Slip effect \u2014 thirty-three slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function thirtyThreeSlipText(){ var t=thirtyThreeSlip();
 if(!t) return "SPOOL CLUB THIRTY-THREE SLIP\nLog full race days — this card checks whether your thirty-three slips (33rd) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRTY-THREE SLIP\nThirty-Three Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirtyThreeSlipHTML(){ var t=thirtyThreeSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your thirty-three slips (33rd) stack up.</div>';
 else body='<div class="cy-note">3️⃣3️⃣ Thirty-Three Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 thirty-three slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#ba68c8;margin:14px 0"><div class="cy-h" style="color:#ba68c8">3️⃣3️⃣ THIRTY-THREE SLIP</div>'+body+
 '<button type="button" id="cy-thirtythreeslip-copy">COPY THIRTY-THREE SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirtythreeslip-race">\u{1F3C1} RUN THE THIRTY-THREE</button>'+
 '<div class="cy-note" id="cy-thirtythreeslip-msg" aria-live="polite"></div>'; }
function batch3073HTML(){ return thirtyThreeSlipHTML(); }

/* v3074-v3085 THIRTY-FOUR — whether your thirty-four slips (34th) stack up vs every other pass */
function thirtyFourSlip(){ var log=(S.passLog||[]).filter(function(r){return isFinite(r.et)&&r.et>0&&r.ts;}).slice().sort(function(a,b){return (a.ts||0)-(b.ts||0);});
 if(log.length<12) return null;
 var days={};
 log.forEach(function(r,i){ var d=new Date(r.ts),k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); (days[k]=days[k]||[]).push(i); });
 var mark={}; Object.keys(days).forEach(function(k){ var a=days[k]; a.forEach(function(idx,j){ var p=j+1,f=[34]; if(f.indexOf(p)>=0) mark[idx]=1; }); });
 var hit=[],other=[],bestHit=null;
 log.forEach(function(r,i){ if(mark[i]){ hit.push(r); if(!bestHit||r.et<bestHit.et)bestHit=r; } else other.push(r); });
 if(hit.length<2||other.length<3) return null;
 function side(a){var w=a.filter(function(r){return r.win;}).length;return{n:a.length,wins:w,winPct:w/a.length*100,avgEt:a.reduce(function(x,r){return x+r.et;},0)/a.length,best:Math.min.apply(null,a.map(function(r){return r.et;}))};}
 var A=side(hit),B=side(other),edge=A.winPct-B.winPct;
 var verdict=edge>=15?"\u{1F525} Thirty-Four Slip weapon \u2014 thirty-four slip passes win "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%.":edge<=-15?"\u{1F634} Thirty-Four Slip fade \u2014 thirty-four slip passes take only "+Math.round(A.winPct)+"% vs "+Math.round(B.winPct)+"%. Pace the session.":"\u2696\uFE0F No Thirty-Four Slip effect \u2014 thirty-four slip passes win "+Math.round(A.winPct)+"%, the rest "+Math.round(B.winPct)+"%. No effect either way.";
 return {hit:A,other:B,edge:edge,bestCar:bestHit?bestHit.car:"",verdict:verdict}; }
function thirtyFourSlipText(){ var t=thirtyFourSlip();
 if(!t) return "SPOOL CLUB THIRTY-FOUR SLIP\nLog full race days — this card checks whether your thirty-four slips (34th) stack up.\nRace me: spoolclubcars.com";
 return "SPOOL CLUB THIRTY-FOUR SLIP\nThirty-Four Slip passes: "+Math.round(t.hit.winPct)+"% wins ("+t.hit.wins+" of "+t.hit.n+") \u00B7 other passes: "+Math.round(t.other.winPct)+"% ("+t.other.wins+" of "+t.other.n+")\n"+t.verdict+"\nRace me: spoolclubcars.com"; }
function thirtyFourSlipHTML(){ var t=thirtyFourSlip(),body;
 if(!t) body='<div class="cy-note">Log full race days — this card checks whether your thirty-four slips (34th) stack up.</div>';
 else body='<div class="cy-note">3️⃣4️⃣ Thirty-Four Slip passes: <b>'+Math.round(t.hit.winPct)+'% wins</b> ('+t.hit.wins+' of '+t.hit.n+'), avg '+t.hit.avgEt.toFixed(2)+'s, best '+t.hit.best.toFixed(2)+'s'+(t.bestCar?' in '+esc(t.bestCar):'')+'.</div>'+
  '<div class="cy-note">\u{1F3C1} Other passes: <b>'+Math.round(t.other.winPct)+'% wins</b> ('+t.other.wins+' of '+t.other.n+'), avg '+t.other.avgEt.toFixed(2)+'s \u00B7 thirty-four slip edge '+(t.edge>=0?'+':'')+Math.round(t.edge)+' pts.</div>'+
  '<div class="cy-note"><b>'+esc(t.verdict)+'</b></div><div class="cy-note">Scope: your last 120 logged passes, grouped by local race day.</div>';
 return '<hr style="border-color:#26a69a;margin:14px 0"><div class="cy-h" style="color:#26a69a">3️⃣4️⃣ THIRTY-FOUR SLIP</div>'+body+
 '<button type="button" id="cy-thirtyfourslip-copy">COPY THIRTY-FOUR SLIP</button>'+
 '<button type="button" class="cy-go" id="cy-thirtyfourslip-race">\u{1F3C1} RUN THE THIRTY-FOUR</button>'+
 '<div class="cy-note" id="cy-thirtyfourslip-msg" aria-live="polite"></div>'; }
function batch3085HTML(){ return thirtyFourSlipHTML(); }

function cardHTML(){
 if(S.focus) return navHTML()+raceNightHTML()+nextHTML()+tonightHTML()+ladderHTML()+lifeHTML()+dailyGoalHTML()+focusHTML()+keysHTML()+loop5HTML();
 if(S.compact) return navHTML()+sec("ladder",tonightHTML()+ladderHTML())+lifeHTML()+todayHTML()+dailyGoalHTML()+bragHTML()+'<div class="cy-note">Compact mode — full card is one tap up top.</div>';
 return navHTML()+sec("look",themeHTML()+voteHTML())+"<hr style=\"border-color:#1c2a3d;margin:14px 0\">"+sec("train",ttHTML()+dialHTML()+shiftHTML()+nitroHTML()+burnoutHTML())+sec("crew",crewHTML())+sec("wall",trophyHTML()+missionHTML()+goalsHTML()+milestoneHTML()+checkinHTML()+winnerHTML())+sec("log",passLogHTML()+rivalryHTML()+pbHTML()+weekHTML())+sec("coach",coachHTML()+calloutHTML()+predictHTML()+rematchHTML())+sec("ladder",ladderHTML()+tonightHTML()+fridayHTML())+nextHTML()+trackHTML()+chaseHTML()+chantHTML()+respectHTML()+coinHTML()+distHTML()+gradeHTML()+spotHTML()+calmHTML()+oathHTML()+qualHTML()+trapHTML()+planHTML()+formHTML()+momentumHTML()+pickHTML()+noteHTML()+focusHTML()+exportHTML()+resetHTML()+reactHTML()+winRateHTML()+scoutHTML()+spreadHTML()+trapTrendHTML()+rotationHTML()+owlHTML()+comebackHTML()+bestPassHTML()+pledgeHTML()+keysHTML()+photoHTML()+shiftGradeHTML()+burnGradeHTML()+nitroGradeHTML()+dialRecHTML()+loyaltyHTML()+streakHTML()+respect2HTML()+rematch2HTML()+targetHTML()+lifeHTML()+todayHTML()+consistencyHTML()+batch3049HTML()+batch3061HTML()+batch3073HTML()+batch3085HTML()+foldHTML("deep","📊 DEEP STATS — TAP TO OPEN",batch3037HTML()+batch3025HTML()+batch3013HTML()+batch3001HTML()+batch2989HTML()+batch2977HTML()+batch2965HTML()+batch2953HTML()+batch2893HTML()+batch2881HTML()+batch2869HTML()+batch2857HTML()+batch2845HTML()+batch2833HTML()+batch2821HTML()+batch2809HTML()+batch2797HTML()+batch2785HTML()+batch2773HTML()+batch2761HTML()+batch2749HTML()+batch2737HTML()+batch2725HTML()+batch2713HTML()+batch2701HTML()+batch2689HTML()+batch2677HTML()+batch2665HTML()+batch2653HTML()+batch2641HTML()+batch2629HTML()+batch2617HTML()+batch2605HTML()+batch2593HTML()+batch2581HTML()+batch2569HTML()+batch2557HTML()+batch2545HTML()+batch2533HTML()+batch2521HTML()+batch2509HTML()+batch2497HTML()+batch2485HTML()+batch2473HTML()+batch2461HTML()+batch2449HTML()+batch2437HTML()+batch2425HTML()+batch2413HTML()+batch2401HTML()+batch2389HTML()+batch2377HTML()+batch2341HTML()+batch2329HTML()+batch2317HTML()+batch2305HTML()+batch2293HTML()+batch2281HTML()+batch2269HTML()+batch2257HTML()+batch2245HTML()+batch2233HTML()+batch2221HTML()+batch2209HTML()+batch2197HTML()+batch2185HTML()+batch2173HTML()+batch2161HTML()+batch2149HTML()+batch2137HTML()+batch2125HTML()+batch2113HTML()+batch2101HTML()+batch2089HTML()+batch2077HTML()+batch2065HTML()+batch2053HTML()+batch2041HTML()+batch2029HTML()+batch2017HTML()+batch2005HTML()+batch1993HTML()+batch1981HTML()+batch1969HTML()+batch1957HTML()+batch1945HTML()+batch1933HTML()+batch1921HTML()+batch1909HTML()+batch1897HTML()+batch1885HTML()+batch1873HTML()+batch1861HTML()+batch1849HTML()+batch1837HTML()+batch1825HTML()+batch1813HTML()+batch1801HTML()+batch1789HTML()+batch1777HTML()+batch1765HTML()+batch1753HTML()+batch1741HTML()+batch1729HTML()+batch1717HTML()+batch1705HTML()+batch1693HTML()+batch1681HTML()+batch1669HTML()+batch1657HTML()+batch1645HTML()+batch1633HTML()+batch1621HTML()+batch1609HTML()+batch1597HTML()+batch1585HTML()+batch1573HTML()+batch1561HTML()+batch1549HTML()+batch1537HTML()+batch1525HTML()+batch1513HTML()+batch1501HTML()+batch1489HTML()+batch1477HTML()+batch1465HTML()+batch1453HTML()+batch1441HTML()+batch1429HTML()+batch1417HTML()+batch1405HTML()+batch1393HTML()+batch1381HTML()+batch1369HTML()+batch1357HTML()+batch1345HTML()+batch1333HTML()+batch1321HTML()+batch1309HTML()+batch1297HTML()+batch1285HTML()+batch1273HTML()+batch1261HTML()+batch1249HTML()+batch1237HTML()+batch1225HTML()+batch1213HTML()+batch1201HTML()+batch1189HTML()+batch1177HTML()+batch1165HTML()+batch1141HTML()+batch1153HTML()+batch1129HTML()+batch1117HTML()+batch1093HTML()+batch1105HTML()+batch1069HTML()+batch1081HTML()+batch1045HTML()+batch1057HTML()+batch1021HTML()+batch1033HTML()+batch997HTML()+batch1009HTML()+batch973HTML()+batch985HTML()+batch925HTML()+batch937HTML()+batch949HTML()+batch961HTML()+batch817HTML()+batch829HTML()+batch841HTML()+batch853HTML()+batch865HTML()+batch877HTML()+batch889HTML()+batch901HTML()+batch913HTML()+batch697HTML()+batch709HTML()+batch721HTML()+batch733HTML()+batch745HTML()+batch757HTML()+batch769HTML()+batch781HTML()+batch793HTML()+batch805HTML()+batch565HTML()+batch577HTML()+batch589HTML()+batch601HTML()+batch613HTML()+batch625HTML()+batch637HTML()+batch649HTML()+batch661HTML()+batch673HTML()+batch685HTML()+batch349HTML()+batch361HTML()+batch373HTML()+batch385HTML()+batch409HTML()+batch433HTML()+batch445HTML()+sessionWLHTML()+batch457HTML()+batch469HTML()+batch481HTML()+batch493HTML()+batch505HTML()+batch517HTML()+batch529HTML()+batch541HTML()+batch553HTML())+loop5HTML()+bigTextHTML()+bragHTML(); }
function paintCard(force){
 var db=document.getElementById("drag-body"); if(!db) return;
 var card=document.getElementById("cy-card");
 if(!card){ card=document.createElement("div"); card.id="cy-card"; card.setAttribute("aria-label","Spool Club Clubhouse");
   var ps=document.getElementById("ps-card");
   if(ps&&ps.parentNode) ps.parentNode.insertBefore(card,ps.nextSibling);
   else db.parentNode.insertBefore(card,db); }
 var html=cardHTML();
 if(force||card.__html!==html){ card.__html=html; card.innerHTML=html; card.style.fontSize=(S.textLvl||(S.bigText?1:0))===2?"22px":(S.textLvl||(S.bigText?1:0))===1?"19px":""; card.classList.toggle("cy-hc",!!S.hiContrast); card.classList.toggle("cy-rm",!!S.reduceMotion); card.style.boxShadow=S.calm?"none":""; card.style.filter=S.calm?"saturate(.55)":"";
   var a=card.querySelector("#cy-start"),b=card.querySelector("#cy-launch");
   if(a) a.addEventListener("click",ttStart);
   if(b) b.addEventListener("click",ttLaunch);
   var sl=card.querySelector("#cy-dial"),arm=card.querySelector("#cy-arm");
   if(sl) sl.addEventListener("input",function(){ S.dial=+sl.value; save();
     var v=document.getElementById("cy-dial-val"); if(v) v.textContent=Number(S.dial).toFixed(2)+"s"; });
   if(arm) arm.addEventListener("click",function(){ S.dialArmed=+(S.dial||12.60); save(); paintCard(true);
     var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:"smooth",block:"start"}); });
   var cn=card.querySelector("#cy-crew-next");
   if(cn) cn.addEventListener("click",function(){ S.crewIx=((S.crewIx||0)+1)%3; save(); paintCard(true); });
   var ssa=card.querySelector("#cy-shift-start"),ssh=card.querySelector("#cy-shift-hit");
   if(ssa) ssa.addEventListener("click",ssStart);
   if(ssh) ssh.addEventListener("click",ssHit);
   card.querySelectorAll("[data-theme]").forEach(function(b){ b.addEventListener("click",function(){
     applyTheme(b.getAttribute("data-theme")); S.themeTries=S.themeTries||{}; S.themeTries[S.theme]=(S.themeTries[S.theme]||0)+1; save(); paintCard(true);
     try{ if(window.__spoolSfx&&window.__spoolSfx.fanfare) window.__spoolSfx.fanfare(); }catch(e){}
   }); });
   var vb=card.querySelector("#cy-vote");
   if(vb) vb.addEventListener("click",function(){ S.themeVotes=S.themeVotes||{};
     var cur=S.theme||"neon"; S.themeVotes[cur]=(S.themeVotes[cur]||0)+1; save(); paintCard(true);
     try{ if(window.__spoolArcade&&window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){} });
   var tn=card.querySelector("#cy-tonight"),sh=card.querySelector("#cy-shuffle");
   if(tn) tn.addEventListener("click",function(){ applyTheme(THEMES[(new Date().getDate()+new Date().getMonth())%THEMES.length].id); paintCard(true); });
   if(sh) sh.addEventListener("click",function(){ var pool=THEMES.filter(function(t){return t.id!==(S.theme||"neon");});
     applyTheme(pool[Math.floor(Math.random()*pool.length)].id); paintCard(true);
     try{ if(window.__spoolSfx&&window.__spoolSfx.fanfare) window.__spoolSfx.fanfare(); }catch(e){} });
   var ab=card.querySelector("#cy-apply-best");
   if(ab) ab.addEventListener("click",function(){ applyTheme(themeStats().best.id); paintCard(true); });
   card.querySelectorAll("[data-callout]").forEach(function(b){ b.addEventListener("click",function(){
     S.callout=b.getAttribute("data-callout"); save(); paintCard(true);
     var db2=document.getElementById("drag-body"); if(db2) db2.scrollIntoView({behavior:"smooth",block:"start"});
   }); });
   var ta=card.querySelector("#cy-tonight-all");
   if(ta) ta.addEventListener("click",function(){ applyTheme(THEMES[(new Date().getDate()+new Date().getMonth())%THEMES.length].id); paintCard(true); });
   var bg=card.querySelector("#cy-brag");
   if(bg) bg.addEventListener("click",function(){ var txt=bragText(),msg=document.getElementById("cy-brag-msg");
     function done(){ if(msg) msg.textContent="📋 Copied! Paste it anywhere, champ."; }
     if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done,function(){ if(msg) msg.textContent=txt; });
     else if(msg) msg.textContent=txt; });
   var cc=card.querySelector("#cy-callout-clear");
   if(cc) cc.addEventListener("click",function(){ S.callout=""; save(); paintCard(true); });
   card.querySelectorAll("[data-jump]").forEach(function(b){ b.addEventListener("click",function(){
     if(S.compact){ S.compact=false; save(); paintCard(true); }
     var t=document.getElementById("cy-sec-"+b.getAttribute("data-jump"));
     if(t) t.scrollIntoView({behavior:"smooth",block:"start"}); }); });
   var cp=card.querySelector("#cy-compact");
   if(cp) cp.addEventListener("click",function(){ S.compact=!S.compact; save(); paintCard(true); });
   var nsa=card.querySelector("#cy-nitro-start"),nsh=card.querySelector("#cy-nitro-hit");
   if(nsa) nsa.addEventListener("click",nsStart);
   if(nsh) nsh.addEventListener("click",nsHit);
   var rm=card.querySelector("#cy-rematch");
   if(rm) rm.addEventListener("click",function(){ var db3=document.getElementById("drag-body");
     if(db3) db3.scrollIntoView({behavior:"smooth",block:"start"}); });
   var bsa=card.querySelector("#cy-burn-start"),bsh=card.querySelector("#cy-burn-hit");
   if(bsa) bsa.addEventListener("click",bsStart);
   if(bsh) bsh.addEventListener("click",bsHit);
   var ci=card.querySelector("#cy-checkin");
   if(ci) ci.addEventListener("click",function(){ var today=dayKey();
     var y=new Date(); y.setDate(y.getDate()-1); var yk=dayKey(y);
     S.checkinStreak=(S.checkinLast===yk?(S.checkinStreak||0)+1:1); S.checkinLast=today; save(); paintCard(true);
     try{ if(window.__spoolArcade&&window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){} });
   card.querySelectorAll("details.cy-fold").forEach(function(d){ d.addEventListener("toggle",function(){ S["fold_"+d.getAttribute("data-fold")]=d.open; save(); }); });
   var bt=card.querySelector("#cy-bigtext");
   if(bt) bt.addEventListener("click",function(){ S.textLvl=((S.textLvl||(S.bigText?1:0))+1)%3; S.bigText=S.textLvl>0; save(); paintCard(true); });
   var lq=card.querySelector("#cy-logq"); if(lq) lq.addEventListener("change",function(){ S.logQuery=lq.value.slice(0,40); save(); paintCard(true); });
   card.querySelectorAll("[data-logsort]").forEach(function(b){ b.addEventListener("click",function(){ S.logSort=b.getAttribute("data-logsort"); save(); paintCard(true); }); });
   var scp=card.querySelector("#cy-sesscopy"); if(scp) scp.addEventListener("click",function(){ var txt=sessionSummaryText(),m=document.getElementById("cy-sess-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ if(m)m.textContent="📋 Session copied, champ."; },function(){ if(m)m.textContent=txt; }); else if(m)m.textContent=txt; });
   card.querySelectorAll("[data-logfilter]").forEach(function(b){ b.addEventListener("click",function(){ S.logFilter=b.getAttribute("data-logfilter"); save(); paintCard(true); }); });
   var mo=card.querySelector("#cy-motion"); if(mo) mo.addEventListener("click",function(){ S.reduceMotion=!S.reduceMotion; save(); paintCard(true); });
   var pl2=card.querySelector("#cy-plan"); if(pl2) pl2.addEventListener("click",function(){ var txt=racePlanText(),m=document.getElementById("cy-plan-msg");
     if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ if(m)m.textContent="📋 Race plan copied, champ."; },function(){ if(m)m.textContent=txt; });
     else if(m) m.textContent=txt; });
   var hc=card.querySelector("#cy-contrast"); if(hc) hc.addEventListener("click",function(){ S.hiContrast=!S.hiContrast; save(); paintCard(true); });
   card.querySelectorAll("[data-goal]").forEach(function(b){ b.addEventListener("click",function(){ S.dailyGoal=+b.getAttribute("data-goal"); save(); paintCard(true); }); });
   var tg=card.querySelector("#cy-target-set"); if(tg) tg.addEventListener("click",function(){ var best=lifeBest(); if(best) S.etTarget=Math.round(((S.etTarget||best)-0.10)*100)/100; save(); paintCard(true); });
   var tc=card.querySelector("#cy-target-clear"); if(tc) tc.addEventListener("click",function(){ S.etTarget=0; save(); paintCard(true); });
   var cv=card.querySelector("#cy-csv"); if(cv) cv.addEventListener("click",function(){ try{ var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csvText()],{type:"text/csv"})); a.download="spool-club-pass-log.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},4000); var m=document.getElementById("cy-export-msg"); if(m)m.textContent="⬇️ CSV downloaded, champ."; }catch(e){} });
   var rb=card.querySelector("#cy-restore"); if(rb) rb.addEventListener("click",function(){ try{ var bak=JSON.parse(localStorage.getItem(KEY+"_backup")||"null"); if(bak&&typeof bak==="object"){ S=bak; save(); if(S.theme)applyTheme(S.theme); paintCard(true); } }catch(e){} });


   var jsn=card.querySelector("#cy-json"); if(jsn) jsn.addEventListener("click",function(){ var txt=JSON.stringify({exported:new Date().toISOString(),passLog:S.passLog||[],rivalry:S.rivalry||{}},null,2),m=document.getElementById("cy-batch493-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Log JSON copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var cch=card.querySelector("#cy-coachcopy"); if(cch) cch.addEventListener("click",function(){ var txt=coachSummaryText(),m=document.getElementById("cy-batch493-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Coach summary copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var lcl=card.querySelector("#cy-logclear"); if(lcl) lcl.addEventListener("click",function(){ S.logQuery=""; S.logFilter=""; save(); paintCard(true); });

   var wkc=card.querySelector("#cy-weekcopy"); if(wkc) wkc.addEventListener("click",function(){ var txt=weeklyText(),m=document.getElementById("cy-batch505-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Weekly copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var scl=card.querySelector("#cy-sessclear"); if(scl) scl.addEventListener("click",function(){ try{["cy_sess_races","cy_sess_wins","cy_sess_losses","cy_sess_best"].forEach(function(k){sessionStorage.removeItem(k);}); sessionStorage.setItem("cy_sess_start",Date.now());}catch(e){} paintCard(true); });

   var bkp=card.querySelector("#cy-backup"); if(bkp) bkp.addEventListener("click",function(){ try{ var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify({exported:new Date().toISOString(),state:S,passLog:S.passLog||[],rivalry:S.rivalry||{}},null,2)],{type:"application/json"})); a.download="spool-club-backup.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},4000); var m=document.getElementById("cy-batch517-msg"); if(m)m.textContent="⬇️ Backup downloaded, champ."; }catch(e){} });
   var imb=card.querySelector("#cy-import-btn"),imf=card.querySelector("#cy-import");
   if(imb&&imf) imb.addEventListener("click",function(){ imf.click(); });
   if(imf) imf.addEventListener("change",function(){ var f=imf.files&&imf.files[0]; if(!f) return; var rd=new FileReader();
     rd.onload=function(){ var m=document.getElementById("cy-batch517-msg"); try{ var n=importLogData(JSON.parse(String(rd.result||""))); if(n<0){ if(m)m.textContent="⚠️ No pass log found in that file."; } else { paintCard(true); var m2=document.getElementById("cy-batch517-msg"); if(m2)m2.textContent="⬆️ Imported "+n+" passes, champ."; } }catch(e){ if(m)m.textContent="⚠️ That file is not valid JSON."; } };
     rd.readAsText(f); });
   var rdc=card.querySelector("#cy-readycopy"); if(rdc) rdc.addEventListener("click",function(){ var txt=readinessText(),m=document.getElementById("cy-batch517-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Readiness copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var kh=card.querySelector("#cy-keyshelp"); if(kh) kh.addEventListener("click",function(){ S.keysHelp=!S.keysHelp; save(); paintCard(true); });
   var pr=card.querySelector("#cy-print"); if(pr) pr.addEventListener("click",function(){ try{window.print();}catch(e){} });

   var alc=card.querySelector("#cy-allcopy"); if(alc) alc.addEventListener("click",function(){ var txt=allStatsText(),m=document.getElementById("cy-batch529-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 All stats copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var top=card.querySelector("#cy-top"); if(top) top.addEventListener("click",function(){ try{window.scrollTo({top:0,behavior:S.reduceMotion?"auto":"smooth"});}catch(e){} });

   var sec2=card.querySelector("#cy-seasoncopy"); if(sec2) sec2.addEventListener("click",function(){ var txt=seasonText(),m=document.getElementById("cy-batch541-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Season copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var jl=card.querySelector("#cy-jumplog"); if(jl) jl.addEventListener("click",function(){ var t=document.getElementById("cy-sec-log"); if(t)t.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });

   var trc=card.querySelector("#cy-trophycopy"); if(trc) trc.addEventListener("click",function(){ var txt=trophyText(),m=document.getElementById("cy-batch553-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Trophy copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var jc=card.querySelector("#cy-jumpcoach"); if(jc) jc.addEventListener("click",function(){ var t=document.getElementById("cy-sec-coach"); if(t)t.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var pa=card.querySelector("#cy-plan-arm"); if(pa) pa.addEventListener("click",function(){ var d=planDial(); if(d){ S.dial=d; S.dialArmed=d; save(); paintCard(true); var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); } });
   var pt=card.querySelector("#cy-plan-train"); if(pt) pt.addEventListener("click",function(){ if(S.focus||S.compact){S.focus=false;S.compact=false;save();paintCard(true);} var t=document.getElementById("cy-sec-train"); if(t)t.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var pc=card.querySelector("#cy-plan-copy"); if(pc) pc.addEventListener("click",function(){ var txt=raceNightText(),m=document.getElementById("cy-racenight-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Race-night plan copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var prc=card.querySelector("#cy-plan-race"); if(prc) prc.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rbk=card.querySelector("#cy-ready-backup"); if(rbk) rbk.addEventListener("click",function(){ try{ var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify({exported:new Date().toISOString(),state:S,passLog:S.passLog||[],rivalry:S.rivalry||{}},null,2)],{type:"application/json"})); a.download="spool-club-backup.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},4000); S.lastBackup=Date.now(); save(); paintCard(true); }catch(e){} });
   var rcp=card.querySelector("#cy-ready-copy"); if(rcp) rcp.addEventListener("click",function(){ var txt=saveHealthText(),m=document.getElementById("cy-ready-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Garage summary copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rth=card.querySelector("#cy-ready-theme"); if(rth) rth.addEventListener("click",function(){ applyTheme(THEMES[(new Date().getDate()+new Date().getMonth())%THEMES.length].id); paintCard(true); });
   var rco=card.querySelector("#cy-ready-compact"); if(rco) rco.addEventListener("click",function(){ S.compact=!S.compact; save(); paintCard(true); });
   var scc=card.querySelector("#cy-scout-copy"); if(scc) scc.addEventListener("click",function(){ var txt=scoutText(),m=document.getElementById("cy-scout-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Scout report copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var scr=card.querySelector("#cy-scout-race"); if(scr) scr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var fcp=card.querySelector("#cy-form-copy"); if(fcp) fcp.addEventListener("click",function(){ var txt=formText(),m=document.getElementById("cy-form-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Form report copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var frc=card.querySelector("#cy-form-race"); if(frc) frc.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rbc=card.querySelector("#cy-record-copy"); if(rbc) rbc.addEventListener("click",function(){ var txt=recordText(),m=document.getElementById("cy-record-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Record board copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rbr=card.querySelector("#cy-record-race"); if(rbr) rbr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var tgc=card.querySelector("#cy-targets-copy"); if(tgc) tgc.addEventListener("click",function(){ var txt=targetsText(),m=document.getElementById("cy-targets-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Targets copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var tgd=card.querySelector("#cy-targets-drill"); if(tgd) tgd.addEventListener("click",function(){ if(S.focus||S.compact){S.focus=false;S.compact=false;save();paintCard(true);} var t=document.getElementById("cy-sec-train"); if(t)t.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var tgr=card.querySelector("#cy-targets-race"); if(tgr) tgr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rvc=card.querySelector("#cy-rival-copy"); if(rvc) rvc.addEventListener("click",function(){ var txt=rivalText(),m=document.getElementById("cy-rival-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Rival ladder copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rvr=card.querySelector("#cy-rival-race"); if(rvr) rvr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rpc=card.querySelector("#cy-report-copy"); if(rpc) rpc.addEventListener("click",function(){ var txt=reportText(),m=document.getElementById("cy-report-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Report card copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rpd=card.querySelector("#cy-report-drill"); if(rpd) rpd.addEventListener("click",function(){ if(S.focus||S.compact){S.focus=false;S.compact=false;save();paintCard(true);} var t=document.getElementById("cy-sec-train"); if(t)t.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rpr=card.querySelector("#cy-report-race"); if(rpr) rpr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var hcp=card.querySelector("#cy-heat-copy"); if(hcp) hcp.addEventListener("click",function(){ var txt=heatText(),m=document.getElementById("cy-heat-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Heat sheet copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var hdr=card.querySelector("#cy-heat-drill"); if(hdr) hdr.addEventListener("click",function(){ if(S.focus||S.compact){S.focus=false;S.compact=false;save();paintCard(true);} var t=document.getElementById("cy-sec-train"); if(t)t.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var hrc=card.querySelector("#cy-heat-race"); if(hrc) hrc.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var pcp=card.querySelector("#cy-pass-copy"); if(pcp) pcp.addEventListener("click",function(){ var txt=passportText(),m=document.getElementById("cy-pass-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Passport copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var prc2=card.querySelector("#cy-pass-race"); if(prc2) prc2.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var slc=card.querySelector("#cy-slip-copy"); if(slc) slc.addEventListener("click",function(){ var txt=slipText(),m=document.getElementById("cy-slip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Slip audit copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var sld=card.querySelector("#cy-slip-drill"); if(sld) sld.addEventListener("click",function(){ if(S.focus||S.compact){S.focus=false;S.compact=false;save();paintCard(true);} var t=document.getElementById("cy-sec-train"); if(t)t.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var slr=card.querySelector("#cy-slip-race"); if(slr) slr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var secp=card.querySelector("#cy-season-copy"); if(secp) secp.addEventListener("click",function(){ var txt=seasonPtsText(),m=document.getElementById("cy-season-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Season points copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var serc=card.querySelector("#cy-season-race"); if(serc) serc.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var gcp=card.querySelector("#cy-garage-copy"); if(gcp) gcp.addEventListener("click",function(){ var txt=garageText(),m=document.getElementById("cy-garage-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Garage leaderboard copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var grc=card.querySelector("#cy-garage-race"); if(grc) grc.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var dlc=card.querySelector("#cy-diallab-copy"); if(dlc) dlc.addEventListener("click",function(){ var txt=dialLabText(),m=document.getElementById("cy-diallab-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Dial lab copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var dla=card.querySelector("#cy-diallab-arm"); if(dla) dla.addEventListener("click",function(){ var d=dialLab(); if(d){ S.dial=Math.round(d.median*100)/100; S.dialArmed=S.dial; save(); paintCard(true); var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); } });
   var dlr=card.querySelector("#cy-diallab-race"); if(dlr) dlr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ckc=card.querySelector("#cy-clock-copy"); if(ckc) ckc.addEventListener("click",function(){ var txt=clockText(),m=document.getElementById("cy-clock-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Clock splits copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ckr=card.querySelector("#cy-clock-race"); if(ckr) ckr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var stc=card.querySelector("#cy-stale-copy"); if(stc) stc.addEventListener("click",function(){ var txt=staleText(),m=document.getElementById("cy-stale-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Stale grudges copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var str=card.querySelector("#cy-stale-race"); if(str) str.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ttc=card.querySelector("#cy-traptruth-copy"); if(ttc) ttc.addEventListener("click",function(){ var txt=trapTruthText(),m=document.getElementById("cy-traptruth-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Trap truth copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ttr=card.querySelector("#cy-traptruth-race"); if(ttr) ttr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var wdc=card.querySelector("#cy-weekday-copy"); if(wdc) wdc.addEventListener("click",function(){ var txt=weekdayText(),m=document.getElementById("cy-weekday-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Weekday warrior copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var wdr=card.querySelector("#cy-weekday-race"); if(wdr) wdr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var opc=card.querySelector("#cy-opener-copy"); if(opc) opc.addEventListener("click",function(){ var txt=openerText(),m=document.getElementById("cy-opener-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Opener vs closer copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var opr=card.querySelector("#cy-opener-race"); if(opr) opr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var chc=card.querySelector("#cy-chemistry-copy"); if(chc) chc.addEventListener("click",function(){ var txt=chemistryText(),m=document.getElementById("cy-chemistry-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Car chemistry copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var chr=card.querySelector("#cy-chemistry-race"); if(chr) chr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var hlc=card.querySelector("#cy-hotlap-copy"); if(hlc) hlc.addEventListener("click",function(){ var txt=hotLapText(),m=document.getElementById("cy-hotlap-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Hot lap window copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var hlr=card.querySelector("#cy-hotlap-race"); if(hlr) hlr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var syc=card.querySelector("#cy-streak-copy"); if(syc) syc.addEventListener("click",function(){ var txt=streakText(),m=document.getElementById("cy-streak-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Streak anatomy copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var syr=card.querySelector("#cy-streak-race"); if(syr) syr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ppc=card.querySelector("#cy-pbprog-copy"); if(ppc) ppc.addEventListener("click",function(){ var txt=pbProgText(),m=document.getElementById("cy-pbprog-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 PB progression copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ppr=card.querySelector("#cy-pbprog-race"); if(ppr) ppr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rmc=card.querySelector("#cy-rematch2-copy"); if(rmc) rmc.addEventListener("click",function(){ var txt=rematchText(),m=document.getElementById("cy-rematch2-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Rematch edge copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rmr=card.querySelector("#cy-rematch2-race"); if(rmr) rmr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var bbc=card.querySelector("#cy-bounce-copy"); if(bbc) bbc.addEventListener("click",function(){ var txt=bounceText(),m=document.getElementById("cy-bounce-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Bounce-back board copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var bbr=card.querySelector("#cy-bounce-race"); if(bbr) bbr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ccc=card.querySelector("#cy-carcons-copy"); if(ccc) ccc.addEventListener("click",function(){ var txt=carConsText(),m=document.getElementById("cy-carcons-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Car consistency copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ccr=card.querySelector("#cy-carcons-race"); if(ccr) ccr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var swc=card.querySelector("#cy-sweet-copy"); if(swc) swc.addEventListener("click",function(){ var txt=sweetText(),m=document.getElementById("cy-sweet-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Sweet spot copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var swr=card.querySelector("#cy-sweet-race"); if(swr) swr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var pac=card.querySelector("#cy-pace-copy"); if(pac) pac.addEventListener("click",function(){ var txt=paceText(),m=document.getElementById("cy-pace-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Pace trend copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var par=card.querySelector("#cy-pace-race"); if(par) par.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var voc=card.querySelector("#cy-vol-copy"); if(voc) voc.addEventListener("click",function(){ var txt=volText(),m=document.getElementById("cy-vol-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Volatility index copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var vor=card.querySelector("#cy-vol-race"); if(vor) vor.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var coc=card.querySelector("#cy-come-copy"); if(coc) coc.addEventListener("click",function(){ var txt=comebackText(),m=document.getElementById("cy-come-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Comeback clock copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var cor=card.querySelector("#cy-come-race"); if(cor) cor.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var tlc=card.querySelector("#cy-traplad-copy"); if(tlc) tlc.addEventListener("click",function(){ var txt=trapLadderText(),m=document.getElementById("cy-traplad-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Trap ladder copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var tlr=card.querySelector("#cy-traplad-race"); if(tlr) tlr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rrc=card.querySelector("#cy-rest-copy"); if(rrc) rrc.addEventListener("click",function(){ var txt=restText(),m=document.getElementById("cy-rest-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Rest & rust copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rrr=card.querySelector("#cy-rest-race"); if(rrr) rrr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var shc=card.querySelector("#cy-shape-copy"); if(shc) shc.addEventListener("click",function(){ var txt=shapeText(),m=document.getElementById("cy-shape-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Session shape copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var shr=card.querySelector("#cy-shape-race"); if(shr) shr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var fwc=card.querySelector("#cy-firstwin-copy"); if(fwc) fwc.addEventListener("click",function(){ var txt=firstWinText(),m=document.getElementById("cy-firstwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 First-win clock copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var fwr=card.querySelector("#cy-firstwin-race"); if(fwr) fwr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var swc=card.querySelector("#cy-switch-copy"); if(swc) swc.addEventListener("click",function(){ var txt=switchText(),m=document.getElementById("cy-switch-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Switch cost copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var swr=card.querySelector("#cy-switch-race"); if(swr) swr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var lnc=card.querySelector("#cy-length-copy"); if(lnc) lnc.addEventListener("click",function(){ var txt=lengthText(),m=document.getElementById("cy-length-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Session length copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var lnr=card.querySelector("#cy-length-race"); if(lnr) lnr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var wpc=card.querySelector("#cy-weapon-copy"); if(wpc) wpc.addEventListener("click",function(){ var txt=weaponText(),m=document.getElementById("cy-weapon-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Main weapon copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var wpr=card.querySelector("#cy-weapon-race"); if(wpr) wpr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var thc=card.querySelector("#cy-thousand-copy"); if(thc) thc.addEventListener("click",function(){ var txt=thousandText(),m=document.getElementById("cy-thousand-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Milestone copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var thr=card.querySelector("#cy-thousand-race"); if(thr) thr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var frc=card.querySelector("#cy-frontier-copy"); if(frc) frc.addEventListener("click",function(){ var txt=frontierText(),m=document.getElementById("cy-frontier-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Frontier copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var frr=card.querySelector("#cy-frontier-race"); if(frr) frr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var mpc=card.querySelector("#cy-mps-copy"); if(mpc) mpc.addEventListener("click",function(){ var txt=mpsText(),m=document.getElementById("cy-mps-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Index copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var mpr=card.querySelector("#cy-mps-race"); if(mpr) mpr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var stc=card.querySelector("#cy-speedtells-copy"); if(stc) stc.addEventListener("click",function(){ var txt=speedTellsText(),m=document.getElementById("cy-speedtells-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Speed tells copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var str=card.querySelector("#cy-speedtells-race"); if(str) str.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var gmc=card.querySelector("#cy-gmix-copy"); if(gmc) gmc.addEventListener("click",function(){ var txt=garageMixText(),m=document.getElementById("cy-gmix-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="📋 Garage mix copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var gmr=card.querySelector("#cy-gmix-race"); if(gmr) gmr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var olc=card.querySelector("#cy-outlier-copy"); if(olc) olc.addEventListener("click",function(){ var txt=outlierText(),m=document.getElementById("cy-outlier-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Audit copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var olr=card.querySelector("#cy-outlier-race"); if(olr) olr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var tcc=card.querySelector("#cy-trapconv-copy"); if(tcc) tcc.addEventListener("click",function(){ var txt=trapConvText(),m=document.getElementById("cy-trapconv-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Conversion copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var tcr=card.querySelector("#cy-trapconv-race"); if(tcr) tcr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rhc=card.querySelector("#cy-rhythm-copy"); if(rhc) rhc.addEventListener("click",function(){ var txt=rhythmText(),m=document.getElementById("cy-rhythm-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rhythm copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rhr=card.querySelector("#cy-rhythm-race"); if(rhr) rhr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var hrc=card.querySelector("#cy-headroom-copy"); if(hrc) hrc.addEventListener("click",function(){ var txt=headroomText(),m=document.getElementById("cy-headroom-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Headroom copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var hrr=card.querySelector("#cy-headroom-race"); if(hrr) hrr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var wtc=card.querySelector("#cy-wintax-copy"); if(wtc) wtc.addEventListener("click",function(){ var txt=winTaxText(),m=document.getElementById("cy-wintax-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Win tax copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var wtr=card.querySelector("#cy-wintax-race"); if(wtr) wtr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var fsc=card.querySelector("#cy-field-copy"); if(fsc) fsc.addEventListener("click",function(){ var txt=fieldText(),m=document.getElementById("cy-field-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Field split copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var fsr=card.querySelector("#cy-field-race"); if(fsr) fsr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var scc=card.querySelector("#cy-secondcar-copy"); if(scc) scc.addEventListener("click",function(){ var txt=secondCarText(),m=document.getElementById("cy-secondcar-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Second-car edge copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var scr=card.querySelector("#cy-secondcar-race"); if(scr) scr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ckc=card.querySelector("#cy-closing-copy"); if(ckc) ckc.addEventListener("click",function(){ var txt=closingText(),m=document.getElementById("cy-closing-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Closing kick copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ckr=card.querySelector("#cy-closing-race"); if(ckr) ckr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var btc=card.querySelector("#cy-bestthree-copy"); if(btc) btc.addEventListener("click",function(){ var txt=bestThreeText(),m=document.getElementById("cy-bestthree-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Best-of-three copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var btr=card.querySelector("#cy-bestthree-race"); if(btr) btr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var scc2=card.querySelector("#cy-samecar-copy"); if(scc2) scc2.addEventListener("click",function(){ var txt=sameCarText(),m=document.getElementById("cy-samecar-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Same-car streak copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var scr2=card.querySelector("#cy-samecar-race"); if(scr2) scr2.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var flc=card.querySelector("#cy-freshlegs-copy"); if(flc) flc.addEventListener("click",function(){ var txt=freshLegsText(),m=document.getElementById("cy-freshlegs-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fresh legs copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var flr=card.querySelector("#cy-freshlegs-race"); if(flr) flr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rhc2=card.querySelector("#cy-rivalhop-copy"); if(rhc2) rhc2.addEventListener("click",function(){ var txt=rivalHopText(),m=document.getElementById("cy-rivalhop-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rival hop copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rhr2=card.querySelector("#cy-rivalhop-race"); if(rhr2) rhr2.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var wec=card.querySelector("#cy-weekend-copy"); if(wec) wec.addEventListener("click",function(){ var txt=weekendText(),m=document.getElementById("cy-weekend-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Weekend form copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var wer=card.querySelector("#cy-weekend-race"); if(wer) wer.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var tfc=card.querySelector("#cy-trapfloor-copy"); if(tfc) tfc.addEventListener("click",function(){ var txt=trapFloorText(),m=document.getElementById("cy-trapfloor-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Trap floor copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var tfr=card.querySelector("#cy-trapfloor-race"); if(tfr) tfr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ecc=card.querySelector("#cy-etceiling-copy"); if(ecc) ecc.addEventListener("click",function(){ var txt=etCeilingText(),m=document.getElementById("cy-etceiling-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} ET ceiling copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ecr=card.querySelector("#cy-etceiling-race"); if(ecr) ecr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var pbc=card.querySelector("#cy-payback-copy"); if(pbc) pbc.addEventListener("click",function(){ var txt=paybackText(),m=document.getElementById("cy-payback-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Payback ledger copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var pbr=card.querySelector("#cy-payback-race"); if(pbr) pbr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var lsc=card.querySelector("#cy-lossswitch-copy"); if(lsc) lsc.addEventListener("click",function(){ var txt=lossSwitchText(),m=document.getElementById("cy-lossswitch-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Loss switch copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var lsr=card.querySelector("#cy-lossswitch-race"); if(lsr) lsr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var odc=card.querySelector("#cy-oneanddone-copy"); if(odc) odc.addEventListener("click",function(){ var txt=oneAndDoneText(),m=document.getElementById("cy-oneanddone-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} One-and-done copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var odr=card.querySelector("#cy-oneanddone-race"); if(odr) odr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var wsc=card.querySelector("#cy-winswitch-copy"); if(wsc) wsc.addEventListener("click",function(){ var txt=winSwitchText(),m=document.getElementById("cy-winswitch-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Win switch copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var wsr=card.querySelector("#cy-winswitch-race"); if(wsr) wsr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ccc=card.querySelector("#cy-closerscut-copy"); if(ccc) ccc.addEventListener("click",function(){ var txt=closersCutText(),m=document.getElementById("cy-closerscut-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Closer's cut copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ccr=card.querySelector("#cy-closerscut-race"); if(ccr) ccr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var spc=card.querySelector("#cy-secondpass-copy"); if(spc) spc.addEventListener("click",function(){ var txt=secondPassText(),m=document.getElementById("cy-secondpass-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Second pass copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var spr=card.querySelector("#cy-secondpass-race"); if(spr) spr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var ppc=card.querySelector("#cy-pbpressure-copy"); if(ppc) ppc.addEventListener("click",function(){ var txt=pbPressureText(),m=document.getElementById("cy-pbpressure-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} PB pressure copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var ppr=card.querySelector("#cy-pbpressure-race"); if(ppr) ppr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var cdc=card.querySelector("#cy-cardebut-copy"); if(cdc) cdc.addEventListener("click",function(){ var txt=carDebutText(),m=document.getElementById("cy-cardebut-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Car debut copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var cdr=card.querySelector("#cy-cardebut-race"); if(cdr) cdr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var scdc=card.querySelector("#cy-singlecarday-copy"); if(scdc) scdc.addEventListener("click",function(){ var txt=singleCarDayText(),m=document.getElementById("cy-singlecarday-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Single-car day copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var scdr=card.querySelector("#cy-singlecarday-race"); if(scdr) scdr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rdc=card.querySelector("#cy-rivaldebut-copy"); if(rdc) rdc.addEventListener("click",function(){ var txt=rivalDebutText(),m=document.getElementById("cy-rivaldebut-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rival debut copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rdr=card.querySelector("#cy-rivaldebut-race"); if(rdr) rdr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var mdc=card.querySelector("#cy-marathonday-copy"); if(mdc) mdc.addEventListener("click",function(){ var txt=marathonDayText(),m=document.getElementById("cy-marathonday-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Marathon day copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var mdr=card.querySelector("#cy-marathonday-race"); if(mdr) mdr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var lrc=card.querySelector("#cy-layoffreturn-copy"); if(lrc) lrc.addEventListener("click",function(){ var txt=layoffReturnText(),m=document.getElementById("cy-layoffreturn-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Layoff return copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var lrr=card.querySelector("#cy-layoffreturn-race"); if(lrr) lrr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var rvc=card.querySelector("#cy-rivalvariety-copy"); if(rvc) rvc.addEventListener("click",function(){ var txt=rivalVarietyText(),m=document.getElementById("cy-rivalvariety-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rival variety copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var rvr=card.querySelector("#cy-rivalvariety-race"); if(rvr) rvr.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-samerival-copy"); if(_c) _c.addEventListener("click",function(){ var txt=sameRivalText(),m=document.getElementById("cy-samerival-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Same-rival streak copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-samerival-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-carvariety-copy"); if(_c) _c.addEventListener("click",function(){ var txt=carVarietyText(),m=document.getElementById("cy-carvariety-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Car variety copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-carvariety-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-matchuplock-copy"); if(_c) _c.addEventListener("click",function(){ var txt=matchupLockText(),m=document.getElementById("cy-matchuplock-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Matchup lock copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-matchuplock-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-mphpb-copy"); if(_c) _c.addEventListener("click",function(){ var txt=mphPbText(),m=document.getElementById("cy-mphpb-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} MPH PB chase copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-mphpb-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-gaptempo-copy"); if(_c) _c.addEventListener("click",function(){ var txt=gapTempoText(),m=document.getElementById("cy-gaptempo-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Gap tempo copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-gaptempo-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-doubleheader-copy"); if(_c) _c.addEventListener("click",function(){ var txt=doubleheaderText(),m=document.getElementById("cy-doubleheader-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Doubleheader copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-doubleheader-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-bookends-copy"); if(_c) _c.addEventListener("click",function(){ var txt=bookendsText(),m=document.getElementById("cy-bookends-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Bookends copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-bookends-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-cleansweep-copy"); if(_c) _c.addEventListener("click",function(){ var txt=cleanSweepText(),m=document.getElementById("cy-cleansweep-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Clean sweep copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-cleansweep-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-twodayform-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twoDayFormText(),m=document.getElementById("cy-twodayform-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Two-Day Form copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twodayform-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-oddeven-copy"); if(_c) _c.addEventListener("click",function(){ var txt=oddEvenText(),m=document.getElementById("cy-oddeven-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Odd/Even Pass copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-oddeven-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-hourhand-copy"); if(_c) _c.addEventListener("click",function(){ var txt=hourHandText(),m=document.getElementById("cy-hourhand-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Hour Hand copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-hourhand-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-staircase-copy"); if(_c) _c.addEventListener("click",function(){ var txt=staircaseDayText(),m=document.getElementById("cy-staircase-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Staircase Day copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-staircase-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-photofinish-copy"); if(_c) _c.addEventListener("click",function(){ var txt=photoFinishText(),m=document.getElementById("cy-photofinish-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Photo Finish copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-photofinish-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-peakhour-copy"); if(_c) _c.addEventListener("click",function(){ var txt=peakHourText(),m=document.getElementById("cy-peakhour-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Peak Hour copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-peakhour-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-repeatslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=repeatSlipText(),m=document.getElementById("cy-repeatslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Repeat Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-repeatslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-samedayrematch-copy"); if(_c) _c.addEventListener("click",function(){ var txt=sameDayRematchText(),m=document.getElementById("cy-samedayrematch-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Same-Day Rematch copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-samedayrematch-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-afterpb-copy"); if(_c) _c.addEventListener("click",function(){ var txt=afterPBText(),m=document.getElementById("cy-afterpb-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} After the PB copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-afterpb-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-consecutiverival-copy"); if(_c) _c.addEventListener("click",function(){ var txt=consecutiveRivalText(),m=document.getElementById("cy-consecutiverival-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Consecutive Rival copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-consecutiverival-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-trapjump-copy"); if(_c) _c.addEventListener("click",function(){ var txt=trapJumpText(),m=document.getElementById("cy-trapjump-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Trap Jump copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-trapjump-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-dustykeys-copy"); if(_c) _c.addEventListener("click",function(){ var txt=dustyKeysText(),m=document.getElementById("cy-dustykeys-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Dusty Keys copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-dustykeys-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-rivalreturn-copy"); if(_c) _c.addEventListener("click",function(){ var txt=rivalReturnText(),m=document.getElementById("cy-rivalreturn-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rival Return copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-rivalreturn-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-trapband-copy"); if(_c) _c.addEventListener("click",function(){ var txt=trapBandText(),m=document.getElementById("cy-trapband-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Trap Band copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-trapband-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-quickturn-copy"); if(_c) _c.addEventListener("click",function(){ var txt=quickTurnText(),m=document.getElementById("cy-quickturn-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Quick Turn copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-quickturn-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-weekendsplit-copy"); if(_c) _c.addEventListener("click",function(){ var txt=weekendSplitText(),m=document.getElementById("cy-weekendsplit-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Weekend Split copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-weekendsplit-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });


   var _c=card.querySelector("#cy-monthhalf-copy"); if(_c) _c.addEventListener("click",function(){ var txt=monthHalfText(),m=document.getElementById("cy-monthhalf-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Month Half copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-monthhalf-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-trapspread-copy"); if(_c) _c.addEventListener("click",function(){ var txt=trapSpreadText(),m=document.getElementById("cy-trapspread-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Trap Spread copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-trapspread-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-stepcheck-copy"); if(_c) _c.addEventListener("click",function(){ var txt=stepCheckText(),m=document.getElementById("cy-stepcheck-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Step Check copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-stepcheck-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-decimalluck-copy"); if(_c) _c.addEventListener("click",function(){ var txt=decimalLuckText(),m=document.getElementById("cy-decimalluck-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Decimal Luck copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-decimalluck-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-nemesistax-copy"); if(_c) _c.addEventListener("click",function(){ var txt=nemesisTaxText(),m=document.getElementById("cy-nemesistax-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Nemesis Tax copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-nemesistax-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-chargelaunch-copy"); if(_c) _c.addEventListener("click",function(){ var txt=chargeLaunchText(),m=document.getElementById("cy-chargelaunch-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Charge vs Launch copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-chargelaunch-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-rubbermatch-copy"); if(_c) _c.addEventListener("click",function(){ var txt=rubberMatchText(),m=document.getElementById("cy-rubbermatch-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rubber Match copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-rubbermatch-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-bracketbreaker-copy"); if(_c) _c.addEventListener("click",function(){ var txt=bracketBreakerText(),m=document.getElementById("cy-bracketbreaker-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Bracket Breaker copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-bracketbreaker-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-mirrorpass-copy"); if(_c) _c.addEventListener("click",function(){ var txt=mirrorPassText(),m=document.getElementById("cy-mirrorpass-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Mirror Pass copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-mirrorpass-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-boomerangcar-copy"); if(_c) _c.addEventListener("click",function(){ var txt=boomerangCarText(),m=document.getElementById("cy-boomerangcar-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Boomerang Car copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-boomerangcar-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-firstblood-copy"); if(_c) _c.addEventListener("click",function(){ var txt=firstBloodText(),m=document.getElementById("cy-firstblood-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} First Blood copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-firstblood-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-trapecho-copy"); if(_c) _c.addEventListener("click",function(){ var txt=trapEchoText(),m=document.getElementById("cy-trapecho-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Trap Echo copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-trapecho-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-sandwichrival-copy"); if(_c) _c.addEventListener("click",function(){ var txt=sandwichRivalText(),m=document.getElementById("cy-sandwichrival-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Sandwich Rival copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-sandwichrival-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-slipefficiency-copy"); if(_c) _c.addEventListener("click",function(){ var txt=slipEfficiencyText(),m=document.getElementById("cy-slipefficiency-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Slip Efficiency copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-slipefficiency-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-secondslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=secondSlipText(),m=document.getElementById("cy-secondslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Second Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-secondslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-traptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=trapTwinText(),m=document.getElementById("cy-traptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-traptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-thirdslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirdSlipText(),m=document.getElementById("cy-thirdslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Third Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirdslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-ettwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=etTwinText(),m=document.getElementById("cy-ettwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} ET Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-ettwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-fourthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=fourthSlipText(),m=document.getElementById("cy-fourthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fourth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-fourthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-rivaltwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=rivalTwinText(),m=document.getElementById("cy-rivaltwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rival Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-rivaltwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-fifthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=fifthSlipText(),m=document.getElementById("cy-fifthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fifth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-fifthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-rivaltraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=rivalTrapTwinText(),m=document.getElementById("cy-rivaltraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Rival Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-rivaltraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-sixthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=sixthSlipText(),m=document.getElementById("cy-sixthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Sixth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-sixthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-matchuptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=matchupTwinText(),m=document.getElementById("cy-matchuptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Matchup Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-matchuptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-seventhslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=seventhSlipText(),m=document.getElementById("cy-seventhslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Seventh Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-seventhslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-matchuptraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=matchupTrapTwinText(),m=document.getElementById("cy-matchuptraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Matchup Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-matchuptraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-eighthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=eighthSlipText(),m=document.getElementById("cy-eighthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Eighth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-eighthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-daytwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=dayTwinText(),m=document.getElementById("cy-daytwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Day Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-daytwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-ninthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=ninthSlipText(),m=document.getElementById("cy-ninthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Ninth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-ninthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-daytraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=dayTrapTwinText(),m=document.getElementById("cy-daytraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Day Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-daytraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-tenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=tenthSlipText(),m=document.getElementById("cy-tenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Tenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-tenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-weektwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=weekTwinText(),m=document.getElementById("cy-weektwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Week Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-weektwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-eleventhslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=eleventhSlipText(),m=document.getElementById("cy-eleventhslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Eleventh Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-eleventhslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-weektraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=weekTrapTwinText(),m=document.getElementById("cy-weektraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Week Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-weektraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-twelfthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twelfthSlipText(),m=document.getElementById("cy-twelfthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twelfth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twelfthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-monthtwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=monthTwinText(),m=document.getElementById("cy-monthtwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Month Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-monthtwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-thirteenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirteenthSlipText(),m=document.getElementById("cy-thirteenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Thirteenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirteenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-monthtraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=monthTrapTwinText(),m=document.getElementById("cy-monthtraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Month Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-monthtraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-fourteenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=fourteenthSlipText(),m=document.getElementById("cy-fourteenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fourteenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-fourteenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-yeartwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=yearTwinText(),m=document.getElementById("cy-yeartwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Year Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-yeartwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-fifteenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=fifteenthSlipText(),m=document.getElementById("cy-fifteenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fifteenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-fifteenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-yeartraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=yearTrapTwinText(),m=document.getElementById("cy-yeartraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Year Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-yeartraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-sixteenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=sixteenthSlipText(),m=document.getElementById("cy-sixteenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Sixteenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-sixteenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var _c=card.querySelector("#cy-quartertwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=quarterTwinText(),m=document.getElementById("cy-quartertwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Quarter Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-quartertwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-seventeenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=seventeenthSlipText(),m=document.getElementById("cy-seventeenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Seventeenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-seventeenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-quartertraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=quarterTrapTwinText(),m=document.getElementById("cy-quartertraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Quarter Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-quartertraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-eighteenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=eighteenthSlipText(),m=document.getElementById("cy-eighteenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Eighteenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-eighteenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-halftwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=halfTwinText(),m=document.getElementById("cy-halftwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Half Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-halftwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-nineteenthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=nineteenthSlipText(),m=document.getElementById("cy-nineteenthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Nineteenth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-nineteenthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-halftraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=halfTrapTwinText(),m=document.getElementById("cy-halftraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Half Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-halftraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentiethslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentiethSlipText(),m=document.getElementById("cy-twentiethslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twentieth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentiethslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-seasontwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=seasonTwinText(),m=document.getElementById("cy-seasontwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Season Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-seasontwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyfirstslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyFirstSlipText(),m=document.getElementById("cy-twentyfirstslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-First Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyfirstslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-seasontraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=seasonTrapTwinText(),m=document.getElementById("cy-seasontraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Season Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-seasontraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentysecondslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentySecondSlipText(),m=document.getElementById("cy-twentysecondslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Second Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentysecondslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-weekdaytwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=weekdayTwinText(),m=document.getElementById("cy-weekdaytwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Weekday Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-weekdaytwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentythirdslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyThirdSlipText(),m=document.getElementById("cy-twentythirdslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Third Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentythirdslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-weekdaytraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=weekdayTrapTwinText(),m=document.getElementById("cy-weekdaytraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Weekday Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-weekdaytraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyfourthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyFourthSlipText(),m=document.getElementById("cy-twentyfourthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Fourth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyfourthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-hourtwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=hourTwinText(),m=document.getElementById("cy-hourtwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Hour Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-hourtwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyfifthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyFifthSlipText(),m=document.getElementById("cy-twentyfifthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Fifth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyfifthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-hourtraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=hourTrapTwinText(),m=document.getElementById("cy-hourtraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Hour Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-hourtraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentysixthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentySixthSlipText(),m=document.getElementById("cy-twentysixthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Sixth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentysixthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-minutetwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=minuteTwinText(),m=document.getElementById("cy-minutetwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Minute Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-minutetwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyseventhslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentySeventhSlipText(),m=document.getElementById("cy-twentyseventhslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Seventh Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyseventhslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-minutetraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=minuteTrapTwinText(),m=document.getElementById("cy-minutetraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Minute Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-minutetraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyeighthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyEighthSlipText(),m=document.getElementById("cy-twentyeighthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Eighth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyeighthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-secondtwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=secondTwinText(),m=document.getElementById("cy-secondtwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Second Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-secondtwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyninthslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyNinthSlipText(),m=document.getElementById("cy-twentyninthslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Ninth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyninthslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-secondtraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=secondTrapTwinText(),m=document.getElementById("cy-secondtraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Second Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-secondtraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-thirtiethslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirtiethSlipText(),m=document.getElementById("cy-thirtiethslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Thirtieth Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirtiethslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-datetwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=dateTwinText(),m=document.getElementById("cy-datetwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Date Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-datetwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-finalslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=finalSlipText(),m=document.getElementById("cy-finalslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Final Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-finalslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-datetraptwin-copy"); if(_c) _c.addEventListener("click",function(){ var txt=dateTrapTwinText(),m=document.getElementById("cy-datetraptwin-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Date Trap Twin copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-datetraptwin-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-penultimateslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=penultimateSlipText(),m=document.getElementById("cy-penultimateslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Penultimate Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-penultimateslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-anchorslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=anchorSlipText(),m=document.getElementById("cy-anchorslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Anchor Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-anchorslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-quarterslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=quarterSlipText(),m=document.getElementById("cy-quarterslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Quarter Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-quarterslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-threequarterslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=threeQuarterSlipText(),m=document.getElementById("cy-threequarterslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Three-Quarter Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-threequarterslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-primeslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=primeSlipText(),m=document.getElementById("cy-primeslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Prime Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-primeslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-fibslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=fibSlipText(),m=document.getElementById("cy-fibslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fibonacci Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-fibslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-squareslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=squareSlipText(),m=document.getElementById("cy-squareslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Square Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-squareslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-trislip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=triSlipText(),m=document.getElementById("cy-trislip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Triangular Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-trislip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-cubicslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=cubicSlipText(),m=document.getElementById("cy-cubicslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Cubic Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-cubicslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-compositeslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=compositeSlipText(),m=document.getElementById("cy-compositeslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Composite Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-compositeslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-powerslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=powerSlipText(),m=document.getElementById("cy-powerslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Power Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-powerslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-luckysevenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=luckysevenSlipText(),m=document.getElementById("cy-luckysevenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Lucky Seven Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-luckysevenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-dozenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=dozenSlipText(),m=document.getElementById("cy-dozenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Dozen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-dozenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-perfecttenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=perfecttenSlipText(),m=document.getElementById("cy-perfecttenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Perfect Ten Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-perfecttenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-bakersdozenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=bakersdozenSlipText(),m=document.getElementById("cy-bakersdozenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Baker’s Dozen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-bakersdozenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-highfiveslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=highfiveSlipText(),m=document.getElementById("cy-highfiveslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} High Five Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-highfiveslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-sweetsixteenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=sweetsixteenSlipText(),m=document.getElementById("cy-sweetsixteenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Sweet Sixteen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-sweetsixteenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-tripleslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=tripleSlipText(),m=document.getElementById("cy-tripleslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Triple Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-tripleslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-quadslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=quadSlipText(),m=document.getElementById("cy-quadslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Quad Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-quadslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-sixpackslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=sixpackSlipText(),m=document.getElementById("cy-sixpackslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Six-Pack Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-sixpackslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-octaneslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=octaneSlipText(),m=document.getElementById("cy-octaneslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Octane Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-octaneslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-ninelivesslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=ninelivesSlipText(),m=document.getElementById("cy-ninelivesslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Nine Lives Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-ninelivesslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-elevenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=elevenSlipText(),m=document.getElementById("cy-elevenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Eleven Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-elevenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-fourteenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=fourteenSlipText(),m=document.getElementById("cy-fourteenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fourteen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-fourteenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-seventeenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=seventeenSlipText(),m=document.getElementById("cy-seventeenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Seventeen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-seventeenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-fifteenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=fifteenSlipText(),m=document.getElementById("cy-fifteenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Fifteen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-fifteenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-eighteenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=eighteenSlipText(),m=document.getElementById("cy-eighteenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Eighteen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-eighteenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-nineteenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=nineteenSlipText(),m=document.getElementById("cy-nineteenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Nineteen Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-nineteenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-scoreslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=scoreSlipText(),m=document.getElementById("cy-scoreslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Score Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-scoreslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-blackjackslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=blackjackSlipText(),m=document.getElementById("cy-blackjackslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Blackjack Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-blackjackslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-thirtyfourslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirtyFourSlipText(),m=document.getElementById("cy-thirtyfourslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Thirty-Four Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirtyfourslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-thirtythreeslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirtyThreeSlipText(),m=document.getElementById("cy-thirtythreeslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Thirty-Three Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirtythreeslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-thirtytwoslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirtyTwoSlipText(),m=document.getElementById("cy-thirtytwoslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Thirty-Two Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirtytwoslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentythreeslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyThreeSlipText(),m=document.getElementById("cy-twentythreeslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Three Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentythreeslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentytwoslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyTwoSlipText(),m=document.getElementById("cy-twentytwoslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Two Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentytwoslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyfourslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyFourSlipText(),m=document.getElementById("cy-twentyfourslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Four Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyfourslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyfiveslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyFiveSlipText(),m=document.getElementById("cy-twentyfiveslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Five Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyfiveslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentysixslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentySixSlipText(),m=document.getElementById("cy-twentysixslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Six Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentysixslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentysevenslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentySevenSlipText(),m=document.getElementById("cy-twentysevenslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Seven Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentysevenslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentyeightslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyEightSlipText(),m=document.getElementById("cy-twentyeightslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Eight Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentyeightslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-twentynineslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=twentyNineSlipText(),m=document.getElementById("cy-twentynineslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Twenty-Nine Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-twentynineslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-thirtyslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirtySlipText(),m=document.getElementById("cy-thirtyslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Thirty Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirtyslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
      var _c=card.querySelector("#cy-thirtyoneslip-copy"); if(_c) _c.addEventListener("click",function(){ var txt=thirtyOneSlipText(),m=document.getElementById("cy-thirtyoneslip-msg"); if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){if(m)m.textContent="\u{1F4CB} Thirty-One Slip copied, champ.";},function(){if(m)m.textContent=txt;}); else if(m)m.textContent=txt; });
   var _r=card.querySelector("#cy-thirtyoneslip-race"); if(_r) _r.addEventListener("click",function(){ var db=document.getElementById("drag-body"); if(db) db.scrollIntoView({behavior:S.reduceMotion?"auto":"smooth",block:"start"}); });
   var nx=card.querySelector("#cy-next"); if(nx) nx.addEventListener("click",function(){ var db4=document.getElementById("drag-body"); if(db4) db4.scrollIntoView({behavior:"smooth",block:"start"}); });
   var ch=card.querySelector("#cy-chant"); if(ch) ch.addEventListener("click",function(){ S.chants=(S.chants||0)+1; save(); paintCard(true); try{ if(window.__spoolArcade&&window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){} });
   var rp=card.querySelector("#cy-respect"); if(rp) rp.addEventListener("click",function(){ S.respect=(S.respect||0)+1; save(); paintCard(true); });
   var cm=card.querySelector("#cy-calm"); if(cm) cm.addEventListener("click",function(){ S.calm=!S.calm; save(); paintCard(true); });

   var fo=card.querySelector("#cy-focus"); if(fo) fo.addEventListener("click",function(){ S.focus=!S.focus; save(); paintCard(true); });
   var nt=card.querySelector("#cy-note"); if(nt) nt.addEventListener("change",function(){ S.tuneNote=nt.value.slice(0,90); save(); var m=document.getElementById("cy-note-msg"); if(m) m.innerHTML=S.tuneNote?"Saved: <b>"+esc(S.tuneNote)+"</b>":""; });
   var ex=card.querySelector("#cy-export"); if(ex) ex.addEventListener("click",function(){ var txt=exportText(),m=document.getElementById("cy-export-msg");
     if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ if(m)m.textContent="📋 Copied, champ."; },function(){ if(m)m.textContent=txt; });
     else if(m) m.textContent=txt; });
   var rs=card.querySelector("#cy-reset"); if(rs) rs.addEventListener("click",function(){
     if(!S.__resetArm){ S.__resetArm=true; paintCard(true); setTimeout(function(){ if(S.__resetArm){S.__resetArm=false;paintCard(true);} },4000); return; }
     try{ localStorage.setItem(KEY+"_backup",JSON.stringify(S)); }catch(e){} var keepTheme=S.theme; S={theme:keepTheme}; save(); applyTheme(keepTheme); paintCard(true); });
   var pl=card.querySelector("#cy-pledge"); if(pl) pl.addEventListener("click",function(){ S.pledges=(S.pledges||0)+1; save(); paintCard(true); try{ if(window.__spoolArcade&&window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){} });
   var shb=card.querySelector("#cy-share");
   if(shb) shb.addEventListener("click",function(){ var txt=bragText(),msg=document.getElementById("cy-brag-msg");
     if(navigator.share) navigator.share({title:"Spool Club",text:txt,url:"https://spoolclubcars.com"}).catch(function(){});
     else if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ if(msg) msg.textContent="📋 Copied — share sheet unavailable here."; });
     else if(msg) msg.textContent=txt; }); }
}
var raf=0,lastPaint=0;
function soon(){ if(document.hidden) return; if(raf) return; var wait=Math.max(0,200-(Date.now()-lastPaint));
 raf=setTimeout(function(){ raf=requestAnimationFrame(function(){ raf=0; lastPaint=Date.now(); paintCard(false); }); },wait); }
if(window.MutationObserver) new MutationObserver(soon).observe(document.body,{childList:true,subtree:false});

if(!window.__cyKeys){ window.__cyKeys=true; document.addEventListener("keydown",function(e){
 var t=e.target; if(t&&(/INPUT|TEXTAREA|SELECT/.test(t.tagName||"")||t.isContentEditable)) return;
 if(e.metaKey||e.ctrlKey||e.altKey) return; var k=(e.key||"").toLowerCase();
 if(k==="c"){ S.compact=!S.compact; save(); paintCard(true); }
 else if(k==="f"){ S.focus=!S.focus; save(); paintCard(true); }
 else if(k==="d"){ S.fold_deep=!S.fold_deep; save(); paintCard(true); }
 else if(k==="m"){ S.reduceMotion=!S.reduceMotion; save(); paintCard(true); }
 else if(k==="h"){ S.hiContrast=!S.hiContrast; save(); paintCard(true); }
 else if(k==="+"||k==="="){ S.textLvl=((S.textLvl||(S.bigText?1:0))+1)%3; S.bigText=S.textLvl>0; save(); paintCard(true); }
 else if(k==="?"){ S.keysHelp=!S.keysHelp; save(); paintCard(true); }
 else if(k==="t"){ applyTheme(THEMES[(new Date().getDate()+new Date().getMonth())%THEMES.length].id); paintCard(true); }
}); }
paintCard(false); setTimeout(function(){paintCard(false);},800);
window.__spoolCycles={version:3085,state:function(){return JSON.parse(JSON.stringify(S));},themes:THEMES,applyTheme:applyTheme};
})();
