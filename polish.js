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
"#spool-tut{position:fixed;inset:auto 12px 76px 12px;z-index:80;background:#0d1015;border:1px solid #f5c542;border-radius:14px;padding:14px 16px;color:#e8ecf1;box-shadow:0 8px 32px rgba(0,0,0,.6);font-family:system-ui,sans-serif}"+
"#spool-tut b{color:#f5c542}#spool-tut button{background:#f5c542;color:#111;border:0;font-weight:800;padding:10px 18px;border-radius:10px;margin-top:10px;cursor:pointer}"+
"#spool-trust{text-align:center;color:#9aa3ad;font-size:12.5px;padding:18px 12px 28px;font-family:system-ui,sans-serif}"+
"#spool-trust a{color:#cfe0f5}";
document.head.appendChild(st);
// --- onboarding: 20s first-race tutorial, no account wall, skippable ---
function tutorial(){
 try{ if(localStorage.getItem(TUT_KEY)) return; }catch(e){ return; }
 var steps=[
  "<b>Welcome to Spool Club.</b> Free forever, no account needed. Collect today's Drop, then hit the Drag Strip.",
  "<b>Race in 20 seconds:</b> tap to heat the burnout into the green, launch on GREEN, shift in the zone, hit nitrous in the orange window.",
  "<b>Earn coins, unlock Monsters.</b> 90+ machines, earn-only, no pay-to-win. Sign in later only if you want cloud save."
 ];
 var i=0,box=document.createElement("div"); box.id="spool-tut"; box.setAttribute("role","dialog");
 function show(){ box.innerHTML="<div>"+steps[i]+"</div><button type='button'>"+(i<steps.length-1?"Next":"Race!")+"</button> <button type='button' data-skip='1' style='background:transparent;color:#9aa3ad'>Skip</button>";
  box.querySelectorAll("button").forEach(function(b){ b.addEventListener("click",function(){
   if(b.dataset.skip||i>=steps.length-1){ try{localStorage.setItem(TUT_KEY,"1");}catch(e){} box.remove(); }
   else { i++; show(); }
  });});
 }
 show(); document.body.appendChild(box);
 setTimeout(function(){ if(box.parentNode){ try{localStorage.setItem(TUT_KEY,"1");}catch(e){} box.remove(); } },45000);
}
// --- trust footer ---
function trust(){
 if(document.getElementById("spool-trust")) return;
 var f=document.createElement("footer"); f.id="spool-trust";
 f.innerHTML="Spool Club by Built to Boost · <a href='privacy.html'>Privacy</a> · <a href='terms.html'>Terms</a> · Support: <a href='mailto:auraflof@gmail.com'>auraflof@gmail.com</a><br>Free forever · earn-only coins · no pay-to-win · garage saves on this device, cloud save optional.";
 document.body.appendChild(f);
}
function boot(){ trust(); setTimeout(tutorial,1200); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
window.__spoolPolish={version:125,tutorialKey:TUT_KEY};
})();
