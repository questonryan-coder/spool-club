/* v6165 universal arcade navigation: every feature visible, reachable, focusable */
(function(){"use strict";
var TILES=[
 ["🏁","RACE","Drag Strip · Night","home","drag-body"],["🩷","CREW BRACKET","Mia · Dex · Ricky","pink","ps-card"],
 ["📅","DAILY DROP","Today's car + streak","drop","drop-card"],["🕹️","SIDE GAMES","Battle · Quiz · Showdown","games","battle"],
 ["🚗","GARAGE","96 machines","garage","garage"],["🏁","CLUBHOUSE","Records · train · sets","clubhouse","cy-card"],
 ["🛍️","PRIZE COUNTER","Shop · Insert Coin","shop","clubhouse-store"],["🆚","CHALLENGER P2","Phone joins by QR","home","drag-body"],
 ["🏮","HERITAGE DUEL","Grandkid vs legend","home","heritage-card"],["🔄","360° SHOWROOM","Orbital Pilot aboard","garage","showroom360"],
 ["🧰","PIT CREW","Mods · paint","garage","pitcrew"],["🔐","THE VAULT","Second chances","garage","vault"],
 ["🏆","LEADERBOARD","Cloud save · ghosts","garage","leaderboard"],["🚦","TRAIN","Tree · shift · nitrous","clubhouse","cy-card"],
 ["🪙","INSERT COIN","500 / 1,200 coins","shop","insert-coin"],["⭐","JOIN THE CREW","Supporter · cards","shop","crew"]];
var NAMES={home:"DRAG STRIP — NIGHT",pink:"CREW BRACKET",drop:"DAILY DROP",games:"SIDE GAMES",garage:"GARAGE",clubhouse:"CLUBHOUSE",shop:"PRIZE COUNTER"};
var css=document.createElement("style");css.textContent=
"body.spool-store .feature-tile[data-goto=shop],body.spool-console .feature-tile[data-goto=shop]{display:none!important}"+
"#arcade-nav{position:sticky;top:0;z-index:9500;display:flex;gap:8px;align-items:center;padding:8px 10px;background:linear-gradient(180deg,rgba(5,8,16,.97),rgba(5,8,16,.9));backdrop-filter:blur(8px);border-bottom:2px solid #ff2ea6;box-sizing:border-box}"+
"#arcade-nav button{min-height:48px;padding:10px 16px;border-radius:12px;border:2px solid #37c8ff;background:#0a1224;color:#fff;font-weight:900;font-size:15px;cursor:pointer}"+
"#arcade-nav .crumb{flex:1;text-align:center;font-weight:900;font-style:italic;letter-spacing:.08em;color:#ffd23f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#arcade-nav .crumb small{display:block;color:#9fb4d8;font-size:11px;letter-spacing:.18em}"+
"body.race-live #arcade-nav,body.race-running #arcade-nav,body.race-result #arcade-nav,body.race-fs #arcade-nav,body.attract-on #arcade-nav,body.initials-open #arcade-nav,body.race-live #feature-map,body.race-running #feature-map,body.race-result #feature-map,body.race-fs #feature-map,body.attract-on #feature-map,body.initials-open #feature-map,body.race-live #jumpbar,body.race-running #jumpbar,body.race-result #jumpbar,body.race-fs #jumpbar,body.attract-on #jumpbar,body.race-live #modepills,body.race-running #modepills,body.race-fs #modepills{display:none!important} /* v6381 SELECT MODE never over race (itch embed) */"+
"#feature-map{max-width:1180px;margin:14px auto;padding:0 12px;box-sizing:border-box}"+
"#feature-map h2{text-align:center;color:#ffd23f;font-style:italic;letter-spacing:.14em;margin:8px 0}"+
"#feature-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}"+
".feature-tile{min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center;padding:12px 8px;border-radius:16px;border:2px solid rgba(201,212,226,.55);background:linear-gradient(160deg,rgba(20,26,44,.94),rgba(7,10,20,.96)),url(art/nightmeet-backdrop-land.webp?v=6165) center 72%/cover;color:#fff;cursor:pointer;font-family:inherit}"+
".feature-tile b{font-size:16px;letter-spacing:.04em}.feature-tile span{font-size:12px;color:#c8d4e6}.feature-tile i{font-size:26px;font-style:normal}"+
".tile-more{display:none}#feature-map.map-open .tile-more{display:flex}"+
".feature-tile:hover,.feature-tile:focus-visible{outline:3px solid #ffd23f;outline-offset:2px;border-color:#ff2ea6;box-shadow:0 0 22px rgba(255,46,166,.45)}"+
"@media(max-width:760px){#feature-grid{grid-template-columns:repeat(2,1fr)}.feature-tile{min-height:88px}}"+
"@media(min-width:1600px){#feature-grid{grid-template-columns:repeat(8,1fr)}#arcade-nav button{font-size:19px;min-height:58px}.feature-tile b{font-size:19px}}"+
"@media(orientation:landscape) and (max-height:600px){#feature-grid{grid-template-columns:repeat(8,1fr)}.feature-tile{min-height:72px;padding:8px 4px}.feature-tile i{font-size:20px}}";
document.head.appendChild(css);
var bar=document.createElement("nav");bar.id="arcade-nav";bar.setAttribute("aria-label","Spool Club universal navigation");
bar.innerHTML='<button type="button" id="nav-back">◀ BACK</button><button type="button" id="nav-home">🏠 MENU</button><div class="crumb"><small>SPOOL CLUB</small><span id="nav-crumb">DRAG STRIP — NIGHT</span></div><button type="button" id="nav-map">🗺️ ALL FEATURES</button>';
var header=document.querySelector("header");if(header)header.parentNode.insertBefore(bar,header);else document.body.insertBefore(bar,document.body.firstChild);
var map=document.createElement("section");map.id="feature-map";map.setAttribute("data-screen","home");map.setAttribute("aria-label","All Spool Club features");
map.innerHTML="<h2>▶ SELECT MODE ◀</h2><div id='feature-grid'>"+TILES.map(function(t){
 return '<button type="button" class="feature-tile'+(arguments[1]>=8?" tile-more":"")+'" data-goto="'+t[3]+'" data-scroll="'+t[4]+'"><i>'+t[0]+"</i><b>"+t[1]+"</b><span>"+t[2]+"</span></button>";}).join("")+"</div><button type=\"button\" id=\"map-more\" style=\"display:block;margin:10px auto;min-height:48px;padding:10px 22px;border-radius:99px;border:2px solid #ffd23f;background:#0a1224;color:#ffd23f;font-weight:900\">ALL FEATURES ▾</button>";
var pills=document.getElementById("modepills");if(pills&&pills.parentNode)pills.parentNode.insertBefore(map,pills.nextSibling);
document.getElementById("map-more").onclick=function(){var open=map.classList.toggle("map-open");this.textContent=open?"FEWER ▴":"ALL FEATURES ▾";};
function cur(){return document.body.getAttribute("data-arcade-screen")||"home";}
function sync(){var c=document.getElementById("nav-crumb");if(c)c.textContent=NAMES[cur()]||"DRAG STRIP — NIGHT";
 map.hidden=cur()!=="home";}
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen"]});sync();
document.getElementById("nav-home").onclick=function(){if(window.__spoolScreen)window.__spoolScreen("home",true);window.scrollTo(0,0);};
document.getElementById("nav-back").onclick=function(){if(history.length>1)history.back();else if(window.__spoolScreen)window.__spoolScreen("home",true);};
document.getElementById("nav-map").onclick=function(){if(window.__spoolScreen)window.__spoolScreen("home",true);
 setTimeout(function(){map.scrollIntoView({block:"start"});var f=map.querySelector(".feature-tile");if(f)f.focus();},60);};
/* SELECT/UP-DOWN focus: arrows + W/S move tile focus when map visible; Enter/SHIFT opens */
document.addEventListener("keydown",function(e){
 if(document.body.classList.contains("race-live")||document.body.classList.contains("attract-on"))return;
 if(/INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||""))return;
 if(e.key==="Escape"&&cur()!=="home"){if(window.__spoolScreen)window.__spoolScreen("home",true);return;} var tiles=[].slice.call(map.querySelectorAll(".feature-tile"));if(map.hidden||!tiles.length)return;
 var i=tiles.indexOf(document.activeElement),cols=innerWidth>=1600||(innerWidth>innerHeight&&innerHeight<=600)?8:innerWidth<=760?2:4;
 var d={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key];
 if(d!==undefined){e.preventDefault();tiles[(i<0?0:(i+d+tiles.length)%tiles.length)].focus();}
 else if((e.key==="w"||e.key==="W")&&i>=0){e.preventDefault();tiles[(i-cols+tiles.length)%tiles.length].focus();}
 else if((e.key==="s"||e.key==="S")&&i>=0){e.preventDefault();tiles[(i+cols)%tiles.length].focus();}
 else if(e.key==="Escape"&&cur()!=="home"){if(window.__spoolScreen)window.__spoolScreen("home",true);}
});
window.__spoolFeatureMap=TILES;
})();
/* v6189 no scrolling: every screen fits viewport, paginate */
(function(){"use strict";
var css=document.createElement("style");css.textContent=
"html,body{height:100dvh;overflow:hidden!important}"+
"header .tag,header .stats{display:none!important}header .logo img{max-height:110px!important;width:auto!important}"+
"@media(max-height:600px){header .logo img{max-height:64px!important}}"+
".fit-page{display:none!important}.fit-page.page-on{display:block!important;max-height:calc(100dvh - 235px);overflow:hidden!important}"+
"@media(max-height:600px){.fit-page.page-on{max-height:calc(100dvh - 175px)}}"+
"body.race-live .fit-page.page-on,body.race-running .fit-page.page-on{max-height:none}"+
"body.race-live .fit-page:has(#drag-body),body.race-running .fit-page:has(#drag-body),body.race-result .fit-page:has(#drag-body),body.race-fs .fit-page:has(#drag-body){display:block!important;max-height:none!important;overflow:visible!important} /* v6381 pagination must never hide the race section: SELECT MODE page was covering/blanking race in itch embed */"+
"#page-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:9600;display:flex;gap:10px;align-items:center;background:rgba(5,8,16,.92);border:2px solid #ffd23f;border-radius:99px;padding:6px 10px}"+
"#page-bar button{min-width:52px;min-height:48px;border-radius:99px;border:2px solid #37c8ff;background:#0a1224;color:#fff;font-weight:900;font-size:17px;cursor:pointer}"+
"#page-bar span{color:#ffd23f;font-weight:900;min-width:64px;text-align:center}"+
"body.race-live #page-bar,body.race-running #page-bar,body.race-result #page-bar,body.race-fs #page-bar,body.attract-on #page-bar,body.initials-open #page-bar{display:none!important}";
document.head.appendChild(css);
var bar=document.createElement("div");bar.id="page-bar";
bar.innerHTML='<button type="button" id="page-prev" aria-label="Previous page">◀</button><span id="page-num">1 / 1</span><button type="button" id="page-next" aria-label="Next page">▶</button>';
document.body.appendChild(bar);
var page=0;
function pages(){var cur=document.body.getAttribute("data-arcade-screen")||"home";
 return [].slice.call(document.querySelectorAll('[data-screen="'+cur+'"]')).filter(function(el){return !el.classList.contains("screen-bar");});}
function render(){var ps=pages();if(page>=ps.length)page=0;if(page<0)page=ps.length-1;
 ps.forEach(function(el,i){el.classList.add("fit-page");el.classList.toggle("page-on",i===page);el.hidden=i!==page;});
 document.getElementById("page-num").textContent=(page+1)+" / "+Math.max(1,ps.length);
 bar.style.display=ps.length>1?"flex":"none";}
document.getElementById("page-next").onclick=function(){page++;render();};
document.getElementById("page-prev").onclick=function(){page--;render();};
new MutationObserver(function(){page=0;setTimeout(render,30);}).observe(document.body,{attributes:true,attributeFilter:["data-arcade-screen"]});
document.addEventListener("keydown",function(e){
 if(document.body.classList.contains("race-live"))return;
 if(e.key==="PageDown"){page++;render();}if(e.key==="PageUp"){page--;render();}});
setTimeout(render,300);setTimeout(render,1500);
window.__spoolPages=render;
})();
