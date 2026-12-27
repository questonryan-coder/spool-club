/* v9946 SHARE + QR MODAL + FOUNDING BANNER (owner GO Dec 25, 2026 — bundled pass A+B).
   One self-contained module, zero external anything:
   - The QR is drawn on a Canvas 2D from the VENDORED qrcode-generator already
     in this codebase (qr.js, Kazuhiko Arase, MIT) — no CDN, no image service,
     no network fetch. It encodes the club's own front door.
   - Triggers live ONLY where the owner put them: the lobby hub row (SHARE)
     and the post-race button row under the timeslip (SHARE / CHALLENGE).
     Nothing here renders on staging, racing or replay, and the modal only
     ever opens from those two buttons.
   - The Founding banner is lobby-only by construction (it mounts inside the
     hub section) and computes its days-left from the America/Phoenix date,
     so it can never go stale; past the Jan 5, 2027 close it does not render. */
(function(){
 "use strict";
 var GAME_URL="https://spoolclubcars.com";
 var SHARE_TEXT="Spool Club — free arcade drag racing. 96 original machines, one strip. Race me:";
 var modal=null, cardCv=null, lastFocus=null, built=false;

 /* ---------- Founding Season banner (lobby only) ---------- */
 function phoenixTodayUTC(){
  try{
   var parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Phoenix",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date());
   var o={}; for(var i=0;i<parts.length;i++) o[parts[i].type]=parts[i].value;
   return Date.UTC(+o.year,+o.month-1,+o.day);
  }catch(e){ var d=new Date(); return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()); }
 }
 function foundingDaysLeft(){ return Math.round((Date.UTC(2027,0,5)-phoenixTodayUTC())/86400000); }
 function paintBanner(){
  var hub=document.querySelector("#hub-sec .hub-in"); if(!hub||document.getElementById("founding-banner")) return;
  var days=foundingDaysLeft();
  if(days<0) return; /* the season is over — the banner hides itself */
  var b=document.createElement("div");
  b.id="founding-banner"; b.setAttribute("role","note");
  b.textContent="\u{1F3C1} FOUNDING SEASON \u2014 CLOSES JAN 5 \u00B7 "+(days===0?"LAST DAY":days+(days===1?" DAY LEFT":" DAYS LEFT"));
  var logo=hub.querySelector(".hub-logo");
  if(logo&&logo.parentNode===hub) hub.insertBefore(b,logo.nextSibling); else hub.insertBefore(b,hub.firstChild);
 }

 /* ---------- QR card (single canvas: card art + QR + wordmark) ---------- */
 function buildCard(){
  if(built||typeof qrcode==="undefined") return;
  cardCv=document.getElementById("share-qr-canvas"); if(!cardCv) return;
  var ctx=cardCv.getContext("2d"), W=cardCv.width, H=cardCv.height;
  ctx.fillStyle="#0a0e1a"; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="#f5c542"; ctx.lineWidth=6; ctx.strokeRect(10,10,W-20,H-20);
  ctx.textAlign="center"; ctx.textBaseline="middle";
  /* LOGO LAW (owner Dec 26, 2026): the card header is the canonical logo
     artwork via SpoolLogo — never typeset lettering. The lockup carries
     its own ARCADE DRAG RACING line, so the old typeset subtitle goes
     with it; the QR panel shrinks to make room for the full lockup at
     native aspect. If the asset has not decoded yet, the probe under
     buildCard rebuilds the card the moment it lands. */
  if(window.SpoolLogo) window.SpoolLogo.draw(ctx,W/2,272,0,{width:470});
  var qr=qrcode(0,"M"); qr.addData(GAME_URL+"?src=qr"); qr.make(); /* v9981: the QR (and only the QR) carries ?src=qr so a scan landing is countable as an anonymous aggregate — the copy-link still uses the bare GAME_URL */
  var n=qr.getModuleCount(), quiet=4, panel=470, cell=Math.floor(panel/(n+2*quiet)), qrPx=(n+2*quiet)*cell;
  var px=Math.round((W-qrPx)/2), py=306;
  ctx.fillStyle="#ffffff"; ctx.fillRect(px-14,py-14,qrPx+28,qrPx+28);
  ctx.fillStyle="#000000";
  for(var r=0;r<n;r++) for(var c=0;c<n;c++) if(qr.isDark(r,c)) ctx.fillRect(px+(c+quiet)*cell,py+(r+quiet)*cell,cell,cell);
  ctx.fillStyle="#f5c542"; ctx.font="800 34px ui-monospace,Menlo,Consolas,monospace";
  ctx.fillText("spoolclubcars.com",W/2,py+qrPx+74);
  ctx.fillStyle="#9aa3ad"; ctx.font="600 24px system-ui,sans-serif";
  ctx.fillText("POINT YOUR CAMERA \u00B7 JUMP IN FREE",W/2,py+qrPx+116);
  built=true;
 }
 try{ var _logoProbe=new Image(); _logoProbe.onload=function(){ if(built){ built=false; if(modal&&!modal.hidden) buildCard(); } }; _logoProbe.src=(window.SpoolLogo&&window.SpoolLogo.src)||"art/logo-primary-alpha.webp"; }catch(e){}

 /* ---------- Modal ---------- */
 function toast(msg){
  var t=document.getElementById("share-toast"); if(!t) return;
  t.textContent=msg;
  clearTimeout(toast._h); toast._h=setTimeout(function(){ t.textContent=""; },2600);
 }
 function legacyCopy(done){
  try{
   var ta=document.createElement("textarea");
   ta.value=GAME_URL; ta.setAttribute("readonly",""); ta.style.cssText="position:fixed;opacity:0;left:-9999px";
   document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0,ta.value.length);
   document.execCommand("copy"); document.body.removeChild(ta); done();
  }catch(e){ toast(GAME_URL); }
 }
 function copyLink(){
  var done=function(){ toast("\u{1F517} LINK COPIED"); };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(GAME_URL).then(done,function(){ legacyCopy(done); });
  else legacyCopy(done);
 }
 function doShare(){
  if(navigator.share){
   navigator.share({title:"Spool Club",text:SHARE_TEXT,url:GAME_URL}).catch(function(e){ if(!e||e.name!=="AbortError") copyLink(); });
  } else copyLink();
 }
 function doSave(){
  if(!cardCv) return;
  try{
   var a=document.createElement("a");
   a.download="spool-club-qr.png"; a.href=cardCv.toDataURL("image/png"); a.click();
   toast("\u{1F4F2} QR SAVED");
  }catch(e){ toast("SAVE BLOCKED \u2014 LONG-PRESS THE CODE"); }
 }
 function openShare(){
  if(!modal) return;
  lastFocus=document.activeElement;
  buildCard();
  modal.hidden=false;
  var b=document.getElementById("share-link-btn"); if(b) b.focus();
 }
 function closeShare(){
  if(!modal||modal.hidden) return;
  modal.hidden=true;
  if(lastFocus&&lastFocus.focus) try{ lastFocus.focus(); }catch(e){}
 }
 function buildModal(){
  if(modal) return;
  var st=document.createElement("style");
  st.textContent=
   "#founding-banner{margin:10px auto 2px;max-width:520px;text-align:center;background:linear-gradient(90deg,#f5c542,#ff2ea6);color:#191919;font-weight:900;letter-spacing:.06em;font-size:14.5px;padding:9px 14px;border-radius:99px;box-shadow:0 4px 18px rgba(245,197,66,.35)}"
  +"#share-modal{position:fixed;inset:0;z-index:26000;display:flex;align-items:center;justify-content:center}"
  +"#share-modal[hidden]{display:none}"
  +"#share-modal .share-backdrop{position:absolute;inset:0;background:rgba(2,4,10,.8)}"
  +"#share-modal .share-card{position:relative;background:#0d1322;border:2px solid #f5c542;border-radius:16px;padding:18px 18px 14px;text-align:center;width:min(92vw,392px);max-height:94vh;max-height:94dvh;overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,.6)}"

  +"#share-modal .share-title{font-weight:900;letter-spacing:.08em;font-size:17px;color:#f5c542;margin-bottom:12px}"
  +"#share-qr-canvas{width:min(72vw,300px);height:auto;display:block;margin:0 auto;border-radius:10px}"
  +"#share-modal .share-sub{color:var(--mut,#9aa3ad);font-size:13px;margin:10px 0 2px}"
  +"#share-modal .share-btn{display:block;width:100%;min-height:52px;margin-top:10px;border-radius:12px;border:2px solid #37c8ff;background:#12203a;color:#fff;font-weight:900;font-size:15.5px;cursor:pointer}"
  +"#share-modal .share-btn.primary{background:linear-gradient(180deg,#f5c542,#b8860b);border-color:#f5c542;color:#191919}"
  +"#share-modal .share-btn.ghost{background:none;border-color:rgba(255,255,255,.3);color:#e8ecf1}"
  +"#share-toast{min-height:22px;margin-top:8px;color:#f5c542;font-weight:800;font-size:13.5px}"
  +"#share-modal .share-side{display:contents}"
  +"@media (orientation:landscape) and (max-height:600px){#share-modal .share-card{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:16px;width:min(94vw,600px);padding:12px 16px 10px}#share-modal .share-title{flex:1 1 100%;margin-bottom:4px}#share-qr-canvas{width:auto;height:min(290px,calc(94dvh - 96px));margin:0;flex:0 0 auto}#share-modal .share-side{display:flex;flex-direction:column;flex:1 1 210px;min-width:200px}#share-modal .share-side .share-btn:first-of-type{margin-top:2px}}";
  /* v9978 (Dec 26 sweep M2): the portrait card is ~687px tall — in a 412px phone-landscape viewport its top (and the QR's top rows) sat above the frame, unscannable. Short landscape now lays the card out as a row: title across the top, QR card left at a height keyed to the viewport (scaled, never cropped — the full code stays in frame), sub + actions in a side column. Portrait is untouched (.share-side is display:contents there). These rules ride at the END of the sheet so they win source order over the base canvas/card rules. */
  document.head.appendChild(st);
  modal=document.createElement("div");
  modal.id="share-modal"; modal.hidden=true;
  modal.innerHTML='<div class="share-backdrop" data-share-close="1"></div>'
   +'<div class="share-card" role="dialog" aria-modal="true" aria-label="Share Spool Club">'
   +'<div class="share-title">\u{1F4E4} SHARE SPOOL CLUB</div>'
   +'<canvas id="share-qr-canvas" width="720" height="920"></canvas>'
   +'<div class="share-side">'
   +'<p class="share-sub">Point a camera at the code \u2014 or send the link and call them out.</p>'
   +'<button type="button" class="share-btn primary" id="share-link-btn">\u{1F4E4} SHARE LINK</button>'
   +'<button type="button" class="share-btn" id="share-save-btn">\u{1F4F2} SAVE QR</button>'
   +'<button type="button" class="share-btn ghost" id="share-close-btn" data-share-close="1">\u25C0 BACK</button>'
   +'<div id="share-toast" role="status" aria-live="polite"></div>'
   +'</div>'
   +'</div>';
  document.body.appendChild(modal);
  document.getElementById("share-link-btn").addEventListener("click",doShare);
  document.getElementById("share-save-btn").addEventListener("click",doSave);
 }
 /* one delegated ear: both owner-placed triggers carry data-spool-share */
 document.addEventListener("click",function(e){
  var t=e.target&&e.target.closest?e.target.closest("[data-spool-share]"):null;
  if(t){ e.preventDefault(); openShare(); return; }
  if(modal&&!modal.hidden&&e.target.closest&&e.target.closest("[data-share-close]")) closeShare();
 });
 document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeShare(); });
 window.SpoolShare={open:openShare,close:closeShare,foundingDaysLeft:foundingDaysLeft,url:GAME_URL};
 paintBanner();
 buildModal();
})();
