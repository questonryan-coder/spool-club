// Spool Club CREW BRACKET (internal pinkslip ids/save kept for compat):
// neon pink/cyan side-view arcade, bracket nights, named rival crew,
// taunt bubble, tuning readout, concept cabinet buttons. Wager is
// Spool Coins only — you never lose your car. Store builds: free entry.
(function(){
"use strict";
var KEY="spoolclub_pinkslip_v1";
var STORE=/[?&](store|console|xbox)=1/.test(location.search||"")||/[?&]source=store/.test(location.search||"");
function load(){ var d={active:false,round:0,wager:0,pot:0,night:1,titles:0,last:"",entries:0,elims:0,bestPot:0,lastWager:0,lastQuote:null};
 try{ var s=JSON.parse(localStorage.getItem(KEY)||"null"); if(s&&typeof s==="object") return Object.assign(d,s); }catch(e){}
 return d; } /* v3421 bracket depth state, old saves migrate by defaults */
var S=load();
var enterNote=""; /* v9925: the honest answer an unaffordable ENTER tap leaves on the card (survives paintCard re-renders because cardHTML carries it) */
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
var ROUNDS=[
 {name:"FIRST PASS",card:"art/crew/nealon-card.webp?v=9870",img:"art/crew/nealon.webp?v=9845",home:"ROOKIE STRIP · CYAN-GREY UNDERGLOW",driver:"NEALON “FIRST PASS” RYAN",crew:"FIRST PASS",style:"Launches like he means it. Shifts on instinct — fast hands, gamer hands",weak:"He chases. Bait the over-rev and he gives the top end back",
  taunts:["THE ROOKIE STAGES!","FIRST PASS — MAKE IT COUNT!","JUST GOT MY LICENSE. JUST TOOK YOUR SLIP!"],
  theme:{accent:"#9db8c9",glow:"rgba(157,184,201,.55)",bpm:118,dress:"cyan-grey underglow, rookie plates still on",sig:"hand-me-down twin-turbo coupe",winMood:"rookie confetti, all heart",loseMood:"hoodie up, rematch demanded"},winLine:"Nealon: “First pass... FIRST PASS! Okay. Okay. Run it back.”",loseLine:"Nealon: “Warm-up. That was the warm-up. Again.”"},
 {name:"QUARTER FINAL",card:"art/crew/mia-card.webp?v=9870",img:"art/crew/mia.webp?v=6957",home:"NEON STRIP · PINK UNDERGLOW",driver:"MIA “BOOST” REYES",crew:"NEON CREW",style:"All boost, all bravado — sprays early and dares you to follow",weak:"Early spray: stay close, her nitrous coughs mid-track",
  taunts:["YOU BRING THAT TO MY TRACK??","BOOST IS A PERSONALITY. MINE'S LOUDER.","CATCH ME IF YOUR TURBOS WAKE UP!"],
  theme:{accent:"#ff2ea6",glow:"rgba(255,46,166,.6)",bpm:134,dress:"pink neon underglow, show-and-go stance judging",sig:"boosted tuner coupe",winMood:"pink trophy confetti",loseMood:"neon flicker, rematch dare"},winLine:"Mia: “Okay. Okay! Run it back sometime, champ.”",loseLine:"Mia: “Told you. My track, my pot.”"},
 {name:"SEMI FINAL",card:"art/crew/dex-card.webp?v=9870",img:"art/crew/dex.webp?v=6957",home:"DIAL STRIP · CYAN DATA GRID",driver:"DEX “DIAL-IN” PARK",crew:"DIAL SYNDICATE",style:"A calculator with a helmet — same ET every pass, ice cold",weak:"Lazy top end: punish his shifts after half-track",
  taunts:["I CALLED MY ET. YOU'RE ALREADY BEAT.","VARIANCE IS FOR OTHER PEOPLE.","MY NUMBER IS PRINTED. YOURS IS A DRAFT."],
  theme:{accent:"#37e6ff",glow:"rgba(55,230,255,.55)",bpm:104,dress:"cyan data-grid banners, precision lighting",sig:"dialed bracket machine",winMood:"cyan trophy scan",loseMood:"model recalibrates"},winLine:"Dex: “...Recalculating. That was not in the model.”",loseLine:"Dex: “As computed. Precisely as computed.”"},
 {name:"THE FINAL",card:"art/crew/ricky-card.webp?v=9870",img:"art/crew/ricky.webp?v=6957",home:"KING STRIP · GOLD TROPHY ROW",driver:"RICKY “KING” VALDEZ",crew:"TURBO KING",style:"The king of the bracket — elite tree, no stumbles, full song",weak:"No weakness on paper. Beat him on reaction or don't beat him",
  taunts:["I'M TAKING THE POT AND YOUR PRIDE!","THREE ROUNDS TO ME. ONE ROUND HOME.","KINGS DON'T CHASE. THEY COLLECT."],
  theme:{accent:"#ffd23f",glow:"rgba(255,210,63,.65)",bpm:122,dress:"gold crown banners, trophy row",sig:"king-spec hero car",winMood:"gold crown trophy",loseMood:"crown stays lit"},winLine:"Ricky: “Take the pot. You earned the crown tonight.”",loseLine:"Ricky: “The bracket stays mine. Come back hungrier.”"}
];
function round(){ return ROUNDS[Math.min(S.round,3)]; }
function tauntFor(r){ var t=r.taunts||[r.taunt]; return t[(((S.night||1)-1)+S.round)%t.length]; }
function storyHook(r){ try{ var m={"NEALON":"nealon","MIA":"mia","DEX":"dex","THE FINAL":"ricky"}; var list=(window.SPOOL_DRIVERS&&window.SPOOL_DRIVERS.cast)||[]; var c=null; for(var i=0;i<list.length;i++) if(list[i]&&list[i].id===m[r.name]) c=list[i]; return c&&c.storyline?c.storyline.chasing:""; }catch(e){ return ""; } } /* v9865: the bracket intro carries the driver book's own story hook (story/drivers.json) */ /* v3421 rotating taunts: fresh mouth every night */

var css=[
"body.ps-active.race-live,body.ps-active.race-result{background:rgba(7,3,18,.82)} /* v5397 bracket backdrop scoped, normal race keeps theme */",
"#ps-banner{position:fixed;top:calc(env(safe-area-inset-top,0px) + 98px);left:50%;transform:translateX(-50%);max-width:min(52vw,560px);background:rgba(10,4,24,.62) /* v4917 bracket banner translucent slim, staging strip shows through */;border:1px solid rgba(255,46,166,.65);border-radius:999px;z-index:98;display:none;align-items:center;justify-content:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 4px) 10px 4px;pointer-events:none;font-weight:900;font-style:italic;letter-spacing:.04em}",
"body.ps-active.ps-staging #ps-banner{display:flex}" /* v4461 nothing blocks the race: bracket banner is staging identity only, gone at launch */,
"#ps-banner .ps-title{color:#ff2ea6;font-size:clamp(15px,4.2vw,26px);text-shadow:0 0 14px rgba(255,46,166,.9),0 2px 0 #000;white-space:nowrap}",
"@media(max-width:900px){#ps-banner .ps-logo,#ps-banner .ps-sub{display:none}}","#ps-banner .ps-sub{color:#37e6ff;font-size:clamp(10px,2.6vw,14px);text-shadow:0 0 10px rgba(55,230,255,.8),0 2px 0 #000;white-space:nowrap}",
"#ps-banner .ps-logo{display:inline-flex;align-items:center}",
"#ps-banner .ps-logo img{height:2.6em;width:auto;display:block}", /* v6861 primary logo asset only */
"#ps-taunt{position:fixed;z-index:98;right:10px;top:calc(env(safe-area-inset-top,0px) + 86px);max-width:min(260px,58vw);display:none;background:#101527;color:#fff;border:3px solid #00f0ff;border-radius:18px;padding:13px 10px 8px;font-weight:900;font-style:italic;font-size:clamp(12px,3.2vw,16px);line-height:1.15;box-shadow:5px 5px 0 rgba(245,184,65,.92);pointer-events:none;font-family:'Arial Black',system-ui,sans-serif} /* v9840 cyan quote bubble */",
"#ps-taunt b{color:#00f0ff}",
"#ps-taunt .ps-driver{position:absolute;top:-12px;left:10px;background:#00f0ff;color:#0b0e17;font-size:10.5px;font-weight:900;font-style:italic;letter-spacing:.06em;padding:3px 10px;border:2px solid #0b0e17;border-radius:8px;transform:rotate(-2deg);white-space:nowrap}", /* v9840 speaker ribbon tag on the border */
"body.ps-active.ps-staging #ps-taunt{display:block;animation:psPop .28s ease-out}",
"@keyframes psPop{0%{transform:scale(.7) rotate(2deg)}100%{transform:scale(1) rotate(-1deg)}}",
"#ps-tune{position:fixed;z-index:98;left:10px;bottom:calc(var(--cab-h,150px) + 10px);display:none;background:rgba(5,10,20,.68) /* v4917 tuning translucent slim */;border:2px solid #37e6ff;border-radius:12px;padding:5px 8px;color:#c8f6ff;font-size:11px;font-weight:800;line-height:1.5;pointer-events:none;box-shadow:0 0 16px rgba(55,230,255,.45)}",
"#ps-tune b{color:#ff2ea6;letter-spacing:.08em}",
"body.ps-active.ps-staging #ps-tune{display:block}" /* v3421 tuning pre-race only, gone at launch */,
"body.race-running #ps-banner,body.race-running #ps-taunt,body.race-running #ps-tune,body.race-result #ps-banner,body.race-result #ps-taunt,body.race-result #ps-tune,body.race-fs:not(.ps-staging) #ps-banner,body.race-fs:not(.ps-staging) #ps-taunt,body.race-fs:not(.ps-staging) #ps-tune{display:none!important}" /* v4917 nothing blocks: bracket overlays hard-off pass/result, staging identity only */,
"@media(max-width:640px) and (orientation:portrait){#ps-tune{display:none!important}}",
"@media(orientation:landscape) and (max-height:600px){#ps-banner{top:calc(env(safe-area-inset-top,0px) + 86px);left:50%;right:auto;transform:translateX(-50%);max-width:44vw;background:rgba(10,4,24,.62);border:1px solid rgba(255,46,166,.65);border-radius:999px;padding:3px 14px}#ps-banner .ps-logo,#ps-banner .ps-sub{display:none}#ps-banner .ps-title{font-size:16px}#ps-taunt{top:86px;right:10px;max-width:32vw;font-size:14px;padding:8px 10px}#ps-tune{left:10px;bottom:calc(var(--cab-h,150px) + 122px);font-size:11px;line-height:1.4;padding:6px 9px;max-width:30vw}}" /* v3421 landscape: banner between lane plates, taunt under lane 2, tune above dash */,
/* concept cabinet: SELECT silver, UP/DOWN cyan-black, SHIFT red H, NITROUS blue */
"body.ps-active #cab-panel{background:repeating-linear-gradient(45deg,rgba(255,46,166,.05) 0 6px,transparent 6px 12px),linear-gradient(180deg,rgba(26,11,46,.88) 0%,rgba(13,6,24,.84) 55%,rgba(5,3,12,.88) 100%)!important /* v5373 bracket deck translucent slim, near lane shows through */;border-top:3px solid #ff2ea6!important;box-shadow:0 -4px 12px rgba(0,0,0,.28),0 -2px 10px rgba(255,46,166,.24),inset 0 1px 0 rgba(255,255,255,.12)!important}",
"body.ps-active #cab-panel::after{border-color:rgba(55,230,255,.35)!important}",
"body.ps-active .cab-blue{background:radial-gradient(circle at 36% 28%,#ffffff,#c9d4e2 55%,#7d8aa0)!important;color:#2a3342!important}",
"body.ps-active .cab-black{background:radial-gradient(circle at 38% 30%,#1c3a4a,#0a1622 55%,#04090f)!important;color:#37e6ff!important;text-shadow:0 0 12px rgba(55,230,255,.9)}",
"body.ps-active .cab-amber{background:radial-gradient(circle at 36% 28%,#ffb3a7,#e83a2e 55%,#8f1408)!important;color:#fff!important}",
"body.ps-active .cab-red{background:radial-gradient(circle at 36% 28%,#8fd0ff,#1e7fe0 55%,#0b3d8f)!important;color:#eaf6ff!important}",
"body.ps-active .cab-lab.blue{color:#e8ecf1!important}body.ps-active .cab-lab.black{color:#37e6ff!important}body.ps-active .cab-lab.amber{color:#ff5040!important}body.ps-active .cab-lab.red{color:#5db1ff!important}",
".cab-sub{display:block;font-size:9px;letter-spacing:.1em;color:#9fb0c3;font-weight:800;text-align:center;margin-top:-2px}",
/* bracket card */
"#ps-card{margin:0 0 12px;background:linear-gradient(180deg,rgba(22,10,46,.82),rgba(10,5,24,.78)) /* v5229 bracket card translucent slim, strip/menu shows through */;border:2px solid #ff2ea6;border-radius:16px;padding:14px;box-shadow:0 0 18px rgba(255,46,166,.28);color:#e8ecf1;text-align:center}",
"#ps-card .ps-h{font-weight:900;font-style:italic;font-size:clamp(20px,5vw,28px);color:#ff2ea6;text-shadow:0 0 16px rgba(255,46,166,.8),0 2px 0 #000;letter-spacing:.03em}",
"#ps-card .ps-vs{color:#37e6ff;font-weight:900;margin:4px 0}",
"#ps-card .ps-note{color:#c7d5e8;font-size:13px;margin:6px 0}", /* v8685 contrast on dark card */
"#ps-card .ps-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}",
"#ps-card button{min-height:48px;padding:0 18px;border-radius:999px;font-weight:900;font-size:15px;cursor:pointer;border:2px solid #37e6ff;background:rgba(10,22,34,.82) /* v5469 bracket button translucent */;color:#37e6ff}",
"#ps-card button.ps-go{border-color:rgba(255,46,166,.88);background:linear-gradient(180deg,rgba(255,46,166,.88),rgba(179,0,107,.88)) /* v5445 bracket GO translucent slim */;color:#fff;box-shadow:0 4px 12px rgba(255,46,166,.32)}",
"#ps-card button:disabled{opacity:.4;cursor:default}",
"#ps-card button.ps-short{opacity:.45} /* v9925 GAUNTLET FIX (finding #4b): an unaffordable ENTER stays dimmed but is no longer disabled — a tap must ANSWER (see the note in wireCard), never land in silence */",
"#ps-card button:focus-visible{outline:3px solid #37e6ff;outline-offset:3px}",
".ps-ladder{display:flex;gap:6px;justify-content:center;margin:10px 0 2px;flex-wrap:wrap}",
".ps-rung{border:1px solid #2a3342;border-radius:10px;padding:6px 10px;font-size:12px;font-weight:800;color:#9fb0c3;display:inline-flex;align-items:center;gap:6px}",
".ps-rung-img{width:16px;height:21px;object-fit:cover;object-position:top;border-radius:4px;flex:none}",
".ps-rung.on{border-color:#ff2ea6;color:#fff;background:rgba(255,46,166,.18);box-shadow:0 0 12px rgba(255,46,166,.5)}",
".ps-rung.done{border-color:#37d67a;color:#b6ffd2}",
"@media(prefers-reduced-motion:reduce){body.ps-staging #ps-taunt{animation:none}}",
/* v4053 rich staging/VS: portrait + quote bubble + tuning + dial, race stays clean */
".ps-stage{display:grid;grid-template-columns:minmax(0,380px) minmax(0,1fr) 196px;gap:14px;align-items:start;margin:10px 0;text-align:left}",
".ps-portrait{width:100%;height:auto;aspect-ratio:1.30;object-fit:cover;object-position:top; /* v9870 chest-up card cut (1.30 aspect) at full column width — the 4K portrait fills the stage */border-radius:18px;display:block;font-size:34px;font-weight:900;font-style:italic;color:#0a0e16;margin:0 auto;box-shadow:0 0 14px var(--ps-glow,rgba(255,46,166,.35))}",
".ps-bubble{position:relative;margin-top:14px;background:#101527;color:#fff;border:3px solid #00f0ff;border-radius:18px;padding:13px 12px 9px;font-weight:900;font-style:italic;box-shadow:5px 5px 0 #f5b841;font-size:clamp(14px,3.6vw,19px);line-height:1.15;font-family:'Arial Black',system-ui,sans-serif;animation:pspop9840 .38s cubic-bezier(.2,1.6,.4,1)} /* v9840 cyan quote bubble: deep navy, cyan border, gold hard shadow; pops in on render (owner pop/hold/fade — the bubble is a standing card, so it pops and stays) */",
"@keyframes pspop9840{0%{opacity:0;transform:scale(.7) rotate(-2deg)}55%{opacity:1;transform:scale(1.07) rotate(-2deg)}100%{opacity:1;transform:scale(1) rotate(-2deg)}}",
".ps-bubble:after{content:'';position:absolute;left:-15px;top:34px;border:7px solid transparent;border-right:10px solid #101527;filter:drop-shadow(-2px 0 0 #00f0ff)}",
".ps-ribbon{position:absolute;top:-12px;left:12px;background:#00f0ff;color:#0b0e17;font-size:10.5px;font-weight:900;font-style:italic;letter-spacing:.06em;padding:3px 10px;border:2px solid #0b0e17;border-radius:8px;transform:rotate(-2deg);white-space:nowrap;max-width:calc(100% - 24px);overflow:hidden;text-overflow:ellipsis;line-height:1.05}",
".ps-bpm{display:inline-block;margin-top:4px;padding:1px 8px;border-radius:99px;border:1px solid var(--ps-accent,#ff2ea6);color:var(--ps-accent,#ff2ea6);font-size:10.5px;font-weight:900;letter-spacing:.06em}",
".ps-dial{width:150px;height:150px;border-radius:50%;border:4px solid var(--ps-accent,#ff2ea6);margin:0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,rgba(26,34,51,.82),rgba(5,7,13,.78));color:#fff;font-weight:900}",
".ps-tunebar{height:8px;border-radius:99px;background:rgba(28,36,49,.62);overflow:hidden;margin:3px 0 7px}.ps-tunebar i{display:block;height:100%;background:linear-gradient(90deg,#37e6ff,#ff2ea6)}",
"@media(max-width:640px){.ps-stage{grid-template-columns:1fr}.ps-dial{width:120px;height:120px}}",
"#ps-card{overflow:hidden;box-sizing:border-box;max-width:100%}#ps-card .ps-stage>div{min-width:0}#ps-card .ps-bubble{overflow-wrap:anywhere}#ps-card .ps-portrait,#ps-card .ps-dial{max-width:100%}@media(max-width:900px){#ps-card .ps-stage{grid-template-columns:minmax(0,300px) minmax(0,1fr)}#ps-card .ps-stage>div:last-child{grid-column:1/-1;display:flex;gap:14px;align-items:center}}@media(max-width:640px){#ps-card .ps-stage{grid-template-columns:1fr}#ps-card .ps-stage>div:last-child{display:block}#ps-card .ps-bubble:after{display:none}}",
/* v8685 dial labels never wrap over the circle; card bottom clears the pager so matchup/actions never clip under it */
".ps-dial-lab{font-size:11px;letter-spacing:.05em;color:#c7d5e8;white-space:nowrap;line-height:1.1}.ps-dial-val{font-size:32px;line-height:1.05}.ps-dial-sub{font-size:10.5px;color:#37e6ff;white-space:nowrap;line-height:1.1}",
"@media(max-width:640px){.ps-dial{width:104px;height:104px}#ps-card{padding-bottom:132px}#ps-card .ps-ladder,#ps-card .ps-note{padding-right:72px}} /* pager zone: ladder/scout text never under UP/DOWN */",
"#ps-card{background:linear-gradient(180deg,#141b38,#0a0f24)!important;color:#eef3fb!important}#ps-card .ps-note,#ps-card .ps-vs{color:#d7e4f5!important}[data-screen=\"pink\"] .card{background:linear-gradient(180deg,#141b38,#0a0f24)!important;color:#eef3fb!important} /* v8997 bracket dark navy panel, white text readable (owner PWA audit) */",
"body.ps-active.ps-staging #ps-banner{top:calc(env(safe-area-inset-top,0px) + 88px);max-width:min(88vw,560px)}body.ps-active.ps-staging #ps-taunt{top:calc(env(safe-area-inset-top,0px) + 132px);max-width:min(300px,62vw)}body.ps-active.ps-staging #ps-tune{left:10px;bottom:calc(var(--cab-h,150px) + 122px);max-width:min(300px,62vw)}@media(orientation:landscape){body.ps-active.ps-staging #ps-banner{top:calc(env(safe-area-inset-top,0px) + clamp(92px,19dvh,138px))}body.ps-active.ps-staging #ps-taunt{top:calc(env(safe-area-inset-top,0px) + clamp(136px,27dvh,182px))}} /* v5637 bracket staging soul below plates, pass hard-off retained */",
].join("\n");
var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);

var banner=document.createElement("div"); banner.id="ps-banner"; banner.setAttribute("aria-hidden","true");
document.body.appendChild(banner);
var tauntEl=document.createElement("div"); tauntEl.id="ps-taunt"; tauntEl.setAttribute("aria-hidden","true");
document.body.appendChild(tauntEl);
var tuneEl=document.createElement("div"); tuneEl.id="ps-tune"; tuneEl.setAttribute("aria-hidden","true");
document.body.appendChild(tuneEl);

function coins(){ return window.__spoolCoins?window.__spoolCoins.bal():0; }
function paintBanner(){
 var r=round();
 banner.innerHTML='<span class="ps-logo"><img src="art/logo-primary-alpha-768.webp" alt="Spool Club"></span>'+
  '<span class="ps-title">🏁 CREW BRACKET</span>'+
  '<span class="ps-sub">'+(S.active?esc(r.name)+" · NIGHT "+S.night+" · POT "+S.pot+(STORE?" POINTS":" COINS"):"WINNER TAKES THE POT")+'</span>';
 tauntEl.innerHTML='<img data-lt-src="'+esc(r.img||"")+'" alt="" style="float:left;width:44px;height:56px;object-fit:cover;object-position:top;border-radius:9px;margin-right:8px;border:2px solid '+(r.theme?r.theme.accent:"#ff2ea6")+'">'+"“"+esc(tauntFor(r)).replace(/TRACK|SLIP|ET|BOOST|KINGS/g,function(m){return "<b>"+m+"</b>";})+"”"+
  '<span class="ps-driver">'+esc(r.driver)+" · "+esc(r.crew)+"</span>";
}
function paintTune(){
 var sel=document.getElementById("drag-car"), id=sel?sel.value:"";
 var t=[0,0,0];
 try{ if(window.__spoolTune&&id) t=window.__spoolTune.get(id); }catch(e){}
 var psi=18+t[2]*2, gear=t[0]>0?"SHORT +"+t[0]:(t[0]<0?"LONG "+t[0]:"STOCK");
 var mix=50+t[2]*8, launch=5200+t[1]*150;
 var _th="<b>🔧 TUNING</b><br>TURBO "+psi+" PSI · GEARING "+gear+"<br>NITROUS "+mix+"/"+(100-mix)+" · LAUNCH "+launch+" RPM<br>BOOST = MONEY"; if(tuneEl.__html!==_th){tuneEl.__html=_th;tuneEl.innerHTML=_th;}
}
function cardHTML(){
 var r=round(), bal=coins();
 var h='<div class="ps-h">🏁 CREW BRACKET</div>';
 if(S.lastQuote&&S.lastQuote.line){
  h+='<div class="ps-quote" style="display:flex;gap:9px;align-items:center;text-align:left;background:#101527;color:#fff;border:3px solid #00f0ff;border-radius:18px;padding:9px 12px;margin:7px 0;box-shadow:5px 5px 0 #f5b841"><img data-lt-src="'+esc(S.lastQuote.img||"")+'" alt="" style="width:38px;height:48px;object-fit:cover;object-position:top;border-radius:8px"><div style="font-weight:900;font-style:italic;font-size:13.5px;line-height:1.25">“'+esc(S.lastQuote.line)+'”<div style="font-style:normal;font-size:10.5px;letter-spacing:.07em;color:#9fb0c3">— '+esc(S.lastQuote.driver)+' · '+esc(S.lastQuote.round||"")+(S.lastQuote.win?" · YOU TOOK IT":" · RIVAL TOOK IT")+'</div></div></div>';
 }
 if(S.active&&S.round>=3){
  h+='<div class="ps-note" style="border:1px solid #ffd23f;border-radius:10px;padding:6px 9px;background:rgba(60,44,0,.35)"><b style="color:#ffd23f">👑 FINAL BOSS — RICKY “KING” VALDEZ.</b> Last rung, boss intensity: the King rolls out his king-spec hero car — the quickest machine in the club — and he does not stumble. Beat him and the bracket, the pot and the crown are yours.</div>';
 }
 var th=r.theme||{}, ini=r.driver.split(" ").map(function(w){return w[0];}).join("").slice(0,2);
 var _sel=document.getElementById("drag-car"),_tid=_sel?_sel.value:"",_t=[0,0,0]; try{ if(window.__spoolTune&&_tid)_t=window.__spoolTune.get(_tid); }catch(e){}
 var _psi=18+_t[2]*2,_launch=5200+_t[1]*150;
 h+='<div class="ps-stage" style="--ps-accent:'+(th.accent||"#ff2ea6")+';--ps-glow:'+(th.glow||"")+'"><div><img class="ps-portrait" data-lt-src="'+esc(r.card||r.img||"")+'" alt="'+esc(r.driver)+' portrait" style="border:3px solid '+(th.accent||"#ff2ea6")+'"><div class="ps-note" style="text-align:center"><b>'+esc(r.driver)+'</b><br>'+esc(r.crew)+' · '+esc(r.home||"")+'<br>'+esc(th.sig||"")+'<br><span class="ps-bpm">♪ '+(th.bpm||120)+' BPM THEME</span></div></div>'+
 '<div class="ps-bubble"><span class="ps-ribbon">'+esc(r.driver)+'</span>“'+esc(tauntFor(r))+'”<div style="font-size:11px;color:#9fb0c3;font-weight:800;margin-top:5px">WINNER TAKES THE POT · '+(STORE?"POINTS":"COINS")+' ONLY</div></div>'+
 '<div><div class="ps-dial"><span class="ps-dial-lab">LAUNCH RPM</span><span class="ps-dial-val">'+_launch+'</span><span class="ps-dial-sub">'+_psi+' PSI READY</span></div><div class="ps-note">🔧 TUNING<div class="ps-tunebar"><i style="width:'+Math.min(96,40+_psi*2)+'%"></i></div>Turbo '+_psi+' PSI · Gearing · Nitrous · Launch '+_launch+'<br>BOOST = MONEY</div></div></div>';
 h+='<div class="ps-vs">YOU vs '+esc(r.driver)+((r.crew&&r.crew!==r.name&&r.driver.indexOf(r.crew)<0)?' · '+esc(r.crew):'')+' · '+esc(r.name)+' · NIGHT '+S.night+'</div>'; /* v9870: no triple epithet — driver carries it, crew==round name for Nealon */
 h+='<div class="ps-ladder">'+ROUNDS.map(function(x,i){
   return '<span class="ps-rung'+(S.active&&i===S.round?" on":(S.active&&i<S.round?" done":""))+'" style="border-color:'+((x.theme&&x.theme.accent)||"#2a3342")+'"><img class="ps-rung-img" data-lt-src="'+esc(x.img||"")+'" alt="">'+esc(x.name)+"<br>"+esc(x.driver.split(" ")[0])+"</span>";
 }).join("")+"</div>";
 h+='<div class="ps-note">🔍 <b>Scout — '+esc(r.driver)+':</b> '+esc(r.style)+'.<br>⚠️ '+esc(r.weak)+'.'+(storyHook(r)?'<br>📖 '+esc(storyHook(r)):'')+'</div>'; /* v3421 rival personality behind the pink door, never on the strip */
 if(S.active){
  h+='<div class="ps-note"><b style="color:#ffd23f">'+esc(r.name)+" · NIGHT "+S.night+"</b> — pot <b>"+S.pot+(STORE?" points":" coins")+"</b>. Win to advance, win the Final to take the pot"+". Lose and the bracket ends. Your car is never on the line — coins only.</div>";
  h+='<div class="ps-note">Stage it on the Drag Strip below. '+esc(r.driver)+': “'+esc(tauntFor(r))+'”</div>';
  h+='<div class="ps-row"><button type="button" id="ps-quit">Walk away (forfeit pot)</button></div>';
 } else {
  h+='<div class="ps-note">Four rounds, four named rivals, one pot. '+(STORE?"Free entry — win the pot and bragging rights.":"Wager coins, pot doubles down the ladder.")+' Tuning, taunts and crew included. Your car is never on the line.</div>';
  if(S.titles) h+='<div class="ps-note">🏆 Bracket titles: <b>'+S.titles+"</b>"+(S.last?" · "+esc(S.last):"")+"</div>";
  else if(S.last) h+='<div class="ps-note">'+esc(S.last)+"</div>";
  if(S.entries) h+='<div class="ps-note">📋 Night '+S.night+' · '+S.entries+' entr'+(S.entries===1?"y":"ies")+' · '+S.elims+' elimination'+(S.elims===1?"":"s")+(S.bestPot?' · best pot taken <b>'+S.bestPot+(STORE?" points":" coins")+"</b>":"")+"</div>"; /* v3421 bracket record lives behind the door */
  if(STORE){
   h+='<div class="ps-row"><button type="button" class="ps-go" id="ps-enter" data-w="0">ENTER THE BRACKET — FREE</button></div>';
  } else {
   h+='<div class="ps-row">'+[10,25,50].map(function(w){
     return '<button type="button" class="ps-go'+(bal<w?" ps-short":"")+'" id="ps-enter-'+w+'" data-w="'+w+'">ENTER · '+w+' COINS'+(S.lastWager===w?" · LAST":"")+'</button>';
   }).join("")+"</div>";
   h+='<div class="ps-note">Balance: '+bal+' coins · Four wins pays 10× your entry.</div>';
   if(enterNote) h+='<div class="ps-note" id="ps-enter-note" role="status" style="border:1px solid #ffd23f;border-radius:10px;padding:6px 9px;background:rgba(60,44,0,.35)">'+esc(enterNote)+'</div>';
  }
 }
 return h;
}
function paintCard(){
 var db=document.getElementById("drag-body"); if(!db) return;
 var card=document.getElementById("ps-card");
 if(!card){
  card=document.createElement("div"); card.id="ps-card";
  card.setAttribute("aria-label","Crew Bracket");
  db.parentNode.insertBefore(card,db);
 }
 var html=cardHTML();
 if(card.__html!==html){ card.__html=html; card.innerHTML=html; wireCard(card); }
}
function wireCard(card){
 card.querySelectorAll("[data-w]").forEach(function(b){
  b.addEventListener("click",function(){
   var w=+b.getAttribute("data-w");
   if(!STORE&&window.__spoolCoins&&!window.__spoolCoins.add(-w)){ enterNote="Not enough coins — ENTER · "+w+" COINS needs "+w+", you have "+coins()+". Wins pay coins on the Drag Strip (RACE door → STAGE IT), and today's Drop collect pays +10 at the DAILY DROP door."; paintCard(); return; } /* v9925 GAUNTLET FIX (finding #4b): the old guard returned in silence behind a disabled button — a 0-coin newbie tapped the hub's loudest CTA and got nothing at all. Now the tap answers on the card: what it costs, what you have, and where coins come from. */
   enterNote="";
   S.active=true; S.round=0; S.wager=w; S.pot=STORE?100:w*2; S.last=""; S.lastQuote=null; S.entries=(S.entries||0)+1; S.lastWager=w; save();
   try{ window.dispatchEvent(new CustomEvent("spool:bracket",{detail:{stage:"start",round:0}})); }catch(e){} /* v9903 SOUND PASS: KONG bracket call (voice.js) */
   paintAll();
   var db=document.getElementById("drag-body");
   if(db) db.scrollIntoView({behavior:"smooth",block:"start"});
  });
 });
 var q=card.querySelector("#ps-quit");
 if(q) q.addEventListener("click",function(){
  S.active=false; S.last="Walked away in the "+round().name+" — pot forfeited."; S.round=0; S.pot=0; save(); paintAll();
 });
}
function paintAll(){ document.body.classList.toggle("ps-active",!!S.active); paintBanner(); paintTune(); paintCard(); armBoss(); }

/* v9837 FINAL BOSS (owner completeness pack): the last rung is Ricky
   at boss intensity — for THE FINAL he rolls out the quickest real
   machine in the club (his king-spec hero car, per his theme) via the
   P2 rival setter. Armed once per final; cleared when the round ends. */
var bossArmKey="";
function bossCarId(){
 try{
  var P=window.__spoolPhys; if(!P||typeof CARS==="undefined") return null;
  var best=null,bet=1e9;
  for(var i=0;i<CARS.length;i++){ var c=CARS[i]; if(!c||c.monster) continue;
   var m=P.machine(c.zero,c.top,c); if(m&&m.et<bet){ bet=m.et; best=c.id; } }
  return best;
 }catch(e){ return null; }
}
function armBoss(){
 if(!(S.active&&S.round>=3)) { bossArmKey=""; return; }
 var key="n"+(S.night||1)+"r"+S.round;
 if(bossArmKey===key) return;
 var id=bossCarId(); if(!id) return;
 try{
  if(window.__spoolP2&&window.__spoolP2.setRival(id)){ bossArmKey=key; }
 }catch(e){}
}

/* staging detection for taunt bubble: race-live + drag button says stage/burnout */
function stagingTick(){
 var live=document.body.classList.contains("race-live");
 var btn=document.getElementById("drag-btn");
 var lab=btn?(btn.textContent||""):"";
 var staging=live&&!document.body.classList.contains("race-running")&&/STAGE|BURNOUT|HEAT/i.test(lab)&&!/SHIFT|LAUNCH|WAIT FOR GREEN/i.test(lab); /* v4725 staging soul ends before tree: banner/taunt/tune never cover green or launch */
 document.body.classList.toggle("ps-staging",!!staging);
 if(staging&&S.active) paintTune();
}
var raf=0,__psTuple="";
function soon(){ if(raf) return; raf=requestAnimationFrame(function(){ raf=0;
 /* v3421 freeze fix: no 700ms interval, no repaint on every body class
    toggle (cab-inview scroll churn). Only staging/active/screen changes act. */
 var live=document.body.classList.contains("race-live");
 var btn=document.getElementById("drag-btn"), lab=btn?(btn.textContent||""):"";
 var tuple=(S.active?1:0)+"|"+(live?1:0)+"|"+lab+"|"+(document.body.getAttribute("data-arcade-screen")||"");
 if(tuple===__psTuple) return; __psTuple=tuple;
 stagingTick();
 if(document.body.getAttribute("data-arcade-screen")==="pink"){ paintCard(); armBoss(); }
}); }
if(window.MutationObserver) new MutationObserver(soon).observe(document.body,{attributes:true,attributeFilter:["class","data-arcade-screen"],childList:true,subtree:false});
setInterval(function(){ if(S.active&&document.body.classList.contains("race-live")) soon(); },700); /* staging label poll only during an entered bracket race */

/* concept button glyphs + sublabels */
function dressPanel(){
 var btns=document.querySelectorAll("#cab-panel .cab-btn");
 var glyphs=["","▲","▼","H","🔥"], subs=["START / MENU","TUNE / CHANGE","HIT ON GREEN!","HOLD TO SPRAY!"];
 btns.forEach(function(b,i){ if(glyphs[i]) b.textContent=glyphs[i]; });
 document.querySelectorAll("#cab-panel .cab-unit").forEach(function(unit,i){
  if(!unit.querySelector(".cab-sub")){
   var s=document.createElement("div"); s.className="cab-sub"; s.textContent=subs[i]||"";
   unit.appendChild(s);
  }
 });
}
dressPanel(); setTimeout(dressPanel,600);

/* bracket advance on race finish (wraps arcade finish, note appended) */
function hookFinish(){
 if(!window.__spoolArcade||window.__spoolArcade.__psHooked) return;
 var orig=window.__spoolArcade.finish;
 window.__spoolArcade.finish=function(run){
  var note=orig(run)||"";
  try{
   if(S.active&&run&&run.counts){
    var r=round();
    S.lastQuote={driver:r.driver,img:r.img,round:r.name,line:run.win?String(r.winLine||"").replace(/^[^:]+:\s*“?/,"").replace(/”$/,""):String(r.loseLine||"").replace(/^[^:]+:\s*“?/,"").replace(/”$/,""),win:!!run.win};
    if(run.win){
     if(S.round>=3){
      var pay=S.pot+(STORE?100:S.wager*2);
      if(!STORE&&window.__spoolCoins) window.__spoolCoins.add(pay);
      S.titles=(S.titles||0)+1; S.bestPot=Math.max(S.bestPot||0,pay); S.active=false; S.round=0; S.pot=0; S.night=(S.night||1)+1;
      S.last="🏆 BRACKET CHAMPION — beat "+r.driver+" and took "+pay+(STORE?" points":" coins")+"!";
      note+="<br>🏁 <b>CREW BRACKET CHAMPION!</b> You took the pot + <b>"+pay+(STORE?" points":" coins")+"</b>. LOUD! FAST! OBNOXIOUS!<br>"+esc(r.winLine);
      try{ if(window.__spoolArcade.chant) window.__spoolArcade.chant("win"); }catch(e){}
      /* v9837 champion ending sequence (arcade-pack.js renders it) */
      try{ window.__spoolChampion={pay:pay,driver:r.driver,line:r.winLine,titles:S.titles,ts:Date.now()};
       window.dispatchEvent(new CustomEvent("spool:champion",{detail:window.__spoolChampion})); }catch(e){}
     } else {
      S.round+=1; S.pot+=STORE?100:S.wager*2;
      try{ window.dispatchEvent(new CustomEvent("spool:bracket",{detail:{stage:"advance",round:S.round}})); }catch(e){} /* v9903 SOUND PASS: KONG round call (voice.js) */
      note+="<br>🏁 <b>"+esc(r.name)+" WON</b> — "+esc(r.driver)+" is beaten. Next: <b>"+esc(round().name)+" vs "+esc(round().driver)+"</b>, pot now "+S.pot+(STORE?" points":" coins")+".<br>"+esc(r.winLine);
     }
    } else {
     S.active=false; S.elims=(S.elims||0)+1; S.last="Eliminated in the "+r.name+" by "+r.driver+".";
     note+="<br>🏁 <b>BRACKET OVER</b> — "+esc(r.driver)+" keeps the pot. Run it back, champ.<br>"+esc(r.loseLine);
     S.round=0; S.pot=0;
    }
    save(); setTimeout(paintAll,50);
   }
  }catch(e){}
  return note;
 };
 window.__spoolArcade.__psHooked=true;
}
hookFinish(); setTimeout(hookFinish,800);
paintAll(); setTimeout(paintAll,800);
window.__spoolPinkSlip={version:3885,state:function(){ return JSON.parse(JSON.stringify(S)); },rounds:ROUNDS};
})();
