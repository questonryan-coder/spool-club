/* soul.js — v9865 THE SOUL PASS: pure model, no DOM.
   Three systems, all factor-driven (the Dec 19 effects law — nothing
   here loops, idles or performs on a timer; every output is a function
   of real race state):
     K      — the flagger's state machine (staging stare from real
              unstaged time, verdicts from the real reaction time).
     MOMENT — the Maglev canopy moment: a 4.0 s clock with LOCKED
              timing (owner, Dec 19): open 1.2 s ease-out, hold 1.6 s,
              close 0.8 s ease-in, sealed quiet 0.4 s.
     SPOOL  — the Maglev's true curve: it charges, then it hunts.
              Identical for the Legend boss and a player-owned car.
     LEGEND — the endgame gate (full collection + The Final beaten)
              and the one-per-player grant.
   Node-loadable for the diag suite, same pattern as consequences.js. */
(function(root){
 "use strict";

 /* ================= K THE FLAGGER =================
    Poses: guide (working the line, flags up), stare1/2/3 (the Staging
    Stare, escalating with real unstaged time), blip (she clocks a
    throttle blip), ready (planted at the tree), flourish (checkered —
    great light / a win), thumb (red light / a loss), look (sleepy
    light). One matte exists (art/crew-fullbody/k-fullbody.png); the
    poses are that matte plus drawn flags/bubbles in the renderer —
    the STATE MACHINE is what is factor-driven, and it lives here. */
 var K = {
  HEIGHT_M: 1.52,               /* SCALE_BIBLE.cast.k — 5 ft 0 in */
  STARE_STEPS: [2500, 6000, 11000],  /* ms unstaged -> stare 1, 2, 3 */
  stareLevel: function(unstagedMs){
   if(!(unstagedMs>0)) return 0;
   var lv=0; for(var i=0;i<K.STARE_STEPS.length;i++) if(unstagedMs>=K.STARE_STEPS[i]) lv=i+1;
   return lv;
  },
  /* the pre-tree beat: what is she doing while the player stages?
     blipT: ms since the last burnout blip she clocked. */
  beat: function(phase, unstagedMs, blipAgoMs){
   if(blipAgoMs!==null && blipAgoMs!==undefined && blipAgoMs>=0 && blipAgoMs<900) return "blip";
   if(phase==="idle" || phase==="done" || phase==="foul" || phase==="moment"){
    var lv=K.stareLevel(unstagedMs);
    return lv? "stare"+lv : "guide";
   }
   if(phase==="burnout") return "guide";
   return "ready";              /* tree1..greenwait: planted, flags ready */
  },
  /* the verdict, from the player's REAL light */
  verdict: function(reactMs, foul, won){
   if(foul) return "thumb";
   if(reactMs>=0 && reactMs<=200) return "flourish";
   if(won===true) return "flourish";
   if(won===false) return "thumb";
   if(reactMs>=500) return "look";
   return "ready";
  },
  BUBBLES: {
   guide:  "Roll in. My line, my pace.",
   stare1: "I'm waiting.",
   stare2: "Any day now.",
   stare3: "The tree is not getting younger.",
   blip:   "I heard that. Save it for the green.",
   ready:  "Staged. Eyes on the tree.",
   flourish: "TEXTBOOK. That's how it's done.",
   thumb:  "My line. My call. You're done.",
   look:   "Wake up. The light was green."
  }
 };

 /* ================= THE MAGLEV MOMENT =================
    Locked timing (owner Dec 19, 17:00): total 4.0 s. Angle eases per
    segment; KONG is visible only while the canopy is truly open;
    outside the moment the angle is exactly 0 and the renderer draws
    the stock sprite — closed means pixel-identical, by construction. */
 var MOMENT = {
  OPEN: 1.2, HOLD: 1.6, CLOSE: 0.8, QUIET: 0.4, TOTAL: 4.0, MAX_ANG: 38,
  angleAt: function(t){
   if(!(t>0) || t>=MOMENT.TOTAL) return 0;
   if(t<MOMENT.OPEN){ var u=t/MOMENT.OPEN; return MOMENT.MAX_ANG*(1-Math.pow(1-u,3)); }        /* ease-out */
   if(t<MOMENT.OPEN+MOMENT.HOLD) return MOMENT.MAX_ANG;
   if(t<MOMENT.OPEN+MOMENT.HOLD+MOMENT.CLOSE){ var w=(t-MOMENT.OPEN-MOMENT.HOLD)/MOMENT.CLOSE; return MOMENT.MAX_ANG*(1-w*w); } /* ease-in */
   return 0;
  },
  himOn: function(t){ return MOMENT.angleAt(t)>20; },
  bubbleA: function(t){ /* the line lands in the hold, gone before the close */
   var h0=MOMENT.OPEN, h1=MOMENT.OPEN+MOMENT.HOLD;
   if(t<h0 || t>=h1) return 0;
   var lt=t-h0;
   if(lt<0.27) return lt/0.27;
   if(lt>MOMENT.HOLD-0.16) return Math.max(0,(MOMENT.HOLD-lt)/0.16);
   return 1;
  },
  zoomAt: function(t){ /* in over the open, held, back over close+quiet */
   if(!(t>0) || t>=MOMENT.TOTAL) return 0;
   function ss(u){ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); }
   if(t<MOMENT.OPEN) return ss(t/MOMENT.OPEN);
   if(t<MOMENT.OPEN+MOMENT.HOLD) return 1;
   return 1-ss((t-MOMENT.OPEN-MOMENT.HOLD)/(MOMENT.CLOSE+MOMENT.QUIET));
  },
  LINE: "YOU'RE GOING DOWN."
 };

 /* ================= THE SPOOL =================
    The Maglev's real character, from its own stock machine profile:
    launch strangled by the charge (launchSoft 0.985 through a 2.6 s
    tau), power that HOLDS (vk x3) and a slippery top end (kd x0.5).
    Tuned Dec 19 on the game's own physics: over the mile the boss
    (0.10 s reaction) totals 18.21 s — a flawless Goldchaser V4-E run
    (0.12 s, perfect shifts) wins by ~0.10 s; a merely great one
    (0.30 s, 97%) loses by ~0.26 s. It traps ~371 mph doing it.
    A0 is a constant of the machine — never re-derived from the
    player's car (no rubber-banding); the diag re-verifies the
    windows every pass. */
 var SPOOL = {
  LAUNCH_TAU: 2.6, LAUNCH_SOFT: 0.985, KD_MUL: 0.5, VK_MUL: 3, A0: 33.388,
  build: function(PHYS, car){
   var m = PHYS.machine(car.zero, car.top, car);
   var prof = {}; for(var k in m.prof) prof[k]=m.prof[k];
   prof.launchTau = SPOOL.LAUNCH_TAU; prof.launchSoft = SPOOL.LAUNCH_SOFT;
   prof.kd = m.prof.kd*SPOOL.KD_MUL; prof.vk = m.prof.vk*SPOOL.VK_MUL;
   return { A0: SPOOL.A0, prof: prof };
  },
  isSpool: function(prof){
   return !!prof && Math.abs((prof.launchTau||0)-SPOOL.LAUNCH_TAU)<1e-9
        && Math.abs((prof.launchSoft||0)-SPOOL.LAUNCH_SOFT)<1e-9;
  }
 };

 /* ================= THE LEGEND =================
    Unlock: every active machine in the book owned EXCEPT the Maglev
    itself, AND The Final beaten (the Monster King crown — Vince
    Moretti's Kingvolt). The Maglev is never sold and never dropped:
    it is granted here, once, and its garage driver field reads KONG
    forever (story/drivers.json, the kong entry). */
 var LEGEND = {
  VEHICLE: "maglevneedle",
  requiredIds: function(drivers){
   var ids = [];
   if(!drivers) return ids;
   castList(drivers).forEach(function(c){ (c.signature_vehicles||[]).forEach(function(v){ var id=vehId(v); if(id && id!==LEGEND.VEHICLE && ids.indexOf(id)<0) ids.push(id); }); });
   (drivers.regulars||[]).forEach(function(r){ if(r.vehicle_id && r.vehicle_id!==LEGEND.VEHICLE && ids.indexOf(r.vehicle_id)<0) ids.push(r.vehicle_id); });
   return ids;
  },
  unlocked: function(drivers, garageIds, finalBeaten){
   if(!finalBeaten) return false;
   var have = {}; (garageIds||[]).forEach(function(id){ have[id]=1; });
   var req = LEGEND.requiredIds(drivers);
   for(var i=0;i<req.length;i++) if(!have[req[i]]) return false;
   return req.length>0;
  },
  missing: function(drivers, garageIds){
   var have = {}; (garageIds||[]).forEach(function(id){ have[id]=1; });
   return LEGEND.requiredIds(drivers).filter(function(id){ return !have[id]; });
  },
  grant: function(garageIds){ /* one per player, ever */
   return (garageIds||[]).indexOf(LEGEND.VEHICLE)<0;
  }
 };

 /* ================= DRIVER LOOKUPS =================
    story/drivers.json is the source of truth (loaded as
    window.SPOOL_DRIVERS via story/drivers-data.js). */
 /* the book's shapes, normalized: cast is a LIST of entries whose
    signature_vehicles are {vehicle_id, why} objects (v9863 data) */
 function castList(drivers){
   if(!drivers || !drivers.cast) return [];
   if(Array.isArray(drivers.cast)) return drivers.cast;
   return Object.keys(drivers.cast).map(function(k){ var c=drivers.cast[k]; if(c && !c.id) c.id=k; return c; });
 }
 function vehId(v){ return typeof v==="string" ? v : (v && v.vehicle_id) || null; }
 function driverIndex(drivers){
   var byVehicle = {}, byCast = {};
   if(!drivers) return { byVehicle: byVehicle, byCast: byCast };
   castList(drivers).forEach(function(c){
     if(!c || !c.id) return;
     byCast[c.id]=c;
     (c.signature_vehicles||[]).forEach(function(v){ var id=vehId(v); if(!id) return;
       byVehicle[id] = { name: c.name, epithet: c.title||"", cast: c.id, line: (v && v.why) || (c.storyline&&c.storyline.chasing) || "" }; });
   });
   if(drivers.kong) byVehicle[drivers.kong.vehicle_id] = { name: "KONG", epithet: drivers.kong.role||"", cast: "kong", line: drivers.kong.acquisition||"" };
   (drivers.regulars||[]).forEach(function(r){
     if(r.vehicle_id && !byVehicle[r.vehicle_id]) byVehicle[r.vehicle_id] = { name: r.name, epithet: r.trait||"", cast: null, line: r.story_line||"" };
   });
   return { byVehicle: byVehicle, byCast: byCast };
 }

 var api = { K: K, MOMENT: MOMENT, SPOOL: SPOOL, LEGEND: LEGEND, driverIndex: driverIndex, version: 9865 };
 if(typeof module!=="undefined" && module.exports) module.exports = api;
 root.SPOOL_SOUL = api;
})(typeof window!=="undefined" ? window : globalThis);
