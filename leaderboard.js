// Spool Club — real leaderboards + ghost races (Supabase).
// Activates with the same config as cloudsave.js (SUPABASE_ANON_KEY +
// leaderboard-setup.sql run). Until then this module stays dark:
// no board, no dead door. Guests can read boards; signed-in players
// post automatically after a quarter-mile race. Emails never shown —
// racer name only. Ghost = a recorded best run, never claimed live.
(function(){
"use strict";
var LAUNCH = Date.UTC(2026, 11, 7); // LAUNCH_DATE 2026-12-07 (cars.js)
function cloud(){ return window.__spoolSave || null; }
function ready(){ var c = cloud(); return !!(c && c.cloudReady && c.cloudReady()); }
function session(){ var c = cloud(); return c && c.session ? c.session() : null; }
function api(path, opts){ return cloud().api(path, opts); }
function weekNow(){
  var now = new Date();
  var a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  var di = Math.max(0, Math.round((a - LAUNCH) / 86400000));
  return Math.floor(di / 7);
}
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(ch){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]; }); }
function el(id){ return document.getElementById(id); }
function racerTag(userId){ return "Racer " + String(userId || "").replace(/-/g,"").slice(0,4).toUpperCase(); }

var tab = "overall", cache = {}, names = {}, loadInFlight = null, loadTab = null, loadSeq = 0, lastLoadAt = 0, loadOk = false;

function fetchNames(rows){
  var ids = [];
  rows.forEach(function(r){ if (r.user_id && !names[r.user_id]) ids.push(r.user_id); });
  if (!ids.length) return Promise.resolve();
  var q = "/rest/v1/spool_profiles?select=user_id,racer_name&user_id=in.(" + ids.join(",") + ")";
  return api(q).then(function(r){ return r.ok ? r.json() : []; }).then(function(ps){
    (ps || []).forEach(function(p){ names[p.user_id] = p.racer_name; });
  }).catch(function(){});
}
var tablesReady = null; // null=unknown, false=tables not created yet (stay dark)
function fetchBoard(){
  var path = tab === "cup"
    ? "/rest/v1/spool_cup?select=user_id,points&week=eq." + weekNow() + "&order=points.desc&limit=25"
    : "/rest/v1/spool_times?select=user_id,car_id,car_name,tech,stage,et,mph,rt,splits" +
      "&class=eq." + tab + "&order=et.asc&limit=25";
  return api(path).then(function(r){
    if (!r.ok) { tablesReady = false; throw new Error("board tables not ready"); }
    tablesReady = true;
    return r.json();
  });
}

function render(msg){
  var box = el("leaderboard"); if (!box) return;
  if (!ready() || tablesReady === false) { box.innerHTML = ""; return; }
  var s = session(), signedIn = !!(s && s.user_id);
  var h = '<div style="border:1px solid #2a3342;border-radius:12px;padding:14px;margin:14px 0;background:rgba(17,22,31,.82)">';
  h += '<div style="font-weight:800;font-size:16px">🏆 Leaderboards · real racers</div>';
  h += '<p style="color:#9fb0c3;font-size:13px;margin:6px 0 10px">Fastest quarter-mile times from signed-in players. ' +
    '👻 Race ghost runs their recorded best pass — a replay of their pace, not a live race. ' +
    'The Club Cup table in the Drag Strip is still vs seeded club ghosts; this Cup board is real people.</p>';
  if (msg) h += '<p style="color:#7ee2a8;font-size:13.5px;margin:0 0 10px">' + esc(msg) + '</p>';
  var tabs = [["overall","⚡ Fastest ¼"],["monster","👻 Monster class"],["cup","🏁 Club Cup · real"]];
  h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' + tabs.map(function(t){
    var on = tab === t[0];
    return '<button class="lb-tab" data-tab="' + t[0] + '" style="flex:1;min-height:44px;border-radius:10px;cursor:pointer;font-weight:800;border:1px solid ' +
      (on ? "#f5c542" : "#2a3038") + ';background:' + (on ? "rgba(42,33,3,.82)" : "rgba(13,16,21,.82)") + ';color:' + (on ? "#f5c542" : "#9aa3ad") + '">' + t[1] + '</button>';
  }).join("") + '</div>';
  var rows = cache[tab];
  if (!rows) h += '<p style="color:#9fb0c3;font-size:13.5px">Loading the board…</p>';
  else if (!rows.length) h += '<p style="color:#9fb0c3;font-size:13.5px">No times posted yet — first signed-in racer to run a quarter takes the top spot.</p>';
  else {
    rows.forEach(function(r, i){
      var me = signedIn && r.user_id === s.user_id;
      var name = names[r.user_id] || racerTag(r.user_id);
      h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #1c2431;font-size:13.5px;color:' +
        (me ? "#f5c542" : "#e8ecf1") + '"><span style="min-width:0"><b>' + (i+1) + '. ' + esc(name) + (me ? " (you)" : "") + '</b>' +
        (tab === "cup" ? "" : '<br><span style="color:#9fb0c3;font-size:12px">' + esc(r.car_name) +
          (r.tech ? " · 👻 " + esc(r.tech) : "") + '</span>') + '</span>';
      if (tab === "cup") h += '<b>' + r.points + ' pts</b>';
      else h += '<span style="text-align:right;white-space:nowrap"><b>' + Number(r.et).toFixed(2) + 's</b> @ ' + Math.round(r.mph) + ' mph' +
        (me ? "" : '<br><button class="lb-ghost" data-i="' + i + '" style="min-height:36px;margin-top:4px;padding:0 12px;border-radius:9px;cursor:pointer;font-weight:800;border:1px solid #7c4dff;background:rgba(29,20,48,.82);color:#cdb4ff">👻 Race ghost</button>') + '</span>';
      h += '</div>';
    });
  }
  var STORE = /[?&](store|console|xbox)=1/.test(location.search||"") || /[?&]source=store/.test(location.search||"");
  if (signedIn && !STORE) {
    var myName = names[s.user_id] || "";
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
      '<input id="lb-name" maxlength="24" autocomplete="nickname" enterkeyhint="done" aria-label="Your racer name" placeholder="Your racer name" value="' + esc(myName) + '" style="flex:1;min-width:160px;min-height:44px;border-radius:10px;padding:0 12px;background:rgba(11,15,22,.82);color:#fff;border:1px solid #2a3342">' +
      '<button id="lb-save-name" style="min-height:44px;padding:0 16px;border-radius:10px;background:rgba(47,125,246,.88);color:#fff;border:0;font-weight:700">Save name</button></div>' +
      '<p style="color:#9fb0c3;font-size:12.5px;margin:6px 0 0">Your best quarter posts automatically after every race. Only your racer name shows — never your email.</p>';
  } else if (!STORE) {
    h += '<p style="color:#9fb0c3;font-size:13px;margin:12px 0 0">Sign in above (☁️ Save your progress) and your times post to the board automatically.</p>';
  } // v156 store-clean: no sign-in prompt in Store build; board stays read-only
  h += '</div>';
  box.innerHTML = h;
  box.querySelectorAll(".lb-tab").forEach(function(b){
    b.onclick = function(){ tab = b.getAttribute("data-tab"); render(""); load(true); };
  });
  box.querySelectorAll(".lb-ghost").forEach(function(b){
    b.onclick = function(){
      var r = (cache[tab] || [])[+b.getAttribute("data-i")]; if (!r) return;
      if (window.__spoolArmGhost) {
        window.__spoolArmGhost({car: r.car_id, et: Number(r.et), mph: Number(r.mph),
          rt: Number(r.rt), code: "board:" + r.user_id + ":" + tab,
          label: (names[r.user_id] || racerTag(r.user_id))});
        var drag = el("drag-body");
        if (drag) drag.scrollIntoView({behavior:"smooth", block:"start"});
      }
    };
  });
  var sn = el("lb-save-name");
  if (sn) sn.onclick = function(){
    var name = (el("lb-name").value || "").trim();
    if (name.length < 2) { render("Racer name needs at least 2 characters."); return; }
    api("/rest/v1/rpc/spool_set_racer_name", {method:"POST", body: JSON.stringify({p_name:name})})
      .then(function(r){ if (!r.ok) throw new Error("save failed");
        names[s.user_id] = name; render("Racer name saved — see you on the board, " + name + "."); })
      .catch(function(){ render("Could not save that name — try again in a moment."); });
  };
}
function load(force){
  if (!ready()) return;
  var now = Date.now();
  if (loadInFlight && loadTab === tab) return loadInFlight;
  if (!force && loadOk && cache[tab] && now - lastLoadAt < 30000) return;
  var requestedTab = tab, seq = ++loadSeq;
  loadTab = requestedTab; lastLoadAt = now;
  loadInFlight = fetchBoard().then(function(rows){
    cache[requestedTab] = rows || [];
    return fetchNames(cache[requestedTab]);
  }).then(function(){ loadOk = true; render(""); }).catch(function(){
    loadOk = false;
    // Tables not created yet (leaderboard-setup.sql pending) = stay dark,
    // never a dead door. Re-probes on next race submit / page load.
    var box = el("leaderboard"); if (box) box.innerHTML = "";
  }).then(function(){ if (seq === loadSeq) loadInFlight = null; });
  return loadInFlight;
}

// Called by the game after every quarter-mile finish (index.html finish()).
window.__spoolBoardSubmit = function(run){
  if (!ready()) return;
  var s = session(); if (!s || !s.user_id || !run) return;
  var classes = run.monster ? ["overall","monster"] : ["overall"];
  classes.forEach(function(cls){
    api("/rest/v1/rpc/spool_submit_time", {method:"POST", body: JSON.stringify({
      p_class: cls, p_car_id: run.car, p_car_name: run.carName, p_tech: run.tech || null,
      p_stage: run.stage | 0, p_et: run.et, p_mph: run.mph, p_rt: run.rt,
      p_splits: {sp: run.splits || {}, spM: run.splitsMph || {}}})}).catch(function(){});
  });
  if (typeof run.clubScore === "number") {
    api("/rest/v1/rpc/spool_submit_cup", {method:"POST",
      body: JSON.stringify({p_week: weekNow(), p_points: run.clubScore | 0})}).catch(function(){});
  }
  setTimeout(function(){ load(true); }, 1200);
};

document.addEventListener("DOMContentLoaded", function(){
  if (!ready()) { render(""); return; }
  load(); // renders only once tables answer — dark until then
  // Session may land after cloudsave resolves whoAmI — re-check only if
  // the first probe did not already succeed (no duplicate board fetch).
  setTimeout(function(){ if (!loadOk) load(true); }, 2500);
});
// Exposed for verification tests
window.__spoolBoard = {ready:ready, weekNow:weekNow, render:render, load:load,
  cache:function(){ return cache; }};
})();
