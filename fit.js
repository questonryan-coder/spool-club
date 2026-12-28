/* v9837 ONE-SCREEN MENU LAW (owner Dec 17, 2026 18:53-18:55 MST):
   "Everything in menu needs to be 1 screen, no scrolling needed and
   work in landscape and portrait mode" + the dedicated MENU HUB
   refinement: home IS a hub screen — small logo, the six doors
   (#jumpbar), coins/stats, music/sound toggles, HOW TO PLAY and
   CREDITS entries — all visible at once. Sub-screens return to the
   hub via MENU/BACK. Method: responsive compaction, never removal.
   The global <header> leaves the menu flow (the hub carries its
   essentials: .stats, #streak-bar, #recap and the install/mute/music
   row are RELOCATED into #hub-sec below, ids and listeners intact);
   header still renders in race-live / race-fs / race-result /
   attract states exactly as before, so staging and results are
   untouched. Race view, physics, saves, wheels: untouched. */
(function(){"use strict";
var css=[
/* ---- chrome: slim nav, header out of menu flow ---- */
"#arcade-nav{padding-top:4px!important;padding-bottom:4px!important}",
"#arcade-nav button{min-height:42px!important;padding:5px 12px!important}",
"body[data-arcade-screen]:not(.race-live):not(.race-fs):not(.race-result):not(.race-running):not(.attract-on) header{display:none!important}",
/* ---- jumpbar = the six doors, compact in both orientations ---- */
"#jumpbar{gap:6px!important;padding:6px 8px 2px!important}",
"#jumpbar::before{font-size:11px!important;padding-top:2px!important;letter-spacing:.18em!important}",
"#jumpbar a{min-height:46px!important;font-size:14px!important;padding:4px 6px!important}",
"#jumpbar a.mode-race{min-height:52px!important;font-size:19px!important}",
"@media(orientation:landscape) and (max-height:520px){#jumpbar{grid-template-columns:1.6fr 1fr 1fr 1fr 1fr 1fr!important;padding:4px 8px!important}#jumpbar::before{display:none!important}#jumpbar a{grid-column:auto!important;min-height:42px!important;font-size:11px!important;padding:3px 4px!important;white-space:normal!important;line-height:1.08!important;overflow:hidden}#jumpbar a.mode-race{grid-column:auto!important;min-height:42px!important;font-size:15px!important}}",
/* ---- the hub panel: exactly one stage page ---- */
"#hub-sec{display:flex!important;align-items:center;justify-content:center;padding:10px 12px!important;box-sizing:border-box}",
".hub-in{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;width:100%;max-width:720px;text-align:center}",
".hub-logo{width:min(320px,60vw);max-height:19dvh;object-fit:contain;display:block}",
".hub-stats .stats{display:flex!important;gap:7px;flex-wrap:wrap;justify-content:center;margin:0!important}",
".hub-stats .stat{background:rgba(16,22,38,.88);border:1px solid rgba(55,200,255,.35);border-radius:12px;padding:5px 13px;min-width:70px}",
".hub-stats .stat b{display:block;font-size:19px;color:#f5b841;line-height:1.1}",
".hub-stats .stat span{font-size:10.5px;color:#9fb0c3;letter-spacing:.04em}",
".hub-bar2{width:100%;max-width:560px}",
".hub-bar2 #streak-bar{margin:0!important}",
".hub-bar2 #recap{margin-top:4px;font-size:12.5px}",
".hub-row{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}",
".hub-btn{min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid #f5b841;background:rgba(20,16,4,.9);color:#ffd23f;font-weight:900;font-size:14px;letter-spacing:.05em;cursor:pointer;touch-action:manipulation}",
".hub-btn:active{transform:scale(.96)}",
".hub-toggles{display:inline-flex;gap:2px;align-items:center;background:rgba(10,14,26,.85);border:1px solid #232833;border-radius:12px;padding:0 6px}",
".hub-toggles>div{display:flex;align-items:center;gap:2px}",
".hub-hint{font-size:12px;color:#9fb0c3;max-width:520px;line-height:1.35}",
"@media(orientation:landscape) and (max-height:520px){.hub-in{flex-direction:row;flex-wrap:wrap;gap:6px 14px}.hub-logo{width:210px;max-height:30dvh}.hub-hint{display:none}.hub-stats .stat{padding:3px 10px;min-width:60px}.hub-stats .stat b{font-size:16px}.hub-btn{min-height:40px;padding:6px 12px;font-size:13px}}",
"@media(max-width:640px){#hub-sec{padding-right:12px!important}} /* v9859c: the old 78px right gutter existed for the floating side pager; on the hub the pager now docks at the bottom (css6), so the hub column runs symmetric full width */",
"@media(orientation:landscape) and (max-height:520px){.screen-page{padding-right:76px;box-sizing:border-box}}",
/* ---- sub-screen bars + section type compaction ---- */
".screen-bar{padding:4px!important}",
".screen-back{min-height:44px!important;min-width:102px!important;font-size:15px!important;padding:6px 10px!important}",
".screen-title{font-size:clamp(16px,2.4vw,21px)!important}",
".screen-page .sec{padding-top:8px!important}",
".screen-page .sec>h2{font-size:clamp(17px,3.2vw,23px)!important;margin:4px 0 8px!important}",
/* ---- CREW BRACKET card: one screen, both orientations ---- */
"#ps-card{padding:10px 12px!important;margin:0!important}",
"#ps-card .ps-h{font-size:clamp(19px,4.4vw,25px)!important}",
"#ps-card .ps-note{font-size:12px!important;margin:4px 0!important;line-height:1.35!important}",
"#ps-card .ps-vs{margin:3px 0!important;font-size:14px!important}",
"#ps-card .ps-ladder{margin:6px 0 2px!important}",
"#ps-card .ps-rung{padding:4px 8px!important;font-size:11px!important}",
"#ps-card .ps-row{margin-top:7px!important}",
"#ps-card button{min-height:44px!important}",
"#ps-card .ps-stage{margin:7px 0!important;gap:9px!important}",
"@media(max-width:640px){#ps-card{padding-bottom:10px!important}#ps-card .ps-ladder,#ps-card .ps-note{padding-right:0!important}}",
"@media(orientation:landscape) and (max-height:520px){#ps-card{padding:8px 10px!important}#ps-card .ps-stage{grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important}#ps-card .ps-portrait{width:150px!important;height:115px!important}#ps-card .ps-dial{width:84px!important;height:84px!important}#ps-card .ps-dial-val{font-size:18px!important}#ps-card .ps-bubble{font-size:13px!important;padding:6px 8px!important}#ps-card .ps-note{font-size:11px!important}#ps-card .ps-h{font-size:18px!important}}",
/* ---- DAILY DROP: primary card leads, art capped on short screens ---- */
"@media(orientation:landscape) and (max-height:520px){#drop-card img{max-height:24dvh!important;object-fit:cover!important}.screen-page .sec .card{padding:10px!important}}",
/* ---- CLUBHOUSE: battle/quiz cards compact on short screens ---- */
"@media(orientation:landscape) and (max-height:520px){.battle button,.battle .card{min-height:76px!important}.quiz-opt{min-height:44px!important}}",
/* ---- PRIZE COUNTER: intro + coin cards compact on short screens ---- */
"@media(orientation:landscape) and (max-height:520px){#insert-coin>p{font-size:12px!important;line-height:1.35!important;margin-bottom:8px!important}}",
/* ---- GARAGE: showroom head compact on short screens ---- */
"@media(orientation:landscape) and (max-height:520px){#garage-head{margin-bottom:4px!important}}"
].join("\n");
var st=document.createElement("style");st.id="fit-css";st.textContent=css;document.head.appendChild(st);

/* ---- round 2: measured compaction (probe-v9837 geometry) ---- */
var css2=[
/* HUB: exact one stage page (height set in JS below) */
"#hub-sec{box-sizing:border-box}",
/* CREW BRACKET portrait: 3-column stage (portrait | taunt | dial) */
"@media(max-width:640px){#ps-card .ps-stage{grid-template-columns:1fr!important;gap:10px!important;align-items:start!important}#ps-card .ps-stage>div:last-child{grid-column:auto!important}#ps-card .ps-portrait{width:100%!important;height:auto!important}#ps-card .ps-dial{width:120px!important;height:120px!important}#ps-card .ps-dial-val{font-size:26px!important}#ps-card .ps-bubble{font-size:13.5px!important;padding:8px 10px!important}#ps-card .ps-note{font-size:11.5px!important;line-height:1.32!important}}",
/* CREW BRACKET short landscape: card becomes 2 columns — stage left, race data right */
"@media(orientation:landscape) and (max-height:520px){#ps-card{display:grid!important;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);column-gap:14px;align-items:start}#ps-card .ps-h{grid-column:1/-1}#ps-card>.ps-stage{grid-column:1;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,.8fr)!important;gap:8px!important}#ps-card>.ps-quote{grid-column:1}#ps-card>.ps-vs,#ps-card>.ps-ladder,#ps-card>.ps-note,#ps-card>.ps-row{grid-column:2}#ps-card .ps-portrait{width:132px!important;height:102px!important}#ps-card .ps-dial{width:80px!important;height:80px!important}#ps-card .ps-dial-val{font-size:20px!important}#ps-card .ps-bubble{font-size:12px!important;padding:5px 7px!important}#ps-card .ps-note{font-size:11px!important;line-height:1.3!important}#ps-card .ps-scout{font-size:11px!important}}",
/* DAILY DROP portrait: art capped, specs/story tightened — collect row lands on page 1 */
"#drop-card img.cardart{max-height:205px!important;width:100%!important;object-fit:cover!important}",
"#drop-card .cbody{padding:12px 14px!important}",
"#drop-card .cname{font-size:26px!important;line-height:1.12!important}",
"#drop-card .spec{padding:7px 9px!important}#drop-card .spec b{font-size:15.5px!important}",
"#drop-card .story{font-size:13.5px!important;line-height:1.38!important;margin:8px 0!important}",
"#drop-card .game{padding:10px!important;margin-top:10px!important}#drop-card .game .opt{min-height:44px!important}",
/* DAILY DROP short landscape: art column left, card body in 2 columns right */
"@media(orientation:landscape) and (max-height:520px){#screen-drop>h2{display:none!important}#drop-card{display:grid!important;grid-template-columns:minmax(0,32%) minmax(0,1fr);grid-template-rows:auto 1fr;padding:0!important;overflow:hidden}#drop-card img.cardart{grid-column:1;grid-row:1;max-height:168px!important;height:168px}#drop-card .band{grid-column:1;grid-row:2}#drop-card .cbody{grid-column:2;grid-row:1/span 2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:12px;align-content:start;padding:10px 12px!important}#drop-card .cname{font-size:20px!important}#drop-card .cbody>.cname,#drop-card .cbody>.cyears,#drop-card .cbody>.setname,#drop-card .cbody>.specs{grid-column:1}#drop-card .cbody>p,#drop-card .cbody>.founding,#drop-card .cbody>.actions{grid-column:2}#drop-card .cbody>.game{grid-column:1/-1}#drop-card .story{font-size:12.5px!important}#drop-card .spec{padding:5px 7px!important}#drop-card .spec b{font-size:13.5px!important}}",
/* GARAGE showroom: stage height capped so head + showroom share page 1 */
"#sr-stage{height:205px!important}",
"@media(orientation:landscape) and (max-height:520px){#screen-garage>h2{display:none!important}#sr-stage{height:104px!important}#sr-car{min-height:40px!important;margin:4px 0!important;padding:6px 10px!important}}",
/* PRIZE COUNTER: intro copy tightened */
"#insert-coin>p{font-size:13.5px!important;line-height:1.42!important}",
"@media(orientation:landscape) and (max-height:520px){#insert-coin>h2{display:none!important}#insert-coin>p{font-size:12px!important;line-height:1.35!important}}",
/* CLUBHOUSE: header row tightened on short screens */
"@media(orientation:landscape) and (max-height:520px){#cy-card .cy-h{font-size:19px!important}#cy-card .cy-note{font-size:12px!important}}"
].join("\n");
var st2=document.createElement("style");st2.id="fit-css-2";st2.textContent=css2;document.head.appendChild(st2);

/* ---- round 3: measured fixes (probe round 2) ---- */
var css3=[
/* section h2s are track-level siblings, not children of the secs:
   hide the redundant one (the screen bar already names the door) on
   short landscape screens to win back a full row */
"@media(orientation:landscape) and (max-height:520px){body[data-arcade-screen=\"drop\"] .page-track>h2,body[data-arcade-screen=\"garage\"] .page-track>h2,body[data-arcade-screen=\"shop\"] .page-track>h2{display:none!important}}",
/* CREW BRACKET short landscape: enter buttons become one full-width row under both columns */
"@media(orientation:landscape) and (max-height:520px){#ps-card>.ps-row{grid-column:1/-1!important;display:flex!important;gap:8px!important}#ps-card>.ps-row button{flex:1 1 0;min-height:44px!important}#ps-card .ps-ladder{margin:4px 0!important}#ps-card>.ps-note{margin:3px 0!important}}",
/* DAILY DROP portrait: auction options in one row — the break lands between question and answers */
"#drop-card .game .opts{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important}",
"#drop-card .game .opt{padding:7px 5px!important;font-size:13px!important;text-align:center!important}",
/* DAILY DROP short landscape: band hugs the art, card body tightened, game flips whole */
"@media(orientation:landscape) and (max-height:520px){#drop-card{grid-template-rows:auto auto!important;align-content:start!important}#drop-card .story{font-size:12px!important;line-height:1.32!important}#drop-card .cbody>p{font-size:12px!important}#drop-card .founding{font-size:11px!important;padding:4px 7px!important}#drop-card .spec{padding:4px 6px!important}#drop-card .actions{margin-top:6px!important}}",
/* GARAGE: final showroom stage caps */
"#sr-stage{height:190px!important}",
"@media(orientation:landscape) and (max-height:520px){#sr-stage{height:84px!important}}",
/* CLUBHOUSE: jump chips compact (the chip row is cy-card's third child) */
"#cy-card>div:nth-child(3){display:flex!important;flex-wrap:wrap;gap:5px!important;align-items:center}",
"#cy-card>div:nth-child(3) button{min-height:38px!important;padding:5px 9px!important;font-size:11.5px!important}",
"@media(orientation:landscape) and (max-height:520px){#cy-card>div:nth-child(3){flex-wrap:nowrap!important}#cy-card>div:nth-child(3) button{white-space:nowrap}}"
].join("\n");
var st3=document.createElement("style");st3.id="fit-css-3";st3.textContent=css3;document.head.appendChild(st3);

/* ---- round 4: sec-id truth (probe-secs) + pink landscape endgame ---- */
var css4=[
/* the drop/garage secs carry no id: address them by data-screen */
"@media(orientation:landscape) and (max-height:520px){[data-screen=\"drop\"]>h2,[data-screen=\"garage\"]>h2:first-of-type{display:none!important}}",
/* CREW BRACKET short landscape: the screen bar duplicates the global
   nav (MENU + CREW BRACKET crumb) — it leaves, the card takes the room */
"@media(orientation:landscape) and (max-height:520px){body[data-arcade-screen=\"pink\"] .screen-bar{display:none!important}#ps-card{grid-template-columns:minmax(0,1.35fr) minmax(0,.85fr)!important;row-gap:4px!important;padding:8px 10px!important}#ps-card>.ps-ladder{grid-column:1}#ps-card>.ps-note{font-size:10.5px!important;line-height:1.26!important}#ps-card .ps-stage{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,.85fr)!important}#ps-card .ps-portrait{width:120px!important;height:92px!important}#ps-card .ps-dial{width:76px!important;height:76px!important}#ps-card .ps-dial-val{font-size:19px!important}#ps-card .ps-tune-txt{font-size:10.5px!important;line-height:1.25!important}#ps-card .ps-tune-h{font-size:10px!important}#ps-card .ps-quote{padding:5px 8px!important;font-size:12px!important}#ps-card .ps-quote img{width:30px!important;height:38px!important}}",
/* DAILY DROP short landscape: final squeeze so the collect row lands on page 1 */
"@media(orientation:landscape) and (max-height:520px){#drop-card .cbody{padding:8px 10px!important}#drop-card .cname{font-size:18px!important}#drop-card .cyears{font-size:12px!important}#drop-card .setname{font-size:11px!important;padding:2px 7px!important}#drop-card .specs{gap:5px!important;margin-top:6px!important}#drop-card .game{padding:8px!important}#drop-card .game h3{font-size:14px!important;margin:0 0 4px!important}#drop-card .game p{font-size:12px!important;margin:0 0 6px!important}}"
].join("\n");
var st4=document.createElement("style");st4.id="fit-css-4";st4.textContent=css4;document.head.appendChild(st4);

/* ---- round 5: short-landscape endgame (probe round 4) ---- */
var css5=[
/* drop + garage bars duplicate the global nav too — out in short landscape */
"@media(orientation:landscape) and (max-height:520px){body[data-arcade-screen=\"drop\"] .screen-bar,body[data-arcade-screen=\"garage\"] .screen-bar,body[data-arcade-screen=\"games\"] .screen-bar,body[data-arcade-screen=\"quiz\"] .screen-bar,body[data-arcade-screen=\"showdown\"] .screen-bar,body[data-arcade-screen=\"streak\"] .screen-bar,body[data-arcade-screen=\"battle\"] .screen-bar{display:none!important}}",
/* bracket card: a breath of zoom finishes the landscape fit */
"@media(orientation:landscape) and (max-height:520px){#ps-card{zoom:.88}}",
/* drop card body: balanced two-column flow, auction game spans full width */
"@media(orientation:landscape) and (max-height:520px){#drop-card .cbody{display:block!important;columns:2;column-gap:14px;padding:8px 10px!important}#drop-card .cbody>.game{column-span:all}#drop-card .cbody>*{break-inside:avoid}#drop-card .cbody>.story,#drop-card .cbody>p{break-inside:auto}#drop-card img.cardart{max-height:150px!important;height:150px}#drop-card .story{font-size:11.5px!important}#drop-card .specs{margin-top:6px!important}#drop-card .band{align-self:start!important}#drop-card .spec span{white-space:nowrap;font-size:9.5px!important;letter-spacing:0!important}}"
].join("\n");
var st5=document.createElement("style");st5.id="fit-css-5";st5.textContent=css5;document.head.appendChild(st5);

/* ---- round 6: BEAT THE CREW trio strip on the hub (owner poster
   target, Dec 17, 2026 19:34 MST) — the poster's composition in live
   elements: arrow banner, three tall neon-framed crew cards in
   magenta/cyan/gold, poster name styling (RICKY = KING VALDEZ, his
   boss title). The strip is the bracket's front door. ---- */
var css6=[
".hub-crew{width:100%;max-width:560px;cursor:pointer;touch-action:manipulation}",
".hub-crew-banner{display:inline-block;background:linear-gradient(90deg,#ff1e8a,#ff5eae);color:#141414;font-weight:900;font-style:italic;letter-spacing:.1em;font-size:12.5px;padding:3px 18px;clip-path:polygon(4% 0,96% 0,100% 50%,96% 100%,4% 100%,0 50%);margin-bottom:6px}",
".hub-crew-cards{display:flex;flex-direction:column;gap:7px} /* v9859b: ONE stacked list of five — bracket order Nealon, Mia, Dex, Ricky, Queston (owner Dec 19 portrait ruling) */",
".hub-cc{position:relative;width:100%;display:flex;align-items:stretch;gap:8px;padding:5px;box-sizing:border-box;border:2.5px solid var(--cc);border-radius:10px;overflow:hidden;box-shadow:0 0 13px var(--cc);background:#0b0e17} /* v9851 founder-pattern card: portrait thumb + name beside it, never over the face (owner Dec 18: Mia/Dex/Ricky were cover-cropped into a landscape frame — faces cut, names across them; Queston's founder card is the standard) */",
".hub-cc img{width:118px;height:91px;object-fit:cover;object-position:top;border-radius:6px;flex:none;display:block}",
".hub-cc-name{position:static;flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;padding:0;background:none;text-align:left;line-height:1}",
".hub-cc-name b{display:block;font-size:19px;font-style:italic;letter-spacing:.02em;text-shadow:0 2px 0 #000}",
".hub-cc-name span{display:block;font-size:9.5px;font-weight:800;color:#fff;letter-spacing:.06em;margin-top:1px}",
".hub-crew:active .hub-cc{transform:scale(.985)}",
".hub-founder{border-color:#ffe9a8;box-shadow:0 0 13px rgba(255,233,168,.55),inset 0 0 0 2px #0b0e17,inset 0 0 0 4px rgba(255,233,168,.75);cursor:pointer} /* v9859b ONE FORMAT (owner Dec 19, portrait phone ruling): Queston's card IS a hub-cc — same box, same portrait, same name typography as the four hosts. The founder difference is the gold ring + the FOUNDER tag, never the size. The old compact strip (40px thumb, own plate) is retired. */",
".hub-founder-tag{flex:none;align-self:center;background:linear-gradient(90deg,#f5b841,#ffe9a8);color:#141414;font-size:8.5px;font-weight:900;font-style:italic;letter-spacing:.08em;padding:2px 7px;border-radius:6px;box-shadow:0 1px 0 #000}",
"@media(max-width:640px){.hub-crew{width:calc((100vw - 24px)/var(--hubz,1))}} /* v9859c FULL WIDTH (owner Dec 19): the card list counter-zooms against the hub fit zoom (--hubz, set by fitHub) — rendered width is the full frame minus the 12px margins at ANY zoom; the v9859b +66px reclaim was eaten by the zoom and measured only 69% on the portrait capture */",
"@media(max-width:640px){body:has(#hub-sec:not([hidden])) #page-pager{flex-direction:row;left:12px;right:12px;width:auto;bottom:max(8px,env(safe-area-inset-bottom))}body:has(#hub-sec:not([hidden])) #page-pager button{flex:1;min-height:42px}body:has(#hub-sec:not([hidden])) #page-count{display:flex;align-items:center;justify-content:center;padding:2px 12px;border:0;border-left:2px solid rgba(245,184,65,.6);border-right:2px solid rgba(245,184,65,.6)}body:has(#hub-sec:not([hidden])) #hub-sec{padding-bottom:64px!important}body:has(#hub-sec:not([hidden])) #xb-bar{bottom:calc(64px + env(safe-area-inset-bottom))!important;left:12px!important} /* v9895 (owner phone audit Dec 21): the settings bar's global bottom-left dock landed ON the hub's horizontal pager bar — the TV and Big text pills stacked over the pager's UP segment and each other. On hub screens the bar now docks in its own strip directly above the pager, clear of the pager and of itself. */body:has(#hub-sec:not([hidden])) .screen-page{padding-right:0!important}} /* v9859b+c: while the hub is up, the pager docks as a horizontal bar in a reserved 64px band at the frame bottom — fully usable, and it can never overlap a card; the .screen-page pager gutter (70px, screens.js) also stands down so the hub centers on the true frame */",
"@media(orientation:landscape) and (max-height:520px){.hub-crew{max-width:640px}.hub-crew-banner{font-size:11px;padding:2px 14px;margin-bottom:4px}.hub-cc{padding:3px;gap:6px}.hub-cc img{width:84px;height:64px}.hub-cc-name b{font-size:14px}.hub-cc-name span{font-size:8px}}",
"@media(max-width:640px){.hub-crew-cards{flex-direction:column}.hub-cc{gap:8px;padding:5px;max-width:none;width:100%}.hub-cc img{width:104px;height:80px}.hub-cc-name b{font-size:19px}.hub-cc-name span{font-size:9.5px}}" /* v9851 narrow screens stack the crew as full-width founder-pattern strips — a three-across row leaves only ~11px for each name at phone width */
].join("\n");
var st6=document.createElement("style");st6.id="fit-css-6";st6.textContent=css6;document.head.appendChild(st6);
document.addEventListener("click",function(e){
 var fd=e.target&&e.target.closest?e.target.closest("#hub-founder"):null;
 if(fd){ if(window.__spoolStandard) window.__spoolStandard(); return; }
 var t=e.target&&e.target.closest?e.target.closest("#hub-crew"):null;
 if(t&&window.__spoolScreen) window.__spoolScreen("pink",true);
});
document.addEventListener("keydown",function(e){
 if((e.key==="Enter"||e.key===" ")&&document.activeElement&&document.activeElement.id==="hub-founder"){ e.preventDefault(); if(window.__spoolStandard) window.__spoolStandard(); return; }
 if((e.key==="Enter"||e.key===" ")&&document.activeElement&&document.activeElement.id==="hub-crew"){ e.preventDefault(); if(window.__spoolScreen) window.__spoolScreen("pink",true); }
});

/* ---- round 7: SIDE GAMES one-screen law (owner Dec 17, 2026
   19:48 MST: "The quiz trio should be 1 screen"). The trio + the
   Head-to-Head moved out of the clubhouse flow into their own
   screens behind a SIDE GAMES hub; each play surface is compacted
   to fit the stage in both orientations — question, options and
   score/progress all visible at once, no scrolling. ---- */
var css7=[
".sg-list{display:flex;flex-direction:column;gap:9px}",
".sg-row{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:linear-gradient(160deg,rgba(23,30,52,.96),rgba(9,12,24,.97));border:1.5px solid #2a3342;border-radius:14px;padding:12px 15px;cursor:pointer;touch-action:manipulation;width:100%}",
".sg-row b{font-size:17.5px;font-style:italic;letter-spacing:.02em;color:#fff}",
".sg-row span{font-size:12.5px;color:#9fb0c3;font-weight:700}",
".sg-row:active{transform:scale(.99)}",
"[data-screen=games] .gnote{margin-top:10px}",
/* quiz + showdown: options compact; landscape = 2-col grid */
"[data-screen=quiz] .card>div,[data-screen=showdown] .card>div{padding:12px 14px!important}",
"[data-screen=streak] .card>div{padding:12px 14px!important}",
"[data-screen=streak] #pricestreak-body>p{font-size:13px!important;line-height:1.4}",
"[data-screen=streak] #pricestreak-body img{height:118px;object-fit:cover}",
"[data-screen=battle] .vs{margin-top:8px}",
"@media(orientation:landscape) and (max-height:520px){",
".sg-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
".sg-row{padding:9px 12px}.sg-row b{font-size:15.5px}.sg-row span{font-size:11.5px}",
"[data-screen=games] .gnote{margin-top:7px;font-size:12px}",
"[data-screen=quiz] .card>div,[data-screen=showdown] .card>div,[data-screen=streak] .card>div{padding:9px 12px!important}",
"[data-screen=quiz] #quiz-body>p,[data-screen=showdown] #showdown-body>p{font-size:14.5px!important;margin-bottom:7px!important}",
"[data-screen=quiz] .opts,[data-screen=showdown] .opts{display:grid!important;grid-template-columns:1fr 1fr;gap:7px;margin-top:7px}",
"[data-screen=quiz] .quiz-opt,[data-screen=showdown] .sd-opt{min-height:46px!important;font-size:14px;padding:6px 9px}",
"[data-screen=quiz] .gnote,[data-screen=showdown] .gnote{margin-top:7px;font-size:12.5px}",
"[data-screen=streak] #pricestreak-body>p{font-size:12px!important;line-height:1.35}",
"[data-screen=streak] #pricestreak-body img{height:54px}",
"[data-screen=streak] .btn-collect{padding-top:8px!important;padding-bottom:8px!important}",
"[data-screen=battle] .battle button,[data-screen=battle] .battle .card{min-height:86px!important}",
"}"
].join("\n");
var st7=document.createElement("style");st7.id="fit-css-7";st7.textContent=css7;document.head.appendChild(st7);
document.addEventListener("click",function(e){
 var t=e.target&&e.target.closest?e.target.closest("[data-game]"):null;
 if(t&&window.__spoolScreen) window.__spoolScreen(t.getAttribute("data-game"),true);
});

/* ---- round 8: HUB DOORS + page chrome (owner menu architecture,
   Dec 17, 2026 19:54 MST). The hub carries the six doors as big
   cards (portrait 2x3, landscape 3x2) under the logo; the old
   jumpbar strip retires (the hub IS the door page now). Every page
   keeps the same chrome: BACK top-left (global pill), page title
   (nav crumb), and a live COINS chip in the nav bar. ---- */
var css8=[
"#jumpbar{display:none!important}",
".hub-doors{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;max-width:560px}",
".hub-door{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;background:linear-gradient(160deg,rgba(23,30,52,.96),rgba(9,12,24,.97));border:1.5px solid #2a3342;border-radius:14px;padding:11px 13px;cursor:pointer;touch-action:manipulation}",
".hub-door b{font-size:15.5px;font-style:italic;letter-spacing:.02em;color:#fff;white-space:nowrap}",
".hub-door span{font-size:11px;color:#9fb0c3;font-weight:700}",
".hub-door:active{transform:scale(.98)}",
".hub-door[data-door=race]{border-color:#ff1e8a;box-shadow:0 0 12px rgba(255,30,138,.35)}",
"#fit-coins{margin-left:8px;font-weight:900;font-style:italic;color:#f5b841;font-size:13.5px;white-space:nowrap;letter-spacing:.03em}",
"@media(orientation:landscape) and (max-height:520px){.hub-doors{grid-template-columns:1fr 1fr 1fr;max-width:680px;gap:7px}.hub-door{padding:7px 11px}.hub-door b{font-size:14.5px}.hub-door span{font-size:10px}.hub-crew-banner{display:none}.hub-logo{max-height:24dvh!important}}"
].join("\n");
var st8=document.createElement("style");st8.id="fit-css-8";st8.textContent=css8;document.head.appendChild(st8);
document.addEventListener("click",function(e){
 var t=e.target&&e.target.closest?e.target.closest(".hub-door"):null;
 if(!t)return;
 var d=t.getAttribute("data-door");
 if(d==="race"){ var bt=document.getElementById("drag-btn"), db=document.getElementById("drag-body"); if(bt)bt.scrollIntoView(); else if(db)db.scrollIntoView(); if(bt){ var tries=0; var reassert=setInterval(function(){ var scr=document.body.getAttribute("data-arcade-screen"); var b2=document.getElementById("drag-btn"); if((scr&&scr!=="home")||!b2||++tries>6){ clearInterval(reassert); return; } var r=b2.getBoundingClientRect(); if(r.top>=0&&r.bottom<=innerHeight){ clearInterval(reassert); return; } if(r.bottom>innerHeight&&window.__spoolPages&&window.__spoolPages.flip){ var st=window.__spoolPages.state(); if(st&&st.page<st.pages){ window.__spoolPages.flip(1); return; } } b2.scrollIntoView(); },450); } } /* v9883 AAA CYCLE 2: the door named "Stage the strip" lands on the STAGE IT control itself — the v9879 pager's scrollIntoView override flips to the button's planned page (measured page 5/6) instead of the deck top (page 2/6, 3 DOWN flips above the control). The re-assert loop covers the TV geometry: the deck card is an oversize block sliced at fixed span offsets, and at 1080p the slice falls 6 px above the button's top (offsetTop 3066 vs span start 3072, probe-measured) so the button straddles into the next span — when the landing leaves it cut at the bottom, one corrective DOWN flip puts it whole at the next span's top; the loop stops the moment the button is fully in view, the screen changes, or ~2.7 s pass. */
 else if(d==="friend"){ /* R7 SG-3: RACE A FRIEND door — the live friend race is the CHALLENGER card (phonejoin.js: scan/code, Lane 2, no account, no split-screen); a stranger had no hub door to it, only the collapsed edge tab. The door expands that same card in place (its own toggle owns the expand/collapse state + backdrop). Fallback if the card never mounted (p2 opted out on this device): land on the race deck, whose panel carries the Ghost Codes race-a-friend flow. */
  var pc=document.getElementById("p2join-card"), tg=document.getElementById("p2join-toggle");
  if(pc&&tg&&pc.classList.contains("p2-collapsed")) tg.click();
  else if(!pc){ var gi=document.getElementById("ghost-code-in"), dbf=document.getElementById("drag-body"); if(gi) gi.scrollIntoView(); else if(dbf) dbf.scrollIntoView(); } }
 else if(window.__spoolScreen) window.__spoolScreen(d,true);
});
/* ---- round 9: RACE-VIEW LAW (owner Dec 17, 2026 19:59 MST, from
   his own race video): "Nothing should ever block views of the
   race, the drag strip is open view." During staging/racing the
   floating BACK pill leaves the strip; the EXIT RACE pill is gone
   entirely (the popout it served no longer exists). Exiting a race
   happens on the full-screen results page (REMATCH / CHANGE CAR /
   MENU) — BACK returns the moment the pass ends (race-result).
   Lane cards (ET/MPH) and the bottom control deck stay: they are
   the frame, not the view. ---- */
var css9=[
"body.race-live #global-back{display:none!important}",
"html body.race-fs #drag-body>#fs-exit,html body #fs-exit{display:none!important}"
].join("\n");
var st9=document.createElement("style");st9.id="fit-css-9";st9.textContent=css9;document.head.appendChild(st9);
setInterval(function(){ var fx=document.getElementById("fs-exit"); if(fx) fx.style.setProperty("display","none","important"); },700);

(function coinsChip(){
 function build(){
  var nav=document.getElementById("arcade-nav");
  if(!nav||document.getElementById("fit-coins"))return;
  var s=document.createElement("span");s.id="fit-coins";s.textContent="🪙 0";
  nav.appendChild(s);
 }
 function sync(){
  build();
  var el=document.getElementById("fit-coins");if(!el)return;
  try{ var c=JSON.parse(localStorage.getItem("spoolclub_coins")||"{}"); el.textContent="🪙 "+(c.bal||0); }catch(e){}
 }
 sync(); setInterval(sync,900);
})();

/* ---- hub sizing: the hub panel is exactly one stage page tall ---- */
function sizeHub(){
 var stg=document.getElementById("screen-stage"), hub=document.getElementById("hub-sec");
 if(stg&&hub&&stg.clientHeight>0){ var hh=stg.clientHeight; if(window.innerWidth<=640) hh=Math.max(200,hh-64); hub.style.height=hh+"px"; } /* v9879: at phone widths the home pager docks across the bottom — the hub panel ends 64px early with the page window (screens.js), so hub content never runs under the dock */
 fitHub();
 fillHubCards(); /* v9879: hub card fill refreshes with the hub (balance / rivalry may have moved) */
}
/* v9847 measured fit (the guarantee behind round 10): whatever the
   device, browser chrome or font scale, if the hub stack measures
   taller than its one-page panel, .hub-in zooms down just enough
   that EVERY door — CREDITS included — is on the screen. Static
   compaction does the everyday work; this catches every surface
   the lab never saw. Runs wherever sizeHub runs + after the hub
   relocations in build(). */
function fitHub(){
 var hub=document.getElementById("hub-sec"), inn=hub?hub.querySelector(".hub-in"):null;
 if(!hub||!inn) return;
 if(hub.clientHeight<=0) return; /* v9879: a hidden page measures 0 — never clear a fitted zoom on a zero-height measure. The screen-change observer fires before screens.js's debounced apply() shows the page; clearing here left the hub at zoom 1 on return, spilling the crew cards into the pager dock (probe-caught, run2/run3). */
 inn.style.zoom="";
 var H=hub.clientHeight, h=inn.scrollHeight, z=1;
 if(H>0&&h>H+2){ z=(H-4)/h; if(z<0.45)z=0.45; inn.style.zoom=z.toFixed(3); }
 inn.style.setProperty("--hubz",z.toFixed(3)); /* v9859c: the crew card list counter-zooms against this (css6) so it holds the full frame width at any fit zoom — the raw zoom alone left the cards at ~69% width on the owner's portrait phone */
}
window.addEventListener("resize",sizeHub);
window.addEventListener("orientationchange",function(){ setTimeout(sizeHub,120); setTimeout(sizeHub,450); });

/* ---- relocate header essentials into the hub (ids/listeners intact) ---- */
function move(el,host){ if(el&&host&&el.parentNode!==host) host.appendChild(el); }
function build(){
 var hub=document.getElementById("hub-sec"); if(!hub) return;
 var header=document.querySelector("header");
 var stats=header?header.querySelector(".stats"):null;
 move(stats,document.getElementById("hub-stats"));
 var bar2=document.getElementById("hub-bar2");
 move(document.getElementById("streak-bar"),bar2);
 move(document.getElementById("recap"),bar2);
 var mute=document.getElementById("mute-btn");
 var tgl=document.getElementById("hub-toggles");
 if(mute&&tgl){
  var row=mute.parentNode; /* the install/mute row div (music btn joins it) */
  if(row&&row.tagName==="DIV") move(row,tgl);
 }
 fitHub(); /* v9847: relocations change the stack height — refit */
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",build); else build();
setTimeout(build,600); setTimeout(build,1800); /* music btn arrives async */
setTimeout(sizeHub,350); setTimeout(sizeHub,1100); setTimeout(sizeHub,2400);

/* ---- hub is the anchor: arriving home lands on hub page 1 ---- */
function hubTop(){
 var hub=document.getElementById("hub-sec"); if(!hub) return;
 try{ hub.scrollIntoView({block:"start"}); }catch(e){ try{ hub.scrollIntoView(); }catch(_){} }
}
var lastScr=document.body.getAttribute("data-arcade-screen")||"home";
new MutationObserver(function(){
 var now=document.body.getAttribute("data-arcade-screen")||"home";
 sizeHub();
 if(now==="home"&&lastScr!=="home"){ setTimeout(hubTop,60); setTimeout(sizeHub,350); } /* v9879: refit once the debounced apply() has actually shown the page */
 lastScr=now;
}).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen"]});
document.addEventListener("click",function(e){
 var t=e.target&&e.target.closest?e.target.closest("#nav-home"):null;
 if(t&&(document.body.getAttribute("data-arcade-screen")||"home")==="home") setTimeout(hubTop,60);
});
/* ---- round 10: HUB CREDITS FINDABILITY (owner Dec 18, 2026 17:39
   MST, live while playing: "I cant find the credits anymore").
   Root cause: on a sideways phone the hub stack (logo + stats +
   doors + crew trio + founder + HOW TO PLAY/CREDITS row) measures
   ~420px against a ~356px stage — .hub-in is flex-centered inside
   the one-page hub panel, so the overflow spilled symmetrically and
   the hub-row (HOW TO PLAY / CREDITS / toggles) landed at or below
   the viewport's bottom edge, clipped by the stage. The button was
   rendered the whole time — just pushed off the one screen the hub
   law promises. Fix = compaction, never removal (the file's law):
   every hub element shrinks a few px in short landscape so the full
   stack, CREDITS included, fits the stage with margin. Portrait
   already fit and is untouched. ---- */
var css10=[
"@media(orientation:landscape) and (max-height:520px){#hub-sec{padding:6px 12px!important}.hub-in{gap:5px 12px!important}.hub-logo{width:186px!important;max-height:19dvh!important}.hub-stats .stat{padding:2px 9px!important;min-width:54px!important}.hub-stats .stat b{font-size:15px!important}.hub-doors{gap:6px!important}.hub-door{padding:5px 10px!important}.hub-door b{font-size:13.5px!important}.hub-door span{font-size:9.5px!important}.hub-cc img{height:64px!important}.hub-btn{min-height:38px!important;padding:5px 11px!important;font-size:12.5px!important}.hub-bar2 #recap{font-size:11.5px!important;margin-top:2px!important}}",
/* portrait gets the same insurance: his phone (Dec 18, 17:40 shot)
   runs taller type than the lab probe — the stack spilled both ends
   there too (logo cut at top, CREDITS a sliver at the bottom) */
"@media(orientation:portrait) and (max-height:920px){.hub-logo{max-height:15dvh!important}.hub-cc img{height:91px!important}.hub-door{padding:9px 12px!important}.hub-in{gap:7px!important}}"
].join("\n");
var st10=document.createElement("style");st10.id="fit-css-10";st10.textContent=css10;document.head.appendChild(st10);

/* ---- round 11: THE REAL ARCADE CABINET (owner Dec 18 17:47) ----
   The fifth acceptance surface is a fixed 1920x1080 screen read at
   standing distance. The same single layouts scale UP there instead
   of forking: hub and bracket grow to cabinet reading size (fitHub's
   measured shrink still wins if a giant font ever overflows). */
var st11=document.createElement("style");st11.id="fit-css-11";
st11.textContent=[
"@media(min-width:1600px) and (min-height:900px){.hub-in{zoom:1.32}#ps-card{zoom:1.12}.hub-door b{font-size:19px!important}.hub-door span{font-size:12px!important}}"
].join("\n");
document.head.appendChild(st11);

/* ---- round 12: SCREENS GET BORDERS (owner design decision,
   Dec 18 18:28 MST) — the scale-to-fit stage as a FRAMED cabinet
   screen. One bezel per screen (inset shadow: a real frame line
   with zero layout cost, so the measured fits/pager math are
   untouched); the race field carries its own frame; the control
   deck is a distinct bordered PANEL on its dark surface in EVERY
   theme (the cy-future pale deck in the owner's 18:12 shot is the
   "light-background break" — closed here like the bracket card);
   the panel's corner text lives inside the panel border. Nothing
   renders outside the frame: spill and top-edge crops have no
   surface left to happen on. */
/* fit round 13 (v9848, store-media defects 2+3): section headings were
   clipped by the frame bezel at 1920x1080 (YOUR DREAM GARAGE lost the
   Y, TODAYS DROP half the T) - headings now sit 12-18px inside the
   frame. In portrait the nav crumb (DRAG STRIP - NIGHT) still collided
   with the docked CHALLENGER pill above nav.js 560px hide width (the
   720-wide portrait capture proved it) - the crumb yields in portrait
   up to 900px; every screen names itself in its own bar. And the
   Mystery Drop gets its designed unrevealed card. */
var st13=document.createElement("style");st13.id="fit-css-13";
st13.textContent=[
".sec h2{padding-left:12px}",
"@media(min-width:1600px){.sec h2{padding-left:18px}}",
"@media(orientation:portrait) and (max-width:900px){#arcade-nav .crumb{display:none}}",
".myst-art{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:repeating-conic-gradient(rgba(232,236,241,.92) 0% 25%,#0b0e17 0% 50%) left bottom/22px 9px repeat-x,radial-gradient(120% 130% at 50% 0%,#1a2a47 0%,#0b0e17 72%)!important;box-sizing:border-box}",
".myst-art .myst-q{font:900 56px/1 system-ui,sans-serif;color:#f5b841;text-shadow:0 0 20px rgba(245,184,65,.55)}",
".myst-art .myst-t{font:800 11px system-ui,sans-serif;letter-spacing:.3em;color:#00f0ff}"
].join("\n");
document.head.appendChild(st13);
var st12=document.createElement("style");st12.id="fit-css-12";
st12.textContent=[
/* the bezel: gold keyline, deep-navy band (#0b0e17, the club field),
   cyan neon hairline — the wordmark's own colors, drawn as inset
   shadows so the frame costs zero layout */
"#screen-stage{box-shadow:inset 0 0 0 2px #f5b841,inset 0 0 0 5px #0b0e17,inset 0 0 0 6px rgba(0,240,255,.55),inset 0 0 34px rgba(0,0,0,.5);border-radius:6px}",
/* cabinet/TV: the frame carries more weight and the magenta neon joins */
"@media(min-width:1600px) and (min-height:900px){#screen-stage{box-shadow:inset 0 0 0 3px #f5b841,inset 0 0 0 8px #0b0e17,inset 0 0 0 10px rgba(255,30,138,.55),inset 0 0 0 11px rgba(0,240,255,.6),inset 0 0 44px rgba(0,0,0,.55)}}",
"#drag-scene{outline:2px solid rgba(0,240,255,.45);outline-offset:-2px}",
/* the deck reads as the cabinet's control panel: gold border, the
   finish-line checker strip along its top edge, brushed dark
   surface, the club badge (panel .cab-logo) at its left */
"#cab-panel{border:2px solid rgba(245,184,65,.7)!important;border-bottom:none!important;border-radius:14px 14px 0 0!important;background:repeating-conic-gradient(rgba(232,236,241,.92) 0% 25%,#0b0e17 0% 50%) left top/18px 9px repeat-x,repeating-linear-gradient(45deg,rgba(255,255,255,.025) 0 6px,transparent 6px 12px),linear-gradient(180deg,rgba(46,54,70,.94),rgba(7,10,16,.96))!important}",
"body.cy-future #cab-panel{background:repeating-conic-gradient(rgba(232,236,241,.92) 0% 25%,#0b0e17 0% 50%) left top/18px 9px repeat-x,repeating-linear-gradient(45deg,rgba(255,255,255,.025) 0 6px,transparent 6px 12px),linear-gradient(180deg,rgba(46,54,70,.94),rgba(7,10,16,.96))!important;border-top-color:#ffd23f!important}",
/* credits/results overlays wear the same bezel — one system */
".sp-overlay{box-shadow:inset 0 0 0 2px #f5b841,inset 0 0 0 5px #0b0e17,inset 0 0 0 6px rgba(0,240,255,.5)}",
"@media(max-width:640px){.screen-page[data-page-screen=\"pink\"] .sec,.screen-page[data-page-screen=\"shop\"] .sec{margin-right:-62px}} /* v9870 frame fill (owner Dec 19 23:15/23:18): Crew Bracket + Prize Counter reclaim the pager gutter, drag-scene precedent; the pager floats over card ground and both cards keep their own text clearances */",
"@media(orientation:landscape) and (max-height:520px){.screen-page[data-page-screen=\"pink\"] .sec,.screen-page[data-page-screen=\"shop\"] .sec{margin-right:-68px}}"
].join("\n");
document.head.appendChild(st12);

/* ---- round 14 (v9879, CONSOLIDATION component 2): HUB CARD FILL
   (owner Dec 20 00:37: "See all the wasted space in this screen!";
   SPEC.md HUB / BEAT THE CREW CARD FIX). The five crew cards were
   a portrait + a name over ~60% empty black. Now each card carries
   its own associated content only: full-height portrait, name +
   title, their machine (driver-bible signature — small side view +
   full Spool Club name), the machine's best ET from the physics
   solver, the player's head-to-head record against that driver
   (cycles rivalry store; an honest FIRST RACE PENDING until a race
   exists), and a RACE button that obeys the AFFORDABILITY BUTTON
   LAW (loud pink when the bracket can be entered — STORE free or
   balance >= the 10-coin entry — muted with the price when not).
   Queston's founder card carries his signature machine and the
   STANDARD RUN button (his delegated click already routes it).
   Data is read live (bible + physics + saves) and refreshed when
   the hub is shown; nothing is hard-coded but the fallback titles. ---- */
var css14=[
".hub-cc>img{width:100px;height:auto!important;min-height:122px;align-self:stretch}",
".hub-cc .hub-cm{display:flex;align-items:center;gap:7px;margin-top:5px;min-width:0}",
".hub-cc .hub-cm img{width:54px;height:27px!important;object-fit:contain;object-position:center;background:rgba(120,160,255,.07);border-radius:5px;flex:none}", /* v9879: the !important is load-bearing — the older .hub-cc img{height:91px/64px!important} portrait/landscape rules (fit round ~12) match the machine thumbnail too and stretched its box to portrait height (caps-caught: cm row 91px tall, car lost in a dark box) */
".hub-cc .hub-cname{display:block;font-size:11px;font-weight:800;color:#dbe7ff;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3;flex:none}",
".hub-cc-name>*{flex:none}", /* v9879: the name column is a flex column — without this its rows compress when the fill outgrows the portrait's height, and the machine name line was crushed to ~5px (caps-caught). Rows keep natural height; the card grows. */
".hub-cc .hub-meta{display:flex;gap:10px;margin-top:3px;flex-wrap:wrap}",
".hub-cc .hub-meta span{display:block;font-size:10px;font-weight:800;color:#9fb0c3;letter-spacing:.04em}",
".hub-cc .hub-meta .hub-et{color:#ffd23f}",
".hub-cc .hub-race{margin-top:7px;align-self:flex-start;min-height:36px;padding:6px 16px;border-radius:999px;border:2px solid #ff8fd2;background:linear-gradient(180deg,#ff5fc8,#e0218a);color:#fff;font-weight:900;font-size:12.5px;letter-spacing:.05em;cursor:pointer;touch-action:manipulation}",
".hub-cc .hub-race.off{background:linear-gradient(180deg,#39424f,#232a36);border-color:#4a5568;color:#8fa1b5}",
"@media(max-width:640px){.hub-cc>img{width:92px;min-height:122px}}",
"@media(orientation:landscape) and (max-height:520px){.hub-cc>img{width:84px;min-height:90px}.hub-cc .hub-race{min-height:32px;padding:4px 13px;font-size:11.5px;margin-top:5px}.hub-cc .hub-cm{margin-top:3px}.hub-cc .hub-cm img{width:46px;height:23px!important}.hub-crew-cards{display:grid;grid-template-columns:1fr 1fr;gap:4px}.hub-cc.hub-founder{grid-column:1/-1}.hub-cc .hub-cname{font-size:9px}}" /* v9879: short-landscape crew goes two-across (founder spans the row) — the filled cards outgrew the one-column stack (1028px vs the 637px baseline; the fitted zoom floor sliced the hub). Two-across restores a full-frame hub at a readable zoom. */
].join("\n");
var st14=document.createElement("style");st14.id="fit-css-14";st14.textContent=css14;document.head.appendChild(st14);
/* ---- round 15 (v9879, CONSOLIDATION component 5): RACE HUD BAR
   SIZE. In the compact short-landscape regime racefs caps the dash
   at min(352px,42vw); its fixed instruments leave the status column
   only ~59px, so even the shortened status copy cannot fit. This
   later sheet lets that one dash size to its content instead,
   capped at 94vw and re-centered; fitGap() remains the guard for
   narrower/portrait regimes. ---- */
var css15=[
"@media(orientation:landscape) and (max-height:560px){body.race-fs #drag-body>#drag-dash{width:auto!important;max-width:94vw!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important}}"
].join("\n");
var st15=document.createElement("style");st15.id="fit-css-15";st15.textContent=css15;document.head.appendChild(st15);
var HUB_CAST=[
 {card:0,id:"nealon",name:"NEALON"},
 {card:1,id:"mia",name:"MIA"},
 {card:2,id:"dex",name:"DEX"},
 {card:3,id:"ricky",name:"RICKY"},
 {card:4,id:"queston",name:"QUESTON"}
];
function hubCarById(id){
 /* cars.js declares CARS/MONSTERS as top-level consts — global
    bindings, NOT window properties; read them bare, guarded. */
 var all=((typeof CARS!=="undefined")?CARS:[]).concat((typeof MONSTERS!=="undefined")?MONSTERS:[]);
 for(var i=0;i<all.length;i++) if(all[i]&&all[i].id===id) return all[i];
 return null;
}
function hubH2H(name){
 try{
  var S=JSON.parse(localStorage.getItem("spoolclub_cycles_v1")||"{}");
  var rec=S.rivalry||{}, keys=Object.keys(rec), want=name.toUpperCase();
  for(var i=0;i<keys.length;i++){ var k=keys[i].toUpperCase();
   if(k===want||k.indexOf(want)===0){ var r=rec[keys[i]]; return "YOU "+(r.w|0)+"W – "+(r.l|0)+"L"; } }
 }catch(e){}
 return "FIRST RACE PENDING";
}
var hubFillSig="";
function fillHubCards(){
 var wrap=document.getElementById("hub-crew"); if(!wrap) return;
 var cards=wrap.querySelectorAll(".hub-cc"); if(cards.length<5) return;
 var bal=0; try{ bal=window.__spoolCoins?window.__spoolCoins.bal():0; }catch(e){}
 var storeMode=!!window.SPOOL_STORE;
 var sig=bal+"|"+(storeMode?1:0)+"|";
 try{ sig+=(localStorage.getItem("spoolclub_cycles_v1")||"").length; }catch(e){}
 if(sig===hubFillSig&&cards[0].querySelector(".hub-race")) return;
 hubFillSig=sig;
 var cast={};
 try{ (window.SPOOL_DRIVERS&&window.SPOOL_DRIVERS.cast||[]).forEach(function(c){ cast[c.id]=c; }); }catch(e){}
 HUB_CAST.forEach(function(hc,ix){
  var card=cards[ix]; if(!card) return;
  var host=card.querySelector(".hub-cc-name"); if(!host) return;
  var old=host.querySelector(".hub-fill"); if(old) old.remove();
  var fill=document.createElement("div"); fill.className="hub-fill";
  var c=cast[hc.id], car=null, etTxt="";
  if(c&&c.signature_vehicles&&c.signature_vehicles.length){
   var vid=c.signature_vehicles[c.signature_vehicles.length-1].vehicle_id;
   car=hubCarById(vid);
  }
  if(car){
   var cm=document.createElement("div"); cm.className="hub-cm";
   cm.innerHTML='<img src="art/side/'+car.id+'.webp" alt="" loading="lazy"><span class="hub-cname"></span>';
   cm.querySelector(".hub-cname").textContent="Spool Club "+(car.name||car.id);
   fill.appendChild(cm);
   try{ var m=window.__spoolPhys&&window.__spoolPhys.machine(car.zero,car.top,car); if(m&&m.et) etTxt="⏱ BEST ET "+m.et.toFixed(2)+"s"; }catch(e){}
   if(!etTxt&&car.trap) etTxt="💨 "+car.trap+" MPH TRAP";
  }
  var meta=document.createElement("div"); meta.className="hub-meta";
  var et=document.createElement("span"); et.className="hub-et"; et.textContent=etTxt||"⏱ ET —";
  var h2=document.createElement("span"); h2.textContent=hc.id==="queston"?"THE STANDARD — BEAT HIS TIME":("⚔ "+hubH2H(hc.name));
  meta.appendChild(et); meta.appendChild(h2); fill.appendChild(meta);
  var btn=document.createElement("button"); btn.type="button"; btn.className="hub-race";
  if(hc.id==="queston"){ btn.textContent="STANDARD RUN ▸"; }
  else if(storeMode||bal>=10){ btn.textContent="RACE ▸"; }
  else { btn.textContent="RACE · 10 COINS"; btn.classList.add("off"); }
  fill.appendChild(btn);
  host.appendChild(fill);
 });
 fitHub();
}

window.__spoolFit={version:9847,hubTop:hubTop};
})();
