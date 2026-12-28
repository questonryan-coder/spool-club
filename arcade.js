// Spool Club ARCADE LAYER v232 — initials ceremony, rival taunts,
// win-streak fire, perfect-shift combo, crowd chant. Local only:
// scores live on this device (spoolclub_arcade_v1), never faked.
(function(){
"use strict";
var KEY="spoolclub_arcade_v1";
function load(){ try{ var s=JSON.parse(localStorage.getItem(KEY)||"null"); if(s&&typeof s==="object") return s; }catch(e){}
 return {ini:"AAA",scores:[],winStreak:0,bestWinStreak:0,comboBest:0,tauntIx:0}; }
var S=load();
if(!Array.isArray(S.scores)) S.scores=[];
if(!S.pb||typeof S.pb!=="object"){ S.pb={}; S.scores.forEach(function(r){ if(r&&r.car&&(S.pb[r.car]===undefined||r.et<S.pb[r.car])) S.pb[r.car]=r.et; }); } /* v9925: per-car bests, seeded from the board — the board only holds runs the player chose to SAVE, so finish() maintains this map on every counted run; it is the player's real best in each car, saved or not */
var ceremonyCtl=null; /* v9925 GAUNTLET FIX (finding #1, the trapping half): the open ceremony's screen + closer — flowTick dismisses it the moment the player changes screens, so it can never follow them across the club */
function save(){ if(window.__spoolSaveDefer&&window.__spoolSaveDefer(KEY,S)) return; /* v9909 ruling 7: mid-race combo saves buffer into the race-save flush (see index.html) — the combo state object itself is untouched */ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }

var css=[
"#arcade-fire,#arcade-combo,#arcade-chant{position:fixed;z-index:97;pointer-events:none;font-weight:900;letter-spacing:.06em;border-radius:999px;padding:6px 14px;text-shadow:0 2px 0 #000;opacity:0;transition:opacity .25s}",
"#arcade-fire{top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;background:linear-gradient(180deg,rgba(120,30,0,.68),rgba(60,10,0,.68) /* v4629 fire translucent */);border:2px solid #ff7a1a;color:#ffd23f;font-size:17px;box-shadow:0 0 12px rgba(255,110,0,.35) /* v5373 fire glow slim */}",
"#arcade-fire.on{opacity:1;animation:arcFire .5s ease-in-out infinite alternate}",
"@keyframes arcFire{from{transform:scale(1) rotate(-1deg)}to{transform:scale(1.09) rotate(1deg)}}",
"#arcade-combo{top:calc(env(safe-area-inset-top,0px) + 10px);left:12px;background:linear-gradient(180deg,rgba(6,60,30,.68),rgba(4,32,18,.68));border:1px solid rgba(55,214,122,.8);color:#b6ffd2;font-size:16px;box-shadow:0 0 12px rgba(55,214,122,.35) /* v4581 combo translucent */}",
"#arcade-combo.on{opacity:1}#arcade-combo.pop{animation:arcPop .3s ease-out}",
"@keyframes arcPop{0%{transform:scale(1.45)}100%{transform:scale(1)}}",
"#arcade-chant{left:50%;transform:translateX(-50%);bottom:calc(var(--cab-h,0px) + 18px);background:rgba(5,8,14,.68);border:2px solid #f5c542 /* v4629 chant translucent */;color:#ffe27a;font-size:clamp(17px,4.5vw,26px);white-space:nowrap}",
"#arcade-chant.on{opacity:1;animation:arcChant .34s ease-in-out 6 alternate}",
"@keyframes arcChant{from{transform:translateX(-50%) scale(1)}to{transform:translateX(-50%) scale(1.08)}}",
"#arcade-ceremony{position:fixed;inset:0;z-index:220;display:flex;align-items:center;justify-content:center;background:rgba(3,5,10,.38) /* v5061 ceremony backdrop translucent slim, result strip shows through */;padding:10px}",
".arc-card{background:linear-gradient(180deg,rgba(20,27,42,.82),rgba(10,14,22,.78)) /* v5061 ceremony card translucent slim */;border:3px solid #f5c542;border-radius:20px;box-shadow:0 0 24px rgba(245,197,66,.32),inset 0 1px 0 rgba(255,255,255,.2);padding:16px 18px;text-align:center;max-width:min(460px,94vw);max-height:calc(100dvh - 20px);overflow:hidden;color:#e8ecf1}",
".arc-title{font-weight:900;font-style:italic;font-size:clamp(24px,6vw,34px);color:#ffd23f;text-shadow:0 3px 0 #7a3c00,0 0 24px rgba(255,160,0,.7);letter-spacing:.03em}",
".arc-sub{color:#9fb0c3;font-size:14px;margin:6px 0 14px}",
".arc-slots{display:flex;gap:14px;justify-content:center;margin:8px 0 16px}",
".arc-slot{display:flex;flex-direction:column;align-items:center;gap:4px}",
".arc-letter{font-size:52px;font-weight:900;width:72px;height:76px;line-height:76px;background:rgba(5,7,13,.82) /* v5181 initials letter translucent slim */;border:2px solid #37c8ff;border-radius:14px;color:#fff;text-shadow:0 0 16px rgba(55,200,255,.8)}",
".arc-arrow{min-width:56px;min-height:44px;font-size:20px;font-weight:900;border-radius:12px;border:2px solid #2a3342;background:rgba(26,34,51,.82) /* v5421 ceremony arrows translucent slim, result strip shows through */;color:#ffe27a;cursor:pointer}",
".arc-arrow:focus-visible,.arc-save:focus-visible,.arc-skip:focus-visible{outline:3px solid #37c8ff;outline-offset:3px}",
".arc-save{min-height:52px;padding:0 26px;font-size:17px;font-weight:900;border-radius:999px;border:0;background:linear-gradient(180deg,rgba(255,210,63,.88),rgba(245,166,35,.88)) /* v5421 ceremony save translucent slim */;color:#2a1800;cursor:pointer;box-shadow:0 4px 12px rgba(245,166,35,.32)}",
".arc-skip{min-height:52px;padding:0 18px;font-size:15px;font-weight:800;border-radius:999px;border:2px solid #2a3342;background:transparent;color:#9fb0c3;cursor:pointer;margin-left:10px}",
".arc-table{margin:14px auto 4px;max-width:340px;text-align:left;font-size:15px}",
".arc-table div{display:flex;justify-content:space-between;gap:10px;padding:4px 2px;border-top:1px solid #1c2431}",
"@media(prefers-reduced-motion:reduce){#arcade-fire.on,#arcade-combo.pop,#arcade-chant.on{animation:none}}",
"@media(max-height:560px){.arc-letter{font-size:34px;width:54px;height:52px;line-height:52px}.arc-arrow{min-height:40px}.arc-title{font-size:22px}.arc-slots{margin:4px 0 8px}.arc-table{display:none}}",
"body.reduced-motion #arcade-fire.on,body.reduced-motion #arcade-combo.pop,body.reduced-motion #arcade-chant.on{animation:none}",
"#arcade-continue{border-color:var(--crew-accent,#f5c542)!important;box-shadow:0 0 18px var(--crew-glow,transparent)}",
"body.race-live #arcade-fire,body.race-live #arcade-chant{display:none!important} /* v3421 one banner at a time */",
"body.race-result #arcade-fire,body.race-result #arcade-chant,body.race-result #arcade-combo,body.race-fs #arcade-fire,body.race-fs #arcade-chant,body.race-fs #arcade-combo{display:none!important} /* v4965 fire/chant/combo never over result slip/fs */",
"body.race-running #arcade-ceremony,body.race-live:not(.race-result) #arcade-ceremony{display:none!important} /* v4773 initials never cover a pass */",
"body.race-live .screen-bar,body.race-running .screen-bar,body.race-fs .screen-bar{display:none!important} /* v5037 nothing blocks: screen-bar MENU chrome never over staging/pass/fs */",
".screen-bar{background:rgba(10,12,16,.62)!important;box-shadow:0 4px 10px rgba(0,0,0,.28)!important} /* v5037 screen-bar translucent slim */",
"#jumpbar{background:rgba(10,12,16,.62)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important} /* v5061 jumpbar blur off, strip/menu shows through */",
"body.race-live #arcade-combo{top:auto;left:8px;bottom:calc(var(--cab-h,120px) + 52px);font-size:12px;padding:4px 10px;opacity:0}body.race-live #arcade-combo.on{opacity:.62} /* v4629 combo ghost edge */ /* v4461 combo off lane plate, edge above deck */",
"@media(orientation:landscape) and (max-height:600px){#arcade-combo{top:auto;bottom:calc(var(--cab-h,120px) + 52px);left:8px;font-size:12px;padding:4px 10px}#arcade-fire{top:86px;right:10px;font-size:13px}#arcade-chant{bottom:auto;top:70px;font-size:16px}}", /* v3421 pills below lane plates, never on them */
"#arcade-continue{position:fixed;z-index:98;left:50%;transform:translateX(-50%);bottom:calc(var(--cab-h,120px) + 14px);background:rgba(5,8,14,.95) /* v9892 solid card (owner phone audit Dec 21): the translucent pill let the founder hub card behind it garble the countdown — the continue prompt is one solid card now, readable over anything */;border:2px solid #f5c542;color:#ffe27a;font-weight:900;letter-spacing:.05em;border-radius:16px;padding:10px 20px;font-size:15px;line-height:1.3;text-align:center;max-width:92vw;box-shadow:0 8px 22px rgba(0,0,0,.55);pointer-events:none;opacity:0;transition:opacity .25s}",
"#arcade-continue.on{opacity:1}",
"@media(orientation:landscape) and (max-height:600px){#arcade-continue{left:auto;right:12px;transform:none;bottom:calc(var(--cab-h,120px) + 10px);font-size:13px;padding:6px 13px}}",
"body.race-fs #arcade-continue{top:calc(env(safe-area-inset-top,0px) + 6px);bottom:auto;font-size:13px;padding:6px 14px;background:rgba(5,8,14,.42);text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.95)} /* v4965 continue pill top edge in fs, never over timeslip buttons */ /* CLOSURE PASS T2: the v4965 top dock is UNCHANGED, but at phone width the centred pill spans both canvas lane plates and its v9892 solid .95 ground buried their inner ET/MPH digits for the pill's whole life. Layering fix only: in the fs top dock the pill goes translucent (.42) with a hard text shadow — the plates' bright digits read through it and the pill's own gold text stays readable over them. The non-fs dock keeps the v9892 solid card (it sits over hub content, not readouts). */",
"@media(prefers-reduced-motion:reduce){#arcade-continue{transition:none}}"
].join("\n");
var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
function pill(id){ var d=document.createElement("div"); d.id=id; d.setAttribute("aria-hidden","true"); document.body.appendChild(d); return d; }
var fireEl=pill("arcade-fire"), comboEl=pill("arcade-combo"), chantEl=pill("arcade-chant");
var comboTimer=0, chantAt=0;

function paintFire(){
 if(S.winStreak>=2){ fireEl.textContent="WIN STREAK ×"+S.winStreak; fireEl.classList.add("on"); }
 else fireEl.classList.remove("on");
 document.body.classList.toggle("spool-on-fire",S.winStreak>=3);
}
function combo(n){
 n=n|0;
 if(n>S.comboBest){ S.comboBest=n; save(); }
 if(n>=2){ comboEl.textContent="PERFECT COMBO ×"+n; comboEl.classList.add("on");
  comboEl.classList.remove("pop"); void comboEl.offsetWidth; comboEl.classList.add("pop");
  clearTimeout(comboTimer); comboTimer=setTimeout(function(){ comboEl.classList.remove("on"); },2600);
 } else comboEl.classList.remove("on");
 return n;
}
function chant(why){
 var now=Date.now(); if(now-chantAt<8000) return false; chantAt=now;
 chantEl.textContent="SPOOL! SPOOL! SPOOL!";
 chantEl.classList.remove("on"); void chantEl.offsetWidth; chantEl.classList.add("on");
 setTimeout(function(){ chantEl.classList.remove("on"); },2400);
 try{ if(window.__spoolSfx&&window.__spoolSfx.crowdChant) window.__spoolSfx.crowdChant(why==="win"?1:0.7); }catch(e){}
 return true;
}
/* v3421 rival personality: deterministic voice per rival car — same
   rival, same mouth, every visit. Cocky / ice-cold / technician. */
var VOICES=[
 ["“Nice paint. Shame about the driver.”","“Hope you brought a timeslip to cry into.”","“That's your launch face? Bold.”","“I'll wave at the stripe. From the far side.”"],
 ["“Green light's coming. Try to be awake for it.”","“Cute. Now watch a real holeshot.”","“Bring boost. You'll need every pound.”","“No speeches. Just the stripe.”"],
 ["“My turbos spool faster than your excuses.”","“I logged your ET. It's a rounding error.”","“Traction is a science. You're an experiment.”","“Shift when you want. Physics already decided.”"]
];
function taunt(rivalName){
 var name=String(rivalName||"RIVAL"), h=0;
 for(var i=0;i<name.length;i++) h=(h*31+name.charCodeAt(i))>>>0;
 var voice=VOICES[h%VOICES.length];
 var ix=(S.tauntIx=(S.tauntIx||0)+1); save();
 return name.toUpperCase()+" "+voice[ix%voice.length];
}

/* v4053 characters: every rival car has a driver persona — title,
   catchphrase when they win, catchphrase when they lose. Deterministic
   per car: same rival, same character, every visit. Hero cars get the
   same treatment via character() on the pick. */
var PERSONAS=[
 {title:"THE SHOWOFF",win:"“Told you. Frame the slip.”",lose:"“Rematch. Now. I wasn't ready.”"},
 {title:"THE ICEBOX",win:"“As calculated.”",lose:"“...Run it back.”"},
 {title:"THE PROFESSOR",win:"“Physics sends its regards.”",lose:"“Interesting. Adjusting variables.”"},
 {title:"THE STREET KING",win:"“My strip. My rules. My slip.”",lose:"“You got lucky on my strip.”"},
 {title:"THE GHOST",win:"“You never saw me leave.”",lose:"“Even ghosts blink sometimes.”"},
 {title:"THE BOOST ADDICT",win:"“MORE BOOST. ALWAYS MORE BOOST.”",lose:"“I need a bigger turbo. And a rematch.”"}
];
function character(name){
 var n=String(name||"RIVAL"),h=0;
 for(var i=0;i<n.length;i++) h=(h*31+n.charCodeAt(i))>>>0;
 var p=PERSONAS[h%PERSONAS.length];
 return {name:n,title:p.title,winLine:p.win,loseLine:p.lose,voice:h%VOICES.length};
}
function verdict(name,playerWon){
 var c=character(name);
 return "<br><span style='font-size:13.5px'><b>"+esc(c.name.toUpperCase())+" · "+c.title+"</b> — "+esc(playerWon?c.loseLine:c.winLine)+"</span>";
}

/* v4053 SPOOL CREW — original rival stable (no borrowed IP): six crew
   racers with nicknames, colors, home strips, trash talk. Every rival
   car belongs to a crew member deterministically; season standings
   track your W-L against each crew member locally. */
var CREW=[
 {nick:"VESPER",color:"#ff2e88",home:"Neon Mile",talk:"“I race after dark. You're just visiting.”"},
 {nick:"COPPER",color:"#ff9a3c",home:"Foundry Strip",talk:"“Built, not bought. Beat that.”"},
 {nick:"STATIC",color:"#37c8ff",home:"Antenna Flats",talk:"“Your signal's weak. Mine's boosted.”"},
 {nick:"MARROW",color:"#e8e3d5",home:"Bone Yard Quarter",talk:"“I collect wins. Yours is next.”"},
 {nick:"JUNIPER",color:"#37d67a",home:"High Desert Run",talk:"“Thin air, thick boost. Keep up.”"},
 {nick:"OCTANE-9",color:"#ffd23f",home:"Refinery Row",talk:"“Nine lives. Zero lifts.”"}
];
function crewFor(name){ var c=character(name); var h=0,n=String(name||""); for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0; var m=CREW[h%CREW.length]; return {nick:m.nick,color:m.color,home:m.home,talk:m.talk,title:c.title}; }
function crewStandings(){
 if(!S.crew||typeof S.crew!=="object") S.crew={};
 return CREW.map(function(m){ var r=S.crew[m.nick]||{w:0,l:0}; return {nick:m.nick,color:m.color,home:m.home,w:r.w||0,l:r.l||0}; })
  .sort(function(x,y){ return (y.w-y.l)-(x.w-x.l); });
}
function crewRecord(name,playerWon){
 var m=crewFor(name); if(!S.crew||typeof S.crew!=="object")S.crew={};
 var r=S.crew[m.nick]||{w:0,l:0}; if(playerWon)r.w++;else r.l++; S.crew[m.nick]=r;
 var extra="";
 if(S.callout===m.nick){ S.callout=""; if(playerWon){ S.calloutWins=(S.calloutWins||0)+1; var _paid=false; try{ _paid=!!(window.__spoolCoins&&window.__spoolCoins.add(25)); }catch(e){} extra=" · <b>CALLED OUT AND DELIVERED!</b> Callout wins ×"+S.calloutWins+(_paid?" · <b>+25 coins</b> from the crew":""); } else extra=" · Callout answered — "+m.nick+" keeps the receipt. Call them out again."; }
 save();
 return "<br><span style='font-size:13px'><b style='color:"+m.color+"'>"+m.nick+"</b> · "+m.home+" — season vs you: <b>"+r.w+"–"+r.l+"</b>"+extra+"</span>";
}

/* v4053 crew themes: per-rival tokens — colors, sting tempo, strip
   dressing, signature style, win/lose screen mood. Night-meet style
   (original): neon underglow, show-and-go judged cars, DJ energy,
   trophies — no borrowed event names/branding/IP. */
var THEMES={
 "VESPER":{accent:"#ff2e88",glow:"rgba(255,46,136,.55)",bpm:128,dress:"neon underglow row + violet haze",sig:"show-and-go coupe, judged stance",style:"late spray, top-end charge",weak:"sleepy tree",winMood:"violet confetti, trophy under neon",loseMood:"underglow dims, crowd oohs"},
 "COPPER":{accent:"#ff9a3c",glow:"rgba(255,154,60,.55)",bpm:112,dress:"foundry sparks + amber floodlights",sig:"built-not-bought muscle",style:"holeshot bully",weak:"lazy shifts",winMood:"amber trophy glow",loseMood:"sparks settle, rematch talk"},
 "STATIC":{accent:"#37c8ff",glow:"rgba(55,200,255,.55)",bpm:140,dress:"cyan scanlines + antenna strobes",sig:"boosted tuner, DJ-energy launch",style:"perfect-tree sniper",weak:"wheelspin when rushed",winMood:"cyan strobe celebration",loseMood:"signal static, crowd buzz"},
 "MARROW":{accent:"#e8e3d5",glow:"rgba(232,227,213,.5)",bpm:96,dress:"bone-white banners + fog",sig:"sleeper wagon, judged clean",style:"metronome ET, ice cold",weak:"slow top end",winMood:"quiet trophy, fog lifts",loseMood:"fog closes in"},
 "JUNIPER":{accent:"#37d67a",glow:"rgba(55,214,122,.55)",bpm:118,dress:"desert dusk + green neon edge",sig:"high-desert tuner, show polish",style:"thin-air boost saver",weak:"early spray",winMood:"green-gold sunset trophy",loseMood:"dust settles on the slip"},
 "OCTANE-9":{accent:"#ffd23f",glow:"rgba(255,210,63,.6)",bpm:132,dress:"refinery gold + checkered neon",sig:"nine-life hero car, trophy hunter",style:"no-lift closer",weak:"redline greed",winMood:"gold trophy rain",loseMood:"gold dims to amber"}
};
function themeFor(name){ var m=crewFor(name); var t=THEMES[m.nick]||{}; return {nick:m.nick,accent:t.accent||m.color,glow:t.glow||"",bpm:t.bpm||120,dress:t.dress||"",sig:t.sig||"",style:t.style||"",weak:t.weak||"",winMood:t.winMood||"",loseMood:t.loseMood||"",home:m.home,talk:m.talk}; }

/* v4053 best-of-3 versus set: first to 2 takes the set, instant
   rematch carries it, decided set resets for the next rival. Local. */
function setState(){ if(!S.set||typeof S.set!=="object") S.set={rival:"",w:0,l:0}; return S.set; }
function setRecord(name,playerWon){
 var st=setState(), nick=crewFor(name).nick;
 if(st.rival!==nick){ st.rival=nick; st.w=0; st.l=0; }
 if(playerWon) st.w++; else st.l++;
 var decided=st.w>=2||st.l>=2, champ=st.w>=2;
 var line="<br><span style='font-size:13.5px'><b>BEST OF 3 vs "+nick+"</b> — set <b>"+st.w+"–"+st.l+"</b>"+
  (decided?(champ?" · <span class='spool-champ' style='display:inline-block;padding:2px 10px'><b>SET CHAMPION!</b></span> Trophy mood: "+esc(themeFor(name).winMood):" · "+nick+" takes the set. "+esc(themeFor(name).loseMood)):" · "+(st.w===st.l?"winner takes the set next pass":"rematch carries the set"))+"</span>";
 if(decided){ S.set={rival:"",w:0,l:0}; }
 save(); return line;
}
function crewRowHTML(name){
 var active=crewFor(name).nick;
 return "<br><span style='display:inline-flex;gap:4px;flex-wrap:wrap;justify-content:center;margin-top:5px' aria-label='Spool Crew select'>"+
  CREW.map(function(m){ var on=m.nick===active;
   return "<span style='padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:900;border:2px solid "+m.color+";color:"+(on?"#0a0e16":m.color)+";background:"+(on?m.color:"transparent")+";opacity:"+(on?"1":".55")+"'>"+(on?"▶ ":"")+m.nick+"</span>"; }).join("")+"</span>";
}
function sting(name){ var t=themeFor(name);
 try{ if(window.__spoolSfx&&window.__spoolSfx.crewVariant) return window.__spoolSfx.crewVariant(t.bpm,t.nick,"intro"); if(window.__spoolSfx&&window.__spoolSfx.crewSting) return window.__spoolSfx.crewSting(t.bpm,t.nick); /* v5805 crew variant */ }catch(e){}
 return false; }
/* v4053 show mode: judged show-and-go — style + speed, trophy mood.
   Deterministic per car + best ET; original night-meet flavor. */
var SHOW_CLASSES=[{n:"STANCE CLASS",ws:.65},{n:"SPEED CLASS",ws:.35},{n:"SHOW-AND-GO BALANCE",ws:.5}];
function showClass(){ var d=new Date(); return SHOW_CLASSES[(d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate())%3]; }
function showJudge(name,et){
 var n=String(name||"YOUR CAR"),h=0; for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;
 var style=70+(h%26), speed=et>0?Math.max(55,Math.min(99,Math.round(118-et*4))):60+(h%20);
 var cls=showClass(), total=Math.round(style*cls.ws+speed*(1-cls.ws));
 var trophy=total>=90?"BEST OF SHOW":total>=82?"CLASS WINNER":total>=74?"PODIUM":"CROWD FAVORITE";
 var glow=["violet","cyan","hot pink","amber","acid green","ice white"][h%6];
 var note=style>=88?"Judges circled the stance twice.":speed>=88?"The slip did the talking.":total>=82?"Show and go, both boxes ticked.":"Crowd loved it; judges want more polish.";
 return {car:n,style:style,speed:speed,total:total,trophy:trophy,cls:cls.n,glow:glow,note:note};
}
function paintShow(){
 var host=document.getElementById("garage"); if(!host||document.getElementById("spool-show")) return;
 var best=S.scores&&S.scores[0]?S.scores[0]:null;
 if((S.showBest&&S.showBest.car==="YOUR HERO CAR")||(Array.isArray(S.showShelf)&&S.showShelf.some(function(x){return x.car==="YOUR HERO CAR";}))){ if(S.showBest&&S.showBest.car==="YOUR HERO CAR")delete S.showBest; if(Array.isArray(S.showShelf))S.showShelf=S.showShelf.filter(function(x){return x.car!=="YOUR HERO CAR";}); save(); } /* scrub the fabricated entry the old fallback wrote into existing saves */
 if(!best||!best.car){ /* RUTHLESS PASS (Dec 22): with no recorded slip the old code judged a car literally named "YOUR HERO CAR", awarded it a PODIUM and shelved the trophy — a fabricated result in front of a player who has never raced. Honest empty state instead; nothing is written to showBest/showShelf until a real slip exists. */
  var d0=document.createElement("div"); d0.id="spool-show";
  d0.style.cssText="border:2px solid var(--crew-accent,#ff2e88);border-radius:14px;padding:14px;margin:0 0 14px;background:linear-gradient(180deg,rgba(255,46,136,.10),rgba(5,8,14,.82));text-align:center";
  d0.innerHTML="<div style='font-weight:900;font-style:italic;letter-spacing:.08em'>SHOW MODE · JUDGED SHOW-AND-GO</div>"+
   "<div style='font-size:13px;color:var(--mut,#9fb0c3);margin:4px 0'>Neon underglow row · stance judged · slip judged. Style and speed, both count.</div>"+
   "<div style='font-size:15px;font-weight:900'>NO JUDGED RUNS YET</div>"+
   "<div style='font-size:13px;color:var(--mut,#9fb0c3);margin-top:3px'>Set a slip in any race and your hero car takes the row — judged on its real ET.</div>";
  host.parentNode.insertBefore(d0,host);
  return;
 }
 var j=showJudge(best.car,best.et);
 if(!S.showBest||j.total>S.showBest.total){ S.showBest={car:j.car,total:j.total,trophy:j.trophy}; }
 if(!Array.isArray(S.showShelf))S.showShelf=[];
 if(!S.showShelf.some(function(x){return x.car===j.car&&x.total===j.total;})){ S.showShelf.unshift({car:j.car,total:j.total,trophy:j.trophy,cls:j.cls}); S.showShelf=S.showShelf.slice(0,6); }
 save();
 var d=document.createElement("div"); d.id="spool-show";
 d.style.cssText="border:2px solid var(--crew-accent,#ff2e88);border-radius:14px;padding:14px;margin:0 0 14px;background:linear-gradient(180deg,rgba(255,46,136,.10),rgba(5,8,14,.82) /* v5229 show/crew card translucent slim */);text-align:center";
 d.innerHTML="<div style='font-weight:900;font-style:italic;letter-spacing:.08em'>SHOW MODE · JUDGED SHOW-AND-GO</div>"+
  "<div style='font-size:13px;color:var(--mut,#9fb0c3);margin:4px 0'>Neon underglow row · stance judged · slip judged. Style and speed, both count.</div>"+
  "<div style='font-size:18px;font-weight:900'>"+esc(j.car)+"</div>"+
  "<div style='font-size:14px'>Style <b>"+j.style+"</b> · Speed <b>"+j.speed+"</b> · Total <b>"+j.total+"</b></div>"+
  "<div style='font-size:16px;font-weight:900;color:#ffd23f;margin-top:4px'>"+j.trophy+"</div>"+
  "<div style='font-size:12.5px;color:var(--mut,#9fb0c3);margin-top:3px'>"+esc(j.cls)+" · "+esc(j.glow)+" underglow · "+esc(j.note)+"</div>"+
  (S.showShelf&&S.showShelf.length?"<div style='font-size:12.5px;color:var(--mut,#9fb0c3);margin-top:6px'>Trophy shelf: "+S.showShelf.map(function(x){return "<b>"+esc(x.car)+"</b> "+x.total;}).join(" · ")+"</div>":"");
 host.parentNode.insertBefore(d,host);
}

/* v4053 crew championship board: season standings vs each crew
   member, theme chips, next target. Behind the Garage door only —
   never on the strip. Local records, never faked. */
function paintCrewBoard(){
 var host=document.getElementById("garage"); if(!host||document.getElementById("spool-crew-board")) return;
 var rows=crewStandings(), played=rows.reduce(function(a,r){return a+r.w+r.l;},0);
 var target=rows.slice().sort(function(x,y){return (x.w-x.l)-(y.w-y.l);})[0];
 var d=document.createElement("div"); d.id="spool-crew-board";
 d.style.cssText="border:2px solid #f5c542;border-radius:14px;padding:14px;margin:0 0 14px;background:linear-gradient(180deg,rgba(245,197,66,.10),rgba(5,8,14,.82) /* v5229 show/crew card translucent slim */);text-align:center";
 d.innerHTML="<div class='spool-champ' style='display:inline-block;padding:7px 16px;font-weight:900;font-style:italic;letter-spacing:.08em'>CREW CHAMPIONSHIP · SEASON BOARD</div>"+
  "<div style='font-size:13px;color:var(--mut,#9fb0c3);margin:4px 0'>"+(played?played+" passes vs the crew this season. Best-of-3 sets move the board.":"No passes vs the crew yet — your first set starts the board.")+"</div>"+
  rows.map(function(r,i){ var t=THEMES[r.nick]||{};
   return "<div style='max-width:460px;margin:5px auto;text-align:left'><div style='display:flex;justify-content:space-between;gap:8px;font-size:13.5px'><span><b style='color:"+r.color+"'>"+(i+1)+". "+r.nick+"</b> <span style='color:var(--mut,#9fb0c3)'>"+esc(r.home)+"</span></span><span><b>"+r.w+"–"+r.l+"</b> <span style='color:var(--mut,#9fb0c3)'>"+(t.bpm||"")+" BPM</span> <button type='button' data-callout='"+r.nick+"' style='min-height:48px;padding:4px 12px;border-radius:999px;border:2px solid "+r.color+";background:transparent;color:"+r.color+";font-weight:900;cursor:pointer'>"+(S.callout===r.nick?"CALLED OUT":"CALL OUT")+"</button></span></div><div style='font-size:11.5px;color:var(--mut,#9fb0c3)'>"+esc(t.sig||"")+" · "+esc(t.style||"")+" · scouted weakness: <b>"+esc(t.weak||"")+"</b></div></div>"; }).join("")+
  (played&&target?"<div style='font-size:13px;margin-top:6px'>Next target: <b style='color:"+target.color+"'>"+target.nick+"</b> — "+esc((CREW.filter(function(m){return m.nick===target.nick;})[0]||{}).talk||"")+"</div>":"");
 host.parentNode.insertBefore(d,host);
 d.querySelectorAll("[data-callout]").forEach(function(b){ b.addEventListener("click",function(){ S.callout=S.callout===b.getAttribute("data-callout")?"":b.getAttribute("data-callout"); save(); d.remove(); paintCrewBoard(); }); });
}
function applyTheme(name){ var t=themeFor(name); try{ document.body.style.setProperty("--crew-accent",t.accent); document.body.style.setProperty("--crew-glow",t.glow); document.body.setAttribute("data-crew",t.nick); window.__crewAccent=t.accent; }catch(e){} return t; }
function qualifies(et,car){
 if(!(et>0)) return false;
 /* v9925 GAUNTLET FIX (finding #1, the lying half): the board is global,
    but a HIGH SCORE is personal — the old rule fired the ceremony for
    any run that merely held a top-10 seat, so a slower run in a car you
    already run well still claimed NEW HIGH SCORE (Gauntlet VERDICT-A:
    race 2 was 11.66 against an own best of 10.92, modal fired anyway).
    Now the run must beat the best prior ET recorded for THIS car. A
    car's first recorded run still earns the ceremony by taking a board
    seat under the old rule. The best is read from S.pb — the per-car
    best map finish() maintains on EVERY counted run — not from the
    board alone: the board only holds runs the player saved initials
    for, and a best you ran is a best whether you saved it or not. */
 if(car&&S.pb&&S.pb[car]!==undefined) return et<S.pb[car];
 if(S.scores.length<10) return true;
 return et<S.scores[S.scores.length-1].et;
}
function tableHTML(limit){
 return S.scores.slice(0,limit||10).map(function(r,i){
  return "<div><span><b>"+(i+1)+".</b> "+esc(r.ini)+" · "+esc(r.car)+"</span><b>"+Number(r.et).toFixed(2)+"s @ "+Math.round(r.mph)+" mph</b></div>";
 }).join("");
}
function ceremony(run,tries){
 if(document.getElementById("arcade-ceremony")) return false;
 if(run&&run.screen&&(document.body.getAttribute("data-arcade-screen")||"home")!==run.screen) return false; /* v9925: the player left the strip before the ceremony landed — the modal does not chase them onto another screen */
 var _b=document.body.classList; /* v4773 nothing blocks: blind 2.1s timer could land initials over next pass after fast REMATCH; defer until result/menu */
 if(_b.contains("race-running")||(_b.contains("race-live")&&!_b.contains("race-result"))){ if((tries|0)<100) setTimeout(function(){ ceremony(run,(tries|0)+1); },1200); return false; }
 var ini=(S.ini||"AAA").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,3);
 while(ini.length<3) ini+="A";
 var letters=ini.split("");
 var wrap=document.createElement("div"); wrap.id="arcade-ceremony";
 wrap.setAttribute("role","dialog"); wrap.setAttribute("aria-modal","true");
 wrap.setAttribute("aria-label","New high score — enter your initials");
 wrap.innerHTML='<div class="arc-card"><div class="arc-title">NEW HIGH SCORE!</div>'+
  '<div class="arc-sub">'+esc(run.car)+' · '+Number(run.et).toFixed(2)+'s @ '+Math.round(run.mph)+' mph<br>Enter your initials, champion.</div>'+
  '<div class="arc-slots">'+letters.map(function(ch,i){
   return '<div class="arc-slot"><button type="button" class="arc-arrow" data-slot="'+i+'" data-dir="1" aria-label="Letter '+(i+1)+' up">▲</button>'+
   '<div class="arc-letter" id="arc-l'+i+'">'+ch+'</div>'+
   '<button type="button" class="arc-arrow" data-slot="'+i+'" data-dir="-1" aria-label="Letter '+(i+1)+' down">▼</button></div>';
  }).join("")+'</div>'+
  '<button type="button" class="arc-save" id="arc-save">SAVE INITIALS</button>'+
  '<button type="button" class="arc-skip" id="arc-skip">Skip</button>'+
  (S.scores.length?'<div class="arc-table">'+tableHTML(5)+'</div>':'')+'</div>';
 document.body.appendChild(wrap); document.body.classList.add("initials-open"); /* v5949 initials separate from timeslip */
 ceremonyCtl={screen:(run&&run.screen)||(document.body.getAttribute("data-arcade-screen")||"home"),close:close};
 try{ if(window.__spoolSfx&&window.__spoolSfx.fanfare) window.__spoolSfx.fanfare(); }catch(e){}
 var CH="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
 function paint(){ letters.forEach(function(ch,i){ document.getElementById("arc-l"+i).textContent=ch; }); }
 wrap.querySelectorAll(".arc-arrow").forEach(function(b){
  b.addEventListener("click",function(){
   var i=+b.getAttribute("data-slot"), d=+b.getAttribute("data-dir");
   var ix=CH.indexOf(letters[i]); if(ix<0) ix=0;
   letters[i]=CH[(ix+d+CH.length)%CH.length]; paint();
  });
 });
 function close(){ if(ceremonyCtl&&ceremonyCtl.close===close) ceremonyCtl=null; document.body.classList.remove("initials-open"); wrap.remove(); document.removeEventListener("keydown",keys,true); }
 function commit(){
  S.ini=letters.join("");
  S.scores.push({ini:S.ini,et:Math.round(run.et*100)/100,mph:Math.round(run.mph*10)/10,
   car:String(run.car||"").slice(0,40),date:new Date().toISOString().slice(0,10)});
  S.scores.sort(function(a,b){ return a.et-b.et; }); S.scores=S.scores.slice(0,10); save();
  close(); chant("win");
 }
 function keys(e){
  if(/^[a-z0-9]$/i.test(e.key)){ letters.shift(); letters.push(e.key.toUpperCase()); paint(); e.preventDefault(); }
  else if(e.key==="Enter"){ commit(); e.preventDefault(); }
  else if(e.key==="Escape"){ close(); e.preventDefault(); }
 }
 document.addEventListener("keydown",keys,true);
 document.getElementById("arc-save").addEventListener("click",commit);
 document.getElementById("arc-skip").addEventListener("click",close);
 try{ document.getElementById("arc-save").focus(); }catch(e){}
 return true;
}
// --- v233 light drag realism: shown conditions, small effect, skill wins ---
// v5325 defect fix: conditions initialize at load, not inside finish() —
// the first race of every session ran without shown conditions, tire-zone
// shift, lane grip, or DA/wind because this block sat in the finish path.
var COND=(function(){
 var d=new Date(), seed=d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate();
 function rnd(n){ var x=Math.sin(seed*127.1+n*311.7)*43758.5453; return x-Math.floor(x); }
 var trackTemp=Math.round(68+rnd(1)*50);              // 68-118 F
 var wind=Math.round((rnd(2)*16-8)*10)/10;            // -8..+8 mph, + tailwind
 var da=Math.round(-500+rnd(3)*5000);                 // density altitude ft
 var grip1=Math.round((0.985+rnd(4)*0.03)*1000)/1000; // lane grip 0.985-1.015
 var grip2=Math.round((0.985+rnd(5)*0.03)*1000)/1000;
 var powerF=1-da/300000;                              // turbo-compensated, max ~1.5%
 return {
  trackTemp:trackTemp,wind:wind,da:da,grip1:grip1,grip2:grip2,powerF:powerF,
  tireCenter:function(){ return 76.5+(93-trackTemp)*0.14; }, /* cold track: heat more; hot: less */
  grip:function(lane){ return lane===2?grip2:grip1; },
  factor:function(v){ var wf=1+wind*0.0006*Math.min(1,(v||0)/40); return powerF*wf; },
  text:function(){ return "Track "+trackTemp+"°F · Wind "+(wind>0?"+":"")+wind+" mph"+(wind>0?" tail":wind<0?" head":"")+
   " · DA "+da.toLocaleString()+" ft · Lane grip "+grip1.toFixed(3)+"/"+grip2.toFixed(3)+" · small effect — skill wins"; }
 };
})();
window.__spoolCond=COND;
function finish(run){
 run=run||{};
 var note="";
 if(run.counts){
  if(run.win){ S.winStreak=(S.winStreak||0)+1;
   if(S.winStreak>S.bestWinStreak) S.bestWinStreak=S.winStreak;
   if(S.winStreak>=2) note="<br><b>WIN STREAK ×"+S.winStreak+"</b>"+(S.winStreak>=3?" — YOU ARE ON FIRE!":"")+" Best ×"+S.bestWinStreak+".";
   if(S.winStreak>=3) setTimeout(function(){ chant("win"); },900);
  } else {
   if(S.winStreak>=2) note="<br>Win streak ends at ×"+S.winStreak+" — best ×"+S.bestWinStreak+". Run it back.";
   S.winStreak=0;
  }
  if(run.combo&&run.combo>=3) note+="<br><b>PERFECT-SHIFT COMBO ×"+run.combo+"</b> — best ×"+Math.max(S.comboBest,run.combo)+".";
  save(); paintFire();
  var wasBest=qualifies(run.et,run.car); /* judged against the best BEFORE this run */
  if(run.car&&run.et>0){ if(!S.pb)S.pb={}; if(S.pb[run.car]===undefined||run.et<S.pb[run.car]){ S.pb[run.car]=Math.round(run.et*100)/100; save(); } } /* v9925: every counted run maintains the car's best (a DNF arrives with et -1 and never touches it) */
  if(wasBest){
   var r={et:run.et,mph:run.mph||0,car:run.car||"",screen:document.body.getAttribute("data-arcade-screen")||"home"};
   setTimeout(function(){ ceremony(r); },2100); /* after finish-hold, never covers stripe */
  }
 }
 comboEl.classList.remove("on");
 return note;
}
function tesla(kind){
 /* eggs intact, louder: catch = fanfare + chant; roll stays physics-free */
 try{ if(window.__spoolSfx){ if(kind==="catch"||kind==="complete") window.__spoolSfx.orbitalCatch(); else window.__spoolSfx.fanfare(); } }catch(e){} /* v5781 orbital catch sting */
 if(kind==="catch"||kind==="complete") chantAt=0, chant("win");
 return kind;
}
paintFire(); paintShow(); paintCrewBoard();

/* v3421 arcade flow: attract -> mode -> car -> race -> results ->
   continue countdown/rematch -> initials if earned -> menu/attract.
   Clubhouse is the service menu, shop the prize counter (mode screens).
   Flow state is published on body[data-flow]; countdown resets on any
   interaction so reading the slip is never yanked away. */
var contEl=pill("arcade-continue"), contN=0, contTimer=0, flowLast="", contSpent=false, wasFs=false;
function flowTick(){
 if(ceremonyCtl&&(document.body.getAttribute("data-arcade-screen")||"home")!==ceremonyCtl.screen){ var _cc=ceremonyCtl.close; ceremonyCtl=null; try{ _cc(); }catch(e){} } /* v9925: a screen change dismisses the ceremony — BACK, Skip, Save and Escape already closed it; now navigation does too */
 var b=document.body, scr=b.getAttribute("data-arcade-screen")||"home";
 // v3469: class checks first; ceremony/attract DOM probes only off-race,
 // and a live race with flow already "race" exits before any probe.
 if(b.classList.contains("race-live")&&flowLast==="race") return;
 var flow=scr!=="home"?"menu" /* v3493 CONTINUE never persists over Garage/other screens */
  :b.classList.contains("race-live")?"race"
  :document.getElementById("arcade-ceremony")?"initials"
  :b.classList.contains("race-result")||b.classList.contains("race-done")?"continue"
  :document.getElementById("attract-overlay")?"attract"
  :scr==="race"?"car":scr==="home"?"mode":"menu";
 /* v4053 CONTINUE ends once: fullscreen exit during continue, or
    countdown expiry, spends it until the next race — no restart loop */
 var isFs=b.classList.contains("race-fs");
 if(wasFs&&!isFs&&flow==="continue"&&contTimer){ contSpent=true; stopCont();
  b.classList.remove("race-result"); b.classList.remove("race-done"); flow="mode"; }
 wasFs=isFs;
 if(flow!=="continue"&&!b.classList.contains("race-result")&&!b.classList.contains("race-done")) contSpent=false;
 if(b.classList.contains("race-live")) contSpent=false;
 if(flow!==flowLast){ flowLast=flow; b.setAttribute("data-flow",flow); }
 if(flow==="continue"&&!contTimer&&!contSpent){ contN=12; contEl.classList.add("on");
  contEl.textContent="CONTINUE? "+contN+" · SHIFT = REMATCH";
  contTimer=setInterval(function(){ contN--;
   if((document.body.getAttribute("data-arcade-screen")||"home")!=="home"||(!document.body.classList.contains("race-result")&&!document.body.classList.contains("race-done"))){ stopCont(); return; } /* v4053 CONTINUE dies on any screen change */
   if(contN<=0){ contSpent=true; stopCont(); var x=document.getElementById("result-exit"); if(x)x.click(); var f=document.getElementById("fs-exit"); if(f&&document.body.classList.contains("race-fs"))f.click(); document.body.classList.remove("race-result"); document.body.classList.remove("race-done"); return; }
   contEl.textContent="CONTINUE? "+contN+" · SHIFT = REMATCH"; },1000); }
 if(flow!=="continue"){ if(contTimer)stopCont(); contEl.classList.remove("on"); }
}
function stopCont(){ if(contTimer)clearInterval(contTimer); contTimer=0; contEl.classList.remove("on"); }
/* v3469 CONTINUE ends: no interaction reset (capture clicks reset it to 11 forever); SHIFT rematch / MENU buttons remain the exits */
if(window.MutationObserver) new MutationObserver(flowTick).observe(document.body,{attributes:true,attributeFilter:["class","data-arcade-screen"],childList:true,subtree:false});
flowTick();
window.__spoolArcade={version:3765,state:function(){ return JSON.parse(JSON.stringify(S)); },
 taunt:taunt,character:character,verdict:verdict,crewFor:crewFor,themeFor:themeFor,applyTheme:applyTheme,THEMES:THEMES,crewStandings:crewStandings,crewRecord:crewRecord,CREW:CREW,setRecord:setRecord,setState:setState,crewRowHTML:crewRowHTML,sting:sting,showJudge:showJudge,paintShow:paintShow,paintCrewBoard:paintCrewBoard,combo:combo,chant:chant,finish:finish,ceremony:ceremony,
 qualifies:qualifies,tableHTML:tableHTML,tesla:tesla,
 scores:function(){ return S.scores.slice(); }};
})();
