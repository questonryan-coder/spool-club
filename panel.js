// Spool Club digital cabinet panel — mirrors the physical 4-button box:
// LEFT blue SELECT-UP / SELECT-DOWN vertical, RIGHT amber SHIFT over red
// NITROUS vertical, round convex buttons, black bezel rim, label printed
// BELOW each button on the panel (cabinet art Dec 15 2026).
// Panel is the visible control during race-live; it presses the real
// #drag-btn / #nos-btn so all race logic stays single-sourced.
(function(){
"use strict";
var css=[
"#cab-panel{display:none}",
"body.race-live #cab-panel{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:96;justify-content:space-between;align-items:flex-end;padding:10px max(18px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));background:linear-gradient(180deg,rgba(10,12,16,.0),#0a0c10 38%);pointer-events:none}",
".cab-col{display:flex;flex-direction:column;gap:10px;pointer-events:auto}",
".cab-unit{display:flex;flex-direction:column;align-items:center;gap:3px}",
".cab-btn{width:clamp(60px,16vw,92px);height:clamp(60px,16vw,92px);border-radius:50%;border:0;cursor:pointer;position:relative;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;box-shadow:0 0 0 7px #111,0 0 0 9px #2c2c2c,0 10px 22px rgba(0,0,0,.65),inset 0 -10px 14px rgba(0,0,0,.4),inset 0 8px 12px rgba(255,255,255,.5);transition:transform .05s,box-shadow .05s;font-size:clamp(20px,5vw,30px);font-weight:900}",
".cab-btn:active,.cab-btn.pressed{transform:translateY(4px) scale(.97);box-shadow:0 0 0 7px #111,0 0 0 9px #2c2c2c,0 3px 8px rgba(0,0,0,.65),inset 0 -4px 8px rgba(0,0,0,.45),inset 0 5px 8px rgba(255,255,255,.35)}",
".cab-btn:focus-visible{outline:4px solid #f5c542;outline-offset:12px}",
".cab-blue{background:radial-gradient(circle at 38% 30%,#7cc4ff,#1e7fe0 55%,#0b4d8f);color:#eaf6ff}",
".cab-amber{background:radial-gradient(circle at 38% 30%,#ffe29a,#f5a623 55%,#b96a00);color:#2a1800}",
".cab-red{background:radial-gradient(circle at 38% 30%,#ffa294,#e83a2e 55%,#8f1408);color:#fff}",
".cab-lab{font-weight:900;letter-spacing:.14em;font-size:clamp(11px,3vw,15px);text-shadow:0 2px 6px #000}",
".cab-lab.blue{color:#5db1ff}.cab-lab.amber{color:#f5a623}.cab-lab.red{color:#ff5040}",
"body.race-live #drag-btn,body.race-live #nos-btn{opacity:0!important;pointer-events:none!important}",
"@media(orientation:landscape){.cab-btn{width:clamp(56px,15vh,96px);height:clamp(56px,15vh,96px)}}",
"@media(min-width:1400px){.cab-btn{width:118px;height:118px}}"
].join("\n");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function unit(cls,lab,labCls,glyph,aria){
 return '<div class="cab-unit"><button type="button" class="cab-btn '+cls+'" aria-label="'+aria+'">'+glyph+'</button><div class="cab-lab '+labCls+'">'+lab+'</div></div>';
}
var panel=document.createElement("div");panel.id="cab-panel";
panel.setAttribute("aria-label","Arcade control panel: select up, select down, shift, nitrous");
panel.innerHTML=
 '<div class="cab-col">'+unit("cab-blue","SELECT — UP","blue","▲","SELECT UP — previous car, rival or menu item")+unit("cab-blue","SELECT — DOWN","blue","▼","SELECT DOWN — next car, rival or menu item")+'</div>'+
 '<div class="cab-col">'+unit("cab-amber","SHIFT","amber","⬆","SHIFT — amber button: burnout, launch, shift gears")+unit("cab-red","NITROUS","red","🔥","NITROUS — red button: one shot")+'</div>';
document.body.appendChild(panel);
var btns=panel.querySelectorAll(".cab-btn");
var actx=null;
function click(){
 try{
  actx=actx||new (window.AudioContext||window.webkitAudioContext)();
  if(actx.state==="suspended")actx.resume();
  var o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;
  o.type="square";o.frequency.setValueAtTime(2100,t);o.frequency.exponentialRampToValueAtTime(700,t+.045);
  g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);
  o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+.055);
 }catch(e){}
 try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}
}
function press(id){var b=document.getElementById(id);if(b)b.click();}
function select(dir){
 // SELECT cycles focus through visible controls (car/rival/menu), cabinet style
 var list=Array.prototype.slice.call(document.querySelectorAll("button,a[href],select,input,[tabindex]"))
  .filter(function(n){return n.offsetParent!==null&&!n.disabled&&!panel.contains(n);});
 if(!list.length)return;
 var i=list.indexOf(document.activeElement);
 var n=list[(i+dir+list.length)%list.length]||list[0];
 n.focus();n.scrollIntoView({block:"nearest",behavior:"smooth"});
}
var actions=[function(){select(-1);},function(){select(1);},function(){press("drag-btn");},function(){press("nos-btn");}];
btns.forEach(function(b,i){
 b.addEventListener("pointerdown",function(e){e.preventDefault();click();actions[i]();});
});
window.__spoolPanel={version:1};
})();
