/* Spool Club original brand icons — artwork created for Spool Club, owned by Queston Safety Systems LLC.
   No emoji glyphs, no third-party icon font/art. Runtime replaces legacy emoji in DOM/canvas/title/attrs. */
(function(){
"use strict";
var P={
flag:"M5 3v26M7 4h19l-4 5 4 5H7zM11 4v5h5V4h5v5h5M11 9h5v5h-5z",
flame:"M16 2c2 7-7 9-7 17a8 8 0 0 0 16 0c0-5-3-7-5-11-1 3-3 4-4 4 1-4 1-7 0-10z",
trophy:"M8 4h16v6a8 8 0 0 1-16 0zM8 6H3a6 6 0 0 0 6 6M24 6h5a6 6 0 0 1-6 6M16 18v6M9 28h14M12 24h8",
target:"M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26M16 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
crown:"M3 25l-1-15 8 6 6-11 6 11 8-6-1 15zM4 28h24",
ghost:"M7 28V15a9 9 0 0 1 18 0v13l-4-4-5 4-5-4zM12 15h.1M20 15h.1",
coin:"M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26M16 8a8 8 0 1 0 0 16 8 8 0 0 0 0-16M16 11v10M13 14h6M13 19h6",
bolt:"M18 2L6 18h8l-2 12L25 13h-9z",
car:"M3 21l4-8h13l6 5h3v6h-4M3 24h4M13 24h7M24 24h5M8 27a3 3 0 1 0 0-6 3 3 0 0 0 0 6M23 27a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
bike:"M7 25a6 6 0 1 0 0-12 6 6 0 0 0 0 12M25 25a6 6 0 1 0 0-12 6 6 0 0 0 0 12M7 19l7-9h6l5 9M14 10l4 9",
rocket:"M16 2c6 5 8 12 6 20l-6-4-6 4C8 14 10 7 16 2zM16 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M10 22l-4 7 6-3M22 22l4 7-6-3",
calendar:"M5 6h22v22H5zM5 12h22M10 3v6M22 3v6M9 17h4M15 17h4M21 17h2M9 22h4M15 22h4",
chart:"M4 28V4M4 28h25M8 22l6-7 5 4 8-11M21 8h6v6",
dice:"M5 5h22v22H5zM11 11h.1M21 11h.1M16 16h.1M11 21h.1M21 21h.1",
moon:"M23 25A13 13 0 1 1 9 4a10 10 0 0 0 14 21z",
sun:"M16 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 2v4M16 26v4M2 16h4M26 16h4M6 6l3 3M23 23l3 3M26 6l-3 3M9 23l-3 3",
gear:"M16 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12M16 2v6M16 24v6M2 16h6M24 16h6M6 6l4 4M22 22l4 4M26 6l-4 4M10 22l-4 4",
wrench:"M21 4a8 8 0 0 0-8 10L4 23l5 5 9-9a8 8 0 0 0 10-8l-6 6-5-2-2-5z",
lock:"M8 14V9a8 8 0 0 1 16 0v5M6 14h20v15H6zM16 19v5",
key:"M20 5a8 8 0 1 0 5 13L29 14l-4-4-3 3-4-4 3-3zM9 23l-5 5",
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
gorilla:"M9 28V15a7 7 0 0 1 14 0v13M5 20a5 5 0 0 1 4-5M27 20a5 5 0 0 0-4-5M12 16h.1M20 16h.1M13 22h6",
banana:"M6 4c1 14 9 21 22 22C18 29 5 20 4 7zM6 4l3-2",
wave:"M2 12c5-6 9 6 14 0s9 6 14 0M2 21c5-6 9 6 14 0s9 6 14 0",
shield:"M16 2l12 5v10c0 8-5 12-12 15C9 29 4 25 4 17V7zM11 16l4 4 7-8",
map:"M4 6l8-3 8 3 8-3v23l-8 3-8-3-8 3zM12 3v23M20 6v23",
music:"M12 24V6l16-3v17M12 24a5 5 0 1 1-5-5 5 5 0 0 1 5 5M28 20a5 5 0 1 1-5-5 5 5 0 0 1 5 5",
camera:"M4 9h5l3-4h8l3 4h5v19H4zM16 13a6 6 0 1 0 0 12 6 6 0 0 0 0-12",
game:"M8 10h16a8 8 0 0 1 6 13l-3 3-6-4H11l-6 4-3-3a8 8 0 0 1 6-13zM10 16v6M7 19h6M22 16h.1M25 20h.1",
bag:"M7 10h18l2 19H5zM11 10a5 5 0 0 1 10 0",
eye:"M2 16s6-10 14-10 14 10 14 10-6 10-14 10S2 16 2 16zM16 11a5 5 0 1 0 0 10 5 5 0 0 0 0-10",
hand:"M10 28V12a3 3 0 0 1 6 0V7a3 3 0 0 1 6 0v9a9 9 0 0 1-9 12z",
spark:"M16 2l2 11 11 3-11 3-2 11-2-11L3 16l11-3z"
};
var G={
flag:"🏁🚦🏟🛣",flame:"🔥💨♨💥🌋",trophy:"🏆🏅🥇🥈🎗",target:"🎯🧭📍🔍",crown:"👑",ghost:"👻💀",coin:"🪙💰💲🎟",bolt:"⚡🔱",car:"🚗🏎🛻🚕",bike:"🏍🚲",rocket:"🚀🛸",calendar:"📅🗓📆🕐🕰",chart:"📈📉📊🔢",dice:"🎲🃏🎱",moon:"🌙🌃🌌😴",sun:"☀🌅🌤🌈",gear:"⚙🎛🎚",wrench:"🔧🧰🧪",lock:"🔒🔐🛂",key:"🔑",home:"🏠🏚🏫🏰",phone:"📱📲📴📺",sound:"🔊🔇🎧📣",check:"✅✓👍",x:"❌✕🛑➖",warn:"⚠🚧",star:"★🌟✨",heart:"❤🩷💘💔",vs:"🆚⚔🗡🥊",clip:"📋🧾📝📜",book:"📖🎓",checker:"🟦🔺🟢⚪🔴",gorilla:"🦍",banana:"🍌",wave:"🌊🧊",shield:"🛡♿",map:"🗺🌐",music:"🎵♪🎭",camera:"📸🎞",game:"🕹🎮",bag:"🛍",eye:"👀🕶",hand:"✋🤝👥",spark:"🎨🎉🪩🔮🧠💡"
};
var M={};Object.keys(G).forEach(function(k){Array.from(G[k]).forEach(function(e){M[e]=k;});});
var RE=/(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*|[\u2600-\u27BF]\uFE0F?|[\u{1F1E6}-\u{1F1FF}]{2})/gu;
function cat(s){var a=Array.from(s);for(var i=0;i<a.length;i++)if(M[a[i]])return M[a[i]];return null; /* v7149 owner: that symbol never wanted anywhere — unmapped glyphs render nothing, never a substitute symbol */}
function svg(name){if(!P[name])return "";return '<svg class="sp-ic sp-ic-'+name+'" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="'+P[name]+'"/></svg>';}
function html(s){return String(s).replace(RE,function(m){var c=cat(m);return c?svg(c):"";});}
function clean(s){return String(s).replace(RE,"").replace(/\s{2,}/g," ").trim();}
var css=document.createElement("style");css.textContent=".sp-ic{width:1.15em;height:1.15em;display:inline-block;vertical-align:-.22em;margin:0 .08em;fill:none;stroke:#ffd23f;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px rgba(255,46,166,.75)) drop-shadow(0 1px 0 #37c8ff)}.sp-ic-flame,.sp-ic-heart{stroke:#ff2ea6}.sp-ic-wave,.sp-ic-eye{stroke:#37c8ff}.sp-ic-flag,.sp-ic-checker{stroke:#fff}.sp-ic-coin,.sp-ic-crown,.sp-ic-trophy{stroke:#ffd23f}";(document.head||document.documentElement).appendChild(css);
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
window.SpoolIcons={svg:svg,html:html,clean:clean,paths:P,owner:"Queston Safety Systems LLC"};
})();
