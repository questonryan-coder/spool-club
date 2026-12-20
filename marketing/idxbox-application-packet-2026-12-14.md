# Spool Club — ID@Xbox Application Packet
**Prepared Dec 14, 2026 · NOT submitted · No account created**
Applicant: Queston Safety Systems LLC (solo developer, Laveen, Arizona)
Game: Spool Club — spoolclubcars.com

---

## 1. Program facts — verified from official Microsoft/Xbox sources (Dec 14, 2026)

### Concept approval: REMOVED — verified
Xbox Wire, Dec 2, 2026, Scott Van Vliet (Xbox CTO): "We've removed the up-front concept approval step which saves up to 14 business days of additional review and means your game submission forms are much shorter. Required identity, legal, safety, and release certification checks remain."
Source: https://news.xbox.com/en-us/2026/12/02/making-easier-build-and-ship-games-xbox/

Translation: no pitch-and-wait gate before starting. The quality gate moved to the back — identity/legal/safety checks during onboarding, full release certification before publishing. A weak build still fails cert; it just fails later, on the build, not the pitch.

### Fees: $0 to register and apply — verified
"There are no fees to register as an XBOX partner or to apply to ID@XBOX."
Source: https://docs.xbox.com/publishing/game-publishing/onboarding/overview

### Eligibility
- Solo developers explicitly welcome: "Whether you're a solo developer or a large publishing studio, XBOX has the right programs…" (onboarding overview, above).
- You register as an Xbox partner (business info + mutual NDA), enroll in Partner Center (accept App Developer Agreement), then Apply to ID@XBOX, submit game information, sign agreements (Title Licensing Agreement + GDK License Agreement), then complete supplier setup for royalty payouts and devkit ordering.
  Sources: https://docs.xbox.com/home/onboarding · https://docs.xbox.com/publishing/game-publishing/onboarding/onboarding-join-id-at-xbox
- **Account wrinkle that matters for us:** Xbox docs recommend "a new personal Microsoft account (MSA) created specifically for ID@XBOX registration. Don't reuse a personal MSA that you already use for other Microsoft services" and "You can't use a company MSA to register for XBOX." BUT the same docs say: "If you created your Partner Center account before you registered as an XBOX partner, your account is automatically linked to your XBOX partner application during the onboarding process."
  We already have a Partner Center account (publisher AuraFlow; AuraFlow Focus live Nov 24, 2026; Spool Club Store ID 9NMJHWFNDGK4 In certification Dec 14, 2026). Decision for Queston at signup: follow the docs' new-MSA recommendation for the Xbox Partner Dashboard identity, and let the existing Partner Center account auto-link — do NOT create a second Partner Center publisher account. If the flow offers to link the existing account, take it; if anything looks like it would fork the publisher identity, stop and ask Xbox support with the Seller ID.
- Business verification: legally registered business name with suffix (Queston Safety Systems LLC ✓), DUNS number optional but speeds verification, shipping address for devkits, registered business number / tax ID at ID@XBOX application step, Partner Center account verification (email/employment/business/identity checks) required before submitting game information.

### Devkits: retail console as devkit (XRAD) — verified, no dedicated hardware request needed
- Dec 2, 2026: ID@XBOX members can activate a retail Xbox console as a devkit (XRAD) instead of requesting dedicated development hardware. All ID@XBOX partners can use XRAD, including titles not eligible to order dedicated dev kits.
- Requirements: joined ID@XBOX, Partner Center account fully registered, retail-bought console, build with **GDKX** (GDK with Xbox Extensions, from Xbox Secure Downloads after joining) — the public GDK is PC-only and cannot compile/deploy to console.
- XRAD has fewer capabilities than dedicated devkit hardware; eligible partners can still order dedicated kits via Entertainment Developer Store (EDS) after supplier setup.
- **Cost:** Xbox publishes no XRAD activation fee in the Dec 2026 docs; the cost is the retail console itself if we don't own one. (The old UWP Dev Mode $19 individual-account fee is a different, legacy program — not ID@XBOX/XRAD. Do not pay it for this path.) Budget line: one Xbox Series S/X retail unit if not already owned — confirm ownership before buying anything.
  Source: https://docs.xbox.com/home/setup-install/retail-console-dev-kits

### GDK access
- Public GDK (PC): available early — after business info + NDA + Partner Center enrollment, you can explore the GDK with limited Xbox services in secure sandboxes (no RETAIL publishing, no achievements).
- GDKX (console): Xbox Secure Downloads after joining ID@XBOX and signing the GDK License Agreement.
- Playtest: private builds to up to 10,000 players on PC + console without certification or a full Store page; single-use review codes from Dec 4, 2026. (Xbox Wire, above.)

### Revenue split: NOT publicly stated by Microsoft — read the agreement
Official docs do not publish a console royalty percentage. Payment terms live in the licensing agreement ("For more information about the payment terms for your XBOX products, review your licensing agreement with Microsoft" — https://docs.xbox.com/publishing/game-publishing/onboarding/onboarding-complete-setup). Industry reporting consistently puts Xbox console at ~70/30 developer/Microsoft; treat that as an unverified planning assumption only, and confirm from the Title Licensing Agreement before committing monetization. Contrast: Microsoft Store on PC games commerce fee is 12% (our current Spool Club PC submission) — console economics will be worse per sale, the bet is audience size.
Royalty payouts require Microsoft supplier (SupplierWeb) registration, USD currency selection; account creation 24–48 hours after invite; sign in at least every 60 days to avoid deactivation.

### Timeline (official typicals)
| Stage | Typical |
|---|---|
| NDA arrive + sign | ~20 min, up to 3 business days; + up to 24h processing after signing |
| Publishing agreements after game info | ~20 min, up to 10 business days if flagged for policy review |
| Partner Center account creation | Instant if Xbox creates it; variable otherwise |
| Partner Center verification | Varies (identity/business checks) — required before game info |
| EDS (devkit ordering) setup | ~5 business days |
| Supplier account creation | 24–48 hours after invite |
| Release certification | Still required; duration depends on build quality — not shortened by Dec 2 changes |

Realistic onboarding-to-GDKX: days to ~2 weeks if verification is clean. The long pole is our native build, not Microsoft paperwork.

---

## 2. Application fields — paste-ready truthful answers

> Fields below follow the documented flow: (A) Xbox partner registration, (B) Partner Center enrollment, (C) Apply to ID@XBOX, (D) game information form. Items marked **[QUESTON]** are his personal/legal data — never invent, he enters them himself.

### A. Register as Xbox partner (Xbox Partner Dashboard)
- **Microsoft account:** new personal MSA created for Xbox registration **[QUESTON creates; enable 2FA immediately]**. Do not reuse a personal MSA used for other Microsoft services; company MSA not allowed.
- **Partner name:** `Queston Safety Systems`
- **Legally registered business name:** `Queston Safety Systems LLC`
- **Trading / DBA name (if asked):** `Spool Club` (game/studio-facing brand; publisher display name on Microsoft Store is currently AuraFlow — see Risks)
- **Contact name:** `Queston Charles Ryan` **[confirm exact legal spelling at entry]**
- **Business title:** `Owner / Solo Developer`
- **Business address:** Laveen, Phoenix, Arizona, USA **[QUESTON: full street address as on LLC records]**
- **DUNS number:** **[QUESTON: provide if one exists; optional, speeds verification]**
- **Shipping address (devkits):** same as business address unless Queston directs otherwise **[QUESTON confirms]**
- **NDA:** mutual NDA arrives by email (from e-signature provider, not @xbox.com — check spam); **[QUESTON reviews and signs personally]**

### B. Enroll to Partner Center
- Accept **App Developer Agreement** **[QUESTON reads + accepts]**.
- Existing Partner Center account (publisher AuraFlow) should auto-link. If prompted to create a new publisher account instead of linking, STOP — do not fork identity; contact Xbox support with Seller ID.
- Complete **account verification** (Legal info → Verification Summary): business registration evidence for Queston Safety Systems LLC, identity verification for primary contact **[QUESTON, with ID + device]**.

### C. Apply to ID@XBOX (Xbox Partner Dashboard → Apply to ID@XBOX)
- **Contact details:** verify pre-filled from Step A.
- **Other addresses / shipping:** devkit shipping address **[QUESTON confirms]**.
- **Registered business number (tax ID):** **[QUESTON enters EIN personally — never paste from chat/records]**
- **Acting as:** `Developer and Publisher (both)`
- **Studio presence — website:** `https://spoolclubcars.com`
- **Studio presence — additional links (paste as one block if single field):**
  ```
  Spool Club (live game): https://spoolclubcars.com
  Microsoft Store (PC, in certification Dec 2026): Spool Club, Store ID 9NMJHWFNDGK4, publisher AuraFlow
  AuraFlow Focus (live on Microsoft Store since Nov 24, 2026): https://apps.microsoft.com/detail/9NK01FHGFSFL
  Support / privacy / terms: https://spoolclubcars.com/privacy.html · https://spoolclubcars.com/terms.html
  ```
- **Public game trailers:** 62s gameplay trailer built Dec 14, 2026 from live attract-mode races + real UI (1920x1080, original synth music, burned captions + .srt): `marketing/spool-club-trailer-2026-12-14.mp4` (+ 15s cut). **Hosted live Dec 14, 2026** on spoolclubcars.com (commit dabdee3, byte-identical verified): trailer page https://www.spoolclubcars.com/trailer.html · direct MP4 https://www.spoolclubcars.com/trailer.mp4 · 15s cut https://www.spoolclubcars.com/trailer-15s.mp4 — paste the trailer page (or direct MP4) link into game-info.

### D. Game information form (Xbox Onboarding Hub)
Documented fields: developer, publisher, expected Xbox release date, actual release dates on other platforms, supported platforms, description + key features, supporting materials (gameplay video/trailers).
Source: https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-game-information

- **Game title:** `Spool Club`
- **Developer:** `Queston Safety Systems LLC`
- **Publisher:** `Queston Safety Systems LLC`
- **Expected Xbox release date:** `2027 (target window to be confirmed after GDKX prototype milestone; no date committed publicly)` — if a date picker forces a value, use a late-2027 placeholder and update it; never promise a launch date we can't certify against.
- **Released on other platforms:** 
  ```
  Web (PWA): live at spoolclubcars.com (2026).
  Windows PC via Microsoft Store: submitted Dec 14, 2026, in certification (Store ID 9NMJHWFNDGK4).
  No prior console release.
  ```
- **Platforms:** `Xbox Series X|S (primary). Xbox One under evaluation pending GDKX performance prototype. Xbox on PC via existing Microsoft Store product.`
- **Genre:** `Racing` (drag racing / car collecting)
- **Players:** `Single player; asynchronous ghost racing and leaderboards. No open chat or voice.`
- **Business model:** `Free to play. Earn-only in-game coins (cannot be purchased, no cash value, no purchases of chance). No real-money gambling. Optional supporter content, if offered on Xbox, via Microsoft commerce only.`
- **Age rating expectation:** `Everyone / PEGI 3 expected — no violence, sexual content, profanity, or gambling in the console build. IARC questionnaire to be completed in Partner Center.` (Matches PC submission: ESRB E, PEGI 3 after v147 removed coin-risk mechanics from the Store build; console build ships the same clean ruleset.)
- **Description + key features:** paste Long pitch (§3).
- **Supporting materials:** link spoolclubcars.com (playable now), Store screenshots (6 direct-UI 1920×1080 captures already produced), gameplay/attract video when cut. State plainly what is live vs in production.

### Agreements to expect (Queston signs personally)
1. Mutual NDA (Step A)
2. App Developer Agreement (Step B)
3. Title Licensing Agreement — Spool Club (Step C/D) ← **read royalty/payment terms here before signing**
4. GDK License Agreement — hardware/software (Step C/D)
5. SupplierWeb registration — tax/bank for payouts, USD **[QUESTON enters banking/tax data personally]**

---

## 3. Game pitch

### Short pitch (~50 words, for short fields)
Spool Club is a free daily drag-racing collector: 96 machines — twin-turbo legends, Top Fuel dragsters, streamliner bikes, karts, boats, maglev trains — raced with burnout, launch, perfect shifts and nitrous. Earn-only coins, no pay-to-win. Controller-first, TV-ready, a new machine drops every day.

### Long pitch (game information form / studio presence)
```
Spool Club is a daily twin-turbo drag-racing collector built for the couch.
Every day a new collectible machine drops; players build a garage across
96 machines in 12+ classes — real twin-turbo legends with published specs,
Top Fuel dragsters, streamliner motorcycles, superkarts, jet boats, maglev
trains, Monster builds and original movie-inspired machines — then race
them down the strip: heat the tires in the burnout, nail the launch, chain
perfect shifts, and spend nitrous at exactly the right moment. Photo-finish
timeslips grade every run; ghost racing and leaderboards give every player
a rival without open chat.

The game is free forever. Coins are earned by playing; on the web only, optional coin packs and a Crew Supporter membership are sold outside the game via Stripe — the console build contains no purchases and no external checkout. Nothing buys speed beyond what play earns:
nothing that buys wins, no purchases of chance. Progression is collection
and skill — streaks, seasons, Monster Stages, a Vault to complete.

Spool Club is live today as a web PWA at spoolclubcars.com and submitted
to the Microsoft Store on Windows PC (Store ID 9NMJHWFNDGK4, in
certification Dec 2026). The web build already ships the console layer:
controller-first menus (D-pad/stick, A/B, visible focus), TV safe zones
and big-text modes at 1080p/4K, achievements, offline garage and racing,
and attract mode. The Xbox version brings that same garage to Xbox
Series X|S with native GDKX packaging, Xbox achievements, and Playtest
builds for community feedback before certification.

Queston Safety Systems LLC is a solo Arizona studio. Our first Microsoft
Store title, AuraFlow Focus, has been live since Nov 24, 2026. Spool Club
is our first console title, and Xbox is the console we want to debut on:
the game is already a controller-and-TV game looking for its living room.
```

### Why Xbox fits (if asked "why this platform")
- The game is natively controller + TV: drag racing is launch/shift/nitrous timing on a pad, attract mode is a living-room screensaver that races itself, Daily Drop is a lean-back daily habit.
- Already in the Microsoft ecosystem: Partner Center publisher account, one live Store title, second in certification — same account, same garage, PC + console doors.
- Dec 2026 changes (no concept gate, XRAD retail devkit, Playtest) make a solo studio's first console title feasible without dedicated hardware or a publisher.
- Free-to-play collector with earn-by-playing progression fits Game Pass-adjacent discovery and Playtest feedback loops without pay-to-win backlash. (Game Pass pitch is a separate strategic-funding conversation after onboarding — do not promise or assume it.)

---

## 4. Technical plan — honest route from web build to Xbox

**Current state:** Spool Club is a web PWA (HTML/JS, service worker, Supabase cloud save/leaderboards). Microsoft Store PC version is an MSIX/PWA package. **That package cannot run on Xbox console** — console requires a native GDKX build packaged XVC via ID@XBOX; UWP/MSIX/PWA wraps are not accepted for Xbox games. Anyone who tells Queston otherwise is selling something.

**Plan:**
1. **Prototype spike (after GDKX access):** stand up a minimal GDKX title on XRAD retail console — boot, controller input, save/load, suspend/resume — before committing to a full port path. Prove the toolchain on our hardware first.
2. **Port route decision at spike exit:**
   - Option A — Engine rebuild (Unity/Unreal with official GDK support): fastest cert-safe path, reuses art/data/specs, gameplay logic reimplemented. Cost: engine learning curve, rebuild effort.
   - Option B — Native shell + reimplemented renderer (C++/GDKX): full control, smallest footprint, most engineering.
   - Option C — Porting partner/publisher: trades revenue share for cert experience; revisit only if revenue proof or a funding pitch lands.
   Recommendation: spike first, decide with data. Do not start a rebuild before ID@XBOX/GDKX access exists.
3. **Reuse what already exists:** machine data/specs (96 machines), art, sound pack, physics model (240Hz deterministic, ET-verified), controller mapping, TV layout/safe zones, achievements list (9 defined), privacy/terms, Store listing assets/screenshots, clean-rating ruleset (no coin-risk mechanics in console build).
4. **Xbox services integration:** Xbox sign-in ↔ garage sync (guest path intact), achievements (map existing 9), leaderboards/ghost (Supabase today; evaluate PlayFab Foundation Mode, included for Xbox titles), cloud saves, suspend/resume mid-race, offline boot + sync.
5. **Commerce:** v1 free, no add-ons, no external payment links in console build (already enforced by console/store mode flags on web). Any future supporter content via Microsoft commerce only, after reading TLA royalty terms.
6. **Testing:** XRAD retail console daily; Playtest private builds (up to 10,000 players) before certification; cert checklist from xbox-ready-packet (controller-only loop, suspend/resume, offline, safe zones, achievements).
7. **Copyright hygiene before console submission:** real car names/specs are factual homage with disclaimer; movie-inspired machines are original names/art. Console review is stricter and scale raises trademark exposure — counsel review of model-name usage before paid console launch (already flagged in platform rollout plan).

**Effort honesty:** this is a port/rebuild measured in weeks-to-months of focused work for a solo dev, not a packaging step. Paperwork now, build after Store PC cert + revenue signal — per platform rollout plan Phase 6 gate.

---

## 5. What Queston must personally do (identity/legal — cannot be delegated)
1. Create the new personal Microsoft account for Xbox registration; enable 2FA; keep credentials in his control.
2. Enter legal business details: LLC name/address, tax ID/EIN, DUNS if any, devkit shipping address.
3. Read and sign: mutual NDA, App Developer Agreement, Title Licensing Agreement, GDK License Agreement.
4. Complete Partner Center identity/business verification (ID + device).
5. SupplierWeb registration: tax + bank details for royalty payouts (USD).
6. Decide/confirm: retail Xbox console ownership for XRAD (buy Series S/X only if not owned — his spend call).
7. Final submit clicks at each stage (registration, ID@XBOX application, game information) after reviewing exact fields.

Everything else — packet, pitch, assets, build, cert fixes — KONG prepares.

---

## 6. Risks / gaps — honest
- **Solo, first console title.** No prior console ship, no cert history. Mitigation: PC Store cert first (in progress), Playtest before cert, scope v1 free/single-player/async only.
- **Web tech starting point.** No native codebase; GDKX port is real engineering. Mitigation: spike before commitment, reuse data/art/design, engine route available.
- **Publisher identity split.** Microsoft Store publisher display name is "AuraFlow"; legal entity is Queston Safety Systems LLC; game brand is Spool Club. Keep one Partner Center account; confirm with Xbox support how publisher display name presents for Xbox before creating the Xbox product — do not fork accounts.
- **Account-linking trap.** Docs push a new MSA while also auto-linking existing Partner Center. Wrong turn could strand products across accounts. Mitigation: §2B stop rule.
- **Revenue split unconfirmed** until TLA is in hand; plan on ~70/30, verify before monetization commitments. Free v1 means no revenue at stake on day one.
- **Trademark exposure** on real car model names grows with console scale; counsel review before paid launch.
- **Trailer hosted.** 62s trailer + 15s cut live at https://www.spoolclubcars.com/trailer.html (direct: /trailer.mp4, /trailer-15s.mp4) since Dec 14, 2026 — ready to paste into the game information form.
- **Certification still gates launch.** Concept approval removal saves ~14 business days up front; identity/legal/safety/release cert all remain. Budget cert feedback cycles.
- **Hardware:** XRAD needs a retail console we own and GDKX; dedicated devkit eligibility/pricing only via EDS after onboarding — do not budget on loaned hardware.

---

## 7. Next steps — in order
1. **Queston yes/no on applying now** (paperwork-first, build gated on PC cert + revenue signal). Packet is ready either way; nothing submitted.
2. ~~Upload/host trailer~~ DONE Dec 14, 2026: https://www.spoolclubcars.com/trailer.html — paste this link into game info form.
3. Queston creates Xbox-registration MSA + 2FA; registers as Xbox partner with §2A answers; signs NDA when it arrives (~20 min–3 business days).
4. Enroll Partner Center via dashboard, accept ADA, confirm existing AuraFlow publisher account auto-links; complete verification.
5. Apply to ID@XBOX with §2C answers; submit game information (§2D + long pitch); link/create Partner Center product when prompted.
6. Read TLA royalty terms before signing; sign TLA + GDK License; complete SupplierWeb (USD).
7. Download GDKX from Xbox Secure Downloads; XRAD-activate retail console; run prototype spike (boot/input/save/suspend).
8. Port-route decision (engine vs native vs partner) from spike data; build; Playtest; certification; release.

---

## Sources (official, checked Dec 14, 2026)
- Xbox Wire Dec 2, 2026 — concept approval removed, XRAD, Playtest: https://news.xbox.com/en-us/2026/12/02/making-easier-build-and-ship-games-xbox/
- Onboarding overview — $0 fees, steps, timelines: https://docs.xbox.com/publishing/game-publishing/onboarding/overview
- Partner onboarding detail — MSA guidance, NDA, verification, GDK limited access: https://docs.xbox.com/home/onboarding
- Join ID@XBOX — application fields, agreements: https://docs.xbox.com/publishing/game-publishing/onboarding/onboarding-join-id-at-xbox
- Submit game information — form fields: https://docs.xbox.com/publishing/game-publishing/publishing-processes/managed-creators/publishing-processes-game-information
- XRAD retail devkit — requirements, GDKX: https://docs.xbox.com/home/setup-install/retail-console-dev-kits
- Complete onboarding — supplier/royalty setup, EDS: https://docs.xbox.com/publishing/game-publishing/onboarding/onboarding-complete-setup
- Local records: microsoft-store-readiness-2026-12-14.md (Store ID 9NMJHWFNDGK4, In certification Dec 14, 2026; clean ratings ESRB E/PEGI 3), platform-rollout-plan-2026-12-14.md (Phase 6 console gate), xbox-ready-packet-2026-12-14.md (console layer v127, cert checklist)

## Registration submitted — Dec 14, 2026 21:17 MST
New MSA spoolclubgames@outlook.com (Queston set password himself; recovery auraflof@gmail.com verified; 2-step NOT yet enabled — his device step). Xbox Onboarding submitted: Partner Queston Safety Systems, legal Queston Safety Systems LLC, Owner, US, LLC address/phone on file. Dashboard: "We're in business" — mutual NDA coming from adobesign@adobesign.com to spoolclubgames@outlook.com, subject "Signature requested..."; after signing up to 24h for next steps. Nothing signed by machine.

## Progress Dec 14, 2026 21:45 MST
NDA signed by Queston (agreement 10008081596). Partner Center enrolled, Seller ID 98074870, App Developer Agreement accepted by Queston authorization. ID@XBOX application draft complete except EIN (Queston enters personally, never chat): developer+publisher, website + trailer link saved, middleware none/custom+GDK planned. Business verification pending (ID/selfie + LLC docs, 3-5 business days). Game-info attestation warning: no ads/DLC/micro/sub/donation revenue, no third-party SDKs except MS/Unity/Unreal — console build must ship clean (no Crew/merch/Supabase) before ticking.
