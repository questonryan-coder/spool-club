// Spool Club — THE CLUB LEDGER (v9848, AAA pass 7: economy visibility).
// The earn/spend math, surfaced in the open on the Prize Counter screen:
// what a day pays, what things cost, and how long a full build actually
// takes. Every number below is pinned against the game's own constants
// by diag (earn() call sites in index.html, STAGE_COST, regPay) — if the
// economy changes, the diag fails until this table is updated to match.
// Verdict recorded with the pass: NO re-pacing. The audit's "week per
// car" reading counted only the daily earn-once layer; regulation races
// pay every win, uncapped (regPay), so a full build is 1–5 days of play
// depending on session length — defensible arcade pacing, now visible.
(function(){
"use strict";
var EARN_ONCE = [ // kind, label, coins — via earn(kind, amt) in index.html
  ["collect",  "Collect the Daily Drop", 10],
  ["collect2", "Collect the bonus drop", 10],
  ["loaner",   "Win the daily Loaner race", 15],
  ["heritage", "Win the Heritage race", 20],
  ["quiz",     "Paddock Quiz — right answer", 8],
  ["showdown", "Spec Showdown — right call", 4],
  ["auction",  "Auction Game win", 5],
  ["drag",     "First drag win of the day", 6],
  ["gmonster", "Monster daily bonus", 10],
  ["service",  "Pit Crew service", 3],
  ["drive",    "Daily drive", 2],
  ["h2h",      "Head-to-Head pick", 2]
];
var STAGE_COST = [30, 60, 120, 250]; // index.html STAGE_COST — full build = 460
var PRICES = [
  ["Stage 1–4 build (per car)", "30 + 60 + 120 + 250 = 460"],
  ["Monster Vault unlock", "300"],
  ["Missed-drop recovery (Vault)", "50"],
  ["Streak freeze", "40"]
];
function todayKey(){ var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function loadJSON(k, d){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
function regPay(level){ return 2 + Math.min(4, Math.floor(level / 5)); } // index.html regPay, uncapped
function render(){
  var box = document.getElementById("club-ledger"); if (!box) return;
  var coins = loadJSON("spoolclub_coins", { bal: 0, earned: {} });
  var drag = loadJSON("spoolclub_drag", {});
  var reg = (drag && drag.reg) || { level: 0, wins: 0 };
  var tk = todayKey(), earned = coins.earned || {};
  var dayMax = 0, dayGot = 0, rows = "";
  EARN_ONCE.forEach(function(e){
    dayMax += e[2];
    var done = !!earned[tk + ":" + e[0]];
    if (done) dayGot += e[2];
    rows += '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dashed rgba(120,140,170,.18)"><span>' + (done ? "✅ " : "▫️ ") + e[1] + '</span><b style="color:' + (done ? "#37d67a" : "#f5c542") + '">+' + e[2] + '</b></div>';
  });
  var pay = regPay(reg.level || 0);
  var full = 460;
  var dOnly = Math.ceil(full / dayMax);
  var dReg = Math.ceil(full / (dayMax + 25 * pay));
  var dLong = Math.ceil(full / (dayMax + 60 * pay));
  var h = '<div style="border:1px solid #2a3342;border-radius:12px;padding:14px;margin:14px 0;background:rgba(17,22,31,.82)">';
  h += '<div style="font-weight:800;font-size:16px">📒 THE CLUB LEDGER</div>';
  h += '<p style="color:#9fb0c3;font-size:13.5px;margin:6px 0 10px">What a day pays, what things cost — the whole economy on one card, no fine print. You hold <b style="color:#f5c542">' + (coins.bal || 0) + ' coins</b>.</p>';
  h += '<div style="font-weight:700;font-size:13px;letter-spacing:.06em;color:#7ee2a8;margin:8px 0 4px">ONCE A DAY — ' + dayGot + ' OF ' + dayMax + ' COINS BANKED TODAY</div>' + rows;
  h += '<div style="font-weight:700;font-size:13px;letter-spacing:.06em;color:#7ee2a8;margin:12px 0 4px">EVERY WIN, ALL DAY — NO CAP</div>';
  h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dashed rgba(120,140,170,.18)"><span>Regulation race win (your level ' + (reg.level || 0) + ', ' + (reg.wins || 0) + ' career wins)</span><b style="color:#f5c542">+' + pay + '</b></div>';
  h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dashed rgba(120,140,170,.18)"><span>Weekly ladder clear bonus / King race</span><b style="color:#f5c542">+25 / +50</b></div>';
  h += '<div style="font-weight:700;font-size:13px;letter-spacing:.06em;color:#7ee2a8;margin:12px 0 4px">WHAT THINGS COST</div>';
  PRICES.forEach(function(p){ h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dashed rgba(120,140,170,.18)"><span>' + p[0] + '</span><b style="color:#e8ecf1">' + p[1] + '</b></div>'; });
  h += '<p style="color:#9fb0c3;font-size:13.5px;margin:10px 0 0">A full Stage build (460) takes about <b style="color:#e8ecf1">' + dOnly + ' days</b> on daily bonuses alone, <b style="color:#e8ecf1">' + dReg + ' days</b> adding ~25 race wins a day, or <b style="color:#e8ecf1">' + dLong + ' day' + (dLong > 1 ? "s" : "") + '</b> in long sessions. Races pay every win — the grind is only as long as you want it. Coin packs up top are a shortcut, never a wall: everything they buy is earnable right here.</p>';
  h += '</div>';
  box.innerHTML = h;
}
window.__spoolLedger = { render: render, EARN_ONCE: EARN_ONCE, STAGE_COST: STAGE_COST, regPay: regPay };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
document.addEventListener("visibilitychange", function(){ if (!document.hidden) render(); });
})();
