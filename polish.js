// Spool Club v125 official-launch polish: perf guard, onboarding, trust footer.
// Standalone, no game logic/balance/save writes except its own tutorial flag.
(function(){
"use strict";
var TUT_KEY="spoolclub_tutorial_done";
// --- perf guard: measure fps, degrade effects on cheap phones ---
var frames=0,start=performance.now(),checked=false;
function fpsLoop(now){ frames++;
 if(!checked&&now-start>3000){ checked=true;
  var fps=frames/((now-start)/1000);
  if(fps<45||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)){
   document.body.classList.add("lowfx"); window.__spoolLowFx=true;
  }
  return;
 }
 if(!checked) requestAnimationFrame(fpsLoop);
}
requestAnimationFrame(fpsLoop);
// lowfx CSS: kill heavy animations/shadows
var st=document.createElement("style");
st.textContent=".lowfx .staging,.lowfx .dragshake,.lowfx .crowdjump{animation:none!important}"+
".lowfx *{text-shadow:none!important}"+
"#spool-tut{position:fixed;left:50%;transform:translateX(-50%);top:calc(58px + env(safe-area-inset-top));bottom:auto;max-height:42dvh;overflow-y:auto; /* R7 SG-welcome: the card used to sit at bottom:76px, fixed over the hub's lower doors / footer doors on a first run — a stranger's first minute had its doors covered until dismissal. It now anchors under the top nav, height-capped, so the bottom of the screen (hub doors, hub row, trust footer) is never under it; content, steps and buttons unchanged */width:min(430px,calc(100vw - 32px));max-width:calc(100vw - 32px) /* v9895 (owner phone audit Dec 21): the welcome card's text clipped at BOTH edges in the portrait hub on the owner's phone — the card now caps at 430px with a full 16px margin each side at any portrait width, so card and text always sit inside the viewport */;box-sizing:border-box;z-index:80;background:rgba(13,16,21,.78) /* v4797 tutorial translucent slim, strip shows through */;border:1px solid rgba(245,197,66,.65);border-radius:14px;padding:10px 14px;color:#e8ecf1;box-shadow:0 4px 12px rgba(0,0,0,.28) /* v5373 tutorial shadow slim */;font-family:system-ui,sans-serif}"+
"body.race-live #spool-tut,body.race-running #spool-tut,body.race-result #spool-tut,body.race-fs #spool-tut{display:none!important} /* v4797 tutorial never covers staging/pass/result slip */"+
"body.p2-expanded:not(.attract-on) #spool-tut,body.attract-on #spool-tut{display:none!important} /* v9333 onboarding suppressed in attract + CHALLENGER modal, returns after */"+
"#spool-tut b{color:#f5c542}#spool-tut button{background:#f5c542;color:#111;border:0;font-weight:800;padding:10px 18px;border-radius:10px;margin-top:10px;cursor:pointer}"+
"@media(orientation:landscape) and (max-height:520px){#spool-tut{top:auto;bottom:76px;max-height:36dvh}} /* R7 SCALE FIX (measured, cap-r7-cdp): in short landscape the hub stack is so compact that the top-anchored card still spilled ~17px over the first two door rows (2,145-2,341 px2 per door at 915x412). Landscape geometry is the mirror of portrait: the doors sit HIGH and the bottom band is crew cards, so the original bottom anchor is the clear one there — bottom:76px returns for short landscape only; hub doors, hub row and both footers measure 0 overlap in all four surface combos. */"+
"#spool-trust{text-align:center;color:#9aa3ad;font-size:12.5px;padding:18px 12px 28px;font-family:system-ui,sans-serif}"+
"#spool-trust a{color:#cfe0f5}"+
"body.subpage #spool-trust,body.race-live #spool-trust,body.race-running #spool-trust,body.race-result #spool-trust,body.race-fs #spool-trust,body.attract-on #spool-trust{display:none!important}"+ /* v8685 footer never surfaces inside a door under the pager (owner screenshot) */
"#spool-trust{padding-right:92px}"+
"#cab-panel{background:linear-gradient(180deg,#1a2030,#0a0d16 60%,#05070d)!important;border-top:2px solid rgba(180,200,230,.35)!important}"+
"#cab-panel .cab-btn{box-shadow:0 0 0 3px #0a0c10,0 0 0 5px rgba(200,215,235,.75),0 0 0 7px rgba(70,85,110,.9),0 10px 22px rgba(0,0,0,.75),inset 0 -12px 18px rgba(0,0,0,.45),inset 0 10px 14px rgba(255,255,255,.55),0 0 26px rgba(120,200,255,.35)!important} /* v8997 metallic bezel + illuminated pushbutton */"+
"#cab-panel .cab-btn:active{transform:translateY(3px) scale(.97);filter:brightness(1.25)}"; /* v8997 tactile press */ /* pager-safe even if exposed */
document.head.appendChild(st);
// --- onboarding: 20s first-race tutorial, no account wall, skippable ---
function tutBlocked(){ var b=document.body&&document.body.classList; return !!(b&&(b.contains("race-live")||b.contains("race-running")||b.contains("race-result")||b.contains("race-fs")||b.contains("attract-on")||(b.contains("p2-expanded")&&!b.contains("attract-on")))); } /* v4797 + v9309 CHALLENGER modal: defer creation, pause expiry while hidden */
function tutorial(tries){
 try{ if(localStorage.getItem(TUT_KEY)) return; }catch(e){ return; }
 if(tutBlocked()){ if((tries|0)<120) setTimeout(function(){tutorial((tries|0)+1);},1000); return; } /* v4797 defer off the strip, never land mid-pass */
 var steps=[
  "<b>Welcome to Spool Club.</b> Free forever, no account needed. Collect today's Drop, then hit the Drag Strip.",
  "<b>Race in 20 seconds:</b> tap to heat the burnout into the green, launch on GREEN, shift in the zone, hit nitrous in the orange window.",
  "<b>Earn coins, unlock Monsters.</b> 90+ machines, coins earned by playing (coin packs in the shop if you want a shortcut). Sign in later only if you want cloud save."
 ];
 var i=0,box=document.createElement("div"); box.id="spool-tut"; box.setAttribute("role","dialog");
 function show(){ box.innerHTML="<div>"+steps[i]+"</div><button type='button'>"+(i<steps.length-1?"Next":"Race!")+"</button> <button type='button' data-skip='1' style='background:transparent;color:#9aa3ad'>Skip</button>";
  box.querySelectorAll("button").forEach(function(b){ b.addEventListener("click",function(){
   if(b.dataset.skip||i>=steps.length-1){ var fin=!b.dataset.skip; try{localStorage.setItem(TUT_KEY,"1");}catch(e){} box.remove(); if(fin){ var bt=document.getElementById("drag-btn"); if(bt){ bt.scrollIntoView(); var tries=0; var reassert=setInterval(function(){ var b2=document.getElementById("drag-btn"); if(!b2||++tries>6){ clearInterval(reassert); return; } var r=b2.getBoundingClientRect(); if(r.top>=0&&r.bottom<=innerHeight){ clearInterval(reassert); b2.click(); return; } /* v9925 GAUNTLET FIX (finding #4a): the button says "Race!" — once STAGE IT is in view the tutorial hands the player straight into the race flow, the tap the label promised (before, it only closed the box and left the new player on the hub) */ if(r.bottom>innerHeight&&window.__spoolPages&&window.__spoolPages.flip){ var st=window.__spoolPages.state(); if(st&&st.page<st.pages){ window.__spoolPages.flip(1); return; } } b2.scrollIntoView(); },450); } } } /* v9883 AAA CYCLE 2: the final button reads "Race!" — it now goes to the strip (STAGE IT's planned page, same landing + settle re-assert loop as the RACE door) instead of only closing the box */
   else { i++; show(); }
  });});
 }
 show(); document.body.appendChild(box);
 var seen=0, tick=setInterval(function(){ if(!box.parentNode){clearInterval(tick);return;} if(tutBlocked()) return; if(++seen>=45){ clearInterval(tick); try{localStorage.setItem(TUT_KEY,"1");}catch(e){} box.remove(); } },1000); /* v4797 expiry counts visible seconds only */
}
// --- trust footer ---
function trust(){
 if(document.getElementById("spool-trust")) return;
 var f=document.createElement("footer"); f.id="spool-trust";
 f.innerHTML="Spool Club by Queston Safety Systems LLC · <a href='privacy.html'>Privacy</a> · <a href='terms.html'>Terms</a> · Support: <a href='mailto:auraflof@gmail.com'>auraflof@gmail.com</a><br>Free forever · coins earned by playing, coin packs optional · garage saves on this device, cloud save optional.";
 document.body.appendChild(f);
}
function boot(){ trust(); setTimeout(tutorial,1200); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
window.__spoolPolish={version:125,tutorialKey:TUT_KEY};
})();
