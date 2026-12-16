// SPOOL CLUB logo law (owner Dec 15): BOTH O's are turbos, everywhere.
// One shared mark: DOM inline SVG + canvas draw, same geometry/colors.
(function(){
"use strict";
function turboSVG(cls){
 var blades="";
 for(var i=0;i<6;i++) blades+='<path d="M50 50 L50 24 Q62 30 64 42 Z" fill="#ff7a1a" transform="rotate('+(i*60)+' 50 50)"/>';
 return '<svg class="'+(cls||"to")+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+
  '<circle cx="50" cy="50" r="46" fill="#141a26" stroke="#d7dee9" stroke-width="9"/>'+
  '<circle cx="50" cy="50" r="34" fill="#0a0e16" stroke="#5b6b82" stroke-width="3"/>'+blades+
  '<circle cx="50" cy="50" r="11" fill="#d7dee9" stroke="#ff7a1a" stroke-width="4"/></svg>';
}
function html(cls){ /* SP + turbo + turbo + L CLUB, screen-reader name kept */
 return '<span role="img" aria-label="Spool Club">SP'+turboSVG(cls)+turboSVG(cls)+'L <span class="logo-club">CLUB</span></span>';
}
function turbo(ctx,cx,cy,r){
 ctx.save();
 ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.fillStyle="#141a26"; ctx.fill();
 ctx.lineWidth=Math.max(1.4,r*0.20); ctx.strokeStyle="#d7dee9"; ctx.stroke();
 ctx.beginPath(); ctx.arc(cx,cy,r*0.74,0,7); ctx.fillStyle="#0a0e16"; ctx.fill();
 ctx.lineWidth=Math.max(0.8,r*0.07); ctx.strokeStyle="#5b6b82"; ctx.stroke();
 ctx.fillStyle="#ff7a1a";
 for(var i=0;i<6;i++){ var a=i*Math.PI/3;
  ctx.beginPath(); ctx.moveTo(cx,cy);
  ctx.lineTo(cx+Math.cos(a)*r*0.58,cy+Math.sin(a)*r*0.58);
  ctx.quadraticCurveTo(cx+Math.cos(a+0.55)*r*0.62,cy+Math.sin(a+0.55)*r*0.62,
                       cx+Math.cos(a+0.85)*r*0.34,cy+Math.sin(a+0.85)*r*0.34);
  ctx.closePath(); ctx.fill(); }
 ctx.beginPath(); ctx.arc(cx,cy,r*0.24,0,7); ctx.fillStyle="#d7dee9"; ctx.fill();
 ctx.lineWidth=Math.max(0.8,r*0.09); ctx.strokeStyle="#ff7a1a"; ctx.stroke();
 ctx.restore();
}
function measure(ctx,px,club){
 ctx.font="italic 900 "+px+"px system-ui,sans-serif";
 return ctx.measureText("SP").width+px*0.78*2+ctx.measureText(club===false?"L":"L CLUB").width;
}
function draw(ctx,cx,baseline,px,opts){ /* both O turbos, centered on cx */
 opts=opts||{};
 ctx.save(); ctx.font="italic 900 "+px+"px system-ui,sans-serif"; ctx.textAlign="left";
 var w=measure(ctx,px,opts.club), x=cx-w/2, d=px*0.78;
 ctx.fillStyle=opts.sp||"#eef3fb"; ctx.fillText("SP",x,baseline); x+=ctx.measureText("SP").width;
 turbo(ctx,x+d/2,baseline-px*0.36,d/2); x+=d;
 turbo(ctx,x+d/2,baseline-px*0.36,d/2); x+=d;
 ctx.fillStyle=opts.sp||"#eef3fb"; ctx.fillText("L",x,baseline); x+=ctx.measureText("L").width;
 if(opts.club!==false){ ctx.fillStyle=opts.clubCol||"#ff7a1a"; ctx.fillText(" CLUB",x,baseline); }
 ctx.restore(); return w;
}
window.SpoolLogo={turboSVG:turboSVG,html:html,turbo:turbo,measure:measure,draw:draw,version:211};
})();
