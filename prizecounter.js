// Spool Club — THE PRIZE COUNTER (v9848, owner decision Dec 18, 2026 19:30 MST).
// The shop/credits surface becomes a real arcade prize counter:
//   - your Spool Coins are presented as TICKETS (1 coin = 1 ticket,
//     stated on the counter — same balance, same economy, arcade name);
//   - TIERED SHELVES inside a glass case (the case IS this screen's
//     frame in the bezel system): parts on the bottom shelf, Stage
//     builds in the middle, the Monster Vault behind the glass on top —
//     visibly aspirational, price tags on everything;
//   - THE KEEPER works the counter (the unnamed figure from the fence
//     and the pits — silhouette only, face never the focus, per canon);
//   - buying at the counter is a redemption beat: the Keeper slides
//     the prize across and your ticket stub tears.
// Presentation only: same prices, same inventory, same earn rates as
// the rest of the game (pinned by diag against the source constants).
// The Stripe coin-pack flow below the case is untouched, and in
// store/console mode every purchase door stays hidden, as today.
(function(){
"use strict";
var STORE = /[?&](store|console|xbox)=1/.test(location.search || "") || /[?&]source=store/.test(location.search || "");
function loadJSON(k, d){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
function saveJSON(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
function coins(){ return loadJSON("spoolclub_coins", { bal: 0, earned: {} }); }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

/* v9851 (owner Dec 18, 23:59): THE KEEPER redesigned — hoodie up, face
   shadowed under the hood, mask across the lower face. Secretive and
   unidentifiable by design: no face, no name, NOT the gorilla (in-game
   KONG stays hidden; gorilla = credits/dance only). Same simple iconic
   silhouette treatment and palette as the old visor bust — deep navy
   figure, cyan edge, the gold moved to the hoodie drawstrings. */
var KEEPER_SVG =
 '<svg viewBox="0 0 120 96" width="104" height="84" aria-hidden="true">' +
 '<ellipse cx="60" cy="92" rx="46" ry="4" fill="rgba(0,0,0,.45)"/>' +
 '<path d="M26 92 L32 60 Q34 47 47 43 L73 43 Q86 47 88 60 L94 92 Z" fill="#0a0e18" stroke="rgba(0,240,255,.35)" stroke-width="1.4"/>' +
 '<path d="M88 60 L110 67 L108 73 L86 67 Z" fill="#0a0e18" stroke="rgba(0,240,255,.3)" stroke-width="1.2"/>' +
 '<path d="M46 79 L74 79 L70 88 L50 88 Z" fill="none" stroke="rgba(0,240,255,.18)" stroke-width="1.2"/>' +
 '<path d="M37 47 Q34 13 60 11 Q86 13 83 47 Q73 39 60 39 Q47 39 37 47 Z" fill="#0d1322" stroke="rgba(0,240,255,.35)" stroke-width="1.4"/>' +
 '<ellipse cx="60" cy="33" rx="11" ry="12.5" fill="#04060c"/>' +
 '<path d="M49.6 36.5 Q60 33.8 70.4 36.5 L69.4 45.5 Q60 48 50.6 45.5 Z" fill="#1a2438" stroke="rgba(147,165,196,.30)" stroke-width=".8"/>' +
 '<path d="M55 48 L53.4 58 M65 48 L66.6 58" stroke="#f5b841" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
 '<circle cx="53.4" cy="59.4" r="1.4" fill="#f5b841"/><circle cx="66.6" cy="59.4" r="1.4" fill="#f5b841"/>' +
 '<rect x="8" y="90" width="104" height="4" rx="2" fill="#1a2338" stroke="rgba(245,184,65,.5)"/>' +
 '</svg>';

function tag(n){ return '<span class="pc-tag">🎟️ ' + n + '</span>'; }
function build(){
  var sec = document.getElementById("insert-coin"); if (!sec || document.getElementById("prize-counter")) return;
  var bal = coins().bal || 0;
  var freezes = loadJSON("spoolclub_freezes", { n: 0 });
  var garage = loadJSON("spoolclub_garage", []);
  var owned = {}; (garage || []).forEach(function(g){ owned[g.id] = 1; });
  var monsters = (window.MONSTERS || []).filter(function(m){ return m.role === "vault" && !m.secret; }).slice(0, 3);
  var topShelf = monsters.map(function(m){
    var own = !!owned[m.id];
    return '<div class="pc-prize pc-glass-prize"><b>' + esc(m.name) + '</b><span>' + m.hp + ' hp · Monster class</span>' + (own ? '<span class="pc-owned">✓ IN YOUR GARAGE</span>' : tag(300)) + '</div>';
  }).join("");
  if (!topShelf) topShelf = '<div class="pc-prize pc-glass-prize"><b>The Monster Vault</b><span>concept one-offs, behind the glass</span>' + tag(300) + '</div>';
  var freezeBtn = STORE ? '<span class="pc-display">ON DISPLAY IN THIS BUILD</span>'
    : (bal >= 40 && (freezes.n || 0) < 2 ? '<button type="button" class="pc-buy" id="pc-freeze-buy">REDEEM · ' + tag(40) + '</button>' : '<span class="pc-display">' + ((freezes.n || 0) >= 2 ? "SHELF EMPTY — 2 HELD" : "NEED " + (40 - bal) + " MORE 🎟️") + '</span>');
  var h = '<div id="prize-counter">';
  h += '<div class="pc-case">';
  h += '<div class="pc-top"><div class="pc-tickets">🎟️ YOUR TICKETS <b id="pc-bal">' + bal + '</b><span>club tickets — your Spool Coins, by their arcade name</span></div><div class="pc-keeper"><div class="pc-keeper-stage"><img class="pc-keeper-img" src="art/crew-crowd/keeper-counter.webp?v=9852" alt="The Keeper behind the counter" onerror="this.style.display=\'none\';var s=document.getElementById(\'pc-keeper-svg\');if(s)s.style.display=\'block\';"><div class="pc-keeper-svg" id="pc-keeper-svg" style="display:none">' + KEEPER_SVG + '</div><div class="pc-counter-front"></div></div><span>THE KEEPER</span></div></div>'; /* v9852: the full-body Keeper stands BEHIND the counter — the counter front panel (z above the figure) cuts him at the waist; hood, mask, torso and the prize-sliding hand read over the counter surface. KEEPER_SVG stays as the load-failure fallback. */
  h += '<div class="pc-shelf pc-shelf-top"><div class="pc-shelf-label">TOP SHELF · BEHIND THE GLASS</div><div class="pc-row">' + topShelf + '</div><div class="pc-note">The rarest machines in the club. Earn the tickets, and the Keeper takes them down for you — Monster Vault unlocks redeem at the Daily Drop vault.</div></div>';
  h += '<div class="pc-shelf"><div class="pc-shelf-label">MIDDLE SHELF · STAGE BUILDS</div><div class="pc-row">' +
    [30, 60, 120, 250].map(function(c, i){ return '<div class="pc-prize"><b>STAGE ' + (i + 1) + '</b><span>build step ' + (i + 1) + ' of 4, per car</span>' + tag(c) + '</div>'; }).join("") +
    '</div><div class="pc-note">A full build is 460 🎟️ across the four stages. Builds are fitted in the <a href="#garage" data-goto="garage" style="color:#f5b841;font-weight:800">Garage</a> — the tags here are the same prices on the fitting buttons there.</div></div>';
  h += '<div class="pc-shelf"><div class="pc-shelf-label">BOTTOM SHELF · PARTS & SMALL PRIZES</div><div class="pc-row">' +
    '<div class="pc-prize" id="pc-freeze-prize"><b>STREAK FREEZE</b><span>protects your day streak, hold up to 2</span>' + freezeBtn + '</div>' +
    '<div class="pc-prize"><b>MISSED-DROP RECOVERY</b><span>a past daily drop, back on the shelf</span>' + tag(50) + '<span class="pc-display">REDEEMS AT THE DAILY DROP VAULT</span></div>' +
    '</div></div>';
  h += '<div class="pc-counter-line"><span id="pc-slide-note">The Keeper slides your prize across. No prize here costs anything you cannot earn — the Ledger below shows exactly how tickets come in.</span></div>';
  h += '</div></div>';
  var style = document.createElement("style");
  style.textContent =
   "#prize-counter{margin:6px 0 14px}" +
   ".pc-case{border:2px solid rgba(245,184,65,.7);border-radius:14px;background:linear-gradient(180deg,rgba(140,190,255,.10),rgba(10,14,24,.6) 30%,rgba(7,10,16,.92));box-shadow:inset 0 0 0 2px #0b0e17,inset 0 0 0 3px rgba(0,240,255,.22),inset 0 18px 34px rgba(160,210,255,.07);padding:12px 12px 10px;position:relative;overflow:hidden} /* v9851 palette law: navy base, GOLD primary/prices, CYAN headings only, PINK true CTAs only; cyan case ring softened .4 -> .22 so the accents stop fighting */" +
   ".pc-case:before{content:'';position:absolute;inset:0;background:linear-gradient(112deg,transparent 30%,rgba(190,225,255,.06) 42%,transparent 55%);pointer-events:none}" +
   ".pc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}" +
   ".pc-tickets{font:800 13px system-ui;letter-spacing:.08em;color:#ffd23f}.pc-tickets b{display:block;font-size:30px;color:#fff;letter-spacing:0}.pc-tickets span{display:block;font:600 11px system-ui;color:#9fb0c3;letter-spacing:0;margin-top:2px}" +
   ".pc-keeper{text-align:center;color:#9fb0c3;font:800 10px system-ui;letter-spacing:.22em}.pc-keeper span{display:block;margin-top:1px}" +
   ".pc-keeper-stage{position:relative;width:176px;height:146px;margin:0 auto;overflow:hidden} /* v9852 behind-the-counter stage: figure (z1) rises from behind the counter front (z2), which cuts him at the waist (counter top edge at ~58% of the figure) */" +
   ".pc-keeper-img{position:absolute;top:0;left:50%;transform:translateX(-50%);height:192px;z-index:1;pointer-events:none}" +
   ".pc-keeper-svg{position:absolute;bottom:30px;left:50%;transform:translateX(-50%);z-index:1}" +
   ".pc-counter-front{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:176px;height:36px;z-index:2;background:linear-gradient(180deg,#2a3854 0%,#1a2440 30%,#0b0e17 100%);border:2px solid rgba(245,184,65,.65);border-bottom:0;border-radius:9px 9px 0 0;box-shadow:0 -3px 10px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,210,63,.35)}" +
   "@media(max-width:480px){.pc-keeper-stage{width:132px;height:128px}.pc-keeper-img{height:168px}.pc-counter-front{width:132px;height:30px}}" +
   ".pc-shelf{margin-top:10px;border-top:3px solid rgba(245,184,65,.65);padding:8px 8px 2px;background:rgba(255,255,255,.02);border-radius:0 0 8px 8px}" +
   ".pc-shelf-top{background:linear-gradient(180deg,rgba(150,200,255,.05),transparent);border-radius:8px}" +
   ".pc-shelf-label{font:900 12px system-ui;letter-spacing:.24em;color:#00f0ff;margin-bottom:7px}" +
   ".pc-row{display:flex;gap:8px;flex-wrap:wrap}" +
   ".pc-prize{flex:1 1 128px;border:1px solid rgba(147,165,196,.55);border-radius:10px;padding:8px 10px;background:linear-gradient(180deg,#1a2440,#111a2e);box-shadow:0 2px 8px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);display:flex;flex-direction:column;gap:3px} /* v9851: cards lifted off the case background — the flat dark-on-dark is gone */" +
   ".pc-prize b{font-size:13.5px;color:#fff}.pc-prize span{font-size:11.5px;color:#b3c2d8}" +
   ".pc-glass-prize{box-shadow:inset 0 0 22px rgba(160,210,255,.10);border-color:rgba(0,240,255,.5)}" +
   ".pc-tag{align-self:flex-start;background:#f5b841;color:#2a1800;font:900 12px system-ui;border-radius:6px;padding:2px 8px;transform:rotate(-2deg);box-shadow:0 2px 6px rgba(0,0,0,.4)}" +
   ".pc-prize .pc-tag{color:#2a1800} /* v9851 THE pill fix: .pc-prize span (0,1,1) was beating .pc-tag (0,1,0) and painting the price text pale blue-grey #9fb0c3 on gold — unreadable. (0,2,0) restores the dark ink the P2 accept button already uses. */" +
   ".pc-owned{color:#37d67a!important;font-weight:800}" +
   ".pc-display{font:800 10.5px system-ui;letter-spacing:.08em;color:#b3c2d8}" +
   ".pc-buy{align-self:flex-start;background:linear-gradient(180deg,#ff5eae,#d61c8c);color:#fff;border:0;font:900 12.5px system-ui;border-radius:8px;padding:8px 12px;min-height:40px;cursor:pointer} /* v9851: the screen's one true CTA takes the reserved PINK (was a second gold, fighting the price pills) */" +
   ".pc-buy .pc-tag{background:none;box-shadow:none;padding:0;transform:none;color:inherit}" +
   ".pc-note{font-size:12px;color:#b3c2d8;margin-top:7px;line-height:1.45}" +
   ".pc-counter-line{margin-top:10px;border-top:2px dashed rgba(245,184,65,.4);padding-top:8px;font-size:12.5px;color:#c8d4e6}" +
   "@keyframes pcSlide{0%{transform:translateX(0)}35%{transform:translateX(14px) rotate(.6deg)}70%{transform:translateX(-4px)}100%{transform:translateX(0)}}" +
   ".pc-sliding{animation:pcSlide .8s ease}";
  document.head.appendChild(style);
  var div = document.createElement("div");
  div.innerHTML = h;
  var node = div.firstChild;
  var ledger = document.getElementById("club-ledger");
  sec.insertBefore(node, ledger || sec.children[1] || null);
  var fb = document.getElementById("pc-freeze-buy");
  if (fb) fb.addEventListener("click", function(){
    var c = coins(); var f = loadJSON("spoolclub_freezes", { n: 0 });
    if (c.bal < 40 || (f.n || 0) >= 2) return;
    c.bal -= 40; saveJSON("spoolclub_coins", c);
    f.n = (f.n || 0) + 1; saveJSON("spoolclub_freezes", f);
    var prize = document.getElementById("pc-freeze-prize");
    if (prize) prize.classList.add("pc-sliding");
    var balEl = document.getElementById("pc-bal"); if (balEl) balEl.textContent = c.bal;
    var note = document.getElementById("pc-slide-note");
    if (note) note.innerHTML = "🧊 <b>STREAK FREEZE</b> — the Keeper slides it across the counter. Yours. <span style='color:#9fb0c3'>(Tickets left: " + c.bal + ")</span>";
    fb.outerHTML = '<span class="pc-owned">✓ ACROSS THE COUNTER</span>';
  });
}
window.__spoolPrizeCounter = { build: build, storeMode: STORE };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
