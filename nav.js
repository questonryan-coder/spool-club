/* v6525 ONE navigation. Diagnosis (owner: nav broken phone+laptop, too many
   features?): five competing systems (arcade-nav + jumpbar + modelinks +
   modepills + 16-tile feature map) plus no-scroll fit-page pagination that
   hid every screen except page 1 and clipped the rest with overflow:hidden.
   Clicking RACE while already home never un-hid the race. Fix: keep ONE
   slim top bar (BACK / MENU / where-am-I) + the target-image mode pills +
   the 7-tile SELECT MODE grid already in index.html. Feature map, page bar
   and no-scroll pagination DELETED. Normal scrolling restored — every
   feature stays reachable by scrolling its screen, nothing is hidden. */
(function(){"use strict";
var NAMES={home:"DRAG STRIP — NIGHT",pink:"CREW BRACKET",drop:"DAILY DROP",games:"SIDE GAMES",garage:"GARAGE",clubhouse:"CLUBHOUSE",shop:"PRIZE COUNTER"};
var css=document.createElement("style");css.textContent=
"html,body{height:auto!important;overflow-x:hidden!important;overflow-y:auto!important}"+
"#modelinks{display:none!important}"+ /* duplicate link row — deleted from nav */
"#arcade-nav{position:sticky;top:0;z-index:9500;display:flex;gap:8px;align-items:center;padding:8px 10px;background:linear-gradient(90deg,rgba(24,4,32,.97),rgba(5,8,16,.95) 45%,rgba(4,20,38,.97));border-bottom:2px solid #ff2ea6;box-shadow:0 2px 18px rgba(255,46,166,.45),0 6px 24px rgba(55,200,255,.18);box-sizing:border-box}"+
"#arcade-nav button{min-height:48px;min-width:96px;padding:10px 14px;border-radius:12px;border:2px solid #37c8ff;background:linear-gradient(180deg,#12325e,#081426);color:#fff;box-shadow:0 0 12px rgba(55,200,255,.5),inset 0 1px 0 rgba(255,255,255,.35);text-shadow:0 0 8px rgba(55,200,255,.8);font-weight:900;font-size:15px;cursor:pointer;touch-action:manipulation}"+
"#arcade-nav .crumb{flex:1;text-align:center;font-weight:900;font-style:italic;letter-spacing:.08em;color:#ffd23f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#arcade-nav .crumb small{display:block;color:#9fb4d8;font-size:11px;letter-spacing:.18em}"+
"body.race-live #arcade-nav,body.race-running #arcade-nav,body.race-fs #arcade-nav,body.attract-on #arcade-nav,body.initials-open #arcade-nav{display:none!important}"+
"@media(max-width:520px){#arcade-nav button{min-width:78px;padding:10px 8px;font-size:14px}#arcade-nav .crumb{font-size:13px}}"+
"@media(min-width:1600px){#arcade-nav button{font-size:19px;min-height:58px}}";
document.head.appendChild(css);
var bar=document.createElement("nav");bar.id="arcade-nav";bar.setAttribute("aria-label","Spool Club navigation");
bar.innerHTML='<button type="button" id="nav-back">◀ BACK</button><button type="button" id="nav-home">MENU</button><div class="crumb"><small>SPOOL CLUB</small><span id="nav-crumb">DRAG STRIP — NIGHT</span></div>';
var header=document.querySelector("header");
if(header&&header.parentNode)header.parentNode.insertBefore(bar,header);
else document.body.insertBefore(bar,document.body.firstChild);
function cur(){return document.body.getAttribute("data-arcade-screen")||"home";}
function sync(){var c=document.getElementById("nav-crumb");if(c)c.textContent=NAMES[cur()]||"DRAG STRIP — NIGHT";}
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen"]});sync();
function goHome(){if(window.__spoolScreen)window.__spoolScreen("home",true);window.scrollTo(0,0);}
document.getElementById("nav-home").onclick=goHome;
document.getElementById("nav-back").onclick=function(){
 if(cur()!=="home"){goHome();return;}
 window.scrollTo({top:0,behavior:"smooth"});};
document.addEventListener("keydown",function(e){
 if(e.key!=="Escape")return;
 if(document.body.classList.contains("race-live")||document.body.classList.contains("attract-on"))return;
 if(/INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||""))return;
 if(cur()!=="home")goHome();});
window.__spoolNav={screen:cur,home:goHome};
})();
