/* v8685 ALWAYS GO BACK (owner Dec 17 phone screenshot, Crew Bracket:
   "Need to be able to always go back from wherever your at").
   Root cause of the trap: door taps native-scrolled the shell -186px,
   pushing the sticky nav (and its BACK) above the viewport; the
   in-page MENU flipped away with its page. Fix: one persistent fixed
   BACK pill that never leaves the viewport (doors, Garage/showroom,
   Clubhouse, Prize Counter, Daily Drop, race staging/results,
   attract, modals/overlays), a previous-screen stack (BACK returns
   where you came from, MENU is the explicit home), and one central
   __spoolBack() that every input calls: pill tap, Escape/Backspace,
   browser-back (popstate sync), device BACK key, gamepad B, and
   four-button UP/DOWN focus + SELECT confirm (panel.js includes the
   pill in its cycle). Overlay-first: checkout > car dossier > keys
   panel > initials > tutorial > sting > install banner > attract
   (exit, no stage) > race popout > race abort > previous screen.
   Navigation only — coins/garage/bracket/progress untouched.
   Locked parts untouched: exhaust, baked wheels, primary logo, six
   doors, four buttons, attract structure, orbital-egg roles, 96 roster. */
(function(){"use strict";
var NAMES={home:"DRAG STRIP — NIGHT",pink:"CREW BRACKET",drop:"DAILY DROP",garage:"GARAGE",clubhouse:"CLUBHOUSE",shop:"PRIZE COUNTER",games:"SIDE GAMES",quiz:"PADDOCK QUIZ",showdown:"SPEC SHOWDOWN",streak:"PRICE STREAK",battle:"HEAD-TO-HEAD"};
var css=document.createElement("style");css.textContent=
"html,body{height:auto!important;overflow-x:hidden!important;overflow-y:auto!important}"+
"#arcade-nav{position:sticky;top:0;z-index:9500;display:flex;gap:8px;align-items:center;padding:8px 10px 8px 122px;background:linear-gradient(180deg,rgba(5,8,16,.97),rgba(5,8,16,.92));border-bottom:2px solid #ff2ea6;box-sizing:border-box}"+
"#arcade-nav button{min-height:48px;min-width:96px;padding:10px 14px;border-radius:12px;border:2px solid #37c8ff;background:#0a1224;color:#fff;font-weight:900;font-size:15px;cursor:pointer;touch-action:manipulation}"+
"#arcade-nav .crumb{flex:1;text-align:center;font-weight:900;font-style:italic;letter-spacing:.08em;color:#ffd23f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"body.race-live #arcade-nav,body.race-running #arcade-nav,body.race-fs #arcade-nav,body.attract-on #arcade-nav,body.initials-open #arcade-nav{display:none!important}"+
"@media(max-width:520px){#arcade-nav{padding-left:112px}#arcade-nav button{min-width:78px;padding:10px 8px;font-size:14px}#arcade-nav .crumb{font-size:13px}}"+
"@media(max-width:560px){#arcade-nav .crumb{display:none}}"+ /* v9842: the docked CHALLENGER pill (top-right) overlaps the centered crumb on phone widths — long titles rendered half-buried under the pill. Every sub-screen names itself in its own screen bar and home carries the logo, so the crumb leaves on narrow screens instead of clipping */
"@media(min-width:1600px){#arcade-nav button{font-size:19px;min-height:58px}}"+
/* the persistent BACK pill: fixed, safe-area aware, above every
   screen/overlay (checkout 21000 included), compact in race/attract
   so it never covers lanes or the logo, obvious everywhere */
"#global-back{position:fixed;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));z-index:22000;min-height:48px;min-width:104px;padding:10px 14px;border-radius:12px;border:2px solid #37c8ff;background:rgba(10,18,36,.94);color:#fff;font-weight:900;font-size:15px;cursor:pointer;touch-action:manipulation;box-shadow:0 4px 16px rgba(0,0,0,.55),0 0 12px rgba(55,200,255,.35)}"+
"#global-back:focus-visible,#global-back:focus{outline:3px solid #ffd23f;outline-offset:2px}"+
"#global-back:active{transform:scale(.96)}"+
"#global-back::before{content:'';display:inline-block;margin-right:8px;border:6px solid transparent;border-right:9px solid #37c8ff;border-left:0;vertical-align:-1px}"+ /* CSS arrow: glyph fonts drop the triangle on some phones */
"body.race-live #global-back,body.race-running #global-back,body.race-fs #global-back,body.race-result #global-back,body.attract-on #global-back{min-height:40px;min-width:0;padding:7px 11px;font-size:13px;background:rgba(10,18,36,.78)}"+
"body.race-live #global-back,body.race-running #global-back,body.race-fs #global-back{top:44%}body.race-result #global-back{top:calc(env(safe-area-inset-top,0px) + 64px)} /* v9453 BACK clear of lane plates + continue */"+ /* below lane plates + taunt banner, over crowd: never covers ET/MPH or lanes */
"body:has(#intro:not(.gone)) #global-back{display:none!important}"+ /* press-start is the front door; nowhere behind it */
"body.initials-open.race-fs #global-back,body.initials-open.race-live #global-back{top:max(8px,env(safe-area-inset-top))!important;bottom:auto!important;height:auto!important;min-height:48px;min-width:104px;padding:10px 14px;font-size:15px}"+ /* CLOSURE PASS T3: this rule's top:!important wins over index.html's race-result fs rule (top:auto + bottom:8px, both !important, lower/equal specificity, earlier sheet), but that rule's bottom:8px survived — a fixed pill with top AND bottom set and height auto stretches the full frame height (rig-measured 104x899 at 412x915), and the resulting drawer panel covered the initials modal's left edge in portrait for its whole life ("EW HIGH SCORE!", "AVE INITIALS"). bottom:auto + height:auto here restores the D16 small top-left pill; landscape geometry is unchanged (the pill was never meant to be a panel there either). */ /* RUTHLESS PASS D16 (Dec 22): during the initials ceremony the pill sat at top:44% left — directly over the centered modal's face and its first letter box (rig captures A-done-1, V3b-initials). The 44% comes from index.html's own !important race rule, so this override needs !important AND higher specificity (two body classes) to actually win; the first attempt without them measured y=360 — unchanged. The ceremony keeps its BACK (it skips), but the pill goes home to the top-left corner, clear of the modal. */
"@media(max-width:640px){body[data-arcade-screen=\"garage\"] #screen-stage,body[data-arcade-screen=\"pink\"] #screen-stage,body[data-arcade-screen=\"drop\"] #screen-stage,body[data-arcade-screen=\"clubhouse\"] #screen-stage,body[data-arcade-screen=\"shop\"] #screen-stage,body[data-arcade-screen=\"quiz\"] #screen-stage,body[data-arcade-screen=\"games\"] #screen-stage,body[data-arcade-screen=\"showdown\"] #screen-stage,body[data-arcade-screen=\"streak\"] #screen-stage,body[data-arcade-screen=\"battle\"] #screen-stage{margin-top:30px}}"+
"@media(orientation:landscape) and (max-height:500px){body[data-arcade-screen=\"garage\"] #screen-stage,body[data-arcade-screen=\"pink\"] #screen-stage,body[data-arcade-screen=\"drop\"] #screen-stage,body[data-arcade-screen=\"clubhouse\"] #screen-stage,body[data-arcade-screen=\"shop\"] #screen-stage,body[data-arcade-screen=\"quiz\"] #screen-stage,body[data-arcade-screen=\"games\"] #screen-stage,body[data-arcade-screen=\"showdown\"] #screen-stage,body[data-arcade-screen=\"streak\"] #screen-stage,body[data-arcade-screen=\"battle\"] #screen-stage{margin-top:30px}}"+ /* landscape phones (T2 caps): the same title bars start at the left edge under the pill — 'SID[E GAMES]', 'CLU[BHOUSE]...' — the portrait rule's max-width query never matches a landscape phone, so the class fix needs the landscape twin, scoped to phone-height landscape so desktop/tablet layouts are untouched. */ /* RUTHLESS PASS D16 (Dec 22): on the compact subpage header the stage begins at y=27.5 while this fixed pill occupies y8-56 — the title bars slid under it ('CREW BRA...', 'PADDO[CK QUIZ]', 'PRIZE [C]OUNTER', 'CLUBH[OUSE]' — rig tour + T1 caps). First cut covered garage/pink/drop; the T1 sweep proved the SAME collision on clubhouse/quiz/shop, so the rule now names every hub screen that renders a title bar. Home (measured clear, oy=0) and the race deck are deliberately NOT in the list. The pager re-packs to the smaller stage on its own. */
"@media(max-width:520px){#global-back{min-width:96px;font-size:14px}}";
document.head.appendChild(css);
var bar=document.createElement("nav");bar.id="arcade-nav";bar.setAttribute("aria-label","Spool Club navigation");
bar.innerHTML='<button type="button" id="nav-home">MENU</button><div class="crumb"><span id="nav-crumb">DRAG STRIP — NIGHT</span></div>';
var header=document.querySelector("header");
if(header&&header.parentNode)header.parentNode.insertBefore(bar,header);
else document.body.insertBefore(bar,document.body.firstChild);
var pill=document.createElement("button");pill.type="button";pill.id="global-back";
pill.textContent="BACK";pill.setAttribute("aria-label","Back to previous screen");
document.body.appendChild(pill);

function cur(){return document.body.getAttribute("data-arcade-screen")||"home";}
function sync(){var c=document.getElementById("nav-crumb");if(c)c.textContent=NAMES[cur()]||"DRAG STRIP — NIGHT";
 /* v9879 NAV LAW REMAINDER (owner Dec 20 00:38, SPEC.md NAVIGATION
    LAW): sub-pages carry BACK only — MENU leaves every sub-page;
    the menu is the hub PAGE, reached by backing out. MENU lives on
    the hub alone. (v9873 removed the duplicated MENU pill the
    TITLES screens built into themselves; this completes the law at
    the chrome itself. The crumb stays: it is a title, not a door.) */
 var mh=document.getElementById("nav-home");if(mh)mh.style.display=(cur()==="home")?"":"none";}
sync();

/* previous-screen stack: forward door taps push where you were;
   BACK pops. suppress counts programmatic back/popstate moves so
   they never re-push. MENU stays a normal move (BACK returns). */
var stack=[],last=cur(),suppress=0;
new MutationObserver(function(){
 var now=cur();sync();
 if(now===last)return;
 if(suppress>0){suppress--;}
 else if(stack[stack.length-1]!==last){stack.push(last);if(stack.length>24)stack.shift();}
 last=now;
}).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen"]});
function goScreen(name){
 if(!NAMES[name])name="home";
 if(name===cur())return;
 suppress++;
 if(window.__spoolScreen)window.__spoolScreen(name,true);
 else document.body.setAttribute("data-arcade-screen",name);
 window.scrollTo(0,0);
}
function goHome(){goScreen("home");}
document.getElementById("nav-home").onclick=function(){
 /* v9925 GAUNTLET FIX (finding #4c): on the title screen this button was
    a dead tap (VERDICT-A measured a 0.54% pixel diff) — the gate was up
    while the screen already read "home", so goHome() returned without
    moving. MENU means "take me to the menu": while the gate is up, walk
    its own doors — PRESS START, then its tap-again skip — and land on
    the hub like the button promises. */
 var intro=document.getElementById("intro");
 if(intro&&!intro.classList.contains("gone")){
  var eb=document.getElementById("enter-btn");
  if(eb){ eb.click(); intro.click(); return; }
 }
 /* MENU is explicit home; record where we were so BACK can return */
 if(cur()!=="home"&&stack[stack.length-1]!==cur())stack.push(cur());
 goHome();
};
/* browser back/forward: routing shows the hash screen; don't let
   the observer treat it as a forward move and grow the stack */
window.addEventListener("popstate",function(){
 var h=(location.hash||"").replace("#","");
 var target=NAMES[h]?h:"home";
 if(target!==cur())suppress++;
});

function visible(el){
 if(!el||el.hidden)return false;
 var cs=getComputedStyle(el);
 if(cs.display==="none"||cs.visibility==="hidden")return false;
 var r=el.getBoundingClientRect();
 return r.width>0&&r.height>0;
}
function clickId(id){var el=document.getElementById(id);if(el){el.click();return true;}return false;}

function back(){
 var b=document.body.classList;
 /* 1. topmost overlay first — BACK closes it, screen stays put */
 if(visible(document.getElementById("checkout-loading"))){clickId("checkout-cancel");return "checkout";}
 if(visible(document.getElementById("car-modal"))){if(!clickId("cm-close"))document.getElementById("car-modal").style.display="none";return "car-modal";}
 var keys=document.getElementById("dev-keys-panel");
 if(keys&&keys.style.display==="block"){keys.style.display="none";return "keys";}
 if(document.getElementById("arcade-ceremony")){clickId("arc-skip");return "initials";}
 var tut=document.getElementById("spool-tut");
 if(visible(tut)){var sk=tut.querySelector("[data-skip]")||tut.querySelector("button");if(sk)sk.click();return "tutorial";}
 var sting=document.getElementById("sting");
 if(visible(sting)){try{var v=document.getElementById("sting-vid");if(v)v.pause();}catch(e){}sting.style.display="none";return "sting";}
 if(visible(document.getElementById("dev-banner"))&&document.getElementById("dev-install-no")){clickId("dev-install-no");return "install";}
 /* 2. attract: leave without staging a race */
 if(b.contains("attract-on")){if(window.__spoolAttract&&window.__spoolAttract.exit)window.__spoolAttract.exit();return "attract";}
 /* 3. popout with no race running is an overlay: close it only */
 if(b.contains("race-fs")&&!b.contains("race-live")&&!b.contains("race-running")&&!b.contains("race-result")){if(!clickId("fs-exit"))b.remove("race-fs");return "race-popout";}
 /* 4. staging / live pass / results: BACK leaves the race in ONE
    tap (popout included), abort clean, progress kept. Bracket
    races return to the bracket, standard races to staging. */
 if(b.contains("race-live")||b.contains("race-running")||b.contains("race-result")){
  var bracket=b.contains("ps-active");
  if(b.contains("race-fs")){if(!clickId("fs-exit"))b.remove("race-fs");}
  if(window.__spoolBackRace)window.__spoolBackRace();
  else clickId("result-exit");
  if(bracket)goScreen("pink");
  return "race";
 }
 /* 5. previous screen, else home */
 if(cur()!=="home"){
  var target=null;
  while(stack.length){var t=stack.pop();if(t!==cur()){target=t;break;}}
  goScreen(target||"home");
  return "screen:"+(target||"home");
 }
 /* 6. home: page 2+ flips back to page 1, else top */
 if(window.__spoolPages&&window.__spoolPages.state){
  var st=window.__spoolPages.state();
  if(st&&st.page>1){window.__spoolPages.flip(-1);return "page";}
 }
 window.scrollTo({top:0,behavior:"smooth"});
 return "top";
}
pill.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();back();});
document.addEventListener("keydown",function(e){
 if(e.key!=="Escape"&&e.key!=="BrowserBack")return;
 if(/INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||""))return;
 back();
});
window.__spoolBack=back;
window.__spoolNav={screen:cur,home:goHome,back:back,stack:function(){return stack.slice();}};
})();
