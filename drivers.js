/* DRIVER PILOT — v9947 (owner GO Dec 25, 2026 11:25 MST: "Start the
   driver pilot now", after the itch cover showed every cockpit empty).
   Spec: marketing/driver-pilot-spec-2026-12-25.md (LOCKED). This file is
   the pilot implementation: the seat register (DATA), the VAL-11/VAL-12
   gate, and the shipped draw path used by wheels.js drawCar (parked +
   chassis-transform branches) and by the Showroom overlay.

   Geometry law (from the spec):
   - All seat geometry is in FULL-SPRITE fractions, the same space as
     SpoolWheels.DATA wheel tuples and SPRITE_BOX: x = fraction of the
     sprite's width, y = fraction of its height, y pointing DOWN.
   - DRIVER_PILOT_V1 (art/driver/driver-pilot-v1.png): 1024x1024,
     pelvis pivot at canvas (0.50, 1.00), figure crown at canvas y 0.04
     -> normHeight 0.96. driverScale is the drawn canvas height in
     sprite-height fractions; the figure's crown lands at
     seatY - 0.96*driverScale (VAL-12's formula).
   - The canvas is square in PIXELS: its width in sprite-x fractions is
     driverScale * (spriteHeight / spriteWidth).
   - The driver is drawn OVER the body sprite but clipped to cabinClip
     (traced INSIDE the glass / cage opening), so only the part of the
     figure the opening reveals is ever visible — the frame stays crisp
     over the driver's shoulders. Windowed cars draw at driverAlpha in
     the locked band [0.35..0.75].
   - cockpitMode "none" (opaque glass or a baked-in driver) NEVER gets
     an added figure. Zero double-driver tolerance.

   PILOT SET (Step 3 authoring, measured on the shipped art Dec 25):
   - gto288 Gruppo #5 — windowed (painted interior, pale glass)
   - f40 Addio #6 — windowed (painted interior, green tint)
   - alpina Boost Dial #48 — windowed candidate (clear glass, pale
     interior visible; its v9941 sprite rebuild cured the ghosting the
     spec waited on)
   - dunereins — open chariot, SINGLE wheel tuple: exercises Amendment 1
     (aft bound from the measured bodyBounds register field)
   - biturbo Twinheart #1 — none (opaque black glass), the control row:
     proves a none car renders with NO added driver.
   Authoring is painted-cabin fitted per the spec's picker rules (pin on
   the painted seat pan, helmet under the painted roof line); the side
   art's interiors are painted at their own scale, so driverScale is a
   per-car fit, exactly like SCALE_TRIM is for body proportions. */
(function(){
"use strict";
var NORM_H=0.96;                    /* DRIVER_PILOT_V1 figure span, canvas fractions */
var ALPHA_MIN=0.35, ALPHA_MAX=0.75; /* VAL-12 locked band (spec + code, Dec 25 00:14) */
var SRC="art/driver/driver-pilot-v1.png";

var SEATS={
 gto288:{cockpitMode:"windowed",seatX:0.472,seatY:0.474,driverScale:0.208,roofYAtSeat:0.262,driverAlpha:0.62,
  cabinClip:[[0.424,0.282],[0.485,0.266],[0.560,0.276],[0.578,0.330],[0.572,0.455],[0.500,0.466],[0.436,0.460]]},
 f40:{cockpitMode:"windowed",seatX:0.458,seatY:0.340,driverScale:0.229,roofYAtSeat:0.108,driverAlpha:0.50,
  cabinClip:[[0.408,0.128],[0.470,0.112],[0.545,0.135],[0.568,0.220],[0.556,0.326],[0.470,0.332],[0.414,0.300]]},
 alpina:{cockpitMode:"windowed",seatX:0.505,seatY:0.318,driverScale:0.271,roofYAtSeat:0.048,driverAlpha:0.70,
  cabinClip:[[0.478,0.065],[0.550,0.052],[0.625,0.100],[0.615,0.300],[0.500,0.308],[0.482,0.200]]},
 dunereins:{cockpitMode:"open",seatX:0.562,seatY:0.478,driverScale:0.435,roofYAtSeat:null,
  bodyBounds:{aftX:0.001,foreX:0.999}, /* measured: the side sprite's alpha bbox spans the full frame (jet pods aft, wheel fore) */
  cabinClip:[[0.475,0.100],[0.520,0.035],[0.635,0.045],[0.680,0.300],[0.665,0.440],[0.655,0.545],[0.545,0.550],[0.500,0.420]]},
 saltreins:{cockpitMode:"open",seatX:0.617,seatY:0.662,driverScale:0.435,roofYAtSeat:null,
  bodyBounds:{aftX:0.001,foreX:0.999}, /* measured: alpha bbox x 4..2796 of 2800 (jet pods aft, wheel fore) — same full-frame span as dunereins */
  cabinClip:[[0.562,0.245],[0.64,0.218],[0.712,0.228],[0.768,0.375],[0.782,0.465],[0.73,0.635],[0.6,0.652],[0.55,0.47]]},
 biturbo:{cockpitMode:"none"} /* Twinheart #1: opaque black glass (spec classification) — control row, never drawn */
};

/* ---------- VAL-11 / VAL-12 gate (spec Step 0, finalized) ----------
   validate(id, seat, wheelEntry) -> array of failure strings (empty =
   pass). wheelEntry is SpoolWheels.DATA[id] ({d, w:[[x,y,rx,ry],...]}).
   No silent fallbacks: a missing/invalid wheel tuple FAILS. */
function validate(id,seat,wheelEntry){
 var errs=[];
 if(!seat)return ["no seat block for "+id];
 var mode=seat.cockpitMode;
 if(mode!=="open"&&mode!=="windowed"&&mode!=="none")errs.push("cockpitMode missing/invalid: "+mode);
 if(mode==="none")return errs; /* nothing else is required of a none row */
 function num(v){return typeof v==="number"&&isFinite(v);}
 if(!num(seat.seatX)||!num(seat.seatY))errs.push("seatX/seatY not numeric");
 if(!num(seat.driverScale)||seat.driverScale<=0)errs.push("driverScale not a positive number");
 if(!Array.isArray(seat.cabinClip)||seat.cabinClip.length<3)errs.push("VAL-12: cabinClip needs >= 3 points");
 else seat.cabinClip.forEach(function(p,i){ if(!Array.isArray(p)||p.length<2||!num(p[0])||!num(p[1]))errs.push("VAL-12: cabinClip["+i+"] not a numeric [x,y]"); });
 /* VAL-11: wheel tuples + axle span */
 if(!wheelEntry||!Array.isArray(wheelEntry.w))errs.push("VAL-11: wheel DATA missing for "+id);
 else{
  var xs=[],bad=false;
  wheelEntry.w.forEach(function(t,i){
   if(!Array.isArray(t)||t.length<4||!num(t[0])||!num(t[1])||!num(t[2])||!num(t[3])){ bad=true; errs.push("VAL-11: wheel tuple "+i+" for "+id+" missing/invalid — no fallback allowed"); }
   else xs.push(t[0]);
  });
  if(!bad){
   if(!xs.length)errs.push("VAL-11: "+id+" has no wheel tuples — no axle span exists");
   else{
    var lo,hi;
    if(xs.length===1){
     /* Amendment 1 (single-axle): the aft bound comes from the measured
        bodyBounds register field; missing field = FAIL. */
     if(!seat.bodyBounds||!num(seat.bodyBounds.aftX))errs.push("VAL-11 Amendment 1: single-axle "+id+" has no measured bodyBounds.aftX");
     else{ lo=Math.min(xs[0],seat.bodyBounds.aftX); hi=Math.max(xs[0],seat.bodyBounds.aftX); }
    }else{ lo=Math.min.apply(null,xs); hi=Math.max.apply(null,xs); }
    if(lo!==undefined&&num(seat.seatX)&&(seat.seatX<lo||seat.seatX>hi)){
     /* Amendment 2: out-of-span seat passes ONLY with a recorded exception */
     var ex=seat.seatException;
     if(!ex||!ex.reason||!ex.approvedBy)errs.push("VAL-11: seatX "+seat.seatX+" for "+id+" is outside the axle span ["+lo.toFixed(3)+","+hi.toFixed(3)+"] with no recorded seatException");
    }
   }
  }
 }
 /* VAL-12: roof law per mode */
 if(mode==="open"){
  if(seat.roofYAtSeat!==null)errs.push("VAL-12: open car "+id+" must carry roofYAtSeat: null (explicit)");
 }else if(mode==="windowed"){
  if(!num(seat.roofYAtSeat))errs.push("VAL-12: windowed car "+id+" needs a numeric roofYAtSeat");
  else if(num(seat.seatY)&&num(seat.driverScale)){
   var crownY=seat.seatY-NORM_H*seat.driverScale;
   if(crownY<seat.roofYAtSeat)errs.push("VAL-12: "+id+" helmet crown "+crownY.toFixed(3)+" pierces roofYAtSeat "+seat.roofYAtSeat);
  }
  if(!num(seat.driverAlpha))errs.push("VAL-12: windowed car "+id+" needs driverAlpha in ["+ALPHA_MIN+".."+ALPHA_MAX+"]");
  else if(seat.driverAlpha<ALPHA_MIN||seat.driverAlpha>ALPHA_MAX)errs.push("VAL-12: "+id+" driverAlpha "+seat.driverAlpha+" outside the locked band ["+ALPHA_MIN+".."+ALPHA_MAX+"]");
 }
 return errs;
}
function validateAll(data){
 var out={};
 Object.keys(SEATS).forEach(function(id){ out[id]=validate(id,SEATS[id],data?data[id]:null); });
 return out;
}

/* ---------- shipped draw path ----------
   Same local frame as wheels.js drawCar: the sprite's box maps to the
   rect (-w/2, -h, w, h); a sprite fraction f maps through the box
   exactly as the wheel tuples do. Callers invoke this INSIDE whatever
   transform the body itself is under (parked: identity; moving: the
   chassis pitch/squat transform), so the driver rides the chassis. */
var _img=null,_ready=false;
function ensureImg(){
 if(_img)return _img;
 _img=new Image();
 _img.onload=function(){_ready=true;};
 _img.onerror=function(){_ready=false;};
 _img.src=SRC;
 return _img;
}
function draw(g,car,w,h,box){
 var seat=car&&SEATS[car.id];
 if(!seat||seat.cockpitMode==="none")return false;
 ensureImg(); if(!_ready)return false;
 var bw=Math.max(.01,box[2]-box[0]),bh=Math.max(.01,box[3]-box[1]);
 function LX(fx){return -w/2+(fx-box[0])/bw*w;}
 function LY(fy){return -h+(fy-box[1])/bh*h;}
 var cH=seat.driverScale/bh*h;   /* canvas height in local px */
 var cW=cH;                      /* the canvas is square in pixels — the figure is never distorted */
 var dx=LX(seat.seatX)-0.5*cW, dy=LY(seat.seatY)-cH; /* pelvis pivot (0.5, 1.0) on the seat pin */
 g.save();
 g.beginPath();
 seat.cabinClip.forEach(function(p,i){ var x=LX(p[0]),y=LY(p[1]); if(i===0)g.moveTo(x,y); else g.lineTo(x,y); });
 g.closePath(); g.clip();
 if(seat.cockpitMode==="windowed")g.globalAlpha=seat.driverAlpha;
 g.drawImage(_img,dx,dy,cW,cH);
 g.restore();
 if(typeof window!=="undefined")window.__driverDrawn={car:car.id,mode:seat.cockpitMode,alpha:seat.cockpitMode==="windowed"?seat.driverAlpha:1};
 return true;
}

if(typeof window!=="undefined")window.SpoolDrivers={SEATS:SEATS,SRC:SRC,NORM_H:NORM_H,ALPHA_MIN:ALPHA_MIN,ALPHA_MAX:ALPHA_MAX,validate:validate,validateAll:validateAll,draw:draw,ensureImg:ensureImg,ready:function(){return _ready;}};
if(typeof module!=="undefined"&&module.exports)module.exports={SEATS:SEATS,validate:validate,validateAll:validateAll,NORM_H:NORM_H};
})();
