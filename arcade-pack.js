/* v9837 ARCADE COMPLETENESS PACK screens (owner, Dec 17, 2026):
   champion ENDING after the Crew Bracket final (Boss Ricky beaten),
   a CREDITS ROLL over the night track (after the ending, and from
   the MENU hub), and a HOW TO PLAY screen on the hub. Every screen
   is a fixed one-viewport overlay: the page never scrolls. SELECT /
   tap / Esc / BACK skips the credits; everything returns to the hub.
   Story beats use only the three established crew: Mia "Boost"
   Reyes, Dex "Dial-In" Park, Ricky "King" Valdez. */
(function(){"use strict";
var css=[
".sp-overlay{position:fixed;inset:0;z-index:15000;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:14px;box-sizing:border-box;color:#eef3fb;font-family:inherit}",
".sp-overlay.open{display:flex}",
"#spool-ending{background:linear-gradient(180deg,rgba(4,6,14,.72),rgba(4,6,14,.93)),url(art/nightmeet-backdrop-land.webp?v=6957) center/cover}",
"#spool-credits{background:linear-gradient(180deg,rgba(4,6,14,.55),rgba(4,6,14,.88)),url(art/nightmeet-backdrop-land.webp?v=6957) center/cover;overflow:hidden}",
"@media(orientation:portrait){#spool-ending,#spool-credits{background-image:linear-gradient(180deg,rgba(4,6,14,.6),rgba(4,6,14,.9)),url(art/nightmeet-backdrop-port.webp?v=6957)}}",
".sp-trophy{font-size:clamp(44px,10dvh,84px);line-height:1;filter:drop-shadow(0 0 22px rgba(245,184,65,.8))}",
".sp-h{font-weight:900;font-style:italic;letter-spacing:.04em;color:#f5b841;font-size:clamp(24px,6.2vw,44px);text-shadow:0 0 18px rgba(245,184,65,.55),0 3px 0 #000;margin:6px 0 2px}",
".sp-sub{color:#c8d4e6;font-size:clamp(13px,2.6vw,17px);font-weight:700;margin:2px 0}",
".sp-quote{max-width:560px;background:rgba(255,255,255,.92);color:#141414;border:2px solid #f5b841;border-radius:14px;padding:9px 13px;font-weight:900;font-style:italic;font-size:clamp(14px,3vw,18px);box-shadow:4px 4px 0 rgba(0,0,0,.45);margin:10px 0 4px}",
".sp-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px}",
".sp-btn{min-height:48px;padding:10px 20px;border-radius:12px;border:2px solid #00f0ff;background:rgba(8,20,30,.92);color:#aef4ff;font-weight:900;font-size:15px;letter-spacing:.04em;cursor:pointer;touch-action:manipulation}",
".sp-btn.gold{border-color:#f5b841;color:#ffd23f;background:rgba(30,22,2,.92)}",
".sp-btn:active{transform:scale(.96)}",
"#spool-credits .roll{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;align-items:center;gap:2.6dvh;padding:0 16px;will-change:transform}",
"#spool-credits.play .roll{animation:spRoll 60s linear forwards}",
"@keyframes spRoll{from{transform:translateY(96dvh)}to{transform:translateY(-112%)}}",
"@media(prefers-reduced-motion:reduce){#spool-credits.play .roll{animation-duration:100s}}",
/* CREDITS FLEET PARADE (owner Dec 17, 2026 19:22 MST): the whole
   roster victory-laps the bottom band, fastest first (quarter-mile
   ranking order), wheels under the at-speed motion-blur treatment */
"#spool-credits .parade{position:absolute;left:0;right:0;bottom:0;height:76px;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,rgba(3,5,10,0),rgba(3,5,10,.52) 34%);border-top:2px solid rgba(245,184,65,.22);z-index:1}",
"#spool-credits .parade::after{content:'';position:absolute;left:0;right:0;bottom:7px;height:4px;background:repeating-linear-gradient(90deg,rgba(245,184,65,.5) 0 26px,transparent 26px 52px)}",
"#spool-credits .parade img{position:absolute;left:0;bottom:12px;height:44px;width:auto;opacity:.92;filter:blur(.5px) brightness(1.07);will-change:transform;animation-name:paradeDrive;animation-timing-function:linear;animation-fill-mode:forwards}",
"@keyframes paradeDrive{from{transform:translateX(-190px)}to{transform:translateX(106vw)}}",
"#spool-credits .sp-skip{z-index:3}",
/* CREDITS FINALE TABLEAU (owner Dec 17, 2026 23:21 MST — target:
   marketing/credits-tableau-target-2026-12-17.jpg): when the roll
   finishes naturally, the credits settle into a heroic still — the
   canonical KONG huge beside Mia and her car under fireworks, the
   credits text at the left, the parade still rolling along the
   bottom, and the dance reframed as the ENCORE tag. The tableau
   lives ABOVE the 76px parade band: one viewport, no scroll. */
"#spool-credits .tableau{position:absolute;left:0;right:0;top:0;bottom:76px;display:none;z-index:2;grid-template-columns:43% 57%;grid-template-rows:auto 1fr auto;grid-template-areas:'head figs' 'lines figs' 'lines ctrl';column-gap:6px;padding:10px 14px 4px;box-sizing:border-box;animation:tabIn .7s ease both}",
"#spool-credits.finale .tableau{display:grid}",
"#spool-credits.finale .roll{visibility:hidden}",
"#spool-credits.finale .sp-skip{display:none}",
"@keyframes tabIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
"#tab-fw{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}",
".tab-head{grid-area:head;text-align:left;z-index:2;padding-left:122px}",
".tab-logo{height:11.5dvh;width:auto;max-width:100%;display:block}",
".tab-banner{display:inline-block;margin-top:.8dvh;padding:.7dvh 1.6dvh;border:2px solid #ff1e8a;border-radius:10px;color:#7df3ff;font-weight:900;font-style:italic;letter-spacing:.05em;font-size:clamp(12px,2.9dvh,22px);text-shadow:0 0 12px rgba(0,240,255,.6);background:rgba(5,8,16,.55);box-shadow:0 0 16px rgba(255,30,138,.35)}",
".tab-banner i{color:#f5b841;font-style:normal}",
".tab-lines{grid-area:lines;z-index:2;text-align:left;align-self:start;margin-top:1dvh;line-height:1.16}",
".tab-l{color:#7df3ff;font-weight:900;letter-spacing:.14em;font-size:clamp(9px,2.3dvh,15px);margin-top:1.1dvh}",
".tab-l:first-child{margin-top:0}",
".tab-n{color:#eef3fb;font-weight:900;font-size:clamp(11px,3dvh,20px)}",
".tab-n small{color:#9fb0c3;font-weight:700;font-size:.66em;letter-spacing:.02em}",
".tab-g{color:#f5b841;font-weight:900;font-style:italic;font-size:clamp(13px,3.6dvh,26px);text-shadow:0 0 14px rgba(245,184,65,.55),0 2px 0 #000}",
".tab-g .with{color:#9fb0c3;font-style:normal;font-weight:900;font-size:.48em;letter-spacing:.18em;vertical-align:.4em;margin:0 .35em}",
".tab-thanks{color:#f5b841;font-weight:900;font-style:italic;font-size:clamp(13px,3.8dvh,28px);text-shadow:0 0 16px rgba(245,184,65,.6),0 2px 0 #000;margin-top:1.3dvh}",
".tab-small{color:#9fb0c3;letter-spacing:.18em;font-weight:900;font-size:clamp(8px,1.9dvh,12px);margin-top:.5dvh}",
".tab-figs{grid-area:figs;position:relative;z-index:1}",
".tab-ground{position:absolute;left:4%;right:0;bottom:-4px;height:4dvh;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.6),transparent 70%)}",
".tab-kong{position:absolute;bottom:0;right:31%;height:64dvh;max-height:100%;width:auto;z-index:1;-webkit-mask-image:radial-gradient(ellipse 76% 84% at 50% 44%,#000 58%,transparent 97%);mask-image:radial-gradient(ellipse 76% 84% at 50% 44%,#000 58%,transparent 97%)}",
".tab-car{position:absolute;bottom:2px;right:0;width:min(340px,46%);height:auto;z-index:2;filter:drop-shadow(0 0 14px rgba(255,30,138,.45))}",
".tab-mia{position:absolute;bottom:0;right:15%;height:58dvh;max-height:96%;width:auto;z-index:3;-webkit-mask-image:radial-gradient(ellipse 74% 88% at 50% 42%,#000 60%,transparent 97%);mask-image:radial-gradient(ellipse 74% 88% at 50% 42%,#000 60%,transparent 97%)}",
".tab-controls{grid-area:ctrl;z-index:3;display:flex;gap:8px;align-items:flex-end;justify-content:flex-end;flex-wrap:wrap}",
".tab-encore{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;border:2px solid #00f0ff;background:rgba(5,10,18,.9);color:#fff;cursor:pointer;text-align:left;box-shadow:0 0 14px rgba(0,240,255,.35);animation:encPulse 1.6s ease-in-out infinite;touch-action:manipulation}",
"@keyframes encPulse{0%,100%{box-shadow:0 0 8px rgba(0,240,255,.25)}50%{box-shadow:0 0 20px rgba(0,240,255,.6)}}",
".tab-encore img{height:36px;width:36px;object-fit:cover;border-radius:7px;border:1px solid #f5b841}",
".tab-encore b{display:block;font-size:12.5px;letter-spacing:.05em;line-height:1.15}",
".tab-encore i{display:block;font-style:normal;color:#7df3ff;font-size:10px;font-weight:900;letter-spacing:.14em}",
"@media(prefers-reduced-motion:reduce){.tab-encore{animation:none}.tableau{animation:none}}",
"@media(orientation:portrait){#spool-credits .tableau{grid-template-columns:1fr;grid-template-rows:auto 31dvh auto auto;grid-template-areas:'head' 'figs' 'lines' 'ctrl';padding:10px 12px 4px}.tab-head{text-align:center;padding-left:0}.tab-logo{margin:0 auto;height:8.5dvh}.tab-lines{text-align:center;margin-top:.6dvh}.tab-l{margin-top:.75dvh;font-size:10.5px}.tab-n{font-size:15.5px}.tab-g{font-size:20px}.tab-thanks{font-size:19px;margin-top:.9dvh}.tab-kong{right:27%;height:30dvh}.tab-mia{right:3%;height:25dvh}.tab-car{width:min(320px,62%)}.tab-controls{justify-content:center}}",
/* POST-CREDITS KONG DANCE (hidden encore — see showDance) */
"#spool-dance{background:radial-gradient(ellipse at 50% 30%,rgba(245,184,65,.16),transparent 55%),linear-gradient(180deg,rgba(4,6,14,.88),rgba(4,6,14,.97)),url(art/nightmeet-backdrop-land.webp?v=6957) center/cover;overflow:hidden}",
".dance-glow{position:absolute;top:6%;width:34dvh;height:34dvh;border-radius:50%;filter:blur(30px);opacity:.5;pointer-events:none}",
".dance-glow.g1{left:6%;background:#ff1e8a;animation:dPulse .469s ease-in-out infinite alternate}",
".dance-glow.g2{right:6%;background:#00f0ff;animation:dPulse .469s ease-in-out infinite alternate-reverse}",
"@keyframes dPulse{from{opacity:.28;transform:scale(.92)}to{opacity:.55;transform:scale(1.06)}}",
".dance-stage{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2dvh;z-index:2}",
".dance-spin{animation:dSpin 7.5s linear infinite}",
"@keyframes dSpin{0%,85%{transform:rotate(0deg)}93%,100%{transform:rotate(360deg)}}",
".dance-bounce{animation:dBounce .469s ease-in-out infinite alternate}",
"@keyframes dBounce{from{transform:translateY(0) scale(1,1)}to{transform:translateY(-3.4dvh) scale(.99,1.015)}}",
".dance-fig{width:auto;height:min(52dvh,118vw);max-width:82vw;display:block;border:3px solid #f5b841;border-radius:18px;box-shadow:0 0 34px rgba(245,184,65,.45),0 14px 30px rgba(0,0,0,.65);animation:dSway .938s ease-in-out infinite alternate}",
"@keyframes dSway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}",
".dance-shadow{width:min(38dvh,60vw);height:3.2dvh;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 70%);animation:dShadow .469s ease-in-out infinite alternate}",
"@keyframes dShadow{from{transform:scaleX(1);opacity:.85}to{transform:scaleX(.86);opacity:.6}}",
".dance-cap{color:#ffd23f;font-weight:900;font-style:italic;letter-spacing:.05em;font-size:clamp(17px,4.4vw,28px);text-shadow:0 0 16px rgba(245,184,65,.6),0 3px 0 #000;text-align:center}",
".dance-sub{color:#c8d4e6;font-size:clamp(12px,2.4vw,14.5px);font-weight:700;text-align:center}",
/* EASTER EGG CODA: MIA DRIVE-BY (owner Dec 17, 2026 19:32 MST) */
"#dance-coda{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden}",
".coda-car{position:absolute;right:4%;bottom:9%;width:min(300px,44vw);transform:translateX(62vw);transition:transform 1.6s cubic-bezier(.22,.9,.3,1)}",
".coda-car.arrived{transform:translateX(0)}",
".coda-car img{width:100%;height:auto;display:block;filter:drop-shadow(0 0 14px rgba(255,30,138,.55))}",
".coda-car.arrived img{animation:codaIdle .5s ease-in-out infinite alternate}",
"@keyframes codaIdle{from{transform:translateY(0)}to{transform:translateY(-1.6px)}}",
".coda-beam{position:absolute;top:34%;width:52%;height:34%;opacity:0;transition:opacity .5s;background:linear-gradient(90deg,rgba(255,244,190,.75),rgba(255,244,190,0));clip-path:polygon(100% 18%,0 0,0 100%,100% 82%)}",
".coda-beam.b1{right:88%;transform:rotate(2deg)}",
".coda-beam.b2{right:88%;top:52%;transform:rotate(-3deg)}",
".coda-car.arrived .coda-beam{opacity:.85}",
".coda-bubble{position:absolute;right:6%;bottom:calc(9% + min(150px,23vw));max-width:min(340px,72vw);background:rgba(255,255,255,.94);color:#141414;border:2px solid #ff1e8a;border-radius:14px;padding:9px 13px;font-weight:900;font-style:italic;font-size:clamp(14px,3vw,18px);box-shadow:4px 4px 0 rgba(0,0,0,.45);opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}",
".coda-bubble.on{opacity:1;transform:translateY(0)}",
".coda-bubble small{display:block;font-style:normal;font-size:10.5px;letter-spacing:.07em;color:#555;margin-top:2px}",
".coda-fade{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .55s;pointer-events:none}",
".coda-fade.on{opacity:1}",
".dance-fig.coda-move{animation:codaMove .9s ease-in-out}",
"@keyframes codaMove{0%{transform:rotate(0)}30%{transform:rotate(-7deg) translateY(-2.2dvh)}55%{transform:rotate(6deg)}80%{transform:rotate(-3deg) translateY(-1dvh)}100%{transform:rotate(0)}}",
".roll .r-logo{width:min(300px,62vw)}",
".roll .r-small{color:#9fb0c3;letter-spacing:.24em;font-size:12px;font-weight:900}",
".roll .r-big{color:#fff;font-weight:900;font-style:italic;font-size:clamp(20px,4.6vw,32px);text-shadow:0 2px 0 #000}",
".roll .r-gold{color:#f5b841;font-weight:900;font-style:italic;font-size:clamp(22px,5.4vw,38px);text-shadow:0 0 16px rgba(245,184,65,.6),0 3px 0 #000}",
".roll .r-name{color:#eef3fb;font-weight:900;font-size:clamp(16px,3.6vw,24px)}",
".roll .r-role{color:#9fb0c3;font-size:clamp(12px,2.4vw,15px);font-weight:700;margin-top:-1.6dvh}",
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
function mk(id,html){ var d=document.createElement("div"); d.id=id; d.className="sp-overlay"; d.innerHTML=html; document.body.appendChild(d); return d; }

var ending=mk("spool-ending","");
var credits=mk("spool-credits",
 '<div class="roll" aria-label="Spool Club credits">'+
 '<img class="r-logo" src="art/logo-primary-alpha.webp" alt="Spool Club">'+
 '<div class="r-small">A QUESTON SAFETY SYSTEMS LLC ARCADE</div>'+
 '<div class="r-big" style="margin-top:2dvh">STARRING THE CREW</div>'+
 '<div class="r-name">MIA “BOOST” REYES</div><div class="r-role">Neon Crew · the Quarter Final</div>'+
 '<div class="r-name">DEX “DIAL-IN” PARK</div><div class="r-role">Dial Syndicate · the Semi Final</div>'+
 '<div class="r-name">RICKY “KING” VALDEZ</div><div class="r-role">Turbo King · the Final Boss</div>'+
 '<div class="r-big" style="margin-top:2dvh">GAME BY</div>'+
 '<div class="r-gold">KONG</div>'+
 '<div class="r-big" style="margin-top:1dvh">WITH</div>'+
 '<div class="r-gold">ZILLA</div>'+
 '<div class="r-big" style="margin-top:2dvh">ANNOUNCER</div>'+
 '<div class="r-name">THE VOICE OF THE STRIP</div><div class="r-role">an original synthesized voice</div>'+
 '<div class="r-big" style="margin-top:2dvh">PRODUCED BY</div>'+
 '<div class="r-name">QUESTON SAFETY SYSTEMS LLC</div>'+
 '<div class="r-small" style="margin-top:3.5dvh">CREATED BY</div>'+
 '<div class="r-gold">Queston Ryan</div>'+
 '<div class="r-gold" style="margin-top:3.5dvh">THANK YOU FOR PLAYING</div>'+
 '<div class="r-small">SPOOL CLUB · FREE FOREVER · COINS EARN, NEVER BOUGHT-OR-BUST</div>'+
 '</div>'+
 '<div class="tableau" id="spool-tableau" aria-label="Spool Club credits — victory tableau">'+
 '<canvas id="tab-fw" aria-hidden="true"></canvas>'+
 '<div class="tab-head"><img class="tab-logo" src="art/logo-primary-alpha.webp" alt="Spool Club">'+
 '<div class="tab-banner"><i>★</i> THE CREW &amp; CREDITS <i>★</i></div></div>'+
 '<div class="tab-lines">'+
 '<div class="tab-l">STARRING THE CREW</div>'+
 '<div class="tab-n">MIA “BOOST” REYES <small>— Neon Crew</small></div>'+
 '<div class="tab-n">DEX “DIAL-IN” PARK <small>— Dial Syndicate</small></div>'+
 '<div class="tab-n">RICKY “KING” VALDEZ <small>— Turbo King</small></div>'+
 '<div class="tab-l" style="color:#f5b841">GAME BY</div>'+
 '<div class="tab-g">KONG <span class="with">WITH</span> ZILLA</div>'+
 '<div class="tab-l">ANNOUNCER</div>'+
 '<div class="tab-n">THE VOICE OF THE STRIP <small>(synthesized voice)</small></div>'+
 '<div class="tab-l">PRODUCED BY</div>'+
 '<div class="tab-n">QUESTON SAFETY SYSTEMS LLC</div>'+
 '<div class="tab-l">CREATED BY</div>'+
 '<div class="tab-g">QUESTON RYAN</div>'+
 '<div class="tab-thanks">★ THANK YOU FOR PLAYING ★</div>'+
 '<div class="tab-small">SPOOL CLUB · COINS EARN, NEVER BOUGHT-OR-BUST</div>'+
 '</div>'+
 '<div class="tab-figs"><div class="tab-ground"></div>'+
 '<img class="tab-kong" src="art/kong-canonical.webp" alt="KONG — the warrior-king" draggable="false">'+
 '<img class="tab-car" id="tab-car-img" alt="">'+
 '<img class="tab-mia" src="art/crew/mia.webp" alt="Mia “Boost” Reyes" draggable="false"></div>'+
 '<div class="tab-controls">'+
 '<button type="button" class="tab-encore" id="tab-encore"><img src="art/kong-canonical.webp" alt=""><span><b>KONG VICTORY DANCE</b><i>ENCORE AVAILABLE</i></span></button>'+
 '<button type="button" class="sp-btn gold" id="tab-back">◀ BACK TO CLUB</button>'+
 '<button type="button" class="sp-btn" id="tab-skip2">SELECT ▸ SKIP</button>'+
 '</div>'+
 '</div>'+
 '<div class="parade" id="parade-lane" aria-hidden="true"></div>'+
 '<button type="button" class="sp-btn sp-skip" id="credits-skip">SELECT ▸ SKIP</button>');

/* POST-CREDITS KONG DANCE — hidden encore (owner Dec 17, 2026
   19:20 MST). Plays ONLY when the credits roll finishes naturally;
   skipping the credits never reaches it. KONG is the canonical
   warrior-king art (art/kong-canonical.webp — the declared form:
   dark fur, white muzzle markings, worn metal shoulder guards on
   the stone throne; owner verdict Dec 17, 2026 22:23 MST retired
   the earlier gold-silhouette stand-in as "extremely lame" —
   identity law: the canonical art IS KONG, anything lesser does
   not ship). The track is a 100% original in-house WebAudio
   composition — no samples, no borrowed melody. Tap / SELECT /
   Esc / BACK exits to the hub. */
var KONG_IMG='<img class="dance-fig" src="art/kong-canonical.webp" alt="KONG — the warrior-king on the stone throne" draggable="false">';
var dance=mk("spool-dance",
 '<div class="dance-glow g1"></div><div class="dance-glow g2"></div>'+
 '<div class="dance-stage"><div class="dance-spin"><div class="dance-bounce">'+KONG_IMG+'</div></div>'+
 '<div class="dance-shadow"></div>'+
 '<div class="dance-cap">🕺 KONG VICTORY DANCE 🦍</div>'+
 '<div class="dance-sub">You watched the whole roll — the King dances for you.<br>Hidden encore: it only plays for those who stay to the end.</div>'+
 '<div class="sp-row"><button type="button" class="sp-btn gold" id="dance-exit">SELECT ▸ BACK TO THE CLUB</button></div></div>'+
 '<div id="dance-coda" aria-hidden="true">'+
 '<div class="coda-car" id="coda-car"><div class="coda-beam b1"></div><div class="coda-beam b2"></div><img id="coda-car-img" alt=""></div>'+
 '<div class="coda-bubble" id="coda-bubble">“Cute. Now do a perfect shift.”<small>— MIA “BOOST” REYES · NEON CREW</small></div>'+
 '<div class="coda-fade" id="coda-fade"></div></div>');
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
 '<div>🏁 <b>FINAL GEAR:</b> hold <b>NITROUS</b> through the stripe to take the win. A tap won\u2019t do it — hold it.</div>'+
 '<div>🛸 <b>THE COMBO:</b> when the Orbital Flyby streaks across mid-race, press <b>SHIFT + NITROUS at the same time</b> to catch the chord.</div>'+
 '<div>👑 <b>THE BRACKET:</b> beat Mia, then Dex, then <b>Boss Ricky</b> in the Crew Bracket to take the crown — and the pot.</div>'+
 '<div>⬅ <b>BACK</b> always gets you out. <b>MENU</b> always brings you home.</div>'+
 '</div>'+
 '<div class="sp-row"><button type="button" class="sp-btn gold" id="howto-close">◀ BACK TO MENU</button></div>');

var openOv=null, creditsFromEnding=false;
function show(ov){ closeAll(); ov.classList.add("open"); openOv=ov; }
function closeAll(){ [ending,credits,howto,dance].forEach(function(o){ o.classList.remove("open"); o.classList.remove("play"); }); credits.classList.remove("finale"); stopFireworks(); stopParade(); stopTrack(); stopCoda(); openOv=null; }
function goHub(){ closeAll(); try{ if(window.__spoolScreen) window.__spoolScreen("home",true); }catch(e){} if(window.__spoolFit) setTimeout(window.__spoolFit.hubTop,80); }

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
 show(credits);
 void credits.offsetWidth; /* restart the roll */
 credits.classList.add("play");
 startParade();
}
/* natural finish only — the roll settles into the finale tableau
   (owner target Dec 17, 2026 23:21 MST); the parade keeps rolling
   beneath it and the dance waits behind the ENCORE tag. Skips go
   straight home and never see either. */
function finishCredits(){ if(openOv!==credits) return; showTableau(); }
function showTableau(){
 if(openOv!==credits) return;
 credits.classList.add("finale");
 var ci=document.getElementById("tab-car-img");
 if(ci&&!ci.src){ var sp=carSprite("hazardcrx"); if(sp) ci.src=sp; }
 startFireworks();
}
function showEncore(){
 if(openOv!==credits||!credits.classList.contains("finale")) return;
 credits.classList.remove("finale"); stopFireworks(); stopParade(); showDance();
}
credits.querySelector(".roll").addEventListener("animationend",function(){ finishCredits(); });
el("credits-skip").addEventListener("click",function(e){ e.stopPropagation(); goHub(); });
el("tab-encore").addEventListener("click",function(e){ e.stopPropagation(); showEncore(); });
el("tab-back").addEventListener("click",function(e){ e.stopPropagation(); goHub(); });
el("tab-skip2").addEventListener("click",function(e){ e.stopPropagation(); goHub(); });

/* ---- FINALE FIREWORKS: palette-locked canvas bursts over the
   strip while the tableau holds (gold / cyan / magenta only).
   Reduced motion gets a few developed still bursts, no loop. ---- */
var FW={ctx:null,raf:0,parts:[],next:0,W:0,H:0};
var FW_COLORS=["#f5b841","#00f0ff","#ff1e8a","#ffd23f","#7df3ff"];
function fwSpawn(){
 var port=FW.H>FW.W;
 var fx=port?0.12+Math.random()*0.76:0.52+Math.random()*0.44;
 var fy=port?0.04+Math.random()*0.18:0.05+Math.random()*0.32;
 var col=FW_COLORS[(Math.random()*FW_COLORS.length)|0];
 var cx=fx*FW.W, cy=fy*FW.H, n=30+((Math.random()*16)|0), base=FW.W/260;
 for(var i=0;i<n;i++){
  var a=(i/n)*6.2832+Math.random()*.35, sp=base*(0.35+Math.random()*1.05);
  FW.parts.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-base*.22,life:1,dec:.007+Math.random()*.011,col:col,r:1.7+Math.random()*1.8});
 }
 if(FW.parts.length>420) FW.parts.splice(0,FW.parts.length-420);
}
function fwDraw(){
 var ctx=FW.ctx; if(!ctx) return;
 ctx.clearRect(0,0,FW.W,FW.H);
 ctx.globalCompositeOperation="lighter";
 for(var i=FW.parts.length-1;i>=0;i--){
  var p=FW.parts[i];
  p.x+=p.vx; p.y+=p.vy; p.vy+=FW.H/26000; p.vx*=.992; p.vy*=.992; p.life-=p.dec;
  if(p.life<=0){ FW.parts.splice(i,1); continue; }
  ctx.globalAlpha=Math.max(0,p.life);
  ctx.fillStyle=p.col;
  ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.2832); ctx.fill();
 }
 ctx.globalAlpha=1; ctx.globalCompositeOperation="source-over";
}
function fwTick(now){
 if(!FW.ctx){ FW.raf=0; return; }
 if(now>=FW.next){ fwSpawn(); FW.next=now+600+Math.random()*850; }
 fwDraw();
 FW.raf=requestAnimationFrame(fwTick);
}
function startFireworks(){
 stopFireworks();
 var cv=document.getElementById("tab-fw"); if(!cv) return;
 var r=cv.getBoundingClientRect(); if(r.width<10) return;
 var d=Math.min(1.5,window.devicePixelRatio||1);
 cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d);
 FW.ctx=cv.getContext("2d"); FW.W=cv.width; FW.H=cv.height; FW.parts=[];
 fwSpawn(); fwSpawn();
 var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduced){ for(var j=0;j<24;j++) fwDraw(); FW.ctx=null; return; }
 FW.next=performance.now()+450;
 FW.raf=requestAnimationFrame(fwTick);
}
function stopFireworks(){
 if(FW.raf){ cancelAnimationFrame(FW.raf); FW.raf=0; }
 if(FW.ctx){ FW.ctx.clearRect(0,0,FW.W,FW.H); }
 FW.ctx=null; FW.parts=[];
}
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
document.addEventListener("keydown",function(e){
 if(openOv&&(e.key==="Escape"||e.key==="Enter")){ e.preventDefault(); goHub(); }
});
/* ---- CREDITS FLEET PARADE: ranked order (fastest first) from
   marketing/quarter-mile-rankings-all-cars.md, computed with the
   game's own physics Dec 17, 2026. Sprites are the roster's own
   side art; at speed they carry the motion-blur treatment. ---- */
var PARADE_IDS=["nitroqueen","nitromonster","jeskov4e","nightforge","zr1xv4e","twinfang","roadster2","sonicpursuit","stormarc","hazardcrx","lumentrail","phantom","hassserafini","crxdrag","crimsoncapsule","carbonwraith","ackattack","driftfang","podroller","floatfang","salvanoscbx","lightningbolt","bandit1216","dawnscanner","apexformula","nightscanner","indyapex","dunereins","zr1","sf90","saltreins","jesko","venomf5","turbos992","hydrofang","f8","superkart","wavefang","saleens7tt","f488","p1","sonicneedle","r35","m720","fordgt","mc20","snowkart","jetkart","machneedle","p997","voltkart","dbs","blendzall","chromerig","m4","m5g90","p959","bentley","stackrig","xj220","amggt","rs6","f40","giulia","ct6v","s8","callaway","p996","vector","sl65","mudking","nissanz","p993","crushking","supra","mowmonster","gto288","skyline2027","r34","gto3000","rx7","wagoneer","railneedle","raptor","sho","r33","legacyb4","maglevneedle","r32","alpina","z32","soarer","stagea","cosmo","biturbo","stoolracer"];
var paradeTimer=null, paradeIdx=0;
function carSprite(id){
 try{
  var all=(typeof CARS!=="undefined"?CARS:[]).concat(typeof MONSTERS!=="undefined"?MONSTERS:[]);
  for(var i=0;i<all.length;i++) if(all[i].id===id) return all[i].sideArt||all[i].art||null;
 }catch(e){}
 return null;
}
function spawnParadeCar(){
 var lane=document.getElementById("parade-lane");
 if(!lane||openOv!==credits) return;
 if(paradeIdx>=PARADE_IDS.length) paradeIdx=0; /* loop if the roll outlasts the fleet */
 var src=carSprite(PARADE_IDS[paradeIdx]); paradeIdx++;
 if(!src) return;
 var img=document.createElement("img");
 img.src=src; img.alt="";
 img.style.height=(38+Math.round(Math.random()*10))+"px";
 img.style.bottom=(11+Math.round(Math.random()*5))+"px";
 img.style.animationDuration=(3.1+Math.random()*0.6).toFixed(2)+"s";
 img.addEventListener("animationend",function(){ img.remove(); });
 lane.appendChild(img);
}
function startParade(){
 stopParade(); paradeIdx=0;
 spawnParadeCar();
 paradeTimer=setInterval(spawnParadeCar,580);
}
function stopParade(){
 if(paradeTimer){ clearInterval(paradeTimer); paradeTimer=null; }
 var lane=document.getElementById("parade-lane");
 if(lane) lane.innerHTML="";
}

/* ---- KONG DANCE TRACK: original composition, WebAudio synth ----
   128 BPM club groove, A minor. Four-on-the-floor kick, claps on
   2 & 4, offbeat hats, a driving saw bass and a square lead line —
   written for this game; no samples, no borrowed melody. Plays
   only when BOTH toggles allow sound (sound + music). */
var TRK={ctx:null,master:null,timer:null,step:0,nextT:0,noise:null};
var TRK_BPM=128, TRK_STEP=60/TRK_BPM/2; /* 8th notes */
var TRK_BASS=[45,-1,-1,45,-1,-1,45,-1,48,-1,-1,48,-1,-1,43,-1, 45,-1,-1,45,-1,-1,45,-1,50,-1,-1,50,-1,48,-1,43,-1];
var TRK_LEAD=[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1, 69,-1,72,-1,76,-1,74,72, 69,-1,67,-1,64,-1,-1,-1];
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
function trkSchedule(){
 var c=TRK.ctx; if(!c) return;
 while(TRK.nextT<c.currentTime+0.14){
  var s=TRK.step%64, t=TRK.nextT;
  if(s%4===0) trkKick(t);
  if(s%16===4||s%16===12) trkClap(t);
  if(s%4===2) trkHat(t,false); else if(s%2===1) trkHat(t,false);
  if(s===62) trkHat(t,true);
  var b=TRK_BASS[s%32]; if(b>0) trkBass(t,b);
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
  TRK.step=0; TRK.nextT=TRK.ctx.currentTime+0.06;
  TRK.timer=setInterval(trkSchedule,25); trkSchedule();
  return true;
 }catch(e){ return false; }
}
function stopTrack(){
 if(TRK.timer){ clearInterval(TRK.timer); TRK.timer=null; }
 if(TRK.ctx){ try{ TRK.ctx.close(); }catch(e){} TRK.ctx=null; TRK.master=null; }
}
function showDance(){
 show(dance);
 resetCoda();
 var ci=document.getElementById("coda-car-img");
 if(ci&&!ci.src){ var sp=carSprite("hazardcrx"); if(sp) ci.src=sp; }
 startTrack();
 /* the dance winds down on its own — then the coda rolls in */
 codaTimers.push(setTimeout(startCoda,14000));
}
/* ---- EASTER EGG CODA: MIA DRIVE-BY — a few seconds, captions only.
   Headlights sweep in, Mia's boosted tuner coupe rolls up beside
   KONG and idles, she gets her line, KONG dances once more anyway,
   cut to black, home to the hub. Skippable like the rest of the egg
   (the dance overlay's tap/Esc/BACK handlers cover it). ---- */
var codaTimers=[];
function codaLater(fn,ms){ codaTimers.push(setTimeout(fn,ms)); }
function resetCoda(){
 stopCoda();
 var car=document.getElementById("coda-car"), bub=document.getElementById("coda-bubble"), fad=document.getElementById("coda-fade");
 if(car) car.classList.remove("arrived");
 if(bub) bub.classList.remove("on");
 if(fad) fad.classList.remove("on");
}
function stopCoda(){
 codaTimers.forEach(clearTimeout); codaTimers=[];
 var fig=dance.querySelector(".dance-fig"); if(fig) fig.classList.remove("coda-move");
}
function startCoda(){
 if(openOv!==dance) return;
 stopTrack();
 var car=document.getElementById("coda-car"), bub=document.getElementById("coda-bubble"), fad=document.getElementById("coda-fade");
 var fig=dance.querySelector(".dance-fig");
 if(car) car.classList.add("arrived");
 codaLater(function(){ if(bub) bub.classList.add("on"); },1750);
 codaLater(function(){ if(fig){ fig.classList.remove("coda-move"); void fig.offsetWidth; fig.classList.add("coda-move"); } },2950);
 codaLater(function(){ if(fad) fad.classList.add("on"); },4150);
 codaLater(function(){ goHub(); },4800);
}
var danceExit=document.getElementById("dance-exit");
if(danceExit) danceExit.addEventListener("click",function(e){ e.stopPropagation(); goHub(); });
dance.addEventListener("click",function(){ if(openOv===dance) goHub(); });

window.__spoolPack={version:9837,showEnding:showEnding,showCredits:showCredits,showHowto:showHowto,showDance:showDance,finishCredits:finishCredits,showTableau:showTableau,showEncore:showEncore,startCoda:startCoda,close:goHub,open:function(){ return openOv?openOv.id:null; },tableau:function(){ return credits.classList.contains("finale"); },parade:function(){ return {idx:paradeIdx,running:!!paradeTimer,ids:PARADE_IDS.length}; },track:function(){ return {playing:!!TRK.ctx}; },coda:function(){ var car=document.getElementById("coda-car"); return {arrived:!!(car&&car.classList.contains("arrived"))}; }};
})();
