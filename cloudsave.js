// Spool Club — progress backup: save code (works now, no account) +
// cloud sign-in (Supabase magic link; activates when ANON_KEY is set and
// the spool_saves table exists — see cloud-save-setup.sql).
(function(){
"use strict";
var SUPABASE_URL = "https://ecnawhabavqcajxfrjkd.supabase.co"; // dedicated Spool Club project
var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjbmF3aGFiYXZxY2FqeGZyamtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNjEzMTgsImV4cCI6MjExMjgzNzMxOH0.ED4oBEFVJiYcNWI_wttiNka7oHFUhdTukDXB5VsJCVQ"; // public anon key, safe to ship
var KEYS = ["spoolclub_coins","spoolclub_drag","spoolclub_garage","spoolclub_mods",
 "spoolclub_pricestreak","spoolclub_setbonus","spoolclub_muted","spoolclub_king",
 "spoolclub_starman","spoolclub_roadster2","spoolclub_monsterking","spoolclub_ladder",
 "spoolclub_freezes","spoolclub_bestet","spoolclub_wins","spoolclub_welcomed",
 "spoolclub_streak","spoolclub_showdown","spoolclub_service","spoolclub_quiz",
 "spoolclub_passed","spoolclub_game","spoolclub_entered","spoolclub_drives",
 "spoolclub_bestslip","spoolclub_bestmph","spoolclub_device_keys","spoolclub_arcade_v1","spoolclub_pinkslip_v1","spoolclub_cycles_v1",
 /* v9848 AAA pass 3: achievements + display prefs ride the cloud save —
    a device change no longer costs a player their trophies or TV setup */
 "spoolclub_achievements","spoolclub_display"];
var SESSION_KEY = "spoolclub_cloud_session";

function snapshot(){
  var out = {};
  KEYS.forEach(function(k){ var v = localStorage.getItem(k); if (v !== null) out[k] = v; });
  return out;
}
function score(snap){
  var s = 0;
  try { s += (JSON.parse(snap.spoolclub_garage || "[]").length) * 1000; } catch(e){}
  try { s += (JSON.parse(snap.spoolclub_coins || "{}").bal || 0); } catch(e){}
  try { s += Object.keys(JSON.parse(snap.spoolclub_mods || "{}")).length * 100; } catch(e){}
  try { s += (JSON.parse(snap.spoolclub_wins || "0") || 0) * 10; } catch(e){}
  return s;
}
function applySnap(snap){
  KEYS.forEach(function(k){ if (snap[k] !== undefined) localStorage.setItem(k, snap[k]); });
}
function checksum(str){ var h = 0; for (var i=0;i<str.length;i++){ h = ((h<<5)-h+str.charCodeAt(i))|0; } return (h>>>0).toString(36); }
function exportCode(){
  var payload = JSON.stringify({v:1, app:"spoolclub", at:new Date().toISOString(), data:snapshot()});
  var b64 = btoa(unescape(encodeURIComponent(payload))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  return "SPOOL1." + b64 + "." + checksum(b64);
}
function importCode(code){
  code = (code||"").trim();
  var parts = code.split(".");
  if (parts.length !== 3 || parts[0] !== "SPOOL1") throw new Error("That doesn't look like a Spool Club save code.");
  if (checksum(parts[1]) !== parts[2]) throw new Error("Save code is damaged — check for missing characters.");
  var b64 = parts[1].replace(/-/g,"+").replace(/_/g,"/");
  while (b64.length % 4) b64 += "=";
  var obj = JSON.parse(decodeURIComponent(escape(atob(b64))));
  if (!obj || obj.app !== "spoolclub" || !obj.data) throw new Error("That code isn't a Spool Club save.");
  return obj.data;
}
// Merge rule: the more-progressed save wins whole (garage > mods > coins > wins).
// Never overwrite a richer save with a poorer one. Returns "local" | "incoming".
// v9848 AAA pass 3 — field-level sanity on top of the whole-save rule:
// achievements are MONOTONIC (an unlock, once earned, is never un-earned),
// so the two sets are UNIONED whichever save wins; and the display prefs
// describe THIS device (TV mode, text size), so the cloud never overwrites
// them with another device's setup.
function unionAchievements(a, b){
  var out = {}; var any = false;
  [a, b].forEach(function(s){ if (!s) return; try { var o = JSON.parse(s); Object.keys(o).forEach(function(k){ out[k] = o[k]; any = true; }); } catch(e){} });
  return any ? JSON.stringify(out) : null;
}
function mergeIncoming(incoming){
  var local = snapshot();
  var won = "local";
  if (score(incoming) > score(local)) { applySnap(incoming); won = "incoming"; }
  var uni = unionAchievements(local.spoolclub_achievements, incoming.spoolclub_achievements);
  if (uni !== null && uni !== localStorage.getItem("spoolclub_achievements")) { try { localStorage.setItem("spoolclub_achievements", uni); } catch(e){} }
  if (local.spoolclub_display !== undefined && won === "incoming") { try { localStorage.setItem("spoolclub_display", local.spoolclub_display); } catch(e){} }
  return won;
}

/* ---- v9848 AAA pass 2: save integrity — versioned last-good backup ----
   The live local save used to be bare localStorage keys: one corrupt
   write and load() fallbacks silently zeroed a garage (the failure mode
   cert hunts hardest). Now: a checksummed backup of the whole snapshot
   is kept under spoolclub_backup_v1 (rewritten only when the snapshot
   changes), and at boot the two load-bearing keys (garage, coins) are
   parse-verified; on corruption the backup is restored and the page
   reloads once, instead of the player finding an empty garage. */
var BACKUP_KEY = "spoolclub_backup_v1", guardHash = "", restoredFlag = false;
function guardTick(){
  if (document.body && document.body.classList.contains("race-live")) return;
  try {
    var snap = snapshot();
    /* v9848 fix (survival-gate catch): NEVER back up a corrupt state.
       The old tick blindly snapshotted localStorage on hide/unload, so
       a corruption that landed while the app was open got baked into
       the "last-good" backup at the next pagehide — guardBoot then
       faithfully restored the corruption. A backup is only written
       when the live state passes the same parse verification
       guardBoot applies; otherwise the previous good backup stands. */
    if (snap.spoolclub_garage !== undefined) { try { if (!Array.isArray(JSON.parse(snap.spoolclub_garage))) return; } catch(e){ return; } }
    if (snap.spoolclub_coins !== undefined) { try { var co = JSON.parse(snap.spoolclub_coins); if (!co || typeof co.bal !== "number") return; } catch(e){ return; } }
    var s = JSON.stringify(snap); var h = checksum(s);
    if (h === guardHash) return; guardHash = h;
    localStorage.setItem(BACKUP_KEY, JSON.stringify({v:1, at:Date.now(), sum:h, data:JSON.parse(s)}));
  } catch(e){}
}
function guardBoot(){
  try {
    var ok = true, g = localStorage.getItem("spoolclub_garage"), c = localStorage.getItem("spoolclub_coins");
    if (g !== null) { try { if (!Array.isArray(JSON.parse(g))) ok = false; } catch(e){ ok = false; } }
    if (ok && c !== null) { try { var o = JSON.parse(c); if (!o || typeof o.bal !== "number") ok = false; } catch(e){ ok = false; } }
    if (ok) return;
    var b = null; try { b = JSON.parse(localStorage.getItem(BACKUP_KEY) || "null"); } catch(e){}
    if (b && b.data && checksum(JSON.stringify(b.data)) === b.sum) {
      KEYS.forEach(function(k){ if (b.data[k] !== undefined) localStorage.setItem(k, b.data[k]); });
      restoredFlag = true;
      if (!sessionStorage.getItem("spoolclub_guard_reloaded")) { sessionStorage.setItem("spoolclub_guard_reloaded", "1"); location.reload(); }
    }
  } catch(e){}
}
guardBoot();
setInterval(guardTick, 5000);
document.addEventListener("visibilitychange", function(){ if (document.hidden) guardTick(); });

// ---- Cloud (Supabase Auth magic link + spool_saves row, RLS own-row only) ----
function session(){ try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch(e){ return null; } }
function setSession(s){ if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY); }
function cloudReady(){ return !!SUPABASE_ANON_KEY; }
function api(path, opts){
  opts = opts || {}; opts.headers = opts.headers || {};
  opts.headers.apikey = SUPABASE_ANON_KEY;
  var s = session();
  opts.headers.Authorization = "Bearer " + (s && s.access_token ? s.access_token : SUPABASE_ANON_KEY);
  if (opts.body) opts.headers["Content-Type"] = "application/json";
  return fetch(SUPABASE_URL + path, opts);
}
function sendMagicLink(email){
  return api("/auth/v1/otp", {method:"POST", body: JSON.stringify({email:email, create_user:true,
    options:{email_redirect_to: location.origin + location.pathname}})})
    .then(function(r){ if (!r.ok) throw new Error("Could not send the sign-in link."); });
}
function captureSessionFromHash(){
  if (!location.hash || location.hash.indexOf("access_token=") < 0) return false;
  var p = new URLSearchParams(location.hash.slice(1));
  if (!p.get("access_token")) return false;
  setSession({access_token:p.get("access_token"), refresh_token:p.get("refresh_token")});
  history.replaceState(null, "", location.pathname + location.search);
  return true;
}
function cloudPull(){
  return api("/rest/v1/spool_saves?select=data,updated_at").then(function(r){
    if (!r.ok) throw new Error("cloud pull failed");
    return r.json();
  }).then(function(rows){ return rows && rows[0] ? rows[0].data : null; });
}
function cloudPush(){
  var s = session(); if (!s || !s.user_id) return Promise.resolve();
  return api("/rest/v1/spool_saves", {method:"POST",
    headers:{Prefer:"resolution=merge-duplicates"},
    body: JSON.stringify({user_id:s.user_id, data:snapshot(), updated_at:new Date().toISOString()})});
}
function whoAmI(){
  return api("/auth/v1/user").then(function(r){ if (!r.ok) throw new Error("session expired"); return r.json(); });
}
var lastHash = "";
function syncLoop(){
  if(document.body&&document.body.classList.contains("race-live")) return; /* v3421 no snapshot/JSON churn mid-race */
  var s = session(); if (!cloudReady() || !s) return;
  var h = checksum(JSON.stringify(snapshot()));
  if (h !== lastHash) { lastHash = h; cloudPush().catch(function(){}); }
}

function el(id){ return document.getElementById(id); }
var STORE = /[?&](store|console|xbox)=1/.test(location.search||"") || /[?&]source=store/.test(location.search||"");
function render(msg){
  var box = el("cloud-save"); if (!box) return;
  var s = session();
  var h = '<div style="border:1px solid #2a3342;border-radius:12px;padding:14px;margin:14px 0;background:rgba(17,22,31,.82)">';
  h += '<div style="font-weight:800;font-size:16px">☁️ Save your progress</div>';
  h += '<p style="color:#9fb0c3;font-size:13.5px;margin:6px 0 10px">Your garage lives in this browser. Back it up so a new phone or a cleared cache can\'t take it.</p>';
  if (msg) h += '<p style="color:#7ee2a8;font-size:13.5px;margin:0 0 10px">' + msg + '</p>';
  if (cloudReady() && !STORE) { // v156 store-clean: no email sign-in form in Store build; save code below still works
    if (s && s.email) {
      h += '<p style="font-size:13.5px;margin:0 0 8px">Signed in as <b>' + s.email + '</b> — progress syncs to the cloud automatically.</p>';
      h += '<button id="cs-signout" style="min-height:44px;padding:0 16px;border-radius:10px">Sign out</button>';
    } else {
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="cs-email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Email for cloud save sign-in link" placeholder="you@email.com" style="flex:1;min-width:200px;min-height:44px;border-radius:10px;padding:0 12px;background:rgba(11,15,22,.82);color:#fff;border:1px solid #2a3342">';
      h += '<button id="cs-signin" style="min-height:44px;padding:0 16px;border-radius:10px;background:rgba(47,125,246,.88);color:#fff;border:0;font-weight:700">Email me a sign-in link</button></div>';
      h += '<p style="color:#9fb0c3;font-size:12.5px;margin:6px 0 0">No password. Sign in on any device and your garage follows you.</p>';
    }
  }
  h += '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">';
  h += '<button id="cs-export" style="min-height:44px;padding:0 16px;border-radius:10px">📋 Copy my save code</button>';
  h += '<button id="cs-import-btn" style="min-height:44px;padding:0 16px;border-radius:10px">⬇️ Restore from a save code</button></div>';
  h += '<textarea id="cs-code" rows="3" placeholder="Paste a save code here to restore…" style="width:100%;margin-top:10px;border-radius:10px;background:rgba(11,15,22,.82);color:#fff;border:1px solid #2a3342;padding:10px;box-sizing:border-box"></textarea>';
  h += '</div>';
  box.innerHTML = h;
  var ex = el("cs-export"); if (ex) ex.onclick = function(){
    var code = exportCode(); el("cs-code").value = code;
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(function(){});
    render("Save code copied — keep it somewhere safe (notes app, email to yourself).");
    el("cs-code").value = code;
  };
  var im = el("cs-import-btn"); if (im) im.onclick = function(){
    try {
      var data = importCode(el("cs-code").value);
      var won = mergeIncoming(data);
      if (won === "incoming") { render("Progress restored from your save code — reloading…"); setTimeout(function(){ location.reload(); }, 800); }
      else render("Your current progress here is already further along, so nothing was overwritten.");
    } catch(e){ render(e.message); }
  };
  var si = el("cs-signin"); if (si) si.onclick = function(){
    var email = (el("cs-email").value || "").trim();
    if (!email) { render("Enter your email first."); return; }
    sendMagicLink(email).then(function(){ render("Check your email — tap the sign-in link and your progress backs itself up."); })
      .catch(function(e){ render(e.message); });
  };
  var so = el("cs-signout"); if (so) so.onclick = function(){ setSession(null); render("Signed out. Your progress stays on this device."); };
}

document.addEventListener("DOMContentLoaded", function(){
  render("");
  if (cloudReady()) {
    var fresh = captureSessionFromHash();
    if (session()) {
      whoAmI().then(function(u){
        var s = session(); s.user_id = u.id; s.email = u.email; setSession(s);
        return cloudPull();
      }).then(function(cloud){
        if (cloud) {
          var won = mergeIncoming(cloud);
          if (won === "incoming") { render("Cloud progress restored — reloading…"); setTimeout(function(){ location.reload(); }, 800); return; }
        }
        return cloudPush().then(function(){ render(fresh ? "Signed in — this device's progress is now backed up to the cloud." : ""); });
      }).catch(function(){ setSession(null); render(""); });
    }
    setInterval(syncLoop, 5000);
    document.addEventListener("visibilitychange", function(){ if (document.hidden) syncLoop(); });
  }
});
// Exposed for verification tests
window.__spoolSave = {exportCode:exportCode, importCode:importCode, mergeIncoming:mergeIncoming,
  snapshot:snapshot, score:score, KEYS:KEYS, cloudReady:cloudReady,
  guard:{restored:function(){ return restoredFlag; }, backup:function(){ try { return JSON.parse(localStorage.getItem(BACKUP_KEY) || "null"); } catch(e){ return null; } }, tick:guardTick},
  session:session, api:api, config:{url:SUPABASE_URL, anonKey:SUPABASE_ANON_KEY}};
})();
