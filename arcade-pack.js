/* v9837 ARCADE COMPLETENESS PACK screens (owner, Dec 17, 2026):
   champion ENDING after the Crew Bracket final (Boss Ricky beaten),
   a CREDITS ROLL over the night track (after the ending, and from
   the MENU hub), and a HOW TO PLAY screen on the hub. Every screen
   is a fixed one-viewport overlay: the page never scrolls. SELECT /
   tap / Esc / BACK skips the credits; everything returns to the hub.
   Story beats use only the three established crew: Mia "Boost"
   Reyes, Dex "Dial-In" Park, Ricky "King" Valdez.
   v9839 (owner Dec 18, 2026 01:32 MST): the roll now settles into
   the FINALE — one composed scene (art/credits-finale.webp: KONG +
   Mia at the strip, fireworks) with the live credits text at the
   left, the fleet parade still rolling along the bottom, Mia's
   coda as a speech bubble from the Mia in the scene, and the KONG
   VICTORY DANCE living ONLY behind the ENCORE tag (never forced).
   A strip-at-night engine bed (sfx.stripBed) runs under the roll
   from its first second and eases down under the finale. */
(function(){"use strict";
var css=[
".sp-overlay{position:fixed;inset:0;height:100dvh;z-index:15000;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:14px;box-sizing:border-box;color:#eef3fb;font-family:inherit}", /* v9911: 100dvh pins the overlay to the VISIBLE viewport — inset:0 alone tracks the layout viewport, which on the owner phone left bottom-anchored strips below the fold */
".sp-overlay.open{display:flex}",
"#spool-ending{background:linear-gradient(180deg,rgba(4,6,14,.72),rgba(4,6,14,.93)),url(art/nightmeet-backdrop-land.webp?v=9878) center/cover}",
"#spool-credits{background:linear-gradient(180deg,rgba(4,6,14,.55),rgba(4,6,14,.88)),url(art/nightmeet-backdrop-land.webp?v=9878) center/cover;overflow:hidden}",
"@media(orientation:portrait){#spool-ending,#spool-credits{background-image:linear-gradient(180deg,rgba(4,6,14,.6),rgba(4,6,14,.9)),url(art/nightmeet-backdrop-port.webp?v=9878)}}",
".sp-trophy{font-size:clamp(44px,10dvh,84px);line-height:1;filter:drop-shadow(0 0 22px rgba(245,184,65,.8))}",
".sp-h{font-weight:900;font-style:italic;letter-spacing:.04em;color:#f5b841;font-size:clamp(24px,6.2vw,44px);text-shadow:0 0 18px rgba(245,184,65,.55),0 3px 0 #000;margin:6px 0 2px}",
".sp-sub{color:#c8d4e6;font-size:clamp(13px,2.6vw,17px);font-weight:700;margin:2px 0}",
".sp-quote{max-width:560px;background:rgba(255,255,255,.92);color:#141414;border:2px solid #f5b841;border-radius:14px;padding:9px 13px;font-weight:900;font-style:italic;font-size:clamp(14px,3vw,18px);box-shadow:4px 4px 0 rgba(0,0,0,.45);margin:10px 0 4px}",
".sp-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px}",
".sp-btn{min-height:48px;padding:10px 20px;border-radius:12px;border:2px solid #00f0ff;background:rgba(8,20,30,.92);color:#aef4ff;font-weight:900;font-size:15px;letter-spacing:.04em;cursor:pointer;touch-action:manipulation}",
".sp-btn.gold{border-color:#f5b841;color:#ffd23f;background:rgba(30,22,2,.92)}",
".sp-btn:active{transform:scale(.96)}",
"#spool-credits .roll-clip{position:absolute;left:0;right:0;top:9dvh;bottom:calc(116px + env(safe-area-inset-bottom,0px));overflow:hidden;z-index:1}" /* v10041: roll clears the taller 108px parade lane */,
"#spool-credits .roll{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;align-items:center;gap:2.2dvh;padding:0 16px;will-change:transform}",
"#spool-credits.play .roll{animation:spRoll 60s linear forwards}",
"@keyframes spRoll{from{transform:translateY(calc(91dvh - 116px - env(safe-area-inset-bottom,0px)))}to{transform:translateY(-100%)}}",
"@media(prefers-reduced-motion:reduce){#spool-credits.play .roll{animation-duration:100s}}",
/* CREDITS FLEET PARADE (owner Dec 17, 2026 19:22 MST): the whole
   roster victory-laps the bottom band, fastest first (quarter-mile
   ranking order), wheels under the at-speed motion-blur treatment */
"#spool-credits .parade,#spool-finale .parade{position:absolute;left:0;right:0;bottom:env(safe-area-inset-bottom,0px);height:108px;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,rgba(3,5,10,0),rgba(3,5,10,.52) 34%);border-top:2px solid rgba(245,184,65,.22);z-index:1}", /* v9911: lane lifted by the safe-area inset so the car strip is never under the phone's gesture bar */
"#spool-credits .parade::after,#spool-finale .parade::after{content:'';position:absolute;left:0;right:0;bottom:7px;height:4px;background:repeating-linear-gradient(90deg,rgba(245,184,65,.5) 0 26px,transparent 26px 52px)}",
"#spool-credits .parade canvas.parade-cv,#spool-finale .parade canvas.parade-cv{position:absolute;left:0;top:0;width:100%;height:100%}", /* v9891: the CSS img glide (paradeDrive) is retired — the parade is drawn on one canvas per lane through the wheel system, wheels turning at ground speed */
"#spool-credits .sp-skip{z-index:3;bottom:calc(120px + env(safe-area-inset-bottom,0px))}", /* v10041: SKIP docks ABOVE the parade lane, never over a car */
/* CREDITS FINALE (owner Dec 18, 2026 01:32 MST): after the parade
   the credits settle into ONE composed scene — KONG + Mia at the
   strip under fireworks (art/credits-finale.webp, a single scene
   with a single light, NOT a collage) — the live credits text at
   the left over the open strip, the fleet parade still rolling
   along the bottom band, Mia's coda as a speech bubble from the
   Mia in the scene, and the dance waiting behind the ENCORE tag.
   The backdrop is right-anchored so KONG + Mia hold the frame in
   portrait; the text rides the dark strip at the left. */
"#spool-finale{background:#04060e url(art/credits-finale.webp) right center/cover;overflow:hidden;justify-content:center;align-items:flex-start;text-align:left;padding:0}",
"@media(orientation:portrait){#spool-finale{background-position:72% center}}",
".fin-scrim{position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,5,10,.80) 0%,rgba(3,5,10,.48) 36%,rgba(3,5,10,0) 60%);z-index:1;pointer-events:none}",
"@media(orientation:portrait){.fin-scrim{background:linear-gradient(180deg,rgba(3,5,10,.78) 0%,rgba(3,5,10,.42) 48%,rgba(3,5,10,0) 74%)}}",
".fin-text{position:relative;z-index:2;margin-left:clamp(14px,4vw,54px);max-width:min(440px,48vw);display:flex;flex-direction:column;gap:.85dvh;text-align:left;padding-bottom:128px}",
"@media(orientation:portrait){.fin-text{max-width:88vw;margin-top:-10dvh;gap:.5dvh}.fin-h{margin-top:.6dvh}.fin-thanks{margin-top:.7dvh;white-space:normal;font-size:clamp(13px,5.2vw,23px)}}" /* v10041: the thank-you line wraps inside the phone column instead of running off the right edge (audit D8) */, /* AR-C4 (Cycle 4): the portrait column was hoisted -16dvh so the fin-head sat at y-3 (top border off-screen) while the column's last line (FREE FOREVER, y676-688 at 412x915) landed in the portrait bubble's band (top 682) — the bubble covered the line's lower half. Portrait-only fit: hoist eased to -10dvh, gaps and section margins tightened inside the same media query so the head lands at y~63 (clear of the nav's 56px bottom) and FREE FOREVER ends ~9px above the bubble's tail tip. Landscape rules untouched — the landscape finale is byte-faithful. */
".fin-head{align-self:flex-start;border:2px solid #ff1e8a;border-radius:10px;padding:4px 12px;color:#7df3ff;font-weight:900;letter-spacing:.06em;font-size:clamp(12px,3.2dvh,21px);background:rgba(4,6,14,.55);text-shadow:0 2px 0 #000;white-space:nowrap}",
".fin-h{color:#00f0ff;font-weight:900;letter-spacing:.14em;font-size:clamp(11px,2.8dvh,18px);text-shadow:0 2px 0 #000;margin-top:1.1dvh}",
".fin-h:first-of-type{margin-top:.4dvh}",
".fin-name{color:#fff;font-weight:900;font-size:clamp(12px,2.9dvh,19px);text-shadow:0 2px 0 #000;line-height:1.15}",
".fin-name span{color:#c8d4e6;font-weight:700;font-size:.78em;letter-spacing:.02em}",
".fin-gold{color:#f5b841;font-weight:900;font-style:italic;font-size:clamp(16px,4.4dvh,30px);text-shadow:0 0 16px rgba(245,184,65,.6),0 3px 0 #000;line-height:1.1}",
".fin-gold .fin-with{color:#fff;font-style:normal;font-size:.52em;letter-spacing:.18em;vertical-align:.35em}",
".fin-thanks{color:#ffd23f;font-weight:900;letter-spacing:.05em;font-size:clamp(13px,3.4dvh,23px);text-shadow:0 0 16px rgba(245,184,65,.55),0 2px 0 #000;margin-top:1.4dvh;white-space:nowrap}",
".fin-small{color:#9fb0c3;letter-spacing:.18em;font-size:clamp(8.5px,1.9dvh,11px);font-weight:900}",
".fin-bubble{position:absolute;right:27%;top:12%;z-index:3;max-width:min(300px,36vw);background:rgba(255,255,255,.94);color:#141414;border:2px solid #ff1e8a;border-radius:14px;padding:9px 13px;font-weight:900;font-style:italic;font-size:clamp(13px,2.8dvh,17px);box-shadow:4px 4px 0 rgba(0,0,0,.45);opacity:0;transform:translateY(8px);transition:opacity .4s,transform .4s;pointer-events:none}",
".fin-bubble::after{content:'';position:absolute;right:34px;bottom:-9px;width:16px;height:16px;background:inherit;border-right:2px solid #ff1e8a;border-bottom:2px solid #ff1e8a;transform:rotate(45deg) skew(8deg,8deg)}",
".fin-bubble.on{opacity:1;transform:translateY(0)}",
".fin-bubble small{display:block;font-style:normal;font-size:10px;letter-spacing:.07em;color:#555;margin-top:2px}",
"@media(orientation:portrait){.fin-bubble{left:auto;right:4%;top:auto;bottom:244px;max-width:62vw}.fin-bubble::after{right:34px;left:auto;bottom:auto;top:-9px;border:none;border-right:2px solid #ff1e8a;border-top:2px solid #ff1e8a}}" /* v10041: portrait bubble re-seated above the raised encore/controls stack, right side under Mia in the scene */,
"@media(orientation:landscape) and (max-height:520px){.fin-head{margin-left:104px}}",
".fin-encore{position:absolute;right:12px;bottom:176px;z-index:3;display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;border:2px solid #00f0ff;background:rgba(5,10,18,.9);color:#fff;cursor:pointer;text-align:left;box-shadow:0 0 14px rgba(0,240,255,.35);animation:encPulse 1.6s ease-in-out infinite;touch-action:manipulation}",
"@keyframes encPulse{0%,100%{box-shadow:0 0 8px rgba(0,240,255,.25)}50%{box-shadow:0 0 20px rgba(0,240,255,.6)}}",
".fin-encore img{height:36px;width:36px;object-fit:cover;border-radius:7px;border:1px solid #f5b841}",
".fin-encore b{display:block;font-size:12.5px;letter-spacing:.05em;line-height:1.15}",
".fin-encore i{display:block;font-style:normal;color:#7df3ff;font-size:10px;font-weight:900;letter-spacing:.14em}",
".fin-controls{position:absolute;right:12px;bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:3;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}" /* v10041: finale controls dock ABOVE the parade lane */,
"@media(prefers-reduced-motion:reduce){.fin-encore{animation:none}}",
/* KONG VICTORY DANCE — the ENCORE (restored behind the finale's
   tag only, owner Dec 18, 2026 01:32 MST). It is NEVER forced:
   the roll and the finale play without it, and it opens only when
   a viewer taps the ENCORE tag. Its own exit returns to the
   finale, not the hub. */
"#spool-dance{background:radial-gradient(ellipse at 50% 30%,rgba(245,184,65,.16),transparent 55%),linear-gradient(180deg,rgba(4,6,14,.88),rgba(4,6,14,.97)),url(art/nightmeet-backdrop-land.webp?v=9878) center/cover;overflow:hidden}",
".dance-glow{position:absolute;top:6%;width:34dvh;height:34dvh;border-radius:50%;filter:blur(30px);opacity:.5;pointer-events:none;z-index:0}",
".dance-glow.g1{left:6%;background:#ff1e8a;animation:dPulse .938s ease-in-out infinite alternate}",
".dance-glow.g2{right:6%;background:#00f0ff;animation:dPulse .938s ease-in-out infinite alternate-reverse}",
"@keyframes dPulse{from{opacity:.28;transform:scale(.92)}to{opacity:.55;transform:scale(1.06)}}",
/* stage light beams sweeping the King (palette-locked, screen blend) */
".dance-beam{position:absolute;top:-14%;width:46dvh;height:86dvh;clip-path:polygon(43% 0,57% 0,100% 100%,0 100%);filter:blur(7px);mix-blend-mode:screen;opacity:.34;pointer-events:none;z-index:0;transform-origin:50% 0}",
".dance-beam.b1{left:0;background:linear-gradient(180deg,rgba(255,30,138,.5),rgba(255,30,138,0) 72%);animation:dBeamL 3.75s ease-in-out infinite alternate}",
".dance-beam.b2{right:0;background:linear-gradient(180deg,rgba(0,240,255,.5),rgba(0,240,255,0) 72%);animation:dBeamR 3.75s ease-in-out infinite alternate}",
"@keyframes dBeamL{from{transform:rotate(-11deg)}to{transform:rotate(13deg)}}",
"@keyframes dBeamR{from{transform:rotate(11deg)}to{transform:rotate(-13deg)}}",
"#dance-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}",
".dance-stage{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2dvh;z-index:2}",
/* THE KING HIMSELF, DANCING — a real full-body performance on
   video (owner Dec 18, 2026: "Use kong actual dance moves, not
   a card!"). The clip (art/kong-victory-dance) was generated
   from KONG's canonical form: he rises from the throne, stomps,
   chest-pops, spins and lands the victory pose. It fills the
   screen frame edge to edge; the canonical still sits under it
   as poster/fallback, so a clip that cannot load or play never
   leaves a broken frame — the King is simply there, still. */
".dance-screen{position:relative;height:min(58dvh,150vw);aspect-ratio:9/16;max-width:88vw;flex:none;border-radius:16px;overflow:hidden;background:#04060e;box-shadow:0 0 34px rgba(245,184,65,.40),0 14px 30px rgba(0,0,0,.65)}",
".dance-poster{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 32%;display:block}",
".dance-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}",
".dance-screen.novid .dance-vid{display:none}",
".dance-cap{color:#ffd23f;font-weight:900;font-style:italic;letter-spacing:.05em;font-size:clamp(17px,4.4vw,28px);text-shadow:0 0 16px rgba(245,184,65,.6),0 3px 0 #000;text-align:center;animation:dCapPop 3.75s ease-out infinite}",
"@keyframes dCapPop{0%{transform:scale(1.14)}9%{transform:scale(1)}100%{transform:scale(1)}}",
".dance-sub{color:#c8d4e6;font-size:clamp(12px,2.4vw,14.5px);font-weight:700;text-align:center}",
"@media(prefers-reduced-motion:reduce){.dance-glow,.dance-beam,.dance-cap{animation:none}}",
".roll .r-logo{width:min(300px,62vw)}",
".roll .r-small{color:#9fb0c3;letter-spacing:.24em;font-size:12px;font-weight:900}",
".roll .r-big{color:#fff;font-weight:900;font-style:italic;font-size:clamp(20px,4.6vw,32px);text-shadow:0 2px 0 #000}",
".roll .r-gold{color:#f5b841;font-weight:900;font-style:italic;font-size:clamp(22px,5.4vw,38px);text-shadow:0 0 16px rgba(245,184,65,.6),0 3px 0 #000}",
".roll .r-name{color:#eef3fb;font-weight:900;font-size:clamp(16px,3.6vw,24px)}",
".roll .r-role{color:#9fb0c3;font-size:clamp(12px,2.4vw,15px);font-weight:700;margin-top:-1.9dvh}",
".roll .r-legal{display:flex;flex-direction:column;align-items:center;gap:.7dvh;border-top:2px solid rgba(245,184,65,.35);padding-top:2.2dvh;margin-top:1.2dvh}", /* v9911 credits finish: the legal lines close the roll as one ruled block, not loose lines adrift */
".roll .r-copy{color:#9fb0c3;font-size:11px;font-weight:700;letter-spacing:.06em;line-height:1.55;max-width:92vw}",
".sp-skip{position:absolute;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2}",
/* HOW TO PLAY: one screen, both orientations */
"#spool-howto{background:linear-gradient(180deg,rgba(5,8,16,.94),rgba(5,8,16,.98));justify-content:flex-start;padding-top:max(10px,env(safe-area-inset-top))}",
".how-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:100%;max-width:860px;margin:8px 0}",
".how-cell{background:rgba(16,22,38,.9);border:1px solid rgba(55,200,255,.35);border-radius:13px;padding:8px 6px}",
".how-cell .g{font-size:clamp(19px,4.4dvh,30px);line-height:1.1}",
".how-cell b{display:block;font-size:clamp(12px,2.6vw,15px);letter-spacing:.05em;margin:2px 0}",
".how-cell span{font-size:clamp(10.5px,2.2vw,12.5px);color:#9fb0c3;line-height:1.3;display:block}",
".how-rules{max-width:720px;text-align:left;font-size:clamp(12.5px,2.7vw,15.5px);line-height:1.42;font-weight:700;color:#e8ecf1}",
".how-rules b{color:#f5b841}",
".how-rules div{margin:5px 0}",
"@media(orientation:landscape) and (max-height:520px){.how-grid{grid-template-columns:repeat(4,minmax(0,1fr));margin:5px 0}.how-cell{padding:5px}.how-rules{font-size:12.5px;line-height:1.35}.how-rules div{margin:3px 0}}",
"@media(max-width:560px){.how-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}"
].join("\n");
var st=document.createElement("style");st.id="pack-css";st.textContent=css;document.head.appendChild(st);

function el(id){return document.getElementById(id);}
function mk(id,html){ var d=document.createElement("div"); d.id=id; d.className="sp-overlay"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label",id.replace(/^spool-/,"").replace(/-/g," ")); d.innerHTML=html; document.body.appendChild(d); return d; } /* v10041 hardening: pack overlays carry dialog semantics */

var ending=mk("spool-ending","");
var credits=mk("spool-credits",
 '<div class="roll-clip"><div class="roll" aria-label="Spool Club credits">'+
 '<img class="r-logo" src="art/logo-primary-alpha-768.webp" alt="Spool Club">'+
 '<div class="r-small">A SPOOL CLUB ARCADE</div>'+
 '<div class="r-big" style="margin-top:2dvh">STARRING THE CREW</div>'+
 '<div class="r-name">NEALON “FIRST PASS” RYAN</div><div class="r-role">First Pass · the Bracket Opener</div>'+
 '<div class="r-name">MIA “BOOST” REYES</div><div class="r-role">Neon Crew · the Quarter Final</div>'+
 '<div class="r-name">DEX “DIAL-IN” PARK</div><div class="r-role">Dial Syndicate · the Semi Final</div>'+
 '<div class="r-name">RICKY “KING” VALDEZ</div><div class="r-role">Turbo King · the Final Boss</div>'+
 '<div class="r-name">ZEKE “ZILLA” MARLOW</div><div class="r-role">The Wrench · every build on the strip</div>'+
 '<div class="r-name">QUESTON “THE STANDARD” RYAN</div><div class="r-role">Founder · the Standard Run</div>'+
 '<div class="r-name">K “THE FLAGGER”</div><div class="r-role">The Flagger · the starting line</div>'+
 '<div class="r-name">THE KEEPER</div><div class="r-role">The Prize Counter</div>'+
 '<div class="r-big" style="margin-top:2dvh">GAME BY</div>'+
 '<div class="r-gold">KONG</div>'+
 '<div class="r-big" style="margin-top:1dvh">WITH</div>'+
 '<div class="r-gold">ZILLA</div>'+
 '<div class="r-big" style="margin-top:2dvh">ANNOUNCER</div>'+
 '<div class="r-name">THE VOICE OF THE STRIP</div><div class="r-role">an original synthesized voice</div>'+
 '<div class="r-big" style="margin-top:2dvh">PRODUCED BY</div>'+
 '<div class="r-name">KONG</div>'+
 '<div class="r-copy" style="margin-top:1dvh">Built on SPOOL CORE</div>'+ /* v9909 FINISH PATCH (owner ruling 5): the family credit form — Pass 1 (Dec 25, legal-once law): the LLC tail came off this line; the credits' single LLC occurrence is the © line in the legal block below */
 '<div class="r-small" style="margin-top:3.5dvh">CREATED BY</div>'+
 '<div class="r-gold">Queston Ryan</div>'+
 '<div class="r-gold" style="margin-top:3.5dvh">THANK YOU FOR PLAYING</div>'+
 '<div class="r-legal">'+
 '<div class="r-small">SPOOL CLUB · FREE FOREVER</div>'+
 '<div class="r-copy">© 2026 Queston Safety Systems LLC. All rights reserved.</div>'+
 '</div>'+
 '</div></div>'+
 '<div class="parade" id="parade-lane" aria-hidden="true"></div>'+
 '<button type="button" class="sp-btn sp-skip" id="credits-skip">SELECT ▸ SKIP</button>');

/* CREDITS FINALE — the composed scene (owner Dec 18, 2026
   01:32 MST). Plays ONLY when the credits roll finishes naturally;
   skipping the credits never reaches it. One composed scene as the
   full-bleed backdrop (art/credits-finale.webp — KONG huge, arms
   folded, full-body Mia in her firesuit beside him with her car,
   fireworks over the strip), the live credits text at the left,
   the fleet parade still rolling along the bottom band, Mia's
   coda as a speech bubble from the Mia in the scene, and the
   ENCORE tag bottom-right. The dance itself lives in the overlay
   after this one and opens ONLY from that tag. */
var finale=mk("spool-finale",
 '<div class="fin-scrim"></div>'+
 '<div class="fin-text">'+
 '<div class="fin-head">★ THE CREW &amp; CREDITS ★</div>'+
 '<div class="fin-h">STARRING THE CREW</div>'+
 '<div class="fin-name">NEALON “FIRST PASS” RYAN <span>— First Pass</span></div>'+
 '<div class="fin-name">MIA “BOOST” REYES <span>— Neon Crew</span></div>'+
 '<div class="fin-name">DEX “DIAL-IN” PARK <span>— Dial Syndicate</span></div>'+
 '<div class="fin-name">RICKY “KING” VALDEZ <span>— Turbo King</span></div>'+
 '<div class="fin-name">ZEKE “ZILLA” MARLOW <span>— The Wrench</span></div>'+
 '<div class="fin-name">QUESTON “THE STANDARD” RYAN <span>— Founder</span></div>'+
 '<div class="fin-name">K “THE FLAGGER” <span>— the starting line</span></div>'+
 '<div class="fin-name">THE KEEPER <span>— the Prize Counter</span></div>'+
 '<div class="fin-h">GAME BY</div>'+
 '<div class="fin-gold">KONG <span class="fin-with">WITH</span> ZILLA</div>'+
 '<div class="fin-h">ANNOUNCER</div>'+
 '<div class="fin-name">THE VOICE OF THE STRIP <span>(synthesized voice)</span></div>'+
 '<div class="fin-h">PRODUCED BY</div>'+
 '<div class="fin-name">KONG</div>'+
 '<div class="fin-small">Built on SPOOL CORE</div>'+ /* v9909 ruling 5: family credit form in the settled finale too — Pass 1 (Dec 25, legal-once law): LLC tails removed here as well; the finale follows the roll, whose legal block carries the one LLC line */
 '<div class="fin-h">CREATED BY</div>'+
 '<div class="fin-name">QUESTON RYAN</div>'+
 '<div class="fin-thanks">★ THANK YOU FOR PLAYING ★</div>'+
 '<div class="fin-small">SPOOL CLUB · FREE FOREVER</div>'+
 '</div>'+
 '<div class="fin-bubble" id="fin-bubble">“Cute. Now do a perfect shift.”<small>— MIA “BOOST” REYES · NEON CREW</small></div>'+
 '<button type="button" class="fin-encore" id="fin-encore"><img data-lt-src="art/kong-canonical.webp" alt=""><span><b>KONG VICTORY DANCE</b><i>ENCORE AVAILABLE</i></span></button>'+
 '<div class="fin-controls"><button type="button" class="sp-btn gold" id="fin-home">◀ BACK TO CLUB</button><button type="button" class="sp-btn" id="fin-skip">SELECT ▸ SKIP</button></div>'+
 '<div class="parade" id="finale-lane" aria-hidden="true"></div>');
/* KONG VICTORY DANCE — the ENCORE overlay. Behind the finale's
   tag only: it plays when a viewer taps the tag, never on its
   own, and its exit returns to the finale. The star is a real
   full-body performance on video — KONG generated from his
   canonical form (owner Dec 18, 2026: "Use kong actual dance
   moves, not a card!"), stomping, chest-popping, spinning and
   landing the victory pose on his throne platform, with stage
   beams and confetti bursts over the top. The canonical still
   under the video is the fallback if the clip can't play. The
   track is the original in-house WebAudio composition below —
   every sound synthesized in code, no samples, no borrowed
   melody; the clip itself is muted in the page so the toggles
   keep governing the sound. */
var dance=mk("spool-dance",
 '<div class="dance-beam b1"></div><div class="dance-beam b2"></div>'+
 '<div class="dance-glow g1"></div><div class="dance-glow g2"></div>'+
 '<canvas id="dance-fx" aria-hidden="true"></canvas>'+
 '<div class="dance-stage"><div class="dance-screen" id="dance-screen">'+
 '<img class="dance-poster" data-lt-src="art/kong-canonical.webp" alt="KONG — the warrior-king" draggable="false">'+
 '<video class="dance-vid" id="dance-vid" muted loop playsinline preload="none" aria-label="KONG performing his victory dance"><source src="art/kong-victory-dance.webm" type="video/webm"><source src="art/kong-victory-dance.mp4" type="video/mp4"></video></div>'+
 '<div class="dance-cap" id="dance-cap">🕺 KONG VICTORY DANCE 🦍</div>'+
 '<div class="dance-sub">You stayed to the end of the roll — the King dances for you.<br>Hidden encore: it only plays for those who ask for it.</div>'+
 '<div class="sp-row"><button type="button" class="sp-btn gold" id="dance-exit">SELECT ▸ BACK TO THE CREDITS</button></div></div>');
/* dance video control: play from the top when the encore opens,
   pause whenever it closes, and if the clip cannot load or play
   the screen falls back to the canonical still (never a broken
   frame). The clip is muted in the page — TRK below is the sound. */
function danceVidFallback(){ var sc=el("dance-screen"); if(sc) sc.classList.add("novid"); }
function danceVidPlay(){
 var v=el("dance-vid"); if(!v) return;
 var sc=el("dance-screen"); if(sc) sc.classList.remove("novid"); /* v9961: every ask is a FRESH attempt — the fallback latch left by any earlier transient (a hiccuped preload at page load, a rejected play) must not hide a clip that can play now; the still returns only if THIS attempt genuinely fails */
 try{ if(v.networkState===3||v.error) v.load(); }catch(e){} /* a failed resource selection (NETWORK_NO_SOURCE) never retries on play() alone — re-run selection so a recovered network/SW can still deliver the clip */
 try{ v.currentTime=0; }catch(e){}
 try{ var pr=v.play(); if(pr&&pr.catch) pr.catch(function(){ danceVidFallback(); }); }catch(e){ danceVidFallback(); }
}
function danceVidStop(){ var v=el("dance-vid"); if(v){ try{ v.pause(); }catch(e){} } }
(function(){
 var v=el("dance-vid"); if(!v) return;
 v.addEventListener("error",danceVidFallback);
 var ss=v.querySelectorAll("source");
 if(ss.length) ss[ss.length-1].addEventListener("error",danceVidFallback);
})();
var howto=mk("spool-howto",
 '<div class="sp-h" style="font-size:clamp(20px,4.6vw,32px)">HOW TO PLAY</div>'+
 '<div class="how-grid">'+
 '<div class="how-cell"><div class="g">●</div><b style="color:#ffd23f">SELECT</b><span>Confirm · start · menu</span></div>'+
 '<div class="how-cell"><div class="g">▲▼</div><b style="color:#7df3ff">UP / DOWN</b><span>Change car, rival, screen page</span></div>'+
 '<div class="how-cell"><div class="g" style="color:#ff7ab8">H</div><b style="color:#ff7ab8">SHIFT</b><span>Burnout, launch, shift gears — hit it on green</span></div>'+
 '<div class="how-cell"><div class="g">🔥</div><b style="color:#6fe3ff">NITROUS</b><span>One shot — hold to spray</span></div>'+
 '</div>'+
 '<div class="how-rules">'+
 '<div>✨ <b>PERFECT SHIFTS:</b> shift inside the green zone on the tach. Chain PERFECTs for a combo — a miss breaks it.</div>'+
 '<div>🚦 <b>THE WAIT:</b> the wait for green is set by the race itself — the same wait for you and for your ghost, every time that race runs.</div>'+
 '<div>🏁 <b>FINAL GEAR:</b> hold <b>NITROUS</b> through the stripe to take the win. A tap won\u2019t do it — hold it.</div>'+
 '<div>🛸 <b>THE COMBO:</b> when the Orbital Flyby streaks across mid-race, press <b>SHIFT + NITROUS at the same time</b> to catch the chord.</div>'+
 '<div>👑 <b>THE BRACKET:</b> beat Mia, then Dex, then <b>Boss Ricky</b> in the Crew Bracket to take the crown — and the pot.</div>'+
 '<div>⬅ <b>BACK</b> always gets you out. <b>MENU</b> always brings you home.</div>'+
 '</div>'+
 '<div class="sp-row"><button type="button" class="sp-btn gold" id="howto-close">◀ BACK TO MENU</button></div>');

var openOv=null, creditsFromEnding=false;
function show(ov){ closeAll(); ov.classList.add("open"); openOv=ov; }
function closeAll(){ [ending,credits,howto,finale,dance].forEach(function(o){ o.classList.remove("open"); o.classList.remove("play"); }); stopParade(); stopBed(); stopTrack(); dfxStop(); danceVidStop(); stopFinTimers(); openOv=null; }
function goHub(){ closeAll(); if(window.SpoolFireworks) SpoolFireworks.setScene('hub'); /* v10042 Fireworks Week */ try{ if(window.__spoolScreen) window.__spoolScreen("home",true); }catch(e){} if(window.__spoolFit) setTimeout(window.__spoolFit.hubTop,80); }

function showEnding(d){
 d=d||window.__spoolChampion||{pay:0,driver:"RICKY “KING” VALDEZ",line:"Ricky: “Take the pot. You earned the crown tonight.”",titles:0};
 ending.innerHTML='<div class="sp-trophy">🏆</div>'+
 '<div class="sp-h">CREW BRACKET CHAMPION!</div>'+
 '<div class="sp-sub">You beat Boss Ricky in THE FINAL and took the pot'+(d.pay?' — <b style="color:#ffd23f">+'+d.pay+' coins</b>':"")+(d.titles?' · bracket title #'+d.titles:"")+'</div>'+
 '<div class="sp-quote">“'+String(d.line||"").replace(/^[^:]+:\s*“?/,"").replace(/”$/,"")+'”<div style="font-style:normal;font-size:11px;letter-spacing:.07em;color:#555;margin-top:3px">— '+d.driver+'</div></div>'+
 '<div class="sp-sub">LOUD! FAST! OBNOXIOUS! The crown is yours tonight.</div>'+
 '<div class="sp-row"><button type="button" class="sp-btn gold" id="ending-credits">🎬 ROLL CREDITS</button><button type="button" class="sp-btn" id="ending-menu">🏁 BACK TO THE CLUB</button></div>';
 show(ending);
 var c1=el("ending-credits"), c2=el("ending-menu");
 if(c1)c1.onclick=function(){ creditsFromEnding=true; showCredits(); };
 if(c2)c2.onclick=goHub;
}
function showCredits(){
 /* v10041 (audit step 7): preload the finale backdrop + dance thumb while
    the 60s roll plays, so the finale never opens on a black screen. */
 try{ var _pf=new Image(); _pf.src="art/credits-finale.webp"; var _pk=new Image(); _pk.src="art/kong-canonical.webp"; }catch(e){}
 show(credits);
 void credits.offsetWidth; /* restart the roll */
 credits.classList.add("play");
 startParade();
 startBed();
}
/* natural finish only — the roll settles into the FINALE: the
   composed scene, the credits text at the left, the parade still
   rolling along the bottom, Mia's bubble, the ENCORE tag. (The
   Dec 17, 2026 23:21 MST in-game tableau that briefly sat here was
   rejected by the owner Dec 18, 2026 00:16 MST — "Nah that isnt
   it" — because it was a collage of cutouts; this finale is ONE
   composed scene, and the owner directed it himself at 01:32 MST:
   "id rather have the ending like this".) Skips go straight home
   and never see the finale, the bubble, or the dance. */
function finishCredits(){ if(openOv!==credits) return; showFinale(); }
credits.querySelector(".roll").addEventListener("animationend",function(){ finishCredits(); });
el("credits-skip").addEventListener("click",function(e){ e.stopPropagation(); goHub(); });

credits.addEventListener("click",function(){ if(openOv===credits) goHub(); });
el("howto-close").addEventListener("click",goHub);
function showHowto(){ show(howto); }

window.addEventListener("spool:champion",function(e){ setTimeout(function(){ showEnding(e.detail); },1700); });
document.addEventListener("click",function(e){
 var t=e.target&&e.target.closest?e.target.closest("#hub-howto,#hub-credits"):null;
 if(!t) return;
 if(t.id==="hub-howto") showHowto(); else { creditsFromEnding=false; showCredits(); }
});
/* BACK pill closes an open pack screen first (capture: beats the pill's own handler) */
document.addEventListener("click",function(e){
 if(openOv&&e.target&&e.target.closest&&e.target.closest("#global-back")){ e.preventDefault(); e.stopPropagation(); goHub(); }
},true);
/* v10041 hardening (was: Enter/Escape -> goHub): with a pack overlay open,
   Enter is SELECT — it must activate the focused control inside the overlay,
   never hijack the key into goHub(); Escape likewise no longer force-exits
   through goHub. Overlays close through their own buttons / the BACK pill. */
document.addEventListener("keydown",function(e){
 if(openOv&&e.key==="Enter"&&e.target===document.body){ e.preventDefault(); }
});
/* ---- CREDITS FLEET PARADE: ranked order (fastest first) from
   marketing/quarter-mile-rankings-all-cars.md, computed with the
   game's own physics Dec 17, 2026. Sprites are the roster's own
   side art; at speed they carry the motion-blur treatment.
   v9891 (owner Dec 21, 2026): THE FULL ROSTER — all 96 cars parade,
   the 12 the roll used to skip inserted at their rankings-file ET
   positions (the parked five included: the parade is the whole
   fleet's victory lap, not the active shelf's). ---- */
var PARADE_IDS=["nitroqueen","nitromonster","flatline","jeskov4e","nightforge","zr1xv4e","twinfang","roadster2","sonicpursuit","stormarc","lumentrail","hazardcrx","hassserafini","phantom","crimsoncapsule","crxdrag","carbonwraith","ackattack","driftfang","podroller","floatfang","salvanoscbx","lightningbolt","wavefang","dawnscanner","bandit1216","apexformula","nightscanner","indyapex","dunereins","overboost","sf90","saltreins","jesko","venomf5","turbos992","f8","superkart","saleens7tt","p1","f488","r35","m720","fordgt","mc20","hydrofang","sonicneedle","machneedle","snowkart","jetkart","p997","voltkart","dbs","blendzall","chromerig","m4","m5g90","p959","bentley","stackrig","xj220","amggt","rs6","f40","giulia","ct6v","s8","dustverdict","callaway","p996","vector","sl65","mudking","nissanz","p993","crushking","supra","mowmonster","gto288","skyline2027","r34","gto3000","rx7","wagoneer","railneedle","raptor","sho","r33","legacyb4","r32","maglevneedle","alpina","z32","soarer","stagea","cosmo","biturbo","stoolracer"];
var paradeTimer=null, paradeIdx=0;
function carRecord(id){
 try{
  var all=(typeof CARS!=="undefined"?CARS:[]).concat(typeof MONSTERS!=="undefined"?MONSTERS:[]);
  /* v9891: the parked five resolve here too — lookup only. Nothing
     iterates PARKED into garage/showroom/race; this makes the five
     reachable by the parade (and only by whoever asks by id). */
  if(typeof PARKED!=="undefined") all=all.concat(PARKED);
  for(var i=0;i<all.length;i++) if(all[i].id===id) return all[i];
 }catch(e){}
 return null;
}
function carSprite(id){
 var rec=carRecord(id);
 return rec?(rec.sideArt||rec.art||null):null;
}
/* CARS ROAR (owner Dec 18, 2026 00:58 MST — "cars should roar"):
   every parade pass gets its own engine voice from the sfx pack —
   the car's family (from its roster engine data) at its own hp,
   panned across the stereo field with the car, swelling as it
   crosses center. sfx.paradeRoar rides the sfx context, so the
   game's Sound toggle gates it like every other cue. Under the
   finale the same passes roll quieter (the scene is settling). */
function paradeRoar(id,dur){
 try{
  var S=window.__spoolSfx; if(!S||!S.paradeRoar||!S.familyOf) return;
  var rec=carRecord(id); if(!rec) return;
  S.paradeRoar(S.familyOf(rec.engine,rec.monster,rec.thruster,rec.cls||(rec.bike?"bike":undefined)),rec.hp,dur,openOv===finale?0.55:1);
 }catch(e){}
}
/* ---- v9891 THE FULL-ROSTER PARADE PASS (owner Dec 21, 2026):
   the parade is drawn on ONE canvas per lane under a single rAF
   loop, every car through SpoolWheels.drawCar — the same renderer
   the races use — fed the car's true ground speed (its px/s over
   the lane converted through its own scale-law length), so the
   wheels turn exactly as fast as the car rolls, no more, no less.
   The old CSS glide carried static sprites: the wheels never
   turned. The Orbital Roadster (roadster2, the roster's one
   thruster car) fires its burst at mid-crossing and the v9889
   PHYS.sig state owns the roll — progress, flip, lift all read
   from the state, drawn with the race side view's own transform
   (vertical flip + lift arc about the car's centre). No other
   car's body ever leaves flip=1. The Maglev and the other
   wheel-less machines carry no wheel data, so no discs exist to
   draw — they cross on the sprite alone, as they are. ---- */
var paradeCars={"parade-lane":[],"finale-lane":[]};
var paradeRaf=null, paradeLastT=0;
var paradeImgCache={};
var paradeDbg={spawns:0,drawn:0,errors:0,rollMaxAngle:0,simT:0};
function paradeReduced(){ try{ return !!REDUCED; }catch(e){ return false; } }
function paradeImg(src){
 var im=paradeImgCache[src];
 if(!im){ im=new Image(); im.onerror=function(){ if(paradeImgCache[src]===im) delete paradeImgCache[src]; }; im.src=src; paradeImgCache[src]=im; }
 return im;
} /* v10041 hardening: a failed parade sprite is evicted from the cache so the next spawn retries the fetch instead of holding the car off-screen forever */
function paradeScaleOf(rec){ try{ var P=window.__spoolPhys; if(P&&P.scaleOf) return P.scaleOf(rec); }catch(e){} return null; }
function paradeCanvas(lane){
 var cv=lane.querySelector("canvas.parade-cv");
 if(!cv){ cv=document.createElement("canvas"); cv.className="parade-cv"; lane.appendChild(cv); }
 var dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
 var W=lane.clientWidth||window.innerWidth||800, H=lane.clientHeight||108;
 var bw=Math.round(W*dpr), bh=Math.round(H*dpr);
 if(cv.width!==bw||cv.height!==bh){ cv.width=bw; cv.height=bh; }
 return {cv:cv,ctx:cv.getContext("2d"),dpr:dpr,W:W,H:H};
}
function spawnParadeCar(){
 var lane=document.getElementById(openOv===finale?"finale-lane":"parade-lane");
 if(!lane||(openOv!==credits&&openOv!==finale)) return;
 if(paradeIdx>=PARADE_IDS.length) paradeIdx=0; /* loop if the roll outlasts the fleet */
 /* v10041 traffic law: a car enters only when the previous car's tail plus
    a real gap is inside the lane — spawn is clearance-gated, the 920ms
    interval is now just the retry cadence. */
 var _list=paradeCars[lane.id]||[];
 for(var _ci=0;_ci<_list.length;_ci++){ if(_list[_ci].x<26) return; }
 var id=PARADE_IDS[paradeIdx]; paradeIdx++;
 var rec=carRecord(id);
 var src=carSprite(id);
 if(!src||!rec) return;
 var dur=7.0; /* v10041 traffic law: ONE cruise duration for the whole lane — no per-car jitter, so no car can ever catch and pass through another */ /* v9981 (wheel audit Dec 26 §7): a parade lap is a CRUISE — the old 3.1s crossing fed ~55-60 mph into drawCar at 24-62px tall, pushing the small wheels into stage 2/3 rotational ghosting that smeared chrome hubs into glowing orbs (zr1xv4e rear = a literal purple disc). Halving the fed speed halves omega by the same v/r law the races obey; measured on the live build the convicted cars now run stage 1-2 max with mph in the high teens/low 30s and the wheels read as wheels. */
 /* v9846 Compressed Truth (scale plan §4c): parade height derives from the
    machine's REAL height — clamp(24, 62, 40 x (H/1.28)^0.55) — on one fixed
    12px ground line, with NO per-spawn size jitter (a car's size is its
    identity). Duration jitter stays. Was: random 38–48px tall, random
    11–16px bottom — every vehicle the same height, trucks smallest. */
 var _ph=58; var _so=paradeScaleOf(rec); if(_so&&_so.h) _ph=Math.max(36,Math.min(88,Math.round(54*Math.pow(_so.h/1.28,0.55)))); /* v10041: lane grew to 108px and the height law with it (same Compressed-Truth curve, taller band) — wheels render larger; the smallest true-scale wheels stay under the audit's 28px ideal, recorded in FINISH-GATES D34 */
 var laneW=lane.clientWidth||window.innerWidth||800;
 var wEst=_so? _ph*(_so.len/_so.h) : _ph*2.2; /* sprite aspect estimate until the art lands; entry offset only */
 var inst={id:id,rec:rec,img:paradeImg(src),h:_ph,w:0,x:-(wEst+40),dur:dur,
  speed:(laneW+wEst+130)/dur,laneId:lane.id,sig:null,rollFired:false,
  flip:1,rollK:0,rollAngle:0,mph:0,wm:null,wheels:-1,ready:false};
 if(rec.thruster){ try{ var P2=window.__spoolPhys; if(P2&&P2.sigNew) inst.sig=P2.sigNew(rec,{}); }catch(e){ inst.sig=null; } }
 try{ var WD=window.SpoolWheels&&SpoolWheels.DATA[rec.id]; inst.wheels=WD?WD.w.length:0; }catch(e){ inst.wheels=-1; }
 paradeCars[lane.id].push(inst);
 paradeDbg.spawns++;
 paradeRoar(id,dur);
}
function paradeFrame(t){
 paradeRaf=null;
 if(!paradeTimer){ paradeLastT=0; return; }
 var dt=paradeLastT? Math.max(0.001,Math.min(0.05,(t-paradeLastT)/1000)) : 1/60;
 paradeLastT=t;
 paradeDbg.simT+=dt; /* the parade's own clock: probes measure translation against this, not the wall */
 if(openOv===credits||openOv===finale){
  var laneId=openOv===finale?"finale-lane":"parade-lane";
  var lane=document.getElementById(laneId);
  if(lane){
   var box=paradeCanvas(lane), ctx=box.ctx;
   ctx.setTransform(box.dpr,0,0,box.dpr,0,0);
   ctx.clearRect(0,0,box.W,box.H);
   var base=box.H-12; /* the fixed 12px ground line */
   var list=paradeCars[laneId];
   for(var i=list.length-1;i>=0;i--){
    var inst=list[i];
    if(inst.x>box.W+90){ list.splice(i,1); continue; }
    var img=inst.img;
    if(!(img.complete&&img.naturalWidth)) continue; /* art still loading: the car holds off-screen */
    if(!inst.ready){ inst.ready=true; inst.w=inst.h*img.naturalWidth/img.naturalHeight; }
    inst.x+=inst.speed*dt;
    var cx=inst.x+inst.w/2;
    var so=paradeScaleOf(inst.rec), lenM=so?so.len:4.5;
    var vMps=inst.speed/(inst.w/lenM); /* ground speed: px/s over this car's own px-per-metre */
    var mph=vMps*2.23694;
    inst.mph=mph;
    var flip=1, rollK=0, lift=0;
    if(inst.sig){
     var fire=!inst.rollFired && cx>=box.W/2; /* the burst fires at mid-crossing */
     if(fire) inst.rollFired=true;
     try{ window.__spoolPhys.sigStep(inst.sig,{burstActive:fire,burstClean:true,burstDur:0.9,demand01:0,tach:0,v:vMps,flow:0},dt); }catch(e){}
     var R=inst.sig.roll;
     if(R&&(R.active||R.p>0)){ flip=R.flip; rollK=R.k; lift=rollK*rollK*(inst.h*0.95+20); inst.rollAngle=R.angle; if(R.angle>paradeDbg.rollMaxAngle) paradeDbg.rollMaxAngle=R.angle; }
    }
    inst.flip=flip; inst.rollK=rollK;
    ctx.save();
    ctx.translate(cx,base-lift);
    if(flip!==1){ ctx.translate(0,-inst.h/2); ctx.scale(1,flip); ctx.translate(0,inst.h/2); } /* the race side view's own roll transform (v187/v9889) */
    var ok=false;
    try{ ok=!!(window.SpoolWheels&&SpoolWheels.drawCar(ctx,inst.rec,inst.w,inst.h,[0,0,1,1],{mph:mph,dt:dt,reduced:paradeReduced(),lane:"parade:"+laneId},img.naturalWidth,img.naturalHeight,img)); }catch(e){ paradeDbg.errors++; }
    if(ok){
     paradeDbg.drawn++;
     if(inst.wheels>0){ var wm=window.__wheelMotion; inst.wm=(wm&&wm.car===inst.id)?{car:wm.car,discs:wm.discs,wheels:(wm.wheels||[]).map(function(w){return {i:w.i,om:w.om,th:w.th,stage:w.stage,vs:w.vs,v:w.v,rm:w.rm};})}:inst.wm; }
    } else { ctx.drawImage(img,-inst.w/2,-inst.h,inst.w,inst.h); paradeDbg.errors++; }
    ctx.restore();
   }
  }
 }
 paradeRaf=requestAnimationFrame(paradeFrame);
}
function startParade(){
 stopParade(); paradeIdx=0;
 spawnParadeCar();
 paradeTimer=setInterval(spawnParadeCar,920); /* v9981: spawn interval widened with the crossing time so parade density (and the credits pacing) holds at the cruise speed */
 if(!paradeRaf){ paradeLastT=0; paradeRaf=requestAnimationFrame(paradeFrame); }
}
function stopParade(){
 if(paradeTimer){ clearInterval(paradeTimer); paradeTimer=null; }
 if(paradeRaf){ cancelAnimationFrame(paradeRaf); paradeRaf=null; }
 paradeCars={"parade-lane":[],"finale-lane":[]};
 ["parade-lane","finale-lane"].forEach(function(id){ var lane=document.getElementById(id); if(lane) lane.innerHTML=""; });
}
/* ---- STRIP ENGINE BED (owner Dec 18, 2026 01:32 MST — "maybe
   car noise through the beginning?"): the sfx strip bed starts
   with the roll, swells into the parade, and eases down under
   the finale. All three helpers ride the sfx context, so the
   Sound toggle gates the bed like every other cue. ---- */
function startBed(){ try{ var S=window.__spoolSfx; if(S&&S.stripBedStart) S.stripBedStart(1); }catch(e){} }
function bedFinale(){ try{ var S=window.__spoolSfx; if(S&&S.stripBedLevel) S.stripBedLevel(0.55); }catch(e){} }
function stopBed(){ try{ var S=window.__spoolSfx; if(S&&S.stripBedStop) S.stripBedStop(); }catch(e){} }

/* ---- THE FINALE: the composed scene, settled ----
   The roll hands over without a cut in the life of the place:
   the parade timer keeps running (its spawns retarget to the
   finale's bottom lane and its roars drop to 0.55), the engine
   bed eases down, and Mia's bubble pops from the Mia in the
   scene, holds a few seconds, and fades. The finale then simply
   IS — cars rolling past under the credits — until the viewer
   leaves by BACK TO CLUB / SKIP, or taps the ENCORE tag. */
var finTimers=[];
function finLater(fn,ms){ finTimers.push(setTimeout(fn,ms)); }
function stopFinTimers(){ finTimers.forEach(clearTimeout); finTimers=[]; }
function showFinale(){
 var _fe=finale.querySelectorAll("img[data-lt-src]"); for(var _fi=0;_fi<_fe.length;_fi++){ _fe[_fi].src=_fe[_fi].getAttribute("data-lt-src"); _fe[_fi].removeAttribute("data-lt-src"); }
 if(openOv!==credits) return;
 credits.classList.remove("open"); credits.classList.remove("play");
 finale.classList.add("open"); openOv=finale;
 bedFinale();
 var bub=el("fin-bubble");
 if(bub) bub.classList.remove("on");
 finLater(function(){ if(openOv===finale&&bub) bub.classList.add("on"); },900);
 finLater(function(){ if(bub) bub.classList.remove("on"); },5800);
}
el("fin-encore").addEventListener("click",function(e){ e.stopPropagation(); showDance(); });
el("fin-home").addEventListener("click",function(e){ e.stopPropagation(); goHub(); });
el("fin-skip").addEventListener("click",function(e){ e.stopPropagation(); goHub(); });

/* ---- KONG DANCE TRACK: original composition, WebAudio synth ----
   "THE KING'S VICTORY GROOVE" — written for this game (Dec 18,
   2026), 128 BPM, A minor, arranged in 8 bars that mirror the
   choreography: bars 1-2 the groove alone (four-on-the-floor
   kick, claps on 2 & 4, offbeat hats, driving saw bass), bars 3-4
   brass-style synth stabs answer the bass, bars 5-6 the square
   lead takes the melody, bar 7 a clap-roll fill + noise riser
   under the spin, bar 8 the big hit — crash + full stab chord —
   into the pose, then the loop slams back to bar 1. EVERY sound
   is synthesized in code from oscillators and a generated noise
   buffer: no samples, no audio files, no borrowed melody, no
   covers. Plays only when BOTH toggles allow sound (sound +
   music), and it sounds only inside the dance. */
var TRK={ctx:null,master:null,timer:null,step:0,nextT:0,noise:null};
var TRK_BPM=128, TRK_STEP=60/TRK_BPM/2; /* 8th notes */
var TRK_BASS=[45,-1,-1,45,-1,-1,45,-1,48,-1,-1,48,-1,-1,43,-1, 45,-1,-1,45,-1,-1,45,-1,50,-1,-1,50,-1,48,-1,43,-1];
var TRK_LEAD=[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1, -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1, 69,-1,72,-1,76,-1,74,72, 69,-1,67,-1,64,-1,-1,-1, -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,69];
function trkFreq(m){ return 440*Math.pow(2,(m-69)/12); }
function trkNoise(ctx){
 if(TRK.noise&&TRK.noise.sampleRate===ctx.sampleRate) return TRK.noise;
 var len=ctx.sampleRate; TRK.noise=ctx.createBuffer(1,len,ctx.sampleRate);
 var d=TRK.noise.getChannelData(0); for(var i=0;i<len;i++) d[i]=Math.random()*2-1;
 return TRK.noise;
}
function trkKick(t){
 var c=TRK.ctx,o=c.createOscillator(),g=c.createGain();
 o.type="sine"; o.frequency.setValueAtTime(118,t); o.frequency.exponentialRampToValueAtTime(41,t+0.11);
 g.gain.setValueAtTime(0.85,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.24);
 o.connect(g); g.connect(TRK.master); o.start(t); o.stop(t+0.26);
}
function trkClap(t){
 var c=TRK.ctx;
 [0,0.013,0.026].forEach(function(off,i){
  var s=c.createBufferSource(); s.buffer=trkNoise(c);
  var f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=1750; f.Q.value=1.1;
  var g=c.createGain(); var peak=i===2?0.34:0.22, dec=i===2?0.17:0.05;
  g.gain.setValueAtTime(peak,t+off); g.gain.exponentialRampToValueAtTime(0.001,t+off+dec);
  s.connect(f); f.connect(g); g.connect(TRK.master); s.start(t+off); s.stop(t+off+dec+0.03);
 });
}
function trkHat(t,open){
 var c=TRK.ctx,s=c.createBufferSource(); s.buffer=trkNoise(c);
 var f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=7600;
 var g=c.createGain(); var dec=open?0.16:0.04;
 g.gain.setValueAtTime(open?0.13:0.16,t); g.gain.exponentialRampToValueAtTime(0.001,t+dec);
 s.connect(f); f.connect(g); g.connect(TRK.master); s.start(t); s.stop(t+dec+0.03);
}
function trkBass(t,m){
 var c=TRK.ctx,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
 o.type="sawtooth"; o.frequency.value=trkFreq(m);
 f.type="lowpass"; f.frequency.setValueAtTime(760,t); f.frequency.exponentialRampToValueAtTime(300,t+TRK_STEP*0.9);
 g.gain.setValueAtTime(0.20,t); g.gain.exponentialRampToValueAtTime(0.001,t+TRK_STEP*0.95);
 o.connect(f); f.connect(g); g.connect(TRK.master); o.start(t); o.stop(t+TRK_STEP);
}
function trkLead(t,m){
 var c=TRK.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();
 o.type="square"; o.frequency.value=trkFreq(m);
 o2.type="square"; o2.frequency.value=trkFreq(m)*1.005;
 g.gain.setValueAtTime(0.055,t); g.gain.setValueAtTime(0.055,t+TRK_STEP*0.7); g.gain.exponentialRampToValueAtTime(0.001,t+TRK_STEP*1.4);
 o.connect(g); o2.connect(g); g.connect(TRK.master);
 o.start(t); o.stop(t+TRK_STEP*1.5); o2.start(t); o2.stop(t+TRK_STEP*1.5);
}
function trkStab(t,notes,big){
 var c=TRK.ctx,f=c.createBiquadFilter(),g=c.createGain();
 f.type="lowpass"; f.frequency.setValueAtTime(big?3400:2700,t); f.frequency.exponentialRampToValueAtTime(620,t+0.2);
 g.gain.setValueAtTime(big?0.30:0.21,t); g.gain.exponentialRampToValueAtTime(0.001,t+(big?0.34:0.24));
 f.connect(g); g.connect(TRK.master);
 notes.forEach(function(m){
  [-6,5].forEach(function(det){
   var o=c.createOscillator(); o.type="sawtooth"; o.frequency.value=trkFreq(m); o.detune.value=det;
   o.connect(f); o.start(t); o.stop(t+(big?0.36:0.26));
  });
 });
}
function trkCrash(t,vol){
 var c=TRK.ctx,s=c.createBufferSource(); s.buffer=trkNoise(c);
 var f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=5800;
 var g=c.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+1.15);
 s.connect(f); f.connect(g); g.connect(TRK.master); s.start(t); s.stop(t+1.2);
}
function trkRiser(t){
 var c=TRK.ctx,s=c.createBufferSource(); s.buffer=trkNoise(c); s.loop=true;
 var f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=1.4;
 f.frequency.setValueAtTime(380,t); f.frequency.exponentialRampToValueAtTime(5400,t+1.8);
 var g=c.createGain(); g.gain.setValueAtTime(0.001,t); g.gain.exponentialRampToValueAtTime(0.13,t+1.55); g.gain.exponentialRampToValueAtTime(0.001,t+1.86);
 s.connect(f); f.connect(g); g.connect(TRK.master); s.start(t); s.stop(t+1.9);
}
function trkSchedule(){
 var c=TRK.ctx; if(!c) return;
 while(TRK.nextT<c.currentTime+0.14){
  var s=TRK.step%64, t=TRK.nextT, bar=s>>3;
  if(s===0) trkCrash(t,0.13);                       /* loop top: soft crash */
  if(s===56){ trkCrash(t,0.30); trkStab(t,[57,60,64,69],true); } /* bar 8: THE HIT */
  if(bar===6){                                       /* bar 7: fill under the spin */
   if(s===48){ trkRiser(t); trkKick(t); }
   if(s===50||s===52||s===54) trkKick(t);
   if(s===48||s===50||s===52||s===53||s===54||s===55) trkClap(t);
  } else {
   if(s%2===0) trkKick(t);                           /* four on the floor */
   if(s%8===2||s%8===6) trkClap(t);                  /* 2 & 4 */
   if(s%2===1) trkHat(t,false);
   if(s%16===15) trkHat(t,true);
  }
  if(bar===2||bar===3){                              /* bars 3-4: stabs answer */
   if(s%8===3) trkStab(t,[57,60,64],false);
   if(s%8===6) trkStab(t,[53,57,60],false);
  }
  var b=TRK_BASS[s%32]; if(b>0&&!(s>=52&&s<=55)) trkBass(t,b);
  var l=TRK_LEAD[s]; if(l>0) trkLead(t,l);
  TRK.step++; TRK.nextT+=TRK_STEP;
 }
}
function soundAllowed(){
 function j(k){ try{ return !!JSON.parse(localStorage.getItem(k)||"false"); }catch(e){ return false; } }
 return !j("spoolclub_muted")&&!j("spoolclub_music_muted");
}
function startTrack(){
 stopTrack();
 if(!soundAllowed()) return false;
 try{
  TRK.ctx=new (window.AudioContext||window.webkitAudioContext)();
  TRK.master=TRK.ctx.createGain(); TRK.master.gain.value=0.6;
  var comp=TRK.ctx.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=5;
  TRK.master.connect(comp); comp.connect(TRK.ctx.destination);
  if(TRK.ctx.state==="suspended"){ try{ TRK.ctx.resume(); }catch(e){} } /* v10041 hardening: a suspended context (autoplay policy) is resumed inside the opening gesture instead of playing silent */
  TRK.step=0; TRK.nextT=TRK.ctx.currentTime+0.06;
  TRK.timer=setInterval(trkSchedule,25); trkSchedule();
  return true;
 }catch(e){ return false; }
}
function stopTrack(){
 if(TRK.timer){ clearInterval(TRK.timer); TRK.timer=null; }
 if(TRK.ctx){ try{ TRK.ctx.close(); }catch(e){} TRK.ctx=null; TRK.master=null; }
}
/* ---- DANCE FX: confetti + rotating hype captions, on the same
   15s / 128 BPM clock as the choreography. Confetti bursts fire
   when the routine reaches the spin (t=11.25s) and the pose
   (t=13.125s), plus a welcome burst on open. Palette-locked
   pieces, canvas-drawn — no assets. Runs even when the track is
   muted (the dance is a visual encore too); fully off under
   prefers-reduced-motion. Captions rotate every 2 bars. ---- */
var DFX={raf:null,t0:0,parts:[],prev:-1,phrase:-1};
var DFX_COLORS=["#f5b841","#00f0ff","#ff1e8a","#ffd23f","#ffffff"];
var DFX_PHRASES=["🕺 KONG VICTORY DANCE 🦍","STOMP! SHAKE! SPIN!","THE KING TAKES HIS BOW!","VICTORY LAP — KONG STYLE!"];
function dfxReduced(){ try{ return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches); }catch(e){ return false; } }
function dfxBurst(n){
 var cv=el("dance-fx"); if(!cv) return;
 var W=cv.clientWidth||window.innerWidth, cx=W*(0.32+Math.random()*0.36), cy=(cv.clientHeight||window.innerHeight)*0.30;
 for(var i=0;i<n;i++){
  DFX.parts.push({x:cx+(Math.random()-0.5)*60,y:cy+(Math.random()-0.5)*24,
   vx:(Math.random()-0.5)*430,vy:-(190+Math.random()*330),
   w:5+Math.random()*5,h:7+Math.random()*7,r:Math.random()*Math.PI,
   vr:(Math.random()-0.5)*11,c:DFX_COLORS[i%DFX_COLORS.length],life:0,max:2.4+Math.random()*1.1});
 }
}
function dfxStart(){
 dfxStop();
 if(dfxReduced()) return;
 var cv=el("dance-fx"); if(!cv||!cv.getContext) return;
 var dpr=Math.min(window.devicePixelRatio||1,2);
 cv.width=(cv.clientWidth||window.innerWidth)*dpr; cv.height=(cv.clientHeight||window.innerHeight)*dpr;
 DFX.t0=performance.now(); DFX.prev=-1; DFX.phrase=-1; DFX.parts=[];
 dfxBurst(30);
 var cap=el("dance-cap"); if(cap) cap.textContent=DFX_PHRASES[0];
 DFX.phrase=0;
 var last=DFX.t0;
 function frame(now){
  var ctx=cv.getContext("2d"); if(!ctx){ DFX.raf=null; return; }
  var dt=Math.min((now-last)/1000,0.05); last=now;
  var ct=((now-DFX.t0)/1000)%15;
  if(DFX.prev>=0){
   if((DFX.prev<11.25&&ct>=11.25)||(ct<DFX.prev&&ct>=11.25)) dfxBurst(90);   /* the spin */
   if((DFX.prev<13.125&&ct>=13.125)||(ct<DFX.prev&&ct>=13.125)) dfxBurst(130); /* the pose */
  }
  DFX.prev=ct;
  var ph=Math.floor(((now-DFX.t0)/1000)/3.75)%4;
  if(ph!==DFX.phrase){ DFX.phrase=ph; var cp=el("dance-cap"); if(cp) cp.textContent=DFX_PHRASES[ph]; }
  ctx.clearRect(0,0,cv.width,cv.height);
  DFX.parts=DFX.parts.filter(function(p){ return p.life<p.max; });
  DFX.parts.forEach(function(p){
   p.life+=dt; p.vy+=620*dt; p.vx*=0.992; p.vy*=0.994;
   p.x+=p.vx*dt; p.y+=p.vy*dt; p.r+=p.vr*dt;
   var a=p.life>p.max-0.5?(p.max-p.life)/0.5:1;
   ctx.save(); ctx.translate(p.x*dpr,p.y*dpr); ctx.rotate(p.r);
   ctx.globalAlpha=Math.max(a,0); ctx.fillStyle=p.c;
   ctx.fillRect(-p.w*dpr/2,-p.h*dpr/2,p.w*dpr,p.h*dpr*(0.35+0.65*Math.abs(Math.sin(p.life*7+p.r))));
   ctx.restore();
  });
  if(openOv===dance) DFX.raf=requestAnimationFrame(frame); else DFX.raf=null;
 }
 DFX.raf=requestAnimationFrame(frame);
}
function dfxStop(){
 if(DFX.raf){ cancelAnimationFrame(DFX.raf); DFX.raf=null; }
 DFX.parts=[];
 var cv=el("dance-fx"); if(cv&&cv.getContext){ var ctx=cv.getContext("2d"); if(ctx) ctx.clearRect(0,0,cv.width,cv.height); }
}
/* the dance opens ONLY from the finale's ENCORE tag — never from
   the roll, never on a timer, never forced (owner Dec 18, 2026). */
function showDance(){
 if(openOv!==finale) return;
 closeAll();
 dance.classList.add("open"); openOv=dance;
 var _dp=dance.querySelector("img.dance-poster[data-lt-src]"); if(_dp){ _dp.src=_dp.getAttribute("data-lt-src"); _dp.removeAttribute("data-lt-src"); }
 startTrack();
 dfxStart();
 var _v=el("dance-vid"); if(_v&&!_v.getAttribute("poster")) _v.setAttribute("poster","art/kong-canonical.webp");
 danceVidPlay();
}
/* the dance's own exit returns to the FINALE (owner Dec 18, 2026):
   the parade and the bed pick back up under the scene. */
function backToFinale(){
 stopTrack();
 dfxStop();
 danceVidStop();
 dance.classList.remove("open");
 finale.classList.add("open"); openOv=finale;
 startParade();
 try{ var S=window.__spoolSfx; if(S&&S.stripBedStart) S.stripBedStart(0.55); }catch(e){}
 var bub=el("fin-bubble"); if(bub) bub.classList.remove("on");
}
var danceExit=document.getElementById("dance-exit");
if(danceExit) danceExit.addEventListener("click",function(e){ e.stopPropagation(); backToFinale(); });
dance.addEventListener("click",function(){ if(openOv===dance) backToFinale(); });

window.__spoolPack={version:9837,showEnding:showEnding,showCredits:showCredits,showHowto:showHowto,showFinale:showFinale,showDance:showDance,finishCredits:finishCredits,close:goHub,open:function(){ return openOv?openOv.id:null; },parade:function(){ var act=[]; ["parade-lane","finale-lane"].forEach(function(L){ paradeCars[L].forEach(function(c){ act.push({id:c.id,lane:L,x:Math.round(c.x),w:Math.round(c.w),mph:+c.mph.toFixed(1),flip:+c.flip.toFixed(3),rollK:+c.rollK.toFixed(3),rollAngle:+c.rollAngle.toFixed(3),wheels:c.wheels,wm:c.wm}); }); }); var unres=[]; for(var i=0;i<PARADE_IDS.length;i++){ if(!carRecord(PARADE_IDS[i])) unres.push(PARADE_IDS[i]); } return {idx:paradeIdx,running:!!paradeTimer,ids:PARADE_IDS.length,unresolved:unres,active:act,dbg:{spawns:paradeDbg.spawns,drawn:paradeDbg.drawn,errors:paradeDbg.errors,rollMaxAngle:+paradeDbg.rollMaxAngle.toFixed(3),simT:+paradeDbg.simT.toFixed(2)}}; },roar:function(){ var S=window.__spoolSfx; return {ready:!!(S&&S.paradeRoar),muted:S?S.state().muted:null,ctxState:S?S.state().ctxState:null}; },bed:function(){ var S=window.__spoolSfx; return S&&S.stripBedState?S.stripBedState():{on:false}; },track:function(){ return {playing:!!TRK.ctx}; },finale:function(){ var b=el("fin-bubble"); return {open:openOv===finale,bubble:!!(b&&b.classList.contains("on"))}; }};
})();
