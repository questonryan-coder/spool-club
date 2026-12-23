/* Spool Club original brand icons — artwork created for Spool Club, owned by Queston Safety Systems LLC.
   No emoji glyphs, no third-party icon font/art. Runtime replaces legacy emoji in DOM/canvas/title/attrs. */
(function(){
"use strict";
var P={
flag:"M5 3v26M7 4h19v11H7zM13.3 4v11M19.6 4v11M7 9.5h19",
flame:"M16 2c2 7-7 9-7 17a8 8 0 0 0 16 0c0-5-3-7-5-11-1 3-3 4-4 4 1-4 1-7 0-10z",
trophy:"M8 4h16v6a8 8 0 0 1-16 0zM8 6H3a6 6 0 0 0 6 6M24 6h5a6 6 0 0 1-6 6M16 18v6M9 28h14M12 24h8",
target:"M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26M16 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
crown:"M3 25l-1-15 8 6 6-11 6 11 8-6-1 15zM4 28h24",
ghost:"M7 28V15a9 9 0 0 1 18 0v13l-4-4-5 4-5-4zM12 15h.1M20 15h.1",
coin:"M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26M16 8a8 8 0 1 0 0 16 8 8 0 0 0 0-16M16 11v10M13 14h6M13 19h6",
bolt:"M18 2L6 18h8l-2 12L25 13h-9z",
car:"M1.5 12.5H9M5 12.5l.8 5M2 24h2M13 24h10M28 24h2M30 24v-3.5L29 20.5L21 17Q16 13.8 11 16.5L4 19v5M9 28a4 4 0 1 0 0-8 4 4 0 0 0 0 8M25.5 28a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
bike:"M8 27.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M24 27.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M8 23h9l2-8M12 15h7M19 15l5 8M21 10l3 2-1 3M6 17l6-2",
rocket:"M16 2c6 5 8 12 6 20l-6-4-6 4C8 14 10 7 16 2zM16 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M10 22l-4 7 6-3M22 22l4 7-6-3",
calendar:"M5 6h22v22H5zM5 12h22M10 3v6M22 3v6M9 17h4M15 17h4M21 17h2M9 22h4M15 22h4",
chart:"M4 28V4M4 28h25M8 22l6-7 5 4 8-11M21 8h6v6",
dice:"M5 5h22v22H5zM11 11h.1M21 11h.1M16 16h.1M11 21h.1M21 21h.1",
moon:"M23 25A13 13 0 1 1 9 4a10 10 0 0 0 14 21z",
sun:"M16 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 2v4M16 26v4M2 16h4M26 16h4M6 6l3 3M23 23l3 3M26 6l-3 3M9 23l-3 3",
gear:"M16 24.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17M16 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6M16 5l0-2.5M16 29.5V27M5 16H2.5M29.5 16H27M8.2 8.2l-1.8-1.8M25.6 25.6l-1.8-1.8M23.8 8.2l1.8-1.8M6.4 25.6l1.8-1.8",
wrench:"M21 4a8 8 0 0 0-8 10L4 23l5 5 9-9a8 8 0 0 0 10-8l-6 6-5-2-2-5z",
lock:"M8 14V9a8 8 0 0 1 16 0v5M6 14h20v15H6zM16 19v5",
key:"M11 5.5a5.5 5.5 0 1 0 .1 0ZM14.9 14.9 26 26M21 18l-3.5 3.5M25.5 21.5 22 25",
home:"M4 15L16 4l12 11M8 13v15h16V13M13 28v-8h6v8",
phone:"M10 3h12v26H10zM14 25h4",
sound:"M4 13v6h5l9 8V5l-9 8zM22 11a7 7 0 0 1 0 10M25 8a11 11 0 0 1 0 16",
check:"M4 17l8 8L28 7",
x:"M6 6l20 20M26 6L6 26",
warn:"M16 3L30 28H2zM16 12v8M16 24h.1",
star:"M16 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z",
heart:"M16 28S3 20 3 11a7 7 0 0 1 13-3 7 7 0 0 1 13 3c0 9-13 17-13 17z",
vs:"M3 4l7 12L3 28M29 4l-7 12 7 12M16 3l-3 26",
clip:"M8 5h16v24H8zM12 3h8v6h-8zM12 14h8M12 19h8M12 24h5",
book:"M6 4h18a4 4 0 0 1 4 4v20H10a4 4 0 0 1-4-4zM6 24a4 4 0 0 1 4-4h18",
checker:"M4 4h24v24H4zM4 12h8v8H4zM20 12h8v8h-8zM12 4h8v8h-8zM12 20h8v8h-8z",
gorilla:"M7 27V15a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v12M7 16H4.5v5H7M25 16h2.5v5H25M10.5 15.5h11M12.8 19a1.2 1.2 0 1 0 .1 0M19 19a1.2 1.2 0 1 0 .1 0M12 22.5c0-1.8 1.8-3 4-3s4 1.2 4 3-1.8 3-4 3-4-1.2-4-3Z",
banana:"M6 4c1 14 9 21 22 22C18 29 5 20 4 7zM6 4l3-2",
wave:"M2 12c5-6 9 6 14 0s9 6 14 0M2 21c5-6 9 6 14 0s9 6 14 0",
shield:"M16 2l12 5v10c0 8-5 12-12 15C9 29 4 25 4 17V7zM11 16l4 4 7-8",
map:"M4 6l8-3 8 3 8-3v23l-8 3-8-3-8 3zM12 3v23M20 6v23",
music:"M12 24V6l16-3v17M12 24a5 5 0 1 1-5-5 5 5 0 0 1 5 5M28 20a5 5 0 1 1-5-5 5 5 0 0 1 5 5",
camera:"M4 9h5l3-4h8l3 4h5v19H4zM16 13a6 6 0 1 0 0 12 6 6 0 0 0 0-12",
game:"M8 10h16a8 8 0 0 1 6 13l-3 3-6-4H11l-6 4-3-3a8 8 0 0 1 6-13zM10 16v6M7 19h6M22 16h.1M25 20h.1",
bag:"M6.5 10h19l1.6 19H4.9zM11 13h.1M21 13h.1M11 10V8.5a5 5 0 0 1 10 0V10",
eye:"M2 16s6-10 14-10 14 10 14 10-6 10-14 10S2 16 2 16zM16 11a5 5 0 1 0 0 10 5 5 0 0 0 0-10",
hand:"M6 28V15h4.5M10.5 15L14 6.8A2.8 2.8 0 0 1 19.3 8.2L17.8 15h6.7a3 3 0 0 1 2.9 3.7l-1.6 6.5a3 3 0 0 1-2.9 2.3H10.5M6 28h4.5V15",
spark:"M16 2l2 11 11 3-11 3-2 11-2-11L3 16l11-3z",
wheel:"M16 27a11 11 0 1 0 0-22 11 11 0 0 0 0 22M16 19.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M16 12.5V6.5M19.2 14.2l4-3.7M19.7 18.3l4.8 1.7M12.3 18.3L7.5 20M12.8 14.2l-4-3.7",
ladder:"M11 3v26M21 3v26M11 9.5h10M11 16h10M11 22.5h10",
scales:"M6 9h20M16 6v20M16 3.2a1.3 1.3 0 1 0 .1 0ZM10.5 26h11M6 9 2.8 15.5M6 9l3.2 6.5M2 15.5h8c-.6 2.6-2 4-4 4s-3.4-1.4-4-4ZM26 9l-3.2 6.5M26 9l3.2 6.5M22 15.5h8c-.6 2.6-2 4-4 4s-3.4-1.4-4-4Z",
horse:"M11 28v-6c0-4 2-6 4-8l-2-2 2-6 4 3c4 1 7 4 7 9l-6 1c-1 2-3 4-6 4h-3v5zM19.5 13.5h.1",
magnet:"M7 4v10a9 9 0 0 0 18 0V4M12 4v10a4 5 0 0 0 8 0V4M7 9h5M20 9h5",
slot:"M7 9h18v15H7zM10.5 13v5M16 13v5M21.5 13v5M25 12l4.5-4.5M29.5 7.5h.1M5 28h22",
turtle:"M4 24c0-6 5-10 11-10s11 4 11 10M3 24h26M8 24v3M21 24v3M27.5 14a3 3 0 1 0 .1 0ZM10 17.5c1.5 1.8 3.4 2.7 5.5 2.7s4-.9 5.5-2.7",
skyline:"M3 29h26M4.5 29V16h6v13M13 29V5h7v24M22.5 29V13h6v16M16.5 5V2M16.5 11h.1",
};
var G={
flag:"🏁🚦🏟🛣",
flame:"🔥💨♨💥🌋😤⛽",
trophy:"🏆🏅🥇🥈🎗🏺",
target:"🎯🧭📍🔍📏",
crown:"👑",
ghost:"👻💀🐱",
coin:"🪙💰💲🎟🏦🍯",
bolt:"⚡🔱",
car:"🚗🏎🛻🚕🏜",
bike:"🏍🚲",
rocket:"🚀🛸📤🚤🚄",
calendar:"📅🗓📆🕐🕰",
chart:"📈📉📊🔢🔟📐♾➡🧬🥚🍩🧃",
dice:"🎲🃏🎱🔀🤪",
moon:"🌙🌃🌌😴🏮🌴",
sun:"☀🌅🌤🌈🌡🌆🌵",
gear:"⚙🎛🎚🧩🔄",
wrench:"🔧🧰🧪🏋🩹🦀",
lock:"🔒🔐🛂🅿",
key:"🔑",
home:"🏠🏚🏫🏰🧹",
phone:"📱📲📴📺📳",
sound:"🔊🔇🎧📣💬🔔",
check:"✅✓👍🗳",
x:"❌✕🛑➖",
warn:"⚠🚧",
star:"★🌟✨⭐",
heart:"❤🩷💘💔💗",
vs:"🆚⚔🗡🥊🔁👊",
clip:"📋🧾📝📜💾☁🔠🖨",
book:"📖🎓📒❓",
checker:"🟦🔺🟢⚪🔴",
gorilla:"🦍🕺",
banana:"🍌",
wave:"🌊🧊🎢🌀",
shield:"🛡♿🧱",
map:"🗺🌐",
music:"🎵♪🎭",
camera:"📸🎞🎬",
game:"🕹🎮",
bag:"🛍",
eye:"👀🕶⛶🔭",
hand:"✋🤝👥",
spark:"🎨🎉🪩🔮🧠💡🌱🍀🔦",
wheel:"🛞",
ladder:"🪜",
scales:"⚖",
horse:"🐎",
magnet:"🧲",
slot:"🎰",
turtle:"🐢🐌",
skyline:"🏙🌆"
};
var M={};Object.keys(G).forEach(function(k){Array.from(G[k]).forEach(function(e){M[e]=k;});});
var RE=/(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*|[\u2600-\u27BF]\uFE0F?|[\u{1F1E6}-\u{1F1FF}]{2})/gu;
function cat(s){var a=Array.from(s);for(var i=0;i<a.length;i++)if(M[a[i]])return M[a[i]];return null; /* v7149 owner: that symbol never wanted anywhere — unmapped glyphs render nothing, never a substitute symbol */}
function svg(name){if(!P[name])return "";return '<svg class="sp-ic sp-ic-'+name+'" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="'+P[name]+'"/></svg>';}
function html(s){return String(s).replace(RE,function(m){var c=cat(m);return c?svg(c):"";});}
function clean(s){return String(s).replace(RE,"").replace(/\s{2,}/g," ").trim();}
var css=document.createElement("style");css.textContent=".sp-ic{width:1.15em;height:1.15em;display:inline-block;vertical-align:-.22em;margin:0 .08em;fill:none;stroke:#ffd23f;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px rgba(255,46,166,.75)) drop-shadow(0 1px 0 #37c8ff)}.sp-ic-flame,.sp-ic-heart{stroke:#ff2ea6}.sp-ic-wave,.sp-ic-eye{stroke:#37c8ff}.sp-ic-flag,.sp-ic-checker{stroke:#fff}.sp-ic-coin,.sp-ic-crown,.sp-ic-trophy{stroke:#ffd23f}.sp-ic{--spfx:#ffd23f}.sp-ic-flame,.sp-ic-heart{--spfx:#ff2ea6}.sp-ic-wave,.sp-ic-eye{--spfx:#37c8ff}.sp-ic-flag,.sp-ic-checker{--spfx:#ffffff}.sp-spark{position:fixed;width:5px;height:5px;border-radius:50%;pointer-events:none;z-index:9999}";(document.head||document.documentElement).appendChild(css);
var anim=document.createElement("style");anim.textContent=".sp-ic{transform-box:fill-box;transform-origin:center}.sp-ic-flag{transform-origin:12% 50%}.sp-ic-flag:hover,.sp-ic-flag:active,.sp-ic-flag.sp-play{animation:spk-flag .62s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-flag{0%{transform:rotate(0)}30%{transform:rotate(3.2deg)}55%{transform:rotate(-2.2deg)}78%{transform:rotate(1.2deg)}100%{transform:rotate(0)}}.sp-ic-flame{transform-origin:50% 100%}.sp-ic-flame:hover,.sp-ic-flame:active,.sp-ic-flame.sp-play{animation:spk-flame .68s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-flame{0%{transform:scale(1,1)}28%{transform:scale(.94,1.15)}52%{transform:scale(1.05,.93)}76%{transform:scale(.98,1.06)}100%{transform:scale(1,1)}}.sp-ic-trophy:hover,.sp-ic-trophy:active,.sp-ic-trophy.sp-play{animation:spk-trophy .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-trophy{0%{transform:translateY(0) rotate(0)}35%{transform:translateY(-3px) rotate(-5deg)}65%{transform:translateY(-3px) rotate(5deg)}100%{transform:translateY(0) rotate(0)}}.sp-ic-target:hover,.sp-ic-target:active,.sp-ic-target.sp-play{animation:spk-target .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-target{0%{transform:scale(1)}40%{transform:scale(1.14)}100%{transform:scale(1)}}.sp-ic-crown:hover,.sp-ic-crown:active,.sp-ic-crown.sp-play{animation:spk-crown .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-crown{0%{transform:translateY(0) scale(1)}40%{transform:translateY(-3px) scale(1.07)}100%{transform:translateY(0) scale(1)}}.sp-ic-ghost:hover,.sp-ic-ghost:active,.sp-ic-ghost.sp-play{animation:spk-ghost .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-ghost{0%{transform:translateY(0) rotate(0)}40%{transform:translateY(-3.5px) rotate(3deg)}70%{transform:translateY(-1px) rotate(-2deg)}100%{transform:translateY(0) rotate(0)}}.sp-ic-coin:hover,.sp-ic-coin:active,.sp-ic-coin.sp-play{animation:spk-coin .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-coin{0%{transform:scaleX(1)}30%{transform:scaleX(0)}55%{transform:scaleX(-1)}80%{transform:scaleX(0)}100%{transform:scaleX(1)}}.sp-ic-bolt:hover,.sp-ic-bolt:active,.sp-ic-bolt.sp-play{animation:spk-bolt .5s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-bolt{0%{transform:translate(0,0) scale(1)}25%{transform:translate(1px,-1px) scale(1.12)}50%{transform:translate(-1px,1px) scale(1.05)}75%{transform:translate(1px,0) scale(1.1)}100%{transform:translate(0,0) scale(1)}}.sp-ic-car{transform-origin:50% 92%}.sp-ic-car:hover,.sp-ic-car:active,.sp-ic-car.sp-play{animation:spk-car .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-car{0%{transform:translateX(0) rotate(0)}30%{transform:translateX(-1.5px) rotate(-1.4deg)}55%{transform:translateX(3px) rotate(.7deg)}100%{transform:translateX(0) rotate(0)}}.sp-ic-bike{transform-origin:18% 92%}.sp-ic-bike:hover,.sp-ic-bike:active,.sp-ic-bike.sp-play{animation:spk-bike .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-bike{0%{transform:rotate(0)}38%{transform:rotate(-8deg)}62%{transform:rotate(-6deg)}100%{transform:rotate(0)}}.sp-ic-rocket:hover,.sp-ic-rocket:active,.sp-ic-rocket.sp-play{animation:spk-rocket .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-rocket{0%{transform:translate(0,0)}30%{transform:translate(.6px,-4px)}45%{transform:translate(-.6px,-3.4px)}60%{transform:translate(.6px,-4px)}100%{transform:translate(0,0)}}.sp-ic-calendar{transform-origin:50% 0%}.sp-ic-calendar:hover,.sp-ic-calendar:active,.sp-ic-calendar.sp-play{animation:spk-calendar .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-calendar{0%{transform:scaleY(1)}35%{transform:scaleY(.8)}70%{transform:scaleY(1.04)}100%{transform:scaleY(1)}}.sp-ic-chart{transform-origin:0% 100%}.sp-ic-chart:hover,.sp-ic-chart:active,.sp-ic-chart.sp-play{animation:spk-chart .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-chart{0%{transform:scale(1)}45%{transform:scale(1.13)}100%{transform:scale(1)}}.sp-ic-dice:hover,.sp-ic-dice:active,.sp-ic-dice.sp-play{animation:spk-dice .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-dice{0%{transform:rotate(0) translateY(0)}45%{transform:rotate(190deg) translateY(-2.5px)}100%{transform:rotate(360deg) translateY(0)}}.sp-ic-moon{transform-origin:50% 30%}.sp-ic-moon:hover,.sp-ic-moon:active,.sp-ic-moon.sp-play{animation:spk-moon .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-moon{0%{transform:rotate(0)}35%{transform:rotate(-9deg)}70%{transform:rotate(7deg)}100%{transform:rotate(0)}}.sp-ic-sun:hover,.sp-ic-sun:active,.sp-ic-sun.sp-play{animation:spk-sun .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-sun{0%{transform:rotate(0) scale(1)}50%{transform:rotate(18deg) scale(1.08)}100%{transform:rotate(0) scale(1)}}.sp-ic-gear:hover,.sp-ic-gear:active,.sp-ic-gear.sp-play{animation:spk-gear .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-gear{0%{transform:rotate(0)}55%{transform:rotate(45deg)}72%{transform:rotate(41deg)}88%{transform:rotate(45deg)}100%{transform:rotate(0)}}.sp-ic-wrench{transform-origin:78% 22%}.sp-ic-wrench:hover,.sp-ic-wrench:active,.sp-ic-wrench.sp-play{animation:spk-wrench .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-wrench{0%{transform:rotate(0)}35%{transform:rotate(-22deg)}65%{transform:rotate(9deg)}100%{transform:rotate(0)}}.sp-ic-lock:hover,.sp-ic-lock:active,.sp-ic-lock.sp-play{animation:spk-lock .5s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-lock{0%{transform:translateX(0)}20%{transform:translateX(-1.3px)}40%{transform:translateX(1.3px)}60%{transform:translateX(-.9px)}80%{transform:translateX(.9px)}100%{transform:translateX(0)}}.sp-ic-key{transform-origin:30% 30%}.sp-ic-key:hover,.sp-ic-key:active,.sp-ic-key.sp-play{animation:spk-key .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-key{0%{transform:rotate(0)}35%{transform:rotate(17deg)}65%{transform:rotate(-10deg)}100%{transform:rotate(0)}}.sp-ic-home:hover,.sp-ic-home:active,.sp-ic-home.sp-play{animation:spk-home .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-home{0%{transform:scale(1) translateY(0)}45%{transform:scale(1.08) translateY(-1px)}100%{transform:scale(1) translateY(0)}}.sp-ic-phone:hover,.sp-ic-phone:active,.sp-ic-phone.sp-play{animation:spk-phone .5s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-phone{0%{transform:rotate(0)}18%{transform:rotate(6deg)}36%{transform:rotate(-6deg)}54%{transform:rotate(5deg)}72%{transform:rotate(-4deg)}100%{transform:rotate(0)}}.sp-ic-sound{transform-origin:20% 50%}.sp-ic-sound:hover,.sp-ic-sound:active,.sp-ic-sound.sp-play{animation:spk-sound .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-sound{0%{transform:scale(1)}40%{transform:scale(1.15)}100%{transform:scale(1)}}.sp-ic-check:hover,.sp-ic-check:active,.sp-ic-check.sp-play{animation:spk-check .5s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-check{0%{transform:scale(.65)}55%{transform:scale(1.2)}100%{transform:scale(1)}}.sp-ic-x:hover,.sp-ic-x:active,.sp-ic-x.sp-play{animation:spk-x .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-x{0%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.14)}100%{transform:rotate(0) scale(1)}}.sp-ic-warn:hover,.sp-ic-warn:active,.sp-ic-warn.sp-play{animation:spk-warn .45s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-warn{0%{transform:translateX(0)}20%{transform:translateX(-1.8px)}40%{transform:translateX(1.8px)}60%{transform:translateX(-1.2px)}80%{transform:translateX(1.2px)}100%{transform:translateX(0)}}.sp-ic-star:hover,.sp-ic-star:active,.sp-ic-star.sp-play{animation:spk-star .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-star{0%{transform:scale(1) rotate(0)}45%{transform:scale(1.24) rotate(12deg)}100%{transform:scale(1) rotate(0)}}.sp-ic-heart:hover,.sp-ic-heart:active,.sp-ic-heart.sp-play{animation:spk-heart .72s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-heart{0%{transform:scale(1)}25%{transform:scale(1.22)}45%{transform:scale(1)}65%{transform:scale(1.14)}100%{transform:scale(1)}}.sp-ic-vs:hover,.sp-ic-vs:active,.sp-ic-vs.sp-play{animation:spk-vs .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-vs{0%{transform:scale(1) translateX(0)}35%{transform:scale(1.17) translateX(-1px)}60%{transform:scale(1.17) translateX(1px)}100%{transform:scale(1) translateX(0)}}.sp-ic-clip:hover,.sp-ic-clip:active,.sp-ic-clip.sp-play{animation:spk-clip .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-clip{0%{transform:translateY(0) rotate(0)}40%{transform:translateY(2.5px) rotate(-4deg)}100%{transform:translateY(0) rotate(0)}}.sp-ic-book{transform-origin:0% 50%}.sp-ic-book:hover,.sp-ic-book:active,.sp-ic-book.sp-play{animation:spk-book .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-book{0%{transform:scaleX(1) rotate(0)}45%{transform:scaleX(1.1) rotate(-2.5deg)}100%{transform:scaleX(1) rotate(0)}}.sp-ic-checker{transform-origin:88% 50%}.sp-ic-checker:hover,.sp-ic-checker:active,.sp-ic-checker.sp-play{animation:spk-checker .62s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-checker{0%{transform:rotate(0)}30%{transform:rotate(-3deg)}55%{transform:rotate(2.2deg)}78%{transform:rotate(-1.2deg)}100%{transform:rotate(0)}}.sp-ic-gorilla{transform-origin:50% 18%}.sp-ic-gorilla:hover,.sp-ic-gorilla:active,.sp-ic-gorilla.sp-play{animation:spk-gorilla .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-gorilla{0%{transform:translateY(0) rotate(0)}35%{transform:translateY(2px) rotate(2.6deg)}70%{transform:translateY(2px) rotate(-2.6deg)}100%{transform:translateY(0) rotate(0)}}.sp-ic-banana{transform-origin:50% 6%}.sp-ic-banana:hover,.sp-ic-banana:active,.sp-ic-banana.sp-play{animation:spk-banana .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-banana{0%{transform:rotate(0)}35%{transform:rotate(11deg)}65%{transform:rotate(-8deg)}100%{transform:rotate(0)}}.sp-ic-wave:hover,.sp-ic-wave:active,.sp-ic-wave.sp-play{animation:spk-wave .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-wave{0%{transform:translateX(0)}35%{transform:translateX(-2.5px)}70%{transform:translateX(2.5px)}100%{transform:translateX(0)}}.sp-ic-shield:hover,.sp-ic-shield:active,.sp-ic-shield.sp-play{animation:spk-shield .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-shield{0%{transform:scale(1)}45%{transform:scale(1.09)}100%{transform:scale(1)}}.sp-ic-map{transform-origin:50% 100%}.sp-ic-map:hover,.sp-ic-map:active,.sp-ic-map.sp-play{animation:spk-map .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-map{0%{transform:scale(1,1)}45%{transform:scale(1.08,.95)}100%{transform:scale(1,1)}}.sp-ic-music:hover,.sp-ic-music:active,.sp-ic-music.sp-play{animation:spk-music .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-music{0%{transform:translateY(0)}30%{transform:translateY(-3px)}55%{transform:translateY(0)}78%{transform:translateY(-2px)}100%{transform:translateY(0)}}.sp-ic-camera:hover,.sp-ic-camera:active,.sp-ic-camera.sp-play{animation:spk-camera .45s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-camera{0%{transform:scale(1)}30%{transform:scale(.92)}100%{transform:scale(1)}}.sp-ic-game:hover,.sp-ic-game:active,.sp-ic-game.sp-play{animation:spk-game .5s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-game{0%{transform:scale(1)}35%{transform:scale(.9)}65%{transform:scale(1.07)}100%{transform:scale(1)}}.sp-ic-bag:hover,.sp-ic-bag:active,.sp-ic-bag.sp-play{animation:spk-bag .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-bag{0%{transform:translateY(0) rotate(0)}40%{transform:translateY(-3px) rotate(3deg)}70%{transform:translateY(-3px) rotate(-2deg)}100%{transform:translateY(0) rotate(0)}}.sp-ic-eye:hover,.sp-ic-eye:active,.sp-ic-eye.sp-play{animation:spk-eye .45s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-eye{0%{transform:scaleY(1)}38%{transform:scaleY(.12)}100%{transform:scaleY(1)}}.sp-ic-hand{transform-origin:30% 92%}.sp-ic-hand:hover,.sp-ic-hand:active,.sp-ic-hand.sp-play{animation:spk-hand .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-hand{0%{transform:translateY(0) rotate(0)}40%{transform:translateY(-3px) rotate(-7deg)}100%{transform:translateY(0) rotate(0)}}.sp-ic-spark:hover,.sp-ic-spark:active,.sp-ic-spark.sp-play{animation:spk-spark .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-spark{0%{transform:rotate(0) scale(1)}50%{transform:rotate(45deg) scale(1.3)}100%{transform:rotate(0) scale(1)}}.sp-ic-wheel:hover,.sp-ic-wheel:active,.sp-ic-wheel.sp-play{animation:spk-wheel .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-wheel{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}.sp-ic-ladder:hover,.sp-ic-ladder:active,.sp-ic-ladder.sp-play{animation:spk-ladder .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-ladder{0%{transform:translateY(0)}25%{transform:translateY(-2.5px)}50%{transform:translateY(0)}75%{transform:translateY(-2.5px)}100%{transform:translateY(0)}}.sp-ic-scales{transform-origin:50% 12%}.sp-ic-scales:hover,.sp-ic-scales:active,.sp-ic-scales.sp-play{animation:spk-scales .7s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-scales{0%{transform:rotate(0)}30%{transform:rotate(5deg)}60%{transform:rotate(-4deg)}100%{transform:rotate(0)}}.sp-ic-horse:hover,.sp-ic-horse:active,.sp-ic-horse.sp-play{animation:spk-horse .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-horse{0%{transform:translateY(0) rotate(0)}30%{transform:translateY(-2.5px) rotate(-2deg)}55%{transform:translateY(0)}80%{transform:translateY(-2px)}100%{transform:translateY(0) rotate(0)}}.sp-ic-magnet:hover,.sp-ic-magnet:active,.sp-ic-magnet.sp-play{animation:spk-magnet .55s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-magnet{0%{transform:translateX(0) scale(1)}35%{transform:translateX(3px) scale(1.07)}60%{transform:translateX(2.4px) scale(1.05)}100%{transform:translateX(0) scale(1)}}.sp-ic-slot{transform-origin:82% 18%}.sp-ic-slot:hover,.sp-ic-slot:active,.sp-ic-slot.sp-play{animation:spk-slot .6s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-slot{0%{transform:rotate(0) translateY(0)}35%{transform:rotate(7deg) translateY(1px)}65%{transform:rotate(-3deg) translateY(-2px)}100%{transform:rotate(0) translateY(0)}}.sp-ic-turtle:hover,.sp-ic-turtle:active,.sp-ic-turtle.sp-play{animation:spk-turtle .95s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-turtle{0%{transform:translateX(0)}55%{transform:translateX(3.5px)}100%{transform:translateX(0)}}.sp-ic-skyline{transform-origin:50% 100%}.sp-ic-skyline:hover,.sp-ic-skyline:active,.sp-ic-skyline.sp-play{animation:spk-skyline .65s ease-out 1,spk-fx .55s ease-out 1}@keyframes spk-skyline{0%{transform:scaleY(.55)}55%{transform:scaleY(1.06)}100%{transform:scaleY(1)}}@keyframes spk-fx{0%{filter:drop-shadow(0 0 4px rgba(255,46,166,.75)) drop-shadow(0 1px 0 #37c8ff)}35%{filter:drop-shadow(0 0 11px var(--spfx,#ffd23f)) drop-shadow(0 1px 0 #37c8ff)}100%{filter:drop-shadow(0 0 4px rgba(255,46,166,.75)) drop-shadow(0 1px 0 #37c8ff)}}@media (prefers-reduced-motion: reduce){.sp-ic{animation:none!important}}";(document.head||document.documentElement).appendChild(anim);
function fixNode(root){
 if(!root||root.nodeType!==1&&root.nodeType!==9)return;
 var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return RE.test(n.nodeValue)&&!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
 RE.lastIndex=0;var nodes=[];while(w.nextNode())nodes.push(w.currentNode);
 nodes.forEach(function(n){var s=document.createElement("span");s.innerHTML=html(n.nodeValue);n.parentNode.replaceChild(s,n);});
 root.querySelectorAll&&root.querySelectorAll("[title],[aria-label],[placeholder],[alt]").forEach(function(el){["title","aria-label","placeholder","alt"].forEach(function(a){var v=el.getAttribute(a);if(v&&RE.test(v))el.setAttribute(a,clean(v));RE.lastIndex=0;});});
 if(document.title&&RE.test(document.title))document.title=clean(document.title);RE.lastIndex=0;
}
var queued=false,pendingRoots=[];
function queue(muts){
 if(muts){for(var i=0;i<muts.length;i++){var m=muts[i];
  if(m.type==="characterData"){if(m.target&&m.target.parentNode)pendingRoots.push(m.target.parentNode);}
  else if(m.addedNodes){for(var j=0;j<m.addedNodes.length;j++){var n=m.addedNodes[j];pendingRoots.push(n.nodeType===1?n:(n.parentNode||n));}}
 }}
 if(queued)return;queued=true;
 setTimeout(function(){queued=false;var roots=pendingRoots;pendingRoots=[];var done=[];
  roots.forEach(function(r){ if(!r||r.nodeType!==1)return;
   for(var k=0;k<done.length;k++){ if(done[k]===r||(done[k].contains&&done[k].contains(r))) return; }
   done.push(r); fixNode(r); });
 },200);
}
function start(){fixNode(document.body);new MutationObserver(queue).observe(document.body,{childList:true,subtree:true,characterData:true});}
/* v9867 rider (b) FREEZE FIX: the v7149 pass originally re-walked
   the ENTIRE body (a TreeWalker over every text node + a
   querySelectorAll attribute sweep) on the next frame after ANY
   DOM mutation. The game mutates DOM every frame of a race, so
   the full-body walk ran per frame — on a weak CPU (the owner's
   Xbox Edge) that maintenance loop, not the canvas, is what froze
   the game (profile evidence: marketing/proof-v9867/BUILD-REPORT
   .md). The pass now walks only the subtrees that actually
   changed (added nodes + edited text's parent element), coalesced
   over 200 ms; the start() full pass still covers everything
   already on the page, and anything added later is walked when it
   arrives. Same replacements, same law — scoped to the change
   instead of the world. */
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
/* Canvas: draw original icon path instead of emoji glyph */
if(window.CanvasRenderingContext2D){
 var proto=CanvasRenderingContext2D.prototype,orig=proto.fillText,origS=proto.strokeText;
 function draw(ctx,text,x,y,stroke){
  text=String(text);RE.lastIndex=0;if(!RE.test(text)){RE.lastIndex=0;return (stroke?origS:orig).call(ctx,text,x,y);}
  RE.lastIndex=0;var parts=text.split(RE).filter(function(p){return p!=="";}),size=parseFloat((ctx.font.match(/([\d.]+)px/)||[])[1]||16),cx=x,align=ctx.textAlign;
  var total=parts.reduce(function(a,p){RE.lastIndex=0;return a+(RE.test(p)?(cat(p)?size:0):ctx.measureText(p).width);},0);RE.lastIndex=0;
  if(align==="center")cx-=total/2;else if(align==="right"||align==="end")cx-=total;
  var oldAlign=ctx.textAlign;ctx.textAlign="left";
  parts.forEach(function(p){RE.lastIndex=0;if(RE.test(p)){if(!cat(p))return;ctx.save();ctx.translate(cx,y-size*.85);ctx.scale(size/32,size/32);ctx.lineWidth=2.6;ctx.strokeStyle="#ffd23f";ctx.stroke(new Path2D(P[cat(p)]));ctx.restore();cx+=size;}else{(stroke?origS:orig).call(ctx,p,cx,y);cx+=ctx.measureText(p).width;}});
  ctx.textAlign=oldAlign;RE.lastIndex=0;
 }
 proto.fillText=function(t,x,y){return draw(this,t,x,y,false);};
 proto.strokeText=function(t,x,y){return draw(this,t,x,y,true);};
}
var FXC={flame:"#ff2ea6",heart:"#ff2ea6",wave:"#37c8ff",eye:"#37c8ff",flag:"#ffffff",checker:"#ffffff"};function burst(el,name){if(!el||!el.getBoundingClientRect)return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var r=el.getBoundingClientRect();if(!r.width)return;var cx=r.left+r.width/2,cy=r.top+r.height/2;var col=FXC[name]||"#ffd23f";for(var i=0;i<6;i++){var s=document.createElement("span");if(!s.animate)continue;s.className="sp-spark";s.style.background=col;s.style.left=(cx-2.5)+"px";s.style.top=(cy-2.5)+"px";document.body.appendChild(s);var a=(Math.PI/3)*i+0.5,d=15+(i%3)*5,dx=Math.cos(a)*d,dy=Math.sin(a)*d-4;(function(sp,dx,dy){var an=sp.animate([{transform:"translate(0,0) scale(1)",opacity:"1"},{transform:"translate("+dx+"px,"+dy+"px) scale(.25)",opacity:"0"}],{duration:480,easing:"cubic-bezier(.17,.67,.35,1)"});an.onfinish=function(){sp.remove();};setTimeout(function(){if(sp.parentNode)sp.remove();},750);})(s,dx,dy);}}/* FX7 (owner, Dec 23): seven more activation effects on every icon, layered
   on the FX pass — all spawned overlays (the icon's own CSS animation owns
   its transform/filter, so nothing here fights it), all triggered only,
   reduced-motion gated, self-cleaning. 1 SHOCK RING · 2 GHOST ECHO ·
   3 FLIP ECHO · 4 SQUASH ECHO · 5 HUE WASH · 6 ORBIT SPARKS · 7 FLASH. */
var fxCss=document.createElement("style");fxCss.textContent=".sp-ring,.sp-echo,.sp-flash,.sp-orb{position:fixed;pointer-events:none;z-index:9999;margin:0}.sp-ring{border:2px solid #ffd23f;border-radius:50%}.sp-flash{border-radius:50%;mix-blend-mode:screen}.sp-orb{border-radius:50%}";(document.head||document.documentElement).appendChild(fxCss);
function fx7(el,name){if(!el||!el.getBoundingClientRect||!el.animate)return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var r=el.getBoundingClientRect();if(!r.width)return;var cx=r.left+r.width/2,cy=r.top+r.height/2,col=FXC[name]||"#ffd23f",seed=0;for(var k=0;k<name.length;k++)seed+=name.charCodeAt(k);
function drop(s,anim){document.body.appendChild(s);try{var a=s.animate(anim.kf,anim.opt);a.onfinish=function(){if(s.parentNode)s.remove();};}catch(e){}setTimeout(function(){if(s.parentNode)s.remove();},1250);}
var ring=document.createElement("span");ring.className="sp-ring";ring.style.borderColor=col;ring.style.width=ring.style.height=(r.width*0.92)+"px";ring.style.left=(cx-r.width*0.46)+"px";ring.style.top=(cy-r.width*0.46)+"px";drop(ring,{kf:[{transform:"scale(.55)",opacity:".95"},{transform:"scale(1.9)",opacity:"0"}],opt:{duration:520,easing:"cubic-bezier(.17,.67,.35,1)"}});
var fl=document.createElement("span");fl.className="sp-flash";fl.style.background="radial-gradient(circle,"+col+" 0%,rgba(0,0,0,0) 70%)";fl.style.width=fl.style.height=(r.width*2.1)+"px";fl.style.left=(cx-r.width*1.05)+"px";fl.style.top=(cy-r.width*1.05)+"px";drop(fl,{kf:[{opacity:"0"},{opacity:".55",offset:.25},{opacity:"0"}],opt:{duration:340,easing:"ease-out"}});
function echo(kf,dur,delay){var c=el.cloneNode(true);c.removeAttribute("id");try{c.classList.remove("sp-play");}catch(e){}c.classList.add("sp-echo");c.style.left=r.left+"px";c.style.top=r.top+"px";c.style.width=r.width+"px";c.style.height=r.height+"px";drop(c,{kf:kf,opt:{duration:dur,delay:delay||0,easing:"ease-out"}});}
echo([{transform:"translate(0,0)",opacity:".5"},{transform:"translate("+(((seed%5)-2)*2)+"px,"+(-3-(seed%3))+"px)",opacity:"0"}],520,0);
echo([{transform:"perspective(300px) rotateY(0deg)",opacity:".55"},{transform:"perspective(300px) rotateY(360deg)",opacity:"0"}],580,60);
echo([{transform:"translateY(0) scale(1,1)",opacity:".5"},{transform:"translateY(2px) scale(1.18,.72)",opacity:".45",offset:.45},{transform:"translateY(0) scale(.96,1.06)",opacity:".3",offset:.75},{transform:"translateY(0) scale(1,1)",opacity:"0"}],620,130);
echo([{filter:"hue-rotate(0deg)",opacity:".45"},{filter:"hue-rotate(360deg)",opacity:"0"}],720,40);
for(var oi=0;oi<4;oi++){(function(i){var s=document.createElement("span");s.className="sp-orb";s.style.background=col;s.style.width=s.style.height="4px";s.style.left=(cx-2)+"px";s.style.top=(cy-2)+"px";var a0=(seed%360)*Math.PI/180+i*Math.PI/2,rad=r.width*0.85,kf=[];for(var st=0;st<=4;st++){var a=a0+st*Math.PI/4;kf.push({transform:"translate("+Math.cos(a)*rad+"px,"+Math.sin(a)*rad+"px) scale("+(1-st*0.18)+")",opacity:st===4?"0":"1"});}drop(s,{kf:kf,opt:{duration:640,easing:"cubic-bezier(.17,.67,.35,1)"}});})(oi);}}
function play(name){var els=document.querySelectorAll(".sp-ic-"+name);for(var i=0;i<els.length;i++){(function(el){el.classList.remove("sp-play");void el.getBoundingClientRect();el.classList.add("sp-play");el.addEventListener("animationend",function h(){el.classList.remove("sp-play");el.removeEventListener("animationend",h);});})(els[i]);}if(els.length){burst(els[0],name);fx7(els[0],name);}sound(name);return els.length;}
/* Icon sounds — synthesized live (WebAudio, no audio files, no third-party material). Fires on activation only: a tap on an icon inside a button/link, or SpoolIcons.play(). Never on hover, never looping. Respects the shared game mute key spoolclub_muted. Event rows: [kind,f0,f1,delayMs,durMs,gain]; kinds s sine, q square, w sawtooth, t triangle, n noise. */
var SM={"flag":[["n",500,2400,0,120,0.24]],"flame":[["n",4000,2500,0,35,0.28],["n",3500,2000,45,30,0.2]],"trophy":[["s",523,523,0,55,0.38],["s",784,784,50,95,0.38]],"target":[["s",620,330,0,70,0.5]],"crown":[["s",523,523,0,55,0.38],["s",784,784,50,95,0.38]],"ghost":[["s",620,940,0,80,0.28],["s",940,520,80,80,0.28]],"coin":[["q",988,988,0,60,0.2],["q",1319,1319,55,130,0.2]],"bolt":[["q",1250,180,0,65,0.24]],"car":[["w",110,390,0,150,0.22]],"bike":[["w",110,390,0,150,0.22]],"rocket":[["w",110,390,0,150,0.22]],"calendar":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"chart":[["s",620,330,0,70,0.5]],"dice":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"moon":[["t",1046,1046,0,70,0.3],["t",1568,1568,45,110,0.26]],"sun":[["t",1046,1046,0,70,0.3],["t",1568,1568,45,110,0.26]],"gear":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"wrench":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"lock":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"key":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"home":[["s",620,330,0,70,0.5]],"phone":[["q",1046,1046,0,45,0.18],["q",1046,1046,70,45,0.18]],"sound":[["s",620,330,0,70,0.5]],"check":[["s",523,523,0,55,0.38],["s",784,784,50,95,0.38]],"x":[["q",165,105,0,115,0.26]],"warn":[["q",165,105,0,115,0.26]],"star":[["t",1046,1046,0,70,0.3],["t",1568,1568,45,110,0.26]],"heart":[["s",150,55,0,120,0.8]],"vs":[["s",150,55,0,120,0.8]],"clip":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"book":[["n",500,2400,0,120,0.24]],"checker":[["n",500,2400,0,120,0.24]],"gorilla":[["s",150,55,0,120,0.8],["s",150,55,110,120,0.8]],"banana":[["s",620,330,0,70,0.5]],"wave":[["n",1400,300,0,150,0.28]],"shield":[["s",620,330,0,70,0.5]],"map":[["n",500,2400,0,120,0.24]],"music":[["t",1046,1046,0,70,0.3],["t",1568,1568,45,110,0.26]],"camera":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"game":[["s",620,330,0,70,0.5]],"bag":[["s",620,330,0,70,0.5]],"eye":[["s",620,330,0,70,0.5]],"hand":[["s",150,55,0,120,0.8]],"spark":[["t",1046,1046,0,70,0.3],["t",1568,1568,45,110,0.26]],"wheel":[["n",500,2400,0,120,0.24]],"ladder":[["n",3000,800,0,30,0.32],["q",170,110,0,40,0.38]],"scales":[["s",620,330,0,70,0.5]],"horse":[["s",150,55,0,120,0.8]],"magnet":[["q",1250,180,0,65,0.24]],"slot":[["q",988,988,0,60,0.2],["q",1319,1319,55,130,0.2]],"turtle":[["s",620,330,0,70,0.5]],"skyline":[["t",1046,1046,0,70,0.3],["t",1568,1568,45,110,0.26]]};
var AC=null,NB=null;
function spMuted(){try{return JSON.parse(localStorage.getItem("spoolclub_muted")||"false")===true;}catch(e){return false;}}
function spCtx(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}if(AC.state==="suspended")AC.resume();return AC;}
function spEv(ctx,out,ev,t0){var kind=ev[0],f0=ev[1],f1=ev[2],at=t0+ev[3]/1000,dur=ev[4]/1000,g=ev[5];var gn=ctx.createGain();gn.gain.setValueAtTime(0.0001,at);gn.gain.exponentialRampToValueAtTime(Math.max(g,0.0002),at+0.006);gn.gain.exponentialRampToValueAtTime(0.0001,at+dur);gn.connect(out);if(kind==="n"){if(!NB){NB=ctx.createBuffer(1,ctx.sampleRate*0.5,ctx.sampleRate);var d=NB.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;}var src=ctx.createBufferSource();src.buffer=NB;var bp=ctx.createBiquadFilter();bp.type="bandpass";bp.Q.value=0.9;bp.frequency.setValueAtTime(f0,at);bp.frequency.exponentialRampToValueAtTime(Math.max(f1,40),at+dur);src.connect(bp);bp.connect(gn);src.start(at);src.stop(at+dur+0.02);}else{var o=ctx.createOscillator();o.type=kind==="s"?"sine":kind==="q"?"square":kind==="w"?"sawtooth":"triangle";o.frequency.setValueAtTime(f0,at);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),at+dur);o.connect(gn);o.start(at);o.stop(at+dur+0.02);}}
function sound(name){if(spMuted())return 0;var seq=SM[name];if(!seq)return 0;var ctx=spCtx();if(!ctx)return 0;var out=ctx.createGain();out.gain.value=0.5;out.connect(ctx.destination);var t0=ctx.currentTime+0.01;for(var i=0;i<seq.length;i++)spEv(ctx,out,seq[i],t0);return 1;}
document.addEventListener("pointerdown",function(e){var t=e.target;if(!t||!t.closest)return;var ic=t.closest(".sp-ic");if(!ic)return;if(!t.closest("button,a,[role=button]"))return;var cn=ic.className&&(ic.className.baseVal||ic.className);var mm=/sp-ic-([a-z]+)/.exec(cn||"");if(mm){sound(mm[1]);burst(ic,mm[1]);fx7(ic,mm[1]);}},{passive:true});
window.SpoolIcons={svg:svg,html:html,clean:clean,paths:P,play:play,sound:sound,owner:"Queston Safety Systems LLC"};
})();
