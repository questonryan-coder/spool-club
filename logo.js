// SPOOL CLUB brand law (owner Dec 16, 2026): art/logo-primary-alpha.webp is
// the ONLY way the logo is displayed. No text/SVG/canvas recreation, no
// alternate wordmark, no blend mode or filter altering it. Every DOM and
// canvas logo surface renders this exact asset; derived icon/OG/store files
// are regenerated from it unchanged (composited only where a format needs
// an opaque background).
(function(){
"use strict";
var SRC="art/logo-primary-alpha-1120.webp"; /* LOAD TRIM (Dec 29): one-hop 1120w derivative of the master — every logo.js surface draws at <=~700 device px, where the derivative is identical; the 4MB master still ships for the splash/hero srcsets. */
var RATIO=1520/2944; /* v9874: native asset aspect (femto-4K master 2944x1520), never stretched */
var img=null, ready=false;
try{
 img=new Image();
 img.onload=function(){ready=true;};
 /* LOAD TRIM: the canvas logo preload waits for the first gesture; draw() already guards on ready. */
 if(window.__lt&&window.__lt.onWarm) window.__lt.onWarm(function(){ img.src=SRC; }); else img.src=SRC;
}catch(e){}
function html(cls){
 /* cls kept for call-site compatibility; sizing is by height so the
    full lockup (incl. ARCADE DRAG RACING) stays intact and legible. */
 return '<img class="spool-logo-img'+(cls?" "+cls:"")+'" src="'+SRC+'" alt="Spool Club" '+
  'style="display:inline-block;height:3.2em;width:auto;max-width:100%;object-fit:contain;vertical-align:middle">';
}
function measure(ctx,px,club){
 /* Width the primary lockup occupies at a given legacy text size.
    club===false call sites wanted a compact mark; the lockup is never
    cropped, so they get the same full logo at a smaller width. */
 return px*3.56; /* height = 1.9*px: fits barrier/gantry/finish signs */
}
function draw(ctx,cx,baseline,px,opts){
 opts=opts||{};
 var w=opts.width||measure(ctx,px,opts.club), h=w*RATIO;
 if(img&&ready){
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  try{ctx.imageSmoothingQuality="high";}catch(e){}
  /* baseline = bottom of the lockup, matching legacy text call sites */
  ctx.drawImage(img,cx-w/2,baseline-h,w,h);
  ctx.restore();
 }
 return w;
}
window.SpoolLogo={html:html,measure:measure,draw:draw,src:SRC,version:9874};
})();
