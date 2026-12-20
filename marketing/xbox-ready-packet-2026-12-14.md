# Spool Club — Xbox-Ready Packet (2026-12-14)

Status: **prepared, NOT submitted.** Owner identity steps only when he says go.
Game: Spool Club — daily twin-turbo drag-racing collector (spoolclubcars.com).
Publisher entity: Queston Safety Systems LLC. Contact: auraflof@gmail.com.

## Why now
- Xbox removed the up-front concept-approval step (Dec 2, 2026, Xbox Wire:
  "Making it easier to build and ship games on Xbox"), saving indie devs up
  to ~14 business days. ID@Xbox members can activate a retail Xbox console
  as a devkit instead of requesting dedicated hardware.
- Spool Club v127 ships the console packaging layer on the live web build:
  controller-first menus, TV safe zones/scaling, big text, achievements,
  offline play, console-build flag. No engine rebuild.

## ID@Xbox signup steps (owner, ~30–60 min total)
1. Microsoft account for the business (use the QSS/AuraFlow business identity,
   not a personal gamertag, if possible).
2. Apply at id.xbox.com (ID@Xbox program) — company name, contact, game
   description (below), platforms targeted (Xbox Series X|S + Xbox One),
   estimated release window.
3. Sign the ID@Xbox NDA/agreements when invited (legal name: Queston Charles
   Ryan, Queston Safety Systems LLC).
4. Activate a retail Xbox as devkit (Dev Mode app) once approved — no
   dedicated hardware request needed under the Dec 2026 change.
5. Create the product in Partner Center: reserve name "Spool Club", age
   rating questionnaire (IARC), store listing assets, pricing (free).
6. Submit build for certification; fix cert feedback; release.

## Game description (draft, truthful)
"Spool Club is a daily twin-turbo drag-racing collector. Race 96 original
machines — twin-turbo legends, Top Fuel dragsters, karts, streamliners,
rocket cars — earn coins, build your garage, climb the ladder. Free forever.
Coins are earned by playing; the console build contains no purchases.
One-thumb or controller: burnout, launch, shift, nitrous. New machine
every Tuesday, new class every month."

## Age rating (IARC questionnaire, expected)
- No violence, no sexual content, no profanity, no gambling (no real-money
  wagering; the console build contains no purchases of any kind).
- Simulated racing only. Expected: Everyone / PEGI 3–7 range.
- User interaction: leaderboards + display names only; no open chat/voice.
- Digital purchases: none in console build v1 (see payment rule below).

## Privacy / data (matches live privacy.html)
- Guest play: progress stored locally on device.
- Optional sign-in: email magic link (Supabase) syncs garage/achievements;
  richer-save-wins. No sale of personal data. No third-party trackers found
  in game code (v125 audit).
- Support: auraflof@gmail.com. Privacy + terms live at spoolclubcars.com.

## Console-build rules baked into v127
- `?console=1` / `?xbox=1` flag: external payment links (Gumroad/Stripe/
  Fourthwall/PayPal/checkout) are hidden — console monetization, if any,
  goes through Microsoft commerce only. Crew/cards stay web-only doors.
- Controller-first: D-pad/left-stick spatial navigation, A = activate,
  B = back, visible gold focus ring; race mode keeps pad for launch/shift/
  nitrous (menu nav yields while racing).
- TV: 3.5% safe-zone padding, 1080p base scaling, 4K (≥1900px) type scale,
  big-text toggle persisted per device.
- Achievements (local now, sync-ready via existing cloud save): First Win,
  Collector (10), Garage Royalty (50), Nitro Blood (Top Fuel), King's Keys
  (Goldchaser), Perfect Streak, Daily Driver (7-day), Seven-Second Club,
  Strip Regular (25 wins). Map to Xbox achievements at integration.
- Offline: service worker caches shell + art; garage/racing work offline,
  sync resumes online. Offline badge shown, never a hard block.

## Certification checklist (pre-submit)
- [ ] Controller-only full loop: boot → garage → race → timeslip → vault
- [ ] Suspend/resume mid-race and in menus; no save loss
- [ ] Sign-in/out (Xbox account ↔ garage sync), guest path intact
- [ ] Offline boot + race; online sync after
- [ ] TV safe zones at 1080p and 4K; big text on/off
- [ ] No external payment links visible in console build
- [ ] Achievements unlock + toast; progress persists
- [ ] Age rating, privacy URL, support email in Partner Center
- [ ] Store assets: key art, screenshots (real gameplay), trailer/attract cut
- [ ] Shirt/merch imagery truthful before any merch door is shown

## Honest gaps
- No Xbox hardware/devkit tested yet; controller nav verified by code +
  diag + DOM logic only. Retail-console devkit test is step 4 above.
- Wrap route (PWA/UWP) to be confirmed against current ID@Xbox guidance at
  signup; gameplay code needs no engine port either way.
- Nothing submitted to Xbox. Owner yes required before signup.
