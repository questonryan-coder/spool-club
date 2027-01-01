// Spool Club v192 fullscreen POPOUT race: opt-in button on every device
// (phone/tablet/laptop/TV/kiosk) lifts ONLY the race — scene, HUD, cabinet
// panel, EXIT — into a separate full-viewport surface, native fullscreen
// where allowed, CSS popout fallback (iPhone/itch iframe). CrazyGames
// prohibits custom fullscreen: detected and fully neutralized there.
// Store shell is already a window: popout layout only, no OS request.
// v130 laptop fix: v126 positioned buttons with stylesheet widths, but the
// buttons carry inline width:100% — inline beats stylesheet, so NITROUS
// stretched full-width across the bottom and buried SHIFT, and the timeslip
// overlay covered dash/RPM/GEAR. Now the whole race is one CSS grid deck:
// scene / progress / message / [NITROUS | dash+RPM+meter | SHIFT] / hints.
// Nothing overlaps, at any laptop size. Keyboard: Space/N also have a handler
// in index.html, so in fullscreen this file captures and stops those keys —
// one press, one shift (v126 double-fired every laptop keypress).
// Standalone: no balance/save/leaderboard writes. Drives existing buttons only.
(function(){
"use strict";
var KIOSK=/[?&](kiosk|attract)=1/.test(location.search);
// v192 platform rules: CrazyGames = no custom fullscreen button/request ever.
var CG=/crazygames/i.test(location.hostname||"")||/[?&](crazygames=1|source=crazygames)/i.test(location.search||"")||!!window.CrazyGames;
var STORE=/[?&](store|console|xbox)=1/.test(location.search||"")||/[?&]source=store/.test(location.search||"");
// v144 classic phone race remains the DEFAULT on phones; v192 popout is
// opt-in via the button (owner Dec 15: popout separate from rest of club).
// No forced orientation lock on portrait phones.
// OWNER RULING Dec 17, 2026 19:54 MST: NO fullscreen button anywhere —
// the game is fullscreen by design. The popout toggle is never created;
// the race already fills its full-screen page without it.
var FS_BUTTON=false;
function isPhone(){try{return matchMedia("(pointer:coarse)").matches&&Math.min(screen.width||999,screen.height||999)<600;}catch(e){return false;}}
var exitTimer=null, padPrev=[], padRaf=null, nativeFs=false;
var st=document.createElement("style");
st.textContent=[
// v143 phone fix (owner screenshots Dec 14): portrait race squeezed to a
// narrow left column with a black void, EXIT RACE floating over the scene,
// keyboard hints + Keys overlapping on touch, and short-landscape buttons
// blank because the scene row minimum pushed their centered labels below
// the fold. Now: card/deck forced to the full dynamic viewport, every grid
// track minmax(0,...) so nothing can squeeze or overflow, EXIT RACE is an
// in-flow grid row, hints only on fine-pointer hover devices, dash/tach
// shrink to fit, button labels short and centered in a deck that always fits.
"body.race-fs{overflow:hidden}",
"body.race-fs .sec{content-visibility:visible!important;contain:none!important} /* v3421 popout sizing: content-visibility:auto on .sec collapsed fixed race card to thin line in itch embed (race-fs without race-live) */",
"body.race-fs #jumpbar,body.race-fs #xb-bar,body.race-fs #dev-keys,body.race-fs #dev-keys-panel,body.race-fs #store-note,body.race-fs #install-btn{display:none!important}",
"body.race-fs #cab-panel{z-index:97!important}",
"#fs-toggle{background:rgba(13,16,21,.62) /* v5085 popout toggle translucent slim, strip shows through */;backdrop-filter:none;-webkit-backdrop-filter:none;border:1px solid #f5c542;color:#f5c542;font-weight:800;border-radius:10px;min-height:44px;padding:6px 14px;cursor:pointer;margin:0 0 10px;max-width:100%}",
"#fs-exit{display:none;grid-area:exit;justify-self:end;position:static;box-sizing:border-box;max-width:100%;white-space:nowrap;background:rgba(13,16,21,.62) /* v5349 exit translucent slim, strip shows through */;border:1px solid #f5c542;color:#f5c542;font-weight:800;border-radius:10px;min-height:40px;padding:6px 14px;margin:0;cursor:pointer}" /* v170 EXIT never clipped */,
"body.race-fs #fs-exit{display:block!important}",
"body.race-fs .race-card{position:fixed!important;inset:0!important;left:0!important;top:0!important;width:100vw!important;width:100dvw!important;height:100vh!important;height:100dvh!important;z-index:90!important;background:#05070d!important;border:0!important;border-radius:0!important;overflow:hidden!important;margin:0!important;max-width:none!important;min-width:0!important}",
"body.race-fs .wrap{max-width:none!important}",
// --- the deck: one grid, full viewport, no track can squeeze/overflow ---
"body.race-fs #drag-body{position:absolute!important;inset:0!important;left:0!important;top:0!important;width:100%!important;height:100%!important;min-width:0!important;max-width:none!important;padding:10px!important;padding-top:max(10px,env(safe-area-inset-top))!important;padding-bottom:calc(var(--cab-h,150px) + 10px)!important;box-sizing:border-box;display:grid!important;gap:8px 12px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto auto auto auto auto;grid-template-areas:'exit exit' 'scene scene' 'progress progress' 'dash rpm' 'ctrl ctrl' 'msg msg' 'nos shift' 'hint hint'} /* v170 slip full width, buttons have real areas */",
"body.race-fs #drag-body>*{display:none!important;min-width:0!important;max-width:100%!important}",
"body.race-fs #drag-body>.fs-keep{display:block!important}",
"body.race-fs #drag-scene{grid-area:scene;position:relative!important;width:100%!important;height:auto!important;min-height:0!important;border:0!important;border-radius:12px!important;margin:0!important}",
"body.race-fs #drag-progress{grid-area:progress;width:100%!important;margin:0!important}",
"body.race-fs #drag-msg{grid-area:msg;width:100%!important;min-width:0!important;box-sizing:border-box;margin:0!important;min-height:0!important;max-height:52dvh;overflow:auto;background:rgba(10,14,22,.82);border:1px solid #232833;border-radius:10px;padding:6px 12px;text-shadow:0 2px 10px #000;scrollbar-width:thin}",
"body.race-done #drag-msg{max-height:52dvh;text-align:left!important}",
"body.race-fs #drag-dash{grid-area:dash;display:flex!important;visibility:visible!important;opacity:1!important;align-items:center;justify-content:space-between;width:100%!important;min-height:76px;margin:0!important;min-width:0;box-sizing:border-box;padding-right:14px!important;overflow:visible;position:relative;z-index:5}" /* v170 mph clear right edge */,
"body.race-fs.race-live #drag-dash{display:flex!important;visibility:visible!important}",
"body.race-fs #drag-gap,body.race-fs #drag-clock,body.race-fs #drag-gear{display:block!important;visibility:visible!important}",
"body.race-fs #drag-dash svg{width:min(122px,26vw)!important;height:auto!important;flex:none}",
"body.race-fs #drag-mph{font-size:clamp(24px,6vw,34px)!important;white-space:nowrap;padding-right:4px}",
"body.race-fs .fs-rpm{grid-area:rpm;width:100%!important;margin:0!important}body.race-fs .fs-rpm>div:last-child{display:block!important;font-size:12px!important;font-weight:700;color:#cfe0f5;margin:3px 0 0!important}body.race-fs .fs-rpm>div:first-child{height:24px!important;margin:0!important}",
"body.race-fs .fs-ctrl{grid-area:ctrl;width:100%!important;margin:0!important}body.race-fs .fs-ctrl>div:first-child{display:flex!important;margin:0 0 3px!important}body.race-fs .fs-ctrl>div:last-child{height:16px!important;margin:0!important}",
// !important on size: inline width:100% must never win again (the v126 bug)
"body.race-fs #drag-btn{grid-area:shift;width:100%!important;height:100%!important;min-height:88px;margin:0!important;padding:8px 6px!important;font-size:clamp(20px,4.5vw,30px)!important;font-weight:900;line-height:1.12;border-radius:20px;touch-action:manipulation;overflow-wrap:break-word}",
"body.race-fs #nos-btn{grid-area:nos;width:100%!important;height:100%!important;min-height:88px;margin:0!important;padding:8px 6px!important;font-size:clamp(16px,3.8vw,20px)!important;font-weight:900;line-height:1.12;border-radius:20px;touch-action:manipulation;overflow-wrap:break-word}",
"body.race-done #nos-btn{display:none!important}",
// keyboard hints: fine-pointer hover devices only, never touch phones
"#fs-hint{display:none!important}",
"body.race-fs #fs-hint{grid-area:hint;text-align:center;color:#8a93a3;font-size:12.5px;font-weight:700;letter-spacing:.4px}",
"body.race-fs #fs-hint b{color:#f5c542;background:rgba(20,25,34,.62) /* v5229 fs hint translucent slim, strip shows through */;border:1px solid rgba(42,48,56,.62);border-bottom-width:2px;border-radius:6px;padding:1px 7px;font-family:ui-monospace,monospace}",
"@media (hover:hover) and (pointer:fine) and (orientation:landscape){body.race-fs #fs-hint{display:block!important}}",
// portrait phones: full-width deck stacks, dash full width, buttons share row
"@media (orientation:portrait){body.race-fs #drag-body{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);grid-template-rows:auto minmax(0,1fr) auto auto auto auto auto auto;grid-template-areas:'exit exit' 'scene scene' 'progress progress' 'msg msg' 'dash dash' 'rpm rpm' 'ctrl ctrl' 'nos shift'}body.race-fs #fs-hint{display:none!important}body.race-fs #drag-btn{font-size:clamp(20px,6vw,27px)!important;min-height:96px}body.race-fs #nos-btn{font-size:clamp(16px,5vw,20px)!important;min-height:96px}body.race-fs #drag-dash svg{width:min(122px,30vw)!important}body.race-fs #drag-msg{max-height:46dvh}body.race-done #drag-msg{max-height:46dvh}}",
// short landscape (phone sideways): compact everything so labels stay on screen
"body.race-running #drag-body>#drag-call{display:none!important} /* v5685 ticker hard-off pass */",
"@media (orientation:landscape) and (max-height:560px){body.race-fs #drag-body{gap:5px 10px;padding:8px!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}body.race-fs #fs-exit{min-height:34px;padding:4px 12px}body.race-fs #drag-dash svg{width:min(76px,18vw)!important}body.race-fs #drag-btn{font-size:clamp(18px,4vw,23px)!important;min-height:64px}body.race-fs #nos-btn{font-size:clamp(15px,3.4vw,17px)!important;min-height:64px}body.race-fs .fs-rpm>div:first-child{height:14px!important}body.race-fs .fs-ctrl>div:last-child{height:10px!important}body.race-fs #drag-msg{max-height:40dvh;padding:4px 10px}body.race-done #drag-msg{max-height:46dvh}body.race-fs #fs-hint{font-size:11px}}",
// v199 AUTHORITATIVE POPOUT (owner v198 portrait: scene missing empty blue,
// dashboard only, EXIT overlapped POPOUT banner, hints overlapped). Cause:
// this injected sheet loads AFTER index.html, so its .fs-keep display:block
// resurrected ctrl/hint/STAGE rows index v197 hid, auto-placement squeezed
// scene, toggle stayed visible over EXIT. Fix lives HERE, last + highest
// specificity, both orientations: exit/call/scene/progress one column,
// scene fills ALL remaining height, dash/rpm inset overlays, panel only
// controls, toggle/ctrl/hint/duplicate buttons gone in popout.
"body.race-fs #fs-toggle{display:none!important}",
"body.race-running #jumpbar,body.race-fs #jumpbar,body.race-running #fs-toggle{display:none!important} /* v5013 nothing blocks: mode chrome never over pass/fs slip */",
"body.race-running #drag-vs,body.race-result #drag-vs,body.race-fs #drag-vs,body.race-running #rocket-demo-banner,body.race-result #rocket-demo-banner,body.race-fs #rocket-demo-banner,body.race-running #heritage-card,body.race-result #heritage-card,body.race-fs #heritage-card{display:none!important} /* v5085 nothing blocks: VS/rocket/heritage staging only, never over pass/result/fs slip */",
"body.race-fs #drag-body{position:absolute!important;inset:0!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(min(42dvh,320px),1fr)!important;grid-template-areas:'scene'!important /* v3421 popout scene row floor: strip never collapses to thin line in embed */;width:100%!important;height:100%!important;max-height:100%!important;padding:0 0 var(--cab-h,150px)!important;gap:0!important; /* c01 full-bleed */box-sizing:border-box!important;overflow:hidden!important}",
"body.race-fs #drag-body>*{display:none!important}",
"body.race-fs #drag-body>#fs-exit{display:block!important;position:absolute!important;grid-area:auto!important;top:44%!important;bottom:auto!important;right:21px!important;left:auto!important;transform:translateY(-50%)!important;z-index:13;min-height:28px!important;padding:2px 9px!important;font-size:11px!important;opacity:.48} /* v9669 EXIT raised to top-right of track, clear of YOUR BEST ghost (was 56% v5637); v9693 right 6->21px: shifted left 15px, clear of canvas RIVAL edge tag */ /* v4461 EXIT corner sky, never over lane */",
"body.race-fs #drag-body>#drag-call{display:block!important;position:absolute!important;top:calc(env(safe-area-inset-top,0px) + 88px)!important;left:50%!important;transform:translateX(-50%)!important;width:min(88%,560px)!important;max-width:min(88%,560px)!important;overflow:hidden!important;background:rgba(5,8,14,.62)!important;border:1px solid rgba(255,210,63,.35)!important;border-radius:999px!important;min-height:0!important;margin:0!important;padding:2px 10px!important;font-size:13px!important;line-height:1.3!important;text-align:center!important;white-space:normal!important;overflow-wrap:anywhere!important;pointer-events:none;z-index:11; /* v7533 nowrap!important earlier in rule beat normal: rival quote truncated one line */text-shadow:0 2px 8px #000} /* c02 call overlay */",
"body.race-fs #drag-body>#drag-scene{display:block!important;grid-area:scene!important;grid-column:1/-1!important;position:relative!important;width:100%!important;height:100%!important;min-height:min(42dvh,320px)!important; /* v3421 popout scene min-height floor */margin:0!important;align-self:stretch!important;overflow:hidden!important}",
"body.race-fs #drag-body>#drag-scene #drag-canvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;display:block!important}",
"body.race-fs #drag-body>#drag-progress{display:block!important;position:absolute!important;left:10px!important;right:10px!important;bottom:calc(var(--cab-h,150px) + 2px)!important;width:auto!important;height:6px!important;margin:0!important;z-index:9;opacity:.5} /* v4605 progress rail slim translucent, nothing blocks near lane */",
"body.race-fs #drag-body>.ctrlwrap,body.race-fs #drag-body>#fs-hint,body.race-fs #drag-body>#drag-btn,body.race-fs #drag-body>#nos-btn{display:none!important}",
"body.race-fs #drag-body>.rpmwrap{display:block!important;position:absolute!important;left:calc(50% - min(410px,38vw))!important;right:auto!important;width:min(820px,76vw)!important;bottom:calc(var(--cab-h,150px) + 8px)!important;z-index:8;pointer-events:none;margin:0!important} /* v5949 compact centered rpm */",
"body.race-fs #drag-body>#drag-dash{display:flex!important;position:absolute!important;left:calc(50% - min(410px,38vw))!important;right:auto!important;width:min(820px,76vw)!important;max-width:min(820px,76vw)!important;height:72px!important;max-height:72px!important;min-height:0!important;bottom:calc(var(--cab-h,150px) + 54px)!important;top:auto!important; /* v7533 dash clears rpm label (was overlapped/clipped) */z-index:9;padding:4px 18px!important;gap:10px!important;box-sizing:border-box!important;overflow:hidden!important;margin:0!important;justify-content:space-between!important;background:linear-gradient(180deg,rgba(10,18,36,.94),rgba(4,7,14,.94))!important;border:2px solid rgba(245,197,66,.55)!important;border-radius:14px!important} /* v5949 compact centered dash, no empty blue band */",
"body.race-fs #drag-body>#dec-bar{display:none!important;position:absolute!important;left:calc(50% - min(410px,38vw))!important;right:auto!important;width:min(820px,76vw)!important;max-width:min(820px,76vw)!important;bottom:calc(var(--cab-h,150px) + 132px)!important;top:auto!important;z-index:10;margin:0!important;padding:0!important;box-sizing:border-box!important} /* v9897 STREAK LADDER BAR PAINTS IN THE POPOUT (sweep decprobe finding): dec-bar was never fs-kept nor slotted, so the v199 hide-all rule beat decPaint's inline flex and the BANK IT / RUN IT choice never painted on the default race surface. Now: fs-keep tagged, parked in the done-msg band (a live decision and the result sheet never coexist), display owned by decPaint — its inline style is set with !important priority (index decPaint), which is the one author level above this sheet; this rule's none!important holds the bar shut whenever no decision is live. */",
"@media (orientation:portrait){body.race-fs #drag-body>#dec-bar{left:8px!important;width:calc(100dvw - 16px)!important;max-width:calc(100dvw - 16px)!important}}",
"@media (orientation:landscape) and (max-height:560px){body.race-fs #drag-body>#dec-bar{bottom:calc(var(--cab-h,150px) + 44px)!important}}",
"body.race-fs #drag-gear{white-space:nowrap!important;font-size:17px!important}body.race-fs #drag-dash>div:last-child{min-width:92px!important;flex:none!important}",
"body.race-fs #drag-body>#drag-dash svg{width:54px!important;height:54px!important;flex:none}",
"body.race-fs #drag-body>#drag-msg{display:none!important}",
"body.race-fs.race-done #drag-body>#drag-msg,body.race-fs.race-result #drag-body>#drag-msg{display:block!important;position:absolute!important;left:0!important;right:0!important;margin-inline:auto!important;transform:none!important;width:min(780px,94dvw)!important;max-width:min(780px,94dvw)!important;box-sizing:border-box!important;bottom:calc(var(--cab-h,150px) + 132px)!important;z-index:10;max-height:calc(100dvh - var(--cab-h,150px) - 144px)!important;overflow-y:auto!important;margin-top:0!important;margin-bottom:0!important} /* v3933 ROOT CAUSE left-clipped slip: index centered via left:50%+translateX(-50%), this later sheet reset left:10px but not transform, shifting panel half-width off-screen. Margin-auto centering, transform none, both sheets agree. */",
"@media (orientation:landscape) and (max-height:560px){body.race-fs #drag-body>#fs-exit{min-height:28px!important;padding:2px 10px!important}body.race-fs #drag-body>#drag-call{min-height:14px!important;font-size:11px!important;padding:0 8px!important}body.race-fs #drag-body>#drag-dash{bottom:calc(var(--cab-h,150px) + 28px)!important}body.race-fs .fs-rpm>div:last-child{display:none!important}}", /* v7533 short landscape: rpm label off, dash low */
/* v9847 (owner Dec 18, sideways-phone screenshots): the bottom-overlay
   dash sat exactly on the near lane — its 72px band covered the near
   car's wheels and lower body on every short landscape screen, and
   the result sheet was squeezed into a 162px scrolling window. On
   short landscape the dash cluster moves to the top-center sky gap
   between the lane plates (nothing lives there but sky), full width
   of the track stays visible, and the done-state sheet gets the
   scene's full height. An empty call pill never renders. */
"body.race-fs #drag-body>#drag-call:empty{display:none!important}",
"@media (orientation:portrait){body.race-fs #drag-body>#drag-call{top:calc(env(safe-area-inset-top,0px) + 118px)!important}}",
"@media (orientation:landscape) and (max-height:560px){body.race-fs #drag-body>#drag-dash{top:calc(env(safe-area-inset-top,0px) + 6px)!important;bottom:auto!important;left:50%!important;transform:translateX(-50%);width:min(352px,42vw)!important;max-width:min(352px,42vw)!important;height:60px!important;max-height:60px!important;padding:3px 12px!important}body.race-fs #drag-body>#drag-dash svg{width:42px!important;height:42px!important}body.race-fs #drag-mph{font-size:23px!important}body.race-fs #drag-body>#drag-call{top:calc(env(safe-area-inset-top,0px) + 74px)!important}}",
"body.race-fs.race-done #drag-body>#drag-msg,body.race-fs.race-result #drag-body>#drag-msg{bottom:calc(var(--cab-h,150px) + 12px)!important;max-height:calc(100dvh - var(--cab-h,150px) - 72px)!important}",
"@media(orientation:portrait){body.race-fs.race-done #drag-body>#drag-msg,body.race-fs.race-result #drag-body>#drag-msg{max-height:calc(100dvh - var(--cab-h,150px) - 194px)!important}} /* AR-CYCLE1 R1: portrait-only deeper cap so the re-docked CONTINUE? pill (arcade.js, top +68px in sheet states) never reaches the sheet headline; landscape keeps the v9978 -72px cap. v10040 D16: cap deepened -140px -> -194px in step with the pill's move to +122px (the result state carries the FULL plates, name rows ending ~118px, not the mini plates R1 measured) — the sheet headline still clears the pill's bottom edge (172px) with the same ~10px the R1 pairing held. */", /* v9978: the sheet's top edge is capped 48px lower than the v9949 cut — in phone landscape the sheet grew up to y=12 and its headline ran under the fs BACK pill (top-left, owner's Dec 26 screenshot) and the CONTINUE? pill's new top-center dock (v9978, index.html). With the cap the sheet top sits at ~y=60 on a 412px frame: BACK (moved to the deck's bottom-left shoulder in the fs result state) and the pill both clear every line the sheet can print. */
"@media (orientation:portrait){body.race-fs #drag-body>#drag-dash{left:8px!important;width:calc(100dvw - 16px)!important;max-width:calc(100dvw - 16px)!important;height:62px!important;max-height:62px!important;padding:3px 10px!important}body.race-fs #drag-body>.rpmwrap{left:8px!important;width:calc(100dvw - 16px)!important}body.race-fs #drag-body>#drag-dash svg{width:50px!important;height:50px!important}body.race-fs #drag-mph{font-size:24px!important}}",
"body.race-fs{--cab-btn:clamp(54px,min(17vw,13.5dvh),104px)!important;--cab-h:calc(var(--cab-btn) + 48px)!important /* c04 */;overflow:hidden!important}body.race-fs .race-card{position:fixed!important;inset:0!important;width:100dvw!important;height:100dvh!important;max-width:100dvw!important;max-height:100dvh!important;overflow:hidden!important}body.race-fs #drag-body{width:100dvw!important;height:100dvh!important;max-width:100dvw!important;max-height:100dvh!important;box-sizing:border-box!important;overflow:hidden!important}body.race-fs #cab-panel{display:flex!important;height:var(--cab-h)!important;max-height:34dvh!important}body.race-fs #drag-scene{min-height:0!important;min-width:0!important}" /* v205 popout fits viewport every state */,
/* v9949 GRID STRUCTURE PASS (audit fix 4): every post-race action sat
   below the fold — the slip paper is 664px and the button row under it
   bottomed at ~126% of frame height, so the player scrolled the msg
   panel ~240px to reach SHARE. Two moves, spacing only, no data cut:
   (1) DOCK — the action row (the drag-msg child that holds
   #rematch-btn) goes position:sticky bottom:0 inside the scrolling
   msg panel: it rides at the panel's visible bottom edge (panel
   bottom = 86% of frame) until its natural position scrolls into
   view, then rests in flow above the streak-ladder panel as before.
   Opaque ground so the slip never ghosts through it. (2) TIGHTEN —
   the fs slip's spacing (paper padding, masthead plate, row padding,
   trace width) trims ~7% of the paper's height; type and data are
   untouched (deeper cuts would shrink the printed slip below the
   readability the owner locked in v9895). */
"body.race-result #drag-msg>div:has(>#rematch-btn),body.race-done #drag-msg>div:has(>#rematch-btn){position:sticky!important;bottom:0!important;z-index:6!important;background:rgba(10,14,22,.97)!important;border-top:1px solid #232833!important;border-radius:8px!important;padding:8px 6px 6px!important}",
"body.race-fs.race-result #drag-msg .timeslip,body.race-fs.race-done #drag-msg .timeslip{padding:5px 10px 6px!important}",
"body.race-fs.race-result #drag-msg .timeslip>div:first-child,body.race-fs.race-done #drag-msg .timeslip>div:first-child{padding-bottom:3px!important;margin-bottom:5px!important}",
"body.race-fs.race-result #drag-msg .timeslip>div:first-child>span,body.race-fs.race-done #drag-msg .timeslip>div:first-child>span{padding:2px 8px 3px!important}",
"body.race-fs.race-result #drag-msg .timeslip td,body.race-fs.race-done #drag-msg .timeslip td{padding:0.2px 0!important}",
"body.race-fs.race-result #drag-msg .timeslip svg,body.race-fs.race-done #drag-msg .timeslip svg{width:88%!important;margin-left:auto!important;margin-right:auto!important}"
].join("\n");
document.head.appendChild(st);
function el(id){return document.getElementById(id);}
var __taggedDb=null,__taggedScene=null;
function tag(){
 var db=el("drag-body"); if(!db) return;
 if(__taggedDb===db&&__taggedScene===el("drag-scene")&&el("fs-exit")&&el("fs-hint")) return; /* v3421 tag cache: render() swaps scene node, that re-tags */
 var card=db.parentElement; if(card) card.classList.add("race-card");
 ["drag-scene","drag-progress","drag-dash","drag-msg","drag-btn","nos-btn","dec-bar"].forEach(function(id){
  var n=el(id); if(n&&n.parentElement===db) n.classList.add("fs-keep");
 });
 var rpmW=db.querySelector(".rpmwrap"); if(rpmW&&rpmW.parentElement===db){rpmW.classList.add("fs-keep","fs-rpm");}
 var cfW=db.querySelector(".ctrlwrap"); if(cfW&&cfW.parentElement===db){cfW.classList.add("fs-keep","fs-ctrl");}
 if(!el("fs-hint")){
  var hint=document.createElement("div"); hint.id="fs-hint"; hint.className="fs-keep";
  hint.innerHTML="<b>SPACE / ↑ / Q</b> SHIFT (burnout · launch · shift) &nbsp;·&nbsp; <b>N / → / A</b> NITROUS &nbsp;·&nbsp; <b>ENTER</b> start / rematch &nbsp;·&nbsp; <b>↑↓ / W S</b> select &nbsp;·&nbsp; <b>ESC</b> back &nbsp;·&nbsp; ⌨ Keys button rebinds everything &nbsp;·&nbsp; controller A=SHIFT B=NITROUS";
  db.appendChild(hint);
 }
 if(FS_BUTTON&&!CG&&!el("fs-toggle")&&card&&card.parentElement){
  var b=document.createElement("button"); b.id="fs-toggle"; b.type="button";
  b.setAttribute("aria-label","Pop out the race fullscreen, separate from the rest of Spool Club");
  b.textContent=STORE?"⛶ POPOUT RACE — race fills the screen, EXIT returns to the club":((window.matchMedia&&matchMedia("(pointer:coarse)").matches)?"⛶ POPOUT FULLSCREEN RACE — race only, EXIT returns to the club":"⛶ POPOUT FULLSCREEN RACE — SPACE shift · N nitrous · ESC exit");
  b.addEventListener("click",function(){enter(true);});
  card.parentElement.insertBefore(b,card);
 }
 if(!el("fs-exit")){
  var x=document.createElement("button"); x.id="fs-exit"; x.type="button"; x.className="fs-keep"; x.textContent="✕ EXIT RACE";
  x.addEventListener("click",function(){exit();});
  db.appendChild(x);
 }
 __taggedDb=db; __taggedScene=el("drag-scene");
 // classic phone layout keeps the full NITROUS label; deck shortens in enter()
}
function enter(requestFs){
 if(CG)return false; // CrazyGames: custom fullscreen prohibited, neutralized
 tag();
 var nb=el("nos-btn"); if(nb&&/one shot/.test(nb.textContent||""))nb.textContent="\u{1F525} NITROUS"; document.body.classList.add("race-fs"); document.body.classList.remove("race-done");
 if(exitTimer){clearTimeout(exitTimer);exitTimer=null;}
 if((requestFs||KIOSK)&&!STORE){
  // Native fullscreen where allowed; rejection (iPhone Safari, iframe
  // without allow) leaves the CSS popout filling the viewport — same race.
  try{var p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen({navigationUI:"hide"}); if(p&&p.then)p.then(function(){nativeFs=true;}).catch(function(){}); else if(document.fullscreenElement)nativeFs=true;}catch(e){
   try{var p2=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen(); if(p2&&p2.catch)p2.catch(function(){});}catch(e2){}
  }
  // Landscape lock only for landscape/kiosk surfaces, never portrait phones.
  try{if((KIOSK||window.innerWidth>=window.innerHeight)&&screen.orientation&&screen.orientation.lock){var q=screen.orientation.lock("landscape"); if(q&&q.catch)q.catch(function(){});}}catch(e){}
 }
 var x=el("fs-exit"); if(x&&x.focus&&!isPhone())x.focus({preventScroll:true}); repaint();
 return true;
}
function repaint(){try{window.dispatchEvent(new Event("resize"));}catch(e){} var f=function(){if(window.__spoolStartCanvas)window.__spoolStartCanvas();}; requestAnimationFrame(f); setTimeout(f,380);}
function exit(){
 var nb=el("nos-btn"); if(nb&&nb.textContent.trim()==="\u{1F525} NITROUS")nb.textContent="\u{1F525} NITROUS \u2014 one shot, fire in the orange window";
 document.body.classList.remove("race-fs"); document.body.classList.remove("race-done");
 if(exitTimer){clearTimeout(exitTimer);exitTimer=null;}
 nativeFs=false;
 try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock();}catch(e){}
 repaint();
}
function isFs(){return document.body.classList.contains("race-fs");}
function pressMain(){var b=el("drag-btn"); if(b)b.click();}
function pressNos(){var b=el("nos-btn"); if(b&&b.style.display!=="none")b.click();}
// Enter on staging, exit after timeslip/foul (slip stays readable in its own
// grid row, controls never covered; EXIT anytime, RACE AGAIN re-enters)
function maybeEnter(e){
 var t=e.target;
 if(t&&t.id==="drag-btn"&&/STAGE|RACE AGAIN/.test(t.textContent||"")) enter(true) /* v195 fullscreen popout DEFAULT race every device; CG neutralized in enter, store layout-only */;
 if(t&&t.id==="rematch-btn") enter(true);
}
document.addEventListener("pointerdown",maybeEnter,true); // v156: tap-down starts race + rebuilds button before click
document.addEventListener("click",function(e){
 var t=e.target;
 maybeEnter(e);
 // a focused button + SPACE would re-click on keyup: drop focus in the deck
 if(isFs()&&t&&(t.id==="drag-btn"||t.id==="nos-btn")&&t.blur) t.blur();
},true);
var obs=new MutationObserver(function(){
 tag();
 if(!isFs())return;
 var m=el("drag-msg"), b=el("drag-btn");
 var done=(m&&/TIMESLIP/.test(m.textContent||""))||(b&&/RACE AGAIN/.test(b.textContent||"")&&m&&/RED LIGHT/.test(m.textContent||""));
 if(done){
  if(!document.body.classList.contains("race-done")){document.body.classList.add("race-done"); if(m)m.scrollTop=0;}
  if(!exitTimer){exitTimer=setTimeout(exit,20000);}
 }
});
function boot(){
 tag();
 var db=el("drag-body"); if(db)obs.observe(db,{childList:true,subtree:true}); /* v3421 no characterData: clock text every frame fired tag() every frame */
 // Capture phase + stop: in fullscreen WE own race keys. index.html has its
 // own Space/N handler; without this, one laptop keypress shifted twice.
 document.addEventListener("keydown",function(e){
  var tagName=(e.target&&e.target.tagName)||"";
  if(/INPUT|SELECT|TEXTAREA/.test(tagName))return;
  if(e.code==="KeyF"&&!isFs()){enter(true);return;}
  if(window.__spoolKeys&&window.__spoolKeys.actionFor(e.code))return; // v158 device.js owns bound/alt keys (incl ArrowUp/Q/A/W/S) in + out of fullscreen
  if(!isFs())return; // outside fullscreen, index.html's handler is the one
  if(e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();exit();return;}
  if(e.repeat){ if(e.code==="Space"||e.code==="ShiftLeft"||e.code==="ShiftRight")e.preventDefault(); return; }
  // 4-button box: ▲▼ SELECT (never race), Space/Shift=amber SHIFT, N/→=red NITROUS, Enter=START
  if(e.code==="Space"||e.code==="ShiftLeft"||e.code==="ShiftRight"){e.preventDefault();e.stopImmediatePropagation();pressMain();}
  else if(e.code==="Enter"){var bb=el("drag-btn"); if(bb&&/STAGE|RACE AGAIN/.test(bb.textContent||"")){e.preventDefault();e.stopImmediatePropagation();pressMain();}}
  else if(e.code==="KeyN"||e.code==="ArrowRight"){e.preventDefault();e.stopImmediatePropagation();pressNos();}
 },true);
 document.addEventListener("keyup",function(e){
  if(isFs()&&e.code==="Space"){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 document.addEventListener("fullscreenchange",function(){
  // Browser/OS exit (Esc, gesture) closes the popout too — one surface.
  if(nativeFs&&!document.fullscreenElement&&isFs())exit();
  if(document.fullscreenElement)nativeFs=true;
 });
 window.addEventListener("gamepadconnected",function(){if(!padRaf)padLoop();});
/* ---- v9848 AAA pass 2: suspend / Quick-Resume survival ----
   A mid-race suspend (app switched, tab hidden, console Quick Resume)
   used to lose the race silently — race state lived only in memory.
   Now the matchup is snapshotted to sessionStorage the moment the page
   hides mid-race, and on return the player lands back at STAGING with
   the same cars and a plain notice. Nothing was settled, so nothing is
   lost: coins, streak and ladder only move at the finish line. */
var SNAP_KEY="spoolclub_race_snap";
function snapRace(){
 try{
  if(!(document.body.classList.contains("race-live")||document.body.classList.contains("race-fs")))return;
  var st=window.__spoolP2&&window.__spoolP2.state?window.__spoolP2.state():null;
  if(!st||!st.pick||st.phase==="done")return;
  sessionStorage.setItem(SNAP_KEY,JSON.stringify({at:Date.now(),pick:st.pick,rival:st.rival,phase:st.phase}));
 }catch(e){}
}
function resumeRace(){
 try{
  var raw=sessionStorage.getItem(SNAP_KEY); if(!raw)return;
  sessionStorage.removeItem(SNAP_KEY);
  var s=JSON.parse(raw); if(!s||!s.pick||Date.now()-s.at>10*60*1000)return;
  var sel=document.getElementById("drag-car");
  if(sel&&sel.value!==s.pick){ sel.value=s.pick; sel.dispatchEvent(new Event("change")); }
  if(window.__spoolP2&&s.rival)window.__spoolP2.setRival(s.rival);
  var d=document.getElementById("drag-body"); if(d)d.scrollIntoView({block:"start"});
  var b=document.getElementById("drag-btn"); if(b)b.click();
  setTimeout(function(){ var m=document.getElementById("drag-msg"); if(m)m.innerHTML="⏸️ <b>RACE INTERRUPTED</b> — the app was suspended, so this run was voided back to staging. Same cars, no coins lost. Stage it again when ready."; },600);
 }catch(e){}
}
document.addEventListener("visibilitychange",function(){ if(document.hidden)snapRace(); else setTimeout(resumeRace,350); });
window.addEventListener("pagehide",snapRace);
setTimeout(resumeRace,2500);
window.__spoolSnap={snap:snapRace,resume:resumeRace,key:SNAP_KEY};
 if(navigator.getGamepads&&navigator.getGamepads().some(Boolean))padLoop();
}
function padLoop(){
 padRaf=requestAnimationFrame(padLoop);
 if(document.hidden)return; /* v226 gamepad pauses hidden */
 var pads=navigator.getGamepads?navigator.getGamepads():[];
 for(var i=0;i<pads.length;i++){
  var gp=pads[i]; if(!gp)continue;
  // Standard mapping: 0=A/cross,1=B/circle,5=RB/R1,7=RT/R2 throttle,9=start.
  // Wheels: paddle shifters commonly map to 4/5, pedals to axes 1/2 or buttons 6/7.
  var btn=function(n){return !!(gp.buttons[n]&&gp.buttons[n].pressed);};
  var throttle=btn(7)||(gp.axes&&gp.axes.length>2&&gp.axes[2]<-0.5);
  var shift=btn(0)||btn(5)||btn(4);
  var nos=btn(1)||btn(2);
  var start=btn(9);
  var dup=btn(12), ddown=btn(13); /* v9894: D-pad up/down = the streak decision (BANK IT / RUN IT) while a decision is live; the pad SELECT button (8) stays unmapped — the deck is deaf to SELECT between green and stripe */
  var prev=padPrev[i]||{};
  if((shift||throttle)&&!prev.main)pressMain();
  if(nos&&!prev.nos)pressNos();
  if(start&&!prev.start){var bb=el("drag-btn"); if(bb&&/STAGE|RACE AGAIN/.test(bb.textContent||""))pressMain(); else enter(true);}
  if(window.__spoolDecision){ if(dup&&!prev.dup)window.__spoolDecision("up"); if(ddown&&!prev.ddown)window.__spoolDecision("down"); }
  padPrev[i]={main:shift||throttle,nos:nos,start:start,dup:dup,ddown:ddown};
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
window.__spoolRaceFs={version:229,enter:enter,exit:exit,isFs:isFs,kiosk:KIOSK,isPhone:isPhone,crazyGames:CG,store:STORE};
})();
