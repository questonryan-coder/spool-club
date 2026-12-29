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

/* v9856 FEMTO TICKETS (owner Dec 19, 02:15): the club ticket is in the
   scale bible at real arcade size — 2in x 1in (5.08 x 2.54 cm), the
   smallest object in the game (physics.js SCALE_BIBLE). It has a drawn
   form now, not an emoji: true 2:1 proportions, perforated tear edge,
   printed face (SPOOL CLUB + denomination), the counter's ONE gold
   (#ffd23f) with dark ink (#2a1800). n === null draws the star ticket —
   the decorative form for spots where a denomination cannot fit. */
var _tkN = 0;
function ticketSVG(n, cls, balId){
  _tkN++;
  var star = (n === null || n === undefined);
  var num = star
    ? '<text x="8" y="29" font-family="system-ui,sans-serif" font-size="16" font-weight="900" fill="#2a1800">★</text>'
    : '<text x="8" y="29.5" font-family="system-ui,sans-serif" font-size="' + (String(n).length > 3 ? 12.5 : 15.5) + '" font-weight="900" fill="#2a1800"' + (balId ? ' id="pc-bal"' : '') + '>' + n + '</text>';
  return '<svg class="pc-ticket ' + (cls || "") + '" viewBox="0 0 76 38" role="img" aria-label="' + (star ? "club ticket" : n + " tickets") + '">' +
   '<defs><mask id="tkm' + _tkN + '"><rect x="0" y="0" width="76" height="38" fill="#fff"/><circle cx="54" cy="0" r="3.4" fill="#000"/><circle cx="54" cy="38" r="3.4" fill="#000"/></mask></defs>' +
   '<g mask="url(#tkm' + _tkN + ')">' +
   '<rect x="1" y="1" width="74" height="36" rx="3" fill="#ffd23f"/>' +
   '<rect x="1" y="1" width="74" height="14" fill="rgba(255,255,255,.30)"/>' +
   '<rect x="1" y="30" width="74" height="7" fill="rgba(146,84,0,.16)"/>' +
   '<line x1="54" y1="4" x2="54" y2="34" stroke="#2a1800" stroke-width="1.5" stroke-dasharray="2.6 2.6" opacity=".55"/>' +
   '<text x="8" y="13.5" font-family="system-ui,sans-serif" font-size="6.4" font-weight="800" letter-spacing="1.2" fill="#2a1800">SPOOL CLUB</text>' +
   num +
   '<text x="65" y="24.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#2a1800" opacity=".75">★</text>' +
   '</g>' +
   '<rect x="1" y="1" width="74" height="36" rx="3" fill="none" stroke="rgba(42,24,0,.35)" stroke-width="1"/>' +
   '</svg>';
}
function tag(n){ return '<span class="pc-tag">' + ticketSVG(n) + '</span>'; }
function build(){
  var sec = document.getElementById("insert-coin"); if (!sec || document.getElementById("prize-counter")) return;
  var bal = coins().bal || 0;
  var freezes = loadJSON("spoolclub_freezes", { n: 0 });
  var garage = loadJSON("spoolclub_garage", []);
  var owned = {}; (garage || []).forEach(function(g){ owned[g.id] = 1; });
  var monsters = (window.MONSTERS || []).filter(function(m){ return m.role === "vault" && !m.secret; }).slice(0, 3);
  var topShelf = monsters.map(function(m){
    var own = !!owned[m.id];
    return '<div class="pc-prize pc-glass-prize"><b>' + esc(window.spoolFullName?window.spoolFullName(m):'Spool Club '+m.name) + '</b><span>' + m.hp + ' hp · Monster class</span>' + (own ? '<span class="pc-owned">✓ IN YOUR GARAGE</span>' : tag(300)) + '</div>';
  }).join("");
  if (!topShelf) topShelf = '<div class="pc-prize pc-glass-prize"><b>The Monster Vault</b><span>concept one-offs, behind the glass</span>' + tag(300) + '</div>';
  var freezeBtn = STORE ? '<span class="pc-display">ON DISPLAY IN THIS BUILD</span>'
    : (bal >= 40 && (freezes.n || 0) < 2 ? '<button type="button" class="pc-buy" id="pc-freeze-buy">REDEEM · ' + tag(40) + '</button>' : '<span class="pc-display">' + ((freezes.n || 0) >= 2 ? "SHELF EMPTY — 2 HELD" : "NEED " + (40 - bal) + " MORE " + ticketSVG(null, "pc-ticket-mini")) + '</span>');
  var h = '<div id="prize-counter">';
  h += '<div class="pc-case">';
  h += '<div class="pc-top"><div class="pc-tickets"><span class="pc-tickets-label">YOUR TICKETS</span>' + ticketSVG(bal, "pc-ticket-big", true) + '<span class="pc-tickets-sub">club tickets — your Spool Coins, by their arcade name</span></div><div class="pc-keeper"><div class="pc-keeper-stage"><img class="pc-keeper-img" data-lt-src="art/crew/keeper-counter-4k.webp?v=9870" alt="The Keeper behind the counter" onerror="this.style.display=\'none\';var s=document.getElementById(\'pc-keeper-svg\');if(s)s.style.display=\'block\';"><div class="pc-keeper-svg" id="pc-keeper-svg" style="display:none">' + KEEPER_SVG + '</div><div class="pc-counter-front"><span class="pc-cf-plate">PRIZE COUNTER</span></div></div><span>THE KEEPER</span></div></div>'; /* v9852: the full-body Keeper stands BEHIND the counter — the counter front panel (z above the figure) cuts him at the waist; hood, mask, torso and the prize-sliding hand read over the counter surface. KEEPER_SVG stays as the load-failure fallback. v9856: the header balance is printed on a drawn ticket (id pc-bal rides its denomination text); the counter front gains a deck, panel seams and a nameplate. */
  h += '<div class="pc-shelf pc-shelf-top"><div class="pc-shelf-label">TOP SHELF · BEHIND THE GLASS</div><div class="pc-row">' + topShelf + '</div><div class="pc-note">The rarest machines in the club. Earn the tickets, and the Keeper takes them down for you — Monster Vault unlocks redeem at the Daily Drop vault.</div></div>';
  h += '<div class="pc-shelf"><div class="pc-shelf-label">MIDDLE SHELF · STAGE BUILDS</div><div class="pc-row">' +
    [30, 60, 120, 250].map(function(c, i){ return '<div class="pc-prize"><b>STAGE ' + (i + 1) + '</b><span>build step ' + (i + 1) + ' of 4, per car</span>' + tag(c) + '</div>'; }).join("") +
    '</div><div class="pc-note">A full build is 460 🎟️ across the four stages. Builds are fitted in the <a href="#garage" data-goto="garage" style="color:#ffd23f;font-weight:800">Garage</a> — the tags here are the same prices on the fitting buttons there.</div></div>';
  h += '<div class="pc-shelf"><div class="pc-shelf-label">BOTTOM SHELF · PARTS & SMALL PRIZES</div><div class="pc-row">' +
    '<div class="pc-prize" id="pc-freeze-prize"><b>STREAK FREEZE</b><span>protects your day streak, hold up to 2</span>' + freezeBtn + '</div>' +
    '<div class="pc-prize"><b>MISSED-DROP RECOVERY</b><span>a past daily drop, back on the shelf</span>' + tag(50) + '<span class="pc-display">REDEEMS AT THE DAILY DROP VAULT</span></div>' +
    '</div></div>';
  h += '<div class="pc-counter-line"><span id="pc-slide-note">The Keeper slides your prize across. No prize here costs anything you cannot earn — the Ledger below shows exactly how tickets come in.</span></div>';
  h += '</div></div>';
  var style = document.createElement("style");
  style.textContent =
   "#prize-counter{margin:6px 0 14px}" +
   ".pc-case{border:2px solid rgba(255,210,63,.7);border-radius:14px;background:linear-gradient(180deg,rgba(140,190,255,.10),rgba(10,14,24,.6) 30%,rgba(7,10,16,.92));box-shadow:inset 0 0 0 2px #0b0e17,inset 0 0 0 3px rgba(0,240,255,.22),inset 0 18px 34px rgba(160,210,255,.07);padding:12px 12px 10px;position:relative;overflow:hidden} /* v9851 palette law: navy base, GOLD primary/prices, CYAN headings only, PINK true CTAs only; cyan case ring softened .4 -> .22 so the accents stop fighting. v9856: the ONE gold is the true brand gold #ffd23f everywhere on this counter (frame, shelves, pills, tickets) — the old second, paler gold is gone from the counter entirely (it survives only in the Keeper's own drawstrings, his design, untouched) */" +
   ".pc-case:before{content:'';position:absolute;inset:0;background:linear-gradient(112deg,transparent 30%,rgba(190,225,255,.06) 42%,transparent 55%);pointer-events:none}" +
   ".pc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}" +
   ".pc-tickets{display:flex;flex-direction:column;gap:3px;flex:1 1 230px}.pc-tickets-label{font:800 13px system-ui;letter-spacing:.08em;color:#ffd23f}.pc-tickets-sub{font:600 11px system-ui;color:#c3d2e6;letter-spacing:0} /* v9856: header copy brightened (#9fb0c3 -> #c3d2e6); the balance itself is printed on the drawn ticket */" +
   ".pc-keeper{text-align:center;color:#c3d2e6;font:800 10px system-ui;letter-spacing:.22em;flex:1 1 300px;min-width:min(300px,100%)}.pc-keeper span{display:block;margin-top:1px}" +
   ".pc-keeper-stage{position:relative;width:100%;height:320px;margin:0 auto;overflow:hidden;border-radius:10px} /* v9852 behind-the-counter stage: figure (z1) rises from behind the counter front (z2), which cuts him at the waist (counter top edge at ~58% of the figure) */" +
   ".pc-keeper-img{position:absolute;top:0;left:50%;transform:translateX(-50%);height:139%;z-index:1;pointer-events:none}" +
   ".pc-keeper-svg{position:absolute;bottom:29%;left:50%;transform:translateX(-50%);z-index:1}" +
   ".pc-counter-front{position:absolute;bottom:0;left:0;width:100%;height:27%;z-index:2;background:linear-gradient(180deg,#3a4c78 0,#2a3854 5px,#1d2947 8px,#16223c 58%,#0b0e17 100%);border:2px solid rgba(255,210,63,.75);border-bottom:0;border-radius:9px 9px 0 0;box-shadow:0 -3px 10px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,226,122,.55),inset 0 -9px 12px rgba(0,0,0,.38)} /* v9856: a real counter, not a slab — a lit DECK on top (the surface prizes slide across), a panelled face, one-gold trim */" +
   ".pc-counter-front:before{content:'';position:absolute;top:0;left:0;right:0;height:6px;border-radius:8px 8px 0 0;background:linear-gradient(180deg,#ffe98a,#ffd23f 70%,#d9a41c);box-shadow:0 1px 0 rgba(42,24,0,.45),inset 0 1px 0 rgba(255,255,255,.65)} /* the deck: gold worktop with a lit front edge */" +
   ".pc-counter-front:after{content:'';position:absolute;top:8px;bottom:0;left:0;right:0;background:repeating-linear-gradient(90deg,transparent 0 57px,rgba(0,0,0,.38) 57px 58.5px,rgba(255,255,255,.06) 58.5px 59.5px,transparent 59.5px 118px);pointer-events:none} /* panel seams: two joints divide the face into three panels */" +
   ".pc-cf-plate{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:3;font:800 13px system-ui;letter-spacing:.18em;color:#2a1800;background:linear-gradient(180deg,#ffe98a,#ffd23f);padding:4px 12px 4px 14px;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,.5),inset 0 0 0 1px rgba(42,24,0,.35);white-space:nowrap} /* the counter's nameplate, dark ink on the one gold */" +
   "@media(max-width:640px){.pc-top{flex-direction:column}.pc-tickets{flex:0 1 auto}.pc-keeper{width:100%;flex:0 1 auto}.pc-keeper-stage{width:100%;height:340px}.pc-cf-plate{font-size:12px}#pc-merch-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}} /* v9915 GRID pass 1 (Layout Crew, owner Dec 23 15:50): (a) the row-era flex shorthand (flex:1 1 230px / 300px) became a VERTICAL basis in the column layout — .pc-tickets stood 230px tall around ~112px of content, the portrait page-1 dead void under the ticket; both children now size to content. (b) shelf trims at phone widths (padding/gaps only — no copy, no prices) let the top+middle shelves share a page instead of stranding the top shelf at ~31% fill. (c) the gear grid goes 2-up at phone widths: at 1-up the grid block stood ~1370px tall (oversize, internal spans) and stranded its own heading + intro on a ~12%-fill page */" +
   "@media(orientation:landscape) and (max-height:560px){.pc-keeper-stage{height:min(320px,calc(100dvh - 180px))}.pc-keeper{flex:0 1 345px}} /* v9915 (cont.): at the capped stage height the Keeper photo (height-driven, ~0.93 aspect) renders ~325px wide — in the uncapped 404px stage it pillar-boxed with dark stage showing both sides; the keeper column now hugs the photo so the counter head reads as one composed panel */ /* v9915 GRID pass 1: in short landscape the fixed 320px stage made .pc-top (335px) taller than the page window (H-44) — the pager sliced the hero block internally and its tail span (the counter front alone in a mostly-empty frame) was the owner's landscape exhibit. The stage now yields to the viewport height so the whole counter head — tickets, Keeper, counter front — pages as ONE block at landscape sizes; the stage's internal proportions (img 139%, counter front 27%) are height-relative, so the composition holds */" +
   ".pc-shelf{margin-top:10px;border-top:3px solid rgba(255,210,63,.65);padding:8px 8px 2px;background:rgba(255,255,255,.02);border-radius:0 0 8px 8px}" +
   ".pc-shelf-top{background:linear-gradient(180deg,rgba(150,200,255,.05),transparent);border-radius:8px}" +
   ".pc-shelf-label{font:900 12px system-ui;letter-spacing:.24em;color:#00f0ff;margin-bottom:7px}" +
   ".pc-row{display:flex;gap:8px;flex-wrap:wrap}" +
   ".pc-prize{flex:1 1 128px;border:1px solid rgba(147,165,196,.55);border-radius:10px;padding:8px 10px;background:linear-gradient(180deg,#1a2440,#111a2e);box-shadow:0 2px 8px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);display:flex;flex-direction:column;gap:3px} /* v9851: cards lifted off the case background — the flat dark-on-dark is gone */" +
   ".pc-prize b{font-size:13.5px;color:#fff}.pc-prize span{font-size:11.5px;color:#d9e4f2} /* v9856: prize copy brightened (#b3c2d8 -> #d9e4f2) — dim gray-blue on navy was the owner's note (c) */" +
   ".pc-glass-prize{box-shadow:inset 0 0 22px rgba(160,210,255,.10);border-color:rgba(0,240,255,.5)}" +
   ".pc-tag{align-self:flex-start;display:inline-flex;transform:rotate(-2deg);filter:drop-shadow(0 2px 5px rgba(0,0,0,.45))} /* v9856: the price pill IS a drawn ticket now (ticketSVG) — the wrapper keeps the playful tilt and the shadow */" +
   ".pc-ticket{display:block;width:60px;height:30px}.pc-ticket-big{width:96px;height:48px}.pc-ticket-mini{width:34px;height:17px}" +
   ".pc-prize .pc-tag{color:#2a1800} /* v9851 THE pill fix, carried into the ticket era: .pc-prize span (0,1,1) was beating .pc-tag (0,1,0) and painting the price text pale blue-grey #9fb0c3 on gold — unreadable. (0,2,0) restores the dark ink the P2 accept button already uses. The ticket's own face is SVG #ffd23f + #2a1800 by construction. */" +
   ".pc-owned{color:#37d67a!important;font-weight:800}" +
   ".pc-display{font:800 10.5px system-ui;letter-spacing:.08em;color:#d9e4f2}.pc-display .pc-ticket{display:inline-block;vertical-align:-4px;margin-left:3px}" +
   ".pc-buy{align-self:flex-start;background:linear-gradient(180deg,#ff5eae,#d61c8c);color:#fff;border:0;font:900 12.5px system-ui;border-radius:8px;padding:8px 12px;min-height:40px;cursor:pointer} /* v9851: the screen's one true CTA takes the reserved PINK (was a second gold, fighting the price pills) */" +
   ".pc-buy .pc-tag{transform:none;filter:none}.pc-buy .pc-ticket{width:52px;height:26px}" +
   ".pc-note{font-size:12px;color:#d9e4f2;margin-top:7px;line-height:1.45}" +
   ".pc-counter-line{margin-top:10px;border-top:2px dashed rgba(255,210,63,.4);padding-top:8px;font-size:12.5px;color:#e8eff8}" +
   ".pc-tear{display:flex;width:118px;height:59px;margin:0 auto 7px;filter:drop-shadow(0 5px 9px rgba(0,0,0,.5));animation:pcTearFade .3s ease 1.2s forwards} /* v9856: the redeem beat — a full-size ticket over the counter line, and its stub TEARS (the copy below has promised it since v9848) */" +
   ".pc-tear-main{flex:0 0 70%;background:linear-gradient(180deg,#ffe98a,#ffd23f 55%,#eab52c);border-radius:6px 2px 2px 6px;color:#2a1800;display:flex;flex-direction:column;justify-content:center;padding-left:10px;box-shadow:inset 0 0 0 1px rgba(42,24,0,.30)}" +
   ".pc-tear-main small{font:800 6.5px system-ui;letter-spacing:.16em}.pc-tear-main b{font:900 20px system-ui;line-height:1.05}" +
   ".pc-tear-stub{flex:1;background:linear-gradient(180deg,#ffe98a,#ffd23f 55%,#eab52c);border-left:2px dashed rgba(42,24,0,.55);border-radius:2px 6px 6px 2px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#2a1800;box-shadow:inset 0 0 0 1px rgba(42,24,0,.30);transform-origin:0 50%;animation:pcTearOff .8s ease .15s forwards}" +
   "@keyframes pcTearOff{30%{transform:rotate(10deg)}100%{transform:rotate(42deg) translate(8px,22px);opacity:0}}" +
   "@keyframes pcTearFade{to{opacity:0}}" +
   "@keyframes pcSlide{0%{transform:translateX(0)}35%{transform:translateX(14px) rotate(.6deg)}70%{transform:translateX(-4px)}100%{transform:translateX(0)}}" +
   ".pc-sliding{animation:pcSlide .8s ease}" +
   "@media(max-width:640px){.pc-shelf{padding:6px 8px 0}.pc-shelf-label{margin-bottom:5px}.pc-row{gap:6px}.pc-prize{padding:7px 9px}.pc-note{margin-top:5px}#crew{margin-top:14px!important}} /* v9915 GRID pass 1 (cont.): the shelf trims live at the END of this stylesheet on purpose — the base shelf rules are declared AFTER the first phone media block, so equal-specificity trims placed there lose the cascade and never landed (pass-1 rig evidence: shelf heights unchanged). The trims buy back the ~20px that lets the top+middle shelves share a phone page; #crew's inline 26px top margin is the last ~12px keeping the crew cards stranded off the shop-link page at 360px wide */";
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
    var line = document.querySelector(".pc-counter-line"); /* v9856: the stub tears — a drawn ticket over the counter line, stub rips along the perforation and falls */
    if (line && !line.querySelector(".pc-tear")) {
      var tear = document.createElement("div");
      tear.className = "pc-tear";
      tear.innerHTML = '<div class="pc-tear-main"><small>SPOOL CLUB</small><b>40</b></div><div class="pc-tear-stub">★</div>';
      line.insertBefore(tear, line.firstChild);
      setTimeout(function(){ if (tear.parentNode) tear.parentNode.removeChild(tear); }, 1700);
    }
    var note = document.getElementById("pc-slide-note");
    if (note) note.innerHTML = "🧊 <b>STREAK FREEZE</b> — the Keeper slides it across the counter. Yours. <span style='color:#c3d2e6'>(Tickets left: " + c.bal + ")</span>";
    fb.outerHTML = '<span class="pc-owned">✓ ACROSS THE COUNTER</span>';
  });
}
window.__spoolPrizeCounter = { build: build, storeMode: STORE };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
