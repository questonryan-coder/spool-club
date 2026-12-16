// SPOOL CLUB brand law (owner Dec 15 + Dec 16 concept): BOTH O's are turbos, everywhere.
// v4053 owner target: O letters are ACTUAL detailed turbochargers (volute/outlet/inlet/wheel).
// One shared mark: DOM inline SVG + canvas draw, same geometry/colors. Exactly 2 turbos/logo.
(function(){
"use strict";
function turboSVG(cls){
 /* v4053 ACTUAL turbocharger O: volute snail housing, tangential
    outlet pipe + flange, inlet bell, 9-blade compressor wheel,
    housing bolts, hex hub nut. Thick outlines = readable small. */
 return '<svg class="'+(cls||"to")+'" viewBox="0 0 120 100" aria-hidden="true" focusable="false"><path d="M64 34 L102 10 L114 28 L80 48 Z" fill="#aebdd2" stroke="#141c2a" stroke-width="4" stroke-linejoin="round"/><path d="M70 32 L102 14" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/><ellipse cx="108" cy="19" rx="9" ry="12" transform="rotate(38 108 19)" fill="#39465c" stroke="#e8eef6" stroke-width="3.5"/><ellipse cx="108" cy="19" rx="4.5" ry="7.5" transform="rotate(38 108 19)" fill="#05080e"/><circle cx="47" cy="56" r="41" fill="#8fa2ba" stroke="#141c2a" stroke-width="5"/><path d="M47 15 A41 41 0 1 1 12 78 A34 34 0 1 0 47 22" fill="none" stroke="#e8eef6" stroke-width="5" opacity=".75"/><path d="M14 40 A36 36 0 0 1 58 21" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".9"/><circle cx="81.7" cy="67.3" r="3.4" fill="#2b3648" stroke="#e8eef6" stroke-width="1.6"/><circle cx="54.6" cy="91.7" r="3.4" fill="#2b3648" stroke="#e8eef6" stroke-width="1.6"/><circle cx="19.9" cy="80.4" r="3.4" fill="#2b3648" stroke="#e8eef6" stroke-width="1.6"/><circle cx="12.3" cy="44.7" r="3.4" fill="#2b3648" stroke="#e8eef6" stroke-width="1.6"/><circle cx="39.4" cy="20.3" r="3.4" fill="#2b3648" stroke="#e8eef6" stroke-width="1.6"/><circle cx="74.1" cy="31.6" r="3.4" fill="#2b3648" stroke="#e8eef6" stroke-width="1.6"/><circle cx="47" cy="56" r="31" fill="#5b6c84" stroke="#141c2a" stroke-width="4"/><circle cx="47" cy="56" r="27" fill="#0a101c" stroke="#dbe7f5" stroke-width="3"/><path d="M47.0 49.0 Q54.9 32.3 61.4 41.4 Q51.2 49.1 47.0 49.0 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M51.5 50.6 Q68.3 42.9 67.4 54.1 Q54.6 53.4 51.5 50.6 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M53.9 54.8 Q71.7 59.6 63.9 67.7 Q54.5 59.0 53.9 54.8 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M53.1 59.5 Q63.6 74.7 52.4 75.8 Q50.8 63.1 53.1 59.5 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M49.4 62.6 Q47.7 81.0 38.4 74.6 Q45.4 63.9 49.4 62.6 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M44.6 62.6 Q31.5 75.6 28.5 64.8 Q40.7 61.0 44.6 62.6 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M40.9 59.5 Q22.5 61.1 27.2 50.8 Q39.0 55.8 40.9 59.5 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M40.1 54.8 Q25.0 44.1 35.2 39.3 Q41.0 50.7 40.1 54.8 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><path d="M42.5 50.6 Q37.8 32.8 48.7 35.6 Q45.8 48.0 42.5 50.6 Z" fill="#dbe7f5" stroke="#22304a" stroke-width="2.2"/><circle cx="47" cy="56" r="10" fill="#c9d4e2" stroke="#141c2a" stroke-width="3"/><path d="M47 49 L53 52.5 L53 59.5 L47 63 L41 59.5 L41 52.5 Z" fill="#ff2ea6" stroke="#141c2a" stroke-width="2.4"/><circle cx="47" cy="56" r="2.6" fill="#141c2a"/></svg>';
}
function html(cls){ /* SP + turbo + turbo + L CLUB, screen-reader name kept */
 return '<span class="spool-logo" role="img" aria-label="Spool Club"><span class="logo-sp">SP</span>'+turboSVG(cls)+turboSVG(cls)+'<span class="logo-sp">L</span> <span class="logo-club">CLUB</span></span>';
}
function turbo(ctx,cx,cy,r){
 /* v4053 canvas twin of the SVG turbo: outlet, volute, inlet, wheel */
 ctx.save(); var u=r/41, ox=cx-47*u, oy=cy-56*u;
 function P(x,y){return [ox+x*u,oy+y*u];}
 function poly(pts,fill,stroke,lw){ctx.beginPath();pts.forEach(function(p,i){var q=P(p[0],p[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.lineWidth=Math.max(1,lw*u);ctx.strokeStyle=stroke;ctx.stroke();}}
 function circ(x,y,rr,fill,stroke,lw){var q=P(x,y);ctx.beginPath();ctx.arc(q[0],q[1],rr*u,0,7);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.lineWidth=Math.max(.8,lw*u);ctx.strokeStyle=stroke;ctx.stroke();}}
 poly([[64,34],[102,10],[114,28],[80,48]],"#aebdd2","#141c2a",4);
 ctx.save();var f=P(108,19);ctx.translate(f[0],f[1]);ctx.rotate(0.66);
 ctx.beginPath();ctx.ellipse(0,0,9*u,12*u,0,0,7);ctx.fillStyle="#39465c";ctx.fill();ctx.lineWidth=Math.max(1,3.5*u);ctx.strokeStyle="#e8eef6";ctx.stroke();
 ctx.beginPath();ctx.ellipse(0,0,4.5*u,7.5*u,0,0,7);ctx.fillStyle="#05080e";ctx.fill();ctx.restore();
 circ(47,56,41,"#8fa2ba","#141c2a",5);
 ctx.beginPath();var h=P(47,56);ctx.arc(h[0],h[1],36*u,Math.PI*1.05,Math.PI*1.55);
 ctx.lineWidth=Math.max(1,5*u);ctx.strokeStyle="rgba(255,255,255,.9)";ctx.stroke();
 for(var b=0;b<6;b++){var ba=(b*60+18)*Math.PI/180;circ(47+Math.cos(ba)*36.5,56+Math.sin(ba)*36.5,3.4,"#2b3648","#e8eef6",1.6);}
 circ(47,56,31,"#5b6c84","#141c2a",4);
 circ(47,56,27,"#0a101c","#dbe7f5",3);
 ctx.fillStyle="#dbe7f5";ctx.strokeStyle="#22304a";ctx.lineWidth=Math.max(.7,2.2*u);
 for(var i=0;i<9;i++){var a=i*2*Math.PI/9-Math.PI/2;
  var p1=P(47+Math.cos(a)*7,56+Math.sin(a)*7),p2=P(47+Math.cos(a+.32)*25,56+Math.sin(a+.32)*25),
      p3=P(47+Math.cos(a+.78)*20.5,56+Math.sin(a+.78)*20.5),p4=P(47+Math.cos(a+.55)*8,56+Math.sin(a+.55)*8);
  ctx.beginPath();ctx.moveTo(p1[0],p1[1]);ctx.quadraticCurveTo(p2[0],p2[1],p3[0],p3[1]);
  ctx.quadraticCurveTo(p4[0],p4[1],p1[0],p1[1]);ctx.closePath();ctx.fill();ctx.stroke();}
 circ(47,56,10,"#c9d4e2","#141c2a",3);
 poly([[47,49],[53,52.5],[53,59.5],[47,63],[41,59.5],[41,52.5]],"#ff2ea6","#141c2a",2.4);
 circ(47,56,2.6,"#141c2a",null,0);
 ctx.restore();
}
function measure(ctx,px,club){
 ctx.font="italic 900 "+px+"px system-ui,sans-serif";
 return ctx.measureText("SP").width+px*0.94*2+ctx.measureText(club===false?"L":"L CLUB").width;
}
function chrome(ctx,baseline,px,orange){
 var gr=ctx.createLinearGradient(0,baseline-px,0,baseline);
 if(orange){ gr.addColorStop(0,"#ff7ad9"); gr.addColorStop(.45,"#ff2ea6"); gr.addColorStop(1,"#c4007a"); } /* v4053 CLUB pink graffiti, not orange */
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
 var w=measure(ctx,px,opts.club), x=cx-w/2, d=px*0.94;
 if(opts.slashes&&px>=20){ slashes(ctx,x-px*0.18,baseline,px,true); slashes(ctx,x+w+px*0.18,baseline,px,false); }
 ctx.fillStyle=opts.sp||chrome(ctx,baseline,px,false); ctx.fillText("SP",x,baseline); x+=ctx.measureText("SP").width;
 turbo(ctx,x+d*0.40,baseline-px*0.36,px*0.39); x+=d;
 turbo(ctx,x+d*0.40,baseline-px*0.36,px*0.39); x+=d;
 ctx.fillStyle=opts.sp||chrome(ctx,baseline,px,false); ctx.fillText("L",x,baseline); x+=ctx.measureText("L").width;
 if(opts.club!==false){ ctx.fillStyle=opts.clubCol||chrome(ctx,baseline,px,true); ctx.fillText(" CLUB",x,baseline); }
 if(px>=18){ ctx.fillStyle="#ffd23f"; [[cx-w/2-px*.28,baseline-px*.82],[cx+w/2+px*.22,baseline-px*.30]].forEach(function(q){ var r=px*.13; ctx.beginPath(); for(var i=0;i<8;i++){ var a=i*Math.PI/4, rr=i%2?r*.34:r; var vx=q[0]+Math.cos(a)*rr, vy=q[1]+Math.sin(a)*rr; i?ctx.lineTo(vx,vy):ctx.moveTo(vx,vy);} ctx.closePath(); ctx.fill(); }); } /* v4053 yellow sparkles */
 ctx.restore(); return w;
}
window.SpoolLogo={turboSVG:turboSVG,html:html,turbo:turbo,measure:measure,draw:draw,version:4005};
})();
