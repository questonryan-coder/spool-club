// SPOOL CLUB brand law (owner Dec 15 + Dec 16 concept): BOTH O's are turbos, everywhere.
// Concept style: silver-chrome SP+L, orange CLUB, italic arcade, orange-blade turbos.
// One shared mark: DOM inline SVG + canvas draw, same geometry/colors. Exactly 2 turbos/logo.
(function(){
"use strict";
function turboSVG(cls){
 var blades="";
 for(var i=0;i<6;i++) blades+='<path d="M50 50 L50 22 Q64 29 66 43 Z" fill="#ff7a1a" transform="rotate('+(i*60)+' 50 50)"/>';
 return '<svg class="'+(cls||"to")+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+
  '<circle cx="50" cy="50" r="47" fill="#10151f" stroke="#e8eef6" stroke-width="8"/>'+
  '<path d="M18 34 A40 40 0 0 1 62 12" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".85"/>'+
  '<circle cx="50" cy="50" r="35" fill="#05080e" stroke="#8b98ab" stroke-width="3"/>'+blades+
  '<circle cx="50" cy="50" r="11" fill="#e8eef6" stroke="#ff7a1a" stroke-width="4"/></svg>';
}
function html(cls){ /* SP + turbo + turbo + L CLUB, screen-reader name kept */
 return '<span class="spool-logo" role="img" aria-label="Spool Club"><span class="logo-sp">SP</span>'+turboSVG(cls)+turboSVG(cls)+'<span class="logo-sp">L</span> <span class="logo-club">CLUB</span></span>';
}
function turbo(ctx,cx,cy,r){
 ctx.save();
 ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.fillStyle="#10151f"; ctx.fill();
 ctx.lineWidth=Math.max(1.4,r*0.17); ctx.strokeStyle="#e8eef6"; ctx.stroke();
 ctx.beginPath(); ctx.arc(cx,cy,r*0.86,Math.PI*1.05,Math.PI*1.55);
 ctx.lineWidth=Math.max(1,r*0.11); ctx.strokeStyle="rgba(255,255,255,.9)"; ctx.stroke();
 ctx.beginPath(); ctx.arc(cx,cy,r*0.74,0,7); ctx.fillStyle="#05080e"; ctx.fill();
 ctx.lineWidth=Math.max(0.8,r*0.07); ctx.strokeStyle="#8b98ab"; ctx.stroke();
 ctx.fillStyle="#ff7a1a";
 for(var i=0;i<6;i++){ var a=i*Math.PI/3-Math.PI/2;
  ctx.beginPath(); ctx.moveTo(cx,cy);
  ctx.lineTo(cx+Math.cos(a)*r*0.60,cy+Math.sin(a)*r*0.60);
  ctx.quadraticCurveTo(cx+Math.cos(a+0.55)*r*0.64,cy+Math.sin(a+0.55)*r*0.64,
                       cx+Math.cos(a+0.85)*r*0.34,cy+Math.sin(a+0.85)*r*0.34);
  ctx.closePath(); ctx.fill(); }
 ctx.beginPath(); ctx.arc(cx,cy,r*0.24,0,7); ctx.fillStyle="#e8eef6"; ctx.fill();
 ctx.lineWidth=Math.max(0.8,r*0.09); ctx.strokeStyle="#ff7a1a"; ctx.stroke();
 ctx.restore();
}
function measure(ctx,px,club){
 ctx.font="italic 900 "+px+"px system-ui,sans-serif";
 return ctx.measureText("SP").width+px*0.78*2+ctx.measureText(club===false?"L":"L CLUB").width;
}
function chrome(ctx,baseline,px,orange){
 var gr=ctx.createLinearGradient(0,baseline-px,0,baseline);
 if(orange){ gr.addColorStop(0,"#ffc46b"); gr.addColorStop(.45,"#ff7a1a"); gr.addColorStop(1,"#d94f00"); }
 else{ gr.addColorStop(0,"#ffffff"); gr.addColorStop(.42,"#c9d4e2"); gr.addColorStop(.58,"#7e8da1"); gr.addColorStop(1,"#eef3fb"); }
 return gr;
}
function slashes(ctx,x,baseline,px,flip){ /* concept speed slashes */
 ctx.save(); ctx.lineCap="round";
 for(var i=0;i<3;i++){ var dx=(flip?-1:1)*(i*px*0.16), dy=i*px*0.13;
  ctx.strokeStyle=i%2?"rgba(255,122,26,.9)":"rgba(232,238,246,.85)";
  ctx.lineWidth=Math.max(1.2,px*0.045);
  ctx.beginPath(); ctx.moveTo(x+dx,baseline-px*0.72+dy);
  ctx.lineTo(x+dx+(flip?-1:1)*px*0.34,baseline-px*0.98+dy); ctx.stroke(); }
 ctx.restore();
}
function draw(ctx,cx,baseline,px,opts){ /* both O turbos, centered on cx */
 opts=opts||{};
 ctx.save(); ctx.font="italic 900 "+px+"px system-ui,sans-serif"; ctx.textAlign="left";
 var w=measure(ctx,px,opts.club), x=cx-w/2, d=px*0.78;
 if(opts.slashes&&px>=20){ slashes(ctx,x-px*0.18,baseline,px,true); slashes(ctx,x+w+px*0.18,baseline,px,false); }
 ctx.fillStyle=opts.sp||chrome(ctx,baseline,px,false); ctx.fillText("SP",x,baseline); x+=ctx.measureText("SP").width;
 turbo(ctx,x+d/2,baseline-px*0.36,d/2); x+=d;
 turbo(ctx,x+d/2,baseline-px*0.36,d/2); x+=d;
 ctx.fillStyle=opts.sp||chrome(ctx,baseline,px,false); ctx.fillText("L",x,baseline); x+=ctx.measureText("L").width;
 if(opts.club!==false){ ctx.fillStyle=opts.clubCol||chrome(ctx,baseline,px,true); ctx.fillText(" CLUB",x,baseline); }
 ctx.restore(); return w;
}
window.SpoolLogo={turboSVG:turboSVG,html:html,turbo:turbo,measure:measure,draw:draw,version:231};
})();
