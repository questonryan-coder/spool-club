// Spool Club Player 2 phone-join (v6141) — public option, owner-approved.
// Owner law: 1P flawless first; P2 joins only by phone, all devices.
// Host authoritative, inputs only, timestamped + capped compensation.
// Transport: Supabase Realtime broadcast, raw Phoenix protocol, no SDK.
(function(){
"use strict";
var SUPA="ecnawhabavqcajxfrjkd.supabase.co";
var ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjbmF3aGFiYXZxY2FqeGZyamtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNjEzMTgsImV4cCI6MjExMjgzNzMxOH0.ED4oBEFVJiYcNWI_wttiNka7oHFUhdTukDXB5VsJCVQ";
var KINDS={select:1,up:1,down:1,launch:1,shift:1,nitro:1,ready:1,pick:1,rematch:1}; /* v9854 full P2 client: direct visual pick + rematch request join the four-button kinds */
var COMP_CAP_MS=150; /* v5901 latency compensation cap: laggy/lying client cannot buy reaction time */

// ---------- pure logic (node-tested, simulated two-client) ----------
function roomCode(rng){ var A="ABCDEFGHJKMNPQRSTUVWXYZ23456789",s="",r=rng||Math.random;
  for(var i=0;i<4;i++)s+=A[Math.floor(r()*A.length)]; return s; }
function median(a){ if(!a.length)return 0; var b=a.slice().sort(function(x,y){return x-y;});
  return b[Math.floor(b.length/2)]; }
/* NTP-style offset: samples {t0 client send, t1 host recv, t2 client recv} (wall ms) */
function clockOffset(samples){ return median(samples.map(function(s){
  return s.t1-(s.t0+s.t2)/2; })); }
/* Effective tap time on host clock: claimed ts, compensation capped. */
function effectiveTs(claimedTs,arrivalTs,cap){ cap=(cap==null?COMP_CAP_MS:cap); /* v10041 verified fix: an explicit cap of 0 must mean NO compensation credit — the old cap||COMP_CAP_MS silently upgraded it to the 150ms default */
  if(claimedTs>arrivalTs+50)return arrivalTs;          /* future claim: no credit */
  return Math.max(claimedTs,arrivalTs-cap); }          /* backdating capped */
/* Anti-cheat gate: whitelist, monotonic seq, rate limit, ts sanity. Inputs only. */
function makeValidator(){ var lastSeq=-1,times=[];
  return function(inp,arrivalTs){
    if(!inp||!KINDS[inp.kind])return {ok:false,why:"kind"};
    if(typeof inp.seq!=="number"||inp.seq<=lastSeq)return {ok:false,why:"seq"};
    if(typeof inp.ts!=="number"||arrivalTs-inp.ts>5000||inp.ts-arrivalTs>1000)
      return {ok:false,why:"ts"};
    times=times.filter(function(t){return arrivalTs-t<1000;});
    if(times.length>=8)return {ok:false,why:"rate"};
    lastSeq=inp.seq; times.push(arrivalTs);
    return {ok:true,effTs:effectiveTs(inp.ts,arrivalTs)};
  }; }
/* Deterministic audit: same input log + green time -> same grades, every time. */
function gradeLog(log,greenTs){
  var out={react:null,foul:false,shifts:0,nitro:false,inputs:log.length};
  log.forEach(function(i){
    if(i.kind==="launch"&&out.react===null){
      out.react=(i.effTs-greenTs)/1000; out.foul=out.react<0; }
    if(i.kind==="shift")out.shifts++;
    if(i.kind==="nitro")out.nitro=true; });
  return out; }

/* v9854 FULL P2 CLIENT pure state: the join phone now carries its own
   profile, standings and race-view interpolation. These helpers are
   deliberately transport-free so diag can drive complete simulated
   pick -> state -> result sequences in node before any phone is trusted. */
function defaultP2Profile(device){
  return {version:9854,device:String(device||""),name:"PLAYER 2",tickets:0,freezes:0,
    races:0,wins:0,losses:0,pick:"",lastResultId:"",history:[],used:{}};
}
function normalizeP2Profile(profile,device){
  var out=defaultP2Profile(device),src=profile&&typeof profile==="object"?profile:{},k;
  for(k in out)if(src[k]!==undefined)out[k]=src[k];
  out.device=String(device||out.device||"");
  out.name=String(out.name||"PLAYER 2").slice(0,16)||"PLAYER 2";
  ["tickets","freezes","races","wins","losses"].forEach(function(k){ out[k]=Math.max(0,Math.floor(+out[k]||0)); });
  out.pick=String(out.pick||""); out.lastResultId=String(out.lastResultId||"");
  if(!Array.isArray(out.history))out.history=[];
  if(!out.used||typeof out.used!=="object"||Array.isArray(out.used))out.used={};
  out.version=9854; return out;
}
function p2ResultId(result){
  if(!result)return "";
  if(result.resultId)return String(result.resultId);
  return [result.room||"",result.races||"",result.p2Car||"",result.pET||"",result.rET||""].join(":");
}
function applyP2Result(profile,result){
  var next=normalizeP2Profile(profile,profile&&profile.device),id=p2ResultId(result);
  if(!id||next.lastResultId===id||next.history.some(function(h){return h&&h.resultId===id;}))
    return {profile:next,changed:false};
  var won=!!(result&&(result.p2Won===true||result.win===false));
  next.races++; if(won)next.wins++; else next.losses++;
  next.lastResultId=id;
  next.history=[{resultId:id,p2Won:won,room:String(result.room||""),hostCar:String(result.hostCar||result.pick||""),
    hostCarName:String(result.hostCarName||result.pickName||""),p2Car:String(result.p2Car||result.rival||""),
    p2CarName:String(result.p2CarName||result.rivalName||""),pET:+result.pET||0,rET:+result.rET||0,
    pMph:+result.pMph||0,rMph:+result.rMph||0,at:+result.at||0}].concat(next.history).slice(0,10);
  if(next.history[0].p2Car)next.used[next.history[0].p2Car]=(+next.used[next.history[0].p2Car]||0)+1;
  return {profile:next,changed:true};
}
function sampleP2Snapshot(snapshot,elapsedSec){
  if(!snapshot||typeof snapshot!=="object")return null;
  var out={},k; for(k in snapshot)out[k]=snapshot[k];
  var dt=Math.max(0,Math.min(0.45,+elapsedSec||0));
  if(out.phase==="racing"&&dt>0){
    if(out.pLaunched&&(+out.pDoneET||-1)<0)out.pX=(+out.pX||0)+(+out.pV||0)*dt;
    if(out.rLaunched&&(+out.rDoneET||-1)<0)out.rX=(+out.rX||0)+(+out.rV||0)*dt;
    out.simT=(+out.simT||0)+dt;
  }
  return out;
}
function validP2Pick(id,ids){ return typeof id==="string"&&!!id&&Array.isArray(ids)&&ids.indexOf(id)>=0; }

/* v9852 P2 handshake state machine. The v9261 welcome was a single
   fire-and-forget broadcast: if it was lost, the controller never
   learned the lane token, every re-hello carried token "" and hit
   the Lane-2-held hijack branch forever, and the heartbeat only
   pinged once joined — the room wedged permanently. Now: hello ->
   prompt (host decides) -> accept() issues the lane token and binds
   the accepted DEVICE id -> welcome repeats until the controller's
   "welcomed" ack lands. A re-hello from the same device (or one
   carrying the token) re-triggers welcome instead of rejection; a
   genuinely different device is still rejected. Pure + node-tested
   (diag drives the dropped-first-welcome script through this). */
function makeHandshake(rng){
  var pendingDev="",dev="",token="",accepted=false,acked=false;
  function mine(p){ if(!p)return false;
    if(token&&p.token&&p.token===token)return true;
    if(dev&&p.dev&&p.dev===dev)return true;
    return false; }
  return {
    hello:function(p){ p=p||{};
      if(!accepted){ if(!pendingDev) pendingDev=String(p.dev||""); return {action:"prompt"}; } /* v10041 verified fix: first pending device wins — a second phone saying hello before the host accepts no longer overwrites the device the host is about to approve */
      if(mine(p))return {action:"welcome",token:token,rejoin:acked};
      return {action:"reject"}; },
    accept:function(){ accepted=true; acked=false; dev=pendingDev;
      token=roomCode(rng)+roomCode(rng); return {action:"welcome",token:token}; },
    ack:function(){ if(accepted)acked=true; },
    state:function(){ return {accepted:accepted,acked:acked,token:token}; }
  }; }
var PURE={roomCode:roomCode,median:median,clockOffset:clockOffset,
  effectiveTs:effectiveTs,makeValidator:makeValidator,gradeLog:gradeLog,
  makeHandshake:makeHandshake,defaultP2Profile:defaultP2Profile,normalizeP2Profile:normalizeP2Profile,
  applyP2Result:applyP2Result,sampleP2Snapshot:sampleP2Snapshot,validP2Pick:validP2Pick,p2ResultId:p2ResultId,
  COMP_CAP_MS:COMP_CAP_MS,KINDS:KINDS};
if(typeof module!=="undefined"&&module.exports){module.exports=PURE;return;}
if(typeof window==="undefined")return;
window.SpoolJoinPure=PURE;

// ---------- transport: raw Phoenix channels over Supabase Realtime ----------
function transport(code,onMsg,onStatus){
  var topic="realtime:race-"+code,ws=null,ref=0,closed=false,hb=null,retry=0,dead=false,reviveArmed=false;
  /* v9903 LINK RECOVERY (owner phone, Dec 22 — "LINK: OFFLINE — REOPEN TO
     REHOST" on the live surface): the relay itself is verified healthy
     (project REST/auth/realtime answer; the game's exact channel join
     returns phx_reply ok in ~1s). The failure is client-side: a phone
     tab that gets frozen/backgrounded (the owner was app-switching) has
     its socket closed by the server, the old 6-retry/~30s budget burns
     while the tab is still frozen, and the link then LATCHES closed —
     only a manual reopen revived it. Now: a long retry budget while
     the page lives, and when the budget does exhaust, the transport
     arms a revive on visibility-return / focus / online and re-hosts
     the SAME room automatically. */
  function armRevive(){ if(reviveArmed)return; reviveArmed=true;
    var rv=function(){ if(dead&&!closed){ dead=false; retry=0; connect(); } };
    document.addEventListener("visibilitychange",function(){ if(!document.hidden)rv(); });
    window.addEventListener("focus",rv); window.addEventListener("online",rv); }
  function send(event,payload){ if(ws&&ws.readyState===1)
    ws.send(JSON.stringify({topic:topic,event:event,payload:payload,ref:String(++ref)})); }
  function connect(){
    ws=new WebSocket("wss://"+SUPA+"/realtime/v1/websocket?apikey="+ANON+"&vsn=1.0.0");
    ws.onopen=function(){ retry=0;
      send("phx_join",{config:{broadcast:{self:false,ack:false},presence:{key:"x"}}});
      hb=setInterval(function(){ if(ws&&ws.readyState===1)ws.send(JSON.stringify(
        {topic:"phoenix",event:"heartbeat",payload:{},ref:String(++ref)})); },25000);
      onStatus&&onStatus("open"); };
    ws.onmessage=function(e){ try{ var m=JSON.parse(e.data);
      if(m.event==="broadcast"&&m.payload)onMsg(m.payload.event,m.payload.payload||{});
      if(m.event==="phx_reply"&&m.payload&&m.payload.status==="ok")onStatus&&onStatus("joined");
    }catch(err){} };
    ws.onclose=function(){ clearInterval(hb); if(!closed&&retry<40){ retry++; onStatus&&onStatus("reconnecting",retry); setTimeout(connect,Math.min(15000,800*retry)); } else if(!closed){ dead=true; onStatus&&onStatus("closed"); armRevive(); } };
    ws.onerror=function(){ try{ws.close();}catch(e){} };
  }
  connect();
  return { broadcast:function(event,payload){
      send("broadcast",{type:"broadcast",event:event,payload:payload}); },
    close:function(){ closed=true; clearInterval(hb); try{ws&&ws.close();}catch(e){} } };
}
window.SpoolJoinTransport=transport;

// ---------- host (public by default; ?p2=0 opts this device out) ----------
var qs=new URLSearchParams(location.search);
var enabled=qs.get("p2")!=="0"; /* v6141 visible public 2P option: attract/home/results */
try{ if(qs.get("p2")==="0"){enabled=false;localStorage.setItem("spoolclub_p2join","0");}
  else if(qs.get("p2")==="1"){enabled=true;localStorage.removeItem("spoolclub_p2join");}
  else if(localStorage.getItem("spoolclub_p2join")==="0")enabled=false;
}catch(e){}
if(!enabled||qs.get("join")||/join\.html$/.test(location.pathname))return; /* controller page never hosts; ?p2=0 solo opt-out */

var code=roomCode(), validate=makeValidator(), log=[], p2=null, accepted=false,
    races=0, lastSeen=0, assistSent=false, lastPhase="", hostPay=false, lastHb=0, p2Token=""; /* v9261 lane token */
var hs=makeHandshake(), lastWelcome=0; /* v9852 handshake machine + welcome resend clock */
function link(t,c){ var e=document.getElementById("p2join-link"); if(e){e.textContent="LINK: "+t;e.style.color=c||"#37d67a";} }
var save={name:"",wins:0,races:0};
try{ save=Object.assign(save,JSON.parse(localStorage.getItem("spoolclub_p2join_save")||"{}")); }catch(e){}
function persist(){ try{localStorage.setItem("spoolclub_p2join_save",JSON.stringify(save));}catch(e){} }

var card=document.createElement("div"); card.id="p2join-card";
card.setAttribute("role","complementary"); card.setAttribute("aria-label","Player 2 phone join");
card.className='p2-collapsed';card.innerHTML='<style>#p2join-card{position:fixed;right:10px;bottom:10px;z-index:10001;'+
 'background:rgba(11,14,23,.97);border:2px solid #ff2ea6;border-radius:16px;padding:9px 11px;'+
 'color:#eef3fb;font:800 13px system-ui,sans-serif;text-align:center;width:178px;box-sizing:border-box;'+
 'box-shadow:0 10px 30px rgba(0,0,0,.65),0 0 18px rgba(255,46,166,.35)}'+
 '#p2join-backdrop{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.65);display:none}body.p2-expanded:not(.attract-on) #p2join-backdrop{display:block}body.race-live #p2join-backdrop,body.race-running #p2join-backdrop,body.initials-open #p2join-backdrop,body.subpage #p2join-backdrop,body:has(#intro:not(.gone)) #p2join-backdrop{display:none!important}'+
 'body:not(.attract-on) #p2join-card:not(.p2-collapsed){left:50%;right:auto;top:calc(68px + env(safe-area-inset-top));bottom:auto;transform:translateX(-50%);width:min(248px,calc(100vw - 32px));max-height:calc(100dvh - 84px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow-y:auto;z-index:10003}body:not(.attract-on) #p2join-card:not(.p2-collapsed) .p2-toggle{width:100%;box-sizing:border-box} /* v9285 opaque modal clear of POPOUT, backdrop dims lobby */'+
 'body.race-live #p2join-card,body.race-running #p2join-card,body.initials-open #p2join-card,body:has(#intro:not(.gone)) #p2join-card{display:none!important}'+
 'body.attract-on #p2join-card{top:auto;bottom:12px;right:12px;width:168px;box-sizing:border-box;max-width:calc(100vw - 24px);padding:7px 8px;font-size:11px;z-index:10002;overflow-wrap:anywhere}body.attract-on #p2join-card canvas{width:76px;height:76px}body.attract-on #p2join-card .p2-toggle{width:100%;box-sizing:border-box;font-size:12px!important;padding:10px 8px!important;white-space:normal;line-height:1.15}body.attract-on #p2join-card .code{font-size:20px}body.attract-challenger #p2join-card{box-shadow:0 10px 30px rgba(0,0,0,.65),0 0 34px rgba(255,46,166,.65)} /* v6141 P2 contained bottom-right reserve, never clipped/deck */'+
 'body.race-result #p2join-card{top:10px;bottom:auto;transform:scale(.84);transform-origin:top right}'+
 '#p2join-card.p2-collapsed{top:50%!important;bottom:auto!important;left:auto!important;right:6px!important;transform:translateY(-50%);width:auto!important; /* v9911 TAB FULLY INSIDE (owner phone shots Dec 23): the v9903 edge tab sat at right:0 with an auto-width vertical toggle — on the owner phone the strip rendered half off the edge, glyphs sliced mid-letter. The tab now floats 6px INSIDE the right edge, fully rounded, with an explicit 32px toggle width, centred glyphs and overflow hidden, so it can never render as a half-cut element on any screen. */padding:0!important;border-radius:14px;overflow:hidden}#p2join-card.p2-collapsed .p2-toggle{writing-mode:vertical-rl;width:32px;box-sizing:border-box;text-align:center;line-height:1.1;min-height:0!important;padding:14px 0!important;font-size:12px!important;letter-spacing:.08em}#p2join-card.p2-collapsed .p2-body{display:none}#p2join-card .p2-toggle{min-height:48px!important;border-radius:99px!important;background:linear-gradient(90deg,#ff2ea6,#7b2ff7)!important;color:#fff!important;padding:10px 16px!important;font-size:14px;white-space:nowrap}body.attract-on #p2join-card.p2-collapsed{width:auto!important} /* v6141 P2 docked collapsible, never covers content */'+'#p2join-card canvas{width:88px;height:88px;background:#fff;border-radius:10px;display:block;margin:5px auto}'+
 '@keyframes p2joinPulse{0%,100%{box-shadow:0 10px 30px rgba(0,0,0,.65),0 0 14px rgba(255,46,166,.30)}50%{box-shadow:0 10px 30px rgba(0,0,0,.65),0 0 30px rgba(255,46,166,.65)}}#p2join-card{animation:p2joinPulse 1.8s ease-in-out infinite}@media(prefers-reduced-motion:reduce){#p2join-card{animation:none}}'+'#p2join-card .code{font-size:25px;line-height:1.05;letter-spacing:.22em;color:#ffd23f;font-weight:900}'+
 '#p2join-card .free{color:#37d67a;font-size:11px;letter-spacing:.06em}'+
 '#p2join-card button{min-height:44px;border-radius:10px;border:0;padding:8px 12px;'+
 'font-weight:900;background:linear-gradient(180deg,#ffd23f,#f5a623);color:#2a1800;cursor:pointer}'+
 '@media(max-width:560px){#p2join-card{left:8px;right:auto;bottom:calc(88px + env(safe-area-inset-bottom));width:152px;padding:7px 8px;font-size:11px}#p2join-card canvas{width:112px;height:112px}body.attract-on #p2join-card{top:auto;bottom:calc(88px + env(safe-area-inset-bottom));left:8px;right:auto;width:152px;box-sizing:border-box;padding:7px 8px;font-size:11px}body.attract-on #p2join-card canvas{width:112px;height:112px}body.race-result #p2join-card{transform:scale(.8);transform-origin:bottom left}body:not(.attract-on):not(.race-live):not(.race-result){padding-bottom:170px}#p2join-card .code{font-size:22px}} /* v9045 phone 2P: left dock clear of pager/deck, QR scannable */ /* v6021 phone P2 docked, home scrolls clear */'
 +'body.race-result #p2join-card{display:none!important} /* v9895 (owner phone audit Dec 21): in the result state the collapsed pill floated over the timeslip\'s lower rows. The race-live state already dismisses the pill the same way; the result state now does too — it returns when the result flow exits. */'
+'</style>'+ // v9903: the v9895 hub top-right dock rule that used to live in this stylesheet is REMOVED — its guard body:has(#hub-sec:not([hidden])) is true on EVERY screen (sections are paged by the screen system, never given [hidden]), so the "hub-only" dock fired game-wide and covered the coin count (rig-measured 53.5x15.5px overlap with #fit-coins), the staging tachometer and Hero Cup card text. The v9903 edge-tab dock in the collapsed rule above is now the one dock for every screen.
 '<button type="button" class="p2-toggle" id="p2join-toggle" aria-expanded="false">CHALLENGER? '+code+'</button><div class="p2-body">'+'<div style="color:#ff7ad9;letter-spacing:.08em">CHALLENGER?</div>'+
 '<div>SCAN TO RACE</div><canvas id="p2join-qr" width="208" height="208" role="img" aria-label="QR code to join as Player 2"></canvas>'+
 '<div class="code">'+code+'</div><div class="free">FIRST CHALLENGER RACE FREE</div><div style="font-size:10.5px;color:#9aa5b5">Scan or enter code · no split-screen</div>'+
 '<div id="p2join-status" style="margin-top:6px">Waiting for Player 2…</div><div id="p2join-link" style="font-size:10px;color:#37d67a;letter-spacing:.06em">LINK: CONNECTING</div>'+
 '<div id="p2join-actions"></div></div>';
function drawQr(){ try{ var cv=document.getElementById("p2join-qr"); if(!cv||typeof qrcode==="undefined")return;
  var q=qrcode(0,"M"); q.addData("https://spoolclubcars.com/join.html?room="+code); q.make();
  var n=q.getModuleCount(),g=cv.getContext("2d"),cell=cv.width/(n+4);
  g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);g.fillStyle="#0a0d13";
  for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(q.isDark(y,x))g.fillRect((x+2)*cell,(y+2)*cell,Math.ceil(cell),Math.ceil(cell));
 }catch(e){} }
var backdrop=document.createElement("div"); backdrop.id="p2join-backdrop"; backdrop.setAttribute("aria-hidden","true");
function syncDrawer(){ var open=!card.classList.contains("p2-collapsed"); document.body.classList.toggle("p2-expanded",open); var tg=document.getElementById("p2join-toggle"); if(tg){tg.setAttribute("aria-expanded",String(open));tg.textContent=open?"✕ HIDE":"CHALLENGER? "+code;} }
function mount(){ document.body.appendChild(backdrop); document.body.appendChild(card); drawQr(); var tg=document.getElementById("p2join-toggle"); tg.onclick=function(){ card.classList.toggle("p2-collapsed"); card.dataset.userCollapsed=card.classList.contains("p2-collapsed")?"1":""; card.dataset.userExpanded=card.classList.contains("p2-collapsed")?"":"1"; syncDrawer(); }; /* v9333 attract pill, user expands */ backdrop.onclick=function(){ card.classList.add("p2-collapsed"); card.dataset.userCollapsed="1"; card.dataset.userExpanded=""; syncDrawer(); }; setInterval(function(){ if(document.body.classList.contains("attract-on")&&!card.classList.contains("p2-collapsed")&&!card.dataset.userExpanded){card.classList.add("p2-collapsed");syncDrawer();} },800); /* v9333 P2 pill contained in attract, never covers beats/deck */ syncDrawer(); }
if(document.body)mount(); else document.addEventListener("DOMContentLoaded",mount);
function status(t){ var e=document.getElementById("p2join-status"); if(e)e.textContent=t; }
function actions(html){ var e=document.getElementById("p2join-actions"); if(e)e.innerHTML=html; }
function sendWelcome(){ if(!p2)return; lastWelcome=Date.now();
  tp.broadcast("welcome",{free:races===0,name:p2.name,token:p2Token}); } /* v9852 welcome is re-sent until acked, never fire-and-forget */
function armResend(){ var b=document.getElementById("p2join-resend"); if(b)b.onclick=function(){ sendWelcome();
  status("Welcome re-sent — waiting for "+(p2?p2.name:"Player 2")+" to confirm…"); }; }

var tp=transport(code,function(ev,p){
  lastSeen=Date.now();
  if(ev==="hello"){
    var act=hs.hello(p); /* v9852 handshake machine decides: prompt / welcome / reject */
    if(act.action==="reject"){ status("Lane 2 held — another device tried this room."); return; } /* v9261 no lane hijack — different devices only */
    p2={name:String(p.name||"PLAYER 2").slice(0,16)}; save.name=p2.name; persist();
    validate=makeValidator(); /* v9261 rejoin seq restarts at 0: fresh validator or every input drops */
    if(act.action==="prompt"){ status(p2.name+" wants Lane 2!");
      actions('<button id="p2join-accept" type="button">ACCEPT CHALLENGER</button>');
      document.getElementById("p2join-accept").onclick=function(){ var acc=hs.accept(); accepted=true; p2Token=acc.token;
        window.__p2Armed=true; actions('<button id="p2join-resend" type="button">RESEND WELCOME</button>'); armResend();
        status(""+p2.name+" in Lane 2 — first race FREE. Stage it!");
        sendWelcome(); };
    } else { sendWelcome(); /* same device re-hello (or token rejoin): welcome again, never the wedge */
      if(act.rejoin){ status(p2.name+" reconnected — Lane 2 held."); link("LIVE"); } }
    return; }
  if(ev==="welcomed"){ hs.ack(); /* v9852 controller confirmed: stop the welcome loop, retire the resend button */
    if(document.getElementById("p2join-resend"))actions("");
    if(accepted)link("LIVE"); return; }
  if(ev==="ping"){ tp.broadcast("pong",{t0:p.t0,t1:Date.now()}); return; }
  if(ev==="input"&&accepted){
    var v=validate(p,Date.now());
    if(!v.ok)return; /* anti-cheat: dropped, never argued */
    log.push({kind:p.kind,effTs:v.effTs,seq:p.seq,car:p.car||""});
    var applied=window.__spoolP2?window.__spoolP2.input(p.kind,v.effTs,p.car):false;
    if(p.kind==="pick")status(applied?((p2?p2.name:"Player 2")+" picked Lane 2: "+String(p.car||"")):"That pick is not available for Lane 2 right now.");
    if(p.kind==="rematch"){
      if(applied){ status((p2?p2.name:"Player 2")+" wants a rematch — host confirmation required.");
        actions('<button id="p2join-confirm-rematch" type="button">CONFIRM REMATCH</button>');
        var cr=document.getElementById("p2join-confirm-rematch");
        if(cr)cr.onclick=function(){ var db=document.getElementById("drag-btn"); if(db){ db.click(); status("Rematch confirmed — staging the next race…"); } };
      } else status((p2?p2.name:"Player 2")+" asked for a rematch — finish this race first.");
    }
    return; }
},function(st,retry){ if(st==="joined")link(accepted?"LIVE":"WAITING");
  else if(st==="reconnecting"){link("RECONNECTING "+retry+"/40","#ffd23f"); /* v10041 verified fix: the display capped at 6 while ws.onclose retries to 40 — the counter now tells the truth */status("Link dropped — reconnecting, same room "+code+"…");}
  else if(st==="closed")link("OFFLINE — REOPEN TO REHOST","#e5484d"); });

setInterval(function(){
  if(Date.now()-lastHb>4000){lastHb=Date.now();tp.broadcast("hb",{t:Date.now(),accepted:accepted});} /* v9045 heartbeat */
  if(accepted&&p2Token&&!hs.state().acked&&Date.now()-lastWelcome>1200)sendWelcome(); /* v9852 welcome repeats ~1.2s until the controller acks */
  if(accepted&&lastSeen)link(Date.now()-lastSeen>8000?"P2 QUIET — ASSIST ARMED":"LIVE",Date.now()-lastSeen>8000?"#ffd23f":"#37d67a");
  var st=window.__spoolP2?window.__spoolP2.state():null; if(!st)return;
  if(accepted)tp.broadcast("state",{phase:st.phase,simT:st.simT,greenAt:st.greenAt,room:code,
    rival:st.rival,rivalName:st.rivalName,pick:st.pick,pickName:st.pickName,
    dist:st.dist,distLab:st.distLab,rematchRequested:!!st.rematchRequested,
    pX:st.pX,pV:st.pV,pMph:Math.round(st.pMph||0),pGear:st.pGear,pLaunched:!!st.pLaunched,pReact:st.pReact,pDoneET:st.pDoneET,pTrap:st.pTrap,
    rX:st.rX,rV:st.rV,rGear:st.rGear,rMph:Math.round(st.rMph),rLaunched:!!st.rLaunched,rReact:st.rReact,rDoneET:st.rDoneET,rTrap:st.rTrap,
    free:races===0,win:st.win});
  if(st.phase!==lastPhase){
    if(st.phase==="burnout"&&accepted){ /* race starting: credits design wired safe */
      assistSent=false; log=[];
      if(races>0&&hostPay&&window.__spoolCoins)window.__spoolCoins.add(-1);
      status(""+(p2?p2.name:"P2")+" racing"+(races===0?" — FREE first race":"")+"!");
    }
    if(st.phase==="done"&&accepted){ races++; save.races++;
      if(st.win===false)save.wins++; persist();
      tp.broadcast("result",{resultId:code+"-"+save.races+"-"+Date.now(),room:code,at:Date.now(),p2Won:st.win===false,log:log.length,
        p2Name:p2?p2.name:"PLAYER 2",hostCar:st.pick,hostCarName:st.pickName,p2Car:st.rival,p2CarName:st.rivalName,
        pET:st.pDoneET,rET:st.rDoneET,pMph:st.pTrap||Math.round(st.pMph||0),rMph:st.rTrap||Math.round(st.rMph||0),
        standings:{races:save.races,p2Wins:save.wins,hostWins:Math.max(0,save.races-save.wins)}});
      status(""+(p2?p2.name:"P2")+" "+(st.win===false?"WINS":"loses")+
        " · P2 wins "+save.wins+"/"+save.races+" · scan stays live for rematch");
      var a=document.getElementById("p2join-actions");
      if(a&&!document.getElementById("p2join-hostpay"))a.innerHTML=
        '<label style="font-size:11px;color:#9aa5b5"><input type="checkbox" id="p2join-hostpay"> host pays 1 credit/race</label>';
      var hp=document.getElementById("p2join-hostpay");
      if(hp)hp.onchange=function(){hostPay=hp.checked;};
    }
    lastPhase=st.phase;
  }
  /* disconnect: safe finish, never freeze */
  if(accepted&&lastSeen&&Date.now()-lastSeen>6000&&!assistSent&&
     (st.phase==="racing"||st.phase==="greenwait")){
    assistSent=true;
    if(window.__spoolP2)window.__spoolP2.input("assist",Date.now());
    status("P2 disconnected — car finishes on assist. Rejoin: same code, 60s.");
  }
},250);
window.__spoolP2Join={code:code,accepted:function(){return accepted;},
  log:function(){return log.slice();}};
})();
