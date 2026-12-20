/* Spool Club — CONSEQUENCES (v9864): the soft-body-principle layer,
   made Spool's own. Principles only — damage with a memory, component
   failure computed from abuse, an honest slip — never another game's
   assets, code, names or content (zero-risk standard).
   ADVANCED underneath, ARCADE on top, our art throughout.

   This module is the PURE MODEL + the event damage store. It holds no
   game state of its own beyond the persisted damage record; the race
   engine in index.html feeds it real factors (the v9857 effects law:
   every number below is computed from a cause, never a constant loop)
   and reads back states. Node-loadable for diag (no DOM at load). */
(function(){
"use strict";
var MOD = {};

/* ================= 1. DAMAGE WITH A MEMORY =================
   Per-car, per-EVENT (the bracket day — the game's own dayIndex).
   Contact force accumulates and is REMEMBERED inside the event: two
   light brushes an hour apart still add up. A new event (new day)
   starts every car PRISTINE again; a garage repair resets one car. */
MOD.DMG = {
  SCRAPED_AT: 8,    /* accumulated contact force where paint shows it */
  BENT_AT: 30,      /* accumulated contact force where the body bends */
  CONTACT_RATE: 30, /* force per second of full-severity wall contact */
  BENT_KD_MUL: 1.30 /* BENT aero/drag penalty: profile kd x 1.30 until repaired (measured: +0.02..+0.06 s on a quarter across the fleet — a close race flips, a blowout does not) */
};
MOD.dmgStateOf = function(force){
  force = +force || 0;
  return force >= MOD.DMG.BENT_AT ? 2 : (force >= MOD.DMG.SCRAPED_AT ? 1 : 0);
};
MOD.DMG_NAMES = ["PRISTINE", "SCRAPED", "BENT"];

/* event key: the game's dayIndex (LAUNCH_DATE lives in cars.js) */
function dayIndex(){
  try{
    var LD = (typeof LAUNCH_DATE !== "undefined" && LAUNCH_DATE) || "2026-12-07";
    var lp = LD.split("-"), now = new Date();
    var a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var l = Date.UTC(+lp[0], +lp[1] - 1, +lp[2]);
    return Math.max(0, Math.round((a - l) / 86400000));
  }catch(e){ return 0; }
}
MOD.dayIndex = dayIndex;

var LS_KEY = "spoolclub_damage";
function lsGet(){ try{ return (typeof localStorage !== "undefined") ? localStorage : null; }catch(e){ return null; } }
MOD.loadDamage = function(){
  var ls = lsGet(), raw = null;
  try{ raw = ls ? ls.getItem(LS_KEY) : null; }catch(e){}
  var rec = null;
  if(raw){ try{ rec = JSON.parse(raw); }catch(e){ rec = null; } }
  /* a record from a previous event is a NEW event: every car pristine */
  if(!rec || rec.day !== dayIndex() || typeof rec.cars !== "object" || !rec.cars) rec = { day: dayIndex(), cars: {} };
  return rec;
};
MOD.saveDamage = function(rec){
  var ls = lsGet(); if(!ls) return false;
  try{ ls.setItem(LS_KEY, JSON.stringify(rec)); return true; }catch(e){ return false; }
};
MOD.forceOf = function(rec, carId){
  var c = rec && rec.cars ? rec.cars[carId] : null;
  return c ? (+c.f || 0) : 0;
};
MOD.sideOf = function(rec, carId){
  var c = rec && rec.cars ? rec.cars[carId] : null;
  return c ? (c.side || 0) : 0;
};
MOD.addForce = function(rec, carId, amount, side){
  if(!rec || !carId || !(amount > 0)) return rec;
  var c = rec.cars[carId] || (rec.cars[carId] = { f: 0, side: 0 });
  c.f = Math.round((c.f + amount) * 100) / 100;
  if(side) c.side = side;
  return rec;
};
MOD.repair = function(rec, carId){
  if(rec && rec.cars) delete rec.cars[carId];
  return rec;
};

/* ================= 2. COMPONENT FAILURE =================
   Rare, computed, dramatic — and IMPOSSIBLE on a clean pass. Risk
   enters ONLY through abuse factors the driver chose:

   ENGINE — over-rev exposure points:
     +34  per REDLINE shift (the auto over-rev past the zone top)
     +22/s while the needle sits at >= 97% of the band
   Points are remembered for the whole RUN. Failure is rolled per
   exposure event (a redline shift) and per second of needle-hold:
     p = clamp((points - 40) / 600, 0, 0.05)
   A babied engine (points <= 40) has p = 0 EXACTLY. Three redlines
   (102 pts) put each further abuse event at ~5% — an engine raced
   that hard all day is living on borrowed time, and the model says
   so in the open.

   TIRE — blowout needs a cooked tire AND a violent launch:
     the burnout must be SMOKED OUT (heat >= 95) AND the launch must
     be violent (wheelspin launch, or nitrous flowing inside the
     first 0.6 s). Then p = 0.02 + 0.03 * wheelieFactor (<= 5%).
   A hooked-up launch on a healthy tire: p = 0 EXACTLY. */
MOD.FAIL = {
  REDLINE_PTS: 34,
  HOLD_PTS_PER_S: 22,
  HOLD_PCT: 0.97,
  PTS_FLOOR: 40,
  PTS_SPAN: 600,
  P_CAP: 0.05,
  TIRE_HEAT_MIN: 95,
  TIRE_BASE: 0.02,
  TIRE_WHEELIE: 0.03
};
MOD.engineP = function(points){
  var p = ((+points || 0) - MOD.FAIL.PTS_FLOOR) / MOD.FAIL.PTS_SPAN;
  return p <= 0 ? 0 : Math.min(MOD.FAIL.P_CAP, p);
};
MOD.tireP = function(heat, violent, wheelieFactor){
  if(!(heat >= MOD.FAIL.TIRE_HEAT_MIN) || !violent) return 0;
  return MOD.FAIL.TIRE_BASE + MOD.FAIL.TIRE_WHEELIE * Math.max(0, Math.min(1, +wheelieFactor || 0));
};
/* deterministic hash (damage-art seed + drift side): same car, same
   event, same scar pattern — the damage is HERS, not a random decal */
MOD.hash = function(str){
  var h = 2166136261;
  str = String(str);
  for(var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
  return h;
};
MOD.rng = function(seed){ /* mulberry32: tiny deterministic PRNG */
  var a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ================= 3. THE HONEST SLIP =================
   Trace -> SVG polyline in the slip's own paper style. Points come
   from the live physics steps (index.html samples [x_m, mph] from
   the same sim the splits are read from) — the graph can never show
   a speed the car did not actually reach. */
MOD.tracePoints = function(trace, maxX, maxV, w, h){
  if(!trace || !trace.length || !(maxX > 0) || !(maxV > 0)) return "";
  var out = [];
  for(var i = 0; i < trace.length; i++){
    var x = Math.max(0, Math.min(1, trace[i][0] / maxX)) * w;
    var y = h - Math.max(0, Math.min(1, trace[i][1] / maxV)) * h;
    out.push((Math.round(x * 10) / 10) + "," + (Math.round(y * 10) / 10));
  }
  return out.join(" ");
};

if(typeof window !== "undefined") window.SpoolConsequences = MOD;
if(typeof module !== "undefined" && module.exports) module.exports = MOD;
})();
